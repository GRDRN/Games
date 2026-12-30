// Stop six, Admit One: a seat sold twice, a hand held in the dark, and a man who goes by the rule
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from '../util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,captureEnv,LOOSE,TRUCK,scene,TX,ATLAS,setRoom} from './gfx.js';
import {W,SPOT,put,setDoor,flick,zone,useRoom,hgt,seatPos,inside,SY,MY,tick as wtick} from './world.js';import {CR,empty} from './crowd.js';
import {A,B,TL,tick as ptick} from './people.js';import {hand,holdHand,handRoom,handTick} from './extras.js';import * as NAV from './nav.js';import {push,gate,path,floor,on as onF} from './nav.js';import {snd} from '../sound.js';import {IN,K,P,G,axes,grab,release} from '../ctl.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);export const on={end(){}};
export const TUNE={walk:1.75,run:3.1,hand:1.55,eye:1.60,usher:1.12,see:1.9,rustle:1.5};
export const S={mode:'off',step:'note',f:{},t:0,time:0,q:[],reading:null,exp:1,caught:0,env:{}};
export const STEPS=['note','lobby','seat','box','under','organ','lamp','walk','hide','stairs','row','ticket','show','out'];
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');if(s)e.textContent=s;e.classList.toggle('on',!!s);S.sayT=t;};
const ush=(s,t=4.2)=>{A.talk=Math.min(2.6,s.length*.055);say(s,t);};
const pl=(n,p,v=1,o={})=>snd.play(n,{v,at:p,...o});const ix=()=>STEPS.indexOf(S.step);const turn=a=>(a+Math.PI*5)%(Math.PI*2)-Math.PI;
function goal(){const f=S.f,z=S.z;if(S.mode!=='play'||S.got)return '';if(S.V&&S.V.on)return 'Stand still';switch(S.step){
 case'note':return 'Read the note on the ticket window';
 case'lobby':return z==='fac'?'Go in':'Find your seat in the balcony';
 case'seat':return z==='mez'?'Find row A, seat 3':'Find your seat in the balcony';
 case'box':return z==='foy'?"Look in the usher's ticket box":'Find his ticket box, in the downstairs foyer';
 case'under':return z==='und'?(f.half?'':'Look through the lost property'):z==='house'?'Get up on the stage, by the steps on the left':z==='stage'?'Take the stairs down, behind the curtain':'Find the lost property, under the stage';
 case'organ':return 'Play something for her';
 case'lamp':return z==='und'?'Go up to the stage':'Go to her';
 case'walk':return S.hold?'Go where she leads you':'Take her hand';
 case'hide':return 'Listen for her';
 case'stairs':case'row':return S.hold||S.sat?(S.sat?'Stay with her':'Go where she leads you'):'Take her hand';
 case'out':return z==='fac'?'Go back to the truck':'';}return '';}
// ---- where the next thing is, for the pointer
const hAt=i=>{const h=HOT[i],p=typeof h.p==='function'?h.p():h.p||h.c;h.dyn?.(p);return[...(p.isVector3?p.toArray():p)];},nrOf=L=>{let b=null,d=1e9;for(const p of L){const e=hyp(p[0]-P.x,p[2]-P.z);if(e<d){d=e;b=p;}}return b;};
export function where(){if(S.mode!=='play'||S.got)return null;const f=S.f,z=S.z,l=P.l,sx=P.x>0?4.62:-4.62,UP=[sx,1.4,11.2],DN=[sx,hgt(sx,12.6,1)+.8,12.9],SB=[-8.9,.9,-28.4],SU=[-8.9,.2,-29.2],IN_=[0,1.4,19.8];const lv=(t,x)=>l===t?x:l===1?DN:l===2?SU:t===1?UP:SB;if(S.V&&S.V.on)return null;
 switch(S.step){case'note':return hAt(0);case'lobby':case'seat':return z==='fac'?IN_:lv(1,hAt(f.sold?2:1));case'box':return lv(0,hAt(4));case'under':return f.half?null:lv(2,hAt(5));case'organ':return lv(2,hAt(6));case'lamp':return lv(B.l,hAt(7));case'walk':case'hide':case'stairs':case'row':return S.sat||!B.vis?null:lv(B.l,hAt(7));case'out':return z==='fac'?hAt(9):lv(0,[0,1.4,21.6]);}return null;}
export const under=(x,z)=>hgt(x,z,P.l);
// ---- end where
export const saved=()=>{const s=store.get('save',null);return s&&s.at==='orpheum'?s:null;};const save=()=>store.set('save',{at:'orpheum',step:S.step,f:{...S.f},time:S.time,caught:S.caught});
function step(n){S.step=n;save();const c=$('obj');c.classList.remove('new');void c.offsetWidth;c.classList.add('new');}
// ---- papers
export function paper(h,cls=''){S.reading=1;const L=$('sheet');L.className=cls;L.innerHTML=`<div>${h}</div><small>${G.touch?'Tap':'Click'} to put it down</small>`;L.scrollTop=0;$('paper').hidden=false;S.readT=S.t;snd.play('paper',{v:.6});}
export function closePaper(){if(!S.reading||S.t-S.readT<.45)return;S.reading=null;$('paper').hidden=true;snd.play('paper',{v:.35,r:1.2});const f=S.onRead;S.onRead=null;f?.();}
{let y0=0,mv=0;const p=$('paper');p.addEventListener('pointerdown',e=>{y0=e.clientY;mv=0;});p.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='touch')mv=Math.max(mv,Math.abs(e.clientY-y0));});p.addEventListener('pointerup',()=>{if(mv<10&&S.reading){IN.use=0;closePaper();}});}
// a piece of the printed sheet, as a picture on the page
const pic=(k,w)=>{const r=ATLAS[k],W_=r[2]-r[0],H=r[3]-r[1];return `width:${w};aspect-ratio:${(W_/H).toFixed(4)};background:url(s6/print.webp) ${(r[0]/(1-W_)*100).toFixed(3)}% ${((1-r[3])/(1-H)*100).toFixed(3)}%/${(100/W_).toFixed(3)}% auto`;};
const css=document.createElement('style');css.textContent=`#sheet.chart{background:none;box-shadow:none;width:auto;max-width:none;padding:0;overflow:visible;display:grid;justify-items:center;gap:10px;transform:none}#sheet.chart i{display:block;position:relative;box-shadow:0 10px 40px #000a}#sheet.chart small{color:#cfc6b4}#sheet.chart b{position:absolute;left:0;right:0;top:5.2%;text-align:center;font:400 min(30px,5.6vmin)/1 pencil,cursive;color:#1c1c20;text-shadow:.7px .4px 0 #1c1c2088;white-space:nowrap}`;document.head.append(css);

const show=(k,w)=>paper(`<i style="${pic(k,w||(innerHeight>innerWidth?'min(82vw,560px)':'min(62vw,620px)'))}"></i>`,'chart');
const NOTE='<p>She has been put out every night.</p><p>Take her in.</p><p>No light while you have her hand.</p>';
const mark=()=>{const f=store.get('pencil',{});f.orpheum=1;store.set('pencil',f);};
// ---- what can be touched. l: which floor it is on
const gp=V(),SH=[-2.5,-1.40,-26.6];
const HOT=[
 {p:[0,1.46,22.95],l:0,r:2.0,pri:1,lab:()=>'Read the note',act(){paper(NOTE,'red');S.onRead=()=>{show('tick');S.onRead=()=>{if(S.step==='note'){LOOSE.tick.visible=false;step('lobby');setDoor('dl',1,.7);setDoor('dr',1,.62);pl('creak2',[.9,1.2,20.2],.7);after(.4,()=>say('Nobody behind the glass. One slot is empty, and you are holding what was in it.',5.5));}};};}},
 {p:()=>W.loc3(-.03,.6,-.11),l:1,r:1.9,pri:2,lab:()=>['lobby','seat'].includes(S.step)&&!S.f.sold?'Read the card':null,act(){show('sold');S.onRead=()=>{S.f.sold=1;LOOSE.sold.visible=false;save();say('Row A, seat 3. That is your number.',4.6);};}},
 {p:()=>W.loc3(0,.62,.05),l:1,r:1.9,pri:2,lab:()=>['lobby','seat'].includes(S.step)&&S.f.sold&&!S.f.coat?'Move the coat':null,act(){S.f.coat=1;moveCoat();snd.play('cloth',{v:.8});say('It is still warm.',3.6);after(3.8,torchUp);}},
 {p:[.71,MY+.86,-1.29],l:1,r:1.9,pri:2,lab:()=>'Read the pencil on the rail',act(){paper(`<i style="${pic('pencil',innerHeight>innerWidth?'min(84vw,560px)':'min(60vw,640px)')}"></i>`,'chart');mark();}},
 {p:[1.42,1.08,.95],l:0,r:1.8,pri:1,lab:()=>ix()>=3&&ix()<7&&!S.f.his?'Open the ticket box':null,act(){W.lidTo=1;pl('lidup',[1.42,1.1,.95],.8);S.f.his=1;say('Thousands of halves. Hers is at the very bottom.',5);after(1.6,()=>{snd.play('riffle',{v:.7});});after(4.0,()=>{LOOSE.halfR.visible=false;show('halfR',innerHeight>innerWidth?'min(56vw,38vh)':'min(34vw,60vh)');S.onRead=()=>step('under');});}},
 {p:SH,l:2,r:1.9,pri:1,lab:()=>S.step==='under'&&!S.f.half?(S.f.tag?'Look in the shoe':'Read the tag'):null,act(){if(!S.f.tag){S.f.tag=1;show('tag',innerHeight>innerWidth?'min(72vw,50vh)':'min(44vw,62vh)');return;}S.f.half=1;LOOSE.halfL.visible=false;show('halfL',innerHeight>innerWidth?'min(56vw,38vh)':'min(34vw,60vh)');S.onRead=()=>step('organ');}},
 {p:[-1.75,-1.72,-20.35],l:2,r:1.9,wide:1,lab:()=>S.step==='organ'&&!W.levTo?'Pull the organ lever':null,act(){W.levTo=1;pl('lever',[-1.75,-1.8,-20.3],1);after(.7,()=>{W.orgTo=1;pl('lift6',[-3,-2,-18.8],.9);FX.shake=.12;});after(3.2,()=>{snd.play('tune',{loop:true,id:'tune',v:.9,at:[-3,.6,-18.75],ref:4.5,roll:.7});});after(4.4,()=>say('Nobody has sat down to it. It knows what she likes.',5.5));after(6,()=>{step('lamp');girlAt(.95,-22.75,0,-.4);});}},
 {p:()=>[B.x,B.y+.95,B.z],l:()=>B.l,r:2.0,wide:1,pri:2,lab:()=>!S.hold&&!S.sat&&B.vis&&['lamp','walk','hide','stairs','row'].includes(S.step)&&!S.V?'Take her hand':null,act:take},
 {p:()=>[A.x,A.y+1.35,A.z],l:()=>A.l,r:2.6,wide:1,pri:2,lab:()=>S.ask||null,act(){const a=S.ask;S.ask=null;({'Show him the two halves':halves,'Give him yours':giveIt,'Go with him':goWith})[a]();}},
 {p:()=>[TRUCK[0]-1.45,1.05,TRUCK[1]+.26],l:0,r:2.7,wide:1,pri:1,lab:()=>S.step==='out'&&S.z==='fac'&&!S.f.six?'Read the note':null,act(){paper('<p style="font-size:1.15em">That is six.</p><p>You had a seat.</p>','red');S.onRead=()=>{S.f.six=1;save();after(.4,finish);};}}];
let hot=null;const fwd=V(),to=V();
function pick(){hot=null;let best=-1;if(S.reading||P.lock||S.mode!=='play')return;cam.getWorldDirection(fwd);for(const h of HOT){const l=typeof h.l==='function'?h.l():h.l;if(l!==P.l)continue;const p=typeof h.p==='function'?h.p():h.p;to.set(...p).sub(cam.position);const d=to.length();if(d>h.r+.6)continue;const c=to.dot(fwd)/d;if(c<(h.wide?.74:lerp(.955,.80,clamp(1.3-d*.55))))continue;const L=h.lab();if(!L)continue;const s=c+(h.pri||0)*.05-d*.03;if(s>best){best=s;hot=h;hot.L=L;}}}
function moveCoat(){const q=seatPos(1,0,2);LOOSE.coat.position.set(q[0],q[1],q[2]);LOOSE.coat.rotation.y=q[3];}
// he has seen something move up there
function torchUp(){spawn(A,-2.6,-13.2,0,2.2);A.torch=0;A.aim=V(P.x,P.y+1.2,P.z);A.look=A.aim;after(.25,()=>{A.torch=1;pl('click',[-2.6,1.2,-13.2],.9);say('Somebody below has turned on a light, and pointed it up here.',5.5);});after(6.4,()=>{A.aim=null;A.look=null;step('box');S.U=null;patrol();});}
const spawn=(C,x,z,l,yaw=0)=>{Object.assign(C,{vis:true,x,z,l,yaw,sp:0,k:0,y:hgt(x,z,l),look:null,aim:null,arm:0,wp:null,rk:''});};
const girlAt=(x,z,l,yaw)=>{spawn(B,x,z,l,yaw);B.hold=0;B.sit=0;};
// ---- how the two of them get about
const lev=C=>{if(C.l===0&&Math.abs(C.x)>3.5&&C.z<12&&C.z>8)C.l=1;else if(C.l===1&&C.z>12.2)C.l=0;else if(C.l===0&&C.x<-8.4&&C.z<-25&&C.z>-28.7)C.l=2;else if(C.l===2&&C.x<-8.4&&C.z<-28.9)C.l=0;};
function go(C,dt,x,z,v){const dx=x-C.x,dz=z-C.z,d=hyp(dx,dz);if(d>.05){const w=turn(Math.atan2(-dz,dx)-C.yaw);C.yaw+=clamp(w,-3.6*dt,3.6*dt);C.sp=damp(C.sp,Math.abs(w)>1.3?0:v*(1-.4*Math.min(1,Math.abs(w))),7,dt);const q=Math.min(d,C.sp*dt);C.x+=dx/d*q;C.z+=dz/d*q;}else C.sp=damp(C.sp,0,9,dt);lev(C);C.y=damp(C.y,hgt(C.x,C.z,C.l),14,dt);const foot=C===A?.64:.44;if(C.sp>.2&&(C.st=(C.st||0)-dt*C.sp)<0){C.st=foot;C.ft^=1;if(C===A)pl('ush'+(1+C.ft),[C.x,C.y+.1,C.z],.8,{ref:2.2,r:rnd(.96,1.04)});else pl('pat'+(1+C.ft),[C.x,C.y+.1,C.z],.30,{ref:1.5,r:rnd(.95,1.06)});}return d<.12;}
// a way across floors: [x,z] on the floor you are on, or a stair to take
function route(C,dt,x,z,l,v){const k=[x,z,l].join();if(C.rk!==k||C.rl!==C.l){C.rk=k;C.rl=C.l;let tx=x,tz=z;if(l!==C.l){if(C.l===0){tx=C.x>0?4.62:-4.62;tz=11.9;}else{tx=C.x>0?4.62:-4.62;tz=12.3;}}C.wp=onF(C.l,()=>path(C.x,C.z,tx,tz,.24));if(l===C.l)C.wp.push([x,z]);}while(C.wp.length>1&&hyp(C.wp[0][0]-C.x,C.wp[0][1]-C.z)<.3)C.wp.shift();const p=C.wp[0];if(!p)return true;const r=go(C,dt,p[0],p[1],v);return r&&C.wp.length===1&&l===C.l;}
const face=(C,dt,x,z,s=2.4)=>{const w=turn(Math.atan2(-(z-C.z),x-C.x)-C.yaw);C.yaw+=clamp(w,-s*dt,s*dt);C.sp=damp(C.sp,0,8,dt);return Math.abs(w)<.12;};
// ---- the usher on his rounds: he looks for lights
const RT={box:[[-5.6,-1.5],[-5.6,2.9],[-.4,3.6],[5.6,2.9],[5.6,-1.5],[0,-1.6]],under:[[0,-1.6],[0,-9],[0,-15.8],[7.6,-15.4],[6.6,-1.7]],organ:[[0,-1.6],[0,-9],[0,-15.8],[7.6,-15.4],[6.6,-1.7]]};
function patrol(){const R=RT[S.step];if(!R)return;S.U={i:0,w:0,see:0};if(!A.vis){const far=R.reduce((b,q,i)=>hyp(q[0]-P.x,q[1]-P.z)>hyp(R[b][0]-P.x,R[b][1]-P.z)?i:b,0);spawn(A,...R[far],0,0);S.U.i=(far+1)%R.length;}A.torch=1;}
const open_=(z)=>z==='house'||z==='stage'?'h':z;
function rounds(dt){const Q=S.U;if(!Q||S.got||!A.vis)return;const R=RT[S.step];if(!R){S.U=null;A.vis=false;return;}const p=R[Q.i%R.length];
 const d=hyp(A.x-P.x,A.z-P.z),za=zone(A.x,A.z,A.l),same=P.l===A.l&&open_(za)===open_(S.z)||P.l===A.l&&[za,S.z].every(q=>['foy','house'].includes(q))&&onF(0,()=>NAV.sees(A.x,A.z,P.x,P.z));
 const lit=torch.on&&same&&d<17,near=same&&d<1.15;if(lit||near)Q.see+=dt/TUNE.see*(near?1.4:d<6?1.25:.75);else Q.see=Math.max(0,Q.see-dt*.55);
 if(Q.see>.22){A.look=gp.set(P.x,P.y+1.4,P.z);A.aim=gp;if(!S.f.warn){S.f.warn=1;say(torch.on?'He has seen your light.':'He is very close.',3.5);}face(A,dt,P.x,P.z);if(Q.see>.6&&d>1.3)go(A,dt,P.x,P.z,1.3);if(Q.see>=1)caught();}
 else{A.aim=null;A.look=null;if(!S.f.saw&&same&&d<9){to.set(A.x,1.5+A.y,A.z).sub(cam.position);if(to.normalize().dot(fwd)>.85){S.f.saw=1;say('White gloves. He is looking at laps, not faces.',5);}}
  if(Q.w>0){Q.w-=dt;A.sp=damp(A.sp,0,8,dt);A.sweep=2.6;}else{A.sweep=1;if(route(A,dt,p[0],p[1],0,TUNE.usher)){Q.i++;Q.w=rnd(1,2.4);}}}}
// ---- her hand
const SP={v1:[-3.3,-1.05],v2:[5.05,12.9],hid:[9.0,3.0]};
function take(){torch.on=false;S.hold=1;B.hold=1;B.look=null;snd.stop('hum',.8);snd.play('cloth',{v:.35,r:1.3});W.to.lead=1;
 if(S.step==='lamp'){say('Her hand is cold, and very sure. Your light goes out. He looks for lights.',6);snd.get('tune')?.stop(3);S.hw=1;after(6.4,()=>{flick(['stage'],1.5,0);pl('hush',[0,2,-15],.9);W.to.stage=0;after(1.1,()=>{CR.on=1;W.to.stage=1;W.to.under=1;W.to.lob=.26;W.to.foy=.10;W.to.ais=.25;W.to.house=.30;});after(1.7,()=>{say('Every seat is taken.',3.6);snd.play('crowd',{loop:true,id:'crowd',v:.35,fade:3});});after(5.6,()=>{CR.turnTo=2.4;pl('turnr',[0,1,-12],.9);});after(7.2,()=>say('They have all turned to look at her.',4.6));after(10.4,()=>{S.hw=0;W.to.under=.20;W.to.ais=0;W.to.house=.014;step('walk');});after(13.5,()=>say('They come on where she is about to step.',4.6));});}
 else if(S.step==='hide'){step('stairs');say('She was not lost. She thought that you were.',5);}}
function letGo(q){if(!S.hold)return;S.hold=0;B.hold=0;W.to.lead=.55;if(!q)say('Take her hand.',2.5);hum();}
const hum=()=>snd.play('hum',{loop:true,id:'hum',v:.75,at:[B.x,B.y+1.2,B.z],ref:2.4,roll:.8,fade:.8});
const legTo=()=>{switch(S.step){case'walk':return[...SP.v1,0];case'stairs':return S.f.v2?[-4.4,1.6,1]:[...SP.v2,0];case'row':{const q=W.loc3(.02,0,-.56);return[q[0],q[2],1];}}return null;};
function lead(dt){if(!B.vis||S.sat)return;const d=hyp(B.x-P.x,B.z-P.z);W.lead.set(B.x,B.y,B.z);
 if(!S.hold){B.look=d<6&&P.l===B.l?gp.set(P.x,P.y+1.5,P.z):null;if(S.step!=='lamp'||d<3.5)face(B,dt,P.x,P.z,1.6);B.y=damp(B.y,hgt(B.x,B.z,B.l),14,dt);snd.get('hum')?.at([B.x,B.y+1.2,B.z]);return;}
 const T=legTo();if(S.V||S.hw||!T){B.sp=damp(B.sp,0,9,dt);if(S.V?.on)B.look=gp.set(A.x,A.y+1.5,A.z);else if(S.hw&&CR.turnTo)B.look=gp.set(0,2.6,-9);else B.look=gp.set(P.x,P.y+1.5,P.z);if(S.hw&&!CR.turnTo)face(B,dt,0,-9,1.2);}
 else{const v=clamp((1.12-d)*4.2,0,1.62);B.look=v<.1?gp.set(P.x,P.y+1.5,P.z):null;if(route(B,dt,T[0],T[1],T[2],v))arrive();
  // what the lamps light is the step after this one
  const c=Math.cos(B.yaw),s=Math.sin(B.yaw);W.lead.x+=c*.9;W.lead.z-=s*.9;}
 if(d>2.7&&!S.V)letGo();}
function arrive(){if(S.step==='walk'&&!S.V)S.V={n:1,t:0,ph:'in',on:0,see:0};else if(S.step==='stairs'){if(!S.f.v2){if(!S.V)S.V={n:2,t:0,ph:'in',on:0,see:0};}else{step('row');}}else if(S.step==='row'&&!S.sat){S.sat=.001;S.hold=0;B.hold=0;}}
// ---- he comes past
function visit(dt){const v=S.V;if(!v||S.got)return;v.t+=dt;const d=hyp(A.x-P.x,A.z-P.z),one=v.n===1;W.to.lead=.16;
 if(v.ph==='in'){v.ph='come';v.on=1;v.t=0;if(one)spawn(A,5.6,2.6,0,Math.PI/2);else spawn(A,4.3,7.6,1,-Math.PI/2);A.torch=1;S.near=0;if(!one)say('',1);return;}
 if(['come','stop','go'].includes(v.ph)&&P.sp>.42&&d<5.5){v.see+=dt/TUNE.rustle*clamp(1.7-d*.22,.5,1.5);if(v.see>.3&&!S.f.rus){S.f.rus=1;say('He is listening. Stand still.',3);}}else v.see=Math.max(0,v.see-dt*.35);
 if(v.see>.3){A.look=gp.set(P.x,P.y+1.4,P.z);}else A.look=null;if(v.see>=1){caught();return;}
 // he keeps to the side you are not on
 const lx=one?0:(P.x>4.55?4.02:5.12),sx=one?clamp(P.x,-4.2,-1.5)+.1:lx,sz=one?-2.05+(P.z<-1.6?1.1:0):P.z-.15;
 if(v.ph==='come'){const s=TUNE.usher*(one?1:.85);const go1=one?(A.z>.4?[5.6,-1.0]:[sx,sz]):[lx,Math.min(sz,A.l===1?20:20)];if(A.l===1&&A.z<9)go(A,dt,lx,9.4,s);else if(one?(A.z>.35?(go(A,dt,5.6,-.6,s),0):go(A,dt,...go1,s)):go(A,dt,...go1,s)||A.z>sz){v.ph='stop';v.t=0;}
  A.aim=one?TX_(A):null;return;}
 if(v.ph==='stop'){A.sp=damp(A.sp,0,8,dt);A.aim=V(A.x+(one?-1.6:0),A.y,A.z+(one?-1.2:2));if(!v.s&&v.t>.9){v.s=1;if(one)say('He has stopped beside you. He is listening for a rustle.',4.6);snd.beat(.5);}if((v.b=(v.b||0)-dt)<0){v.b=.9;snd.beat(.45);}if(v.t>(one?5:3.4)){v.ph='go';v.t=0;A.aim=null;}return;}
 if(v.ph==='go'){const q=one?[-7.6,-2.0]:[lx,16.4];const e=go(A,dt,...q,TUNE.usher);A.aim=one?TX_(A):null;if(d>3.4)v.on=0;if(e||d>6.5){v.ph='out';v.t=0;}return;}
 if(v.ph==='out'){if(!v.o){v.o=1;A.torch=0;pl('click',[A.x,1.2,A.z],.7);}if(v.t>.5){A.vis=false;}if(v.t>1.4){if(one){if(!v.g){v.g=1;flick(['stage'],.8,0);pl('patr',[P.x,.1,P.z],.8);S.hold=0;B.hold=0;after(.3,()=>{B.vis=false;W.to.lead=0;});after(.9,()=>say('She has let go. It is very dark in here.',5));after(2.4,()=>{S.V=null;step('hide');hideHer();});}}else{S.V=null;S.f.v2=1;W.to.lead=1;save();}}}}
const TX_=C=>V(C.x+Math.cos(C.yaw)*2.2,.3,-4.4+Math.sin(S.t*1.3)*1.2);
function hideHer(){girlAt(...SP.hid,0,Math.PI*.9);W.lead.set(B.x,0,B.z);W.to.lead=.6;hum();}
// ---- row A
function seatBeat(dt){if(S.step==='row'&&B.l===1&&B.x<-3.1&&B.z<-5&&!S.f.up){S.f.up=1;CR.up=new Set();const L=[4,5,6,7,8,9,10].map(n=>CR.s.indexOf(seatPos(1,0,n))).filter(i=>i>=0).reverse();L.forEach((i,k)=>after(.18+k*.22,()=>CR.up.add(i)));pl('rise',[-6,2.9,-8],.9);after(1.2,()=>say('They all stand up to let her by. Somebody whispers "excuse me."',5.5));after(2.2,()=>pl('whisp',[-6.5,3.9,-8.2],.7));}
 if(!S.sat)return;const q=W.loc3(0,0,-.44),h=W.loc3(...W.sitAt),y=W.S3[3]+Math.PI/2;S.sat+=dt;const k=ss(.7,1.7,S.sat);B.yaw+=clamp(turn(y-B.yaw),-3*dt,3*dt);B.sp=0;B.x=lerp(q[0],h[0],k);B.z=lerp(q[2],h[2],k);B.y=lerp(B.y,W.S3[1],.2);B.sit=k;B.look=S.step==='show'?gp.set(0,3.2,-21):S.step==='ticket'&&A.vis?gp.set(A.x,A.y+1.5,A.z):gp.set(P.x,P.y+1.5,P.z);W.lead.set(B.x,B.y,B.z);W.to.lead=S.step==='show'?.12:.7;
 if(S.step==='row'&&S.sat>2.1&&!S.f.ft){S.f.ft=1;say("Her feet don't reach the floor.",4.6);}if(S.step==='row'&&S.sat>6&&hyp(P.x-B.x,P.z-B.z)<2.6){step('ticket');S.tk={t:0,ph:'come'};}}
function ticket(dt){const T=S.tk;if(!T||S.got)return;T.t+=dt;const d=hyp(A.x-P.x,A.z-P.z);A.look=T.lk==='g'?gp.set(B.x,B.y+1.1,B.z):T.lk==='t'?gp.copy(LOOSE.whole.position):gp.set(P.x,P.y+1.5,P.z);
 if(T.ph==='come'){if(!A.vis){spawn(A,-3.9,-1.9,1,-1.4);A.torch=1;A.bl=4;pl('click',[-3.9,5.4,-1.9],.6);}W.to.lead=.7;const q=W.loc3(1.5,0,-.60);if(d>1.25&&!route(A,dt,q[0],q[2],1,1.0)){A.aim=d<4?V(P.x,P.y+.3,P.z):null;return;}A.sp=damp(A.sp,0,9,dt);face(A,dt,P.x,P.z);if(T.w=(T.w||0)+dt,T.w>1){T.ph='ask';T.t=0;A.aim=V(P.x,P.y+.2,P.z);ush('May I see your ticket, please?',5);after(1.4,()=>S.ask='Show him the two halves');}return;}
 A.sp=damp(A.sp,0,9,dt);if(T.lk==='g')face(A,dt,B.x,B.z,1.2);else if(T.lk!=='t'||1)face(A,dt,P.x,P.z,1.2);A.arm=damp(A.arm,T.arm?1:0,4,dt);A.bow=damp(A.bow||0,T.bow?1:0,4,dt);
 LOOSE.whole.visible=T.arm===1;if(T.arm===1){const c=Math.cos(A.yaw),s=Math.sin(A.yaw);LOOSE.whole.position.set(A.x+c*.36-s*.13,A.y+1.26,A.z-s*.36-c*.13);LOOSE.whole.rotation.set(-1.0,A.yaw-Math.PI/2+Math.PI+(T.flip||0),0,'YXZ');}}
function halves(){show('whole');snd.play('tear',{v:.2,r:1.6});S.onRead=()=>{const T=S.tk;T.arm=1;T.lk='t';A.aim=null;say('The tear fits.',3.4);after(3.8,()=>say('He turns it over. He would very much like to find something wrong.',5.5));after(4.6,()=>{T.fl=1;snd.play('paper',{v:.4});});after(9.8,()=>say('It is his own mark. He tore it himself.',5));after(15,()=>{T.lk='p';ush('This seat is sold.',4);});after(17,()=>S.ask='Give him yours');};}
function giveIt(){const T=S.tk;snd.play('paper',{v:.6});after(.7,()=>pl('tear',[A.x,A.y+1.3,A.z],1));after(1.9,()=>ush('Then there is only the one. This way, miss.',5.4));after(2.2,()=>{T.lk='g';T.bow=1;});after(4.4,()=>{T.bow=0;T.arm=0;A.torch=0;pl('click',[A.x,A.y+1.2,A.z],.7);});after(6.2,()=>{T.lk='p';step('show');begin();});}
// ---- the curtain goes up
function begin(quick){CR.turnTo=0;CR.up?.clear();pl('rise',[-6,2.9,-8],.6,{r:.9});W.to.stage=0;W.openTo=1;S.sh=quick?2.5:0;}
function showBeat(dt){if(S.step!=='show')return;const a=S.sh;S.sh+=dt;const at=t=>a<t&&S.sh>=t;if(at(1.2)){snd.play('tune',{loop:true,id:'tune',v:.0,at:[-3,.6,-18.75],ref:7,roll:.5});snd.get('tune')?.vol(1,2);W.orgTo=1;}if(at(3.0)){W.to.house=.34;}if(at(5.0)){W.to.house=.20;W.to.under=.5;W.upTo=1;W.to.rev=1;pl('curt',[0,3,-20.5],1,{ref:6});}if(at(7.0))say("It goes up for her. You can't see what is behind it from here. She can.",6.5);if(at(12.5))pl('clap',[0,2,-10],.9,{ref:7});if(at(24)||a<26&&S.sh>24&&!S.ask&&!S.f.no){S.f.no=1;ush("I'm afraid you haven't a ticket.",5.5);after(1,()=>S.ask='Go with him');}
 if(S.f.no&&!S.ask&&S.sh>27&&!S.gone)S.ask='Go with him';}
function goWith(){S.gone=1;P.lock=1;S.fadeTo=1;after(2.6,()=>{const f=S.f;setup('out',f);save();S.fadeTo=0;FX.fade=1;ambience();});}
function outBeat(dt){if(S.step!=='out')return;const o=S.o||(S.o={});if(!o.a){o.a=1;after(1.6,()=>{say('He holds it open. It is raining.',5.5);});}if(A.vis){A.look=gp.set(P.x,1.5,P.z);A.sp=0;if(P.z<20.3)face(A,dt,P.x,P.z,1.2);}
 if(P.z>21.4&&!o.b&&S.z==='fac'){o.b=1;setDoor('dr',0,.4);after(1.6,()=>{pl('thud6',[1.2,1.2,20.2],.8);A.vis=false;});W.to.dead=1;flick(['dead'],2.2,.1);after(2.4,()=>{snd.play('clapo',{loop:true,id:'clapo',v:.8,at:[0,3,18],ref:5,roll:.6,fade:1.5});say('You can hear them clapping from the street.',6);});}}
function finish(){S.mode='end';P.lock=1;S.fadeTo=1;const t=S.time,c=S.caught;store.set('save',null);S.endT=2.6;S.endA=[t,c];}
// ---- the state of things at any point in the night
function setup(n,f){const i=STEPS.indexOf(n);S.step=n;S.f=f;S.q=[];S.reading=null;S.onRead=null;S.got=null;S.V=null;S.U=null;S.tk=null;S.o=null;S.ask=null;S.gone=0;S.sat=0;S.hold=0;S.hw=0;S.near=0;$('paper').hidden=true;P.lock=0;P.vx=P.vz=P.sp=0;A.vis=B.vis=false;A.bow=0;A.arm=0;A.bl=9;A.torch=1;B.sit=0;B.hold=B.h1=0;
 for(const k in SPOT)put(k,...SPOT[k]);LOOSE.whole.visible=false;if(i>=1)LOOSE.tick.visible=false;if(i<3&&i<2){delete f.sold;delete f.coat;}if(i>2)f.sold=f.coat=1;if(f.sold)LOOSE.sold.visible=false;if(f.coat)moveCoat();if(i>3){f.his=1;LOOSE.halfR.visible=false;}else delete f.his;if(i>4){f.tag=f.half=1;LOOSE.halfL.visible=false;}else delete f.half;LOOSE.six.visible=i>=13;if(i<10)delete f.up,delete f.ft;if(i<9||i===9)delete f.v2;delete f.no;
 const full=i>=7&&i<13;Object.assign(W.to,{stage:i===12?0:1,house:i===12?.2:i<7?.035:i<12?.014:0,under:full?.20:1,rev:0,ais:i<7?.30:0,lead:0,lob:full?.26:.8,bulb:1,marq:1,foy:i<3||i===13?1:full?.10:.5,post:1,tick:1,sky:1,dead:0,organ:1});for(const k in W.to)W.l[k]=W.to[k];W.fl={};
 W.open=W.openTo=i===12?1:.36;W.up=W.upTo=0;W.org=W.orgTo=i>=6?1:0;W.lid=W.lidTo=i>3?1:0;W.lev=W.levTo=i>=6?1:0;W.sw=0;for(const k in W.doors)W.doors[k].v=W.doors[k].to=i>=1&&i<13?1:0;if(i===13)W.doors.dr.v=W.doors.dr.to=1;
 CR.on=full?1:0;CR.turn=CR.turnTo=full&&i<12?2.4:0;CR.up=new Set();
 let at=[[0,27.2,0,0],[.9,22.4,0,0],[-3.9,-4.6,1,0],[-3.9,-3.6,1,Math.PI],[1.4,2.4,0,0],[-3.2,-25.2,2,-2.6],[0,-22.4,2,Math.PI/2],[.7,-21.9,0,Math.PI*.95],[0,1.6,0,Math.PI],[8.0,3.2,0,-Math.PI/2],[-4.4,1.8,1,0],0,0,[.9,16.9,0,Math.PI]][i];
 if(n==='seat')at=[-3.9,-1.2,1,0];if(n==='ticket'||n==='show'){const q=W.loc3(.62,0,-.62);at=[q[0],q[2],1,W.S3[3]+(n==='show'?0:-1.4)];}
 P.x=at[0];P.z=at[1];P.l=at[2];P.yaw=at[3];P.pitch=0;floor(P.l);push(P,.2);P.y=hgt(P.x,P.z,P.l);torch.on=false;torch.k=0;S.dangL=S.dangR=0;edges();Object.assign(FX,{ca:0,red:0,shake:0,flash:0,sat:1,vig:1,dof:0});S.env={};S.z='';S.room=null;
 if(n==='box'||n==='under'||n==='organ')after(3.5,patrol);if(n==='lamp')girlAt(.95,-22.75,0,-.4);
 if(n==='walk'){girlAt(1.5,-21.3,0,2.4);W.to.lead=.6;}if(n==='hide')hideHer();if(n==='stairs'){girlAt(...SP.hid,0,2.8);W.to.lead=.6;hum();}if(n==='row'){girlAt(-4.4,.9,1,1.5);W.to.lead=.6;hum();}
 if(i===11||i===12){girlAt(0,0,1,0);S.sat=5;f.up=1;f.ft=1;for(const n of[4,5,6,7,8,9,10])CR.up.add(CR.s.indexOf(seatPos(1,0,n)));if(i===11)S.tk={t:0,ph:'come'};else{const q=W.loc3(1.9,0,-.62);spawn(A,q[0],q[2],1,W.S3[3]+Math.PI/2);A.torch=0;S.tk={t:0,ph:'end',lk:'p'};begin(1);}}
 if(i===13){spawn(A,W.holdAt[0],W.holdAt[1],0,-2.2);A.torch=0;}
 if(full&&i<12)snd.play('crowd',{loop:true,id:'crowd',v:.35,fade:2});}
const surf=(x,z,l)=>{const q=zone(x,z,l);return q==='fac'||q==='lob'&&z>8.6&&Math.abs(x)<3.5?'stone':q==='stage'||q==='und'||z>-29.5&&z<-18.3&&l===0?'wood':'carp';};
function ambience(){snd.play('rain6',{loop:true,id:'rain6',v:0,fade:2});snd.play('drone',{loop:true,id:'drone',v:.22,fade:4});snd.play('air6',{loop:true,id:'air6',v:0});snd.play('dread',{loop:true,id:'dread',v:0});}
export function start(cont){S.mode='play';const s=cont&&saved();empty.clear();for(const n of[2,3])empty.add(CR.s.indexOf(seatPos(1,0,n)));if(s&&STEPS.includes(s.step)){S.time=s.time||0;S.caught=s.caught||0;setup(s.step,{...s.f});}else{S.time=0;S.caught=0;store.set('save',null);setup('note',{});after(.6,()=>pl('door',[7,.6,27],.6));after(3.4,()=>say('Every shop on the corner is dark. The sign is trying to come on.',5.5));}ambience();FX.fade=1;S.fadeTo=0;}
// ---- found: he is very polite about it
function caught(){if(S.got||S.mode!=='play')return;S.got={t:0,n:S.step,f:JSON.parse(JSON.stringify(S.f))};S.caught++;P.lock=2;S.q=[];S.ask=null;torch.on=false;snd.play('sting6',{v:.6});B.hold=0;S.hold=0;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const cx=P.x,cz=P.z,d=hyp(A.x-cx,A.z-cz);if(d>1.05&&g.t<2.2)go(A,dt,cx,cz,1.6);else face(A,dt,cx,cz);A.look=gp.copy(cam.position);A.aim=g.t<1?V(cx,P.y+1,cz):V(cx,P.y,cz);const a=Math.atan2(-(A.x-cx),-(A.z-cz));P.yaw+=turn(a-P.yaw)*Math.min(1,dt*5);P.pitch=damp(P.pitch,.05,5,dt);
 if(g.t>.9&&!g.s){g.s=1;ush('May I see your ticket, please?',3);}if(g.t>2.8)FX.fade=ss(2.8,3.6,g.t);if(g.t>4.4){setup(g.n,g.f);snd.stopAll(.2);ambience();FX.fade=1;S.fadeTo=0;save();after(.7,()=>say(S.caught>1?"Let him pass in the dark. Don't let go of her hand.":'He showed you to the door. He was very polite.',5));}}
const edges=()=>{$('eL').style.opacity=S.dangL||0;$('eR').style.opacity=S.dangR||0;};
function sides(dt){let l=0,r=0;const se=S.got?0:Math.max(S.U?.see||0,S.V?.see||0);if(A.vis&&se>.08){const a=turn(Math.atan2(-(A.x-P.x),-(A.z-P.z))-P.yaw),k=.2+.75*se;if(a>.25||Math.abs(a)>2.6)l=k;if(a<-.25||Math.abs(a)>2.6)r=k;if(!l&&!r)l=r=k*.7;}S.dangL=damp(S.dangL||0,l,6,dt);S.dangR=damp(S.dangR||0,r,6,dt);edges();}
// ---- each moment
export function tick(dt){if(S.mode==='off')return;S.t+=dt;if(S.reading){if(IN.use)closePaper();IN.use=IN.light=0;P.vx=P.vz=P.sp=0;P.turn=0;if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');cam0(dt);common(dt);return;}
 S.time+=dt;for(let i=S.q.length-1;i>=0;i--)if(S.q[i]&&S.time>=S.q[i][0]){const f=S.q[i][1];S.q.splice(i,1);f();}if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');
 if(S.mode==='end'){S.endT-=dt;if(S.endT<=0){S.mode='off';snd.stopAll(1.5);on.end(...S.endA);return;}}
 walk(dt);pick();$('dot').classList.toggle('on',!!hot);$('prompt').classList.toggle('on',!!hot);if(hot&&$('prompt').textContent!==hot.L)$('prompt').textContent=hot.L;const ut=hot?hot.L:'';if($('useT').textContent!==ut)$('useT').textContent=ut;$('bUse').classList.toggle('on',!!hot);const o=goal();if($('obj').textContent!==o)$('obj').textContent=o;
 if(IN.use){IN.use=0;hot?.act();}if(IN.light){IN.light=0;if(!P.lock){if(S.hold||S.V){if(!torch.on)say('No light while you have her hand.',2.6);}else if(ix()<11){torch.on=!torch.on;snd.play('click',{v:.5});}}}$('bLight').classList.toggle('lit',torch.on);
 beats(dt);if(!S.got){rounds(dt);lead(dt);visit(dt);seatBeat(dt);ticket(dt);showBeat(dt);outBeat(dt);}gotTick(dt);sides(dt);cam0(dt);common(dt);}
function beats(dt){const f=S.f,z=S.z;cam.getWorldDirection(fwd);
 if(S.step==='lobby'){if(z==='lob'&&P.z<18.6&&!f.ch){f.ch=1;save();W.sw=.10;say('The chandelier is lit. It moves a little, as if someone had just run upstairs.',6);pl('patr',[4,4.6,9],.8);pl('chime',[0,6,15],.6);}if(z==='mez')step('seat');}
 if(S.step==='lobby'&&z==='lob'&&f.ch&&!f.dc&&P.z<14){f.dc=1;setDoor('dl',0,.4);setDoor('dr',0,.4);}
 if(S.step==='under'&&z==='und'&&!f.lp&&P.z>-29&&P.x>-7.5){f.lp=1;save();say('Umbrellas, one glove, a trumpet. And these.',5.5);if(S.U)S.U=null,A.vis=false;}
 if(S.step==='organ'&&S.U){S.U=null;A.vis=false;}
 if(S.step==='lamp'&&z==='stage'&&!f.sl){f.sl=1;say('She has been waiting for the music to finish. She has very good manners.',6);}
 if(S.step==='hide'&&!f.left&&z==='foy'){const a=turn(Math.atan2(-(B.x-P.x),-(B.z-P.z))-P.yaw);if(a>.45&&a<2.5){f.left=1;say('There. To the left.',4);}}
 if(S.step==='row'&&!S.hold&&!S.sat&&f.v2===undefined)f.v2=1;
 CR.turn=damp(CR.turn,CR.turnTo||0,.8,dt);const g=B.vis?B:P;CR.look.set(g.x,g.y+1.2,g.z);}
function walk(dt){let[mx,mz,run]=axes();if(P.lock)mx=mz=0;P.run=run&&!P.lock&&!S.hold;const l=hyp(mx,mz),sp=(P.run?TUNE.run:S.hold?TUNE.hand:TUNE.walk)*(K.KeyC||K.ControlLeft?.45:1),s=Math.sin(P.yaw),c=Math.cos(P.yaw),k=l<.55?.75:1;P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,9,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,9,dt);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;floor(P.l);push(P,.20);
 const rep=(C,r)=>{if(!C.vis||C.l!==P.l)return;const dx=P.x-C.x,dz=P.z-C.z,d=hyp(dx,dz);if(d<r&&d>1e-3){P.x=C.x+dx/d*r;P.z=C.z+dz/d*r;push(P,.20);}};rep(A,S.got?.9:S.V?.45:.6);if(!S.sat)rep(B,.44);
 // she is small and quick, and you follow: a light pull toward her when you walk her way
 if(S.hold&&!S.V&&l>.3){const dx=B.x-P.x,dz=B.z-P.z,d=hyp(dx,dz)||1,vx=P.vx,vz=P.vz,v=hyp(vx,vz)||1,q=(dx*vx+dz*vz)/d/v;if(q>.35){const n=[dx/d-vx/v*q,dz/d-vz/v*q];P.x+=n[0]*dt*.9;P.z+=n[1]*dt*.9;push(P,.20);}}
 if(!isFinite(P.x+P.z)){P.x=ox;P.z=oz;P.vx=P.vz=0;}const l0=P.l;lev(P);if(P.l!==l0)floor(P.l);
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.y=damp(P.y??0,hgt(P.x,P.z,P.l),11,dt);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(P.run?.98:.70)&&P.sp>.3){P.step=0;const m=surf(P.x,P.z,P.l);snd.play('st_'+m+(1+Math.floor(rnd(3))),{v:(P.run?.6:.36)*(m==='carp'?.8:.8),r:rnd(.9,1.1)});}P.turn=0;}
const a0=V();
function cam0(dt){const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),t=S.t,w=()=>k?rnd(-k,k)*.02:0;a0.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.013*b,(P.y||0)+TUNE.eye+Math.abs(Math.cos(P.bob*.5))*.022*b-.011*b+Math.sin(t*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.013*b);
 cam.position.copy(a0);cam.rotation.set(P.pitch+Math.sin(t*.9)*.0025+w(),P.yaw+Math.sin(t*.6)*.003+w(),Math.sin(P.bob*.5)*.003*b+w(),'YXZ');cam.updateMatrixWorld();FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(!S.got){if(S.fadeTo!==undefined)FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?1.6:1.1,dt);if(FX.fade<.004)FX.fade=0;if(FX.fade>.996)FX.fade=1;}}
let zn='';const hv=V();
function common(dt){U.heldF.value.w=0;const z=zone(P.x,P.z,P.l);gate('front',[.05,20.05,1.70,20.3],W.doors.dr.v<.5&&W.doors.dl.v<.5);
 wtick(dt,S.t,z);ptick(dt,S.t);
 torch.k=damp(torch.k,torch.on&&!S.got?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torchPose(cam.position,cam.quaternion,dt);
 if(z!==zn||S.room===null||!S.z){zn=z;S.z=z;S.room=useRoom(z);handRoom(S.room);S.envT=0;S.env={};}S.z=z;handTick(dt,!S.got&&(torch.on||torch.k>.2),P.bob*.5,Math.min(1,P.sp/1.7));
 // the hand that has hers: a little ahead and low, on the side she is on
 {const c=Math.cos(P.yaw),s=Math.sin(P.yaw),q=S.hk=damp(S.hk??0,S.hold?1:0,5,dt),x=-.15,f=.52;hv.set(cam.position.x+x*c-f*s,cam.position.y-.33-.3*(1-q)+Math.abs(Math.sin(P.bob*.5))*.010,cam.position.z-x*s-f*c);B.hand.copy(hv);B.side='r';if(B.tip&&S.hold&&q>.3){const d=B.tip.distanceTo(hv);if(d<.5)hv.lerp(B.tip,ss(.3,.9,q)*(d<.16?1:.16/d));}holdHand(q,hv,P.yaw);}
 snd.ears(cam);
 const L=W.l,lz={fac:.55,lob:L.lob*.9,foy:L.foy*.5,mfo:L.foy*.5,house:.10+L.house*1.2+L.rev*.5+L.ais*.3,mez:.08+L.house*1.2+L.rev*.45+L.ais*.3,stage:.15+L.stage*.5,und:.6}[z]??.4,q=lz+torch.k*.25+(W.l.lead)*.10;S.exp=damp(S.exp,clamp(1.8/(.50+q*.95),.9,3.1),1.4,dt);FX.expo=S.exp;U.envK.value=1;U.amb.value=z==='fac'?.004:inside(z)?.0055:.006;S.envT=(S.envT||0)-dt;
 const v=(k,a)=>snd.get(k)?.vol(a,.6);v('rain6',z==='fac'?.9:z==='lob'?.20:z==='foy'||z==='mfo'?.04:.02);v('air6',z==='fac'?0:inside(z)?.40:.22);v('crowd',inside(z)?.38:z==='foy'||z==='mfo'?.16:.05);const near=S.U?Math.max(0,1-hyp(A.x-P.x,A.z-P.z)/9)*(A.l===P.l?1:.2):S.V?.on?.8:0;S.near=damp(S.near,near,2,dt);v('dread',.5*S.near);}
export function render(){const r=S.room||'out',L=W.l,sig=[zn,...['stage','house','lob','foy','rev'].map(k=>Math.round(L[k]*3))].join();if(S.env[r]!==sig&&(S.envT||0)<=0){captureEnv(r);S.env[r]=sig;S.envT=.9;}draw(S.t);}
export const dbg={HOT,setup,caught,step,after,take,girlAt,spawn,route,go,lev,SP,A,B,CR,W,paper,show,begin,halves,giveIt,goWith,get hot(){return hot;}};
