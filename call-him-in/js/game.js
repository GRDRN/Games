// Call Him In: two nights in Papaw's cabin with something that is being a dog as hard as it can.
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from './util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,captureEnv,scene,LOOSE,main as mainRT} from './gfx.js';
import * as WO from './woods.js';import {W,setDoor,FLK,place,tick as wtick,jump} from './world.js';
import {Dog,wrapA} from './dog.js';import {hand,handRoom,handTick} from './extras.js';
import {gate,path,sees,push,roomOf,free} from './nav.js';import {snd} from './sound.js';import {IN,K,P,G,axes} from './ctl.js';import {nextHint} from './nexthint.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI;export const on={end(){}};
export const TUNE={walk:1.7,run:2.85,eye:1.56,stare:14,grace:1.0,rise:.42,fall:.20,sweet:.24,stay:.38,hunt:1.02,hold:3.6,holdDog:7,stayCd:7.5,goodCd:4,unseen:1.25,catch:.66,back:11,dawn:170};
export const S={mode:'title',t:0,time:0,step:'',f:{},q:[],sus:0,exp:1.4,env:{},reading:null};
export let T=null,B=null;// the Stray, and Banjo
const after=(t,f)=>S.q.push([S.time+t,f]);export const say=(s,t=4.5)=>{const e=$('say');e.textContent=s;e.classList.toggle('on',!!s);S.sayT=t;};
const goal=s=>{S.goal=s;$('goal').textContent=s||'';$('goal').classList.toggle('on',!!s);};
// ---- papers
const TAP=()=>G.touch?'Tap':'Click';
const PAGES=[`<h3>For Bug</h3><p>If you're reading this I'm down in town letting them look at my heart, and you're minding the place. Banjo's out running. He'll come if you whistle.</p><p>Feed him at dark. Keep the fire. Bar the front door. He sleeps by the hearth and not on the bed, no matter what he tells you.</p>`,
`<img src="a/stray.webp" alt="An old print of a hound at a lit cottage door at night"><p>Now the other thing. My mamaw called it the Stray. It comes round a lit door in the cold end of the year, wearing whatever you've been missing. To her it was her sister. To me it was a dog.</p>`,
`<p><b>It's only a put-on.</b> Long as it thinks you believe it, it'll keep on being a dog. If you see it slip, don't stare. Look off, and talk sweet to it.</p><p><b>While it plays dog it has to mind like one.</b> Tell it STAY and mean it. It'll hold still a while.</p>`,
`<p><b>It gets things backward</b>, like a looking glass does.</p><p><b>A dog's eyes shine green in a flashlight.</b> It don't know to do that.</p><p>How to put it out is on the last leaf.</p><p class="r">Papaw</p>`];
const LEAF=`<h3>The last leaf</h3><p>It come in because you called it. So you have to send it the same way.</p><p>Open the front door. Tell it GO ON, like you'd tell a dog. It has to mind. Shut the door behind it and bar it quick, before it quits being one.</p><p>And Bug. Before you do, think where the real one is.</p>`;
// ---- ten seconds on the same job: point at the next thing to go to
const hint=nextHint({root:$('hud'),z:0});
function nextAt(){const s=S.step,shutF=W.doors.front.to<.5,bed=[-1.9,.62,1.45],hd=()=>{const h=T.head(tmp);return[h.x,h.y,h.z];};
 switch(s){case'whistle':return S.wait?null:[1.45,1.6,11];case'comein':case'bar':case'open2':case'shut':return DF;case'feed':return S.f.scoop?[3.35,.1,.80]:[2.32,.62,4.28];case'log':case'log2':return S.f.wood?[5.05,.45,2.35]:[5.22,.42,3.98];case'read':return[1.96,.78,2.11];case'bed1':return bed;
  case'up1':return W.doors.bed.to<.5?DD:hd();case'slip1':{const x=P.x-T.x,z=P.z-T.z,l=hyp(x,z)||1;return[P.x+x/l*4,1.4,P.z+z/l*4];}case'sweet':return G.touch?$('bGood'):hd();case'stay':return G.touch?$('bStay'):hd();
  case'fetch':return shutF?DF:[4.85,.35,4.95];case'home':return P.z>4.5?[1.45,1.2,3.7]:DF;case'latch':return roomOf(P.x,P.z)==='bed'?DD:[-1.1,1.1,2.8];case'bed2':return W.doors.bed.to>.5?DD:bed;
  case'tracks':return shutF?DF:P.z<5.2?[1.45,1.2,5.7]:[3.4,WO.gy(3.4,9.9),9.9];case'photo':return[5.08,1.66,2.30];case'compare':case'send':return T.vis?hd():null;case'leaf':return[-.09,1.33,1.02];
  case'choose':return S.cry===undefined||S.peek||S.peeked>1?null:S.pkw==='back'||!S.peeked&&P.x>2?[3.4,1.35,4.6]:[.78,1.45,.02];}return null;}
let pg=0;function sheet(h,nav){const L=$('sheet');L.innerHTML=h+`<small>${nav||TAP()+' to put it away'}</small>`;L.scrollTop=0;$('paper').hidden=false;snd.play('paper',{v:.6});}
export function openBook(p=0){S.reading='book';pg=p;const l=S.f.leaf?[...PAGES,LEAF]:PAGES;sheet(l[p],p<l.length-1?TAP()+' to turn the page':TAP()+' to put it away');}
function openOne(h,cb){S.reading='one';S.readCb=cb;sheet(h);}
export function closePaper(){const c=S.readCb;S.readCb=null;S.reading=null;$('paper').hidden=true;c?.();}
export function turn(){if(S.reading==='book'){const n=S.f.leaf?5:4;if(pg<n-1)return openBook(pg+1);const first=!S.f.book;closePaper();if(first)bookDone();return;}closePaper();}
$('paper').addEventListener('pointerdown',e=>{e.preventDefault();IN.use=0;if(S.reading)turn();});
// ---- the dogs' feet
const fwd=V(),to=V(),tmp=V();
function go(d,pts,sp,cb){d.way=pts.map(p=>p.slice());d.wsp=sp;d.cb=cb;if(!d.upright&&d.pose!=='stand')d.to('stand',.55);}
const walkTo=(d,x,z,sp,cb)=>go(d,path(d.x,d.z,x,z,.17,true),sp,cb);
const turnTo=(d,x,z,dt,r=3)=>{const a=wrapA(Math.atan2(x-d.x,z-d.z)-d.yaw);d.yaw+=clamp(a,-r*dt,r*dt);return Math.abs(a);};
const lookAtMe=(d,k=1)=>{const h=d.head(tmp);const a=wrapA(Math.atan2(P.x-h.x,P.z-h.z)-d.yaw);const lim=d.stray&&S.f.odd?2.5:1.25;d.look.y=clamp(a,-lim,lim)*k*(d.stray?-1:1)*(d.stray?-1:1);d.look.p=clamp(Math.atan2(cam.position.y-h.y,Math.max(.5,hyp(P.x-h.x,P.z-h.z))),-.5,.75)*k;};
function floorY(d){if(d.z<=-.1&&d.z>-1.05&&d.x<1.6&&d.x>0)return -.12;if(d.z<6.75&&d.z>-.1)return 0;if(d.z>=6.75&&d.z<7.6&&d.x>.6&&d.x<2.3)return lerp(0,WO.gy(d.x,7.6),ss(6.75,7.6,d.z));return WO.gy(d.x,d.z);}
function moveDog(d,dt){let sp=0;if(d.hold>0){d.hold-=dt;}else if(d.way?.length){const p=d.way[0],dx=p[0]-d.x,dz=p[1]-d.z,l=hyp(dx,dz);const a=turnTo(d,p[0],p[1],dt,d.upright?2.6:4.5);if(l<.10||(l<.22&&d.way.length>1)){d.way.shift();if(!d.way.length){const c=d.cb;d.cb=null;c?.();}}else if(a<1.1&&d.k>.35){sp=d.wsp*(a>.5?.45:1)*(l<.45&&d.way.length===1?.55:1);const m=Math.min(l,sp*dt);d.x+=dx/l*m;d.z+=dz/l*m;}}
 d.sp=damp(d.sp,sp,9,dt);d.y=damp(d.y,floorY(d),12,dt);if(d.vis&&d.sp>.12){d.stp=(d.stp||0)+d.sp*dt;const L=d.upright?.42:.23;if(d.stp>L){d.stp=0;d.i=(d.i||0)+1;snd.play((d.upright?'foot':'paw')+(1+d.i%3),{v:d.upright?.9:.34,at:[d.x,d.y,d.z],r:rnd(.93,1.07),lp:wall(d)});}}
 d.room(d.z>4.62?'porch':d.x<-.05?'bed':'main');}
const wall=d=>{const a=roomOf(P.x,P.z),b=roomOf(d.x,d.z);if(a===b)return 0;const k=(a==='bed'||b==='bed')?W.doors.bed.v:W.doors.front.v;return k>.4?2600:650;};
const at=d=>[d.x,d.y+.8,d.z];
export const angTo=(x,y,z)=>{to.set(x,y,z).sub(cam.position).normalize();cam.getWorldDirection(fwd);return Math.acos(clamp(to.dot(fwd),-1,1))*57.3;};
const clear=(d)=>{if(d.mirOnly||!d.vis)return false;return sees(P.x,P.z,d.x,d.z,-.01);};
function onScreen(d){const h=d.bone('chest',tmp);const a=angTo(h.x,h.y,h.z);return a<cam.fov*Math.max(1,cam.aspect)*.5+6&&clear(d);}
// ---- being found out
const drop=v=>{S.sus=clamp(S.sus-v);};
function toDog(quiet){const d=T;d.slip=null;d.mirror(false);d.long=d.longT=0;d.grin=0;d.jawT=0;d.set('stand');d.tilt=0;d.look.y=d.look.p=0;S.hunt=0;S.f.odd=0;d.way=null;d.eyes=0;if(d.chairY){d.chairY=0;LOOSE.rocker.rotation.x=0;const f=free(3.2,2.9,.25);d.x=f[0];d.z=f[1];}snd.stop('rock',.1);if(!quiet)snd.play('flop',{v:.9,at:at(d)});d.idle=rnd(1.5,3);S.next=rnd(13,24);}
const SLIP={
 wall(){const p=[[.6,3.9,PI*1.4],[4.75,1.0,.4],[2.5,.95,PI]][Math.random()*3|0];const f=free(p[0],p[1],.2);T.x=f[0];T.z=f[1];T.yaw=p[2];T.set('stand');S.f.odd=1;T.tilt=.0;return 1;},
 up(){const f=free(...(Math.random()<.5?[3.45,4.15]:[4.4,.9]),.2);T.x=f[0];T.z=f[1];T.yaw=f[1]>3?0:PI;T.set('up');T.longT=.35+.4*S.lvl;T.long=T.longT;T.k=1;return 1;},
 chair(){const r=LOOSE.rocker,y=r.rotation.y;T.x=3.62+Math.sin(y)*.05;T.z=3.40+Math.cos(y)*.05;T.yaw=y;T.set('chair');T.chairY=1;T.long=T.longT=.25;snd.play('rock',{loop:true,id:'rock',v:.7,at:[3.6,.4,3.4]});return 1;},
 grin(){T.set('sit');T.grin=1;T.jawT=.12;return 1;},
 near(){const bx=P.x+Math.sin(P.yaw)*1.0,bz=P.z+Math.cos(P.yaw)*1.0;if(!sees(P.x,P.z,bx,bz,.12))return 0;T.x=bx;T.z=bz;T.yaw=Math.atan2(P.x-bx,P.z-bz);T.set('up');T.long=T.longT=.2+.3*S.lvl;snd.play('v_bug',{v:.8,at:[bx,1.3,bz],ref:1});return 1;}};
function trySlip(){if(onScreen(T)||T.way?.length||S.ins)return false;const k=S.force||['wall','up','chair','grin','near','up'][Math.random()*(S.lvl>0?6:4)|0];const sx=T.x,sz=T.z,sy=T.yaw;if(roomOf(P.x,P.z)==='bed'&&(k==='near'||W.doors.bed.v<.5))return false;if(!SLIP[k]()){T.x=sx;T.z=sz;T.yaw=sy;return false;}if(onScreen(T)&&k!=='grin'){T.x=sx;T.z=sz;T.yaw=sy;toDog(1);S.next=2;return false;}T.slip=k;T.slipT=0;T.un=0;T.seen=0;S.force=null;return true;}
function dropAct(){S.hunt=1;S.sus=1;T.slip=null;T.mirror(false);snd.stop('rock',.1);if(T.chairY){T.chairY=0;const f=free(3.2,2.9,.25);T.x=f[0];T.z=f[1];}T.way=null;T.hold=1.1;T.to('up',.7);T.longT=1;T.grin=1;T.jawT=.35;S.f.odd=0;T.tilt=0;S.rp=0;snd.play('sting',{v:.75});snd.play('growl',{v:.9,at:at(T)});after(.9,()=>snd.play('v_hello',{v:1,at:at(T),ref:1.4}));FX.shake=.5;if(!S.f.hinted){S.f.hinted=1;after(1.2,()=>say(G.touch?'It quit pretending. Tell it Stay!':'It quit pretending. Tell it Stay! (Q)',4));}}
function caught(){S.got=.01;P.lock=1;P.vx=P.vz=0;snd.play('scream',{v:.45,r:.7});T.way=null;T.hold=9;}
function gotTick(dt){S.got+=dt;const h=T.head(tmp);const y=Math.atan2(-(h.x-P.x),-(h.z-P.z)),p=Math.atan2(h.y-cam.position.y,hyp(h.x-P.x,h.z-P.z));P.yaw+=wrapA(y-P.yaw)*Math.min(1,dt*9);P.pitch=damp(P.pitch,p,9,dt);T.yaw=Math.atan2(P.x-T.x,P.z-T.z);T.jawT=.9;if(S.got>1.1)FX.fade=clamp((S.got-1.1)/.5);
 if(S.got>2.6){S.got=0;S.caught=(S.caught||0)+1;S.sus=.1;toDog(1);S.next=26;P.lock=0;const f=free(3.35,2.95,.25);P.x=f[0];P.z=f[1];P.yaw=-PI/2;P.pitch=-.5;S.wakeT=1.8;T.x=4.0;T.z=3.0;T.yaw=-PI/2;T.set('lie');T.idle=9;if(S.step==='send'||S.step==='shut'){S.step='open2';step('open2');}FX.fade=1;S.fadeTo=0;snd.play('dogbr',{v:.6,at:at(T)});say('You come to by the hearth. It is lying across your feet, being a dog as hard as it can.',6);}}
function susTick(dt){const d=T;S.stayT=Math.max(0,(S.stayT||0)-dt);S.goodT=Math.max(0,(S.goodT||0)-dt);
 const h=d.head(tmp),a=angTo(h.x,h.y,h.z),see=clear(d)&&a<TUNE.stare,screen=onScreen(d);d.un=screen?0:(d.un||0)+dt;S.staring=0;
 if(S.hunt){const dd=hyp(d.x-P.x,d.z-P.z);S.sus=Math.max(S.sus,.02);
  const shut=roomOf(P.x,P.z)==='bed'&&W.doors.bed.v<.3&&roomOf(d.x,d.z)!=='bed';
  if(shut){S.safe=(S.safe||0)+dt;d.way=null;d.sp=0;if(S.safe>1&&!S.scr){S.scr=1;snd.play('scr',{v:.8,at:[.2,.5,2.8],lp:1400});after(2.4,()=>snd.play('v_cold',{v:.9,at:[.3,1.4,2.8],lp:900}));}if(S.safe>6){S.safe=S.scr=0;S.sus=.25;toDog();say('It has gone back to being a dog.',4);}return;}S.safe=0;
  if(d.hold<=0){if(S.sus<.5){S.calm=(S.calm||0)+dt;if(d.un>.25||S.calm>1.4){S.calm=0;toDog();say('It has gone back to being a dog.',4);return;}}else{S.rp=(S.rp||0)-dt;if(S.rp<=0){S.rp=.35;walkTo(d,P.x,P.z,TUNE.hunt*(1+.18*S.lvl));d.way=d.way?.length?d.way:[[P.x,P.z]];}if(dd<TUNE.catch&&sees(P.x,P.z,d.x,d.z,-.01))return caught();}}
  lookAtMe(d);return;}
 if(d.slip&&S.live){d.slipT+=dt;if(screen)d.seen=(d.seen||0)+dt;if(see&&!(d.hold>0)){S.stare=(S.stare||0)+dt;if(S.stare>TUNE.grace){S.staring=1;S.sus=clamp(S.sus+TUNE.rise*dt*(1+.35*S.lvl));}}else{S.stare=Math.max(0,(S.stare||0)-dt*2);drop(TUNE.fall*dt);}
  if(d.slip!=='near'||d.seen>.2||d.slipT>14)if((d.un>TUNE.unseen&&d.seen>.15&&d.slipT>1.5)||d.slipT>26){const n=d.slip;toDog();S.f['slip_'+n]=1;S.ended?.(n);}
  if(S.sus>=1)dropAct();if(d.slip==='wall'||d.slip==='grin'||d.slip==='chair')lookAtMe(d);else if(d.slip==='near')lookAtMe(d);if(d.slip==='chair'){const r=Math.sin(S.time*2.6)*.075;LOOSE.rocker.rotation.x=r;d.gp=0;}}
 else{S.stare=0;drop(.05*dt);if(S.live){S.next=(S.next??12)-dt;if(S.next<=0&&!trySlip())S.next=Math.min(S.next,0)+.5;}}}
// ---- being a dog
function dogTick(dt){const d=T;if(!d.vis)return;if(!S.hunt&&!d.slip&&!(d.hold>0)&&!d.way?.length&&S.ai){d.idle=(d.idle??2)-dt;const dd=hyp(d.x-P.x,d.z-P.z);
  if(d.pose==='stand'&&d.k>=1){const a=turnTo(d,P.x,P.z,dt,1.6);if(d.idle<=0||(dd<2.4&&a<.4&&d.idle<1.2)){d.to(d.near_==='hearth'&&Math.random()<.6?'lie':'sit',1.0);d.idle=rnd(6,12);}}
  else if(d.idle<=0){const same=roomOf(P.x,P.z)===roomOf(d.x,d.z);let p;if(!same&&roomOf(P.x,P.z)==='bed'&&W.doors.bed.v<.5)p=[.75,2.85];else if(roomOf(P.x,P.z)==='porch')p=[1.45,4.0];else if(Math.random()<.5)p=[3.85,2.55];else{const q=free(P.x+rnd(-1.4,1.4),P.z+rnd(-1.4,1.4),.25);p=q;}d.near_=p[0]===3.85?'hearth':'';if(hyp(p[0]-P.x,p[1]-P.z)<.8||hyp(p[0]-d.x,p[1]-d.z)<.5)d.idle=2;else walkTo(d,p[0],p[1],.75,()=>{d.idle=rnd(1,2);});}}
 if(!S.hunt&&!d.slip&&S.ai){lookAtMe(d);if(d.pose==='lie')d.look.p*=.6;}d.wag=damp(d.wag,d.wagT>0?(d.wagT-=dt,.55):0,5,dt);}
// ---- what can be touched
const DF=[1.45,1.05,4.6],DB=[.78,1.05,.02],DD=[-.02,1.05,2.82];
const barOn=v=>{const b=LOOSE.bar;if(v){b.position.set(1.45,1.02,4.575);b.rotation.set(0,0,0);}else{b.position.set(2.02,.58,4.50);b.rotation.set(.10,0,PI/2-.03);}S.barred=v;};
const openFront=()=>{barOn(false);snd.play('bar',{v:.55,r:1.2,at:DF});after(.45,()=>{setDoor('front',1,1.5);snd.play('creak1',{v:.6,at:DF});});};
const shutFront=()=>{setDoor('front',0,2.6);after(.38,()=>snd.play('door',{v:.75,at:DF}));after(.85,()=>{barOn(true);snd.play('bar',{v:.9,at:DF});});};
const is=(...a)=>a.includes(S.step);
const HOT=[
 {p:()=>[P.x-Math.sin(P.yaw)*1.0,1.5,P.z-Math.cos(P.yaw)*1.0],r:9,free:1,lab:()=>is('whistle')&&roomOf(P.x,P.z)==='porch'&&Math.cos(P.yaw)<-.25&&!S.wait?'Whistle for Banjo':null,act:whistle},
 {p:()=>DF,r:1.55,wide:1,lab(){if(is('bar','shut')&&W.doors.front.to>.5&&P.z<4.5)return blocked()?null:'Shut and bar the door';if(is('fetch','tracks','open2')&&W.doors.front.to<.5)return 'Unbar the door';if(is('home')&&W.doors.front.to>.5&&P.z<4.5)return 'Shut and bar the door';if(is('choose')&&W.doors.front.to<.5)return 'Let this one in';return null;},act(){if(is('choose'))return choose('front');if(W.doors.front.to<.5){openFront();if(is('open2'))after(.6,()=>step('send'));}else{shutFront();if(is('bar'))after(1,()=>step('feed'));if(is('home'))after(.9,()=>step('log2'));if(is('shut'))after(.9,()=>step('choose'));}}},
 {p:()=>[.66,.86,.02],r:1.5,lab:()=>is('choose')&&S.cry!==undefined?'Let this one in':null,act:()=>choose('back')},
 {p:()=>[.78,1.45,.02],r:1.5,wide:1,lab:()=>is('choose')&&S.cry!==undefined&&!S.peek?'Look through the glass':null,act:()=>peek('back')},
 {p:()=>[3.4,1.35,4.6],r:1.7,wide:1,lab:()=>is('choose')&&S.cry!==undefined&&!S.peek?'Look through the glass':null,act:()=>peek('front')},
 {p:()=>[P.x,1.5,P.z],r:9,free:1,pri:40,lab:()=>S.peek?'Step back':null,act:()=>{S.peek=null;snd.play('foot1',{v:.25});}},
 {p:()=>DD,r:1.3,wide:1,lab(){const d=W.doors.bed;if(d.to<.5)return S.asleep?null:'Open the door';return roomOf(P.x,P.z)==='bed'?'Shut the door':null;},act(){const d=W.doors.bed;if(d.to<.5){setDoor('bed',1,1.7);snd.play('creak2',{v:.5,at:DD});if(is('up1'))step('slip1');}else{setDoor('bed',0,3.2);after(.3,()=>{snd.play('door',{v:.6,at:DD});snd.play('lock',{v:.5,at:DD});});if(is('latch'))after(.7,()=>step('bed2'));}}},
 {p:()=>[2.32,.62,4.28],r:1.4,lab:()=>is('feed')&&!S.f.scoop?'Take a scoop of feed':null,act(){S.f.scoop=1;snd.play('take',{v:.5,r:.8});goal('Fill his dish, by the back wall');}},
 {p:()=>[3.35,.1,.80],r:1.75,lab:()=>is('feed')&&S.f.scoop?'Fill his dish':null,act:feed},
 {p:()=>[5.22,.42,3.98],r:1.5,lab:()=>is('log')&&!S.f.wood?'Take a log':is('log2')&&!S.f.wood?null:null,act(){S.f.wood=1;snd.play('take',{v:.6,r:.7});goal('Put the log on the fire');}},
 {p:()=>[5.05,.45,2.35],r:1.7,lab:()=>(is('log')||is('log2'))&&S.f.wood?(is('log2')?'Build up the fire':'Put the log on'):null,act(){S.f.wood=0;snd.play('log',{v:.9,at:[5.1,.3,2.35]});W.L.F=1;after(1.6,()=>step(is('log')?'read':'latch'));}},
 {p:()=>[1.96,.78,2.11],r:1.35,lab:()=>is('read')?"Read Papaw's notebook":null,act:()=>openBook(0)},
 {p:()=>[4.85,.35,4.95],r:1.75,lab:()=>is('fetch')&&P.z>4.6?'Take an armful of wood':null,act:armful},
 {p:()=>[-1.9,.62,1.45],r:1.75,lab:()=>is('bed1')?'Turn in':is('bed2')?(W.doors.bed.to<.5?'Lie down':null):null,act(){step(is('bed1')?'night1':'dayTwo');}},
 {p:()=>[5.08,1.66,2.30],r:1.75,lab:()=>is('photo')?"Look at Banjo's snapshot":null,act(){openOne('<img src="a/banjo.webp" alt="A snapshot of Banjo in the yard"><p>Banjo. White sock, <b>left</b> front. Notch in the <b>right</b> ear. A coon did that in &rsquo;61.</p><p>His left. His right.</p>',()=>step('compare'));}},
 {p:()=>{const h=T.head(V());return[h.x,h.y,h.z];},r:2.0,pri:2,lab:()=>is('compare')&&!T.slip&&!S.hunt?'Look him over':null,act(){S.f.cmp=1;say('White sock on the right. Notch in the left ear. Backward, like a looking glass does.',6.5);drop(1);S.next=20;after(5.2,()=>step('leaf'));goal('');S.step='wait';}},
 {p:()=>[-.09,1.33,1.02],r:1.4,lab:()=>is('leaf')?'Look behind the looking glass':null,act(){S.f.leaf=1;snd.play('take',{v:.5});openOne(LEAF,()=>step('nightTwo'));S.step='wait';}},
 {p:()=>{const h=T.head(V());return[h.x,h.y,h.z];},r:4.5,pri:3,wide:1,lab:()=>is('send')&&!S.hunt&&W.doors.front.v>.6&&!T.leaving?'Tell it: go on':null,act:send}];
const blocked=()=>{for(const d of[T,B])if(d.vis&&hyp(d.x-1.45,d.z-4.6)<.75)return true;return false;};
let hot=null;function pick(){hot=null;let best=-1;if(S.reading||P.lock||S.mode!=='play'||S.hunt&&!is('shut'))if(S.reading||P.lock||S.mode!=='play'){return;}cam.getWorldDirection(fwd);
 for(const h of HOT){const p=h.p();to.set(...p).sub(cam.position);const d=to.length();if(!h.free&&hyp(p[0]-P.x,p[2]-P.z)>h.r)continue;const c=to.dot(fwd)/d,nd=h.free?-1:h.wide?.78:lerp(.955,.84,clamp(1.3-d*.55));if(c<nd)continue;const l=h.lab();if(!l)continue;const s=c+(h.pri||0)*.03-d*.02;if(s>best){best=s;hot=h;hot.L=l;}}}
// ---- face up to the glass: close enough to see a sock, an ear and the shine of an eye
const PK={front:[3.40,1.30,4.53,3.42,5.62,-.72],back:[.90,1.42,.05,.90,-1.0,-.80]};
function peek(w){S.peek=w;torch.on=true;snd.play('foot1',{v:.25});const q=PK[w],d=w===S.real?B:T;d.to('sit',.5);d.tx=[q[3],q[4]];S.cry=Math.max(S.cry,3.5);P.yaw=Math.atan2(-(q[3]-q[0]),-(q[4]-q[2]));P.pitch=q[5];S.peeked=(S.peeked||0)+1;if(S.peeked===1)after(1.2,()=>say('Which front foot has the sock? And do the eyes shine?',4.5));}
function whistle(){S.wait=1;const n=S.f.wh=(S.f.wh||0)+1;snd.play('whistle',{v:.55});if(n===1){after(2.6,()=>snd.play('bay1',{v:.8,at:[-34,2,20],ref:9}));after(4.4,()=>say("There. That's Banjo, off in the woods to the left.",4.5));after(6.5,()=>{S.wait=0;});}
 else{after(2.2,()=>snd.play('bay2',{v:.95,at:[-22,1,18],ref:9}));after(4.6,()=>{comeHome();});after(5.8,()=>{goal('');});}}
function comeHome(){Object.assign(T,{x:12.5,z:15.5,y:WO.gy(12.5,15.5),yaw:-2.2,vis:true});T.set('stand');go(T,[[8.4,12.6],[4.6,10.4],[2.1,8.9]],1.25,()=>{T.hold=0;T.to('sit',1.1);S.sat=1;after(2.2,()=>say('He was on the left. He must have circled round.',4.5));after(3.6,()=>step('comein'));});after(1.6,()=>{snd.play('paw1',{v:.2});if(angTo(8,0,12)>50)say('There he is. On the right.',3);});}
function feed(){S.f.scoop=0;LOOSE.food.visible=true;snd.play('pour',{v:.8,at:[3.35,.1,.8]});goal('');S.step='wait';S.ai=0;walkTo(T,3.05,1.30,.9,()=>{after(.2,()=>{T.look.p=-.7;});});after(4.6,()=>{lookAtMe(T);S.ai=1;T.idle=3;});after(5.4,()=>say("Won't touch it. That's a first.",4));after(8.2,()=>step('log'));}
function bookDone(){S.f.book=1;hudBits();step('bed1');}
function armful(){S.step='wait';goal('');snd.play('take',{v:.7,r:.7});S.f.wood=1;// it is standing in the doorway when you turn round
 S.ai=0;toDog(1);Object.assign(T,{x:1.45,z:4.95,yaw:PI*.45,way:null});T.set('up');T.long=T.longT=.45;T.slip='door';S.f.door=1;snd.play('foot1',{v:.7,at:[1.45,0,4.9]});S.step='stay';goal(G.touch?'Tell it: Stay':'Tell it: Stay (Q)');after(.6,()=>snd.play('v_bug',{v:.9,at:[1.45,1.4,5],ref:1.3}));}
function send(){S.live=0;drop(1);T.slip=null;T.mirror(false);T.leaving=1;S.ai=0;say('\u201cGo on.\u201d',2.5);T.look.p=0;T.look.y=0;after(1.0,()=>{walkTo(T,1.45,4.05,.62,()=>{T.hold=2.6;S.f.odd=1;T.look.y=clamp(wrapA(Math.atan2(P.x-T.x,P.z-T.z)-T.yaw),-2.5,2.5);T.grin=1;snd.play('v_believe',{v:.95,at:at(T),ref:1.2});after(2.6,()=>{T.grin=0;T.look.y=0;go(T,[[1.45,5.2],[1.45,6.9],[1.6,8.6]],.8,()=>{T.to('up',1.0);T.longT=1;S.back=TUNE.back;});step('shut');});});});}
function choose(w){S.step='wait';goal('');S.live=0;const good=w===S.real,d=good?B:T,dr=w;snd.stop('wh',.2);if(dr==='front')openFront();else{setDoor('back',1,1.4);snd.play('creak2',{v:.7,at:DB});}
 if(good){S.end='true';d.to('stand',.6);d.wagT=9;after(1.5,()=>{const pts=dr==='front'?[[2.2,5.3],[1.45,5.05],[1.45,4.1]]:[[.78,-.9],[.78,.55]];go(d,pts,1.15,()=>{walkTo(d,3.12,1.28,1.0,()=>{d.to('eat',.8);snd.play('pour',{v:.35,r:1.2,at:[3.35,.1,.8]});say('He goes straight to the dish.',4);});});});after(3.4,()=>{snd.play('dogbr',{v:.7,at:at(d)});say('Cold nose. He leans his whole weight on you, like he always did.',5);});after(5.2,()=>{if(dr==='front')shutFront();else{setDoor('back',0,2.4);after(.4,()=>snd.play('door',{v:.7,at:DB}));}});after(11,()=>{S.dawnTo=1;});after(17,()=>finish());}
 else{S.end='false';T.set('sit');after(1.1,()=>{T.to('up',1.4);T.longT=1;T.grin=1;T.jawT=.4;S.f.odd=1;});after(2.4,()=>{snd.play('sting',{v:.8});snd.play('v_hello',{v:1,at:at(T),ref:1.4});const p=dr==='front'?[1.45,4.5]:[.78,.3];go(T,dr==='front'?[[2.2,5.3],[1.45,5.05],p]:[[.78,-.8],p],.9);});after(5.4,()=>{S.fadeTo=1;});after(8,()=>finish());}}
function finish(){if(S.mode==='over')return;const e=S.end;S.mode='over';FX.fade=1;S.f.done=1;store.set('save',null);const ends=store.get('ends',{});ends[e]=1;store.set('ends',ends);snd.stopAll(1.5);snd.play('banjo',{id:'banjo',v:.8,fade:2});const n=Object.keys(ends).length;
 const X={true:['You called him in','He slept across your feet till noon, snoring, and stole your place when you got up. There was one set of tracks in the snow going away from the front door. Two feet, a long way apart.'],false:['You called it in',"Papaw's truck came up the holler Sunday. He stood in the yard and whistled, and off in the woods to the left an old hound answered him. Behind you, in the warm, something said your name exactly the way he says it."],dawn:['Neither one','You sat with your back to the wall till the windows went gray. One of them quit crying a little before light. The other was still there, half froze, with his sock on the correct foot, and he has not forgiven you yet.']}[e];on.end(X[0],X[1],`${n} of 3 endings found.${S.caught?' It caught you '+S.caught+(S.caught>1?' times.':' time.'):''}`);}
// ---- the story, a step at a time
const save=c=>store.set('save',{c});export const saved=()=>!!store.get('save',null)?.c;
const card=(t,f)=>{S.fadeTo=1;S.step='wait';goal('');after(1.9,()=>{FX.fade=1;S.black=1;f();say(t,3.6);after(2.6,()=>{S.fadeTo=0;S.black=0;});});};
const lit=(F,L,Bd,Pc)=>Object.assign(W.L,{F,L,B:Bd,P:Pc});
const youAt=(x,z,yaw,p=0)=>{P.x=x;P.z=z;P.yaw=yaw;P.pitch=p;P.vx=P.vz=0;torch.q.setFromEuler(new THREE.Euler(p,yaw,0,'YXZ'));};
function scene_(c){S.live=S.ai=0;S.hunt=0;S.sus=0;S.lvl=0;S.dk=S.dkTo=0;T.leaving=0;toDog(1);T.vis=false;B.vis=false;S.real=null;S.back=0;W.doors.back.v=W.doors.back.to=0;W.frost=0;W.base.M=1;S.f.book=c==='e1'?0:1;S.f.light=c==='e1'?0:1;S.f.leaf=c==='n2'||c==='n3'?1:0;S.f.wood=0;S.f.odd=0;S.snowT=0;torch.on=false;
 const front=v=>{W.doors.front.v=W.doors.front.to=v;barOn(!v);},bed=v=>W.doors.bed.v=W.doors.bed.to=v;LOOSE.food.visible=c!=='e1';
 if(c==='e1'){S.sky=['dusk','night'];WO.setSky('dusk',0);WO.snowfall(0);lit(.30,1,1,1);front(1);bed(1);youAt(2.3,5.55,PI*1.02,-.03);}
 if(c==='n1'||c==='n1b'){S.sky=['night','night'];WO.setSky('night',0);WO.snowfall(0);lit(c==='n1'?.42:1,0,c==='n1'?0:0,.55);front(0);bed(c==='n1'?0:1);S.f.torch=1;if(c==='n1'){youAt(-.85,2.62,-PI*.5,-.03);Object.assign(T,{x:3.42,z:4.12,yaw:0,vis:true});T.set('up');T.long=T.longT=.35;T.slip='first';T.slipT=0;}else{youAt(4.0,3.1,-PI/2);Object.assign(T,{x:2.8,z:3.3,yaw:1.6,vis:true});T.set('sit');}torch.on=true;}
 if(c==='e2'){S.sky=['snowdusk','snow'];WO.setSky('snowdusk',1);W.frost=1;S.snowT=.35;lit(.55,1,1,1);front(0);bed(1);youAt(-.85,2.75,-PI*.5);trackway();Object.assign(T,{x:3.85,z:2.6,yaw:-1.6,vis:true});T.set('lie');}
 if(c==='n2'||c==='n3'){S.sky=['snow','snow'];WO.setSky('snow',1);W.frost=1;S.snowT=1;lit(.8,1,0,1);front(0);bed(1);trackway();torch.on=true;youAt(...(c==='n2'?[-.8,2.8,-PI*.5]:[1.9,3.2,PI]));Object.assign(T,{x:2.75,z:3.05,yaw:-1.7,vis:c==='n2'});T.set('sit');}
 jump();WO.snowfall(S.snowT);S.env={};P.lock=0;hudBits();save(c);T.update(.001,S.time);B.update(.001,S.time);room=null;}
function trackway(){WO.clearTracks();const p=[[11.5,16.5],[7.4,13.2],[4.6,10.9],[2.4,9.0],[1.65,7.7]];let l=0,n=0;for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1],L=hyp(c-a,d-b),yaw=Math.atan2(c-a,d-b);while(l<L){const t=l/L,x=a+(c-a)*t,z=b+(d-b)*t,paw=i===3&&t>.12||i>3,s=n%2?1:-1,w=paw?.075:.06;WO.print(paw?'paw':'foot',x+Math.cos(yaw)*w*s,z-Math.sin(yaw)*w*s,-yaw+PI*0+(paw?0:s*.05),s);if(paw)WO.print('paw',x+Math.cos(yaw)*w*s+Math.sin(yaw)*.2,z-Math.sin(yaw)*w*s+Math.cos(yaw)*.2,-yaw,s);n++;l+=paw?.34:.62;}l-=L;}}
export function step(s){S.step=s;S.stT=S.time;const g=STEP[s];g?.();}
const STEP={
 whistle(){goal('Call Banjo in for the night');after(1.4,()=>say("Papaw's place, the last week of November.",4.5));},
 comein(){goal('Go in. He will follow');S.dkTo=.35;after(6,function f(){if(is('comein')&&!S.f.inn)say(T.pose==='sit'?'He just sits there, at the bottom of the steps. Waiting to be asked.':'',4.5);});},
 bar(){goal('Shut the front door and bar it');S.dkTo=.6;},
 feed(){goal('Feed him. The sack is by the door');S.dkTo=.75;},
 log(){goal('Put a log on the fire. The wood box is right of the hearth');S.dkTo=.9;S.ai=0;walkTo(T,3.78,2.95,.8,()=>{T.to('lie',1.1);after(1.5,()=>{S.watch=1;});});},
 read(){goal('Read what Papaw left you on the table');S.dkTo=1;say('He lies down by the fire. He watches you, not the flames.',5);},
 bed1(){goal('Go to bed');S.ai=0;T.to('sit',1.2);S.watch=1;after(1.5,()=>say('Old stories. He told you worse when you were six.',4.5));},
 night1(){card('Twenty to three.',()=>{scene_('n1');step('up1');});},
 up1(){goal('');after(3.4,()=>{let n=0;const f=()=>{if(!is('up1'))return;snd.play('foot'+(1+n%3),{v:1,at:[2.2+n*.2,0,3.6],ref:2.4,lp:800});n++;if(n<8)after(n%2?.55:1.0,f);};f();});after(8.2,()=>{if(is('up1')){say('Two steps. Then two steps. A dog has four.',5);goal('See what is walking');}});},
 slip1(){goal('');S.live=0;after(.9,()=>{if(is('slip1')){S.teach=1;goal("Don't stare. Look away from it");}});},
 sweet(){goal(G.touch?'Talk sweet to it: Good boy':'Talk sweet to it: Good boy (R)');},
 fetch(){goal('The fire is nearly out. Fetch wood from the porch');S.ai=1;S.live=0;T.idle=2;},
 home(){goal('Get inside and bar the door');S.ai=1;T.idle=6;},
 log2(){goal('Build up the fire');S.live=1;S.next=7;S.ai=1;},
 latch(){save('n1b');goal('Shut yourself in the bedroom');S.live=1;S.next=6;S.ai=1;S.mirr=1;},
 bed2(){goal('Lie down');S.live=0;S.ai=0;Object.assign(T,{vis:false});after(1.6,()=>{snd.play('scr',{v:.8,at:[.3,.4,2.8],lp:1200});});after(4.5,()=>snd.play('v_cold',{v:1,at:[.3,1.2,2.8],lp:1000,ref:2}));},
 dayTwo(){S.asleep=1;P.lock=0;S.fadeTo=.75;goal('');S.step='wait';after(.8,()=>snd.play('v_bug',{v:1,at:[.3,.2,2.8],lp:1100,ref:2}));after(3.2,()=>snd.play('v_come',{v:1,at:[.3,.2,2.8],lp:1100,ref:2}));after(4.6,()=>say("It has Papaw's voice.",4));after(8,()=>card('It snowed all day. You slept through most of it.',()=>{S.asleep=0;scene_('e2');step('tracks');}));},
 tracks(){goal('See what is out in the yard');S.ai=1;S.live=1;S.next=18;S.lvl=.5;},
 photo(){goal('Find a picture of Banjo. There is one on the mantel');after(.6,()=>{if(W.doors.front.to>.5)S.autoShut=1;});},
 compare(){goal('Look the dog over, up close');S.next=Math.max(S.next,9);},
 leaf(){goal('Find the last leaf. It would hide where that thing hates to look');after(14,()=>{if(is('leaf'))say("Papaw's looking glass, in the bedroom.",5);});S.next=9;},
 nightTwo(){card('Dark comes early.',()=>{scene_('n2');step('whine');});},
 whine(){S.live=0;S.ai=0;goal('');S.lvl=1;after(3.4,()=>snd.play('whine',{v:.9,at:[.78,.4,-1.2],ref:2.4}));after(5.6,()=>say('Something is crying at the back door.',4));after(8.2,()=>snd.play('scr',{v:.8,at:[.78,.4,-.2],ref:2}));after(10.2,()=>{S.watch=1;snd.play('v_dont',{v:1,at:at(T),ref:1.6});});after(14.2,()=>step('open2'));},
 open2(){goal('Open the front door');S.live=1;S.next=16;S.ai=1;T.leaving=0;T.idle=1;S.f.odd=0;if(W.doors.front.to>.5)step('send');},
 send(){goal('Look at it and tell it: go on');S.live=1;S.next=Math.max(S.next||0,10);T.leaving=0;},
 shut(){goal('Shut the door and bar it!');S.live=0;},
 choose(){save('n3');S.back=0;S.live=0;S.ai=0;S.hunt=0;S.sus=0;toDog(1);S.real=S.pickReal||(Math.random()<.5?'front':'back');T.leaving=0;goal('');T.vis=B.vis=false;S.lvl=1;const f=S.real==='front'?B:T,b=f===B?T:B;
  after(1.6,()=>{snd.play('knock',{v:.8,at:DF,r:.7});});after(4.0,()=>{Object.assign(f,{x:3.42,z:5.62,yaw:PI,vis:true});f.set('sit');Object.assign(b,{x:.90,z:-1.0,yaw:0,vis:true});b.set('sit');b.bk=1;f.bk=0;for(const d of[f,b]){d.y=floorY(d);d.watch=1;}snd.play('whine',{v:.9,at:[.8,.2,-1.7],ref:2.2});});after(7.4,()=>{snd.play('whine',{v:.9,r:.97,at:[3.2,.6,5.6],ref:2.2});say('Now there is one at each door.',4.5);goal('Let Banjo in. Look through the glass and be sure');S.cry=2.5;S.dawn=TUNE.dawn;});}};
export function init(){T=new Dog(true);B=new Dog(false);T.vis=B.vis=false;T.update(.01,0);B.update(.01,0);scene.add(cam);barOn(true);gates();}
const gates=()=>{gate('front',[1.0,4.52,1.9,4.72],W.doors.front.v<.6);gate('back',[.35,-.1,1.2,.12],true);gate('bed',[-.12,2.4,.10,3.25],W.doors.bed.v<.6);gate('steps',[.5,6.55,2.4,6.9],true);};
function clean(){for(const k in S)if(!['mode','t','exp','env','pickReal'].includes(k))delete S[k];Object.assign(S,{time:0,step:'',f:{},q:[],sus:0,reading:null,lvl:0,caught:0,sayT:0,dk:0,dkTo:0,snowT:0});Object.assign(FX,{fade:0,ca:0,dof:0,red:0,stat:0,lid:0,warp:0,flash:0,shake:0,sat:.94,vig:1});for(const k in FLK)FLK[k]=0;$('paper').hidden=true;say('');goal('');}
export function toTitle(){clean();scene_('e1');store.set('save',S0);S.mode='title';W.doors.front.v=W.doors.front.to=0;barOn(true);WO.setSky('night',0);lit(1,1,0,1);jump();Object.assign(T,{x:3.55,z:2.75,yaw:-1.0,vis:true});T.set('sit');youAt(1.55,3.75,-1.02,-.10);if(snd.ctx)snd.play('banjo',{id:'banjo',loop:true,v:.6,fade:2});}
let S0=null;export const keepSave=()=>{S0=store.get('save',null);};
export function start(cont){const s=cont&&store.get('save',null);clean();S.mode='play';FX.fade=1;S.fadeTo=0;snd.stop('banjo',2.5);ambience();const c=s?.c||'e1';scene_(c);step({e1:'whistle',n1:'up1',n1b:'latch',e2:'tracks',n2:'whine',n3:'choose'}[c]);if(c==='n3'){T.vis=false;}torch.q.copy(cam.quaternion);}
function ambience(){snd.play('wind',{loop:true,id:'wind',v:.5,fade:3});snd.play('fire',{loop:true,id:'fire',v:.6,at:[5.1,.3,2.35],ref:1.6});snd.play('dread',{loop:true,id:'dread',v:0});}
const show=(id,v)=>{const e=$(id);if(e.hidden===v)e.hidden=!v;};
function hudBits(){show('bStay',!!S.f.book);show('bGood',!!S.f.book);show('bList',!!S.f.book);show('bLight',!!S.f.light);show('sus',!!S.f.book);}
// ---- every frame
export function tick(dt){S.t+=dt;if(S.mode==='title')return titleTick(dt);if(S.mode==='over')return;if(S.reading){if(IN.use||IN.list)turn();IN.use=IN.light=IN.list=IN.stay=IN.good=0;P.vx=P.vz=P.sp=0;look0(dt);common(dt,.0001);return;}
 S.time+=dt;for(let i=0;i<S.q.length;i++)if(S.q[i][0]<=S.time){const f=S.q.splice(i,1)[0][1];i=-1;f();}
 if(S.sayT>0&&(S.sayT-=dt)<=0)say('');if(S.got){gotTick(dt);}else move(dt);
 pick();if(IN.use&&hot){hot.act();}if(IN.light&&S.f.light){torch.on=!torch.on;snd.play('click',{v:.5});}if(IN.list&&S.f.book)openBook(0);
 if(IN.stay&&S.f.book&&!(S.stayT>0))stay();if(IN.good&&S.f.book&&!(S.goodT>0))good();IN.use=IN.light=IN.list=IN.stay=IN.good=0;
 story(dt);if(!S.got)susTick(dt);dogTick(dt);moveDog(T,dt);if(B.vis)moveDog(B,dt);look0(dt);common(dt,dt);hud();hint.see(dt,cam,{key:S.goal&&S.goal+(S.peeked||0)+(S.f.scoop||0)+(S.f.wood||0),target:nextAt,pause:S.got||S.hunt||S.black||FX.fade>.5});}
function stay(){S.stayT=TUNE.stayCd;say('\u201cStay.\u201d',1.6);snd.play('click',{v:.15});if(is('stay')){T.hold=9;T.slip=null;S.sus=0;snd.play('growl',{v:.35,at:at(T)});S.step='wait';goal('');after(1.1,()=>{T.to('sit',1.0);T.longT=0;snd.play('flop',{v:.7,at:at(T)});});after(2.6,()=>{say('It sits. It has to mind.',4);T.hold=0;step('home');});return;}
 if(!T.vis||is('choose'))return;if(hyp(T.x-P.x,T.z-P.z)<6.5&&roomOf(T.x,T.z)===roomOf(P.x,P.z)||clear(T)){if(S.hunt){T.hold=TUNE.hold;drop(TUNE.stay+(S.lvl?0:.17));snd.play('growl',{v:.5,at:at(T)});}else{T.hold=TUNE.holdDog;drop(.1);if(!T.slip&&T.pose==='stand')T.to('sit',.9);}}}
function good(){S.goodT=TUNE.goodCd;say('\u201cGood boy.\u201d',1.6);if(is('sweet')){drop(1);T.wagT=2.5;S.step='wait';goal('');after(1.6,()=>{if(!T.slip)say('Its tail goes. A little too even, like a clock.',4.5);});after(5.2,()=>step('fetch'));return;}if(!T.vis||is('choose')){return;}if(!S.hunt){drop(TUNE.sweet);T.wagT=2;}else drop(.06);}
function story(dt){const d=T;
 if(is('comein')&&P.z<4.0&&!S.f.inn){S.f.inn=1;go(d,[[1.5,7.5],[1.45,6.2],[1.45,5.0],[1.45,4.1],[2.0,3.6]],1.0,()=>{d.to('sit',1);S.watch=1;step('bar');});say('',0);}
 if(S.watch&&!S.ai&&!d.slip&&d.vis)lookAtMe(d);if(d.leaving)S.watch=0;
 if(is('choose')){for(const q of[T,B])if(q.vis){lookAtMe(q);if(q.tx){q.x=damp(q.x,q.tx[0],4,dt);q.z=damp(q.z,q.tx[1],4,dt);}}if(S.cry!==undefined&&(S.cry-=dt)<=0){S.cry=rnd(4.5,6.5);S.cn=(S.cn||0)+1;const w=S.cn%2?T:B;if(w===T&&S.cn%4===1)snd.play(S.cn%8===1?'v_cold':'v_callhim',{v:.8,at:[w.x,w.y+.6,w.z],ref:1.8,lp:1500});else{snd.play('whine',{v:.8,at:[w.x,w.y+.5,w.z],r:w===T?.97:1,ref:2,lp:3000});w.jawT=.12;after(1.5,()=>w.jawT=0);}if(S.step==='choose'&&!(S.peek&&w===(S.peek===S.real?B:T))){// up on its hind feet at the glass, the way any shut-out dog does
   const h=w.bk?[.90,-.47]:[3.40,5.12],o=w.bk?[.90,-1.0]:[3.42,5.62];w.to(w.bk?'door':'paws',.7);w.tx=h;if(!w.bk){w.to('sit',.5);w.tx=o;}else snd.play('scr',{v:.5,at:[w.x,.9,w.z],ref:1.6});after(5.2,()=>{if(S.step==='choose'&&w.pose!=='sit'){w.to('sit',.8);w.tx=o;}});}}if(S.dawn!==undefined&&(S.dawn-=dt)<=0){S.end='dawn';S.step='wait';goal('');S.dawnTo=1;T.vis=false;after(7,()=>finish());}}
 // the first time you see it stand
 if(is('slip1')){const h=d.head(tmp),a=angTo(h.x,h.y,h.z),see=clear(d)&&a<40;if(see)S.f.saw=(S.f.saw||0)+dt;if(S.f.saw>.5&&!S.f.st1){S.f.st1=1;snd.play('dread',{id:'dr2',v:.6});}
  if(S.f.saw>.8&&!see){S.aw=(S.aw||0)+dt;if(S.aw>1.1){S.aw=0;S.teach=0;toDog();d.yaw=Math.atan2(P.x-d.x,P.z-d.z);d.set('sit');S.watch=1;S.step='wait';goal('');after(1.6,()=>step('sweet'));after(.9,()=>say('Four feet on the floor.',3));}}else S.aw=0;
  if(see&&a<14&&S.f.saw>4.5){S.sus=clamp(S.sus+dt*.10,0,.8);d.look.y=clamp((S.f.saw-4.5)*.5,0,2.6)*(d.stray?-1:1);S.f.odd=1;}if(roomOf(P.x,P.z)==='bed'&&S.time-S.stT>6&&!(S.f.saw>0))goal('Look into the front room');}
 // the yard in the snow
 if(is('tracks')&&P.z>5.2){let a=99;for(const q of[[2.0,8.3],[3.4,9.9],[5.4,11.6]])a=Math.min(a,angTo(q[0],WO.gy(...q),q[1]));if(a<17)S.gz=(S.gz||0)+dt;if(S.gz>1.2){S.gz=0;S.step='wait';goal('');say('Somebody walked out of the trees on two bare feet.',4.5);after(5,()=>say('By the steps they turn into paws.',4.5));after(9.6,()=>step('photo'));}}
 if(S.autoShut&&P.z<4.0&&W.doors.front.to>.5&&!blocked()){S.autoShut=0;shutFront();}
 // it is behind you in the looking glass
 if(S.mirr&&!S.hunt&&!T.slip&&roomOf(P.x,P.z)==='bed'&&P.x<-.4&&angTo(-.09,1.33,1.02)<34&&!onScreen(T)){S.mirr=0;const bx=P.x-.75,bz=P.z+.75;S.mg=2.4;Object.assign(T,{x:bx,z:bz,way:null});T.yaw=Math.atan2(P.x-bx,P.z-bz);T.set('up');T.long=T.longT=.6;T.mirror(true);S.live0=S.live;S.live=0;S.ai=0;snd.play('rise',{v:.35});}
 if(S.mg>0){S.mg-=dt;lookAtMe(T);if(S.mg<=0||angTo(T.x,1.2,T.z)<35){S.mg=0;T.mirror(false);T.x=1.2;T.z=2.9;toDog(1);S.live=1;S.ai=1;S.next=8;}}
 // it comes back for the door
 if(is('shut')&&S.back>0&&!T.way?.length){S.back-=dt*2.2;if(S.back<=0){go(T,[[1.5,7.4],[1.45,6.2],[1.45,5.0],[1.45,4.2]],1.1,()=>{if(W.doors.front.v>.5){dropAct();S.live=1;step('open2');S.step='open2';}});}}
 if(is('shut')&&W.doors.front.to<.5&&T.z<4.6&&!S.hunt){T.z=5.1;}
 if(S.dawnTo){S.dk2=damp(S.dk2||0,1,.35,dt);WO.blendSky('snow','dawn',S.dk2);S.env={};}
 else if(S.dk!==S.dkTo){S.dk=S.dk<S.dkTo?Math.min(S.dkTo,S.dk+dt*.02):S.dkTo;WO.blendSky(S.sky[0],S.sky[1],S.dk);}
 const sn=S.snowT;if(sn!==S.snowN){S.snowN=sn;WO.snowfall(sn);}}
function move(dt){const[mx,mz,run]=axes(),lk=P.lock?0:1,sy=Math.sin(P.yaw),cy=Math.cos(P.yaw),sp=(run?TUNE.run:TUNE.walk)*lk*(S.reading?0:1);const tx=(mx*cy+mz*sy)*sp,tz=(-mx*sy+mz*cy)*sp;P.vx=damp(P.vx,tx,10,dt);P.vz=damp(P.vz,tz,10,dt);const ox=P.x,oz=P.z;const n=Math.max(1,Math.ceil(hyp(P.vx,P.vz)*dt/.05));for(let i=0;i<n;i++){P.x+=P.vx*dt/n;P.z+=P.vz*dt/n;for(const d of[T,B])if(d.vis&&!d.mir_&&!S.mg&&!S.hunt){const a=P.x-d.x,b=P.z-d.z,l=hyp(a,b),r=.42;if(l<r&&l>.001&&Math.abs(d.y)<.3){P.x+=a/l*(r-l);P.z+=b/l*(r-l);}}push(P,.21);}
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(run?.95:.68)&&P.sp>.3){P.step=0;snd.play('st_wood'+(1+Math.random()*3|0),{v:(run?.55:.30),r:rnd(.86,1.06)*(P.z>4.6?.85:1)});}}
const FOV=()=>innerWidth>innerHeight?66:78;
let room=null;const rv=v=>v;
function look0(dt){if(S.peek&&(!is('choose')||Math.hypot(...axes())>.3))S.peek=null;if(S.peek)S.pkw=S.peek;S.pk=damp(S.pk||0,S.peek?1:0,7,dt);if(S.pk<.002)S.pk=0;const b=Math.min(1,P.sp/1.7),k=FX.shake*(opt.flash?1:.5),i=S.t;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.012*b,.004+TUNE.eye-(S.wakeT>0?ss(0,1.6,S.wakeT)*1.1:0)+Math.abs(Math.cos(P.bob*.5))*.020*b-.010*b+Math.sin(i*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.012*b);cam.rotation.set(P.pitch+Math.sin(i*.9)*.0025+(k?rnd(-k,k)*.022:0),P.yaw+Math.sin(i*.6)*.003+(k?rnd(-k,k)*.022:0),Math.sin(P.bob*.5)*.003*b+(k?rnd(-k,k)*.02:0)+(S.wakeT>0?ss(0,1.6,S.wakeT)*.5:0),'YXZ');if(S.pk){const q=PK[S.pkw];cam.position.lerp(tmp.set(q[0],q[1],q[2]),S.pk);}const fv=FOV()*(1-.26*S.pk);if(Math.abs(cam.fov-fv)>.02){cam.fov=fv;cam.updateProjectionMatrix();}cam.updateMatrixWorld();if(S.wakeT>0)S.wakeT-=dt;FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=damp(FX.flash,0,9,dt);if(S.fadeTo!==undefined&&!S.got)FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?2.2:1.3,dt);if(FX.fade<.004)FX.fade=0;}
function common(dt,dd){gates();wtick(dt,S.t);torch.k=damp(torch.k,torch.on?1:0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;torchPose(cam.position,cam.quaternion,dt,S.pk||0);const r=roomOf(P.x,P.z);if(r!==room){room=r;handRoom(r);}handTick(dt,torch.on||torch.k>.2,P.bob*.5,Math.min(1,P.sp/1.7));T.update(dd||dt,S.t);if(B.vis||B.g.visible)B.update(dd||dt,S.t);
 let near=T;if(B.vis&&(!T.vis||hyp(B.x-P.x,B.z-P.z)<hyp(T.x-P.x,T.z-P.z)))near=B;near.shadow();if(!near.vis||near.skin.userData.mirOnly)U.gA.value.w=0;snd.ears(cam);
 const L=W.L,ow=WO.O.aC_.value.y,q=r==='porch'?L.P*.75+ow*9:r==='bed'?L.B*.9+(L.F*.5+L.L*.3)*W.doors.bed.v*.4+ow*2.5:L.F*.95+L.L*.65+L.B*.05+ow*2;const e=clamp(2.6/(.60+q*.9+torch.k*.55),1.15,3.7);S.exp=damp(S.exp,e,e>S.exp?.8:2.5,dt);FX.expo=S.exp;U.envK.value=1;S.envT=(S.envT||0)-dt;
 const wd=snd.get('wind');wd?.vol(r==='porch'?.85:.22+.45*W.doors.front.v,.4);snd.get('fire')?.vol(.15+.7*W.L.F,.5);const dr=S.hunt?.9:T.slip&&T.seen>.2?.45+.4*S.sus:S.sus*.5;snd.get('dread')?.vol(S.mode==='play'?dr:0,.5);FX.vig=1+.5*S.sus+(S.hunt?.3:0);FX.ca=Math.max(FX.ca,S.sus>.4?(S.sus-.4)*.5:0);
 if(S.sus>.45||S.hunt){S.hb=(S.hb||0)-dt;if(S.hb<=0){S.hb=S.hunt?.62:1.05-.4*S.sus;snd.beat(.35+.4*S.sus);}}}
function hud(){const p=$('prompt'),u=$('bUse');const l=hot?.L||'';if(l!==hud.l){hud.l=l;p.textContent=l?l+(G.touch?'':'  (E)'):'';p.classList.toggle('on',!!l);$('useT').textContent=l||'';u.classList.toggle('on',!!l);$('dot').classList.toggle('on',!!l);}
 $('bLight').classList.toggle('lit',torch.on);const s=$('sus');if(!s.hidden){s.style.setProperty('--v',(S.sus*360).toFixed(0)+'deg');s.classList.toggle('hot',!!(S.staring||S.hunt||S.teach));}for(const[i,t,c]of[['bStay',S.stayT,TUNE.stayCd],['bGood',S.goodT,TUNE.goodCd]]){const e=$(i),v=clamp(1-(t||0)/c);e.style.setProperty('--v',(v*360).toFixed(0)+'deg');e.classList.toggle('rdy',v>=1);e.hidden=!S.f.book||is('choose');}$('bStay').classList.toggle('want',is('stay')||!!S.hunt&&!(S.stayT>0));$('bGood').classList.toggle('want',is('sweet'));}
function titleTick(dt){S.time+=dt;const a=Math.sin(S.time*.11)*.05;P.sp=0;youAt(1.55,3.75,-1.02+a,-.10);S.f.odd=0;lookAtMe(T);T.grin=S.time%26>19?1:0;moveDog(T,dt);look0(dt);common(dt,dt);}
export function render(){const L=W.L,sk=WO.O.aC_.value,sig=[L.F.toFixed(1),L.L,L.B,L.P,Math.round(W.doors.front.v),Math.round(W.doors.bed.v),Math.round(sk.y*150),S.f.light?1:0].join();const r=room||'main',e=S.env[r];if((!e||e!==sig)&&(S.envT||0)<=0){captureEnv(r);S.env[r]=sig;S.envT=1.2;}else for(const q of['main','porch','bed'])if(!S.env[q]&&S.t>.2){captureEnv(q);S.env[q]='-';break;}
 WO.snowSize(mainRT.width,mainRT.height);draw(S.t);}
