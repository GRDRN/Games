// How each opponent fights: a plan is a short list of steps, and every style has its own habit before the big punch.
import {blankPad} from './sim.js';import {PUNCH} from './data.js';
const J=(l='h',o)=>({k:'p',p:'jab',l,o}),C=(l='h',o)=>({k:'p',p:'cross',l,o}),H=(l='h',o)=>({k:'p',p:'hook',l,o}),U=(l='h',o)=>({k:'p',p:'upper',l,o});
const W=t=>({k:'w',t}),TL=(n,t)=>({k:'tell',n,t}),G=(l,t)=>({k:'g',l,t}),FK=p=>({k:'fake',p});
export const STYLES={
 tackett:{tg:.66,gap:1.9,range:1.22,guard:.15,plans:[[2,()=>[H('h',{load:1.5}),W(.8)]],[2,()=>[J(),W(.3),C('b',{load:1.4}),W(.7)]],[2.6,()=>[TL('yawn',1.05),C('h',{big:1.7,load:1.5}),W(.9)]]]},
 bellweather:{tg:.7,dm:1.1,gap:1.25,range:1.30,guard:.3,plans:[[4,()=>[J(),W(.08),J(),TL('admire',1.0)]],[1.4,()=>[J(),W(.1),C('h',{load:1.25})]],[1,()=>[J('b'),W(.2),J(),W(.05),J(),TL('admire',.95),C('h',{big:1.35})]]]},
 sorley:{tg:.85,dm:1.3,gap:1.75,range:1.0,guard:.75,plans:[[2,()=>[J(),W(.2),H('b',{load:1.3})]],[1.5,()=>[H('h',{load:1.4}),G('h',.6)]],[2.6,()=>[TL('dropl',.92),H('h',{big:1.75,load:1.3}),W(.6)]]]},
 marchetti:{tg:.78,dm:.88,gap:1.2,range:.95,guard:.45,plans:[[2,()=>[H('b'),W(.12),H('b')]],[1.4,()=>[J(),H('b')]],[1,()=>[U('h',{load:1.3})]],[2.6,()=>[TL('ribs',.88),H('b',{big:1.8,load:1.2}),W(.12),U('b',{big:1.2}),W(.4)]]]},
 okafor:{tg:.82,dm:1,gap:1.35,range:1.26,guard:.55,study:1,plans:[[2,()=>[J(),W(.1),C()]],[1.5,()=>[J('b'),W(.1),J()]],[1,()=>[C('b'),H()]]]},
 strouse:{tg:.95,dm:1.35,gap:2.5,range:1.18,guard:.6,late:1,plans:[[2,()=>[J()]],[1.5,()=>[J(),C('b')]],[2.6,r=>[TL('shake',.95),...(r>=4?[J(),C(),H(),C('b'),H()]:r>=3?[J(),C(),H('b')]:[J(),C()]).map((s,i)=>(s.o={big:1.25,load:1.1},s)),W(.7)]]]},
 quintana:{tg:1.1,dm:1.25,gap:.85,range:1.28,guard:.3,plans:[[3,()=>[J('h',{load:1.7}),W(.14),J('h',{load:1.7}),W(.14),C('h',{load:1.4}),TL('breath',.82)]],[2,()=>[J('h',{load:1.7}),W(.14),C('b',{load:1.4}),W(.14),J('h',{load:1.7}),TL('breath',.82)]],[1.6,()=>[J('h',{load:1.7}),W(.14),H('h',{load:1.3}),W(.14),H('b',{load:1.3}),TL('breath',.82)]]]},
 tarpley:{tg:1.15,dm:1.45,gap:2.3,range:1.2,guard:.5,plans:[[1.5,()=>[J('h',{big:1.2})]],[1,()=>[H('b',{load:1.5}),W(.4)]],[3,()=>[TL('plant',.86),C('h',{big:2.3,load:1.15}),W(1.0)]]]},
 wojick:{tg:.92,dm:.78,gap:1.0,range:.98,guard:.4,armor:1,ropes:1,plans:[[2,()=>[J(),C()]],[2,()=>[H('b'),W(.08),H()]],[1,()=>[C('b'),U()]],[1.5,()=>[TL('bull',.8),H('h',{big:1.6}),W(.1),C('h',{big:1.3}),W(.5)]]]},
 fairchild:{tg:1.35,dm:1.3,gap:1.05,range:1.34,guard:.35,dance:1,bell:1,plans:[[2,()=>[J(),W(.05),J()]],[1.5,()=>[J(),C(),W(.2)]],[3,()=>[TL('tap',.6),FK('jab'),W(.30),H('h',{big:1.55,load:1.25}),W(.5)]],[1,()=>[TL('tap',.55),FK('cross'),W(.28),U('b',{big:1.45,load:1.2}),W(.5)]]]},
 crane:{tg:1,gap:1.15,range:1.26,guard:.45,second:2,dm:.72,plans:[[2,()=>[J(),W(.06),C()]],[1.6,()=>[J('b'),H()]],[1,()=>[C(),W(.1),H('b')]],[1,()=>[U()]]]},
 reddick:{tg:1.3,dm:1.05,gap:.95,range:1.2,guard:.6,verdict:1,plans:[]}};
const BORROW=['quintana','marchetti','tarpley','fairchild'];
export class Brain{
 constructor(fight,i,style,rank=0){this.F=fight;this.i=i;this.base=STYLES[style];this.s=this.base;this.rank=rank;this.plan=[];this.wait=1.2;this.t=0;this.gd=0;this.str=0;this.strT=0;this.seconds=this.base.second||0;this.st=-1;if(this.base.armor)this.me.armor=1;if(this.base.verdict)this.verdict(0);this.studied=null;this.studyT=0;this.nodCd=5;this.dm0=fight.diff.dmg;this.me.dm=this.dm0;this.me.o.tough=(.92+.05*rank)*(this.base.tg||1);this.dm0*=this.base.dm||1;this.me.dm=this.dm0}
 get me(){return this.F.f[this.i]} get foe(){return this.F.f[1-this.i]}
 verdict(q){this.vq=q;this.s=Object.assign({},STYLES[BORROW[q%4]],{verdict:1,gap:Math.min(1.25,STYLES[BORROW[q%4]].gap),guard:.6});this.me.armor=0}
 on(ev){const F=this.F,D=F.diff,me=this.me;
  if(ev.k==='swing'&&ev.i!==this.i&&me.free&&!this.plan.length){
   const foe=this.foe;let p=me.def()*.052*D.react+(foe.same||0)*.10;if(this.studyT>0&&this.studied===ev.p+ev.l){p=.97;this.counter=1}
   if(me.wind<15)p*=.5;if(F.r()<p){const need=PUNCH[ev.p];if(F.dist()<need.reach+.2){if(this.counter||(ev.l==='h'&&ev.p!=='upper'&&F.r()<.22+me.st[2]*.02)){this.plan=[{k:'ev',n:F.r()<.5?'duck':'back'},C(F.r()<.5?'h':'b',{big:this.counter?1.4:1})];this.counter=0}else this.plan=[G(ev.l,.34)]}}}
  if(ev.k==='hit'&&ev.i===this.i){const n=me.chain;this.plan=n>=2||F.r()<me.def()*.05*D.react?[G(F.r()<.72?ev.l:ev.l==='h'?'b':'h',.45+F.r()*.5)]:[];if(this.plan.length&&F.r()<.3+me.st[2]*.04)this.plan.push(F.r()<.5?J():C('h'));this.wait=Math.max(.2,this.wait*.6)}
  if((ev.k==='down'||ev.k==='box'||ev.k==='eight'))this.plan=[];
  if(ev.k==='box'){this.wait=1.2;if(this.seconds>0&&ev.i===this.i){this.force=1}}
  if(ev.k==='bell'&&ev.start){this.plan=[];this.wait=1.4;if(this.base.verdict){const q=Math.floor((F.round-1)/3);if(q!==this.vq){this.nextV=q;this.force=2}}}
 }
 step(dt){const F=this.F,c=F.ctl[this.i],me=this.me,foe=this.foe,D=F.diff,S=this.s;c.guard=false;c.low=false;c.duck=c.back=false;c.mx=c.my=0;
  if(F.phase!=='fight')return;this.wait-=dt;this.nodCd-=dt;this.studyT-=dt;const d=F.dist();
  if(this.boostT>0){this.boostT-=dt;if(this.boostT<=0)me.boost=1}
  if((foe.act==='daze'||foe.wind<9)&&!this.plan.length&&this.wait>.25)this.wait=.25;
  // second wind
  if(me.free&&this.seconds>0&&(this.force===1||me.en<27)){this.force=0;this.seconds--;this.plan=[TL('corner',1.0*D.tell),{k:'heal'},J(),C(),H(),C('b'),H(),U(),W(1.4)]}
  if(me.free&&this.force===2){this.force=0;this.plan=[W(.5),TL('belt',1.0*D.tell),{k:'verdict'}]}
  if(S.study&&me.free&&!this.plan.length&&this.nodCd<0&&foe.lastP){this.nodCd=8;this.plan=[TL('nod',.9*D.tell),{k:'study'}]}
  const s=this.plan[0];
  if(s&&me.free){
   if(s.k==='w'){s.t-=dt;if(s.t<=0)this.plan.shift();else return this.shuffle(c,d,dt,.4)}
   else if(s.k==='g'){s.t-=dt;c.guard=true;c.low=s.l==='b';if(s.t<=0)this.plan.shift()}
   else if(s.k==='tell'){if(d<this.reachFor()+.25||s.n==='belt'||s.n==='corner'||s.n==='shake'||s.n==='nod'||s.n==='admire'){this.plan.shift();F.tell(me,s.n,s.t*(s.go?1:D.tell)*(1-.012*this.rank))}else c.mx=1}
   else if(s.k==='ev'){this.plan.shift();s.n==='duck'?c.duck=true:c.back=true}
   else if(s.k==='heal'){this.plan.shift();me.en=Math.min(me.cap,me.en+20);me.wind=me.wcap;me.boost=1.16;this.boostT=6;F.say('second',{i:this.i})}
   else if(s.k==='verdict'){this.plan.shift();this.verdict(this.nextV);F.say('change',{i:this.i})}
   else if(s.k==='study'){this.plan.shift();this.studied=foe.lastP;this.studyT=6}
   else{const P=PUNCH[s.p];if(d>P.reach+.10){c.mx=1;s.w=(s.w||0)+dt;if(s.w>1.1)this.plan.shift()}else{this.plan.shift();const load=(1.95-.05*this.rank)*D.load;c.punch=s.p;c.low=s.l==='b';c.popt=s.k==='fake'?{fake:1,load}:Object.assign({},s.o,{load:load*((s.o&&s.o.load)||1),slow:1.15})}}
   return}
  if(s)return;
  if(me.free){this.shuffle(c,d,dt,1);
   if(this.gdT>0){this.gdT-=dt;c.guard=true;c.low=this.gl}
   else if(F.r()<dt*1.6&&d<1.6){if(F.r()<S.guard){this.gdT=.35+F.r()*.8;this.gl=F.r()<.32}else this.gdT=-1}
   if(S.ropes&&me.near&&this.wait>.2&&F.r()<dt*2.2){this.wait=0;this.pick=S.plans.length-1}
   if(this.wait<=0&&d<1.75){let g=S.gap;if(this.base.late)g=[0,2.9,2.4,1.9,1.35,.95,.75][Math.min(6,F.round)];if(this.base.bell&&F.time>35)g*=.45;
    if(me.wind<22){this.wait=.8;return}
    const L=S.plans;let i=this.pick;this.pick=undefined;if(i===undefined){let q=F.r()*L.reduce((a,p)=>a+p[0],0);i=0;while((q-=L[i][0])>0)i++}
    this.plan=L[i][1](F.round);if(this.base.late)me.dm=this.dm0*Math.min(1.25,.72+.1*F.round);this.wait=g*D.gap*(.7+.6*F.r())*(foe.act==='daze'?.4:1);this.gdT=0}
  }}
 reachFor(){for(const s of this.plan)if(s.k==='p')return PUNCH[s.p].reach;return 1.4}
 shuffle(c,d,dt,k){const S=this.s,F=this.F;this.strT-=dt;if(this.strT<=0){this.strT=.6+F.r()*1.4;this.str=F.r()<(S.dance?.85:.35)?(F.r()<.5?-1:1)*(S.dance?1:.5):0}
  c.my=this.str*k;const e=d-S.range;c.mx=Math.abs(e)<.05?0:e>0?Math.min(1,.35+e*2)*k:-Math.min(.8,-e*2.5)*k;if(this.me.near&&c.mx<0)c.mx=0}
}
