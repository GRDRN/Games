// Everyone who fights: how they move, swing, get hit, and what the enemies decide to do.
import * as THREE from '../lib/three.min.js';
import {clamp,lerp,ss} from './util.js';
import {Figure,Cape,stuff,thing,blend,sample,gait,stride,runArms,from,flatten,KEYS,REST,flames} from './figure.js';
import {M,ST,stepAt} from './moves.js';
import {height} from './land.js';
import {Trail} from './fx.js';
const V3=THREE.Vector3,TAU=Math.PI*2;export const wrap=a=>{a=(a+Math.PI)%TAU;return a<0?a+Math.PI:a-Math.PI};
// ---- every number that decides how hard it is
export const TUNE={hp:120,hpUp:16,st:100,stUp:8,armUp:.11,stBack:46,stBlock:16,flasks:4,heal:.55,dmg:{sword:25,great:41},
 cost:{l:15,h:27,roll:18,hop:12,jump:10,run:13,great:1.5},guard:{sword:.88,great:.55},guardCost:.95,
 hay:{hp:64,dmg:20,stance:6,poise:1,hours:70,walk:1.35,run:3.3,r:.36,wait:[.8,2.0],sight:12},
 watch:{hp:92,dmg:21,stance:9,poise:2.4,hours:120,walk:1.3,run:3.0,r:.38,wait:[.8,1.9],sight:13},
 serg:{hp:290,dmg:29,stance:17,poise:4.5,hours:500,walk:1.35,run:3.2,r:.46,wait:[.7,1.6],sight:13},
 boss:{hp:2200,dmg:28,stance:40,hours:4000,walk:1.7,run:3.6,r:1.0,wait:[.45,1.25]}};
const _v=new V3(),_w=new V3(),_a=new V3(),_b=new V3();
export class Actor{
 // a blow shakes a body: quick springs laid over whatever it is doing. dx,dz: which way the blow travels, p: how hard
 jolt(dx,dz,p,o={}){const J=this.J||(this.J={x:new Float32Array(9),v:new Float32Array(9)}),v=J.v,s=Math.sin(this.yaw),c=Math.cos(this.yaw),f=dx*s+dz*c,l=dx*c-dz*s,r=(Math.random()-.5)*.5,w=o.arm||0;J.on=1;
  if(!w){v[0]+=f*p*560;v[1]+=(l+r*.6)*p*520;v[2]-=(l+r)*p*330;v[3]-=f*p*330;v[4]-=l*p*520;v[5]+=l*p*1.0;v[6]-=p*1.1;v[7]+=f*p*1.5}v[8]+=(w||.5)*f*p*4.2;if(o.push){this.kx=(this.kx||0)+dx*o.push;this.kz=(this.kz||0)+dz*o.push}}
 settle(o,dt){const J=this.J;if(!J?.on)return;const{x,v}=J;let e=0;const W=[11,10.5,11,16,15,9,9,9,15],Z=[.34,.40,.42,.30,.34,.62,.60,.62,.36],n=Math.max(1,Math.ceil(dt/.009)),h=dt/n;for(let q=0;q<n;q++)for(let i=0;i<9;i++){v[i]+=(-W[i]*W[i]*x[i]-2*Z[i]*W[i]*v[i])*h;x[i]+=v[i]*h}for(let i=0;i<9;i++)e+=Math.abs(x[i])+Math.abs(v[i])*.02;if(e<.02){J.on=0;x.fill(0);v.fill(0);return}
  const L=(a,m)=>m*Math.tanh(a/m),a=L(x[0],46),b=L(x[1],50),r=L(x[2],28);o.sp[0]+=a;o.sp[1]+=b;o.sp[2]+=r;o.hr[1]+=b*.35;o.hd[0]+=a*.45+L(x[3],30);o.hd[1]+=b*.4+L(x[4],32);o.hd[2]+=r*.6;const X=L(x[5],.12),Y=L(x[6],.12),Q=L(x[7],.18);o.hip[0]+=X;o.hip[1]+=Y;o.hip[2]+=Q;const k=L(x[8],.22);
  // the hands go where the chest takes them
  for(const h of['rh','lh']){const s=h==='rh'?-1:1;o[h][0]+=X-r*.006;o[h][1]+=Y*.8-Math.abs(a)*.002-s*r*.004;o[h][2]+=Q+a*.0075-s*b*.0065+k}}
 constructor(G,o){this.G=G;Object.assign(this,{x:0,z:0,y:0,yaw:0,hp:1,max:1,sta:0,r:.38,team:1,stance:'sword',vx:0,vz:0,wx:0,wz:0,ph:Math.random(),t:0,mv:null,alive:true,poiseD:0,sb:0,air:0,vy:0,tm:0},o);const S=G.S;this.mat=stuff(S,o.tint||{},o.age??.35);this.f=new Figure(S,G.models[o.model],this.mat,{scale:o.k||1});S.scene.add(this.f.root);this.k=this.f.k;this.snap=blend(REST,REST,0);this.cur=blend(REST,REST,0);this.tmp={};this.sn=1;this.tips=[];this.home={x:this.x,z:this.z,yaw:this.yaw};this.trail=new Trail(S);this.root=this.f.root;S.movers.push(this.root,this.trail.o)}
 arm(name,side='r',o={}){const g=this.G.models[name];const t=thing(this.G.S,g,this.wm||(this.wm=stuff(this.G.S,this.wt||{},this.age??.35,false)));this.f.hold(side,t,o);t.visible=true;if(side==='r'){this.wpn=name;const p=g.geo.attributes.position;let y=0,q=null;for(let i=0;i<p.count;i++)y=Math.max(y,p.getY(i));if(name==='scythe'){let bx=0,by=0;for(let i=0;i<p.count;i++)if(p.getY(i)>y*.55&&Math.abs(p.getX(i))>Math.abs(bx)){bx=p.getX(i);by=p.getY(i)}q=[[bx,by],[bx*.66,lerp(y,by,.66)],[bx*.33,lerp(y,by,.33)],[0,y*.9]]}else if(name==='clapper')q=[[0,y*.95],[0,y*.72],[0,y*.45]];else if(name==='spear')q=[[0,y],[0,y*.8],[0,y*.55]];else q=[[0,y],[0,y*.72],[0,y*.45],[0,y*.2]];this.blade=q;this.tips=q.map(()=>[new V3(),new V3()])}return t}
 get fx(){return Math.sin(this.yaw)}get fz(){return Math.cos(this.yaw)}
 dist(o){return Math.hypot(o.x-this.x,o.z-this.z)}ang(o){return wrap(Math.atan2(o.x-this.x,o.z-this.z)-this.yaw)}
 play(n,o={}){const m=M[n];this.keep();this.tr=m.tr;this.trn=n;if(!o.at&&!m.upper&&!m.fixed0&&!this.jumping){this.tr=from(m.tr,this.cur,this.speed(m));this.sn=1}this.mv=m;this.t=o.at||0;this.rate=o.rate||1;this.bl=o.bl||.09;this.did={};this.hitOn=new Set();this.held=0;this.chg=0;this.leap=null;this.said=0;return m}
 // a turned-over body comes back the short way
 keep(){const t=this.cur.tb;if(t)for(let i=0;i<3;i+=2){const r=Math.round(t[i]/360)*360;t[i]-=r}for(const k of KEYS)this.snap[k]=[...this.cur[k]];this.sn=0;this.off=null}
 // how fast every part was moving a moment ago (feet start from rest: they stand on the ground)
 speed(){const a=flatten(this.cur),b=this.prv||a,d=this.pdt||1;let n=0;for(const k of KEYS)for(let i=0;i<REST[k].length;i++,n++){a[n]=k==='rf'||k==='lf'||k==='tb'||k==='bl'?0:clamp((a[n]-b[n])/d,-(k==='sp'||k==='hr'||k==='hd'?500:9),k==='sp'||k==='hr'||k==='hd'?500:9)*.8}return a}
 stop(){if(this.mv)this.keep();this.bl=.18;this.mv=null}
 turnTo(a,rate,dt){const d=wrap(a-this.yaw);this.yaw=wrap(this.yaw+clamp(d,-rate*dt,rate*dt));return d}
 put(x,z,yaw){this.x=x;this.z=z;this.yaw=yaw??this.yaw;this.y=height(x,z);this.vx=this.vz=this.wx=this.wz=0;this.air=0;this.vy=0;this.kx=this.kz=0;if(this.J)this.J.on=0,this.J.x.fill(0),this.J.v.fill(0);this.mv=null;this.sn=1;this.pose(0);this.f.root.updateMatrixWorld(true);this.sweep(true);this.cape?.reset()}
 // one step of time: move, bend, swing
 step(dt){const G=this.G,k=this.k;if(this.slowT>0)this.slowT-=dt;let m=this.mv;
  if(m){const t0=this.t;let d=dt*this.rate;if(m.hold&&t0<m.hold&&t0+d>=m.hold&&this.holding&&this.chg<m.holdMax){this.chg+=dt;d=m.hold-1e-4-t0;this.G.onCharge?.(this)}this.t=Math.min(t0+d,m.dur);
   let s=(stepAt(m,this.t)-stepAt(m,t0))*k;if(s>0&&this.near!==undefined)s=Math.min(s,Math.max(0,this.near));const c=this.rollA??this.yaw;this.x+=Math.sin(c)*s;this.z+=Math.cos(c)*s;
   if(m.leap&&this.leap){const[a,b,h]=m.leap,u=clamp((this.t-a)/(b-a)),u0=clamp((t0-a)/(b-a));this.x+=this.leap.x*(u-u0);this.z+=this.leap.z*(u-u0);this.air=u>0&&u<1?4*u*(1-u)*h*k*.8:0}
   if(m.ram){const[a,b]=m.ram;if(this.t>a&&this.t<b){const v=8.2*dt*ss(a,a+.4,this.t);this.x+=this.fx*v;this.z+=this.fz*v}}
   this.moved?.(t0,this.t);if(this.mv===m&&this.t>=m.dur){this.mv=null;this.done?.(m);if(!this.mv&&!m.stay){this.keep();this.bl=.12}}}
  const a=Math.min(1,dt*9);this.vx+=(this.wx-this.vx)*a;this.vz+=(this.wz-this.vz)*a;const free=!this.mv||this.mv.upper;if(free&&!this.fixed){this.x+=(this.fz*this.vx+this.fx*this.vz)*dt;this.z+=(-this.fx*this.vx+this.fz*this.vz)*dt}else if(!free){if(this.team!==2&&!this.mv.roll){let g=Math.max(0,this.vz)*dt*.8;if(this.near!==undefined)g=Math.min(g,Math.max(0,this.near));this.x+=this.fx*g;this.z+=this.fz*g}this.vx*=1-a;this.vz*=1-a}
  if(this.kx||this.kz){const e=Math.exp(-dt*8);this.x+=this.kx*dt;this.z+=this.kz*dt;this.kx*=e;this.kz*=e;if(Math.abs(this.kx)+Math.abs(this.kz)<.03)this.kx=this.kz=0}if(this.alive||this.team===0){_v.set(this.x,0,this.z);if(this.team!==2)G.land.push(_v,this.r);else G.pushBoss(_v,this);this.x=_v.x;this.z=_v.z}
  const g=height(this.x,this.z)+(this.x>8&&this.x<20&&this.z<-262?0:0);if(this.jumping){this.vy-=19*dt;this.air+=this.vy*dt;if(this.air<=0&&this.vy<0){this.air=0;this.jumping=false;this.land?.()}}this.y+=(g-this.y)*Math.min(1,dt*18);this.pose(dt);this.sweep()}
 pose(dt){const f=this.f,k=this.k,st=ST[this.stance],m=this.mv,o=this.cur;blend(st,st,0,o);if(!m&&!this.jumping){const b=Math.sin(this.G.time*1.7+this.home.x);o.sp[0]+=b*.9;o.rh[1]+=b*.006;o.lh[1]+=b*.006;o.hip[1]+=b*.004}
  const sp=Math.hypot(this.vx,this.vz)/k;let foot=null;if((!m||m.upper)&&!this.jumping){const s0=this.ph;this.ph=(this.ph+sp*dt/Math.max(.7,stride(sp))*1)%1;const g=gait(o,st,this.vx/k,this.vz/k,this.ph,this.team===2?1.7:1);if(sp>.5){const a=s0<.02||s0>this.ph,b=s0<.52&&this.ph>=.52;if(a||b)this.G.foot(this,g.run)}
   if(g.run>0&&this.team===0){const r=g.run*(this.guard?0:1);runArms(o,r,this.ph)}}
  if(this.jumping&&!m){const u=clamp(this.vy/6,-1,1);o.hip[1]-=.04;o.sp[0]+=10+u*6;o.rf=[-.15,.10+.12*Math.max(0,u+.4),-.26,-18,34];o.lf=[.13,.26,.22,8,6];o.lh=[.42,1.24,.16];o.rh=[-.46,1.12,.02]}
  if(m){const p=sample(this.trn===m.n?this.tr:m.tr,this.t,this.tmp);const s=m.rel?0:stepAt(m,this.t);const u=m.upper?this.up||(this.up=0,0):1;if(m.upper){const w=ss(0,.18,this.t)*ss(m.dur,m.dur-.25,this.t);for(const q of['sp','hd','lh','ln','ld','le','rh','rd'])for(let i=0;i<o[q].length;i++)o[q][i]=lerp(o[q][i],p[q][i],w)}else{const L=m.lead*ss(0,.12,this.t)*ss(m.dur,m.dur*.6,this.t),p2=L?sample(this.trn===m.n?this.tr:m.tr,Math.min(m.dur,this.t+L),this.tmp2||(this.tmp2={})):p;/* hips go first, then the chest, then the hand */if(L){p.hr=p2.hr;p.hip=p2.hip;for(let i=0;i<3;i++)p.sp[i]=lerp(p.sp[i],p2.sp[i],.45)}for(const q of KEYS)o[q]=q==='rf'||q==='lf'?[p[q][0],p[q][1],p[q][2]-s,p[q][3],p[q][4]]:[...p[q]];if(!m.rel&&!m.roll)for(const q of['rf','lf']){const r=o[q],b=o.hip[2]-.26-r[2];if(b>0&&r[1]<.02&&r[4]<30)r[4]=Math.max(r[4],Math.min(38,b*150))}}}
  // into and out of moves: carry the leftover motion and let it die away
  if(this.sn<1){if(!this.off){this.off={};const v=this.speed();let n=0;for(const q of KEYS){const a=this.off[q]=[];for(let i=0;i<o[q].length;i++)a.push((this.snap[q][i]??o[q][i])-o[q][i]);a.v=[...v.slice(n,n+REST[q].length)];n+=REST[q].length}}
   const T=(this.bl||.09)*1.7;this.sn=Math.min(1,this.sn+dt/T);const x=this.sn,w=(1-x)**3;for(const q of KEYS){const f=this.off[q];for(let i=0;i<o[q].length;i++)o[q][i]+=w*((f[i]||0)*(1+3*x)+(f.v[i]||0)*T*x)}}
  if(dt>.002){const b=this.prv||new Float32Array(90);this.prv=this.was||flatten(o);this.was=flatten(o,b);this.pdt=dt}
  // a blade on its way round to the far side goes out past the shoulder, never through a flip
  {const d=o.rd,l=Math.hypot(d[0],d[1],d[2]);if(l<.75){const b=(.75-l)*1.2;d[0]-=b*.9;d[1]-=b*.25}}
  this.lean(o,dt,m);this.settle(o,dt);this.drape(dt);this.shape?.(o,dt);let sp2=0;if(m?.spin){const[a,b,d]=m.spin;sp2=d*Math.PI/180*ss(a,b,this.t)}
  const R=f.root;R.position.set(this.x,this.y+this.air,this.z);if(this.shk){if(this.G.frz>0){const j=.035*this.shk*(this.jt=-(this.jt||1));R.position.x+=j*this.fz;R.position.z-=j*this.fx}else this.shk=0}{const w=this.rollA!==undefined&&m?.roll?wrap(this.rollA-this.yaw):0,r=this.ro||0;this.ro=wrap(r+wrap(w-r)*(1-Math.exp(-dt*(m?.roll?30:13))))}R.rotation.y=this.yaw+sp2+this.ro;const c=Math.cos(R.rotation.y),s=Math.sin(R.rotation.y),gh=q=>{if(this.air>.05)return 0;const X=q[0]*k,Z=q[2]*k;return clamp((height(this.x+X*c+Z*s,this.z-X*s+Z*c)-this.y)/k,-.35,.35)};f.apply(o,gh(o.lf),gh(o.rf));R.updateMatrixWorld(true)}
 // what hangs from them follows a little late
 drape(dt){const u=this.mat.u.uSway.value,h=this.hg;if(!h||!(dt>0)||Math.hypot(this.x-h.x,this.z-h.z)>1.2){this.hg={x:this.x,z:this.z,vx:0,vz:0,px:this.x,pz:this.z,y:this.yaw,vy:0,py:this.yaw};if(!h)this.mat.u.uHang.value.set(/ringer|keeper/.test(this.model)?1:0,this.model==='latecomer'?1:0);if(dt>0)u.set(0,0,0);return}
  const W=12.5,D=8.5,n=Math.max(1,Math.ceil(dt/.012)),e=dt/n,vx=(this.x-h.px)/dt*.72,vz=(this.z-h.pz)/dt*.72;h.px=this.x;h.pz=this.z;for(let i=0;i<n;i++){h.vx+=(W*W*(this.x-h.x)-D*(h.vx-vx))*e;h.vz+=(W*W*(this.z-h.z)-D*(h.vz-vz))*e;h.x+=h.vx*e;h.z+=h.vz*e;h.vy+=(W*W*wrap(this.yaw-h.y)-D*h.vy)*e;h.y+=h.vy*e}
  const k=this.k,dx=(h.x-this.x)/k,dz=(h.z-this.z)/k,l=Math.hypot(dx,dz)+1e-5,g=.17*Math.tanh(l*1.1/.17)/l,s=Math.sin(this.yaw),c=Math.cos(this.yaw),J=this.J?.on?this.J.x[7]*.5:0;u.set((dx*c-dz*s)*g,(dx*s+dz*c)*g-J*.4,clamp(wrap(h.y-this.yaw),-.55,.55))}
 // weight: into a start, back from a stop, inward on a turn
 lean(o,dt,m){const w=dt>0?Math.min(1,dt*8):1,k=this.k,t=m&&!m.upper||this.jumping?0:1,a=clamp((this.wz-this.vz)/k*5.5,-9,11)*t,b=clamp((this.wx-this.vx)/k*4.5,-7,7)*t,y=dt>0?clamp(wrap(this.yaw-(this.y0??this.yaw))/dt,-7,7):0,c=clamp(y*Math.hypot(this.vx,this.vz)*.55,-11,11)*t;this.y0=this.yaw;const q=this.ln||(this.ln=[0,0,0]);q[0]+=(a-q[0])*w;q[1]+=(b-q[1])*w;q[2]+=(c-q[2])*w;o.sp[0]+=q[0];o.hip[2]+=q[0]*.003;o.sp[2]-=q[1]+q[2];o.hip[0]+=(q[1]+q[2])*.0035;o.hr[2]-=q[2]*.5;o.hd[2]-=q[2]*.35}
 sweep(re){if(!this.blade)return;this.blade.forEach(([x,y],i)=>{const[a,b]=this.tips[i];if(!re)a.copy(b);this.f.tip('r',y,b,x);if(re)a.copy(b)})}
 // does anything of mine touch them during this step?
 touch(o,pad){for(const[a,b]of this.tips){for(let i=1;i<=4;i++){const u=i/4,x=lerp(a.x,b.x,u),y=lerp(a.y,b.y,u),z=lerp(a.z,b.z,u);if(Math.hypot(x-o.x,z-o.z)<o.r+pad&&y>o.y+o.air-.2&&y<o.y+o.air+2.0*o.k)return _w.set(x,y,z)}}return null}
 blade2(){return[this.tips.at(-1)[1],this.tips[0][1]]}
 stain(n){const u=this.mat.u.uHurt.value;u.x=clamp(u.x+n,0,.85)}
 say(id,t){this.G.say(id,t,this)}
 free(){this.root.removeFromParent()}
}
// ---- field hands, watchmen and their captain
const KIT={hay:{model:'haymaker',stance:'hay',w:'scythe',wo:{two:.42},tint:{4:[.21,.165,.105],11:[.115,.095,.068]},age:.55,moves:[['hswing',2.4,3],['hhook',2.7,2],['htwirl',3.4,2]],hurt:'hhurt',stag:'hstag',die:'hdie',lines:['b1','b2','b3'],idle:'reap'},
 watch:{model:'watchman',stance:'watch',up:'watchUp',w:'spear',wo:{two:-.3},sh:1,tint:{4:[.085,.100,.125],11:[.075,.075,.080]},age:.75,moves:[['wthrust',3.1,3],['wtwo',3.6,2],['wbash',2.0,2],['wsweep',2.8,1.5]],hurt:'whurt',stag:'wstag',die:'wdie',lines:['b4','b5','b6']},
 serg:{model:'watchman',stance:'great',w:'greatsword',wo:{two:-.2},k:1.24,tint:{dye:[1.9,.28,.25,1],0:[.115,.105,.10,1,.45],4:[.13,.022,.018],11:[.06,.055,.055]},age:.6,moves:[['gl1',3.0,3],['gh1',3.4,1.6],['gl3',3.2,1.8],['grun',5.4,1.5]],hurt:'whurt',stag:'wstag',die:'wdie',lines:[null,'b5','b6'],rate:.80}};
export class Foe extends Actor{
 constructor(G,kind,x,z,yaw,o={}){const K=KIT[kind],T=TUNE[kind];super(G,{x,z,yaw,model:K.model+(G.q.phone?'-lo':''),stance:K.stance,tint:K.tint,age:K.age,k:(K.k||1)*(o.k||(.97+.07*Math.random())),r:T.r,kind});this.K=K;this.T=T;this.o=o;this.mat.u.uTone.value=.80+.30*Math.random();this.max=this.hp=T.hp*(G.day||1);this.arm(K.w,'r',K.wo);if(K.sh)this.arm('shield','l',{shield:1});this.home={x,z,yaw};this.reset()}
 reset(){this.alive=true;this.hp=this.max;this.sb=0;this.st='idle';this.wait=Math.random()*2;this.gone=0;this.root.visible=true;this.stance=this.K.stance;this.mat.u.uHurt.value.x=0;this.put(this.home.x,this.home.z,this.home.yaw);this.tok=false;this.seen=false;this.away=false;this.token=0;if(this.K.idle){this.play(this.K.idle,{at:Math.random()*3})}}
 wake(q){if(this.st!=='idle'&&this.st!=='back')return;this.st='fight';this.wait=.5+Math.random()*.6;if(this.mv===M[this.K.idle])this.stop();if(!this.seen){this.seen=true;if(!q)this.say(this.K.lines[1],2.2)}}
 think(dt){const G=this.G,P=G.P,T=this.T,d=this.dist(P);let an=this.ang(P);this.near=undefined;if(this.alive&&d<30&&(this.losT=(this.losT||0)-dt)<=0){this.losT=.25+Math.random()*.1;this.see=G.land.open(this.x,this.z,P.x,P.z,this.y+.6);if(!this.see&&this.st==='fight'){this.goal=null;for(let i=G.crumbs.length-1;i>=0;i--){const c=G.crumbs[i];if(G.land.open(this.x,this.z,c[0],c[1],this.y+.6)){this.goal=c;break}}}}if(!this.alive){this.wx=this.wz=0;this.gone+=dt;if(this.gone>4.5&&this.root.visible){this.air-=dt*.35;if(this.gone>7)this.root.visible=false}return}
  if(this.sb>0&&G.time-(this.lastHit||0)>4)this.sb=Math.max(0,this.sb-dt*2);
  if(this.st==='idle'){this.wx=this.wz=0;if(this.K.idle&&!this.mv)this.play(this.K.idle);const s=T.sight*(P.sneak?.5:1);if(P.alive&&d<s&&(Math.abs(an)<1.25||d<3.4)&&Math.abs(P.y-this.y)<4&&this.see&&!G.night)this.wake();else if(d<16&&(this.mut=(this.mut||6+Math.random()*9)-dt)<0){this.mut=14+Math.random()*10;if(this.K.lines[0])this.say(this.K.lines[0],2.2)}return}
  const hd=Math.hypot(this.x-this.home.x,this.z-this.home.z);if(this.st==='back'){const a=Math.atan2(this.home.x-this.x,this.home.z-this.z);if(hd<.8){this.st='idle';this.yaw=this.home.yaw;return}this.turnTo(a,4,dt);this.wz=T.walk*1.3;this.wx=0;if(d<6&&P.alive&&hd<18)this.st='fight';return}
  if(!P.alive||hd>30||d>26){this.tok=false;if(!this.mv)this.st='back';return}
  if(this.mv){const m=this.mv;if(m.hits.length||m.shock){if(this.t<(m.turn??.3))this.turnTo(this.yaw+an,(m===M.grun?3:2.6),dt);this.near=d-P.r-this.r-.22}this.wx=this.wz=0;return}
  if(this.see===false){this.stance=this.K.stance;const c=this.goal;if(!c){this.wx=this.wz=0;if((this.lost=(this.lost||0)+dt)>4){this.lost=0;this.st='back'}return}this.turnTo(Math.atan2(c[0]-this.x,c[1]-this.z),4,dt);this.wz=T.run*.8;this.wx=0;if(Math.hypot(c[0]-this.x,c[1]-this.z)<.5)this.losT=0;return}this.lost=0;
  const up=this.K.up;if(up)this.stance=d<6.5?up:this.K.stance;this.turnTo(this.yaw+an,3.4,dt);this.wait-=dt;const reach=Math.max(...this.K.moves.map(m=>m[1]))*this.k;const others=G.foes.filter(f=>f!==this&&f.alive&&f.mv?.hits?.length&&f.st==='fight').length;const may=others<(G.easy?1:2);
  if(this.wait<0&&may){if(d<reach&&Math.abs(an)<.6){const c=this.K.moves.filter(m=>d<m[1]*this.k+.2&&(m[1]<5||d>3));let s=c.reduce((a,m)=>a+m[2],0)*Math.random(),q=c[0];for(const m of c){s-=m[2];if(s<=0){q=m;break}}if(q){this.play(q[0],{rate:this.K.rate||1,bl:.16});this.wait=lerp(...T.wait,Math.random())*(G.easy?1.3:1);this.side=Math.random()<.5?-1:1;return}}this.wz=d>5?T.run:T.walk*1.25;this.wx=0;return}
  // keep a little apart, circling
  const want=may?2.7*this.k:3.9*this.k;this.wz=d>7?T.run:d>want+.4?T.walk:d<want-.5?-T.walk*.8:0;this.wx=d<7?(this.side||1)*T.walk*.55:0;if(Math.random()<dt*.3)this.side=-(this.side||1)}
 moved(t0,t){const m=this.mv,G=this.G;for(const s of['sw','sw2','sw3'])if(m[s]&&t0<m[s]&&t>=m[s])G.snd('swing',this,{big:this.k>1.1||this.kind==='hay'});m.hits.forEach((h,i)=>{if(t>=h.t0&&t0<=h.t1&&!this.did[i]){const P=G.P;let p=null;if(h.side==='l'){if(this.dist(P)<1.15+P.r&&Math.abs(this.ang(P))<.8)p=_w.set(P.x-this.fx*-.0,P.y+1.2,P.z)}else p=this.touch(P,.13);if(p&&G.land.open(this.x,this.z,P.x,P.z,this.y+1)&&G.hitPlayer(this,this.T.dmg*h.m*(G.hard||1),{p:h.p||1,at:p}))this.did[i]=1}});if(m.shock)for(const s of m.shock)if(t0<s.t&&t>=s.t){const p=this.blade2()[1];G.fx.dust(_a.set(p.x,height(p.x,p.z),p.z),10,1.1);G.snd('thud',this);G.shake(.10,p)}
  this.lit=m.hits.some(h=>t>h.t0-.04&&t<h.t1+.02)}
 // d damage, p how hard it shakes them. returns what happened
 hurt(d,o){const G=this.G,P=G.P,front=Math.abs(this.ang(P))<1.15;if(!this.alive)return null;this.wake(true);this.lastHit=G.time;const open=this.mv&&this.mv.open;if(this.stance==='watchUp'&&!this.mv&&front&&!o.crit){this.sb+=o.p*1.05;if(this.sb<this.T.stance&&o.p<2.2){this.hp-=d*.12;this.play('wguard');this.wait=Math.min(this.wait,.25);if(this.hp<=0)this.hp=1;return'guard'}if(this.sb<this.T.stance){d*=.6;this.hp-=d;this.play(this.K.hurt);if(this.hp<=0)return this.fall();return'hit'}}
  this.hp-=d;this.stain(.16+.25*d/this.max);this.sb+=o.p;if(this.hp<=0)return this.fall();if(o.crit)return'hit';if(this.sb>=this.T.stance&&!open){this.sb=0;this.play(this.K.stag,{bl:.06});return'break'}
  const m=this.mv,arm=m&&m.hits.length&&this.t>m.hits[0].t0-.30;this.poiseD=(this.poiseD||0)+o.p;if(!open&&(this.poiseD>=this.T.poise&&!(arm&&this.kind!=='hay')||!m&&this.kind==='hay')){this.poiseD=0;this.play(this.K.hurt,{bl:.05});this.wait=Math.max(this.wait,.35)}return'hit'}
 fall(){this.hp=0;this.alive=false;this.lit=false;this.play(this.K.die,{bl:.06});this.mv={...this.mv,stay:1};this.done=()=>{this.mv={...M[this.K.die],stay:1,dur:1e9,hits:[]};this.t=M[this.K.die].dur};this.wx=this.wz=0;if(Math.random()<.6)this.say(this.K.lines[2],2.4);return'kill'}
}
Foe.prototype.done=function(){};
// ---- Orsolo, who stopped the bell
export class Boss extends Actor{
 constructor(G,x,z){super(G,{x,z,yaw:0,model:'ringer'+(G.q.phone?'-lo':''),stance:'ring',k:2.05,r:1.0,team:2,age:.4,kind:'boss',tint:{4:[.13,.020,.016]}});this.T=TUNE.boss;this.arm('clapper','r',{two:-.24});const S=G.S;this.bell=thing(S,G.models.bell,stuff(S,{1:[.50,.33,.12,1,.34]},.28,false));this.bell.scale.setScalar(2.05);S.scene.add(this.bell);S.movers.push(this.bell);this.bp=new V3();this.bv=new V3();this.ring=0;
  this.cape=null;this.fire=flames(S,this.f,G.models['ringer'+(G.q.phone?'-lo':'')].flames);const lg=new THREE.TorusGeometry(.075,.022,6,10).scale(1,1.45,1);this.ch=new THREE.InstancedMesh(lg,S.atm(new THREE.MeshStandardMaterial({color:0x2a2119,metalness:.8,roughness:.5}),{key:'chain'}),26);this.ch.castShadow=true;this.ch.frustumCulled=false;S.scene.add(this.ch);S.movers.push(this.ch);this.home={x,z,yaw:0};this.reset()}
 reset(){this.max=this.hp=this.T.hp*(this.G.day||1);this.alive=true;this.phase=1;this.sb=0;this.st='wait';this.stance='ring';this.wait=1;this.cd={};this.bellHits=0;this.tolls=0;this.mat.u.uHurt.value.x=0;this.put(this.home.x,this.home.z,this.home.yaw);this.loose=0;this.setBell(0,true)}
 show(v){this.root.visible=this.bell.visible=this.ch.visible=v}
 start(){this.st='fight';this.wait=1.6}
 // on his back, then at the end of its chain
 setBell(dt,snap){const f=this.f,b=this.bell;if(this.loose<1){const p=f.at('spine_03',_a.set(0,1.62,-.50),_b);f.turn.localToWorld(p);b.position.copy(p);b.quaternion.setFromRotationMatrix(f.turn.matrixWorld).multiply(f.bn.spine_03.R).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-.12+Math.sin(this.G.time*23)*this.ring*.10,0,0)));b.scale.setScalar(2.05);this.bp.copy(p);this.bv.set(0,0,0)}
  else{const o=this.cur.bl;const w=f.turn.localToWorld(_a.set(o[0],Math.max(.30,o[1]),o[2]));const fast=this.mv&&(this.mv.hits.some(h=>h.bell)||this.mv.n==='oroar'),s=fast?26:9;if(snap)this.bp.copy(w);const pv=_w.copy(this.bp);this.bp.lerp(w,Math.min(1,dt*s));const g=height(this.bp.x,this.bp.z)+.62;if(this.bp.y<g)this.bp.y=g;this.bv.copy(this.bp).sub(pv).multiplyScalar(1/Math.max(dt,.001));b.position.copy(this.bp);const h=f.held.l?0:0;const hand=f.turn.localToWorld(_v.copy(f.grip.l.p));const up=_w.copy(hand).sub(this.bp);if(this.bp.y<g+.05&&!fast)up.y+=6;up.normalize();b.quaternion.slerp(new THREE.Quaternion().setFromUnitVectors(new V3(0,1,0),up),Math.min(1,dt*12))}
  // the chain
  const A=f.turn.localToWorld(_v.copy(this.loose<1?_a.set(.22,1.30,.16):f.grip.l.p)),B=_w.set(0,.66,0).applyQuaternion(b.quaternion).multiplyScalar(2.0).add(b.position),n=this.ch.count=26,L=A.distanceTo(B),sag=Math.max(0,3.2-L)*.35,m=new THREE.Matrix4(),q=new THREE.Quaternion(),d=B.clone().sub(A).normalize(),tw=new THREE.Quaternion();q.setFromUnitVectors(new V3(0,1,0),d);for(let i=0;i<n;i++){const u=(i+.5)/n,p=A.clone().lerp(B,u);p.y-=Math.sin(u*Math.PI)*sag;tw.copy(q).multiply(new THREE.Quaternion().setFromAxisAngle(new V3(0,1,0),i%2?1.57:0));m.compose(p,tw,new V3(1.1,Math.max(.7,L/n/.19),1.1));this.ch.setMatrixAt(i,m)}this.ch.instanceMatrix.needsUpdate=true;this.ch.visible=this.root.visible&&this.loose>=1;this.ring*=Math.exp(-dt*1.2)}
 choose(){const P=this.G.P,d=this.dist(P),an=Math.abs(this.ang(P)),t=this.G.time,ok=n=>(this.cd[n]||0)<t,c=[],add=(n,w,cd=0)=>{if(ok(n)&&n!==this.last)c.push([n,w,cd])};if(this.phase===1){if(an>1.9&&d<4.6)add('osit',7,5);if(an<1.2){if(d<5.2){add('oslam',3);add('osweep',3.2);add('opoke',2)}if(d>4.4&&d<11)add('oleap',3.4,7);if(d>6.5)add('oram',2.6,12)}}
  else{if(this.tolls===0&&d<14)add('otoll',9,16);if(an>1.9&&d<4.6)add('owhirl',4,7);if(an<1.3){if(d<6.4){add('oflail',3.4);add('oslam2',2.6)}if(d<8.5)add('otoll',2.2,16);if(d>3&&d<9)add('owhirl',1.8,13)}}
  if(!c.length)return null;let s=c.reduce((a,q)=>a+q[1],0)*Math.random();for(const q of c){s-=q[1];if(s<=0)return q}return c[0]}
 think(dt){const G=this.G,P=G.P;this.near=undefined;if(!this.alive||this.st==='wait'){this.wx=this.wz=0;return}const d=this.dist(P),an=this.ang(P);if(this.sb>0&&G.time-(this.lastHit||0)>6)this.sb=Math.max(0,this.sb-dt*2);
  if(this.mv){const m=this.mv;if(m.hits.length&&this.t<(m.turn??.3))this.turnTo(this.yaw+an,m.ram?(this.t<.6?2.6:.75):this.phase===2?2.3:2.0,dt);if(m.next&&!this.did.nx&&this.t>m.nextAt&&P.alive&&d<6){this.did.nx=1;if(Math.random()<(this.phase===2?.75:.5)){this.play(m.next,{bl:.2});return}}if(!m.ram&&!m.leap&&!m.rel)this.near=d-P.r-this.r*.8-.4;this.wx=this.wz=0;return}
  if(!P.alive){this.wx=0;this.wz=0;return}
  if(this.phase===1&&this.hp<this.max*.55){this.turn2();return}
  if(this.hp<this.max*.16&&!this.k6){this.k6=1;this.say('k6',3.4)}
  this.turnTo(this.yaw+an,this.phase===2?2.0:1.7,dt);this.wait-=dt;if(this.wait<0){const q=this.choose();if(q){const m=this.play(q[0],{bl:.22,rate:this.phase===2?1.06:1});this.last=q[0];if(q[2])this.cd[q[0]]=G.time+q[2];this.wait=lerp(...this.T.wait,Math.random())*(this.phase===2?.8:1);if(m.leap){const l=Math.max(0,Math.min(9,d-2.6));this.leap={x:Math.sin(this.yaw+an)*l,z:Math.cos(this.yaw+an)*l}}return}}
  this.wz=d>8?this.T.run:d>4.2?this.T.walk*1.15:d<2.6?-this.T.walk*.7:.3;this.wx=d<6?Math.sin(G.time*.4)*.6:0}
 turn2(){this.phase=2;this.stance='ring2';this.play('oroar',{bl:.3});this.sb=0;this.wait=.6;this.k3=1;this.G.onPhase2(this)}
 shape(o,dt){}
 moved(t0,t){const m=this.mv,G=this.G,P=G.P;for(const s of['sw','sw2','sw3'])if(m[s]&&t0<m[s]&&t>=m[s])G.snd('swing',this,{big:2});
  if(m.n==='oroar'&&this.loose<1&&t>1.38){this.loose=1;this.setBell(0,true);G.snd('break',this);G.fx.sparks(this.bp,0,0,40)}
  m.hits.forEach((h,i)=>{if(t<h.t0||t0>h.t1||this.did[i])return;let p=null;if(h.body){if(this.dist(P)<this.r+P.r+.75&&Math.abs(this.ang(P))<1.3)p=_w.set(P.x,P.y+1.1,P.z)}else if(h.bell){if(this.bp.distanceTo(_a.set(P.x,P.y+P.air+.9,P.z))<1.55)p=_w.set(P.x,P.y+1.1,P.z)}else p=this.touch(P,.34);if(p&&G.hitPlayer(this,this.T.dmg*h.m*(G.hard||1),{p:h.p||4,at:p,big:1})){this.did[i]=1}});
  if(m.ram&&t>.65&&t<2.1){if(Math.random()<.35)G.fx.dust(_a.set(this.x-this.fx,this.y,this.z-this.fz),2,1.3);if(this.bumped&&t>.95){this.bumped=0;G.shake(.5,this);G.snd('thud',this,{big:1});this.toll(1);G.fx.dust(_a.set(this.x+this.fx,this.y+1,this.z+this.fz),24,2);this.sb=0;this.play('ostag',{bl:.08});G.hint('bump');return}}
  if(m.shock)for(const s of m.shock)if(t0<s.t&&t>=s.t){const p=_a;if(s.at==='tip')p.copy(this.tips[0][1]);else if(s.at==='bell')p.copy(this.bp);else if(s.at==='back')p.set(this.x-this.fx*1.7,0,this.z-this.fz*1.7);else p.set(this.x,0,this.z);p.y=height(p.x,p.z);const q=p.clone();G.fx.dust(q,26,2.2);G.snd('boom',this);G.shake(s.wave?.62:.42,q);const R=s.r*(s.wave?1:this.k*.62);if(s.bell)this.toll(s.wave?1.3:1);if(s.wave){G.wave(q,R*2.0,13,this.T.dmg*s.m*(G.hard||1),this)}else{G.fx.ring(q,R*1.2,.34,[.8,.6,.35],.35);if(s.m&&Math.hypot(P.x-q.x,P.z-q.z)<R+P.r&&P.air<.35&&!this.did['s'+s.t]&&m.n!=='oroar')G.hitPlayer(this,this.T.dmg*s.m*(G.hard||1),{p:4,at:_w.set(P.x,P.y+.8,P.z),big:1,shock:1});if(m.n==='oroar'&&this.dist(P)<7)G.shove(this,5)}if(s.hour){this.tolls++;G.lowerSun(m.n==='oroar'?.45:.38);if(m.n==='otoll'&&!this.k5){this.k5=1;this.say('k5',2.6)}}}
  this.lit=m.hits.some(h=>!h.bell&&!h.body&&t>h.t0-.05&&t<h.t1+.02)}
 toll(v=1){this.ring=v;this.G.snd('toll',this,{v})}
 hurt(d,o){const G=this.G,P=G.P;if(!this.alive||this.st==='wait')return null;this.lastHit=G.time;const back=Math.abs(this.ang(P))>1.95&&this.loose<1,open=this.mv?.open;if(open)d*=1.25;if(back&&!o.crit){this.toll(.55+.2*o.p);this.sb+=o.p*1.9;d*=.72;if(!this.k3){this.k3=1;this.say('k3',2.8)}G.hint('bell')}else this.sb+=o.p*.8;this.hp-=d;this.stain(back?0:.02);if(this.hp<=0){this.hp=0;this.alive=false;this.lit=false;this.play('odie',{bl:.2});this.done=()=>{this.mv={...M.odie,dur:1e9,stay:1,hits:[]};this.t=5.2};G.onBossDown(this);return'kill'}
  if(!o.crit&&!open&&this.sb>=this.T.stance&&this.mv?.n!=='oroar'){this.sb=0;this.play('ostag',{bl:.1});this.wait=.5;G.snd('stagger',this);return'break'}return back?'bell':'hit'}
 step(dt){super.step(dt);this.setBell(dt)}
}
Boss.prototype.done=function(){};
// ---- you
export class Player extends Actor{
 constructor(G){super(G,{model:'latecomer'+(G.q.phone?'-lo':''),stance:'sword',team:0,r:.34,age:.12,kind:'you'});this.gear={};this.wm=stuff(G.S,{},.10,false);this.swords={sword:thing(G.S,G.models.longsword,this.wm),great:thing(G.S,G.models.greatsword,this.wm)};this.sh=thing(G.S,G.models.shield,this.wm);this.cape=new Cape(G.S,this.f,{pic:G.models['latecomer'+(G.q.phone?'-lo':'')].cape,phone:G.q.phone});G.S.movers.push(this.cape.mesh);this.has={great:false};this.use('sword');this.buf=null;this.combo=0}
 use(w){this.w=w;for(const s of['r','l'])if(this.f.held[s]){this.f.held[s].obj.removeFromParent();this.f.held[s]=null}this.f.hold('r',this.swords[w],{two:-.2});if(w==='sword')this.f.hold('l',this.sh,{shield:1});const y=w==='sword'?[.90,.66,.42,.22]:[1.48,1.12,.76,.4];this.blade=y.map(v=>[0,v]);this.tips=this.blade.map(()=>[new V3(),new V3()]);if(this.mv)this.stop();this.pose(0);this.sweep(true)}
 stats(L){this.max=TUNE.hp+TUNE.hpUp*L.heart;this.stMax=TUNE.st+TUNE.stUp*L.wind;this.pow=1+TUNE.armUp*L.arm}
 want(a){this.buf=a;this.bufT=.38}
 pay(c){if(this.sta<=0)return false;this.sta-=c;this.stT=.55;return true}
 can(){const m=this.mv;return this.alive&&(!m||this.t>=m.cancel)}
 // turn the wish of a thumb into a move
 act(dt){const G=this.G,I=G.input;if(this.bufT>0&&(this.bufT-=dt)<=0)this.buf=null;const g=this.w==='great',c=TUNE.cost;const b=this.buf;if(!this.alive||G.locked)return;const m=this.mv;
  if(this.jumping){if((b==='l'||b==='h')&&!this.plunge){this.plunge=1;this.buf=null;this.play(g?'gplunge':'plunge',{bl:.12});this.hang=1}return}
  if(b==='roll'&&(this.can()||m&&!m.inv&&!m.crit&&!m.rel&&(this.t<(m.sw||0)*.45||m.hits.length&&this.t>m.hits.at(-1).t1+.05))){if(this.pay(I.mag>.2?c.roll:c.hop)){this.buf=null;this.guard=false;if(I.mag>.2){this.rollA=I.ang;if(!G.lock)this.yaw=I.ang;this.play('roll',{bl:.06});G.snd('roll',this)}else{this.rollA=undefined;this.play('hop',{bl:.05});G.snd('roll',this)}}return}
  if(!this.can())return;this.rollA=undefined;if(b==='jump'){if(this.pay(c.jump)){this.buf=null;if(m)this.stop();this.jumping=true;this.vy=6.7;this.air=.01;this.plunge=0;this.jv=[this.vx,this.vz];G.snd('jump',this)}return}
  if(b==='l'||b==='h'){const T=G.lock||G.assist(this);if(b==='l'){const o=G.riposte(this);if(o){this.buf=null;G.stab(this,o);return}}
   const cost=(b==='l'?c.l:c.h)*(g?c.great:1);if(!this.pay(cost)){this.buf=null;G.noWind();return}this.buf=null;let n;const px=g?'g':'';const since=G.time-(this.rolled||-9);if(b==='h'&&G.time-(this.blocked||-9)<.75)n=px+'counter';else if(this.sprint&&!m)n=px+'run';else if(m&&(m.n==='roll'||m.n==='hop'))n=px+'rollatk';else if(b==='h')n=px+'h1';else{const L=g?['gl1','gl2','gl3']:['l1','l2','l3','l4'],i=m?L.indexOf(m.n):-1;n=L[(i+1)%L.length]}
   if(T)this.aim=T;else this.aim=null;if(!T&&I.mag>.2)this.yaw=I.ang;this.guard=false;this.play(n,{bl:m?.10:.08});return}
  if(b==='drink'){this.buf=null;if(G.flasks>0){this.play('drink');G.snd('uncork',this)}else G.snd('empty',this);return}
 }
 control(dt){const G=this.G,I=G.input,m=this.mv;this.near=undefined;this.holding=I.heavy;this.wx=this.wz=0;if(!this.alive||G.locked){this.sprint=false;this.guard=false;this.stance=this.w==='great'?'great':'sword';if(!G.locked)return}
  this.act(dt);if(!this.alive)return;const free=!this.mv||this.mv.upper;const gd=I.block&&free&&!this.jumping&&!this.mv&&this.sta>0&&!G.locked;this.guard=gd;this.stance=(this.w==='great'?'great':'sword')+(gd?'Block':'');
  this.sprint=I.run&&I.mag>.5&&this.sta>0&&!gd&&free&&!this.mv;if(this.sprint){this.sta-=TUNE.cost.run*dt;this.stT=.4;if(this.sta<=0){I.run=false;G.noWind()}}
  if(this.stT>0)this.stT-=dt;else this.sta=Math.min(this.stMax,this.sta+(gd?TUNE.stBlock:TUNE.stBack*(G.keep?.t7?1.15:1))*dt);
  // the swing is done and the stick (or shield) is asking: go, without waiting for the last of the recovery
  {const q=this.mv;if(q&&!q.upper&&!q.crit&&!q.stay&&!this.jumping&&(q.hits.length||q.inv||q.n==='hurt'||q.n==='guardhit')&&this.t>=q.cancel+.03&&(I.mag>.25||I.block)){const ra=this.rollA;this.stop();this.bl=q.hits.length?.27:.16;if(q.roll&&ra!==undefined&&I.mag>.25){const d=ra-this.yaw;this.vz=Math.cos(d)*2.6;this.vx=Math.sin(d)*2.6}this.rollA=undefined}}
  if(this.jumping){const[a,b]=this.jv;const s=Math.sin(this.yaw),c=Math.cos(this.yaw);this.x+=(c*a+s*b)*dt*.92;this.z+=(-s*a+c*b)*dt*.92;if(I.mag>.2){this.x+=Math.sin(I.ang)*1.3*dt;this.z+=Math.cos(I.ang)*1.3*dt}if(this.hang&&this.mv)this.t=Math.min(this.t,.001);return}
  const L=G.lock;if(this.mv&&!this.mv.upper){const q=this.mv,T=this.aim;if(q.hits.length&&T&&T.alive&&!q.crit){const d=this.dist(T),tm=q.hits[0].t0;if(this.t<tm)this.turnTo(this.yaw+this.ang(T),9,dt);this.near=d-T.r-this.r-(this.w==='great'?.75:.42)}else if(q.hits.length&&this.t<q.hits[0].t0*.7&&I.mag>.2)this.turnTo(I.ang,5,dt);if(q.roll&&L&&this.t>.42)this.turnTo(this.yaw+this.ang(L),7,dt);return}
  if(G.locked)return;if(I.mag>.12){const s=this.sprint?6.0:gd?2.0:this.mv?.slow?1.6:lerp(1.5,3.75,ss(.3,.85,I.mag));if(L&&!this.sprint){this.turnTo(this.yaw+this.ang(L),10,dt);const d=I.ang-this.yaw;this.wz=Math.cos(d)*s*.88;this.wx=Math.sin(d)*s*.88}else{const e=this.turnTo(I.ang,this.sprint?7:11,dt);this.wz=s*Math.max(.15,Math.cos(clamp(e,-1.5,1.5)))}}else if(L)this.turnTo(this.yaw+this.ang(L),9,dt);
  this.f.lookY=lerp(this.f.lookY,L?0:0,.1)}
 land(){this.G.snd('land',this);this.G.fx.dust(_a.set(this.x,this.y,this.z),4,.7);if(this.hang){this.hang=0;this.t=.002}else if(!this.mv){this.keep();this.bl=.2;this.snap.hip=[0,-.2,0]}}
 moved(t0,t){const m=this.mv,G=this.G;if(this.hang)return;for(const s of['sw'])if(m[s]!==undefined&&m.hits.length&&t0<=m[s]&&t>m[s])G.snd('swing',this,{big:this.w==='great'?1:0});if(m.heal&&t0<m.heal&&t>=m.heal)G.drink();if(m.crit&&t0<m.crit&&t>=m.crit)G.crit(this);
  m.hits.forEach((h,i)=>{if(t<h.t0||t0>h.t1)return;for(const o of G.targets()){if(this.hitOn.has(o)||!o.alive)continue;const p=this.touch(o,.26);if(!p)continue;this.hitOn.add(o);const q=m.heavy?1+.55*Math.min(1,this.chg/(m.holdMax||1)):1;G.hitFoe(this,o,TUNE.dmg[this.w]*h.m*q*this.pow,(h.p||1)*q*(this.w==='great'?1.35:1),p)}});
  if(m.shock)for(const s of m.shock)if(t0<s.t&&t>=s.t){const p=this.tips[0][1];if(p.y<height(p.x,p.z)+.5){G.fx.dust(_a.set(p.x,height(p.x,p.z),p.z),9,1);G.snd('thud',this);G.shake(.12,p)}}
  this.lit=m.hits.some(h=>t>h.t0-.05&&t<h.t1+.03)}
 done(m){if(m.roll){this.rollA=undefined}if(m.n==='die'){this.mv={...M.die,stay:1,dur:1e9,hits:[]};this.t=1.4}if(m.n==='kneel'){this.mv={...M.kneel,stay:1,dur:1e9};this.t=1}}
}
