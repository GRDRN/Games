import * as THREE from 'three';
import { World, light } from './world.js';
import { nextHint, closer, hintToggle } from './nexthint.js';
import { Race, G, TUNE } from './sim.js';
import { locate, TRACKS } from './track.js';
import { Cars, GARAGE } from './cars.js';
import { THEMES } from './themes.js';
import { FX } from './fx.js';
import { Post } from './post.js';
import { Sound } from './audio.js';
import { shine, shineFor, contact } from './shine.js';
import { fade } from './plants.js';

const $=id=>document.getElementById(id), manual=!!window.__manual, touch=window.__touch??(matchMedia('(pointer:coarse)').matches);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('leafslide.'+k))??d;}catch{return d;}},set(k,v){try{localStorage.setItem('leafslide.'+k,JSON.stringify(v));}catch{}}};
const Q=touch?{litter:.55,leaf:.45,trees:220,bushes:110,grass:17000,shadow:1536,msaa:4,smoke:420,skids:2200,leaves:130,rain:130,smokeRate:.75,ratio:1.5}
             :{litter:1,leaf:1,trees:300,bushes:170,grass:42000,shadow:2048,msaa:4,smoke:800,skids:5000,leaves:240,rain:230,smokeRate:1,ratio:1.75};
const set={track:TRACKS[store.get('track','maple')]?store.get('track','maple'):'maple',car:store.get('car',0),mode:store.get('mode','race'),level:store.get('level','medium'),laps:store.get('laps',3),cam:store.get('view',1),sound:store.get('sound',true)};
const MEDALS=[[25000,'Gold'],[15000,'Silver'],[8000,'Bronze']];

const renderer=new THREE.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:manual});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.toneMapping=THREE.NoToneMapping;renderer.info.autoReset=false;
let scene=new THREE.Scene();const cam=new THREE.PerspectiveCamera(32,1,1,900),post=new Post(renderer,Q),sound=new Sound();sound.on=set.sound;
let W,T,fx,sun,kit,race,models=[],state='load',time=0,acc=0,ratio=Math.min(devicePixelRatio||1,Q.ratio),cut=0,shake=0,paused=false;
const view={x:0,y:0,z:0,yaw:-.36,d:58,p:.78,fov:32};
const tick=()=>new Promise(r=>setTimeout(r,0));

function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);const s=renderer.getDrawingBufferSize(new THREE.Vector2());post.size(s.x,s.y);fade.res.value.copy(s);cam.aspect=w/h;cam.updateProjectionMatrix();}
addEventListener('resize',resize);

// Build one track's island. Only the current track is kept in memory.
async function load(){
  const old=scene;scene=new THREE.Scene();models=[];sun=light(scene,renderer,Q,THEMES[set.track]);await tick();W=new World(scene,Q,set.track);T=W.T;await tick();fx=new FX(scene,W,Q);
  shineFor(W.th,W.noiseTex);const th=W.th,u=post.out.uniforms;u.expo.value=th.exposure;u.sat.value=th.sat;u.glow.value=th.glow;if(cut>=3)W.plants.grass.forEach(m=>m.count=Math.floor(m.count*.5));
  race=new Race(T);drawMapBase();lineUp();
  const keep=new Set();scene.traverse(o=>{keep.add(o.geometry);});
  old.traverse(o=>{if(o.isLight){o.shadow?.map?.depthTexture?.dispose();o.shadow?.dispose?.();return;}if(!o.isMesh&&!o.isPoints)return;if(!keep.has(o.geometry))o.geometry.dispose();for(const k of[].concat(o.material)){if(!GARAGE.some(d=>d.map===k.map))k.map?.dispose();k.dispose();}o.dispose?.();});old.userData.env?.dispose();old.userData.noise?.dispose();old.userData.depth?.dispose();scene.userData.noise=W.noiseTex;
}
async function pickTrack(id){
  if(id===set.track||state!=='menu')return;state='load';set.track=id;store.set('track',id);paintMenu();const b=$('start');b.disabled=true;b.textContent='Loading';await new Promise(r=>setTimeout(r,60));
  try{await load();toMenu();b.textContent='Start';b.disabled=false;}catch(e){console.error(e);b.textContent='Could not load';}
}
async function boot(){
  try{
    const res=fetch('assets/cars.json').then(r=>r.json());
    await (document.fonts?.load?Promise.race([Promise.all([document.fonts.load('900 italic 40px "Barlow Condensed"'),document.fonts.load('800 40px "Barlow Condensed"')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{}):0);
    kit=new Cars(await res);await load();toMenu();resize();$('start').disabled=false;$('start').textContent='Start';
    if(!manual)requestAnimationFrame(loop);
  }catch(e){console.error(e);$('start').textContent='Could not start';$('best').textContent='This browser may not support 3D graphics. Try the latest Chrome or Safari.';}
}

// ---------------------------------------------------------------- cars on the grid
function lineUp(){
  for(const m of models)scene.remove(m,m.userData.contact);
  models=[];race.auto=null;race.setup({mode:set.mode,level:set.level,laps:set.laps});
  const others=GARAGE.filter((_,i)=>i!==set.car);
  race.cars.forEach((c,i)=>{const d=i?others[i-1]:GARAGE[set.car],m=kit.build(d,{simple:touch&&i>0});c.def=d;c.prev={x:c.x,y:c.y,z:c.z,h:c.h};fx.addBeam(m);const k=m.userData.contact=contact();scene.add(m,k);models.push(m);});
  fx.clear();place(1,0);
}
const V=new THREE.Vector3(),VN=new THREE.Vector3(),VF=new THREE.Vector3(),VR=new THREE.Vector3(),MX=new THREE.Matrix4();
const lerpA=(a,b,t)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return a+d*t;};
function place(f,dt){
  race.cars.forEach((c,i)=>{const m=models[i],u=m.userData,p=c.prev,x=p.x+(c.x-p.x)*f,y=p.y+(c.y-p.y)*f,z=p.z+(c.z-p.z)*f,h=lerpA(p.h,c.h,f);c.rx=x;c.ry=y;c.rz=z;c.rh=h;
    // sit on the slope of the road
    const sl=c.air?0:c.p.slope,al=Math.sin(h)*c.p.tx+Math.cos(h)*c.p.tz,tgtP=c.air?-Math.atan2(c.vy,Math.max(8,c.speed))*.75:-Math.atan(sl*al);
    u.pp=u.pp===undefined?tgtP:u.pp+(tgtP-u.pp)*Math.min(1,dt*(c.air?3:16));m.position.set(x,y,z);m.rotation.set(u.pp,h,0,'YXZ');
    const vf=c.vx*Math.sin(h)+c.vz*Math.cos(h),ac=dt>0?(vf-(u.lv??vf))/dt:0;u.lv=vf;u.ac=(u.ac||0)+(ac-(u.ac||0))*Math.min(1,dt*7);
    const lat=-c.w*c.speed; u.roll+=(Math.max(-.12,Math.min(.12,lat*.0024))-u.roll)*Math.min(1,dt*7);u.pitch+=(Math.max(-.05,Math.min(.06,-u.ac*.0016))-u.pitch)*Math.min(1,dt*8);
    if(c.landed>2)u.sq=Math.min(.12,c.landed*.012);u.sq=(u.sq||0)*Math.exp(-dt*7);
    u.body.rotation.set(u.pitch,0,u.roll);u.body.position.y=.05-u.sq+(c.speed>5&&!c.air?Math.sin(time*47+i)*.004*(c.p.dirt>.5?5:1):0);
    u.spin+=(c.in.hand&&c.speed>3?0:vf)*dt/u.spec.r;for(const w of u.wheels){const s=w.userData;w.rotation.y=s.front?-c.steer*.42-(c.drift>.3?-c.beta*.55:0):0;s.w.rotation.x=s.side>0?-u.spin:u.spin;w.position.y=u.spec.r-(c.air?.07:0);}
    u.lamp.value=W.th.lamp;u.brake.value=c.in.brake>.3||c.in.hand?1:0;u.beam.visible=!c.air;
    // the dark patch stays on the ground when the car leaves it, wider and fainter with height
    const q=u.contact,up=Math.max(0,y-(c.air?c.p.y:y));q.visible=shine.on.value>.5&&!c.p.gap&&up<4;q.position.set(x,y-up+.035,z);q.rotation.set(c.air?-Math.atan(sl*al):u.pp,h,0,'YXZ');q.scale.setScalar(1+up*.16);q.material.opacity=.86*Math.max(0,1-up/4);});
}

// ---------------------------------------------------------------- camera
function camera(dt,snap){
  const me=race.cars[0],k=snap?1:1-Math.exp(-dt*5.5);let yaw,d,p,tx,ty,tz,fov=32;const asp=innerWidth/innerHeight,tall=Math.max(1,1.18/asp);
  if(state==='menu'){const a=me.rh+2.62+Math.sin(time*.13)*.35;yaw=a;p=.27;d=(asp<1?15.5:11.5);tx=me.rx;ty=me.ry+(asp<1?-.4:.55);tz=me.rz;fov=30;}
  else{
    const lead=Math.min(1,me.speed/30),far=race.state===G.done?-14:0;tx=me.rx+me.vx*.30;tz=me.rz+me.vz*.30;ty=me.ry*.8+.6;d=(52+lead*7+far+(me.boosting?3:0))*Math.min(1.45,tall**.75);p=.78;
    if(set.cam===0)yaw=-.36;else{const back=Math.atan2(me.vx+Math.sin(me.rh)*4,me.vz+Math.cos(me.rh)*4)+Math.PI;yaw=back;p=.72;d*=.92;const l=.42*Math.min(1,22/(me.speed+.01));tx=me.rx+me.vx*l;tz=me.rz+me.vz*l;}
  }
  const ky=snap?1:1-Math.exp(-dt*(set.cam&&state!=='menu'?2.3:5));view.yaw=lerpA(view.yaw,yaw,ky);
  view.x+=(tx-view.x)*k;view.y+=(ty-view.y)*k;view.z+=(tz-view.z)*k;const ks=snap?1:1-Math.exp(-dt*2.2);view.d+=(d-view.d)*ks;view.p+=(p-view.p)*ks;view.fov+=(fov-view.fov)*ks;
  shake*=Math.exp(-dt*7);const sx=(Math.random()-.5)*shake,sy=(Math.random()-.5)*shake;
  const c=Math.cos(view.p);cam.position.set(view.x+Math.sin(view.yaw)*c*view.d+sx,view.y+Math.sin(view.p)*view.d+sy,view.z+Math.cos(view.yaw)*c*view.d);cam.lookAt(view.x+sx,view.y+sy,view.z);
  if(state==='menu'){const w=innerWidth,h=innerHeight;asp<1?cam.setViewOffset(w,h,0,h*.23,w,h):cam.setViewOffset(w,h,-w*.20,0,w,h);}else if(cam.view)cam.clearViewOffset();
  if(cam.fov!==view.fov){cam.fov=view.fov;cam.updateProjectionMatrix();}cam.updateMatrixWorld();
  V.set(me.rx,me.ry+.6,me.rz).applyMatrix4(cam.matrixWorldInverse);fade.car.value.z=state==='menu'?4:-V.z;V.applyMatrix4(cam.projectionMatrix);fade.car.value.x=V.x*.5+.5;fade.car.value.y=V.y*.5+.5;
  post.out.uniforms.focus.value+=((state==='menu'?.45:Math.min(.62,Math.max(.36,V.y*.5+.5)))-post.out.uniforms.focus.value)*(snap?1:.08);post.out.uniforms.range.value=asp<1?.27:.21;
  // the shadow box follows what the camera looks at, moved in whole shadow pixels so edges stay still
  const D=sun.userData.dir,half=state==='menu'?16:Math.min(72,view.d*(asp<1?.95:1.02)),s=sun.shadow.camera;if(Math.abs(s.right-half)>1.5){s.left=s.bottom=-half;s.right=s.top=half;s.updateProjectionMatrix();}
  VF.copy(D);VR.set(0,1,0).cross(VF).normalize();VN.copy(VF).cross(VR);const px=2*s.right/Q.shadow;const fx0=view.x-Math.sin(view.yaw)*(state==='menu'?0:5),fz0=view.z-Math.cos(view.yaw)*(state==='menu'?0:5);V.set(fx0,view.y,fz0);
  const a=Math.round(V.dot(VR)/px)*px,b=Math.round(V.dot(VN)/px)*px,e=V.dot(VF);V.copy(VR).multiplyScalar(a).addScaledVector(VN,b).addScaledVector(VF,e);sun.target.position.copy(V);sun.position.copy(V).addScaledVector(D,110);sun.target.updateMatrixWorld();
}

// ---------------------------------------------------------------- input
const keys={},pads={},stick={on:false,id:null,x:0};
const KEY={ArrowLeft:'l',KeyA:'l',ArrowRight:'r',KeyD:'r',ArrowUp:'g',KeyW:'g',ArrowDown:'b',KeyS:'b',Space:'h',ShiftLeft:'n',ShiftRight:'n',KeyN:'n'};
addEventListener('keydown',e=>{if(e.code==='KeyC'&&state==='race')camToggle();if((e.code==='Escape'||e.code==='KeyP')&&state==='race')pause();if((e.code==='Enter'||e.code==='Space')&&state==='menu'&&!e.repeat&&document.activeElement===document.body)go();const k=KEY[e.code];if(k){keys[k]=1;if(state==='race')e.preventDefault();}});
addEventListener('keyup',e=>{const k=KEY[e.code];if(k)keys[k]=0;});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;});
const wrap=a=>{while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;};
// The stick is a steering wheel: left is always the car's left, whichever way it is facing.
const steerCurve=x=>{const a=Math.min(1,Math.max(0,(Math.abs(x)-.07)/.88));return Math.sign(x)*a**1.5;};
function read(c){
  const o=c.in;let s=(keys.r||0)-(keys.l||0),g=keys.g||0,b=keys.b||0,h=!!keys.h,n=!!keys.n;
  if(stick.on)s=steerCurve(stick.x);
  if(pads.gas||pads.drift||pads.boost)g=1;if(pads.brake){b=1;g=0;}if(pads.drift)h=true;if(pads.boost)n=true;
  const gp=navigator.getGamepads?.();if(gp)for(const p of gp){if(!p||!p.connected)continue;const ax=p.axes[0]||0;if(Math.abs(ax)>.14)s=ax;const B=i=>p.buttons[i]?.value||0;g=Math.max(g,B(7));b=Math.max(b,B(6));h=h||B(0)>.5||B(5)>.5;n=n||B(2)>.5||B(1)>.5;if(B(9)>.5&&!read.p&&state==='race')pause();read.p=B(9)>.5;break;}
  o.steer=s;o.gas=g;o.brake=b;o.hand=h;o.nitro=n;
}
function setupTouch(){
  $('touch').hidden=!touch;$('hud').classList.toggle('touching',touch);if(!touch)return;
  const el=$('stick'),nub=el.querySelector('i'),names=['gas','drift','boost','brake'],own=new Map();let cx=0,cy=0;
  const hit=(x,y)=>{let best=null,bd=1.32;for(const n of names){const r=$('p'+n).getBoundingClientRect(),d=Math.hypot(x-r.left-r.width/2,y-r.top-r.height/2)/(r.width/2);if(d<bd){bd=d;best=n;}}return best;};
  const show=()=>{for(const n of names){pads[n]=[...own.values()].includes(n);$('p'+n).classList.toggle('on',pads[n]);}};
  const move=x=>{const R=52;let dx=x-cx;if(Math.abs(dx)>R*1.3){cx=x-Math.sign(dx)*R*1.3;dx=x-cx;el.style.left=cx-el.offsetWidth/2+'px';}stick.x=dx/R;nub.style.transform=`translateX(${Math.max(-R,Math.min(R,dx))}px)`;};
  const down=e=>{if(state!=='race'||paused||e.target.closest('button'))return;e.preventDefault();if(e.clientX<innerWidth*.46&&stick.id===null){stick.id=e.pointerId;stick.on=true;cx=e.clientX;cy=e.clientY;el.style.bottom='auto';el.style.left=cx-el.offsetWidth/2+'px';el.style.top=cy-el.offsetHeight/2+'px';move(cx);}
    else if(e.clientX>=innerWidth*.46){own.set(e.pointerId,hit(e.clientX,e.clientY));show();}};
  const mv=e=>{if(e.pointerId===stick.id)move(e.clientX);else if(own.has(e.pointerId)){const h=hit(e.clientX,e.clientY);if(h&&h!==own.get(e.pointerId)){own.set(e.pointerId,h);show();}}};
  const up=e=>{if(e.pointerId===stick.id){stick.id=null;stick.on=false;stick.x=0;nub.style.transform='';el.style.left=el.style.top=el.style.bottom='';}if(own.delete(e.pointerId))show();};
  addEventListener('pointerdown',down);addEventListener('pointermove',mv);addEventListener('pointerup',up);addEventListener('pointercancel',up);document.addEventListener('contextmenu',e=>e.preventDefault());
}

// ---------------------------------------------------------------- screens
const fmt=t=>{const m=Math.floor(t/60),s=t-m*60;return`${m}:${s<9.95?'0':''}${s.toFixed(1)}`;},num=n=>Math.round(n).toLocaleString('en-US'),TH=['1st','2nd','3rd','4th','5th','6th'];
// the first track keeps its original keys, so older best laps still count
const bestKey=()=>(set.track==='maple'?'':set.track+'.')+(set.mode==='race'?`lap.${set.level}`:`score.${set.laps}`);
function paintMenu(){
  for(const id of['track','mode','level','laps'])for(const b of $(id).children)b.classList.toggle('on',b.dataset.v===String(set[id]));$('level').hidden=set.mode!=='race';
  [...$('cars').children].forEach((b,i)=>b.setAttribute('aria-checked',i===set.car));
  const v=store.get(bestKey(),0);$('best').textContent=v?(set.mode==='race'?`Best lap ${v.toFixed(2)} s`:`Best score ${num(v)}`):'';
  $('keys').textContent=touch?'Left thumb slides left and right to steer. Right thumb holds Gas and slides onto Drift or Boost.':'Arrows or WASD to drive, Space for the e-brake, Shift to boost, C for the camera, P to pause.';
}
GARAGE.forEach((d,i)=>{const b=document.createElement('button');b.setAttribute('role','radio');b.setAttribute('aria-label',d.name);b.style.background=`linear-gradient(105deg,${d.base} 58%,${d.hi} 58% 64%,${d.two} 64%)`;b.innerHTML=`<b>${d.no}</b>`;b.onclick=()=>{if(state!=='menu')return;set.car=i;store.set('car',i);lineUp();paintMenu();sound.tone(440,.08,.1);};$('cars').append(b);});
for(const id in TRACKS){const b=document.createElement('button');b.dataset.v=id;b.textContent=TRACKS[id].name;b.onclick=()=>pickTrack(id);$('track').append(b);}
for(const id of['mode','level','laps'])for(const b of $(id).children)b.onclick=()=>{if(state!=='menu')return;set[id]=id==='laps'?+b.dataset.v:b.dataset.v;store.set(id,set[id]);paintMenu();lineUp();};
function toMenu(){state='menu';paused=false;$('panel').hidden=true;$('hud').hidden=true;$('menu').classList.remove('off');lineUp();paintMenu();camera(0,true);}
function go(){if(state==='load')return;sound.start();document.activeElement?.blur();state='race';paused=false;$('menu').classList.add('off');$('panel').hidden=true;$('hud').hidden=false;$('place').hidden=set.mode!=='race';$('score').hidden=set.mode==='race';lineUp();lastCount=9;combo('');note('');}
function camToggle(){set.cam=1-set.cam;store.set('view',set.cam);note(set.cam?'Camera follows the car':'Fixed camera');}
function pause(){if(state!=='race'||race.state===G.done)return;paused=!paused;$('panel').hidden=!paused;if(paused){$('ptitle').textContent='Paused';$('psub').textContent=touch?'Drift and Boost press the gas for you.':'Tap Space in a turn, then keep the gas down and steer to hold the slide.';$('ptable').innerHTML='';$('pgo').textContent='Resume';}soundLabel();}
const soundLabel=()=>$('psound').textContent=set.sound?'Sound on':'Sound off';
$('start').onclick=go;$('bpause').onclick=pause;$('bcam').onclick=camToggle;$('pmenu').onclick=toMenu;$('pgo').onclick=()=>paused?pause():go();$('psound').onclick=()=>{set.sound=!set.sound;store.set('sound',set.sound);sound.mute(!set.sound);soundLabel();};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(state==='race'&&!paused&&race.state!==G.done)pause();sound.x?.suspend?.();}else sound.x?.resume?.();});
// rivals still on the road keep filling in their times
function standings(){const t=$('ptable'),me=race.cars[0];t.innerHTML='';
    race.order.forEach((c,i)=>{const li=document.createElement('li');if(c===me)li.className='me';li.innerHTML=`<span>${i+1}</span><s style="background:${c.def.base}"></s><span></span><span>${c.finished?fmt(c.finished):'racing'}</span>`;li.children[2].textContent=c===me?'You':c.def.driver;t.append(li);});}
function results(){
  const me=race.cars[0];$('ptable').innerHTML='';soundLabel();$('pgo').textContent='Go again';$('panel').hidden=false;
  if(set.mode==='race'){const k=bestKey(),old=store.get(k,0),rec=!old||me.best<old;if(rec)store.set(k,me.best);$('ptitle').textContent=me.place===1?'You won':`${TH[me.place-1]} place`;$('psub').textContent=`Best lap ${me.best.toFixed(2)} s${rec&&old?', a new record':''}. Drift points ${num(me.score)}.`;
    standings();}

  else{const k=bestKey(),old=store.get(k,0),rec=me.score>old;if(rec)store.set(k,me.score);const M=MEDALS.find(m=>me.score>=m[0]*set.laps/3),next=[...MEDALS].reverse().find(m=>me.score<m[0]*set.laps/3);$('ptitle').textContent=`${num(me.score)} points`;$('psub').textContent=`${M?M[1]+' medal':'No medal yet'}${rec&&old?', and a new best':''}.${next?` ${next[1]} needs ${num(next[0]*set.laps/3)}.`:''}`;}
}

// ---------------------------------------------------------------- heads-up display
let lastCount=9,comboHold=0,noteHold=0,doneT=0,tableT=0;
const combo=(cls,a='',b='')=>{const e=$('combo');e.className=cls;if(cls){e.children[0].textContent=a;e.children[1].textContent=b;}};
const note=t=>{$('note').textContent=t||$('note').textContent;$('note').className=t?'on':'';noteHold=t?1.6:0;};
let mapPath=null,mp;
function drawMapBase(){let a=1e9,b=-1e9,c=1e9,d=-1e9;for(let i=0;i<T.N;i++){a=Math.min(a,T.x[i]);b=Math.max(b,T.x[i]);c=Math.min(c,T.z[i]);d=Math.max(d,T.z[i]);}const s=Math.min(196/(b-a),166/(d-c));mp=(x,z)=>[12+(x-a)*s,12+(z-c)*s];mapPath=new Path2D();for(let i=0;i<=T.N;i+=4)mapPath[i?'lineTo':'moveTo'](...mp(T.x[i%T.N],T.z[i%T.N]));mapPath.closePath();}
// ten seconds without getting on down the road: an arrow when the road is behind you, or to the gas pedal when the car is standing
const nh=nextHint({z:3,near:1e9}),nhc=closer(25);hintToggle($('psound'));
function onward(dt){const me=race.cars[0];nh.see(dt,cam,{key:nhc('r',1e6-me.dist),pause:race.state!==G.race||!!me.finished,target:()=>{if(me.speed<3&&$('pgas').offsetWidth)return $('pgas');const T=W.T||me.T,i=(me.i+30)%T.N;const p=[T.x[i],(T.y?T.y[i]:me.y)+1,T.z[i]];return nh.inView(p)?null:p;}});}
function hud(dt){
  onward(dt);
  const me=race.cars[0];$('place').firstChild.textContent=me.place;$('place').lastChild.textContent='/'+race.cars.length;$('score').firstChild.textContent=num(me.score);
  $('lap').textContent=`Lap ${Math.max(1,Math.min(race.laps,me.lap+1))}/${race.laps}`;$('time').textContent=fmt(me.finished||race.t);$('speed').firstChild.textContent=Math.round(me.speed*3.1);
  const n=$('nitro');n.firstChild.style.width=`calc((100% - 6px)*${me.nitro.toFixed(3)})`;n.classList.toggle('full',me.nitro>.985);
  if(me.combo>60){combo('on',num(me.combo),me.mult>1?'×'+me.mult:'');comboHold=0;}else if(comboHold>0){comboHold-=dt;if(comboHold<=0)combo('');}else if($('combo').className==='on')combo('');
  if(noteHold>0){noteHold-=dt;if(noteHold<=0)note('');}
  const g=$('map').getContext('2d');g.clearRect(0,0,220,190);g.lineJoin='round';g.strokeStyle='rgba(20,8,6,.6)';g.lineWidth=13;g.stroke(mapPath);g.strokeStyle='#fff8ea';g.lineWidth=5;g.stroke(mapPath);
  for(let i=race.cars.length-1;i>=0;i--){const c=race.cars[i],[x,y]=mp(c.x,c.z);g.fillStyle=c.def.base;g.strokeStyle=i?'#1c0f0c':'#fff';g.lineWidth=i?2:3.5;g.beginPath();g.arc(x,y,i?6:8,0,7);g.fill();g.stroke();}
}
function events(c,i){
  if(i===0){
    if(c.hit>2.5){sound.hit(c.hit);shake=Math.min(1,c.hit*.05);}if(c.bump>2){sound.hit(c.bump*.7);shake=.25;}if(c.landed>2){sound.hit(c.landed*.5);shake=.4;}
    if(c.lost){combo('lost',num(c.lost));comboHold=1.1;}if(c.banked>80){combo('bank','+'+num(c.banked));comboHold=1.2;if(c.banked>1500)sound.chime(c.banked>5000?4:3);}
    if(c.landed&&c.airTime>.45)note(`${c.airTime.toFixed(1)} s in the air`);if(c.respawned)note('Too slow for the jump');
    if(c.lapped&&!c.finished){note(`${c.lap===race.laps-1?'Last lap. ':''}${c.lapped.toFixed(2)} s`);sound.chime(2);}
  }
  c.bump=0;
}

// ---------------------------------------------------------------- loop
// loose tires on the dirt get knocked about
function tires(){for(const t of W.loose){const u=t.userData;for(const c of race.cars){const dx=t.position.x-c.x,dz=t.position.z-c.z,d=Math.hypot(dx,dz);if(d<1.65&&Math.abs(t.position.y-c.y)<1.3){const nx=dx/(d||1),nz=dz/(d||1),v=(c.vx-u.vx)*nx+(c.vz-u.vz)*nz;t.position.x+=nx*(1.65-d);t.position.z+=nz*(1.65-d);if(v>0){u.vx+=nx*v*1.3;u.vz+=nz*v*1.3;u.vy=Math.min(6,v*.32);u.sp=v*.8;c.vx*=.985;c.vz*=.985;if(c.id===0&&v>5){sound.hit(3);}}}}
  const v=Math.hypot(u.vx,u.vz);if(v<.05&&u.vy===0)continue;u.vy-=17*STEP;const e=Math.exp(-(t.position.y>u.fl+.05?.3:2.6)*STEP);u.vx*=e;u.vz*=e;t.position.x+=u.vx*STEP;t.position.z+=u.vz*STEP;t.position.y+=u.vy*STEP;locate(T,t.position.x,t.position.z,u.i,u.p||(u.p={}));u.i=u.p.i;u.fl=u.p.y+.2;const lim=u.p.hw+.4;if(Math.abs(u.p.lat)>lim){const s=Math.sign(u.p.lat),nx=-u.p.tz*s,nz=u.p.tx*s,o=Math.abs(u.p.lat)-lim;t.position.x-=nx*o;t.position.z-=nz*o;const q=u.vx*nx+u.vz*nz;if(q>0){u.vx-=nx*q*1.4;u.vz-=nz*q*1.4;}}
  if(t.position.y<=u.fl){t.position.y=u.fl;u.vy=u.vy<-1.5?-u.vy*.35:0;}
  if(v>.3){t.rotation.y+=u.sp*STEP*.6;t.rotation.x=t.position.y>u.fl+.05?t.rotation.x+u.sp*STEP:t.rotation.x*(1-6*STEP);}}}
const STEP=1/120;let warned=0;
function sim(){
  const me=race.cars[0];if(race.state!==G.done||!me.finished)read(me);
  for(const c of race.cars){c.prev.x=c.x;c.prev.y=c.y;c.prev.z=c.z;c.prev.h=c.h;}
  const was=race.state;race.step(STEP);
  if(race.state===G.countdown||was===G.countdown){const n=race.state===G.race?0:Math.ceil((race.count-.6));if(n!==lastCount&&n<=3){lastCount=n;const e=$('count');e.textContent=n||'Go';e.getAnimations?.().forEach(a=>a.cancel());e.animate?.([{opacity:1,transform:'scale(1.15)'},{opacity:.95,transform:'scale(1)',offset:.3},{opacity:0,transform:'scale(.9)'}],{duration:n?900:700});sound.tone(n?392:784,n?.18:.5,.22,'square');}
    me.speed=0;}
  race.cars.forEach((c,i)=>{if(c.respawned)Object.assign(c.prev,{x:c.x,y:c.y,z:c.z,h:c.h});events(c,i);if(race.state!==G.countdown)fx.car(c,models[i],STEP,i===0);});
  tires();
  if(me.wrong>1.2&&time-warned>2){note('Wrong way');warned=time;}
  if(was!==G.done&&race.state===G.done){doneT=2.2;sound.chime(4);note('Finish');}
}
function frame(dt){
  if(state==='load')return;
  dt=Math.min(dt,.1);if(!paused)time+=dt;
  if(state==='race'&&!paused){acc+=dt;let n=0;while(acc>=STEP&&n<14){acc-=STEP;sim();n++;}if(n>=14)acc=0;if(doneT>0){doneT-=dt;if(doneT<=0)results();}else if(!$('panel').hidden&&set.mode==='race'&&(tableT+=dt)>.5){tableT=0;standings();}}
  const live=!paused;place(state==='race'?acc/STEP:1,live?dt:0);if(live)fx.step(dt,time,V.set(view.x,view.y,view.z));fade.time.value=time;W.waterU.value=time;camera(live?dt:0,false);
  if(state==='race')hud(dt);const me=race.cars[0];let near=null,nd=1e9;for(const c of race.cars)if(c!==me){const d=Math.hypot(c.x-me.x,c.z-me.z);if(d<nd){nd=d;near=c;}}sound.frame(me,near,state==='race'&&!paused);
  renderer.info.reset();post.render(scene,cam);
}
// Slow device: draw fewer pixels first, then less grass.
let slow=0,fast=0,last=0;
function pace(dt){if(document.hidden||dt>.25||state==='load')return;slow=slow*.97+dt*.03;if(++fast<90)return;if(slow>.0235&&cut<5){cut++;fast=0;slow=.016;if(cut===3){W.plants.grass.forEach(m=>m.count=Math.floor(m.count*.5));}else{ratio=Math.max(.7,ratio*.82);resize();}}}
function loop(t){requestAnimationFrame(loop);const dt=last?(t-last)/1000:.016;last=t;pace(dt);frame(Math.max(0,dt));}

setupTouch();paintMenu();resize();
if(manual)window.__ls={get race(){return race;},set,frame,sim,go,toMenu,view,cam,shine,get scene(){return scene;},pickTrack,draw(){post.render(scene,cam);},get fx(){return fx;},renderer,TUNE,get W(){return W;},keys,stick,pads,camera,GARAGE,get state(){return state;}};
boot().then(()=>{window.__ready=true;});
