// Stop eleven, Let Her Sleep: a bore that keeps every sound made in it, and three things to carry home without waking anybody. Words by Quill
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,LOOSE,scene,BASE} from './gfx.js';
import {W,SPOT,LOST,HOMEP,NOTEP,KEG,put,putThing,hideThing,lidTick,shade,reset,hgt,surf,ring,build as wbuild,tick as wtick,DS} from './world.js';import {A as NM_,TL,HW,off,cen,sl,FAR,FARH,HOU,HF,PZ,PART,STAND,TRUCKS,TRUCKL,CRUNCH,CRAD,NAIL,SHELF,CPL,FRAMES,LAMP,TBL,roomAt,wet} from './place.js';import {yardTick,resetYard,TR,TN,trainGo,trainTick,truckAt,truckTick} from './yard.js';
import {hand,handTick} from './extras.js';import {M,WK,loadThing,placeThing,thingTick,turnTo,shout,step_} from './thing.js';import {CAB,SEAT,KEYP,HORN,PRNT,DOORP,inTruck,loadCab,cabTick} from './cab.js';import {push,gate,ground,path} from '../nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes} from '../ctl.js';import {found} from '../pencil.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
// how loud each thing is, in metres
export const TUNE={slow:1.0,walk:1.9,run:3.25,eye:1.60,rs:1.7,rw:7,rr:15,wet:5,crunch:13,bell:12,box:14,knock:12,hunt:1.95,rush:2.9,roam:.80,breath:1.15,train:[46,62]};
export const S={mode:'off',step:'drive',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0};
export const STEPS=['drive','stall','note','far','keg','house','three','pull','truck','leave'];const at=n=>STEPS.indexOf(S.step)>=STEPS.indexOf(n);
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=s?t:0;if(s&&t<9)S.last=s;};
const once=(k,s,t)=>{if(S.f[k])return false;S.f[k]=1;say(s,t);return true;},pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o});
const near=(x,z,r)=>hyp(P.x-x,P.z-z)<r,HUNT={far:1,keg:1,house:1,three:1,pull:1};
const TH={bell:'the cowbell',mbox:'the music box',cradle:'the cradle'},KS=['bell','mbox','cradle'];const o4=[],here=()=>sl(P.x,P.z,o4),inBore=()=>roomAt(P.x,P.z)===3;
const nHome=()=>KS.filter(k=>S.f.h?.[k]).length,slowKey=()=>G.touch?'Push the stick a little to walk slowly':'Hold C to walk slowly';
function goal(){const f=S.f;if(S.mode!=='play'||S.got||S.sit)return '';
 switch(S.step){
 case'drive':return S.dr>=1?'Turn off the engine':'';
 case'stall':return f.k1?'Get out':'Start it again';
 case'note':return 'Read the red note under the wiper';
 case'far':if(M.on&&M.sq<.8&&M.near<15&&TN.near<.45&&!f.ps)return M.near<5?'Stand still until it has gone by':'Stand still. '+slowKey();return f.pk?'Follow the crying out of the far end':slowKey()+'. Follow the crying';
 case'keg':return 'Look at what is behind the boards';
 case'house':return f.in?'Look at the clean squares in the dust':'Go up to the house with the lamp, over the footbridge';
 case'three':{const c=f.c;if(c)return c==='bell'?'Hang the bell on its nail in the front room':c==='mbox'?(W.lid>.35?'Hold the lid down':'Put the music box back on its shelf'):'Put the cradle back by the bed';const n=nHome();if((f.p||0)<n)return 'Look at the photograph on the wall';if(n===3)return f.p<4?'Look at the last photograph':'';
  const L=KS.filter(k=>!f.h?.[k]);if(f.sb===undefined&&!f.rg&&L.includes('bell')&&roomAt(P.x,P.z))return `Bring home ${L.map(k=>TH[k]).join(', ')}`;return `Bring home ${L.map(k=>TH[k]).join(', ')}`;}
 case'pull':return 'Pull the string on the keg, at the far mouth';
 case'truck':return 'Go back to the truck';
 case'leave':return f.fs?'':'Turn the key';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i];if(h.c)return inTruck(h.c,new THREE.Vector3()).toArray();const p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f;switch(S.step){case'drive':return S.dr>=1?hAt(1):null;case'stall':return f.k1?hAt(2):hAt(1);case'note':return hAt(3);case'far':return[FAR[0],1.2,FAR[1]];case'keg':return hAt(4);case'house':return[HOU[0]+2.2,HF+1,-32.95];case'three':{const c=f.c;if(c)return c==='mbox'&&W.lid>.35?null:hAt({bell:12,mbox:13,cradle:14}[c]);const n=nHome();if((f.p||0)<n||n===3&&f.p<4)return hAt(15+Math.min(3,f.p||0));if(n===3)return null;return nrOf([['bell',8],['mbox',9],['cradle',10]].filter(q=>!f.h?.[q[0]]).map(q=>hAt(q[1])));}
 case'pull':return S.pull?null:hAt(4);case'truck':return hAt(20);case'leave':return f.fs?null:hAt(1);}return null;}
export const under=hgt;
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='tunnel'?s:null;};const save=()=>store.set('save',{at:'tunnel',step:S.step,f:{...S.f},time:S.time,caught:S.caught});
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let mv=0,y0=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10){IN.use=0;closePaper();}});}
const told=()=>store.get('told',null)?.v,s_=(f,h)=>`<p style="font:${f}">${h}</p>`,PEN='23px/1.4 pencil,cursive',BP='24px/1.35 pencil,cursive;color:#1d2f6b';
const NOTE_='<p>Three things came out of the house.</p><p>Take them home.</p><p>It only hears.</p>',
CAL=`<p style="font:600 17px/1.3 Georgia,serif;letter-spacing:.08em">FEED &amp; SEED</p>`+['4 cars.','2 cars.','7 cars, a horn.','Rain. Slept.','5 cars.','9 cars. She cried till 3.','Rain. Slept, thank God.'].map((h,i)=>`<p style="font:${BP};margin:.18em 0"><span style="font:600 15px Georgia,serif;display:inline-block;width:2.2em;color:#4a4334">${i+8}</span>${h}</p>`).join(''),
LETTER=s_(BP,'Sir, this is the fourth I have wrote. They come down to the tunnel every night of the week to holler. My wife is wore out and we have a baby. I don\u2019t want nobody arrested. If you could put up a sign I would be obliged.')+s_(BP,'Arlis'),
KEG_=s_('italic 17px/1.4 Georgia,serif','Scratched on the inside, where the string is tied:')+['Panther, long pull.','Woman, short and wet your fingers.','Baby, do that one yourself.'].map(h=>s_('24px/1.4 pencil,cursive;color:#3a2413',h)).join(''),
BACKS=['Josie, 2. First night she slept through.','Josie, 7. She does the owl better than I do.','Josie, 16. Told some boys at school that she was the ghost. They believed her.','They still tell it, Daddy. I went to one of their Halloween things and sat in the front row.'],PIC=['j2','j7','j16','j71'];
let AT_=null;const photo=i=>{const r=ATL[PIC[i]],w=r[2]-r[0],h=r[3]-r[1],a=w/h,W_=a>1?'min(74vw,430px,72vh)':'min(58vw,300px,46vh)';return `<div style="width:${W_};aspect-ratio:${a.toFixed(4)};margin:0 auto 12px;box-shadow:0 2px 10px #0006;background:url(s11/print.webp) ${(r[0]/(1-w)*100).toFixed(3)}% ${((1-r[3])/(1-h)*100).toFixed(3)}%/${(100/w).toFixed(2)}% ${(100/h).toFixed(2)}%"></div>`+s_(i===3?'24px/1.35 pencil,cursive;color:#1b1b1e':BP,BACKS[i]);};
import {ATLAS as ATL} from './gfx.js';
// ---- what can be heard
let deaf=0;export const A={m:'off',ts:0,tl:0,t:0,cool:0,n:0,lk:0};const awake=()=>A.m!=='off'&&M.on;
export function noise(R,x=P.x,z=P.z){S.loud=Math.max(S.loud||0,R);ring(x,z,R);const q=sl(x,z,[]);if(q[0]<-14||q[0]>TL+9||Math.abs(q[1])>9)return;S.lastR=R;if(!awake()||S.got||deaf>.5)return;const d=Math.abs(q[0]-M.s);if(d>R*(S.caught>3?.75:1))return;const loud=R>9;if(d<2.4&&A.m!=='wall'){if(S.t>(S.gr||0))about();return;}
 if(A.m==='wall'){A.m='peel';A.t=0;M.sqT=0;pl('peel11',[M.x,1.8,M.z],1,{ref:3});}else if(A.m!=='peel'&&A.m!=='drawn')A.m='come';if(A.m!=='drawn'){A.ts=clamp(q[0],-4.5,TL+3.5);A.sp=loud?TUNE.rush:TUNE.hunt;A.hd=S.t;}}
// it is about to have you: once in a while somebody at the far end sees to that
function about(){if(!inBore()||S.got||A.m==='drawn'||S.mode!=='play')return;if(A.cool<=0&&P.sp<9){scream();return;}caught();}
function scream(){A.n++;A.cool=A.n<3?26:38;A.m='drawn';A.t=0;A.ts=TL-1.5;M.look=null;M.leanT=0;snd.play('pan11',{v:.95,at:[STAND[0],1.4,STAND[1]],ref:16,roll:.6});FX.shake=.35;ring(FAR[0],FAR[1],30);S.gr=S.t+2.5;after(.9,()=>{if(A.n===1){say('Something screamed, at the far end.',3.2);after(3.3,()=>say('It\u2019s leaving. It\u2019s going to look.',4.5));}else if(A.n===3)say('He does it every time that it gets close to you.',5);});}
const lane=()=>{here();const d=o4[0]-M.s;let l=Math.abs(d)<5.5&&inBore()?(o4[1]>0?Math.max(-1.6,o4[1]-1.6):Math.min(1.6,o4[1]+1.6)):M.l>0?.9:-.9;const near_=M.s>17.6&&M.s<26.6;if(near_)l=Math.min(l,-1.15);return l;};
// along the bore, a foot at a time
function goTo(ts,sp,dt){const d=ts-M.s,sg=Math.sign(d)||1,a=Math.abs(d);if(a<.25){M.sp=damp(M.sp,0,5,dt);return a;}here();const ds=o4[0]-M.s,blk=inBore()&&Math.sign(ds)===sg&&Math.abs(ds)<1.35&&Math.abs(o4[1]-M.l)<.80;if(blk){M.sp=damp(M.sp,0,7,dt);return a;}
 M.sp=damp(M.sp,Math.min(sp,a*1.6+.25),3,dt);const s=M.s+sg*M.sp*dt,l=damp(M.l,lane(),Math.hypot(M.x-P.x,M.z-P.z)<4.5?4:1.5,dt),p=off(s,l);M.x=p[0];M.z=p[1];apart();const c=cen(s);turnTo(Math.atan2(c[2]*sg,c[3]*sg),2.6,dt);return a;}
const apart=()=>{const dx=M.x-P.x,dz=M.z-P.z,d=hyp(dx,dz);if(d<.95&&d>.01){const k=(.95-d)*.35/d;M.x+=dx*k;M.z+=dz*k;const q=sl(M.x,M.z,[]);if(Math.abs(q[1])>1.75){const p=off(q[0],1.75*Math.sign(q[1]));M.x=p[0];M.z=p[1];}if(hyp(M.x-P.x,M.z-P.z)<.9){const w=sl(P.x,P.z,[]),dl=clamp(q[1],-1.75,1.75)-w[1],ds=Math.sqrt(Math.max(0,.84-dl*dl)),p=off(w[0]+(q[0]>=w[0]?ds:-ds),clamp(q[1],-1.75,1.75));M.x=p[0];M.z=p[1];}}};
function toWall(){A.m='wall';A.t=0;M.side=M.l>0?1:-1;if(M.s>19&&M.s<25.6)M.side=-1;A.wait=rnd(9,16);}
export function hunt(dt){if(!M.on||S.got)return;A.t+=dt;A.cool-=dt;here();const ps=o4[0],pin=ps>-1.5&&ps<TL+1.5&&Math.abs(o4[1])<2.8,d=hyp(P.x-M.x,P.z-M.z);if(deaf>.5&&A.m!=='wall'&&A.m!=='drawn'&&A.m!=='peel'){A.m='lost';}
 M.handT=M.sp>.2&&M.sq<.3&&d>2.2?1:0;WK.k=lerp(1.2,.4,nHome()/3);
 switch(A.m){
 case'wall':{M.sp=0;M.look=null;M.leanT=0;const n=cen(M.s);if(M.s>.5&&M.s<TL-.5){const p=off(M.s,1.86*M.side);M.x=damp(M.x,p[0],1.6,dt);M.z=damp(M.z,p[1],1.6,dt);turnTo(Math.atan2(n[2],n[3])+(M.side<0?-1:1)*Math.PI/2,2.2,dt);if(A.t>1)M.sqT=1;}
  if(A.t>A.wait&&deaf<.2&&!(d<4)){A.m='peel';A.t=0;M.sqT=0;A.sp=TUNE.roam;A.ts=clamp(M.s+rnd(7,17)*(M.s>TL*.62?-1:M.s<TL*.38?1:rnd()<.5?-1:1),3,TL-3);A.rm=1;pl('peel11',[M.x,1.8,M.z],.7,{ref:3});}break;}
 case'peel':M.sp=0;if(A.t>1.5){A.m=A.rm?'roam':'come';A.rm=0;A.t=0;}break;
 case'roam':if(goTo(A.ts,TUNE.roam,dt)<.4||A.t>26)toWall();M.look=null;break;
 case'come':{const r=goTo(A.ts,A.sp,dt);M.look=null;if(r<.5||A.t>14){A.m='listen';A.t=0;A.w=rnd(2.6,3.8);}break;}
 case'listen':{M.sp=damp(M.sp,0,5,dt);const c=d<3.2;M.look=c?cam.position:null;M.leanT=c?.75:.25;if(c){turnTo(Math.atan2(P.x-M.x,P.z-M.z),1.1,dt);if(d<2.6&&P.sp<.2){A.lk+=dt;if(A.lk>.5&&!S.f.b1){S.f.b1=1;say('It is right beside you. It is listening for you.',4.6);}else if(A.lk>.5&&S.f.b1&&S.sayT<=0&&!S.f.b2&&S.step!=='far'){S.f.b2=1;say(S.last||'Something behind me.',3);}}}if(A.t>A.w){A.m='pass';A.t=0;A.lk=0;M.leanT=0;A.ts=ps<TL/2===(S.step!=='far')?Math.min(TL-3,M.s+rnd(13,19)):Math.max(3,M.s-rnd(13,19));if(S.step==='far')A.ts=rnd(5,12);}break;}
 case'pass':M.look=null;if(goTo(A.ts,1.15,dt)<.4||A.t>24){toWall();}if(!S.f.ps&&S.step==='far'&&M.s<ps-3.2){S.f.ps=1;S.tr=Math.min(S.tr,1.2);}break;
 case'drawn':if(goTo(A.ts,3.1,dt)<.6){A.m='listen';A.t=0;A.w=4.5;}break;
 case'lost':M.look=null;M.sp=damp(M.sp,0,4,dt);{const pl_=sl(P.x,P.z,[])[1],p=off(M.s,damp(M.l,pl_>0?-1.75:1.75,2.2,dt));M.x=p[0];M.z=p[1];apart();}M.leanT=.1;M.jit=damp(M.jit,1,2,dt);if(deaf<.3){A.m='pass';A.t=0;A.ts=ps<TL/2?Math.min(TL-3,M.s+rnd(8,16)):Math.max(3,M.s-rnd(8,16));if(S.step==='far')A.ts=rnd(4,10);}break;}
 if(A.m!=='lost')M.jit=damp(M.jit,0,3,dt);if(!S.got&&!S.pull&&!S.sit&&A.m!=='wall'&&A.m!=='off')apart();
 // so close that a breath of movement is enough
 if(M.sq<.35&&pin&&d<TUNE.breath+.55&&P.sp>.35&&deaf<.5&&A.m!=='drawn'&&S.t>(S.gr||0)&&(S.nr=(S.nr||0)+dt)>.35){S.nr=0;about();}else if(P.sp<.3||d>2)S.nr=0;}
step_.f=(x,z,v)=>{pl('ts11'+(1+Math.floor(rnd(3))),[x,.1,z],clamp(.35+.25*v,0,1),{ref:2.6,r:rnd(.85,1.02)});if(wet(x,z))ring(x,z,2.4);};
// ---- trains
function trains(dt){trainTick(dt);if(!HUNT[S.step]||S.got||S.pull)return void(S.tr=S.tr>90?S.tr:S.tr);if(!TN.on){S.tr-=dt;if(S.tr<=0){trainGo(20);S.tr=rnd(...TUNE.train);snd.play('horn11',{v:.55});snd.play('train11',{loop:true,id:'train',v:0});}}
 deaf=TN.near;if(TN.near>.7){FX.shake=Math.max(FX.shake,inBore()?.30:.10);if(inBore()&&!S.f.tr1){S.f.tr1=1;say('A train, overhead. Nothing can hear you now. Go.',5);}}}
// ---- carrying
const CARRY={bell:[.0,-.30,-.56,.35],mbox:[.0,-.345,-.52,Math.PI],cradle:[.0,-.76,-.86,0]};const q0=new THREE.Quaternion(),e0=new THREE.Euler(),vc=V();
function take(k){S.f.c=k;save();shade(k,.5);if(k==='bell')shade('clapper',.4);if(k==='mbox'){W.lid=.12;S.li=0;shade('mlid',.5);once('mb','Hold the lid down.',4);}if(k==='cradle'){S.sw=0;once('cr','It knocks if you hurry.',4);}if(k==='bell'&&S.f.sb)snd.play('take',{v:.6});else snd.play('lift11',{v:.7});if(k==='bell'&&!S.f.sb){noise(TUNE.bell);pl('bell11',[P.x,1.2,P.z],.9);after(.8,()=>say('It rings if you breathe on it. Something soft would stop it.',5));}}
function carryTick(dt){const k=S.f.c,HF_=U.heldF.value;if(!k||S.sit){S.sw=0;HF_.w=0;return;}const c=CARRY[k],o=LOOSE[k],b=P.bob;HF_.set(o.position.x,o.position.y+(k==='cradle'?.28:k==='bell'?-.08:.05),o.position.z,.85*torch.k+.05);U.heldR.value=k==='cradle'?2.2:9;for(const n of[k,'mlid','clapper','rag'])LOOSE[n].traverse(q=>q.userData.nosh=1);e0.set(0,P.yaw,0,'YXZ');q0.setFromEuler(e0);const pd=clamp(P.pitch,-.75,.4)*.35;vc.set(c[0]+Math.sin(b*.5)*.012,c[1]+pd*.35+Math.abs(Math.cos(b*.5))*.010-(cam.aspect<.8&&k!=='cradle'?.05:0),c[2]-(cam.aspect<.8?k==='cradle'?.24:.16:0)).applyQuaternion(q0).add(cam.position);o.position.copy(vc);o.visible=true;S.tl=damp(S.tl||0,(S.sw||0)*Math.sin(S.t*9)*.09,12,dt);o.rotation.set(k==='bell'?0:0,P.yaw+c[3],S.tl,'YXZ');
 if(k==='bell'){for(const n of['clapper','rag']){LOOSE[n].position.copy(o.position);LOOSE[n].rotation.copy(o.rotation);}LOOSE.clapper.visible=true;LOOSE.rag.visible=!!S.f.sb;shade('rag',.5);if(!S.f.sb&&P.sp>.3&&(S.bl=(S.bl||0)-dt)<0){S.bl=.55;noise(TUNE.bell);snd.play('bell11',{v:.6,r:rnd(.95,1.05)});}}
 if(k==='mbox'){if(!deaf||1){S.li+=dt*(P.sp>.3?1:.6);if(S.li>4.2)W.lid=Math.min(1,W.lid+dt*.30);}if(W.lid>.80&&(S.bl=(S.bl||0)-dt)<0){S.bl=1.1;noise(TUNE.box);if(!snd.get('mus11'))snd.play('mus11',{loop:true,id:'mus11',v:.55,fade:.1});}if(W.lid<.5&&snd.get('mus11'))snd.stop('mus11',.15);lidTick();LOOSE.mlid.visible=true;}
 if(k==='cradle'){const a=hyp(P.vx-(S.ovx||0),P.vz-(S.ovz||0))/Math.max(dt,1e-3);S.ovx=P.vx;S.ovz=P.vz;S.sw=clamp((S.sw||0)+dt*((P.sp>1.25?.62*(P.sp-1.0):0)+(P.tr||0)/Math.max(dt,1e-3)*.10+Math.min(a,9)*.012)-dt*.34,0,1.2);if(S.sw>=1&&(S.bl=(S.bl||0)-dt)<0){S.bl=.7;S.sw=.55;noise(TUNE.knock);snd.play('knock11',{v:.85,r:rnd(.94,1.06)});}}}
function home(k){const f=S.f;f.c=null;(f.h??={})[k]=1;W.lid=0;W.lidV=0;snd.stop('mus11',.1);putThing(k,...HOMEP[k],.10);if(k==='bell'){put('rag',HOMEP.bell[0]);shade('rag',.1);}snd.play(k==='cradle'?'down11':k==='bell'?'hang11':'lift11',{v:.8});const n=nHome();W.pf=[1,.70,.42,.18][n];snd.play('ease11',{v:.8});after(.9,()=>say(n===1?'It\u2019s quieter.':n===2?'Quieter.':'You can hear the creek.',4.5));photos();save();
 after(1.4,()=>pl('hang11',[FRAMES[n-1][0],HF+1.6,HOU[2]+.1],.5));}
function photos(){const n=nHome();for(let i=0;i<4;i++)LOOSE['ph'+i].visible=i<n||i===3&&n===3&&(S.f.p||0)>=3;}
// ---- the string
function pull(){{const q=sl(P.x,P.z,[]);S.pull={t:0,s0:q[0],l0:q[1]};}P.lock=2;P.vx=P.vz=0;A.m='off';S.tr=999;TN.on=0;torch.on=true;snd.play('bull11',{v:1});W.str=1;placeThing(TL-24,-.2,0,-1);M.vis=1;FX.shake=.5;}
function pullTick(dt){const p=S.pull;if(!p)return;p.t+=dt;const t=p.t,h=V(FAR[0],1.7,FAR[1]);const k=ss(.9,2.0,t);if(t>.9&&t<3.4){const a=ss(.9,1.8,t),b=ss(1.6,3.0,t),q=off(lerp(lerp(p.s0,TL+6.3,a),TL+5.9,b),lerp(p.l0,1.0,b));P.x=q[0];P.z=q[1];P.bob+=dt*5;}if(t<14.4)lookAt(lerp(KEG[0],FAR[0],k),lerp(KEG[1],1.75,k),lerp(KEG[2],FAR[1],k),t<1?5:3.2,dt);LOOSE.hold.position.set(KEG[0]+Math.sin(SPOT.keg[1])*(.25+.0*t),KEG[1]+Math.sin(t*70)*.004*(t<2.6?1:0),KEG[2]+Math.cos(SPOT.keg[1])*.25);if(t<2.6)FX.shake=Math.max(FX.shake,.28);
 if(t>1.0&&!p.a){p.a=1;ring(FAR[0],FAR[1],24);snd.play('all11',{v:1});DS.k=.9;}
 if(t>1.6&&t<11){FX.shake=Math.max(FX.shake,.35*ss(1.6,3.5,t)*(1-ss(8,11,t)));for(let i=0;i<2;i++)if(rnd()<.55){const q=off(TL-rnd(0,3),rnd(-1.7,1.7));const w=V(q[0],rnd(.7,2.9),q[1]);shoutOut(w);}}
 const u=clamp((t-2.0)/4.4),s=TL-24+u*(.8+.2*u)*36;M.handT=M.hand=0;if(t>2&&M.on){const q=off(s,-.2-1.9*ss(TL-1,TL+4,s));M.sp=t<6.4?6.6:0;M.x=q[0];M.z=q[1];const c=cen(s);turnTo(Math.atan2(c[2],c[3]),6,dt);M.gone=ss(5.7,6.9,t)*.9;M.leanT=.9;M.jit=1;if(t>6.95)M.on=false;}
 if(t>3.4&&!p.b){p.b=1;say('Fifty years of it, going home.',5);}FX.vig=1+.5*ss(2,5,t)*(1-ss(8,11,t));DS.k=.9*(1-ss(7,11,t));
 if(t>9&&!p.c){p.c=1;W.pf=.0;W.qt=1;}if(t>13&&!p.d){p.d=1;say('Creek. Crickets.',4);lampLook=1;}
 if(t>14.4)lookAt(LAMP[0],LAMP[1],LAMP[2],1.6,dt);if(t>17.4&&!p.e){p.e=1;W.lamp=0;pl('click',LAMP,1,{ref:6});}if(t>18.6&&!p.f){p.f=1;say('The lamp on the porch has gone out. Somebody has gone to bed.',6);}
 if(t>22){S.pull=null;P.lock=0;FX.vig=1;M.on=false;step('truck');}}
let lampLook=0;const shoutOut=w=>{shout(w,1);const L=M;const d=V(FARH[0]*rnd(3,6)+rnd(-1,1),rnd(0,1.2),FARH[1]*rnd(3,6)+rnd(-1,1));WLast(w,d);};
import {WLast} from './thing.js';
// ---- in the truck
const HEAD=()=>Math.atan2(TR.g.matrixWorld.elements[8],TR.g.matrixWorld.elements[10])+Math.PI;// the yaw that looks out over the hood
function sitIn(){S.sit=1;P.lock=0;P.vx=P.vz=P.sp=0;CAB.on=1;torch.on=false;torch.k=0;if(S.woke||S.step!=='drive'){torch.on=true;S.fl=1;}S.hd=HEAD();P.yaw=S.hd;P.pitch=-.04;}
function getOut(){S.sit=0;CAB.on=0;FX.fade=1;S.fadeTo=0;const q=off(TRUCKS+.55,TRUCKL-1.42);P.x=q[0];P.z=q[1];P.y=0;const c=cen(TRUCKS+.5);P.yaw=Math.atan2(-c[2],-c[3])-.5;P.pitch=-.05;P.vx=P.vz=0;torch.on=true;pl('door',[TR.g.position.x,1.1,TR.g.position.z],.7);if(HUNT[S.step])noise(2);resetYard();}
function driveTick(dt){const t=(S.dt=(S.dt||0)+dt);if(S.dr<1){S.dr=Math.min(1,S.dr+dt/10.5);const k=S.dr,e=k<.8?k*1.13:.904+.096*(1-Math.pow(1-(k-.8)/.2,2.2)),s=lerp(-15,TRUCKS,Math.min(1,e));truckAt(s,TRUCKL+(s<-9?(-s-9)*.22:0));TR.g.updateMatrixWorld();const h=HEAD();P.yaw+=Math.atan2(Math.sin(h-S.hd),Math.cos(h-S.hd));S.hd=h;S.by=Math.sin(t*7.3)*.004+Math.sin(t*3.1)*.005;if(t>2.2)once('d1','One lane. The creek uses it too.',4.6);const E=snd.get('eng');if(E)E.vol(.30-.12*ss(.8,1,k),.3);
  const f=inTruck([0,.95,2.15],V()),g=inTruck([-.15,.38,14],V());torch.tr={p:f,to:g,k:230*ss(0,.4,t)};if(S.dr>=1){W.hl=0;save();}}
 else{S.by=Math.sin(t*41)*.0012;}}
function engineOff(){snd.stop('eng',.25);snd.play('engoff',{v:.7});S.by=0;step('stall');W.dash=0;S.off=1;after(1.1,()=>{S.fl=1;torch.on=true;snd.play('click',{v:.5});});after(1.7,()=>say('That\u2019s what everybody does.',3.8));}
function key(){if(S.step==='stall'){S.f.k1=1;snd.play('key11',{v:.9});after(.6,()=>say('Nothing. Not even a click.',4));save();return;}
 // the last time
 S.f.fs=1;snd.play('start11',{v:.95});S.lv={t:0};after(1.7,()=>{snd.play('engine',{loop:true,id:'eng',v:.26,fade:.5});W.dash=1;S.lit=1;S.fl=0;torch.on=false;say('First try.',3.2);});}
function leaveTick(dt){const L=S.lv;if(!L)return;L.t+=dt;const t=L.t;if(t>1.8)W.fog=1;S.by=Math.sin(S.t*41)*.0011;
 if(t>5.6&&t<14.5){const q=inTruck(PRNT,V());if(!(S.mt&&S.t-S.mt<1.5))lookAtC(q,1.5,dt);if(P.turn>.0005)S.mt=S.t;}if(t>8.4&&!L.a){L.a=1;say('The glass has fogged. Small handprints, low on the other side.',5.2);}if(t>13.4&&!L.b){L.b=1;say('On the inside.',3.6);}
 S.ln=ss(5.8,8.2,t)*(1-ss(14.5,16.6,t));if(t>17.6){const k=clamp((t-17.6)/7.5),s=TRUCKS+(TL+1.5-TRUCKS)*k*k*(1.6-.6*k);W.fog=.0;truckAt(s,TRUCKL*(1-.5*k));TR.g.updateMatrixWorld();const h=HEAD();P.yaw+=Math.atan2(Math.sin(h-S.hd),Math.cos(h-S.hd));S.hd=h;if(t<21){const q=inTruck([.1,1.3,6],V());lookAtC(q,1.3,dt);}
  if(t>19.2&&!L.c){L.c=1;say('You wait until you are out on the road to turn on the radio.',5.2);}if(t>24.2)S.fadeTo=1;if(t>25.6&&!L.d){L.d=1;S.mode='end';paper(told()?'<p>Good. That is eleven.</p>':'<p>That is eleven.</p>','red');S.onRead=()=>{S.en={t:0};};}}
 if(t>1.7){const f=inTruck([0,.95,2.15],V()),g=inTruck([-.15,.38,14],V());torch.tr={p:f,to:g,k:230*ss(1.7,2.1,t)};}}
function lookAtC(q,k,dt){const c=cam.position,d=hyp(q.x-c.x,q.z-c.z),yw=Math.atan2(-(q.x-c.x),-(q.z-c.z));P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(q.y-c.y,d),k,dt);}
// ---- what can be touched
let HOT=[];const LX=(k)=>LOST[k][0];const put_=(k,p,l,ok)=>({p,r:2.4,pri:1.4,wide:1,lab:()=>S.f.c===k?l:null,act(){home(k);}});
const cabHot=(p,l,a,w=.94)=>({c:p,w,lab:l,act:a});
export async function loadPeople(){await loadThing();loadCab();}
export function build(){wbuild();HOT=[
 cabHot(HORN,()=>S.step==='stall'||S.step==='leave'&&!S.f.fs?'Press the horn':null,()=>{snd.play('click',{v:.6});say('No. She\u2019s asleep.',3.6);},.985),
 cabHot(KEYP,()=>S.step==='drive'&&S.dr>=1?'Turn off the engine':S.step==='stall'?(S.f.k1?null:'Turn the key'):S.step==='leave'&&!S.f.fs?'Turn the key':null,()=>{if(S.step==='drive')engineOff();else key();},-1),
 cabHot(DOORP,()=>S.step==='stall'&&S.f.k1||S.woke?'Get out':null,()=>{const w=S.woke;S.woke=0;getOut();if(!w)step('note');},-1),
 {p:NOTEP,r:2.5,pri:1.5,wide:1,lab:()=>S.step==='note'?'Read the note':null,act(){paper(NOTE_,'red');S.onRead=()=>{LOOSE.note.visible=false;step('far');first();after(1.6,()=>{pl('cry11',[FAR[0],1.2,FAR[1]],store.get('cry',1)?.8:0,{ref:9});say('A baby, up ahead.',4.4);S.cry=9;});};}},
 {p:[KEG[0],KEG[1]+.05,KEG[2]],r:2.5,pri:1.2,wide:1,lab:()=>S.step==='keg'?'Look at the keg':S.step==='pull'&&!S.pull?'Pull the string':S.f.kg&&!S.f.c&&!S.pull&&S.step!=='truck'?'Read the keg again':null,act(){if(S.step==='pull')return pull();const n=S.step==='keg';paper(KEG_,'');if(n)S.onRead=()=>{S.f.kg=1;step('house');say('It was a man.',4.2);};}},
 {p:[HOU[0]+.12,HF+1.5,-32.15],r:2.1,pri:.4,wide:1,lab:()=>!S.f.c&&roomAt(P.x,P.z)===1?'Look at the calendar':null,act(){paper(CAL,'');}},
 {p:[TBL[0]+.10,HF+.78,TBL[1]+.02],r:1.9,pri:.7,wide:1,lab:()=>!S.f.c?'Read the letter':null,act(){paper(LETTER,'');}},
 {p:[TBL[0]-.28,HF+.86,TBL[1]-.05],r:1.9,pri:.75,wide:1,lab:()=>S.f.in&&!S.f.rg&&!S.f.c?'Take the rag':null,act(){S.f.rg=1;LOOSE.rag.visible=false;snd.play('cloth',{v:.6});save();say('A clean rag.',2.6);}},
 {p:LX('bell'),r:2.2,pri:1.2,wide:1,lab:()=>S.step==='three'&&!S.f.c&&!S.f.h?.bell?(S.f.rg&&!S.f.sb?'Stuff the clapper':'Take the bell'):null,act(){if(S.f.rg&&!S.f.sb){S.f.sb=1;put('rag',LOST.bell[0],LOST.bell[1]);shade('rag',.05);snd.play('cloth',{v:.6});save();return;}take('bell');}},
 {p:LX('mbox'),r:2.1,pri:1.2,wide:1,lab:()=>S.step==='three'&&!S.f.c&&!S.f.h?.mbox?'Take the music box':null,act(){take('mbox');}},
 {p:[CRAD[0],.45,CRAD[1]],r:2.4,pri:1.2,wide:1,lab:()=>S.step==='three'&&!S.f.c&&!S.f.h?.cradle?'Lift the cradle':null,act(){take('cradle');}},
 {any:1,lab:()=>S.f.c==='mbox'&&W.lid>.35&&!S.near_?'Hold the lid down':null,act(){W.lid=.05;S.li=0;snd.play('click',{v:.4,r:.7});}},
 put_('bell',HOMEP.bell[0],'Hang it on its nail'),put_('mbox',[SHELF[0]-.1,HF+1.2,SHELF[1]],'Put it in the clean square'),put_('cradle',[CPL[0]-.3,HF+.3,CPL[1]],'Set it down where it was'),
 ...FRAMES.map(([x,y],i)=>({p:[x,HF+y,HOU[2]+.1],r:2.3,pri:.9+(i===(S.f.p||0)?.5:0),wide:1,lab:()=>LOOSE['ph'+i].visible&&!S.f.c?'Turn the photograph over':null,act(){paper(photo(i),'');S.onRead=()=>{const f=S.f;if(i===(f.p||0)){f.p=i+1;photos();if(i===2)after(.5,()=>pl('hang11',[FRAMES[3][0],HF+1.6,HOU[2]+.1],.6));if(f.p===4)step('pull');else save();}};}})),
 {p:[10.45,.25,PZ+.86],r:2.2,pri:.3,wide:1,lab:()=>at('house')&&!S.f.c&&P.z>PZ+.5?'Feel under the step':null,act(){const f=found();f.tunnel=1;store.set('pencil',f);S.pk={x:10.45,y:.18,z:PZ+.8,t:1.5,dy:.8,u:0};P.lock=1;after(1.2,()=>paper('<p style="font:600 24px/1.5 Georgia,serif;letter-spacing:.12em;color:#3a2a18;text-shadow:0 1px 0 #efe2bd">OCT 28.<br>CARRIED MY SHOES.<br>P.</p>',''));}},
 {p:()=>inTruck([.98,1.15,-.25],vc),r:2.3,pri:1,wide:1,lab:()=>S.step==='truck'?'Get in':null,act(){FX.fade=1;S.fadeTo=0;pl('door',[P.x,1.1,P.z],.7);sitIn();step('leave');}}];}
const release=()=>{try{document.exitPointerLock?.();}catch{}};
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1,any=null;if(S.reading||S.mode!=='play'||S.got||S.pk||S.pull)return;cam.getWorldDirection(fwd);S.near_=0;
 if(S.sit){let b=-2;for(const h of HOT){if(!h.c)continue;const l=h.lab();if(!l)continue;inTruck(h.c,to).sub(cam.position).normalize();const c=to.dot(fwd);if(c<h.w)continue;const s=h.w>0?c+1:c;if(s>b){b=s;hot=h;h.L=l;}}return;}
 for(const h of HOT){if(h.c)continue;if(P.lock&&!h.any)continue;if(h.any){const l=h.lab();if(l){any=h;h.L=l;}continue;}const p=typeof h.p==='function'?h.p():h.p;if(p.isVector3)to.copy(p);else to.set(...p);to.sub(cam.position);const d=to.length();if(d>h.r+.4)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.70:lerp(.95,.84,clamp(1.25-d*.55))))continue;const l=h.lab();if(!l)continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=l;}}if(any&&!hot)hot=any;}
function lookAt(x,y,z,k,dt){const yw=Math.atan2(-(x-P.x),-(z-P.z)),d=hyp(x-P.x,z-P.z);P.yaw+=Math.atan2(Math.sin(yw-P.yaw),Math.cos(yw-P.yaw))*(1-Math.exp(-k*dt));P.pitch=damp(P.pitch,Math.atan2(y-((P.y||0)+TUNE.eye-(S.low||0)),d),k,dt);}
function peekTick(dt){const k=S.pk;if(!S.got)S.low=damp(S.low||0,k?k.dy:0,3,dt);if(!k)return;k.u+=dt;lookAt(k.x,k.y,k.z,3,dt);if(k.u>k.t&&!S.reading){S.pk=null;P.lock=0;}}
// ---- the state of things at any point in the night
export function setup(n,f){const i=STEPS.indexOf(n);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=S.pk=S.pull=S.lv=S.en=S.woke=null;S.sit=0;S.low=S.near=S.loud=S.sw=S.tl=0;S.gr=S.t+3;S.dt=0;S.by=0;S.cry=0;S.lit=0;S.off=0;S.ln=0;S.mv=0;S.fl=n==='stall'||n==='leave'?1:0;$('paper').hidden=true;$('rad').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;P.bob=0;reset();torch.tr=null;CAB.on=0;CAB.fog.value=0;cam.fov=BASE.fov;cam.updateProjectionMatrix();TN.on=0;DS.k=0;for(const k of['eng','train','mus11','drive'])snd.stop(k,.2);
 truckAt(TRUCKS);TR.g.updateMatrixWorld();if(i>2)LOOSE.note.visible=false;M.on=false;M.vis=1;A.m='off';A.n=f.an||0;A.cool=0;S.tr=rnd(28,40);W.dash=0;S.dr=1;
 if(i>=7){f.h={bell:1,mbox:1,cradle:1};f.p=4;f.c=null;}for(const k of KS)if(f.h?.[k])putThing(k,...HOMEP[k],.10);if(f.h?.bell){put('rag',HOMEP.bell[0]);shade('rag',.1);}else if(f.sb)put('rag',LOST.bell[0],LOST.bell[1]);else if(f.rg)LOOSE.rag.visible=false;W.pf=W.pfV=[1,.70,.42,.18][nHome()];photos();if(i>=8){W.pf=W.pfV=0;W.lamp=W.lampV=0;W.qt=W.qtV=1;}
 const B=(s,l,y=0)=>{const q=off(s,l),c=cen(s);return[q[0],q[1],Math.atan2(-c[2],-c[3])+y];};const q={drive:B(TRUCKS,0),stall:B(TRUCKS,0),note:B(TRUCKS+.55,TRUCKL-1.42,-.5),far:B(TRUCKS+1.6,-.65),keg:[2.6,-13.2,-1.2],house:[4.6,-13.6,-1.4],three:[10.6,-34.4,-.4],pull:[11.2,-34.6,2.8],truck:[3.6,-13.0,1.0],leave:B(TRUCKS,0)}[n];P.x=q[0];P.z=q[1];P.yaw=q[2];P.pitch=0;P.y=hgt(P.x,P.z);
 torch.on=i>=2&&n!=='leave';torch.k=torch.on?1:0;if(n==='drive'){S.dr=0;truckAt(-15,TRUCKL+1.3);TR.g.updateMatrixWorld();sitIn();W.dash=1;snd.play('engine',{loop:true,id:'eng',v:.30,fade:1});}if(n==='stall'||n==='leave')sitIn();
 if(n==='far')first();if(n==='keg'||n==='house'||n==='three'||n==='pull'){placeThing(n==='pull'?20:12,-1.86,1,-1);A.m='wall';A.t=0;A.wait=12;}if(f.c)S.li=0;
 S.dangL=S.dangR=0;edges();resetYard();}
function first(){S.f.pk=S.f.ps=0;placeThing(36.5,-1.86,1,-1);A.m='wall';A.t=0;A.wait=1e9;S.tr=1e9;}
function ambience(){snd.play('night11',{loop:true,id:'night',v:.7,fade:2});snd.play('bore11',{loop:true,id:'bore',v:0});snd.play('creek11',{loop:true,id:'creek',v:.4,fade:1});snd.play('voices11',{loop:true,id:'voices',v:0});snd.play('drone',{loop:true,id:'drone',v:.13,fade:4});snd.play('dread',{loop:true,id:'dread',v:0});}
export function start(cont){S.mode='play';const s=cont&&saved();if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('drive',{});}ambience();FX.fade=1;S.fadeTo=0;}
// ---- every sound at once
export function caught(){if(S.got||S.mode!=='play')return;S.got={t:0};S.caught++;P.lock=1;S.q=[];S.pk=null;M.look=cam.position;M.grabT=1;M.leanT=.55;M.sqT=0;M.sq=Math.min(M.sq,.3);say('');snd.play('every11',{v:1});snd.stop('mus11',.1);FX.shake=1.1;shout(M.head,14,.6);if(opt.flash)FX.ca=1;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const u=g.t;if(!g.b){const h=M.head;lookAt(h.x,h.y+.02,h.z,8,dt);const d=hyp(M.x-P.x,M.z-P.z);turnTo(Math.atan2(P.x-M.x,P.z-M.z),6,dt);if(d<1.12){M.x-=(P.x-M.x)/d*dt*1.6;M.z-=(P.z-M.z)/d*dt*1.6;}else if(d>1.24){M.x+=(P.x-M.x)/d*dt*2.1;M.z+=(P.z-M.z)/d*dt*2.1;M.sp=1.4;}else M.sp=0;M.jit=1;FX.shake=Math.max(FX.shake,.5);if(rnd()<.4)shout(cam.position.clone().add(V(rnd(-.6,.6),rnd(-.3,.4),rnd(-.6,.6))),1);FX.vig=1+1.8*ss(0,1.1,u);if(u>1.25)FX.fade=Math.max(FX.fade,ss(1.25,1.7,u));if(u>1.75)g.b=u;return;}
 FX.fade=1;if(u-g.b>1.0){S.got=null;P.lock=0;FX.vig=1;FX.ca=0;M.grab=M.grabT=0;M.jit=0;sitIn();S.woke=1;torch.on=true;S.fl=1;FX.fade=1;S.fadeTo=0;const c=S.step;placeThing(c==='far'?38:rnd()<.5?6:39,-1.86,1,-1);A.m='wall';A.t=0;A.wait=16;A.cool=0;S.tr=c==='far'?1e9:Math.min(S.tr,rnd(14,22));S.gr=S.t+5;if(c==='far'){S.f.pk=S.f.ps=0;}save();if(S.f.c==='mbox'){W.lid=.1;S.li=0;}after(.8,()=>say(S.caught>1?'Walk slow. Keep out of the water. Run when the train comes.':'Every sound at once. Then you\u2019re in the truck, with both hands on the wheel.',6.2));}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
function sides(dt){let l=0,r=0,n=0;if(M.on&&M.sq<.6&&!S.got&&!S.pull){const dx=M.x-P.x,dz=M.z-P.z,d=hyp(dx,dz),k=ss(9,1.2,d)*.5,s=Math.sin(Math.atan2(-dx,-dz)-P.yaw);l=k*clamp(.42+s);r=k*clamp(.42-s);n=ss(16,1.5,d);}S.near=damp(S.near||0,n,3,dt);S.dangL=damp(S.dangL||0,l,5,dt);S.dangR=damp(S.dangR||0,r,5,dt);edges();if(S.near>.35&&(S.beatT=(S.beatT||0)-dt)<0){S.beatT=lerp(1.1,.5,S.near);snd.beat(.5*S.near);}const q=snd.get('dread');if(q)q.vol(HUNT[S.step]?.05+.36*S.near:0,.9);const vo=snd.get('voices');if(vo)vo.vol(M.on&&M.sq<.8?clamp(1.9/(1+M.near*.45))*(1-.22*nHome())*(1-deaf*.8):0,.3);}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;if(S.lv&&S.mode!=='end')leaveTick(0);cam0(dt);common(dt,1);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.en){S.en.t+=dt;S.fadeTo=1;if(S.en.t>1.6){S.mode='off';S.en=null;store.set('save',null);snd.stopAll(3);torch.tr=null;CAB.on=0;FX.vig=1;on.end(S.time,S.caught);return;}}
 if(S.mode==='play'){if(IN.light){if(!S.sit||S.fl){torch.on=!torch.on;snd.play('click',{v:.6});}IN.light=0;}pick();if(IN.use){IN.use=0;if(hot)hot.act();}}else IN.use=IN.light=0;
 if(S.sit){P.vx=P.vz=P.sp=0;P.tr=P.turn;if(S.step==='drive')driveTick(dt);leaveTick(dt);const d=Math.atan2(Math.sin(P.yaw-S.hd),Math.cos(P.yaw-S.hd));P.yaw=S.hd+clamp(d,-1.9,1.9);P.turn=0;}else walk(dt);
 trains(dt);events(dt);hunt(dt);gotTick(dt);pullTick(dt);peekTick(dt);carryTick(dt);sides(dt);cam0(dt);common(dt);hud();}
function hud(){const g=goal(),o=$('obj');if(o.textContent!==g)o.textContent=g;const p=$('prompt'),h=S.mode==='play'&&hot&&!S.got?hot:null,l=h?h.L:'';if(p.textContent!==l)p.textContent=l;p.classList.toggle('on',!!l);if($('useT').textContent!==l)$('useT').textContent=l;const u=$('bUse');u.classList.toggle('on',!!l);$('bLight').classList.toggle('lit',torch.on);}
function events(dt){here();const f=S.f,s=o4[0],b=inBore();
 if(S.step==='far'){if(S.cry>0&&!f.cs&&(S.cry-=dt)<=0){S.cry=rnd(9,13);if(s<TL-7)pl('cry11',[FAR[0],1.2,FAR[1]],store.get('cry',1)?.75:0,{ref:9});}
  if(!f.pk&&b&&s>TRUCKS+5.5){f.pk=1;A.m='peel';A.t=0;M.sqT=0;A.rm=0;A.ts=s-1;A.sp=1.25;pl('peel11',[M.x,1.8,M.z],1,{ref:4});}
  if(s>TL-.6){f.cs=1;step('keg');S.tr=Math.max(S.tr>1e8?0:S.tr,24);say('The crying has stopped.',3.2);after(3.4,()=>say('There\u2019s a keg, a hide and a string.',4.4));}}
 if(S.step==='house'&&roomAt(P.x,P.z)===1&&!f.in){f.in=1;save();after(.7,()=>{say('Clean squares in the dust, where three things stood.',5.4);step('three');});}
 // your feet, and one step more
 const mv=P.sp>.4;if(mv){S.mv=(S.mv||0)+dt;}else{if(S.mv>1.2&&awake()&&M.near<26&&b&&!S.got&&S.t>(S.ec||0)&&deaf<.3){S.ec=S.t+7;const back=off(s-2.6*Math.sign(-Math.sin(P.yaw)*cen(s)[2]-Math.cos(P.yaw)*cen(s)[3]||1),o4[1]);for(const[t,v]of[[.42,.55],[.98,.40]])after(t,()=>pl('st_stone'+(1+Math.floor(rnd(3))),[back[0],.1,back[1]],v,{r:.9,ref:2.4}));if(!f.es)after(1.3,()=>once('es','You stopped. Your footsteps didn\u2019t.',4.4));}S.mv=0;}
 // what lies about underfoot
 if(b&&P.sp>.25&&!S.sit)CRUNCH.forEach(([cs,cl,r,k],i)=>{const d=hyp(s-cs,o4[1]-cl);if(d<r*.86){if(!S.cw?.[i]&&S.t>(S.cn||0)){(S.cw??=[])[i]=1;S.cn=S.t+.35;snd.play(k==='glass'?'glass11':'cans11',{v:P.sp>1.3?.85:.6,r:rnd(.94,1.06)});noise(P.sp<1.2?TUNE.crunch*.62:TUNE.crunch);}}else if(S.cw)S.cw[i]=0;});}
function walk(dt){let[mx,mz,run]=axes();if(P.lock)mx=mz=0;P.run=run&&!P.lock;const l=Math.min(1,hyp(mx,mz)),slow=!P.run&&(K.KeyC||K.ControlLeft||l<.66);if(slow&&l>.02){mx/=l;mz/=l;}const c_=S.f.c,sp=(P.run?(c_==='cradle'?2.6:TUNE.run):slow?TUNE.slow*clamp(l/.35,.35,1):TUNE.walk*(c_==='cradle'?.88:1)),s=Math.sin(P.yaw),c=Math.cos(P.yaw),ox=P.x,oz=P.z;const L=Math.max(1,hyp(mx,mz));mx/=L;mz/=L;P.vx=damp(P.vx,(mx*c+mz*s)*sp,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp,9,dt);P.x+=P.vx*dt;P.z+=P.vz*dt;
 if(P.lock!==2){for(let i=0;i<2;i++){truckPush();push(P,.20);}}P.y=damp(P.y??0,hgt(P.x,P.z),11,dt);if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);
 P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?1.0:P.sp<1.2?.56:.72)&&P.sp>.25){P.step=0;const f=surf(P.x,P.z),b=inBore(),q=P.run?3:P.sp>1.25?2:1;snd.play((f==='wet'?'wet11':'st_'+f)+(1+Math.floor(rnd(3))),{v:[0,.16,.38,.66][q]*(f==='wet'?1.2:1),r:rnd(.9,1.1)});let R=[0,TUNE.rs,TUNE.rw,TUNE.rr][q];if(f==='wet')R+=q===1?3.5:TUNE.wet;if(!b)R*=.6;noise(R);}P.tr=P.turn;P.turn=0;}
function truckPush(){const q=sl(P.x,P.z,[]);if(q[0]<18.6||q[0]>25.2)return;const h=TR.g.matrixWorld.elements,dx=P.x-TR.g.position.x,dz=P.z-TR.g.position.z,x=dx*h[0]+dz*h[2],z=dx*h[8]+dz*h[10],w=1.02+.18,a=2.12+.2,b=3.42+.2;if(Math.abs(x)<w&&z<a&&z>-b){const e=[w-x,w+x,a-z,z+b],k=e.indexOf(Math.min(...e));let X=x,Z=z;if(k===0)X=w;else if(k===1)X=-w;else if(k===2)Z=a;else Z=-b;P.x=TR.g.position.x+X*h[0]+Z*h[8];P.z=TR.g.position.z+X*h[2]+Z*h[10];}}
const cq=V();function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;if(S.sit){inTruck([SEAT[0]-.62*(S.ln||0),SEAT[1]-.02*(S.ln||0),SEAT[2]],cq);cam.position.set(cq.x,cq.y+(S.by||0),cq.z);cam.near=.03;}else cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye-(S.low||0)+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.005,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);
 const h=.0025;cam.rotation.set(P.pitch+Math.sin(t*.9)*h+w(),P.yaw+Math.sin(t*.6)*h+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);if(S.fadeTo!==undefined&&!S.got){FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
function common(dt,still){wtick(dt,S.t);thingTick(still?0:dt,S.t);truckTick();cabTick();CAB.fog.value=W.fogV;U.GO.value[0].set(P.x,P.z,S.sit?-9:1,P.y||0);U.GO.value[1].set(M.x,M.z,M.on&&M.sq<.5?1:-9,0);
 if(torch.tr&&S.off){torch.tr.k=damp(torch.tr.k,0,5,dt);if(torch.tr.k<1){torch.tr=null;S.off=0;}}const fl=S.sit&&S.fl?torch.k:0;const r=roomAt(P.x,P.z),inn=r===1||r===2;const lit=torch.tr?torch.tr.k/230:0;TR.on.value=damp(TR.on.value,lit*.8,8,dt);
 {const d=S.sit?W.dash||0:0;W.dv=damp(W.dv||0,d,3,dt);const q=inTruck([.34,1.16,.10],cq);U.hP.value.copy(q);const bo=lit*W.dv*(S.dr>.42||S.lv?1:.35);U.hC.value.set(.045*W.dv+.24*bo+.075*fl,.033*W.dv+.215*bo+.066*fl,.017*W.dv+.175*bo+.054*fl);U.hG.value=0;}
 torch.pow=damp(torch.pow,S.pull&&S.pull.t<8?46:hot&&hot.p&&!hot.any?14*clamp((hyp((hot.p[0]??P.x)-P.x,(hot.p[2]??P.z)-P.z)**2)/9,.14,1):S.sit?3.2:inn?8:r===4?5:r===3?lerp(8.5,23,Math.pow(Math.abs(Math.sin(P.yaw)*cen(o4[0])[2]+Math.cos(P.yaw)*cen(o4[0])[3])*Math.cos(P.pitch),2.5)):15,4,dt);torch.k=damp(torch.k,torch.on&&(!S.sit||S.fl)&&S.mode!=='end'?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torch.mode=0;
 hand.userData.tool=-1;hand.userData.carry=S.f.c&&!S.sit?({bell:.095,cradle:.245})[S.f.c]||.18:0;handTick(dt,S.t,!S.got&&!S.sit&&!S.pull&&(torch.on||torch.k>.2||S.f.c)&&S.mode!=='end',P.bob*.5,Math.min(1,P.sp/1.7));torchPose(cam.position,cam.quaternion,dt,P.yaw);if(inn)U.bC.value.multiplyScalar(2.4);yardTick(dt);snd.ears(cam);
 const e=S.sit?(torch.tr?1.0:2.0):torch.k>.4?1.25:2.3;S.exp=damp(S.exp,e,2.4,dt);FX.expo=S.exp;FX.sat=.86;U.amb.value=inn?.0220:r===3?.0016:.0010;
 const n=snd.get('night');if(n)n.vol((r===3||S.sit?.22:inn?.30:.75)*(1+.4*W.qtV),.6);const g=snd.get('bore');if(g)g.vol(r===3?.55*(1-W.qtV):0,.5);const c=snd.get('creek');if(c)c.vol((r===3?.34:inn?.05:.26)*(.6+.25*nHome()+.3*W.qtV)*(S.sit?.5:1),.6);const tr=snd.get('train');if(tr)tr.vol(TN.on?.06+.94*TN.near*TN.near:0,.4);S.loud=damp(S.loud||0,0,2,dt);}
export function render(){draw(S.t);}
export const dbg={get HOT(){return HOT;},setup,caught,step,W,M,A,TUNE,placeThing,noise,scream,pull,take,home,getOut,engineOff,key,trainGo,TN,get hot(){return hot;},get deaf(){return deaf;}};
