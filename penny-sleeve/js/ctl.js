// Walking and looking: keys and mouse, or a stick that never moves and a free thumb that turns the view.
import{$,clamp,PHONE,opt,hyp}from'./util.js';
export const IN={mx:0,mz:0,use:0,alt:0,third:0,hold:0,run:0},K={},G={on:false,touch:PHONE,till:false},P={x:3.2,z:6.6,yaw:0,pitch:-.12,v:0,bob:0,look:0};
export const hooks={esc(){},tap(){},key(){}};const cv=$('c');let locked=false;
export function grab(){if(G.touch||locked||G.till||!G.on)return;try{cv.requestPointerLock?.()?.catch?.(()=>{});}catch{}}export const release=()=>{try{if(document.pointerLockElement)document.exitPointerLock();}catch{}};
export const isLocked=()=>locked;
document.addEventListener('pointerlockchange',()=>{const w=locked;locked=document.pointerLockElement===cv;if(w&&!locked&&G.on&&!G.till&&!G.letgo)hooks.esc();G.letgo=0;});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;K[e.code]=1;if(e.repeat)return;if(hooks.key(e.code))return e.preventDefault();if(!G.on)return;if(e.code==='KeyE'||e.code==='Enter'||e.code==='Space'){IN.use=1;IN.hold=1;e.preventDefault();}if(e.code==='KeyQ')IN.alt=1;if(e.code==='KeyR')IN.third=1;});
addEventListener('keyup',e=>{K[e.code]=0;if(['KeyE','Enter','Space'].includes(e.code))IN.hold=0;});
export const clear=()=>{for(const k in K)K[k]=0;T.s=T.l=null;IN.mx=IN.mz=IN.run=IN.hold=IN.use=IN.alt=IN.third=0;knob(0,0);};addEventListener('blur',()=>clear());addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(G.touch||!G.on||!(locked||e.buttons&1&&e.target===cv))return;if(!locked)moved+=Math.abs(e.movementX)+Math.abs(e.movementY);look(e.movementX*.0022,e.movementY*.0020);});let moved=0;
addEventListener('padlook',e=>{if(G.on)look(e.dx*.0022,e.dy*.002);});
function look(x,y){const k=[.65,1,1.5][opt.look]*(G.till?.4:1);P.yaw-=x*k;P.pitch=clamp(P.pitch-y*k,-1.3,1.3);P.look+=Math.abs(x)+Math.abs(y);}
const T={s:null,l:null},stick=$('stick'),knob=(x,y)=>{$('knob').style.transform=`translate(${x}px,${y}px)`;};
export const setTouch=()=>{G.touch=true;document.body.classList.add('touch');};if(PHONE)setTouch();
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'){if(!G.on||G.touch)return;moved=0;if(!locked){if(G.till){hooks.tap(e.clientX,e.clientY);return;}grab();if(!cv.requestPointerLock)IN.use=1;return;}if(e.button===0){IN.use=1;IN.hold=1;}if(e.button===2)IN.alt=1;return;}
  setTouch();e.preventDefault();if(!G.on)return;try{cv.setPointerCapture(e.pointerId);}catch{}const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  if(!G.till&&!T.s&&hyp(e.clientX-cx,e.clientY-cy)<r.width*.95){T.s={id:e.pointerId,x:cx,y:cy};mv(e);}else if(!T.l)T.l={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),t0:performance.now(),m:0};});
addEventListener('mouseup',()=>{IN.hold=0;});
function mv(e){let x=e.clientX-T.s.x,y=e.clientY-T.s.y;const l=hyp(x,y),m=44;IN.run=l>m*1.7&&y<-l*.5?1:0;if(l>m){x*=m/l;y*=m/l;}IN.mx=Math.abs(x)<5?0:x/m;IN.mz=Math.abs(y)<5?0:y/m;knob(x,y);}
function sw(o,e){const n=performance.now(),x=e.clientX-o.x,y=e.clientY-o.y,v=hyp(x,y)/Math.max(4,n-o.t);o.t=n;o.x=e.clientX;o.y=e.clientY;const k=1+clamp((v-.35)*.9,0,1.2);o.m=(o.m||0)+hyp(x,y);look(x*.0060*k,y*.0048*k);}
cv.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')return;if(T.s?.id===e.pointerId)mv(e);else if(T.l?.id===e.pointerId)sw(T.l,e);});
const up=e=>{if(T.s?.id===e.pointerId){T.s=null;IN.mx=IN.mz=IN.run=0;knob(0,0);}if(T.l?.id===e.pointerId){const l=T.l;T.l=null;if(e.type==='pointerup'&&l.m<12&&performance.now()-l.t0<500)hooks.tap(l.x0,l.y0);}};for(const k of['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,up);
// a button works the moment it is pressed; a drag that starts on it also turns the view
for(const[id,k]of[['bUse','use'],['bAlt','alt'],['bThird','third']]){const b=$(id);let o=null;b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(e.pointerType!=='mouse')setTouch();if(!G.on)return;IN[k]=1;if(k==='use')IN.hold=1;b.classList.add('dn');try{b.setPointerCapture(e.pointerId);}catch{}o={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};});
  b.addEventListener('pointermove',e=>{if(o?.id===e.pointerId&&e.pointerType!=='mouse')sw(o,e);});const off=e=>{if(o?.id===e.pointerId){o=null;b.classList.remove('dn');if(k==='use')IN.hold=0;}};for(const q of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(q,off);}
export const axes=()=>{let x=IN.mx+(window.PAD?.x||0)+(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),z=IN.mz+(window.PAD?.y||0)+(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);const l=hyp(x,z);if(l>1){x/=l;z/=l;}return[x,z,(IN.run||K.ShiftLeft||K.ShiftRight)&&l>.6];};
