// The fight itself. No drawing, no sound: it only keeps state and lists events, so bots can play it in Node.
import {TUNE as T,PUNCH} from './data.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v;
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const blankPad=()=>({mx:0,my:0,guard:false,low:false,duck:false,back:false,punch:null});
class Boxer{
 constructor(o,i){this.i=i;this.o=o;this.st=o.st;this.name=o.name;this.p=i?[.7,0]:[-.7,0];this.en=T.energy;this.cap=T.energy;this.wind=T.wind;this.wcap=T.wind;
  this.act='idle';this.t=0;this.dur=0;this.head=0;this.body=0;this.downs=0;this.rdowns=0;this.eight=false;this.lastHit=9;this.chain=0;this.dazeCd=0;this.vx=0;this.buf=null;this.bufT=0;this.stats={th:0,la:0,dmg:0,bl:0};this.round={dmg:0,la:0,down:0};this.boost=1;this.dm=1;this.open=0;this.armor=0;this.lastP=null;this.gt=0;this.move=0}
 pow(){return .56+.088*this.st[0]} sta(){return .6+.075*this.st[1]} spd(){return .80+.042*this.st[2]} def(){return this.st[3]}
 get free(){return this.act==='idle'||this.act==='guard'}
}
export class Fight{
 constructor(o){this.f=[new Boxer(o.a,0),new Boxer(o.b,1)];this.rounds=o.rounds||3;this.r=rng(o.seed||(Math.random()*1e9|0));this.round=1;this.time=0;this.phase='pre';this.ev=[];this.card=[];this.pt=0;this.diff=T.diff[o.diff??1];this.ctl=[blankPad(),blankPad()];this.over=null;this.quiet=0;this.stop=0;this.noTime=!!o.noTime;this.noDown=!!o.noDown}
 say(k,o){this.ev.push(Object.assign({k},o))}
 startRound(){const w=1.15;this.phase='fight';this.time=0;for(const f of this.f){f.p=f.i?[w,0]:[-w,0];f.act='idle';f.t=0;f.rdowns=0;f.round={dmg:0,la:0,down:0};f.buf=null}this.say('bell',{start:1})}
 dist(){const[a,b]=this.f;return Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1])}
 axis(){const[a,b]=this.f,d=this.dist()||1;return[(b.p[0]-a.p[0])/d,(b.p[1]-a.p[1])/d]}
 step(dt){
  if(this.phase!=='fight')return this.pause(dt);
  if(!this.noTime)this.time+=dt;this.quiet+=dt;
  for(const f of this.f)this.boxer(f,this.f[1-f.i],this.ctl[f.i],dt);
  this.space(dt);
  if(this.phase==='fight'&&this.time>=T.roundSecs&&this.f.every(f=>f.act!=='punch'))this.endRound();
 }
 boxer(f,o,c,dt){
  f.t+=dt;f.lastHit+=dt;f.dazeCd-=dt;f.open=Math.max(0,f.open-dt);f.bufT-=dt;
  if(f.lastHit>T.regenWait)f.en=Math.min(f.cap,f.en+T.regen*f.sta()*dt);
  if(f.lastHit>1.1)f.chain=0;
  if(f.cover>0){f.cover-=dt;if(f.act==='stun')f.dur=Math.min(f.dur,.12);c.guard=true}
  const resting=f.act==='idle'||f.act==='guard'||f.act==='tell';
  f.wind=Math.min(f.wcap,f.wind+T.windBack*f.sta()*(resting?(f.act==='guard'?.75:1):.25)*dt);
  if(c.punch){f.buf={p:c.punch,l:c.low?'b':'h',o:c.popt};f.bufT=.22;c.punch=null;c.popt=null}
  if(f.act==='punch'){
   const P=PUNCH[f.pn],k=f.t<f.hitAt?f.t/f.hitAt*P.hit:P.hit+(f.t-f.hitAt)/f.backT*(P.f-P.hit);f.fr=k;
   if(!f.done&&f.t>=f.hitAt){f.done=true;if(!f.fake)this.land(f,o)}
   if(f.fake&&f.t>=f.hitAt*.6){f.act='idle';f.t=0}
   if(f.done&&f.buf&&f.bufT>0&&f.t>f.hitAt+P.dt*1.6&&f.buf.p!==f.pn)this.punch(f,f.buf);
   else if(f.t>=f.hitAt+f.backT){f.act='idle';f.t=0}
  }else if(f.act==='stun'||f.act==='daze'||f.act==='tell'||f.act==='evade'){
   if(f.act==='evade'&&c.hold&&f.t>.2&&f.held<.5){f.held+=dt;f.t=.2;f.wind=Math.max(0,f.wind-dt*9)}
   if(f.t>=f.dur){const was=f.act;f.act='idle';f.t=0;if(was==='evade')f.open=0}
   else if(f.act==='evade'&&f.buf&&f.bufT>0&&f.t>.16){f.slipped=.5;this.punch(f,f.buf)}
  }
  if(f.slipped>0)f.slipped-=dt;
  f.move=0;
  if(f.free){
   if(c.duck||c.back){this.evade(f,c.duck?'duck':'back')}
   else if(f.buf&&f.bufT>0){this.punch(f,f.buf)}
   else if(c.guard){if(f.act!=='guard'||f.gl!==(c.low?'b':'h')){f.act='guard';f.gl=c.low?'b':'h';f.t=0}}
   else if(f.act==='guard'){f.act='idle';f.t=0}
   const s=(f.act==='guard'?.5:1)*(.82+.036*f.st[2])*(f.wind<15?.75:1);
   if(f.act!=='punch'&&f.act!=='evade'){const[ax,ay]=this.axis(),dir=f.i?-1:1,fw=cl(c.mx,-1,1)*T.walk*s*(c.mx<0?.85:1),sd=cl(c.my,-1,1)*T.side*s;
    f.p[0]+=(ax*dir*fw-ay*sd)*dt;f.p[1]+=(ay*dir*fw+ax*sd)*dt;f.move=Math.hypot(fw,sd)}
  }
 }
 evade(f,n){f.act='evade';f.en_=n;f.t=0;f.held=0;f.dur=.42;f.wind=Math.max(0,f.wind-2.5)}
 tell(f,n,t){f.act='tell';f.tn=n;f.t=0;f.dur=t;this.say('tell',{i:f.i,n})}
 punch(f,b){const P=PUNCH[b.p],o=b.o||{},tired=f.wind<P.cost?1.8:f.wind<25?1.15:1,sp=f.spd()*f.boost;
  f.act='punch';f.pn=b.p;f.pl=b.l;f.t=0;f.fr=0;f.done=false;f.buf=null;f.fake=!!o.fake;f.big=o.big||1;f.tired=f.wind<P.cost;
  f.hitAt=P.hit*P.dt/sp*tired*(o.load||1);f.backT=(P.f-P.hit)*P.dt/sp*tired*(o.slow||1);f.wind=Math.max(0,f.wind-P.cost/(.7+.06*f.st[1]));
  f.stats.th++;f.same=f.lastP===b.p+b.l?(f.same||0)+1:0;f.lastP=b.p+b.l;f.say=0;
  const d=this.dist();if(d>P.reach-.06&&d<P.reach+.24){f.vx=(d-P.reach+.12)/f.hitAt} // a small step in, so a near miss still lands
  this.say('swing',{i:f.i,p:b.p,l:b.l,big:f.big>1,t:f.hitAt})}
 land(f,o){
  const P=PUNCH[f.pn],d=this.dist(),lv=f.pl;if(d>P.reach+.05){this.say('miss',{i:f.i});f.open=.2;return}
  if(o.act==='down')return;
  if(o.act==='evade'&&o.t>.05&&lv==='h'){
   const n=o.en_;if(!(n==='duck'&&f.pn==='upper')){this.say('miss',{i:f.i,dodge:1});f.open=.45;f.backT*=1.35;return}}
  if(o.act==='idle'&&o.move===0&&f.big===1&&this.r()<o.def()*.012){this.say('block',{i:o.i,soft:1});return}
  let m=T.dmg*f.pow()*f.dm*f.big*(f.tired?.14:f.wind<22?.65:1)*Math.pow(.86,o.chain);const head=lv==='h';
  if(o.act==='guard'&&(o.gl===lv||o.cover>0)&&!(f.pn==='upper'&&head&&this.r()<.4)){
   const dm=P.dmg*m*.10;o.en=Math.max(1,o.en-dm);o.wind=Math.max(0,o.wind-P.cost*.35);o.stats.bl++;o.t=0;o.jolt=.12;this.kick(o,P.push*.7*f.big);this.say('block',{i:o.i,big:f.big>1});f.backT*=1.15;return}
  let tag=null;const loading=o.act==='punch'&&!o.done;
  if(o.act==='tell'||loading||o.open>0){m*=1.5;tag='COUNTER'}
  if(f.slipped>0){m*=1.25;tag='COUNTER'}
  if(o.act==='daze')m*=1.25;
  if(o.act==='evade'&&f.pn==='upper'){m*=1.3;tag='CAUGHT'}
  if(o.near)m*=1.08;
  let dm=P.dmg*m*(1.12-.022*o.def())/(o.o.tough||1);if(!head)dm*=.78;
  o.en-=dm;o.cap=Math.max(24,o.cap-dm*T.capHurt);o.lastHit=0;
  if(head)o.head+=dm;else{o.body+=dm;o.wind=Math.max(0,o.wind-dm*2.2);o.wcap=Math.max(45,o.wcap-dm*.7)}
  f.stats.la++;f.stats.dmg+=dm;f.round.la++;f.round.dmg+=dm;this.quiet=0;
  const heavy=dm>5.4||!!tag&&f.pn!=='jab';
  const wasTell=o.act==='tell'?o.tn:null;
  let st=P.stun*(heavy?1.25:1)*Math.pow(.62,o.chain);o.chain++;
  const armored=(o.armor&&!heavy&&f.pn==='jab')||(f.tired&&!heavy)||(o.act==='punch'&&o.big>1&&!heavy&&!tag);
  if(o.chain>=4){o.chain=2;o.cover=.7} // enough: he covers up and the flurry is over
  this.stop=heavy?.075:f.pn==='jab'?.022:.04;
  this.say('hit',{i:o.i,p:f.pn,l:lv,dm,heavy,tag,wasTell});
  if(o.en<=0&&!this.noDown){o.en=0;const clean=heavy&&f.pn!=='jab';
   if(!o.eight&&!clean){o.eight=true;o.round.down++;o.act='daze';o.t=0;o.dur=99;this.phase='eight';this.pt=0;this.who=o.i;this.say('eight',{i:o.i});return}
   return this.drop(o)}
  if(o.en<=0)o.en=8;
  if(head&&heavy&&o.en<30&&o.dazeCd<=0){o.act='daze';o.t=0;o.dur=2.1-.09*o.st[3];o.dazeCd=11;o.dz=1;this.say('daze',{i:o.i})}
  else if(o.act==='daze'){if(heavy){o.dur-=.5}}
  else if(!armored){o.act='stun';o.t=0;o.dur=Math.max(.11,st);o.sk=!head?'hitb':heavy||f.pn==='upper'?'hith':f.pn==='hook'?'hits':'hitl';o.fake=false}
  this.kick(o,P.push*(heavy?1.9:1)*f.big);
 }
 kick(o,v){const[ax,ay]=this.axis(),s=o.i?1:-1;o.kx=(o.kx||0)+ax*s*v*6;o.ky=(o.ky||0)+ay*s*v*6}
 drop(o){o.downs++;o.rdowns++;o.round.down++;o.act='down';o.t=0;this.phase='down';this.pt=0;this.who=o.i;this.count=0;this.up=0;this.upAt=0;this.stage='fall';this.say('down',{i:o.i,n:o.downs});
  if(o.rdowns>=3){this.tko=true}
  o.need=.9+.42*(o.downs-1)+(100-o.cap)*.007;o.meter=0;
  // when the computer gets up: a count, or never
  const k=o.cap/100*.75+o.st[1]*.035+(this.f[1-o.i].o.cpu?0:.0)-.30*(o.downs-1)+this.r()*.45-.12;o.rise=k>.42?cl(Math.round(9.4-k*5.2),3,9):99;if(o.o.never)o.rise=99}
 mash(i,v=1){const o=this.f[i];if(this.phase==='down'&&this.stage==='count'&&this.who===i&&!this.up){o.meter=Math.min(1,o.meter+.085*v/o.need)}}
 pause(dt){this.pt+=dt;const o=this.f[this.who];
  if(this.phase==='down'){
   o.t+=dt;
   if(this.stage==='fall'){if(this.pt>1.35){this.pt=0;this.stage='count';if(this.tko)return this.end(1-o.i,'TKO')}}
   else if(this.stage==='count'){
    const beat=1.0;const n=Math.floor(this.pt/beat);if(n>this.count){this.count=n;this.say('count',{n})}
    if(!this.up){if(o.o.cpu){if(this.count>=o.rise)this.up=1}else{o.meter=Math.max(0,o.meter-dt*.05*o.need);if(o.meter>=1&&this.count>=2)this.up=1}if(this.up){this.upAt=this.pt;this.say('rise',{i:o.i})}}
    if(!this.up&&this.count>=10)return this.end(1-o.i,'KO');
    if(this.up&&this.count>=8&&this.pt-this.upAt>1.1)this.resume(o)}
  }else if(this.phase==='eight'){
   const n=Math.floor((this.pt-.9)/.62);if(n>(this.count||0)&&n<=8){this.count=n;this.say('count',{n,st:1})}
   if(this.pt>6.4){this.count=0;this.resume(o)}
  }}
 resume(o){o.en=Math.max(26,o.cap*(this.phase==='eight'?.62:.55));o.wind=Math.max(o.wind,55);o.act='idle';o.t=0;o.chain=0;o.dazeCd=5;const w=1.05,q=this.f[1-o.i];
  const s=.55;for(const f of this.f){f.p=f.i?[w*s+.3,0]:[-w*s-.3,0];f.act='idle';f.t=0;f.buf=null}q.wind=Math.min(q.wcap,q.wind+30);this.phase='fight';this.count=0;this.say('box',{i:o.i})}
 space(dt){const[a,b]=this.f;
  for(const f of this.f){
   if(f.act==='punch'&&!f.done&&f.vx){const[ax,ay]=this.axis(),s=f.i?-1:1;f.p[0]+=ax*s*f.vx*dt;f.p[1]+=ay*s*f.vx*dt}else f.vx=0;
   if(f.kx||f.ky){f.p[0]+=f.kx*dt;f.p[1]+=f.ky*dt;const k=Math.exp(-dt*9);f.kx*=k;f.ky*=k;if(Math.abs(f.kx)+Math.abs(f.ky)<.01)f.kx=f.ky=0}}
  for(let k=0;k<2;k++){const d=this.dist();if(d<T.min){const[ax,ay]=this.axis(),q=(T.min-d)/2;a.p[0]-=ax*q;a.p[1]-=ay*q;b.p[0]+=ax*q;b.p[1]+=ay*q}
   for(const f of this.f){const L=T.ring;f.near=Math.abs(f.p[0])>L-.06||Math.abs(f.p[1])>L-.06;f.p[0]=cl(f.p[0],-L,L);f.p[1]=cl(f.p[1],-L,L)}}
 }
 endRound(){
  const[a,b]=this.f,s=f=>f.round.dmg+f.round.la*.45;let x=10,y=10;const q=s(a)-s(b);if(Math.abs(q)<1.5){if(this.r()<.5&&q!==0)q>0?y--:x--}else q>0?y--:x--;
  x-=a.round.down;y-=b.round.down;if(a.round.down&&!b.round.down&&x>=y)x=y-1;if(b.round.down&&!a.round.down&&y>=x)y=x-1;
  this.card.push([Math.max(6,x),Math.max(6,y)]);this.say('bell',{});
  if(this.round>=this.rounds){const t=this.totals();let w=t[0]>t[1]?0:t[1]>t[0]?1:(a.stats.dmg>=b.stats.dmg?0:1);return this.end(w,'DECISION')}
  this.phase='rest'}
 totals(){return this.card.reduce((s,c)=>[s[0]+c[0],s[1]+c[1]],[0,0])}
 next(){for(const f of this.f){f.cap=Math.min(100,f.cap+T.restCap+f.st[1]*.5);f.en=Math.min(f.cap,f.en+f.cap*T.restEnergy*(.8+.04*f.st[1]));f.wcap=Math.min(100,f.wcap+8);f.wind=f.wcap}this.round++;this.startRound()}
 end(w,how){if(this.phase==='over')return;this.phase='over';this.over={w,how,round:this.round,time:this.time};if(how!=='DECISION')this.card.push(w?['',how]:[how,'']);this.say('over',{w,how})}
}
