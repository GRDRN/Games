// walking and looking: keys and mouse, or a stick that stays put and a free thumb that turns the view
import {$,clamp,PHONE,opt,hyp} from './util.js';
export const IN={mx:0,mz:0,run:0,use:0,light:0,list:0,hold:0},K={},G={on:false,paused:false,touch:PHONE,seat:false};export const P={x:3.3,z:1.0,yaw:0,pitch:0,vx:0,vz:0,sp:0,bob:0,step:0,lock:0,still:0,turn:0,dead:0};
const cv=$('c');let locked=false;export const hooks={pause(){},tap(){},drag(){}};
addEventListener('keydown',e=>{K[e.code]=1;if(!G.on)return;if(!e.repeat){if(e.code==='Escape'||e.code==='KeyP')hooks.pause();if(e.code==='KeyE'||e.code==='Enter')IN.use=1;if(e.code==='Digit1')hooks.key?.(0);if(e.code==='Digit2')hooks.key?.(1);if(e.code==='Digit3')hooks.key?.(2);if(e.code==='KeyF')IN.light=1;if(e.code==='Tab'||e.code==='KeyL')IN.list=1;}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>K[e.code]=0);const clear=()=>{for(const k in K)K[k]=0;T.s=T.l=null;IN.mx=IN.mz=IN.run=IN.hold=0;knob(0,0);};addEventListener('blur',()=>clear());addEventListener('contextmenu',e=>e.preventDefault());
export function grab(){if(G.touch||locked||G.seat)return;try{cv.requestPointerLock?.()?.catch?.(()=>{});}catch{}}export const release=()=>{try{document.exitPointerLock?.();}catch{}};
document.addEventListener('pointerlockchange',()=>{const w=locked;locked=document.pointerLockElement===cv;if(w&&!locked&&G.on&&!G.paused&&!G.seat)hooks.pause();});
addEventListener('mousemove',e=>{if(G.touch||!G.on||G.paused||!(locked||e.buttons))return;if(!locked)hooks.drag(e.movementX,e.movementY);look(e.movementX*.0022,e.movementY*.0020);});
addEventListener('padlook',e=>{if(G.on&&!G.paused){hooks.drag(e.dx,e.dy);look(e.dx*.0022,e.dy*.002);}});
function look(x,y){if(P.lock)return;const k=[.7,1,1.5][opt.look];P.yaw-=x*k;P.pitch=clamp(P.pitch-y*k,-1.35,1.35);P.turn+=Math.abs(x*k)+Math.abs(y*k);}
let tp=null;addEventListener('mouseup',e=>{if(tp&&hyp(e.clientX-tp.x,e.clientY-tp.y)<9&&e.target===cv)hooks.tap(e.clientX,e.clientY);tp=null;});const T={s:null,l:null},stick=$('stick'),knob=(x,y)=>{$('knob').style.transform=`translate(${x}px,${y}px)`;};
const setTouch=()=>{if(!G.touch){G.touch=true;}document.body.classList.add('touch');};if(PHONE)setTouch();
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){if(G.touch&&PHONE)return;if(!G.on||G.paused)return;if(G.seat){tp={x:e.clientX,y:e.clientY,t:performance.now()};return;}if(!locked)grab();if(e.button===0&&locked)IN.use=1;if(e.button===2)IN.light=1;return;}
 setTouch();e.preventDefault();if(!G.on)return;try{cv.setPointerCapture(e.pointerId);}catch{}const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 if(!G.seat&&!T.s&&hyp(e.clientX-cx,e.clientY-cy)<r.width*.95){T.s={id:e.pointerId,x:cx,y:cy};mv(e);}else if(!T.l)T.l={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now(),x0:e.clientX,y0:e.clientY,t0:performance.now(),m:0};});
function mv(e){let x=e.clientX-T.s.x,y=e.clientY-T.s.y;const l=hyp(x,y),m=46;IN.run=l>m*1.6&&y<-l*.55?1:0;stick.classList.toggle('run',!!IN.run);if(l>m){x*=m/l;y*=m/l;}IN.mx=Math.abs(x)<5?0:x/m;IN.mz=Math.abs(y)<5?0:y/m;knob(x,y);}
function sw(o,e){const n=performance.now(),x=e.clientX-o.x,y=e.clientY-o.y,v=hyp(x,y)/Math.max(4,n-o.t);o.t=n;o.x=e.clientX;o.y=e.clientY;const k=1+clamp((v-.35)*.9,0,1.2);o.m=(o.m||0)+hyp(x,y);hooks.drag(x,y);look(x*.0060*k,y*.0048*k);}
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')return;if(T.s?.id===e.pointerId)mv(e);else if(T.l?.id===e.pointerId)sw(T.l,e);});
const up=e=>{if(T.s?.id===e.pointerId){T.s=null;IN.mx=IN.mz=IN.run=0;stick.classList.remove('run');knob(0,0);}if(T.l?.id===e.pointerId){const l=T.l;T.l=null;if(e.type==='pointerup'&&l.m<12&&performance.now()-l.t0<600)hooks.tap(l.x0,l.y0);}};for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,up);
// a press works at once; a drag that starts on a button also turns the view
for(const[id,k]of[['bUse','use'],['bLight','light'],['bList','list']]){const b=$(id);let o=null;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.pointerType!=='mouse')setTouch();if(!G.on)return;IN[k]=1;if(k==='use')IN.hold=1;try{b.setPointerCapture(e.pointerId);}catch{}o={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};b.classList.add('dn');});b.addEventListener('pointermove',e=>{if(o?.id===e.pointerId)sw(o,e);});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{o=null;if(k==='use')IN.hold=0;b.classList.remove('dn');});}
$('bPause').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hooks.pause();});
export const resetCtl=clear;
export const axes=()=>{let mx=IN.mx+(window.PAD?.x||0)+(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),mz=IN.mz+(window.PAD?.y||0)+(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);const l=hyp(mx,mz);if(l>1){mx/=l;mz/=l;}return[mx,mz,(IN.run||K.ShiftLeft||K.ShiftRight)&&l>.6];};

export const holding=()=>IN.hold||K.KeyE||K.Space;
