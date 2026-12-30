// Stop five, Visiting Hours: names given back, beds that keep you, a man on his rounds, and how it ends
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,captureEnv,LOOSE,TRUCK,scene,TX,ATLAS} from './gfx.js';
import {W,EL,RMS,DIAL,SPOT,put,setDoor,setGate,setNeedle,flick,zone,useRoom,bedAt,chartAt,loc,tick as wtick} from './world.js';
import {F,N,FL,tick as ptick} from './people.js';import {hand,handRoom,handTick} from './extras.js';import {push,gate,dist,path} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes,grab,release} from '../ctl.js';import {M as MAP} from '../map.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={walk:1.75,run:3.2,eye:1.60,climb:[21,17,17],fenn:[.92,1.0,.80],notice:[1.5,1.2,2.6]};
export const S={mode:'off',step:'note',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0,env:{}};
export const STEPS=['note','lobby','down','pantry','match','sixteen','up','stairs','truck'];
const WHO=[['Hattie Orr','A','Mrs. Orr'],['Walter Dees','B','Mr. Dees'],['Inez Colley','C','Mrs. Colley']],ROOM={A:0,B:1,C:2};
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=t;};
const fenn=(s,t=4)=>{F.talk=Math.min(2.6,s.length*.055);say(s,t);};
const pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o});const ix=()=>STEPS.indexOf(S.step);
const named=k=>k in ROOM&&S.f.n.includes(ROOM[k]);const inHand=()=>[0,1,2].filter(i=>!S.f.n.includes(i));
function goal(){const f=S.f,z=S.z;if(S.mode!=='play'||S.got)return '';const war=z&&!['fac','lob','bas','pan'].includes(z);switch(S.step){
 case'note':return 'Read the note on the front door';
 case'lobby':return z==='fac'?'Go in':'Answer the switchboard';
 case'down':return 'Take the elevator down';
 case'pantry':return z==='pan'?'Take the names off the table':'Find the cold pantry, past the hanging sheets';
 case'match':if(!war)return 'Take the elevator to the third floor';if(S.R&&S.R.ph!=='nurse'&&S.R.ph!=='wait')return S.bed?(named(S.bed.k)?'Lie still':''):'Lie down in a bed that has its name back';if(S.R)return '';return ['Find whose card belongs on which chart','Two names left','One name left'][f.n.length]||'';
 case'sixteen':return S.bed?(S.bed.k==='E'?'Lie still':''):'Find a bed';
 case'up':return S.bed?'':f.own?'Take the elevator down':'Read the chart at your own bed';
 case'stairs':return war?'Take the elevator down':'';
 case'truck':return z==='fac'?'Go back to the truck':'Go outside';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f,z=S.z,war=z&&!['fac','lob','bas','pan'].includes(z);if(S.ride)return null;switch(S.step){case'note':return hAt(0);case'lobby':return z==='fac'?hAt(1):hAt(2);case'down':return hAt(3);case'pantry':return z==='pan'?hAt(7):z==='bas'?hAt(W.doors.dpan.to<.5?6:7):hAt(3);
 case'match':if(!war)return z==='lob'?hAt(3):hAt(4);if(S.R&&S.R.ph!=='nurse'&&S.R.ph!=='wait')return S.bed?null:nrOf(['A','B','C'].filter(named).map(k=>hAt(14+'ABC'.indexOf(k))));if(S.R)return null;return nrOf(['A','B','C'].filter(k=>!named(k)).map(k=>hAt(9+'ABC'.indexOf(k))));
 case'sixteen':return S.bed?null:hAt(18);case'up':return S.bed?null:f.own?hAt(5):hAt(13);case'stairs':return war?hAt(5):null;case'truck':return z==='fac'?hAt(19):hAt(1);}return null;}
export const under=(x,z)=>P.y||0;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='eureka'?s:null;};const save=()=>store.set('save',{at:'eureka',step:S.step,f:{...S.f,n:[...(S.f.n||[])]},time:S.time,caught:S.caught});
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(S.pick){unpick();return;}if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let y0=0,mv=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10&&S.reading&&!S.pick){IN.use=0;closePaper();}});}
// a piece of the printed sheet, as a picture on the page
const pic=(k,w)=>{const r=ATLAS[k],W_=r[2]-r[0],H=r[3]-r[1];return `width:${w};aspect-ratio:${(W_/H).toFixed(4)};background:url(s5/print.webp) ${(r[0]/(1-W_)*100).toFixed(3)}% ${((1-r[3])/(1-H)*100).toFixed(3)}%/${(100/W_).toFixed(3)}% auto`;};
const css=document.createElement('style');css.textContent=`#sheet.chart{background:none;box-shadow:none;width:auto;max-width:none;padding:0;overflow:visible;display:grid;justify-items:center;gap:10px;transform:none}#sheet.chart i{display:block;position:relative;box-shadow:0 10px 40px #000a}#sheet.chart small{color:#cfc6b4}#sheet.chart b{position:absolute;left:0;right:0;top:5.2%;text-align:center;font:400 min(30px,5.6vmin)/1 pencil,cursive;color:#1c1c20;text-shadow:.7px .4px 0 #1c1c2088;white-space:nowrap}
#pick{position:fixed;inset:0;z-index:6;display:flex;flex-wrap:wrap;gap:3vmin 5vmin;align-items:center;align-content:center;justify-content:center;background:#000b;padding:16px;touch-action:none}#pick[hidden]{display:none}#pick i{display:block;box-shadow:0 10px 40px #000a}#pick .n{display:grid;gap:min(12px,2.2vh)}#pick button{all:unset;cursor:pointer;display:block;box-shadow:0 4px 18px #000b;transition:transform .15s}#pick button:active{transform:scale(1.04)}#pick button:hover{transform:translateY(-3px)}#pick button.no{animation:no .35s}@keyframes no{25%{transform:translateX(-9px)}60%{transform:translateX(8px)}}#pick .x{box-shadow:none;color:#cfc6b4;font:15px/1 inherit;padding:min(12px,2.6vh) 18px;justify-self:center;border:1px solid #cfc6b455;border-radius:4px}`;document.head.append(css);
const PK=document.createElement('div');PK.id='pick';PK.hidden=true;document.body.append(PK);
function pickCard(k){S.pick=k;S.reading=1;S.readT=S.t;const c={A:'ch31',B:'ch9',C:'ch22',D:'ch14'}[k],tall=innerHeight>innerWidth;PK.innerHTML='';const i=document.createElement('i');i.style.cssText=pic(c,tall?'min(56vw,38vh)':'min(34vw,58vh)');const n=document.createElement('div');n.className='n';
 for(const q of inHand()){const b=document.createElement('button');b.style.cssText=pic('cd'+(q+1),tall?'min(70vw,340px)':'min(38vw,330px,72vh)');b.setAttribute('aria-label',WHO[q][0]);b.onclick=e=>{e.stopPropagation();if(S.t-S.readT<.3)return;tryCard(q,k,b);};n.append(b);}
 const x=document.createElement('button');x.className='x';x.textContent='Leave it';x.onclick=()=>unpick();n.append(x);PK.append(i,n);PK.hidden=false;if(!G.touch){S.rel=1;G.pausedLock=1;release();}snd.play('paper',{v:.5});}
function unpick(){S.pick=null;S.reading=null;PK.hidden=true;IN.use=0;if(S.rel){S.rel=0;grab();}}
addEventListener('keydown',e=>{if(!S.pick)return;const n=+e.key;if(n>0)PK.querySelectorAll('.n button:not(.x)')[n-1]?.click();});
function tryCard(q,k,b){if(WHO[q][1]!==k){b?.classList.remove('no');void b?.offsetWidth;b?.classList.add('no');snd.play('paper',{v:.4,r:.8});say("The cut doesn't match.",3);return;}unpick();S.f.n.push(q);showCard(q);pl('cardin',chartAt(k),.9);W.to[k]=1;pl('switch',[...bedAt(k)].toSpliced(1,0,1),.5,{r:.8});const n=S.f.n.length;save();
 if(n===1)say('It fits the cut exactly.',4);if(n===3){step('sixteen');after(2.2,taken);}S.R={ph:'wait',t:0,n};}
const showCard=q=>{const k=WHO[q][1],c=chartAt(k),s=RMS[k][0],o=put('card'+(q+1),[c[0]+(s<0?.012:-.012),c[1]+.104,c[2]],c[3]);o.visible=true;};
const NOTE='<p>They are not his to keep.</p><p>Give them back by name.</p><p>When the needle climbs, lie down.</p>',LETTER='<p>Dear Ruthie and Dell,</p><p>I am better every day. The Professor says so. The tonic tastes like the creek smells but I take it all.</p><p>It is a grand place with purple walls. You would laugh.</p><p>I have written each Sunday and I expect the mail is slow up here. If you have wrote me, tell the lady at the desk my name and not just Mama, as there are a good many of us.</p><p>I am in the third room. I can see the road.</p><p>Leave the gate off the latch.</p><p>Mama</p><p style="margin-top:1.4em;font-size:.86em;letter-spacing:.02em"><em>22. Third request. File.</em></p>';
const nm=()=>(MAP.name||'').trim();
// ---- what can be touched
const HOT=[
 {p:[-.47,1.50,.05],r:1.9,pri:1,lab:()=>'Read the note',act(){paper(NOTE,'red');if(S.step==='note')S.onRead=()=>step('lobby');}},
 {p:[0,1.1,0],r:2.1,wide:1,lab:()=>W.doors.fr.to<.5&&(S.step==='note'&&S.z==='fac'?null:S.step==='lobby'&&S.z==='fac'||S.step==='truck')?'Open the door':null,act(){setDoor('fr',1,.7);setDoor('fl',1,.62);pl('creak2',[0,1.2,0],.8);}},
 {p:[5.35,1.2,-8.6],r:1.9,wide:1,pri:1,lab:()=>S.step==='lobby'&&S.f.ring&&!S.f.ans?'Answer':null,act:answer},
 ...['lob','bas','war'].map(k=>({p:loc(k,.62,1.22,-.55),r:1.7,wide:1,pri:1,el:k,lab:()=>!inCar(k)||S.ride||S.R?null:k==='lob'?(S.step==='down'?'Basement':['pantry','match'].includes(S.step)?(S.f.cards?'Third floor':'Basement'):null):k==='bas'?(S.f.cards?'Third floor':'Lobby'):['up','stairs'].includes(S.step)?'Lobby':null,act(){ride(k,k==='war'?'lob':HOT.find(h=>h.el===k).lab()==='Third floor'?'war':k==='lob'?'bas':'lob');}})),
 {p:[-2.05,1.05,-29.86],r:1.9,wide:1,lab:()=>ix()>=3&&W.doors.dpan.to<.5?'Open the cold pantry':null,act(){setDoor('dpan',1,.6);pl('coldd',[-2.3,1.1,-29.9],.9);}},
 {p:[-1.60,.78,-32.0],r:1.7,pri:2,lab:()=>S.step==='pantry'&&!S.f.cards?'Take the names':null,act(){S.f.cards=1;LOOSE.cards3.visible=false;snd.play('paper',{v:.8});step('match');after(.7,()=>say('He has cut the names off, and kept them. He has kept the stamps, too.',5.5));after(6.6,()=>{W.drum=0;snd.stop('wash',2.5);pl('clunk',[-4.1,.9,-23.4],.8);});}},
 {p:[-1.55,.78,-32.42],r:1.7,pri:1,lab:()=>'Read the letter',act(){paper(LETTER,'pen');}},
 ...['A','B','C','D'].map(k=>({p:chartAt(k).slice(0,3),r:1.7,pri:2,lab:()=>S.bed||named(k)||S.R?null:S.f.cards&&S.step==='match'?(k==='D'&&S.f.d14?null:'Read the chart'):null,act(){pickCard(k);if(!S.f.dates){S.f.dates=1;say('They are filled in through the end of next month.',4.5);}if(k==='D'){S.f.d14=1;}}})),
 {p:chartAt('E').slice(0,3),r:1.8,pri:2,lab:()=>S.bed||S.R&&S.step!=='up'?null:'Read the chart',act(){const b=S.f.own||S.step==='up'||ix()>6,t=innerHeight>innerWidth?'min(76vw,56vh)':'min(46vw,64vh)';paper(`<i style="${pic(b?'ch16p':'ch16',t)}">${b&&nm()?`<b>${nm()}</b>`:''}</i>`,'chart');if(b&&!S.f.own)S.onRead=()=>{S.f.own=1;save();say('The pencil has gone over the number until the paper shines.'+(nm()?' The name beside it is yours.':''),6.5);const f=store.get('pencil',{});f.eureka=1;store.set('pencil',f);};else if(!b&&!S.f.six){S.f.six=1;S.onRead=()=>say('This one has no name. Just a number, in red.',4.5);}}},
 ...['A','B','C','D','E'].map(k=>{const b=bedAt(k);return{p:[b[0],.72,b[1]],r:1.75,wide:1,bed:k,lab:()=>S.bed||ix()<4||ix()>5||!S.f.cards?null:'Lie down',act(){if(S.step==='sixteen'&&k in ROOM){say(WHO[ROOM[k]][2]+' is asleep.',3.2);return;}lie(k);}};}),
 {p:[SPOT.five[0][0],SPOT.five[0][1],SPOT.five[0][2]],r:2.6,wide:1,pri:1,lab:()=>S.step==='truck'&&!S.f.five?'Read the note':null,act(){paper('<p style="font-size:1.15em">That is five.</p>','red');S.onRead=()=>{S.f.five=1;save();after(.4,finish);};}}];
let hot=null;const fwd=V(),to=V(),UP={L:'Get up',act(){rise();}};
function pick(){hot=null;let best=-1;if(S.reading||P.lock||S.mode!=='play'||S.ride)return;if(S.bed){if(S.bed.t>1.6&&!S.bed.up&&canRise())hot=UP;return;}cam.getWorldDirection(fwd);const z=S.z,rg=q=>q==='fac'?'lob':q;for(const h of HOT){const p=h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.6)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.76:lerp(.955,.82,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;if(rg(z)!==rg(zone(p[0],p[2]))&&!h.wide)continue;if(h.bed&&zone(...bedAt(h.bed))!==z)continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}}
// ---- the switchboard
function answer(){S.f.ans=1;snd.stop('ring',.05);LOOSE.phone.visible=false;pl('pickup',[5.5,1.1,-8.6],.9);snd.play('line',{v:.7});after(1.2,()=>say('A washing machine, going round.',4));after(5.2,()=>{say('Then a woman. "Is it Sunday?"',4.5);});after(9.4,()=>{snd.play('pickup',{v:.6,r:.8});LOOSE.phone.visible=true;step('down');});after(10.4,()=>{setGate('lob',1);W.to.car=1;pl('gate',loc('lob',0,1.2,0),1);pl('ding',loc('lob',0,2.4,0),.8);});}
// ---- the elevator
const inCar=k=>{const e=EL[k],c=Math.cos(e[2]),dz=(P.z-e[1])*c;return Math.abs(P.x-e[0])<.8&&dz<-.12&&dz>-1.6;};
const FLOOR={bas:DIAL.B,lob:DIAL[1],war:DIAL[3]};
function ride(a,b){const T=a==='bas'&&b==='war'?8.5:a==='war'?7:5.5;S.ride={a,b,t:0,T,d:Math.sign(FLOOR[a]-FLOOR[b])};pl('lever',loc(a,.6,1.2,-.5),1);setGate(a,0);pl('gate',loc(a,0,1.2,0),1,{r:1.05});}
function rideTick(dt){const r=S.ride;if(!r)return;r.t+=dt;const s=W.shaft,k=r.sw?r.b:r.a,e=EL[k];s.position.set(e[0],0,e[1]);s.rotation.y=e[2];const m0=1.5,run=clamp((r.t-m0)/.9)*clamp((m0+r.T-r.t)/.9+.0);if(r.t>m0){if(!r.st){r.st=1;snd.play('lift',{loop:true,id:'lift',v:.8,fade:.5});FX.shake=.25;}s.visible=r.t<m0+r.T;W.shaftM.uniforms.y.value+=r.d*run*dt*1.9;if(run>0)FX.shake=Math.max(FX.shake,.045*run);setNeedle(lerp(FLOOR[r.a],FLOOR[r.b],clamp((r.t-m0)/r.T)),1);}
 if(!r.sw&&r.t>m0+r.T*.5){r.sw=1;const A=EL[r.a],B=EL[r.b],q=B[2]-A[2],c=Math.cos(q),sn=Math.sin(q),dx=P.x-A[0],dz=P.z-A[1];P.x=B[0]+dx*c+dz*sn;P.z=B[1]-dx*sn+dz*c;P.yaw+=q;W.el[r.b].v=W.el[r.b].to=0;W.el[r.a].v=W.el[r.a].to=0;FX.flash=0;S.env={};S.z='';}
 if(r.t>m0+r.T&&!r.e){r.e=1;s.visible=false;snd.stop('lift',.4);pl('clunk',loc(r.b,0,.2,-.8),.9);FX.shake=.3;}if(r.t>m0+r.T+.7){setGate(r.b,1);pl('gate',loc(r.b,0,1.2,0),1);S.ride=null;arrived(r.b);}}
function arrived(k){if(k==='bas'&&S.step==='down'){step('pantry');}if(k==='war'&&S.step==='match'&&!S.f.up){S.f.up=1;save();}if(k==='lob'&&['up','stairs'].includes(S.step)){if(S.step!=='stairs')step('stairs');S.sc={t:0,i:0};stage();}}
// ---- the bed
const LIE={};for(const k of'ABCD'){const s=RMS[k][0],b=bedAt(k);LIE[k]=[s*5.30,.90,b[1],s<0?-Math.PI/2:Math.PI/2];}LIE.E=[0,.90,-64.84,Math.PI];
const turn=a=>(a+Math.PI*5)%(Math.PI*2)-Math.PI;
function lie(k){const L=LIE[k];S.bed={k,t:0,up:0,x:P.x,z:P.z,yaw:P.yaw,pitch:P.pitch};P.vx=P.vz=0;torch.on=false;P.yaw=L[3]+turn(P.yaw-L[3]);pl('bed',[L[0],.6,L[2]],.9);after(.9,()=>pl('sheet',[L[0],.9,L[2]],.9));snd.play('breath',{loop:true,id:'breath',v:.35,fade:1});
 const R=S.R;if(k!=='E'&&!named(k)&&R&&R.ph!=='wait'&&R.ph!=='nurse')after(1.8,()=>S.bed?.k===k&&say('This one is still only a number.',3.8));else if(R&&!S.f.sh){S.f.sh=1;after(2.2,()=>S.bed&&F.vis&&say('You can see his lamp. Breathe small.',4.5));}}
const canRise=()=>{const R=S.R;if(!R||['wait','climb','nurse','drop'].includes(R.ph))return true;if(R.ph==='read'||R.ph==='chase')return false;return !(F.vis&&zone(F.x,F.z)===S.z)&&hyp(F.x-P.x,F.z-P.z)>3.5;};
function rise(){const b=S.bed;b.up=.001;pl('sheet',[P.x,.9,P.z],.7,{r:1.1});snd.stop('breath',.6);}
function bedTick(dt){const b=S.bed;if(!b){FX.sheet=damp(FX.sheet,0,8,dt);if(FX.sheet<.01)FX.sheet=0;return;}const L=LIE[b.k];b.t+=dt;if(b.up){b.up+=dt;if(b.up>1.25){const R=RMS[b.k];S.bed=null;FX.sheet=0;P.y=0;if(b.k==='E'){P.x=.92;P.z=-63.7;}else{P.x=R[0]*4.2;P.z=bedAt(b.k)[1]+.86;}const q={x:P.x,z:P.z};push(q,.22);P.x=q.x;P.z=q.z;P.yaw=L[3];}return;}
 const w=turn(P.yaw-L[3]);if(b.t>1.1)P.yaw=L[3]+clamp(w,-.62,.62);else P.yaw=L[3]+damp(w,0,5,dt);P.pitch=clamp(P.pitch,-.30,.45);if(b.t<1.1)P.pitch=damp(P.pitch,.02,5,dt);}
// ---- his rounds
const OC=['X','B','1','2','3'];
function hallTo(k){const L=[];if(k==='E')return[[0,-43.4],[0,-62.05]];const s=RMS[k][0],c=RMS[k][1];return[[0,-43.4],[0,c+.55],[s*2.0,c+.55],[s*2.72,c-.62]];}
const los=(ax,az,bx,bz)=>{for(const[w,D]of[[-1.275,[-45.25,-49.85,-54.45]],[1.275,[-51.85]]])if((ax-w)*(bx-w)<0){const t=(w-ax)/(bx-ax),z=az+(bz-az)*t;if(!D.some(d=>Math.abs(z-d)<.44))return false;}const a=zone(ax,az),b=zone(bx,bz);if(a!==b&&a!=='hall'&&b!=='hall'&&!(Math.abs(ax)<1.2&&Math.abs(bx)<1.2))return false;if((az+60.07)*(bz+60.07)<0){const t=(-60.07-az)/(bz-az);if(Math.abs(ax+(bx-ax)*t)>.62)return false;}return true;};
const roomOf=()=>S.z==='end'?'E':'ABCD'.includes(S.z)?S.z:null;
function comes(){const R=S.R;R.ph='step';R.t=0;setGate('war',1);W.to.car=1;pl('gate',[0,1.2,-42],1);pl('ding',[0,2.4,-42],.9);Object.assign(F,{vis:true,x:0,y:0,z:-41.15,yaw:Math.PI/2,sp:0,lamp:1,lie:0,look:null,hasLamp:1,k:0});R.see=0;R.wp=null;}
const fv=V();function go(dt,x,z,v){const dx=x-F.x,dz=z-F.z,d=hyp(dx,dz);const a=Math.atan2(-dz,dx);if(d>.04){const w=turn(a-F.yaw);F.yaw+=clamp(w,-2.6*dt,2.6*dt);const m=Math.abs(w)>1.2?0:v*(1-.5*Math.min(1,Math.abs(w)));F.sp=damp(F.sp,m,6,dt);const q=Math.min(d,F.sp*dt);F.x+=dx/d*q;F.z+=dz/d*q;}else F.sp=damp(F.sp,0,8,dt);if(F.sp>.2&&(F.st=(F.st||0)-dt*F.sp)<0){F.st=.62;pl('shoe'+(1+(F.ft^=1)),[F.x,.1,F.z],.85,{ref:2.4,r:rnd(.95,1.04)});}return d<.10;}
const face=(dt,x,z)=>{const w=turn(Math.atan2(-(z-F.z),x-F.x)-F.yaw);F.yaw+=clamp(w,-2.4*dt,2.4*dt);F.sp=damp(F.sp,0,8,dt);return Math.abs(w)<.1;};
function rounds(dt){const R=S.R;if(!R||S.got)return;R.t+=dt;const n=R.n,six=S.step==='sixteen'||S.step==='up',i=six?2:n-1;
 if(R.ph==='wait'){if(R.t>(n===2?2.4:six?4.2:3.6)){if(n===2&&!R.nd){R.ph='nurse';R.t=0;Object.assign(N,{vis:true,x:0,y:0,z:-59.4,yaw:-Math.PI/2,sp:0,gurn:1,fold:1,shr:0,look:null});snd.play('wheels',{loop:true,id:'wheels',v:1,at:[0,.2,-57],ref:2,fade:.5});return;}R.ph='climb';R.t=0;snd.play('lift',{loop:true,id:'lift',v:.55,at:[0,1.5,-41],ref:4,roll:.5,fade:1});setNeedle(DIAL[1],1);if(n===1)say('The needle is moving. Nobody has pressed the button.',5);}return;}
 if(R.ph==='nurse'){N.sp=damp(N.sp,.80,3,dt);N.z+=N.sp*dt;snd.get('wheels')?.at([0,.2,N.z+1.2]);const d=Math.abs(N.z+1.4-P.z);if(!R.sd&&los(0,N.z+1.4,P.x,P.z)&&d<3.2){R.sd=1;after(.5,()=>say("She doesn't look in. The gurney is empty.",4.6));}const near=S.z==='hall'&&P.z>N.z&&P.z-N.z<3.6;if(near||N.z>-45.2){flick(['hall','A','B','C','car'],.7,0);R.nd=1;R.ph='wait';R.t=1.2;after(.22,()=>{N.vis=false;snd.stop('wheels',.08);pl('hush',[0,1,N.z],.9)});}return;}
 if(R.ph==='climb'){const T=TUNE.climb[i],k=clamp(R.t/T);const st=Math.floor(k*3);if(st!==R.st){R.st=st;pl('ticks',[0,2.4,-42],.9);}setNeedle(lerp(DIAL[1],DIAL[3],k),1);snd.get('dread')?.vol(.12+.3*k,.6);if(k>=1){snd.stop('lift',.5);comes();}return;}
 const v=TUNE.fenn[i];S.near=damp(S.near||0,clamp(1.2-hyp(F.x-P.x,F.z-P.z)/8),3,dt);snd.get('dread')?.vol(.25+.4*S.near,.5);if((S.beatT=(S.beatT||0)-dt)<0){S.beatT=lerp(1.1,.55,S.near);snd.beat(.55*S.near);}
 // does he see you: only if nothing is between, and you are not under a sheet
 const hid=S.bed&&S.bed.t>.9&&!S.bed.up,d=hyp(F.x-P.x,F.z-P.z);if(!hid&&R.ph!=='chase'&&R.ph!=='drop'&&!(six&&R.done)){const dx=P.x-F.x,dz=P.z-F.z,f=(dx*Math.cos(F.yaw)-dz*Math.sin(F.yaw))/(d||1);if(los(F.x,F.z,P.x,P.z)&&(f>-.1||d<1.4)&&R.t+(R.ph==='step'?0:9)>1.2&&d<(six?7:16))R.see+=dt/TUNE.notice[i]*(d<3?2.2:1);else R.see=Math.max(0,R.see-dt*.5);if(R.see>.35)F.look=fv.set(P.x,1.55,P.z);if(R.see>=1){R.ph='chase';R.t=0;R.wp=null;fenn('Good evening. And how are we, Number...',3.5);}}
 if(R.ph==='step'){if(R.t>.9&&go(dt,0,-43.4,v)){R.ph='walk';R.wp=null;}return;}
 if(R.ph==='chase'){const k=S.bed?.k;if(hid&&(k==='E'?six:named(k))){R.ph='walk';R.wp=null;R.see=0;F.look=null;return;}F.look=fv.set(P.x,hid?.95:1.55,P.z);if((R.pt=(R.pt||0)-dt)<0||!R.pw){R.pt=.4;R.pw=path(F.x,F.z,P.x,P.z,.2);}while(R.pw.length>1&&hyp(R.pw[0][0]-F.x,R.pw[0][1]-F.z)<.25)R.pw.shift();const q=d<1.3||!R.pw.length?[P.x,P.z]:R.pw[0];go(dt,q[0],q[1],Math.min(1.75,1.15+R.t*.08));if(d<1.05)caught();return;}
 if(R.ph==='walk'){const k=S.bed?S.bed.k:roomOf()||(R.k??='ABC'[S.f.n.at(-1)]);if(!R.wp||R.k!==k){const L=hallTo(k),here=zone(F.x,F.z);R.k=k;R.i=0;if(here==='hall'){L.shift();if(k!=='E')L[0]=[0,RMS[k][1]+.55];}else if(here!==(k==='E'?'end':k)){const p=path(F.x,F.z,L.at(-1)[0],L.at(-1)[1],.22);R.wp=p;}else L.splice(0,L.length-1);R.wp??=L;}
  // he looks in at the doors on the way
  if(zone(F.x,F.z)==='hall'&&R.see<.35){let near=null;for(const q of'ABCD'){const s=RMS[q][0],c=RMS[q][1]+.55;if(q!==k&&Math.abs(F.z-c)<.35&&!R['p'+q])near=[q,s,c];}if(near){const[q,s,c]=near;R.w=(R.w||0)+dt;F.look=fv.set(s*4,1.0,c-1.2);if(R.w<(six?1.0:1.3)){F.sp=damp(F.sp,0,7,dt);return;}R['p'+q]=1;R.w=0;F.look=null;}}
  const p=R.wp[0];if(!p||go(dt,p[0],p[1],v)){R.wp.shift();if(!R.wp.length){R.ph='read';R.t=0;R.q=0;}}return;}
 if(R.ph==='read'){const k=R.k,c=chartAt(k),b=bedAt(k),L=LIE[k];face(dt,b[0],b[1]);if(!S.bed||S.bed.k!==k){if(!S.bed&&S.z===zone(...b)){R.ph='chase';R.t=0;return;}if(R.t>2){R.ph='walk';R.wp=null;if(!S.bed&&!roomOf())R.ph='chase';}return;}
  const Q=(a,f)=>{if(R.t>a&&!(R.q&(1<<f[0]))){R.q|=1<<f[0];f[1]();}};const ch=fv.set(c[0],c[1]+.1,c[2]);
  if(k==='E'){F.look=ch;Q(4.6,[0,()=>say('He is reading it again.',4)]);Q(10.2,[1,()=>{fenn('This one has a name.',4.5);}]);if(R.t>10&&R.t<11.6)F.look=fv.set(L[0],L[1],L[2]);if(R.t>14)leave();return;}
  if(!named(k)){F.look=R.t<1.6?ch:fv.set(L[0],L[1]+.1,L[2]);if(R.t>3)caught();return;}
  const who=WHO[ROOM[k]][2];if(n===1||!S.f.met){F.look=R.t<1||R.t>4.6?ch:fv.set(L[0],L[1]+.1,L[2]);Q(1.1,[0,()=>fenn('Good evening. And how are we, Number...',4.6)]);Q(6.4,[1,()=>fenn(who,3.2)]);if(R.t>9.6){S.f.met=1;leave();after(1.6,()=>say('He sounds as if he has lost something.',4.2));}}
  else{F.look=ch;Q(2.2,[0,()=>fenn(who,3)]);if(R.t>5)leave();}return;}
 if(R.ph==='back'){F.look=null;const p=R.wp[0];if(go(dt,p[0],p[1],v*1.12)){R.wp.shift();if(!R.wp.length){R.ph='in';R.t=0;}}if(six&&!S.f.done16&&F.z>-56){S.f.done16=1;}return;}
 if(R.ph==='in'){go(dt,0,-41.15,v);if(F.z>-41.35){R.ph='drop';R.t=0;setGate('war',0);pl('gate',[0,1.2,-42],1);after(1.1,()=>{F.vis=false;W.to.car=0;snd.play('lift',{loop:true,id:'lift',v:.45,at:[0,1,-41],ref:4,roll:.5,fade:.6});});}return;}
 if(R.ph==='drop'){S.near=damp(S.near,0,2,dt);snd.get('dread')?.vol(.10,1);if(R.t>1.2)setNeedle(lerp(DIAL[3],DIAL[1],clamp((R.t-1.2)/5)),1);if(R.t>6.2){snd.stop('lift',.6);
   if(six){if(!R.up){R.up=1;step('up');W.to.hall=.55;}if(R.t>7.4)setNeedle(lerp(DIAL[1],DIAL[3],clamp((R.t-7.4)/4)),1);if(R.t>12){setGate('war',1);W.to.car=1;pl('gate',[0,1.2,-42],.9);S.R=null;}}else{S.f.r=n;S.R=null;save();}}}}
function leave(){const R=S.R,L=hallTo(R.k).reverse();L.shift();if(R.k!=='E'){L.unshift([RMS[R.k][0]*2.2,RMS[R.k][1]+.45]);}R.ph='back';R.t=0;R.wp=L;R.done=1;F.look=null;}
// after the third name the beds are taken
function taken(){flick(['hall','A','B','C'],.9,0);pl('hush',[0,1,P.z],.7);after(.35,()=>{for(const o of LOOSE.sleeps)o.visible=true;W.to.A=W.to.B=W.to.C=.38;W.to.hall=.42;W.to.x16=1;});}
// ---- the foot of the stairs
function stage(){Object.assign(F,{vis:true,x:3.32,y:0,z:-8.02,yaw:-Math.PI/2,sp:0,lamp:.8,lie:0,look:null,hasLamp:1,shut:0});W.to.pend=.42;W.to.stair=.55;W.to.desk=.6;W.to.car=.8;}
const dark=(t=.75)=>{flick(['pend','desk','stair','car'],t,0);F.lamp0=F.lamp;};
function scene_(dt){const s=S.sc;if(!s||S.got)return;s.t+=dt;const d=hyp(P.x-F.x,P.z-F.z),nx=(i)=>{s.i=i;s.t=0;};if(s.i<7&&F.vis&&!F.lie){F.look=s.i>=3&&N.vis?fv.set(N.x,1.5,N.z):fv.set(P.x,1.55,P.z);}
 const mv=(x,z,v)=>{const dx=x-N.x,dz=z-N.z,l=hyp(dx,dz);if(l<.05){N.sp=damp(N.sp,0,7,dt);return true;}const w=turn(Math.atan2(-dz,dx)-N.yaw);N.yaw+=clamp(w,-.8*dt,.8*dt);N.sp=damp(N.sp,Math.min(v,l*2+.1),3,dt);N.x+=dx/l*Math.min(l,N.sp*dt);N.z+=dz/l*Math.min(l,N.sp*dt);snd.get('wheels')?.at([N.gx||N.x,.2,N.gz||N.z]);return false;};
 switch(s.i){
 case 0:if(P.z>-8.5&&s.t>1.4||s.t>6){fenn('I seem to have mislaid my card. Which number am I?',5.5);nx(1);}break;
 case 1:if(s.t>6.2&&(d<4.6||s.t>9)){say('Nobody ever wrote it down.',4.2);nx(2);}break;
 case 2:if(s.t>4.4){dark(.8);pl('hush',[.3,1,-1.4],.8);after(.35,()=>{Object.assign(N,{vis:true,x:.25,y:0,z:-1.0,yaw:Math.PI/2-.55,sp:0,gurn:1,fold:1,shr:0,look:null});snd.play('wheels',{loop:true,id:'wheels',v:1,at:[.3,.2,-1.5],ref:2.2,fade:.3});});nx(3);}break;
 case 3:if(!N.vis)break;s.w??=[[.55,-1.5],[2.62,-4.6],[2.85,-5.35]];if(s.w.length>1||s.t<30){const p=s.w[0];if(s.w.length===1){const w=turn(Math.PI/2-N.yaw);N.yaw+=clamp(w,-1.2*dt,1.2*dt);}if(mv(p[0],p[1],.85)&&s.w.length>1)s.w.shift();else if(s.w.length===1&&hyp(p[0]-N.x,p[1]-N.z)<.06){N.yaw=damp(N.yaw,Math.PI/2,5,dt);N.sp=damp(N.sp,0,8,dt);s.h=(s.h||0)+dt;if(s.h>.8){snd.stop('wheels',.2);nx(4);}}}
  if(N.z<-2.5)go(dt,3.72,-7.35,.55);break;
 case 4:N.sp=0;N.yaw=damp(N.yaw,Math.PI/2,5,dt);face(dt,N.gx,N.gz);if(s.t>.9&&!s.a){s.a=1;say('It was not empty. It was waiting.',4.6);}if(s.t>6){dark(.9);pl('bed',[2.9,.8,-6.8],.7);after(.4,()=>onIt());nx(5);}break;
 case 5:if(s.t>2&&!s.b){s.b=1;fenn('Thank you, nurse. You are very good.',4.8);}if(s.t>6.2)F.shut=1;if(s.t>7.6){dark(.9);pl('sheet',[2.9,.9,-6.8],1);after(.4,()=>{N.shr=1;N.fold=0;F.vis=false;});nx(6);}break;
 case 6:if(s.t>3.4){dark(.8);after(.35,()=>{Object.assign(N,{x:.55,z:-7.95,yaw:Math.PI,sp:0});snd.play('wheels',{loop:true,id:'wheels',v:1,at:[0,.2,-7.9],ref:2.2,fade:.2});});nx(7);}break;
 case 7:if(s.t<.5)break;mv(-3,-7.95,.75);if((N.gx??0)<-1.75){dark(.8);snd.stop('wheels',.1);after(.3,()=>{N.vis=false;setGate('lob',0);pl('gate',loc('lob',0,1.2,0),1);});nx(8);}break;
 case 8:W.to.car=0;if(s.t>2.4){if(!s.c){s.c=1;snd.play('lift',{loop:true,id:'lift',v:.7,at:loc('lob',0,1,-.8),ref:3.5,roll:.6,fade:.6});}const k=clamp((s.t-2.4)/8);setNeedle(k<.45?lerp(DIAL[1],DIAL.B,k/.45):lerp(DIAL.B,DIAL.X,clamp((k-.55)/.45)),1);if(k>.5&&!s.d){s.d=1;pl('ticks',loc('lob',0,2.4,.1),1);say('Basement. Then past it.',5);}if(k>=1){snd.stop('lift',1.2);FX.shake=.25;pl('clunk',loc('lob',0,-2,-.8),1,{r:.6});nx(9);}}break;
 case 9:if(s.t>1.5){S.sc=null;W.to.pend=.9;step('truck');}break;}}
function onIt(){const a=N.yaw+Math.PI,co=Math.cos(a),si=Math.sin(a);Object.assign(F,{lie:1,hasLamp:0,yaw:a,y:1.085,sp:0,look:null,shut:0});F.x=N.gx+co*.86;F.z=N.gz-si*.86;}
function finish(){S.mode='end';P.lock=1;S.fadeTo=1;const t=S.time,c=S.caught;store.set('save',null);S.endT=2.6;S.endA=[t,c];}
// ---- the state of things at any point in the night
function setup(n,f){const i=STEPS.indexOf(n);S.step=n;S.f=f;f.n=[...(f.n||[])];f.r=f.r||0;S.q=[];S.reading=null;S.onRead=null;S.got=null;S.R=null;S.bed=null;S.ride=null;S.sc=null;S.near=0;$('paper').hidden=true;if(S.pick)unpick();P.lock=0;P.vx=P.vz=P.sp=0;F.vis=N.vis=false;F.lie=0;W.shaft.visible=false;W.noNote=0;
 for(const k in SPOT)put(k,...SPOT[k]);for(const q of[1,2,3])LOOSE['card'+q].visible=false;for(const o of LOOSE.sleeps)o.visible=false;W.drum=i<4||i===4&&!f.n.length&&!f.up?1:0;W.drumV=W.drum*2.1;
 if(i<4)delete f.cards;else f.cards=1;if(i<2)delete f.ans,delete f.ring;if(i>=5)f.n=[0,1,2];if(f.cards)LOOSE.cards3.visible=false;LOOSE.ch16a.visible=i<6;LOOSE.ch16b.visible=i>=6;LOOSE.five.visible=i>=8||i===7;for(const q of f.n)showCard(q);
 const war=i>=4&&i<=6&&(f.up||i>4);Object.assign(W.to,{hall:1,A:0,B:0,C:0,D:0,x16:i>=5?1:.0,pend:1,desk:1,bulb:1,pan:1,porch:1,post:1,stair:1,car:i<2?0:1});for(const q of f.n)W.to['ABC'[q]]=1;if(i===5){W.to.A=W.to.B=W.to.C=.38;W.to.hall=.42;for(const o of LOOSE.sleeps)o.visible=true;}if(i===6)W.to.hall=.55;for(const k in W.to)W.l[k]=W.to[k];W.fl={};
 for(const k in W.doors)W.doors[k].v=W.doors[k].to=0;if(i>=4)W.doors.dpan.v=W.doors.dpan.to=1;for(const k in W.el)W.el[k].v=W.el[k].to=0;W.w3.forEach(w=>{w.v=w.to=1;});S.wq=[2,5,0,4,6,1,3];S.wt=0;
 const gt=(k,v)=>{W.el[k].v=W.el[k].to=v;};setNeedle(DIAL[1],1);if(i===2)gt('lob',1);if(i===3||i===4&&!war){gt('bas',1);setNeedle(DIAL.B,1);}
 const last='ABC'[f.n.at(-1)??0],dr=k=>[RMS[k][0]*2.1,RMS[k][1]+.45,RMS[k][0]<0?.9:-.9];
 let at=[3.0,13.2,.16];if(n==='lobby')at=[0,2.2,0];if(n==='down')at=[4.2,-7.2,.9];if(n==='pantry')at=[2.6,-21.2,Math.PI*.1];if(n==='match')at=war?(f.n.length?dr(last):[0,-43.6,0]):[-2.4,-31.2,.4+Math.PI];if(n==='sixteen')at=dr(last);if(n==='up')at=[.92,-62.2,0];if(n==='stairs'){at=[0,-43.6,Math.PI];gt('war',1);setNeedle(DIAL[3],1);}if(n==='truck'){at=[0,-3,Math.PI];}
 if(n==='up'){gt('war',1);setNeedle(DIAL[3],1);}if(war&&i===4&&!f.n.length)W.to.car=0;
 P.x=at[0];P.z=at[1];P.yaw=at[2];P.pitch=0;P.y=hgt(P.x,P.z);torch.on=false;torch.k=0;S.dangL=S.dangR=0;edges();Object.assign(FX,{ca:0,red:0,shake:0,flash:0,sat:1,vig:1,sheet:0,glow:0,dof:0});S.env={};S.z='';S.room=null;
 if(war&&i===4&&f.n.length>f.r)S.R={ph:'wait',t:f.n.length===2?3:0,n:f.n.length,nd:1};if(i===5)S.R={ph:'wait',t:0,n:3};if(n==='lobby'&&f.ring)ring();}
export const hgt=(x,z)=>z<3.38?0:Math.abs(x)<1.78?-.62*clamp((z-3.3)/1.25):-.62;
const surf=(x,z)=>{const q=zone(x,z);return q==='bas'||q==='pan'||q==='fac'&&z>4.4?'stone':q==='hall'&&Math.abs(x)<.75||q==='lob'&&(Math.abs(x)<1||x>-3.35&&x<-1.15&&z<-2.3&&z>-5.5)?'carp':'wood';};
const ring=()=>snd.play('ring',{loop:true,id:'ring',v:.9,at:[5.3,1.3,-8.8],ref:2.4,roll:.8});
function ambience(){snd.play('hill',{loop:true,id:'hill',v:0,fade:2});snd.play('drone',{loop:true,id:'drone',v:.30,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});snd.play('hotel',{loop:true,id:'hotel',v:0});snd.play('cellar',{loop:true,id:'cellar',v:0});if(W.drum)snd.play('wash',{loop:true,id:'wash',v:.9,at:[-4.1,.9,-23.4],ref:1.8,roll:1});}
export function start(cont){S.mode='play';const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('note',{});after(1.0,()=>pl('door',[5.6,.4,10.2],.6));after(3.6,()=>say('Every lamp is lit. There is one car, and it is yours.',5));}ambience();FX.fade=1;S.fadeTo=0;}
// ---- caught
function caught(){if(S.got||S.mode!=='play')return;const b=S.bed;S.got={t:0,n:S.step,f:JSON.parse(JSON.stringify(S.f)),bed:!!b};if(S.step==='match'){S.got.f.r=S.f.n.length-1;}S.caught++;P.lock=2;S.near=0;S.q=[];say('');if(S.pick)unpick();snd.stop('breath',.2);snd.play('sting5',{v:.9});FX.shake=.35;
 const g=S.got,c=Math.cos(P.yaw),s=Math.sin(P.yaw);g.p=b?[P.x-s*1.25,P.z-c*1.25]:[P.x-s*.92,P.z-c*.92];if(b){const L=LIE[b.k];g.yaw=L[3];g.p=[L[0]-Math.sin(L[3])*1.02,L[2]-Math.cos(L[3])*1.02];}Object.assign(F,{vis:true,lie:0,sp:0,hasLamp:1,lamp:1});}
function gotTick(dt){const g=S.got;if(!g)return;if(!g.t){S.sayT=0;$('say').classList.remove('on');}g.t+=dt;F.x=damp(F.x,g.p[0],7,dt);F.z=damp(F.z,g.p[1],7,dt);const cx=cam.position.x,cz=cam.position.z;F.yaw=Math.atan2(-(cz-F.z),cx-F.x);F.y=g.bed?.0:P.y;F.look=fv.copy(cam.position);const a=Math.atan2(-(F.x-cx),-(F.z-cz));P.yaw+=turn(a-P.yaw)*Math.min(1,dt*6);P.pitch=damp(P.pitch,g.bed?.42:.02,5,dt);
 if(g.bed){FX.sheet=g.t<1.1?1-ss(.1,1.,g.t):ss(1.5,2.9,g.t);}else FX.sheet=ss(1.0,2.6,g.t);if(g.t>1&&!g.s){g.s=1;snd.play('sheet',{v:1});}if(g.t>2.6)FX.fade=ss(2.6,3.4,g.t);if(g.t>4){const n=g.n,f=g.f;S.got=null;setup(n,f);snd.stopAll(.2);ambience();FX.fade=1;S.fadeTo=0;save();after(.8,()=>say(S.caught>1?'Find a bed with a name on it, and lie down.':'He has you down as a number.',4.5));}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
function sides(dt){let l=0,r=0;if(F.vis&&S.R&&S.near>.15&&!S.got&&!S.bed){const a=turn(Math.atan2(-(F.x-P.x),-(F.z-P.z))-P.yaw),k=.25+.6*S.near,h=Math.atan(Math.tan(cam.fov*Math.PI/360)*cam.aspect)*.9;if(Math.abs(a)>h){if(a>0||Math.abs(a)>2.7)l=k;if(a<0||Math.abs(a)>2.7)r=k;}}S.dangL=damp(S.dangL||0,l,5,dt);S.dangR=damp(S.dangR||0,r,5,dt);edges();}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use&&!S.pick)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');cam0(dt);common(dt);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.mode==='end'){S.endT-=dt;if(S.endT<=0){S.mode='off';snd.stopAll(1.5);on.end(...S.endA);return;}}
 walk(dt);pick();$('dot').classList.toggle('on',!!hot&&hot!==UP);$('prompt').classList.toggle('on',!!hot);if(hot&&$('prompt').textContent!==hot.L)$('prompt').textContent=hot.L;const ut=hot?hot.L:'';if($('useT').textContent!==ut)$('useT').textContent=ut;$('bUse').classList.toggle('on',!!hot);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 if(IN.use){IN.use=0;hot?.act();}if(IN.light){IN.light=0;if(!P.lock&&!S.bed){torch.on=!torch.on;snd.play('click',{v:.5});}}$('bLight').classList.toggle('lit',torch.on);
 beats(dt);rideTick(dt);if(!S.got){rounds(dt);scene_(dt);}bedTick(dt);gotTick(dt);sides(dt);cam0(dt);common(dt);}
function beats(dt){const f=S.f,z=S.z;cam.getWorldDirection(fwd);
 if(S.step==='lobby'){if(z==='lob'&&P.z<-.9&&!f.inn){f.inn=1;save();after(.7,()=>say('Somebody has painted all of it purple. It is still tacky.',5));after(2.6,()=>{setDoor('fr',0,.5);setDoor('fl',0,.45);after(1.9,()=>pl('thud5',[0,1.2,0],.8));});after(5.6,()=>{f.ring=1;save();ring();});}
  if(f.inn&&!f.ring&&!S.q.length){f.ring=1;ring();}const d=hyp(P.x-5.3,P.z+8.2);if(f.ring&&!f.ans&&d<2.3&&!f.lt){f.lt=1;say('The light says Basement.',4);}}
 if(z==='lob'&&ix()<3&&!f.por){to.set(.06,2.1,-8.96).sub(cam.position);const d=to.length();if(d<4.6&&to.dot(fwd)/d>.95&&(!S.sayT||S.sayT<=0)){f.por=1;say('A white suit, a lilac shirt, and a very kind smile. "Director."',5);}}
 if(z==='pan'&&!f.pan){f.pan=1;save();say('Shelves for jams, once. It is colder than it needs to be.',5);}
 // the car goes back down by itself once you are out of it
 if(S.step==='match'&&f.up&&!f.gone&&z==='hall'&&P.z<-43.6&&!S.ride){f.gone=1;setGate('war',0);pl('gate',[0,1.2,-42],1);S.dn=.01;after(1.3,()=>{W.to.car=0;snd.play('lift',{loop:true,id:'lift',v:.5,at:[0,1,-41],ref:4,roll:.5,fade:.6});});after(6.6,()=>snd.stop('lift',.7));}
 if(S.dn){S.dn+=dt;setNeedle(lerp(DIAL[3],DIAL[1],clamp((S.dn-1.3)/5)),1);if(S.dn>6.4)S.dn=0;}
 if(S.step==='sixteen'&&z==='end'&&!f.six){f.six=1;say('This one has no name. Just a number, in red.',4.6);}
 if(S.step==='truck'&&z==='fac'&&P.z>4.2){S.wt+=dt;if(S.wt>1.6&&S.wq.length){S.wt=0;const w=W.w3[S.wq.shift()];w.to=0;pl('switch',[w.m.position.x,8,0],.35,{ref:5,r:.6});if(S.wq.length===5)say('They are putting out their lights.',5.5);}}
 const tl=S.bed&&F.vis;if(tl){to.copy(FL).project(cam);const d=hyp(FL.x-cam.position.x,FL.z-cam.position.z),same=zone(F.x,F.z)===S.z||los(F.x,F.z,cam.position.x,cam.position.z);FX.sx=to.x*.5+.5;FX.sy=to.y*.5+.5;FX.glow=damp(FX.glow,to.z<1&&same?F.lamp*(1.9/(.8+d*d*.30)+1.1/(1+d*.18)):0,8,dt);}else FX.glow=damp(FX.glow,0,8,dt);FX.br=Math.sin(S.t*(1.5+.8*(S.near||0)));}
function walk(dt){let[mx,mz,run]=axes();if(P.lock||S.bed||S.ride)mx=mz=0;P.run=run&&!P.lock;const l=hyp(mx,mz),sp=(P.run?TUNE.run:TUNE.walk)*(K.KeyC||K.ControlLeft?.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);if(S.bed){P.sp=0;P.turn=0;return;}const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;push(P,.20);
 const rep=(x,z,r)=>{const dx=P.x-x,dz=P.z-z,d=hyp(dx,dz);if(d<r&&d>1e-3){P.x=x+dx/d*r;P.z=z+dz/d*r;}};if(S.sc){if(F.vis&&!F.lie)rep(F.x,F.z,.62);if(N.vis){rep(N.x,N.z,.55);for(const q of[-.7,0,.7])rep(N.gx+Math.cos(N.yaw)*q,N.gz-Math.sin(N.yaw)*q,.55);}push(P,.20);}
 if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?.98:.70)&&P.sp>.3){P.step=0;const m=surf(P.x,P.z);snd.play('st_'+m+(1+Math.floor(rnd(3))),{v:(P.run?.6:.36)*(m==='carp'?.9:.8),r:rnd(.9,1.1)});}P.turn=0;}
const a0=V(),b0=V();
function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;a0.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);
 const B=S.bed;if(B){const L=LIE[B.k];let q=B.up?1-ss(0,1.2,B.up):ss(0,1.15,B.t);b0.set(L[0],L[1]+Math.sin(t*1.5)*.006,L[2]);a0.lerp(b0,q);a0.y+=Math.sin(q*Math.PI)*-.12;FX.sheet=S.got?FX.sheet:B.up?1-ss(0,.6,B.up):ss(.95,1.9,B.t);if(q>.99){P.x=lerp(P.x,L[0],0);}}
 cam.position.copy(a0);cam.rotation.set(P.pitch+Math.sin(t*.9)*.0025+w(),P.yaw+Math.sin(t*.6)*.003+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(!S.got){if(S.fadeTo!==undefined)FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
let zn='';const bl=new THREE.Mesh(new THREE.SphereGeometry(.010,10,8),new THREE.MeshBasicMaterial());bl.position.set(5.478,1.512,-8.676);bl.userData={nosh:1,noenv:1};scene.add(bl);
function common(dt){U.heldF.value.w=0;const z=S.bed?zone(LIE[S.bed.k][0],LIE[S.bed.k][2]):zone(P.x,P.z);gate('front',[-.95,-.16,.95,.10],W.doors.fr.v<.55);gate('pan',[-2.92,-30.05,-1.88,-29.75],W.doors.dpan.v<.55);for(const k in EL){const e=EL[k];gate('g'+k,[e[0]-.78,e[1]-.14,e[0]+.78,e[1]+.14],W.el[k].v<.6);}
 for(const k in W.el)W.el[k].dk.visible=k==='war'&&W.l.car<.25;W.dimTo=F.vis&&S.R&&S.R.ph!=='drop'?0:1;wtick(dt,S.t,z);ptick(dt,S.t,z==='fac'||z==='lob'||z==='bas'||z==='pan'?'out':'in');if(F.vis){const q=['pend','stair'].some(k=>W.fl[k])?0:1;if(S.sc&&!q)U.fC.value.multiplyScalar(0);}
 bl.visible=z==='lob';bl.material.color.setRGB(...(S.f.ring&&!S.f.ans&&(S.t*2.2%1)<.6?[5,2.4,.7]:[.05,.02,.01]));
 torch.k=damp(torch.k,torch.on&&!S.got?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torchPose(cam.position,cam.quaternion,dt);
 if(z!==zn||S.room===null||!S.z){zn=z;S.z=z;S.room=useRoom(z);handRoom(S.room);S.envT=0;S.env={};}S.z=z;handTick(dt,!S.got&&!S.bed&&(torch.on||torch.k>.2),P.bob*.5,Math.min(1,P.sp/1.7));snd.ears(cam);
 const L=W.l,lz={fac:.55,lob:L.pend*.8+.1,bas:.62,pan:.6,hall:L.hall*.8,end:L.x16*.7,A:L.A*.7,B:L.B*.7,C:L.C*.7,D:0}[z]??.5,q=lz+torch.k*.25+(F.vis?.12:0);S.exp=damp(S.exp,clamp(1.5/(.62+q*.80),.9,2.1),1.6,dt);FX.expo=S.exp;U.envK.value=1;W.riding=['lob','bas','war'].some(inCar);U.amb.value=z==='fac'?.005:'ABCD'.includes(z)?.013-.0085*(L[z]||0):.0075;U.amb.value+=(W.inCar||0)*.022*L.car;S.envT=(S.envT||0)-dt;
 const v=(k,a)=>snd.get(k)?.vol(a,.6);v('hill',z==='fac'?.7:z==='lob'?.12:.05);v('hotel',z==='fac'?0:z==='bas'||z==='pan'?.05:.35);v('cellar',z==='bas'?.35:z==='pan'?.6:0);}
export function render(){const r=S.room||'out',L=W.l,sig=[zn,...['hall','A','B','C','x16','pend','car'].map(k=>Math.round(L[k]*2))].join();if(S.env[r]!==sig&&(S.envT||0)<=0){captureEnv(r);S.env[r]=sig;S.envT=.9;}draw(S.t);}
export const dbg={pickCard,unpick,HOT,setup,caught,step,lie,rise,tryCard,ride,after,stage,comes,LIE,los,get hot(){return hot;},get R(){return S.R;},F,N,W};
