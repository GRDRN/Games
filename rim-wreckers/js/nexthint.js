// The "what next" pointer as the games use it: the shared hint.js plus one on/off switch kept for every game,
// a camera helper, and hiding by itself while a game is paused. Notes: /mnt/project-files/scripts/hints/
import {makeHint} from './hint.js';
const KEY='grdrn-point-the-way',m=new Array(16),read=()=>{try{return localStorage.getItem(KEY)!=='off';}catch{return true;}};
export function nextHint(o={}){
 const H=makeHint(o),tick=H.tick;let on=read(),at=0;
 Object.defineProperty(H,'on',{get:()=>on,set(v){on=!!v;try{localStorage.setItem(KEY,on?'on':'off');}catch{}}});
 H.label=()=>on?'On':'Off';
 H.tick=(dt,q)=>{at=performance.now();if(H.el.style.visibility)H.el.style.visibility='';tick(dt,q);};
 // a game's own rules for svg drawings must not repaint it
 for(const e of H.el.querySelectorAll('*'))for(const k of['fill','stroke','stroke-width','stroke-opacity','stroke-linecap','stroke-linejoin','stroke-dasharray','paint-order','font-size','font-family','font-weight','text-anchor'])e.style.setProperty(k,e.getAttribute(k)??(k==='stroke'?'none':''));
 // getting nearer to the thing is getting somewhere: the clock starts over, and a ring you are already walking toward goes away (a side arrow stays)
 const step=(o.step||2.5)/(o.scale||1);let bk=null,bd=1e9,bt=0;
 const nearer=(dt,q)=>{if((bt-=dt)>0||q.pause||!q.key)return;bt=.4;const t=typeof q.target==='function'?q.target():q.target;if(!Array.isArray(t))return;const d=Math.hypot(t[0]-q.from[0],t[1]-q.from[1],t[2]-q.from[2]);
  if(q.key!==bk){bk=q.key;bd=d;}else if(d<bd-step){bd=d;if(!H.shown||H.mode==='ring')H.progress();}};
 // is this spot in plain view? For games where a ring on what you can see would only be in the way
 H.inView=p=>{const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15],x=m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],y=m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13];return w>.05&&Math.abs(x/w)<.94&&Math.abs(y/w)<.94;};
 // cam: a three.js camera whose matrices are up to date
 H.see=(dt,cam,q)=>{const a=cam.projectionMatrix.elements,b=cam.matrixWorldInverse.elements,e=cam.matrixWorld.elements;for(let i=0;i<4;i++)for(let j=0;j<4;j++)m[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];q={matrix:m,from:[e[12],e[13],e[14]],...q};nearer(dt,q);H.tick(dt,q);};
 // a paused game stops calling tick: don't leave the pointer lying over its menu
 setInterval(()=>{if(!window.__manual&&at&&performance.now()-at>350)H.el.style.visibility='hidden';},200);
 window.__hint=H;return H;}
// the same for a spot on the page: gives it back only when it is off the screen
export const offPage=p=>p&&p.x>8&&p.x<innerWidth-8&&p.y>8&&p.y<innerHeight-8?null:p;
// closest of several places to the player: near([[x,y,z],...],x,z)
export const near=(l,x,z)=>{let b=null,d=1e9;for(const p of l){if(!p)continue;const k=(p[0]-x)**2+(p[2]-z)**2;if(k<d){d=k;b=p;}}return b;};
// the on/off button for a game's own settings list
export function hintButton(){const b=document.createElement('button');b.type='button';b.textContent=window.__hint?.label()??'On';b.onclick=e=>{e.preventDefault();const h=window.__hint;if(!h)return;h.on=!h.on;b.textContent=h.label();};return b;}
// the same switch for the games whose settings are rows of <div class="seg"> buttons; opt is the game's own options object
export function hintSeg(opt){const l=[...document.querySelectorAll('.seg')].at(-1),row=l?.parentElement;if(!row||document.querySelector('[data-o=pointway]'))return;
 const r=row.cloneNode(false),s=document.createElement('span'),g=l.cloneNode(false);r.removeAttribute('id');g.removeAttribute('id');g.dataset.o='pointway';s.textContent='Point the way after 10 seconds';s.className=row.firstElementChild!==l?row.firstElementChild.className:'';
 const h=window.__hint,set=v=>{h.on=v;opt.pointway=v;for(const b of g.children){const y=b.dataset.v===String(v);b.classList.toggle('on',y);b.classList.toggle('sel',y);b.setAttribute('aria-pressed',y);}};
 for(const[t,v]of[['On',true],['Off',false]]){const b=document.createElement('button');b.type='button';b.textContent=t;b.dataset.v=v;b.onclick=()=>set(v);g.append(b);}
 r.append(s,g);row.after(r);set(h.on);}
// the same switch as one button, dressed like a button the menu already has and put after it
export function hintToggle(like,after=like){if(!like)return;const b=like.cloneNode(false),h=window.__hint,t=()=>{b.textContent='Point the way: '+(h.on?'on':'off');};b.removeAttribute('id');for(const k of Object.keys(b.dataset))delete b.dataset[k];b.disabled=false;b.hidden=false;b.type='button';b.onclick=e=>{e.preventDefault();e.stopPropagation();h.on=!h.on;t();};t();after.after(b);return b;}
// walking toward it counts as getting somewhere: a number that changes each time the player gets `step` closer than ever before
export function closer(step=10){let id=null,best=1e9;return(k,d)=>{if(k!==id){id=k;best=1e9;}if(d<best-step||best===1e9)best=d;return k+'@'+Math.round(best);};}
// games made of buttons and cards: after ten seconds without a tap or a key, ring what pick() returns (an element, {x,y} on the page or null)
export function idleHint(pick,o={}){const h=nextHint({z:60,...o});let n=0,p=0;const go=()=>{n++;h.progress();};for(const e of['pointerdown','keydown','wheel'])addEventListener(e,go,{capture:true,passive:true});
 const f=t=>{const dt=Math.min(.5,(t-p)/1000);p=t;if(!window.__manual)h.tick(dt,{key:'n'+n,target:()=>{const e=pick();return e&&(!e.getBoundingClientRect||e.isConnected&&e.offsetWidth)?e:null;}});requestAnimationFrame(f);};requestAnimationFrame(f);h.step=dt=>h.tick(dt,{key:'n'+n,target:pick});return h;}
// the first of these selectors that is on the page, can be seen and isn't greyed out
export const firstOf=(...l)=>{for(const s of l)for(const e of document.querySelectorAll(s))if(e.offsetWidth&&!e.disabled&&getComputedStyle(e).visibility!=='hidden')return e;return null;};
