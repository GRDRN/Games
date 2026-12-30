// Keyboard, touch and gamepad, all turned into the same few moves.
export const I={x:0,up:0,down:0,jump:0,dev:'key',on:{},P:{jump:0,throw:0,plant:0,pause:0,ok:0,back:0,nx:0,ny:0}};
const K={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'u',KeyW:'u',ArrowDown:'d',KeyS:'d',Space:'jump',KeyZ:'jump',KeyK:'jump',KeyX:'throw',KeyJ:'throw',KeyC:'plant',KeyL:'plant',KeyE:'plant',Escape:'pause',KeyP:'pause',Enter:'ok'};
const k={},pad={},t={x:0,y:0,jump:0};let last={};
const set=d=>{if(I.dev!==d){I.dev=d;document.body.dataset.dev=d;I.onDev&&I.onDev(d)}};
const press=a=>{if(a in I.P)I.P[a]=1;if(a==='jump')I.P.ok=1;if(a==='plant')I.P.back=1;if(a==='l')I.P.nx=-1;if(a==='r')I.P.nx=1;if(a==='u')I.P.ny=-1;if(a==='d')I.P.ny=1};
addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const a=K[e.code];if(!a)return;if(/INPUT|SELECT/.test(e.target.tagName)&&/Arrow|Space/.test(e.code))return;if(!(e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space')))e.preventDefault();if(e.repeat)return;set('key');if(e.target.tagName==='BUTTON'&&(e.code==='Enter'||e.code==='Space')){k[a]=1;return}k[a]=1;press(a)});
addEventListener('keyup',e=>{const a=K[e.code];if(a)k[a]=0});addEventListener('blur',()=>{for(const a in k)k[a]=0;t.x=t.y=t.jump=0});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch')set('touch');else if(I.dev==='touch'&&e.pointerType==='mouse')set('key')},true);
// PlayStation layout: Cross jumps, Square throws, Circle plants, Options pauses
const B={0:'jump',2:'throw',1:'plant',9:'pause',3:'throw',7:'throw',12:'u',13:'d',14:'l',15:'r'};
export function poll(){const g=[...(navigator.getGamepads?navigator.getGamepads():[])].find(q=>q&&q.connected&&q.buttons.length>=10);let gx=0,gy=0,gj=0;
  if(g){for(const i in B){const d=!!(g.buttons[i]&&g.buttons[i].pressed);if(d&&!last[i]){set('pad');I.padName=/xbox|xinput|045e/i.test(g.id)?'xb':'ps';press(B[i])}last[i]=d;if(d){const a=B[i];if(a==='l')gx=-1;if(a==='r')gx=1;if(a==='u')gy=-1;if(a==='d')gy=1;if(a==='jump')gj=1}}
    const x=g.axes[0]||0,y=g.axes[1]||0;if(Math.abs(x)>.3)gx=x;if(Math.abs(y)>.55)gy=y;if(Math.abs(x)>.5||Math.abs(y)>.55)set('pad');const sx=Math.abs(x)>.6?Math.sign(x):0,sy=Math.abs(y)>.6?Math.sign(y):0;if(sx&&sx!==last.sx)I.P.nx=sx;if(sy&&sy!==last.sy)I.P.ny=sy;last.sx=sx;last.sy=sy}
  I.x=(k.r?1:0)-(k.l?1:0)||gx||t.x;I.up=k.u||gy<-.5||t.y<-.55;I.down=k.d||gy>.5||t.y>.6;I.jump=!!(k.jump||gj||t.jump);return I}
export const take=a=>{const v=I.P[a];I.P[a]=0;return v};export const clear=()=>{for(const a in I.P)I.P[a]=0};
export function rumble(s,w,ms){if(I.dev!=='pad')return;try{const g=[...navigator.getGamepads()].find(q=>q);g&&g.vibrationActuator&&g.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:w}).catch(()=>{})}catch(e){}}
export function touch(root){const st=root.querySelector('#stick'),nb=st.firstElementChild;let id=null,r;
  const mv=e=>{const R=r.width/2,dx=(e.clientX-r.left-R)/R,dy=(e.clientY-r.top-r.height/2)/R,l=Math.hypot(dx,dy)||1,c=Math.min(1,l);t.x=Math.abs(dx)>.18?Math.max(-1,Math.min(1,dx*1.7)):0;t.y=Math.abs(dy)>Math.abs(dx)*.8?dy:0;nb.style.transform=`translate(${dx/l*c*R*.55}px,${dy/l*c*R*.55}px)`};
  const zone=root.querySelector('#zone');zone.addEventListener('pointerdown',e=>{if(id!==null)return;e.preventDefault();id=e.pointerId;r=st.getBoundingClientRect();try{zone.setPointerCapture(id)}catch(q){}mv(e)});zone.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});
  const up=e=>{if(e.pointerId===id){id=null;t.x=t.y=0;nb.style.transform=''}};for(const n of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(n,up);
  for(const b of root.querySelectorAll('[data-a]')){let p=null;b.addEventListener('pointerdown',e=>{e.preventDefault();p=e.pointerId;try{b.setPointerCapture(p)}catch(q){}b.classList.add('dn');press(b.dataset.a);I.P.ok=I.P.back=0;if(b.dataset.a==='jump')t.jump=1});const u=e=>{if(e.pointerId===p){p=null;b.classList.remove('dn');if(b.dataset.a==='jump')t.jump=0}};for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,u)}
  return()=>{id=null;t.x=t.y=t.jump=0;nb.style.transform='';root.querySelectorAll('.dn').forEach(b=>b.classList.remove('dn'))}}
