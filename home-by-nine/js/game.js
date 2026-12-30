// Home by Nine: eight times round the same hall
import {$,clamp,lerp,damp,rnd,ss,hyp,store,opt} from './util.js';
import {THREE,cam,U,FX,torch,torchPose,draw,captureEnv,scene,zone,ENV,FRAMES} from './gfx.js';
import {W,setDoor,FL,Qd,tick as wtick} from './world.js';
import {A,ghostTick,facePos} from './ghost.js';import {hand,handRoom,handTick,W_,FP,prints} from './extras.js';
import {push,gate,sees,gates} from './nav.js';import {snd} from './sound.js';import {IN,K,P,G,axes} from './ctl.js';import {nextHint} from './nexthint.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),PI=Math.PI;export const on={end(){}};
export const TUNE={walk:1.38,run:2.15,eye:1.60,chase:1.05,notice:1.0,near:2.3,zoom:.52};
export const S={mode:'title',t:0,loop:1,lt:0,q:[],f:{},exp:1.4,env:{},time:0,caught:0};
const after=(t,f)=>S.q.push([S.time+t,f]);const say=(s,t=4.5)=>{const e=$('say');e.textContent=s;e.classList.toggle('on',!!s);S.sayT=t;};
const wrap=a=>(a+PI*3)%(PI*2)-PI;
const inView=(x,y,z,m=1)=>{const v=V(x,y,z);if(v.clone().sub(cam.position).dot(cam.getWorldDirection(V()))<=0)return false;v.project(cam);return Math.abs(v.x)<m&&Math.abs(v.y)<m;};
const canSee=(x,z,m=.95)=>inView(x,1.35,z,m)&&sees(P.x,P.z,x,z,-.01);
export const saved=()=>(store.get('save',null)?.loop||0)>1;const save=()=>store.set('save',{loop:S.loop,time:S.time,caught:S.caught});
// the ground: level, then three steps down to the last door
export const floorY=x=>x>-7.3?0:x<-7.86?-.51:lerp(0,-.51,ss(-7.26,-7.9,x));
const BATH=[-1.9,1.1,8.4],END=[-9.1,.6,9.2],LAN=[-5.1,2,9.66],SCO=[1.5,1.9,4],COR=[1.44,1.2,9.4],START=[.85,1.1,.1],FRONT=[-5.2,1.1,11.9];
const lamps=(h,b,c,t=0,m=1)=>{S.L={H:h,B:b,C:c,T:t,M:m};};const flk=(h=0,b=0,c=0,t=0)=>Object.assign(FL,{H:h,B:b,C:c,T:t});
const snap=()=>Object.assign(W.L,S.L);
const pics=n=>{for(let i=0;i<9;i++)Qd['f'+i].show(typeof n==='function'?n(i):n);};
const ghost=(x,z,yaw,o={})=>Object.assign(A,{x,z,yaw,vis:1,mirOnly:false,look:0,lean:0,reach:0,jaw:0,sit:0,sp:0,headX:0,headY:0,tilt:0,twitch:1,fd:1},o);const hide=()=>{A.vis=0;A.mirOnly=false;};
const face=()=>Math.atan2(-(P.z-A.z),P.x-A.x);
export const sting=(v=1)=>{snd.play('sting',{v:.9*v});FX.ca=1*v;FX.shake=Math.max(FX.shake,.8*v);};
const unlock=(q)=>{if(!S.lock)return;S.lock=0;if(!q){const p=S.exit==='end'?END:START;snd.play('lock',{v:.9,at:p,ref:3});}};
// ---- the eight laps. pre(): what can be seen as the door opens. in(): once through it
const LAP={
1:{pre(){lamps(1,1,1);flk(.03);},in(){Qd.note.show('n0');after(1.8,()=>S.loop===1&&say('Your own front hall. The clock says a minute to nine.',5));}},
2:{pre(){lamps(.86,.92,1);flk(.16);},in(){Qd.note.show('n1');S.lock=1;},
 tick(){const f=S.f;if(!f.kn&&P.x<-.7){f.kn=1;snd.play('knock',{v:.8,at:BATH});}
  if(!f.kn2&&P.x<-3.4){f.kn2=1;snd.play('knock',{v:.65,at:BATH});}
  if(f.tried&&!f.open){f.open=1;W.L.T=0;after(1.6,()=>{setDoor('bath',.56,.24);snd.play('creak2',{v:.9,at:BATH,ref:2.4});ghost(-1.50,8.0,-PI/2+.1,{look:1,tilt:.16,fd:.9,twitch:.3});S.L.T=1.3;W.L.T=1.3;f.peek=1;});}
  if(f.peek&&!f.sl){const d=hyp(P.x+1.75,P.z-8.7);if(d<1.95&&canSee(-1.62,8.5,.8))f.lk=(f.lk||0)+S.dt;if(f.lk>.55||d<.85&&f.lk>.1){f.sl=1;A.jaw=.3;after(.18,()=>{setDoor('bath',0,7);after(.10,()=>{snd.play('slam',{v:1,at:BATH,ref:3});FX.shake=1;FX.ca=1;hide();S.L.T=W.L.T=0;FL.B=1;after(1.1,()=>FL.B=.1);});});after(2.4,()=>unlock());}}
  hint(30,f.open&&!f.sl,'The bathroom door is open.');}},
3:{pre(){lamps(.75,0,1);flk(.10);},in(){Qd.note.show('n2');S.L.B=.0;W.L.B=0;ghost(-5.0,9.42,PI,{headX:-.35,tilt:.10,twitch:.5});snd.play('hum',{id:'hum',v:.55,at:[-5,1.4,9.4],ref:2,roll:1.1,loop:true,off:.55});},
 tick(){const f=S.f;if(!f.on&&P.z>8.3){f.on=1;S.L.B=.62;W.L.B=.62;FL.B=.62;snd.play('buzz',{v:.6,at:LAN});snd.play('rise',{v:.35});}
  if(f.on&&!f.out){const d=hyp(P.x-A.x,P.z-A.z);A.headY=damp(A.headY,d<4.2?clamp((4.2-d)*.7)*1.2:0,3,S.dt);A.twitch=d<4?2.4:.5;if(d<2.75){f.out=1;snd.stop('hum',.05);snd.play('pop',{v:1,at:LAN});snd.play('boom',{v:1});FX.shake=.8;lamps(0,0,0,0,.25);snap();after(.9,()=>snd.play('gasp',{v:.8,at:[P.x+Math.sin(P.yaw)*.6,1.5,P.z+Math.cos(P.yaw)*.6],ref:.8}));after(2.6,()=>{hide();lamps(.7,.85,1);snap();flk(.1,.15);snd.play('buzz',{v:.5,at:LAN});});}}
  if(f.out&&!f.fr&&P.x<-4.7&&P.x>-6.3&&!A.vis){f.fr=1;after(.5,()=>{snd.play('bang',{v:1,at:FRONT,ref:2.6});snd.play('rattle',{v:.8,at:FRONT});for(let i=0;i<5;i++)after(i*.45,()=>{FX.shake=Math.max(FX.shake,.3);W.doors.front.v=.012;W.doors.front.to=0;W.doors.front.sp=.2;});});}}},
4:{pre(){lamps(.0,.0,.55,1,1.5);flk(0,0,.12);U.rotT=.3;},in(){Qd.note.show('n3');S.lock=1;W_.o.visible=true;W_.m.uniforms.k.value=1;setDoor('bath',1,9);W.doors.bath.v=1;S.L.T=1;W.L.T=1;if(!torch.on)lay(true);},
 tick(dt){const f=S.f;const z=zone(P.x,P.z);
  if(!f.got&&z==='bath'&&hyp(P.x+2.12,P.z-7.35)<.95){f.got=1;lay(false);torch.on=true;torch.k=0;snd.play('take',{v:.6});snd.play('click',{v:.6});after(.7,()=>{setDoor('bath',0,6);after(.13,()=>{snd.play('slam',{v:1,at:BATH,ref:3});FX.shake=1;S.L.T=0;W.L.T=0;snd.play('pop',{v:.6,at:[-2.4,1.9,7.3]});});});f.t=0;}
  if(f.got&&!f.free){const p=f.t;f.t+=dt;const at=(t,g)=>p<t&&f.t>=t&&g();at(3.2,()=>snd.play('tap',{id:'tap',loop:true,v:.5,at:[-2.4,.9,7.35]}));at(4.6,()=>snd.play('foot1',{v:.8,at:[-1.9,.1,9.2],lp:1200}));at(5.4,()=>snd.play('foot2',{v:.9,at:[-1.9,.1,8.8],lp:1200}));at(6.6,()=>snd.play('breath',{v:.8,at:[-1.9,1.4,8.5],ref:1}));at(8.6,()=>{snd.play('bang',{v:.8,at:BATH,ref:2});quake(4);});at(12.2,()=>{snd.play('bang',{v:1,at:BATH,ref:3,r:.86});snd.play('rattle',{v:.8,at:BATH});quake(5);});at(15.4,()=>{snd.stop('tap',.1);snd.play('scream',{v:.55,at:[-1.9,1.4,8.6],lp:900,r:.8});});at(17.4,()=>{f.mir=1;});at(20.5,()=>{f.mir=0;hide();snd.play('giggle',{v:.35,at:[-1.9,.8,9.2],lp:1800});});at(22.5,()=>{f.free=1;setDoor('bath',.62,.35);snd.play('creak2',{v:.8,at:BATH});after(1.2,()=>unlock());save();});
   if(f.t>8.6&&f.t<17){W.doors.bath.v=Math.max(0,.02*Math.sin(f.t*31)*(Math.sin(f.t*2.4)>.2?1:0));}
   if(f.mir)Object.assign(A,{x:clamp(P.x+.55,-1.7,-.9),z:clamp(P.z+.12,6.6,7.9),yaw:PI,vis:1,mirOnly:true,look:1,tilt:-.1,jaw:f.t>19?.3:0});if(f.mir&&!f.ms&&inView(-2.4,1.6,7.35,.8)){f.ms=1;sting(1);}}
  hint(22,!f.got&&P.x<1,'There is a light on in the bathroom.');}},
5:{pre(){lamps(0,0,.0,0,1.8);flk();U.rotT=.55;pics(i=>i%2?'pa4':null);if(!torch.on){torch.on=true;}},in(){Qd.note.show('n4');lay(false);S.tr=[];S.fd=0;W_.o.visible=false;setDoor('bath',0,9);W.doors.bath.v=0;},tick:follow},
6:{pre(){lamps(1.7,1.6,1.15,0,1.0);flk(.1,.1,.1);W.red=1;U.rotT=.8;U.wetT=.5;torch.on=false;pics('mother');},in(){Qd.note.show('n5');S.pass=S.pass||1;red();},tick:redTick},
7:{pre(){lamps(1.1,1.15,1);flk();W.red=0;U.rotT=0;U.wetT=0;U.rot.value=0;U.wet.value=0;pics(i=>i===8||i===5?null:'white');},in(){Qd.note.show('n3');torch.on=false;S.back=1;},
 tick(dt){const f=S.f;W.time-=dt*.35;if(!f.cr&&P.x>-.5&&P.z>8.3){f.cr=1;f.ct=0;P.lock=1;snd.stopAll(.05);snd.play('static',{id:'st',v:1.2,loop:true});}
  if(f.cr&&!f.dn){const t=f.ct+=dt;if(t<.9){FX.stat=clamp(t*1.4);FX.warp=t*.5;}else if(t<3.6){FX.fade=1;FX.stat=0;if(!f.s1){f.s1=1;snd.stop('st',.02);}}else{if(!f.s2){f.s2=1;FX.fade=0;FX.warp=0;lamps(0,.0,.0,0,1.);S.L.C=.35;snap();FL.C=.5;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);P.pitch=.0;A.x=P.x+fx*.62;A.z=P.z+fz*.62;ghost(A.x,A.z,0,{look:1,tilt:.2,twitch:.15});A.yaw=face();snd.play('breath',{v:.7});}
    A.yaw=face();if(t>5.2&&!f.s3){f.s3=1;FX.fade=1;sting(1);hide();}if(t>6.6){f.dn=1;P.lock=0;FX.fade=1;S.fadeTo=0;lamps(.8,.8,.9);snap();flk(.05);ambience();}}}}},
8:{pre(){lamps(.0,.30,.30,0,1.6);flk(0,.12,0);pics(null);W.time=8+59/60;U.rotT=.35;},in(){Qd.note.show('n6');W.nightGlow=1;torch.on=false;S.lock=1;ghost(-2.60,9.42,-PI/2,{headX:-.04,twitch:.12});S.n9=0;S.sus=0;},tick:last8}};
const quake=n=>{for(let i=0;i<n;i++)after(i*.45,()=>FX.shake=Math.max(FX.shake,.45));};
const hint=(t,c,s)=>{if(!c)return;S.ht=(S.ht||0)+S.dt;if(S.ht>t){S.ht=-40;say(s);}};
// ---- lap five: somebody walks when you walk
function follow(dt){const f=S.f,T=S.tr;const l=T.at(-1);if(!l||hyp(P.x-l[0],P.z-l[1])>.08)T.push([P.x,P.z]);if(T.length>400)T.shift();
 let d=0,i=T.length-1,b=T[i]||[P.x,P.z];const want=lerp(3.2,1.25,clamp(S.lt/22));for(;i>0&&d<want;i--){d+=hyp(T[i][0]-T[i-1][0],T[i][1]-T[i-1][1]);b=T[i-1];}
 if(d<.7)return;f.g=f.g||[...b];const m=hyp(b[0]-f.g[0],b[1]-f.g[1]),go=P.sp>.3||m>.35;f.lag=damp(f.lag||0,go?1:0,go?3:5,dt);const s=Math.min(m,1.7*f.lag*dt);if(m>1e-3){f.g[0]+=(b[0]-f.g[0])/m*s;f.g[1]+=(b[1]-f.g[1])/m*s;f.w=(f.w||0)+s;}
 if(f.w>.56&&!f.away){f.w=0;snd.play('foot'+(1+Math.random()*3|0),{v:.75,at:[f.g[0],.1,f.g[1]],ref:1.5,r:rnd(.85,1)});}
 f.br=(f.br??5)-dt;if(f.br<0&&P.sp<.2&&!f.away){f.br=rnd(5,8);snd.play('breath',{v:.6,at:[f.g[0],1.5,f.g[1]],ref:1});}
 const see=canSee(f.g[0],f.g[1],1.05);if(see&&!f.away&&!f.show){f.n=(f.n||0)+1;if(f.n>=2){f.show=1;f.st=0;ghost(f.g[0],f.g[1],0,{look:1,lean:.25,tilt:.15,twitch:2.5,jaw:.12});A.yaw=face();sting(1);f.away=1;}else{f.away=1;f.aw=0;for(let k=0;k<5;k++)after(.05+k*.13,()=>snd.play('foot'+(1+k%3),{v:.5-k*.08,at:[f.g[0]+Math.sin(P.yaw)*0,.1,f.g[1]],r:1.15}));}}
 if(f.show){f.st+=dt;A.yaw=face();torch.k*=f.st>.7?.4:1;if(f.st>.95){f.show=0;hide();torch.on=false;snd.play('pop',{v:.7});after(1.5,()=>{torch.on=true;snd.play('click',{v:.6});});f.aw=0;}}
 if(f.away&&!f.show){f.aw=(f.aw||0)+dt;if(f.aw>(f.n>=2?9:3)&&!see){f.away=0;f.g=null;S.tr=[[P.x,P.z]];}}
 if(!f.end&&P.x<-6.9){f.end=1;snd.play('whisper',{v:.8,at:[P.x+.7,1.5,P.z],ref:.8});}}
// ---- lap six: red, and it does not end
function red(){snd.play('dread',{loop:true,id:'dread',v:.9});for(const k in FL)FL[k]=.08;if(S.pass===1)ghost(.62,9.35,PI/2,{look:1,twitch:3,tilt:.2});if(S.pass===2)ghost(-5.05,9.35,0,{look:1,twitch:3.2,tilt:-.25,reach:.15});if(S.pass===3){ghost(-5.05,9.35,0,{look:0,headX:-.5,twitch:3});S.lock=1;}}
function redTick(dt){const f=S.f,d=hyp(P.x-A.x,P.z-A.z);S.fast=1;if(S.pass<3){if(A.vis&&(S.pass===1?P.z>5.9:P.x<-1.7)&&d<4.4){hide();snd.play('boom',{v:.9});FX.shake=.7;W.L.H=W.L.B=W.L.C=0;snd.play('giggle',{v:.4,at:[A.x,1,A.z]});}A.yaw=damp(A.yaw,A.yaw+wrap(face()-A.yaw),4,dt);return;}
 // third time round: the door ahead is shut, and she has started to walk
 if(!f.go&&P.z>8.6){f.go=1;f.gt=0;snd.play('scream',{v:.7,at:[-5,1.5,9.4],ref:3});FX.shake=.8;A.look=1;A.jaw=.6;after(.8,()=>{setDoor('start',1,1.4);S.exit='start';S.lock=0;W.keep=1;snd.play('slam',{v:.8,at:START,ref:5});say('Go back.',2.5);});}
 if(f.go){f.gt+=dt;S.L.B=.55;FL.B=.5;if(f.gt>6)S.L.C=.35;if(f.gt>7)S.L.H=.6;if(f.gt>1.1){A.reach=damp(A.reach,.9,2,dt);const L=P.z>8.3?[P.x,P.z]:A.z>8.6&&A.x<.55?[.85,9.1]:[P.x,P.z];const dx=L[0]-A.x,dz=L[1]-A.z,m=hyp(dx,dz)||1,sp=TUNE.chase*(1+.02*f.gt)*(d>6?1.5:1);A.sp=damp(A.sp,sp,3,dt);A.yaw+=wrap(Math.atan2(-dz,dx)-A.yaw)*(1-Math.exp(-6*dt));A.x+=dx/m*A.sp*dt;A.z+=dz/m*A.sp*dt;f.ft=(f.ft||0)+A.sp*dt;if(f.ft>.5){f.ft=0;snd.play('st_wet'+(1+Math.random()*3|0),{v:.8,at:[A.x,.1,A.z],ref:2});}}if(d<.72&&!S.got)caught();}}
// ---- the last lap: stand with her until it is nine
function last8(dt){const f=S.f,d=hyp(P.x-A.x,P.z-A.z);
 if(f.over){f.ot+=dt;const t=f.ot;A.look=damp(A.look,t>1.4?1:0,1.2,dt);A.yaw+=wrap(face()-A.yaw)*(1-Math.exp(-(t>.8?1.1:0)*dt));A.twitch=.05;S.L.B=lerp(.30,1.25,ss(2,7,t));S.L.C=lerp(.3,1.2,ss(2,7,t));S.L.H=ss(3,8,t);FL.B=0;U.rotT=0;if(t>3&&!f.a){f.a=1;say('You came home.',5);snd.play('music',{id:'music',v:.5,at:[-4.9,1.1,8.7]});}
  if(t>5.5&&!f.b){f.b=1;snd.play('lock',{v:.9,at:FRONT});setDoor('front',1,.35);snd.play('creak1',{v:.7,at:FRONT});}if(t>5.5)W.home=damp(W.home,1,.8,dt);if(t>7)A.fd=clamp(1-(t-7)/3);if(t>9.8)hide();
  if(t>12&&P.z<10&&!f.c){f.c=1;say('The front door is open.',4);}if(f.b&&P.z>11.25&&!f.go){f.go=1;P.lock=1;FX.flash=.4;S.white=1;after(2.6,()=>finish('Home by Nine','She only ever wanted to see you come through the door.'));}return;}
 const near=d<TUNE.near;A.headY=damp(A.headY,clamp(S.sus*1.1)*(P.x>A.x?-1:1)*1.2,3,dt);
 if(near){f.near=1;const mv=P.sp>.22?1.0:0,sp=mv*clamp(1.9-d*.55,.35,1.3)*(S.n9<1?.35:1);S.sus=clamp(S.sus+(sp>0?sp:-.35)*dt,0,1.2);S.nt=(S.nt||0)+dt;if(S.nt>(S.n9?2.5:1.4)&&P.sp<.25){S.nt=0;S.n9++;W.time=S.n9>=9?9:8+59/60+S.n9/9/60;snd.play('strike',{v:.85,at:[.33,1.7,6.55],ref:6,roll:.5});if(S.n9>=9){f.over=1;f.ot=0;}}}else S.sus=clamp(S.sus-dt*.3);
 if(S.n9===1&&!f.h){f.h=1;say('It is striking nine. Stand still.',4);}FX.ca=Math.max(FX.ca,S.sus*.5);A.twitch=.1+S.sus*3;if(S.sus>=TUNE.notice)caught();
 hint(14,!f.near,'She is at the window, watching for you. Go and stand with her.');}
// ---- being caught, waking up
function caught(){if(S.got)return;P.lock=2;S.got={t:0};S.caught++;snd.stopAll(.1);snd.play('scream',{v:1});snd.play('boom',{v:1});FX.flash=.6;A.vis=1;A.mirOnly=false;A.jaw=1;A.sp=0;}
function gotTick(dt){const g=S.got;if(!g)return;g.t+=dt;const f=facePos(),c=cam.position,dx=A.x-P.x,dz=A.z-P.z,l=hyp(dx,dz)||1,w=.50;A.x=damp(A.x,P.x+dx/l*w,14,dt);A.z=damp(A.z,P.z+dz/l*w,14,dt);A.yaw=face();A.look=1;A.reach=damp(A.reach,.75,8,dt);A.lean=damp(A.lean,.10,8,dt);A.jaw=1;P.yaw+=wrap(Math.atan2(-(f.x-c.x),-(f.z-c.z))-P.yaw)*(1-Math.exp(-14*dt));P.pitch=damp(P.pitch,Math.atan2(f.y-c.y,hyp(f.x-c.x,f.z-c.z)),14,dt);FX.shake=.9;FX.ca=1;if(g.t>.95)FX.fade=1;if(g.t>2.6){S.got=null;const L=S.loop,p=S.pass;begin(L,p);S.wakeT=1.6;snd.play('breath',{v:.4,r:1.25});}}
// ---- going round
function apply(n){S.loop=n;S.lt=0;S.f={};S.ht=0;S.lock=0;S.fast=0;S.q=S.q.filter(q=>q[2]);hide();A.fd=1;S.exit=n===7?'start':'end';W.keep=0;W.red=n===6?1:0;W_.o.visible=false;snd.stop('hum',.3);snd.stop('tap',.2);if(n!==6)snd.get('dread')?.vol(0,.5);LAP[n].in();S.env={};if(n>1)save();}
function lap(){return S.loop===6&&(S.pass||1)<3?6:Math.min(8,S.loop+1);}
function cross(dir){// dir 1: out by the last door, in by the first
 const n=lap();if(dir>0){const x=P.z-8.35,z=-(P.x+9.2);P.x=x;P.z=z;P.yaw+=PI/2;const vx=P.vz;P.vz=-P.vx;P.vx=vx;torch.q.premultiply(q0.setFromAxisAngle(up,PI/2));}else{const x=-9.2-P.z,z=P.x+8.35;P.x=x;P.z=z;P.yaw-=PI/2;const vx=-P.vz;P.vz=P.vx;P.vx=vx;torch.q.premultiply(q0.setFromAxisAngle(up,-PI/2));}
 if(S.loop===6&&n===6)S.pass=(S.pass||1)+1;S.from=dir;S.passd=1;W.keep=0;apply(n);snap();}
const q0=new THREE.Quaternion(),up=V(0,1,0);
function doors(dt){const e=S.exit==='end',d=e?(P.z>8.4?P.x+9.2:99):P.z<3?P.z:99,D=W.doors.start,inn=S.passd;
 if(!inn&&d<(e?1.45:1.25)&&D.to<1&&!W.keep){if(S.lock){S.rt=(S.rt||0)-dt;if(d<.72&&S.rt<=0&&P.sp<.5){S.rt=3.2;S.f.tried=1;snd.play('rattle',{v:.8,at:e?END:START});FX.shake=Math.max(FX.shake,.12);}}else{LAP[lap()].pre();if(e)Object.assign(W.L,{H:S.L.H});setDoor('start',1,1.0);snd.play(Math.random()<.5?'creak1':'creak2',{v:.6,at:e?END:START});}}
 if(S.passd){const away=S.from>0?P.z:P.x+9.2;if(away>1.5&&D.to>0){setDoor('start',0,3.4);after(.28,()=>{snd.play('slam',{v:.55,at:S.from>0?START:END,ref:2.5});FX.shake=Math.max(FX.shake,.2);});}if(D.v<=.01&&D.to===0)S.passd=0;}
 gate('end',[-9.3,8.4,-9.12,10],D.v<.42||S.passd&&S.from>0);gate('start',[0,-.06,1.7,.05],D.v<.42||S.passd&&S.from>0&&P.z>.16);
 if(P.x<-9.2&&P.z>8.4)cross(1);else if(P.z<0&&P.x>0)cross(-1);}
// a flashlight left on the edge of the basin
let laid=null;function lay(v){if(!laid){const g=hand.children[0];laid=new THREE.Group();const q=g.clone();q.children.filter(o=>o.geometry.type!=='CylinderGeometry').forEach(o=>q.remove(o));q.position.set(0,0,0);q.rotation.set(0,0,0);laid.add(q);laid.traverse(o=>{o.frustumCulled=false;o.userData={nosh:1};});laid.position.set(-2.33,.905,7.05);laid.rotation.set(0,-1.9,0,'YXZ');scene.add(laid);}laid.visible=v;}
// ---- start, title
export function init(){gate('bath',[-2.4,8.31,-1.4,8.43],true);gate('end',[-9.3,8.4,-9.12,10],true);gate('start',[0,-.06,1.7,.05],true);scene.add(cam);U.rotT=0;U.wetT=0;lay(false);}
function reset(){for(const k in S)if(!['mode','t','exp'].includes(k))delete S[k];Object.assign(S,{q:[],f:{},env:{},loop:1,lt:0,time:0,caught:0,sayT:0,exit:'end'});for(const k in W.doors){W.doors[k].v=W.doors[k].to=0;}Object.assign(W,{red:0,time:8+59/60,home:0,keep:0});flk();pics(null);Qd.note.show(null);W_.o.visible=false;FP.o.count=0;U.rot.value=U.wet.value=0;U.rotT=U.wetT=0;Object.assign(FX,{fade:0,ca:0,dof:0,red:0,stat:0,lid:0,warp:0,flash:0,shake:0});torch.on=false;torch.k=0;lay(false);hide();P.lock=0;P.vx=P.vz=0;P.pitch=-.03;say('');}
function begin(n,pass){const t=S.time,c=S.caught;reset();S.time=t;S.caught=c;S.mode='play';if(pass)S.pass=pass;torch.on=n===5;LAP[n].pre();if(n===8){P.x=-8.55;P.z=9.2;P.yaw=-PI/2;}else if(n===7){P.x=-8.5;P.z=9.2;P.yaw=-PI/2;}else{P.x=.85;P.z=.75;P.yaw=PI;}apply(n);snap();ambience();FX.fade=1;S.fadeTo=0;torch.q.setFromEuler(new THREE.Euler(0,P.yaw,0));if(n===6)red();}
export const go=(n,p)=>begin(n,p);
export function start(cont){S.time=0;S.caught=0;const s=cont&&store.get('save',null);if(s){S.time=s.time||0;S.caught=s.caught||0;}begin(s?clamp(s.loop|0,1,8):1,s&&s.loop===6?1:0);if(!s)store.set('save',null);}
function ambience(){snd.play('amb',{loop:true,id:'amb',v:.5,fade:3});snd.play('rain',{loop:true,id:'rain',v:.34,at:[.85,1.5,10],ref:2.6});snd.play('tick',{loop:true,id:'tick',v:.7,at:[.33,1.5,6.55],ref:1.1});snd.play('dread',{loop:true,id:'dread',v:0});snd.play('static',{loop:true,id:'rad',v:0,at:[-4.93,1.05,8.68],ref:.9});}
export function toTitle(){reset();S.mode='title';lamps(1,1,1);snap();}
function titleTick(dt){const t=S.t;FL.H=.12;FL.B=.05;P.x=.85;P.z=.9;wtick(dt,t,P.x);cam.position.set(.85+Math.sin(t*.13)*.03,1.55,.9);cam.rotation.set(-.035+Math.sin(t*.17)*.006,PI+Math.sin(t*.11)*.012,0,'YXZ');cam.updateMatrixWorld();FX.fade=damp(FX.fade,0,.8,dt);FX.expo=1.25;torch.k=0;torchPose(cam.position,cam.quaternion,dt);hand.visible=false;U.pA.value.w=0;const ph=t%15;if(ph>9&&ph<9.7)FL.H=1;ghost(.80,8.6,PI/2,{look:1,tilt:.12});A.vis=ph>9.35&&ph<12?1:0;if(ph>11.7&&ph<12.3)FL.H=1;ghostTick(dt,t);snd.ears(cam);}
function finish(h,p){S.mode='over';store.set('save',null);snd.stopAll(2);const m=Math.floor(S.time/60),c=S.caught;on.end(h,p,`${m} min ${Math.floor(S.time%60)} s. ${c?'She caught you '+c+(c===1?' time.':' times.'):'She never caught you.'}`);}
// ---- ten seconds with nothing new: point the way on, one corner at a time
const nh=nextHint({root:$('hud'),z:0});
function nextAt(){const f=S.f,n=S.loop,z=zone(P.x,P.z),exit=S.exit==='end'?END:START;let t=exit;
 if(n===2)t=!f.tried?exit:!f.open?null:!f.sl?[BATH[0],1.3,BATH[2]]:S.lock?null:exit;if(n===4)t=!f.got?[-2.33,.95,7.05]:f.free?exit:null;if(n===6&&(S.pass||1)>2)t=f.go?START:END;
 if(n===7&&f.cr&&!f.dn)t=null;if(n===8)t=f.over?f.b?FRONT:null:P.x>-1.4||!f.near?[A.x,1.4,A.z]:null;if(!t)return null;
 if(z==='bath'&&t!==BATH&&t[2]>8.4)return hyp(P.x+1.9,P.z-8.4)<.5?t:[-1.9,1.2,8.5];if(n===4&&!f.got&&z!=='bath'&&(z==='a1'?1:P.x>-1.2||P.x<-2.6||P.z>8.9))t=[-1.9,1.2,8.4];
 if(z==='a1'&&t[0]<-.5)return[.85,1.2,9.2];if(z==='a2'&&t[2]<4)return[.85,1.2,8.6];return t;}
const hintTick=dt=>{const f=S.f;nh.see(dt,cam,{key:[S.loop,S.pass,S.exit,f.tried,f.open,f.sl,f.got,f.free,f.go,f.b,f.dn].join(),target:nextAt,pause:P.lock||S.got||FX.fade>.5||S.passd});};
let beat=0,creakT=6,room='';
function mood(dt){const L=S.L;for(const k in L)W.L[k]=damp(W.L[k],L[k],S.loop===6&&S.pass<3?2.2:1.6,dt);U.rot.value=damp(U.rot.value,U.rotT||0,.5,dt);U.wet.value=damp(U.wet.value,U.wetT||0,.5,dt);
 const g=A.vis?clamp(1.4-hyp(P.x-A.x,P.z-A.z)/5):0,fear=clamp([0,0,.12,.2,.3,.5,.75,.1,.35][S.loop]+g*.5);U.amb.value=S.loop===6?.034:torch.k>.1?.008:.010;FX.vig=1.3;FX.sat=S.loop===6?1:.66;beat-=dt;if(fear>.45&&beat<0&&!S.f.cr){snd.beat(fear*.5);beat=lerp(1.2,.55,fear);}
 if(S.loop!==6)snd.get('dread')?.vol(fear*.55,.8);snd.get('rad')?.vol([0,0,0,.18,.28,.40,.7,0,.12][S.loop]||0,.8);W.sway=S.loop>4?1:0;
 creakT-=dt;if(creakT<0&&S.loop>1&&!S.f.cr&&!S.f.over){creakT=rnd(9,20);const a=Math.random(),p=[P.x+Math.sin(P.yaw)*3+rnd(-1,1),rnd(.2,2.3),P.z+Math.cos(P.yaw)*3];if(a<.5)snd.play('creak'+(Math.random()<.5?1:2),{v:.22,at:p,r:rnd(.55,.85),lp:1300});else if(a<.75&&S.loop>2)snd.play('foot'+(1+Math.random()*3|0),{v:.4,at:p,lp:700});else if(S.loop>3)snd.play('whisper',{v:.22,at:p});}
 // eyes get used to the dark
 const k=U.K.value,LP=U.LP.value;let q=0;for(let i=0;i<5;i++){const l=LP[i],d2=(l.x-P.x)**2+(l.z-P.z)**2;const z=(i===1)!==(zone(P.x,P.z)==='bath')?.12:1;q+=(k[i].x*.3+k[i].y*.6+k[i].z*.1)*z*(i===3?.7:1)/(1.6+d2*.30);}const e=clamp(1.75/(.62+q*1.5+torch.k*.55),1.0,2.05);S.exp=damp(S.exp,e,e>S.exp?.7:2.5,dt);FX.expo=S.exp*(S.loop===6?1.05:1);U.envK.value=1;}
function move(dt){let[mx,mz,run]=axes();if(P.lock){mx=mz=0;run=0;}const sp=run?TUNE.run:TUNE.walk*(S.fast?1.25:1),l=hyp(mx,mz),k=l>.05?1:0,s=Math.sin(P.yaw),c=Math.cos(P.yaw);P.vx=damp(P.vx,(mx*c+mz*s)*sp*k,8,dt);P.vz=damp(P.vz,(-mx*s+mz*c)*sp*k,8,dt);const ox=P.x,oz=P.z;P.x+=P.vx*dt;P.z+=P.vz*dt;push(P,.20);if(A.vis&&!A.mirOnly&&A.fd>.5&&!S.got){const dx=P.x-A.x,dz=P.z-A.z,d=hyp(dx,dz);if(d<.45&&d>.01){P.x=A.x+dx/d*.45;P.z=A.z+dz/d*.45;push(P,.20);}}
 P.sp=hyp(P.x-ox,P.z-oz)/Math.max(dt,1e-4);P.step+=P.sp*dt;P.bob+=P.sp*dt*4.3;if(P.step>(run?.92:.70)&&P.sp>.3){P.step=0;const b=zone(P.x,P.z)==='bath';snd.play((b?'st_tile':'st_wood')+(1+Math.random()*3|0),{v:run?.5:.30,r:rnd(.88,1.05)});}P.y=damp(P.y??floorY(P.x),P.z>8.3?floorY(P.x):0,14,dt);if(Math.abs(P.y-(P.z>8.3?floorY(P.x):0))>.3)P.y=P.z>8.3?floorY(P.x):0;}
function view(dt){const b=Math.min(1,P.sp/1.6),k=FX.shake*(opt.flash?1:.5),i=S.time,w=S.wakeT>0?ss(0,1.6,S.wakeT):0;cam.position.set(P.x+Math.cos(P.yaw)*Math.sin(P.bob*.5)*.010*b,(P.y||0)+.004+TUNE.eye-w*1.2+Math.abs(Math.cos(P.bob*.5))*.018*b-.009*b+Math.sin(i*1.35)*.004,P.z-Math.sin(P.yaw)*Math.sin(P.bob*.5)*.010*b);cam.rotation.set(P.pitch+Math.sin(i*.9)*.0025+(k?rnd(-k,k)*.022:0),P.yaw+Math.sin(i*.6)*.003+(k?rnd(-k,k)*.022:0),Math.sin(P.bob*.5)*.003*b+(k?rnd(-k,k)*.02:0)+w*.5,'YXZ');const z=IN.zoom&&!P.lock?1:0;S.z=damp(S.z||0,z,6,dt);const f=(innerWidth>innerHeight?66:80)*lerp(1,TUNE.zoom,S.z);if(Math.abs(f-cam.fov)>.01){cam.fov=f;cam.updateProjectionMatrix();}cam.updateMatrixWorld();
 if(S.wakeT>0)S.wakeT-=dt;FX.shake=damp(FX.shake,0,4.5,dt);FX.ca=damp(FX.ca,0,2.2,dt);FX.flash=S.white?damp(FX.flash,1.2,1.4,dt):damp(FX.flash,0,9,dt);if(S.fadeTo!==undefined&&!S.got&&!(S.f.cr&&!S.f.dn))FX.fade=damp(FX.fade,S.fadeTo,S.fadeTo?2.2:1.3,dt);if(FX.fade<.004)FX.fade=0;}
export function tick(dt){S.t+=dt;S.dt=dt;if(S.mode==='title')return titleTick(dt);if(S.mode==='over')return;S.time+=dt;S.lt+=dt;for(let i=0;i<S.q.length;i++)if(S.q[i][0]<=S.time){const f=S.q.splice(i--,1)[0][1];f();}
 if(S.sayT>0&&(S.sayT-=dt)<=0)$('say').classList.remove('on');gate('bath',[-2.4,8.31,-1.4,8.43],W.doors.bath.v<.5);move(dt);doors(dt);if(!S.got)LAP[S.loop].tick?.(dt);gotTick(dt);mood(dt);W.nearStart=P.z<4&&P.x>0;wtick(dt,S.t,P.z>8.3?P.x:0);
 torch.k=damp(torch.k,torch.on?(A.vis&&S.loop===5?(Math.random()<.3?.3:.9):1):0,torch.on?18:26,dt);if(torch.k<.004)torch.k=0;view(dt);torchPose(cam.position,cam.quaternion,dt);const r=zone(P.x,P.z);if(r!==room){room=r;handRoom(r);}handTick(dt,torch.on||torch.k>.2,P.bob*.5,Math.min(1,P.sp/1.5));U.pA.value.set(P.x,(P.y||0)+.15,P.z,.17);ghostTick(dt,S.t);snd.ears(cam);S.envT=(S.envT||0)-dt;hintTick(dt);}
export function render(){const L=W.L,sig=[L.H,L.B,L.C,L.T].map(v=>Math.round(v*2.5)).join()+W.red+Math.round(W.home*2)+(W.doors.bath.v>.5),r=S.mode==='title'?'a1':room||'a1';if(S.env[r]!==sig&&(S.envT||0)<=0){captureEnv(r);S.env[r]=sig;S.envT=.8;}else for(const k in ENV)if(!S.env[k]&&S.t>.2){captureEnv(k);S.env[k]='-';break;}draw(S.t);}
