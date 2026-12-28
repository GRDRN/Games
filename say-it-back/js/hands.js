// The Farhands: two gloves on long wires. One press sends a glove to what you look at, a second press calls it back.
import*as THREE from'three';import{P,G,IN,cam,snd,clamp,lerp,damp,rnd,$,PHONE}from'./core.js';import{part,dyn}from'./world.js';
const V=THREE.Vector3,a=new V(),b=new V(),d=new V(),q=new THREE.Quaternion(),RAY=new THREE.Raycaster(),M=new THREE.Matrix4();
export const REACH=11,COL={L:'d9981c',R:'3f8a55'};
export const targets=new Set();
// at: place, r: how big it is to aim at, label, on(): can it be used, grip(side), free(side), keep: stays held, face: way the glove points on arrival
export function target(o){o.at=o.at instanceof V?o.at:new V(...o.at);o.r??=.3;o.live??=()=>true;targets.add(o);return o;}
class Hand{constructor(s){this.s=s;this.k=s==='L'?-1:1;this.st='idle';this.t=0;this.open=part('glove_open',{skin:COL[s],cast:false});this.shut=part('glove_grip',{skin:COL[s],cast:false});this.g=new THREE.Group();if(s==='L')this.open.scale.x=this.shut.scale.x=-1;/* sculpted as a right hand */this.g.add(this.open,this.shut);this.gun=part('launcher',{cast:false});this.pos=new V();this.kick=0;this.n=PHONE?12:18;
    const geo=new THREE.BufferGeometry(),n=this.n,p=this.wp=new Float32Array((n+1)*6*3),ix=[];for(let i=0;i<n;i++)for(let j=0;j<5;j++){const o=i*6+j;ix.push(o,o+1,o+7,o,o+7,o+6);}geo.setAttribute('position',new THREE.BufferAttribute(p,3).setUsage(THREE.DynamicDrawUsage));geo.setAttribute('normal',new THREE.BufferAttribute(this.wn=new Float32Array(p.length),3));geo.setIndex(ix);this.wire=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:s==='L'?0x6b5320:0x2c4a35,roughness:.5,metalness:.3}));this.wire.frustumCulled=false;this.wire.visible=false;this.root=new THREE.Group();this.root.add(this.gun,this.g,this.wire);this.vis(false);}
  vis(v){this.shown=v;this.root.visible=v;}
  grip(on){this.open.visible=!on;this.shut.visible=on;}
  home(o){const c=1,asp=clamp(cam.aspect,.5,1.9);return o.set(this.k*lerp(.062,.142,(asp-.5)/1.4),-.108-(asp<1?.012:0),-.215).add(d.set(Math.sin(P.bob)*.0022*Math.min(1,P.sp),Math.abs(Math.cos(P.bob))*.003*Math.min(1,P.sp)-this.low*.12,this.kick*.03)).applyMatrix4(cam.matrixWorld);}
  low=1;
  // sends this glove to one thing, letting go of whatever it holds first
  send(t){if(this.st==='idle')this.fire(t);else{this.want=t;this.wantT=1.6;if(this.st==='hold')this.back();}}
  fire(at){if(!this.shown||G.lockHands)return;if(this.st==='hold'||this.st==='out'){this.back();return;}if(this.st!=='idle')return;const t=at||aim.t,c=cam.position;this.tg=null;if(t){this.tg=t;this.to=t.at;}else{cam.getWorldDirection(d);RAY.set(c,d);RAY.far=REACH;let h=null;try{h=RAY.intersectObjects(aim.walls,true).find(h=>h.object.visible&&h.distance>.3);}catch{}this.to=h?h.point.clone().addScaledVector(d,-.06):c.clone().addScaledVector(d,REACH);this.miss=h?h.distance:0;}
    this.st='out';this.t=0;this.home(this.from=new V());this.pos.copy(this.from);this.T=clamp(this.from.distanceTo(this.to)/26,.09,.42);this.kick=1;snd.play('fire',{v:.6,r:rnd(.94,1.06)*(this.s==='L'?1:1.07)});snd.play('reel',{v:.3,id:'reel'+this.s,loop:1});hook.fire?.(this);}
  back(quiet){if(this.st==='idle'||this.st==='back')return;const t=this.tg;if(this.st==='hold'&&t){t.held=null;t.free?.(this.s,this);}this.st='back';this.t=0;this.from=this.pos.clone();this.T=clamp(this.from.distanceTo(cam.position)/20,.12,.6);this.tg=null;if(!quiet)snd.play('reel',{v:.35,id:'reel'+this.s,loop:1,r:1.25});}
  // brings something home with it
  carry(o,done){this.load=o;this.got=done;this.back();}
  reset(){this.want=null;if(this.tg)this.tg.held=null;this.st='idle';this.tg=null;this.load=null;snd.stop('reel'+this.s,.05);this.wire.visible=false;}
  tick(dt){if(!this.shown)return;if(this.want){this.wantT-=dt;const w=this.want;if(this.wantT<=0||P.lock)this.want=null;else if(this.st==='idle'){this.want=null;if(w.live()&&!w.held)this.fire(w);}}this.kick=damp(this.kick,0,12,dt);this.low=damp(this.low,P.lock||P.handsDown?1:0,6,dt);const h=this.home(a).clone();this.gun.position.copy(h);this.gun.quaternion.copy(cam.quaternion).multiply(q.setFromEuler(new THREE.Euler(.06+this.kick*.12,this.k*.05,this.k*-.06)));this.gun.scale.setScalar(.56);const s=this.st;this.grip(s==='hold'||(s==='back'&&!!this.load));
    if(s==='idle'){this.g.position.copy(h);this.g.quaternion.copy(this.gun.quaternion);this.g.scale.setScalar(.56);this.wire.visible=false;return;}
    this.t+=dt;
    if(s==='out'){const u=clamp(this.t/this.T);this.pos.lerpVectors(this.from,this.to,u);d.subVectors(this.to,this.from).normalize();this.dir=d.clone();if(u>=1){snd.stop('reel'+this.s,.05);if(this.tg&&this.tg.live()){const t=this.tg;snd.play(t.snd||'grab',{v:.7,at:t.at.toArray()});this.st='hold';t.held=this.s;t.grip?.(this.s,this);if(this.st==='hold'&&!t.keep)this.back();}else{if(this.miss)snd.play('slap',{v:.6,at:this.to.toArray(),r:rnd(.9,1.1)});hook.noise?.(this.pos);this.back();}}}
    else if(s==='hold'){this.pos.copy(this.tg.at);if(!this.tg.live()||this.pos.distanceTo(cam.position)>REACH+3)this.back();}
    else if(s==='back'){const u=clamp(this.t/this.T);this.pos.lerpVectors(this.from,h,u*u*(3-2*u));if(this.load){this.load.position.copy(this.pos).add(d.set(0,-.06,0));}if(u>=1){snd.stop('reel'+this.s,.04);snd.play('dock',{v:.5,r:rnd(.95,1.05)});this.st='idle';const L=this.load,f=this.got;this.load=this.got=null;if(L)L.visible=false;f?.();return;}}
    const di=this.pos.distanceTo(h),sc=lerp(.56,1.7,clamp(di/1.4));this.g.position.copy(this.pos);this.g.scale.setScalar(sc);const f=this.st==='hold'&&this.tg?.face;if(f)d.set(...f);else d.subVectors(this.pos,h);if(d.lengthSq()<1e-5)cam.getWorldDirection(d);d.normalize();M.lookAt(b.set(0,0,0),d,a.set(0,1,0));this.g.quaternion.slerp(q.setFromRotationMatrix(M),1-Math.exp(-20*dt));if(this.st==='out'&&this.t<=dt*1.5)this.g.quaternion.copy(q);
    // the wire: slack while it flies, tighter when it holds
    this.wire.visible=true;const st=b.set(0,0,-.02).applyQuaternion(this.gun.quaternion).add(h).clone(),en=new V(0,0,.05*sc).applyQuaternion(this.g.quaternion).add(this.pos),n=this.n,sag=(this.st==='hold'?.022:.05)*di*(1+.3*Math.sin(G.t*9)*Math.exp(-this.t*2)),wv=this.st==='hold'?.02*di*Math.exp(-this.t*3):.03*di;d.subVectors(en,st).normalize();const sx=new V().crossVectors(d,a.set(0,1,0)).normalize(),sy=new V().crossVectors(sx,d);
    for(let i=0;i<=n;i++){const u=i/n,m=Math.sin(u*Math.PI),x=lerp(st.x,en.x,u)+sx.x*Math.sin(u*14+this.t*30)*wv*m,y=lerp(st.y,en.y,u)-m*sag,z=lerp(st.z,en.z,u)+sx.z*Math.sin(u*14+this.t*30)*wv*m,r=lerp(.0016,.011,clamp(u*di/1.6));for(let j=0;j<6;j++){const g=j/5*6.2832,c=Math.cos(g),e=Math.sin(g),o=(i*6+j)*3;for(let k=0;k<3;k++){const w=['x','y','z'][k],nn=sx[w]*c+sy[w]*e;this.wn[o+k]=nn;this.wp[o+k]=[x,y,z][k]+nn*r;}}}
    this.wire.geometry.attributes.position.needsUpdate=this.wire.geometry.attributes.normal.needsUpdate=true;}}
export const hook={};export const hands={L:null,R:null};export const aim={t:null,walls:[]};
export function makeHands(scene){for(const s of['L','R']){hands[s]=new Hand(s);scene.add(hands[s].root);}}
export function showHands(v){for(const s of['L','R']){hands[s].reset();hands[s].low=1;hands[s].vis(v);}document.body.classList.toggle('hands',v);}
export const recall=()=>{for(const s of['L','R'])hands[s].back(1);};
export function tickHands(dt){// what you are looking at
  let best=null,bd=1;cam.getWorldDirection(d);const own=hands.L.shown;if(own&&!P.lock)for(const t of targets){if(t.held||!t.live())continue;a.subVectors(t.at,cam.position);const l=a.length();if(l>(t.range||REACH)||l<.3)continue;const f=a.dot(d);if(f<=0)continue;const off=Math.sqrt(Math.max(0,l*l-f*f))/(t.r+l*(G.touch?.085:.05));if(off<bd){bd=off;best=t;}}
  if(best!==aim.t){aim.t=best;$('aim').classList.toggle('on',!!best);$('aimT').textContent=best?.label||'';}
  if(IN.L){IN.L=0;if(!P.lock)hands.L.fire();}if(IN.R){IN.R=0;if(!P.lock)hands.R.fire();}hands.L.tick(dt);hands.R.tick(dt);for(const s of['L','R'])$('b'+s).classList.toggle('busy',hands[s].st!=='idle');}

// the thing under a finger, on a line from the eye: gloves reach targets, bare hands reach items. Bigger and nearer to the finger wins.
const N=new THREE.Vector2(),TR=new THREE.Raycaster();
// behind a wall? A pipe or a rail in the way does not count, so a few spots around it are tried
const SR=new THREE.Raycaster(),e1=new V(),e2=new V();
function clear(at,size,l){const o=cam.position;SR.near=.2;for(const[x,y]of[[0,0],[0,1],[1,0],[-1,0]]){e2.setFromMatrixColumn(cam.matrixWorld,0);e1.copy(at).addScaledVector(e2,x*(size+.15));e1.y+=y*(size+.1);e1.sub(o).normalize();SR.set(o,e1);SR.far=l-size-.6;if(SR.far<.3)return true;let b=null;try{b=SR.intersectObjects(aim.walls,true).find(h=>h.object.visible);}catch{}if(!b)return true;}return false;}
export function under(x,y,items){const w=innerWidth,h=innerHeight;N.set(x/w*2-1,1-y/h*2);cam.updateMatrixWorld();TR.setFromCamera(N,cam);const o=TR.ray.origin,k=TR.ray.direction;let best=null,bs=1;
  const see=(t,size,reach,kind)=>{a.subVectors(t.at,o);const l=a.length(),f=a.dot(k);if(f<=0||l>reach*1.8)return;const s=Math.sqrt(Math.max(0,l*l-f*f))/(size+l*.05);if(s<bs){if(l>1.5&&t!==aim.t){if(!clear(t.at,size,l))return;}bs=s;best={t,kind,far:l>reach};}};
  for(const t of items)if(!t.live||t.live())see(t,t.tight?.13:.26,t.r+1.3,'item');if(hands.L.shown)for(const t of targets)if(t.held||t.live())see(t,t.r,t.range||REACH,'target');return best;}
export function sendTo(t,x){if(t.held){hands[t.held].back();return;}const p=x<innerWidth/2?['L','R']:['R','L'],s=p.find(s=>hands[s].st==='idle')||p.find(s=>hands[s].st!=='hold')||p[0];hands[s].send(t);}
