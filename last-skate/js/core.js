// Last Skate: helpers, saves, sound, controls, walls and path finding.
export const $=i=>document.getElementById(i),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),hyp=Math.hypot,damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const store={get(k,d){try{return JSON.parse(localStorage.getItem('lsk-'+k))??d;}catch{return d;}},set(k,v){try{localStorage.setItem('lsk-'+k,JSON.stringify(v));}catch{}}};
export const PHONE=window.__touch??matchMedia('(pointer:coarse)').matches;
export const opt=Object.assign({look:1,bright:1,vol:1,mus:1,flash:true,scare:true,refl:true,level:1},store.get('opt',{}));
export const saveOpt=()=>store.set('opt',opt);
export const snd=(()=>{let A=null,out,verb;const buf={},live={},wait={};
  const load=n=>wait[n]||(wait[n]=fetch('a/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>A.decodeAudioData(b)).then(b=>buf[n]=b).catch(()=>null));
  const S={get ctx(){return A;},init(){if(A){if(A.state!=='running')A.resume?.();return;}try{A=new(window.AudioContext||window.webkitAudioContext)();}catch{return;}
      out=A.createGain();out.gain.value=opt.vol;const c=A.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;out.connect(c);c.connect(A.destination);
      verb=A.createConvolver();const n=A.sampleRate*1.8|0,b=A.createBuffer(2,n,A.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);}verb.buffer=b;S.wet=A.createGain();S.wet.gain.value=.12;verb.connect(S.wet);S.wet.connect(out);
      },
    vol(){if(out)out.gain.value=opt.vol;},mute(m){if(A)m?A.suspend():A.resume();},load:L=>A?Promise.all(L.map(load)):Promise.resolve(),dur:n=>buf[n]?.duration||0,
    // o: v volume, r rate, at [x,y,z] position, loop, id (to change or stop it later), dry
    play(n,o={}){if(!A)return null;if(!buf[n]){if(o.late)return null;load(n).then(()=>{if(o.loop&&o.id&&live[o.id]==='wait'){live[o.id]=null;S.play(n,Object.assign({late:1},o));}else if(!o.loop)S.play(n,Object.assign({late:1},o));});if(o.id&&o.loop)live[o.id]='wait';return null;}if(o.id&&o.loop&&live[o.id]&&live[o.id]!=='wait')return live[o.id];
      const s=A.createBufferSource(),g=A.createGain();s.buffer=buf[n];s.loop=!!o.loop;s.playbackRate.value=o.r||1;g.gain.value=o.fade?0:(o.v??1);if(o.fade)g.gain.linearRampToValueAtTime(o.v??1,A.currentTime+o.fade);s.connect(g);let p=null,l=g;
      if(o.at){p=A.createPanner();p.panningModel='HRTF';p.distanceModel='inverse';p.refDistance=o.ref||2.2;p.rolloffFactor=o.roll||1.3;p.maxDistance=80;S.put(p,o.at);g.connect(p);l=p;}l.connect(out);if(!o.dry)l.connect(verb);
      s.start(0,o.loop&&!o.at?Math.random()*s.buffer.duration*.5:o.off||0);const h={s,g,p,n,stop(f=.25){try{g.gain.cancelScheduledValues(A.currentTime);g.gain.setValueAtTime(g.gain.value,A.currentTime);g.gain.linearRampToValueAtTime(0,A.currentTime+f);s.stop(A.currentTime+f+.05);}catch{}if(o.id&&live[o.id]===h)live[o.id]=null;},vol(v,t=.1){g.gain.setTargetAtTime(v,A.currentTime,t);},rate(r,t=.05){s.playbackRate.setTargetAtTime(r,A.currentTime,t);},at(q){if(p)S.put(p,q);}};if(o.id){if(live[o.id]&&live[o.id]!=='wait')live[o.id].stop?.();live[o.id]=h;}s.onended=()=>{if(o.id&&live[o.id]===h)live[o.id]=null;o.end?.();};return h;},
    put(p,q){const t=A.currentTime;if(p.positionX){p.positionX.setTargetAtTime(q[0],t,.03);p.positionY.setTargetAtTime(q[1],t,.03);p.positionZ.setTargetAtTime(q[2],t,.03);}else p.setPosition(...q);},
    get:id=>live[id]&&live[id]!=='wait'?live[id]:null,stop(id,f){const h=live[id];if(h==='wait')live[id]=null;else h?.stop(f);},stopAll(f=.5){for(const k in live){const h=live[k];live[k]=null;if(h&&h!=='wait')h.stop(f);}},
    ears(c){if(!A)return;const l=A.listener,e=c.matrixWorld.elements,p=[e[12],e[13],e[14]],f=[-e[8],-e[9],-e[10]],u=[e[4],e[5],e[6]];if(l.positionX){l.positionX.value=p[0];l.positionY.value=p[1];l.positionZ.value=p[2];l.forwardX.value=f[0];l.forwardY.value=f[1];l.forwardZ.value=f[2];l.upX.value=u[0];l.upY.value=u[1];l.upZ.value=u[2];}else{l.setPosition(...p);l.setOrientation(...f,...u);}},
    beat(v){if(!A)return;const t=A.currentTime;for(const[d,a]of[[0,1],[.17,.7]]){const o=A.createOscillator(),g=A.createGain();o.frequency.setValueAtTime(62,t+d);o.frequency.exponentialRampToValueAtTime(34,t+d+.12);g.gain.setValueAtTime(.0001,t+d);g.gain.exponentialRampToValueAtTime(v*a,t+d+.015);g.gain.exponentialRampToValueAtTime(.0005,t+d+.17);o.connect(g);g.connect(out);o.start(t+d);o.stop(t+d+.2);}},
    blip(f=660,f2=990,d=.09,v=.12,ty='square'){if(!A)return;const t=A.currentTime;for(const[i,q]of[[0,f],[1,f2]]){const o=A.createOscillator(),g=A.createGain();o.type=ty;o.frequency.value=q;g.gain.setValueAtTime(v,t+i*d);g.gain.exponentialRampToValueAtTime(.0005,t+i*d+d*1.6);o.connect(g);g.connect(out);o.start(t+i*d);o.stop(t+i*d+d*2);}}};return S;})();


// ---------------------------------------------------------------- controls
export const IN={mx:0,mz:0,run:0,use:0,light:0,watch:0,crouch:0,hold:0};export const K={};export const G={on:false,paused:false,touch:PHONE,t:0,cam:false};
export const P={x:0,z:0,yaw:0,pitch:0,eye:1.62,crouch:0,sp:0,vx:0,vz:0,bob:0,step:0,r:.27,stam:1,tired:0,run:false,hide:null,lock:0,floor:'tile'};
const cv=$('c');let locked=false;const hooks={pause(){}};export const onPause=f=>hooks.pause=f;
addEventListener('keydown',e=>{if(e.target.matches?.('input'))return;K[e.code]=1;if(!G.on)return;if(!e.repeat){if(e.code==='Escape'||e.code==='KeyP')hooks.pause();if(e.code==='KeyE')IN.use=1;if(e.code==='KeyF')IN.light=1;if(e.code==='KeyC'||e.code==='ControlLeft')IN.crouch=1;if(e.code==='Tab'||e.code==='KeyQ')IN.watch=1;if(/^Digit[1-9]$/.test(e.code))IN.digit=+e.code[5];}if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Tab'].includes(e.code))e.preventDefault();});
addEventListener('keyup',e=>{K[e.code]=0;});addEventListener('blur',()=>{for(const k in K)K[k]=0;});addEventListener('contextmenu',e=>e.preventDefault());
export function grab(){if(G.touch||locked)return;try{cv.requestPointerLock?.()?.catch?.(()=>{});}catch{}}
export const release=()=>{try{document.exitPointerLock?.();}catch{}};
cv.addEventListener('mousedown',e=>{if(G.touch||!G.on||G.paused)return;if(G.cam)return;if(!locked)grab();else if(e.button===0)IN.use=1;else if(e.button===2)IN.light=1;});
document.addEventListener('pointerlockchange',()=>{const was=locked;locked=document.pointerLockElement===cv;if(was&&!locked&&G.on&&!G.paused&&!P.lock&&!G.cam)hooks.pause();});
addEventListener('padlook',e=>{if(G.on&&!G.paused)look(e.dx*.0023,e.dy*.002);});
addEventListener('mousemove',e=>{if(G.touch||!G.on||G.paused||!(locked||e.buttons))return;look(e.movementX*.0023,e.movementY*.002);});
export function look(x,y){if(P.lock)return;const k=[.7,1,1.5,2.1][opt.look];if(G.cam){G.pan=(G.pan||0)-x*k;return;}P.yaw-=x*k;P.pitch=clamp(P.pitch-y*k,-1.35,1.35);if(P.hide){const h=P.hide;let d=P.yaw-h.y;d=Math.atan2(Math.sin(d),Math.cos(d));P.yaw=h.y+clamp(d,-.75,.75);P.pitch=clamp(P.pitch,-.45,.45);}P.looked=(P.looked||0)+Math.abs(x)+Math.abs(y);}
// the walk stick never moves; a finger anywhere else turns the view, buttons included when dragged
const T=new Map();const stick=$('stick'),knob=$('knob');
const swipe=(o,e)=>{const n=performance.now(),x=e.clientX-o.x,y=e.clientY-o.y,v=hyp(x,y)/Math.max(4,n-o.t);o.t=n;o.x=e.clientX;o.y=e.clientY;const k=1+clamp((v-.35)*.9,0,1.2);look(x*.0066*k,y*.0052*k);};
const stickTo=e=>{const r=stick.getBoundingClientRect(),m=r.width*.36;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const l=hyp(x,y);IN.run=l>m*1.22&&y<-l*.35?1:0;stick.classList.toggle('run',!!IN.run);if(l>m){x*=m/l;y*=m/l;}IN.mx=x/m;IN.mz=y/m;knob.style.transform=`translate(${x}px,${y}px)`;};
const touch=e=>e.pointerType!=='mouse';
function bind(el,kind,act){el.addEventListener('pointerdown',e=>{if(!touch(e)){if(kind==='btn'){e.preventDefault();e.stopPropagation();act(1);addEventListener('pointerup',()=>act(0),{once:true});}return;}e.preventDefault();G.touch=true;document.body.classList.add('touch');if(!G.on&&kind!=='btn')return;try{el.setPointerCapture(e.pointerId);}catch{}T.set(e.pointerId,{kind,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now(),el});if(kind==='stick')stickTo(e);if(kind==='btn'){el.classList.add('dn');act(1);}});
  el.addEventListener('pointermove',e=>{const o=T.get(e.pointerId);if(!o)return;if(o.kind==='stick')stickTo(e);else{if(o.kind==='btn'&&!o.mv){if(hyp(e.clientX-o.x0,e.clientY-o.y0)<12)return;o.mv=1;o.x=e.clientX;o.y=e.clientY;}swipe(o,e);}});
  const end=e=>{const o=T.get(e.pointerId);if(!o)return;T.delete(e.pointerId);if(o.kind==='stick'){IN.mx=IN.mz=IN.run=0;stick.classList.remove('run');knob.style.transform='';}if(o.kind==='btn'){el.classList.remove('dn');act(0);}};for(const n of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(n,end);}
bind(cv,'look');bind(stick,'stick');bind($('bUse'),'btn',d=>{if(d)IN.use=1;IN.hold=d;});bind($('bLight'),'btn',d=>{if(d)IN.light=1;});bind($('bCrouch'),'btn',d=>{if(d)IN.crouch=1;});bind($('bWatch'),'btn',d=>{if(d)IN.watch=1;});
if(PHONE)document.body.classList.add('touch');
export const keys=()=>{let x=IN.mx+(window.PAD?.x||0)+(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),z=IN.mz+(window.PAD?.y||0)+(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);const l=hyp(x,z);if(l>1){x/=l;z/=l;}return[x,z,!!(IN.run||K.ShiftLeft||K.ShiftRight)];};
export const holding=()=>IN.hold||K.Space||K.KeyE;

export class Solid{constructor(){this.b=[];this.c=[];}
  box(x0,z0,x1,z1,low){const o={x0:Math.min(x0,x1),z0:Math.min(z0,z1),x1:Math.max(x0,x1),z1:Math.max(z0,z1),low:!!low,on:true};this.b.push(o);return o;}circ(x,z,r){const o={x,z,r};this.c.push(o);return o;}
  push(p,r){for(let k=0;k<2;k++){for(const b of this.b){if(!b.on)continue;const x=clamp(p.x,b.x0,b.x1),z=clamp(p.z,b.z0,b.z1);let dx=p.x-x,dz=p.z-z,d=hyp(dx,dz);if(d>=r)continue;if(d>1e-5){p.x=x+dx/d*r;p.z=z+dz/d*r;}else{const e=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z],m=Math.min(...e),i=e.indexOf(m);if(i===0)p.x=b.x0-r;else if(i===1)p.x=b.x1+r;else if(i===2)p.z=b.z0-r;else p.z=b.z1+r;}}
    for(const c of this.c){const dx=p.x-c.x,dz=p.z-c.z,d=hyp(dx,dz),m=r+c.r;if(d<m&&d>1e-5){p.x=c.x+dx/d*m;p.z=c.z+dz/d*m;}}}}
  sees(ax,az,bx,bz,pad=0,low=true){const dx=bx-ax,dz=bz-az;for(const b of this.b){if(!b.on||(b.low&&!low))continue;let t0=0,t1=1,ok=true;for(const[o,d,lo,hi]of[[ax,dx,b.x0-pad,b.x1+pad],[az,dz,b.z0-pad,b.z1+pad]]){if(Math.abs(d)<1e-7){if(o<lo||o>hi){ok=false;break;}}else{let a=(lo-o)/d,c=(hi-o)/d;if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1){ok=false;break;}}}if(ok)return false;}return true;}}
export class Nav{constructor(s,x0,z0,x1,z1,c=.4,r=.3){Object.assign(this,{s,x0,z0,c,r,w:Math.ceil((x1-x0)/c),h:Math.ceil((z1-z0)/c)});this.scan();}
  scan(){const{w,h,c,r,s}=this;this.g=new Uint8Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=this.x0+(i+.5)*c,z=this.z0+(j+.5)*c;for(const b of s.b)if(b.on&&x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r){this.g[j*w+i]=1;break;}if(!this.g[j*w+i])for(const o of s.c)if(hyp(x-o.x,z-o.z)<o.r+r){this.g[j*w+i]=1;break;}}}
  cell(x,z){const{w,h,g}=this;let i=clamp((x-this.x0)/this.c|0,0,w-1),j=clamp((z-this.z0)/this.c|0,0,h-1);if(!g[j*w+i])return j*w+i;for(let r=1;r<10;r++){let best=-1,bd=1e9;for(let b=-r;b<=r;b++)for(let a=-r;a<=r;a++){const I=i+a,J=j+b;if(I<0||J<0||I>=w||J>=h||g[J*w+I])continue;const d=a*a+b*b;if(d<bd){bd=d;best=J*w+I;}}if(best>=0)return best;}return-1;}
  path(ax,az,bx,bz){const{w,h,g,c}=this,A=this.cell(ax,az),B=this.cell(bx,bz);if(A<0||B<0)return[];const prev=new Int32Array(w*h).fill(-2),q=[B];prev[B]=-1;for(let k=0;k<q.length&&prev[A]===-2;k++){const o=q[k],i=o%w,j=o/w|0;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const I=i+a,J=j+b,n=J*w+I;if(I<0||J<0||I>=w||J>=h||g[n]||prev[n]!==-2)continue;if(a&&b&&(g[j*w+I]||g[J*w+i]))continue;prev[n]=o;q.push(n);}}
    if(prev[A]===-2)return[];const L=[];for(let o=A;o>=0;o=prev[o])L.push([this.x0+(o%w+.5)*c,this.z0+((o/w|0)+.5)*c]);const O=[];let k=0;while(k<L.length-1){let j=Math.min(L.length-1,k+30);while(j>k+1&&!this.s.sees(L[k][0],L[k][1],L[j][0],L[j][1],this.r*.8))j--;O.push(L[j]);k=j;}return O;}}
// moves o (x,z,yaw) along its path; returns true on arrival
export function follow(o,dt,sp){const p=o.path?.[0];if(!p)return true;const dx=p[0]-o.x,dz=p[1]-o.z,d=hyp(dx,dz),s=sp*dt;if(d<=s){o.x=p[0];o.z=p[1];o.path.shift();return!o.path.length;}o.x+=dx/d*s;o.z+=dz/d*s;turn(o,Math.atan2(dx,dz),dt*7);return false;}
export function turn(o,a,k){let d=(a-o.yaw+Math.PI)%(2*Math.PI);if(d<0)d+=2*Math.PI;o.yaw+=(d-Math.PI)*clamp(k);}

