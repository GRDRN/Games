// Keyboard, touch and up to two controllers, turned into the same two things: a fight pad and menu presses.
import {blankPad} from './sim.js';import {wake} from './snd.js';
const $=s=>document.querySelector(s),K={},T={mx:0,my:0,guard:false,low:false,q:[]};
export const IN={kind:matchMedia('(pointer:coarse)').matches?'touch':'keys',menu:[],pads:0,used:0};
const seen=k=>{if(IN.kind!==k){IN.kind=k;document.body.dataset.kind=k}};document.body.dataset.kind=IN.kind;
const PK={KeyJ:'jab',KeyI:'cross',KeyK:'hook',KeyL:'upper'};let kq=[];
const MK={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Enter:'ok',Space:'ok',KeyK:'ok',Escape:'pause',KeyP:'pause',Backspace:'back',KeyL:'back'};
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.metaKey||e.ctrlKey||e.altKey)return;wake();if(MK[e.code]||PK[e.code]||e.code.startsWith('Shift'))e.preventDefault();seen('keys');if(!e.repeat){if(PK[e.code])kq.push(PK[e.code]);IN.used++}if(MK[e.code]&&(!e.repeat||/up|down|left|right/.test(MK[e.code])))IN.menu.push(MK[e.code]);K[e.code]=true});
addEventListener('keyup',e=>{K[e.code]=false});addEventListener('blur',()=>{for(const k in K)K[k]=false;T.mx=T.my=0;T.guard=false});
// ---- touch
export function touch(){
 const st=$('#stick'),nub=$('#nub');let id=null;
 const mv=e=>{const r=st.getBoundingClientRect(),h=r.width/2;let x=(e.clientX-r.left-h)/h,y=(e.clientY-r.top-h)/h;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}T.mx=Math.abs(x)<.22?0:x;T.my=Math.abs(y)<.30?0:-y;nub.style.transform=`translate(${x*h*.55}px,${y*h*.55}px)`};
 const up=e=>{if(e.pointerId!==id)return;id=null;T.mx=T.my=0;nub.style.transform=''};
 const zone=$('#left');zone.addEventListener('pointerdown',e=>{if(id!==null)return;wake();seen('touch');IN.used++;id=e.pointerId;try{zone.setPointerCapture(id)}catch(x){}mv(e);e.preventDefault()});
 zone.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e)});for(const n of['pointerup','pointercancel','lostpointercapture'])zone.addEventListener(n,up);
 for(const b of document.querySelectorAll('[data-p]'))b.addEventListener('pointerdown',e=>{wake();seen('touch');IN.used++;T.q.push(b.dataset.p);b.classList.add('on');setTimeout(()=>b.classList.remove('on'),90);e.preventDefault()});
 const g=$('#guard');let gid=null;g.addEventListener('pointerdown',e=>{wake();IN.used++;gid=e.pointerId;try{g.setPointerCapture(gid)}catch(x){}T.guard=true;g.classList.add('on');e.preventDefault()});for(const n of['pointerup','pointercancel','lostpointercapture'])g.addEventListener(n,e=>{if(e.pointerId===gid){gid=null;T.guard=false;g.classList.remove('on')}});
 const lo=$('#low');lo.addEventListener('pointerdown',e=>{wake();IN.used++;T.low=!T.low;paintLow();e.preventDefault()});
 $('#pz').addEventListener('pointerdown',e=>{IN.menu.push('pause');e.preventDefault()});
 const paintLow=()=>{lo.classList.toggle('on',T.low);lo.querySelector('b').textContent=T.low?'BODY':'HEAD';lo.setAttribute('aria-pressed',T.low)};touch.reset=()=>{T.low=false;T.guard=gid!==null;T.q.length=0;kq.length=0;paintLow()};
 document.addEventListener('contextmenu',e=>e.preventDefault())}
// ---- controllers: index 0 is player one unless the keyboard or the screen is in use
const was=[{},{}],rep=[0,0];let pq=[[],[]],ps=[null,null];
export function poll(dt,two){let l=[];try{l=[...(navigator.getGamepads?navigator.getGamepads():[])].filter(p=>p&&p.connected&&(p.mapping==='standard'||p.buttons.length>=12))}catch(e){}IN.pads=l.length;ps=[null,null];
 l.slice(0,2).forEach((p,i)=>{const pl=two&&l.length===1?1:i;const b=n=>!!(p.buttons[n]&&(p.buttons[n].pressed||p.buttons[n].value>.4)),w=was[i];let x=p.axes[0]||0,y=p.axes[1]||0;if(Math.abs(x)<.25)x=0;if(Math.abs(y)<.3)y=0;if(b(14))x=-1;if(b(15))x=1;if(b(12))y=-1;if(b(13))y=1;
  const now={0:b(0),1:b(1),2:b(2),3:b(3),9:b(9),u:y<-.55,d:y>.55,l:x<-.55,r:x>.55,ry:(p.axes[3]||0)>.6,rb:Math.abs(p.axes[2]||0)>.6};const hit=k=>now[k]&&!w[k];
  if(Object.keys(now).some(hit)){if(pl===0||!two)seen('pad');IN.used++;wake()}
  if(hit(2))pq[pl].push('jab');if(hit(3))pq[pl].push('cross');if(hit(0))pq[pl].push('hook');if(hit(1))pq[pl].push('upper');
  rep[i]-=dt;for(const[k,n]of[['u','up'],['d','down'],['l','left'],['r','right']]){if(hit(k)){IN.menu.push(n);rep[i]=.38}else if(now[k]&&rep[i]<=0){IN.menu.push(n);rep[i]=.13}}
  if(hit(0))IN.menu.push('ok');if(hit(1))IN.menu.push('back');if(hit(9))IN.menu.push('pause');
  ps[pl]={mx:x,my:-y,guard:b(5)||b(7),low:b(4)||b(6),duck:now.ry,back:now.rb,p};was[i]=now})}
let dk=0;
export function pads(two){const a=blankPad(),b=blankPad();
 const kx=(K.ArrowRight||K.KeyD?1:0)-(K.ArrowLeft||K.KeyA?1:0),ky=(K.ArrowUp||K.KeyW?1:0)-(K.ArrowDown||K.KeyS?1:0);
 a.mx=kx||T.mx;a.my=ky||T.my;a.guard=!!K.Space||T.guard;a.low=!!(K.ShiftLeft||K.ShiftRight||K.KeyU)||T.low;const q=[...kq,...T.q];kq=[];T.q=[];a.all=q;
 if(ps[0]){const p=ps[0];a.mx=a.mx||p.mx;a.my=a.my||p.my;a.guard=a.guard||p.guard;a.low=a.low||p.low;a.duck=p.duck;a.back=p.back;a.all=a.all.concat(pq[0])}
 if(two&&ps[1]){Object.assign(b,{mx:-ps[1].mx,my:ps[1].my,guard:ps[1].guard,low:ps[1].low,duck:ps[1].duck,back:ps[1].back});b.all=pq[1]}else b.all=[];pq=[[],[]];
 for(const c of[a,b]){c.punch=c.all.length?c.all[c.all.length-1]:null;c.taps=c.all.length;if(c.guard&&c.my<-.6)c.duck=true;if(c.guard&&c.mx<-.6)c.back=true;if(c.guard)c.my=0}
 // a held duck or lean counts once each time
 for(const[i,c]of[[0,a],[1,b]]){const h=c.duck||c.back;c.hold=h;if(h&&held[i])c.duck=c.back=false;held[i]=h}return[a,b]}
const held=[false,false];
export function rumble(i,s,ms){const p=ps[i]&&ps[i].p;try{p&&p.vibrationActuator&&p.vibrationActuator.playEffect('dual-rumble',{duration:ms,strongMagnitude:s,weakMagnitude:s*.7})}catch(e){}}
export const NAMES={keys:{jab:'J',cross:'I',hook:'K',upper:'L',low:'SHIFT',guard:'SPACE',ok:'ENTER',move:'ARROWS'},pad:{jab:'SQUARE',cross:'TRIANGLE',hook:'CROSS',upper:'CIRCLE',low:'L1',guard:'R1',ok:'CROSS',move:'LEFT STICK'},touch:{jab:'JAB',cross:'STRAIGHT',hook:'HOOK',upper:'UPPER',low:'HEAD/BODY',guard:'GUARD',ok:'TAP',move:'THE STICK'}};
export const nm=k=>NAMES[IN.kind][k];
