// looking round and holding on: drag or mouse to look, one thing to hold
import {$,clamp,PHONE,opt,hyp,wrap} from './util.js';
export const IN={wind:false},G={on:false,paused:false,touch:PHONE},E={yaw:0,pitch:-.04,lock:0,turn:0};export const hooks={pause(){}};
const cv=$('c'),K={},H=new Set();let locked=false;
const upd=()=>{IN.wind=H.size>0||!!K.Space||!!K.KeyE;$('bWind').classList.toggle('dn',IN.wind);};
addEventListener('keydown',e=>{if(!G.on)return;if(!e.repeat&&(e.code==='Escape'||e.code==='KeyP'))hooks.pause();K[e.code]=1;upd();if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{K[e.code]=0;upd();});export const clear=()=>{for(const k in K)K[k]=0;H.clear();L=null;upd();};addEventListener('blur',clear);addEventListener('contextmenu',e=>e.preventDefault());
export function grab(){if(G.touch||locked)return;try{cv.requestPointerLock?.()?.catch?.(()=>{});}catch{}}export const release=()=>{try{document.exitPointerLock?.();}catch{}};
document.addEventListener('pointerlockchange',()=>{const w=locked;locked=document.pointerLockElement===cv;if(w&&!locked){H.delete('m');upd();if(G.on&&!G.paused)hooks.pause();}});
addEventListener('mousemove',e=>{if(G.touch||!G.on||G.paused||!(locked||e.buttons))return;look(e.movementX*.0022,e.movementY*.0020);});
addEventListener('padlook',e=>{if(G.on&&!G.paused)look(e.dx*.0022,e.dy*.002);});
function look(x,y){if(E.lock)return;const k=[.7,1,1.5][opt.look];E.yaw=wrap(E.yaw-x*k);E.pitch=clamp(E.pitch-y*k,-1.1,1.0);E.turn+=Math.abs(x*k)+Math.abs(y*k);}
let L=null;const setTouch=()=>{G.touch=true;document.body.classList.add('touch');};if(PHONE)setTouch();
const start=e=>({id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()});
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){if(!G.on||G.paused)return;if(!locked)grab();else if(e.button===0){H.add('m');upd();}return;}setTouch();e.preventDefault();if(!G.on)return;try{cv.setPointerCapture(e.pointerId);}catch{}if(!L)L=start(e);});
addEventListener('mouseup',()=>{H.delete('m');upd();});
function sw(o,e){const n=performance.now(),x=e.clientX-o.x,y=e.clientY-o.y,v=hyp(x,y)/Math.max(4,n-o.t);o.t=n;o.x=e.clientX;o.y=e.clientY;const k=1+clamp((v-.35)*.9,0,1.2);look(x*.0062*k,y*.0048*k);}
cv.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'&&L?.id===e.pointerId)sw(L,e);});for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,e=>{if(L?.id===e.pointerId)L=null;});
{const b=$('bWind');let o=null;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.pointerType!=='mouse')setTouch();if(!G.on)return;H.add('b');upd();try{b.setPointerCapture(e.pointerId);}catch{}o=start(e);});b.addEventListener('pointermove',e=>{if(o?.id===e.pointerId)sw(o,e);});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>{o=null;H.delete('b');upd();});}
$('bPause').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();hooks.pause();});
export function keysLook(dt){const x=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),y=(K.ArrowDown||K.KeyS?1:0)-(K.ArrowUp||K.KeyW?1:0);if(x||y)look(x*dt*1.9,y*dt*1.3);}
