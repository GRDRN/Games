// Wild hog, turkey and cottontail for the hunting games: one skinned mesh each, with ready-made movement clips.
//   const kit=await loadCritter('hog','assets/');          once per kind
//   const c=new Critter(kit,1.1);scene.add(c.root);        size 1 is a grown animal (hog 0.8 m at the shoulder); a pig is about .45
//   c.move('walk',metres);                                 walk, run and fly by the ground covered since the last frame, so feet don't slide
//   c.play('graze',0..1) c.play('look',q) c.play('fall',q) one-way clips by how far along they are. nib, flick and fly loop: c.loop('nib',seconds,dt)
// The model faces +x, stands on y=0 and its right side is +z. Clips: walk run graze nib look flick fall, and for the turkey fly and flush.
import * as THREE from '../lib/three.min.js?v=2';
export async function loadCritter(name,dir='assets/',world){
 const[m,rig,map]=await Promise.all([fetch(`${dir}${name}-mesh.json`).then(r=>r.json()),fetch(`${dir}${name}.json`).then(r=>r.json()),world?.tex?world.tex(`${dir}${name}.webp`):new THREE.TextureLoader().loadAsync(`${dir}${name}.webp`)]);
 const b=Uint8Array.from(atob(m.b64),c=>c.charCodeAt(0)).buffer,[n,ni]=new Uint32Array(b,0,2);let o=12;const take=(A,k)=>{const a=new A(b.slice(o,o+k*A.BYTES_PER_ELEMENT));o+=k*A.BYTES_PER_ELEMENT;return a},B=(a,k,q)=>new THREE.BufferAttribute(a,k,q);
 const g=new THREE.BufferGeometry();g.setAttribute('position',B(take(Float32Array,n*3),3));g.setAttribute('uv',B(take(Float32Array,n*2),2));g.setIndex(B(take(Uint32Array,ni),1));g.setAttribute('normal',B(take(Int8Array,n*4),4,true));g.setAttribute('skinIndex',B(take(Uint8Array,n*4),4));g.setAttribute('skinWeight',B(take(Uint8Array,n*4),4,true));g.setAttribute('aAux',B(take(Uint8Array,n*4),4,true));g.computeBoundingSphere();g.boundingSphere.radius*=1.5;
 map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return{name,rig,geo:g,mat:new THREE.MeshStandardMaterial({map,roughness:.88,side:name==='turkey'?THREE.DoubleSide:THREE.FrontSide})}}
export class Critter{
 constructor(kit,size=1){this.kit=kit;const r=kit.rig;this.B={};this.root=new THREE.Group();this.body=new THREE.Group();this.root.add(this.body);this.root.scale.setScalar(size);this.size=size;
  const bones=r.names.map((n,i)=>{const b=new THREE.Bone(),p=r.par[i],h=r.heads[i];b.name=n;b.rotation.order='YZX';b.position.fromArray(p<0?h:h.map((v,k)=>v-r.heads[p][k]));return this.B[n]=b});r.par.forEach((p,i)=>(p<0?this.body:bones[p]).add(bones[i]));
  this.mesh=new THREE.SkinnedMesh(kit.geo,kit.mat);this.mesh.bind(new THREE.Skeleton(bones,r.heads.map(h=>new THREE.Matrix4().makeTranslation(-h[0],-h[1],-h[2]))),new THREE.Matrix4());this.mesh.castShadow=true;this.body.add(this.mesh);this.ph=Math.random();this.play('look',0)}
 set(clip,x){const c=this.kit.rig.clips[clip],n=c.n;x=c.loop?((x%1)+1)%1*n:Math.min(1,Math.max(0,x))*(n-1);const i=Math.floor(x),j=c.loop?(i+1)%n:Math.min(n-1,i+1),f=x-i,mix=(a,k)=>a[i][k]+(a[j][k]-a[i][k])*f;
  for(const q in this.B){const b=this.B[q],a=c.b[q];if(a){b.rotation.set(mix(a,0),mix(a,1),mix(a,2));b.scale.setScalar(Math.max(.001,mix(a,3)))}else{b.rotation.set(0,0,0);b.scale.setScalar(1)}}
  this.body.position.set(mix(c.root,0),mix(c.root,1),0);this.body.rotation.x=mix(c.root,2);this.clip=clip}
 play(clip,q){this.set(clip,q)}
 move(clip,metres){this.ph+=metres/this.size/(this.kit.rig.clips[clip].metres||1);this.set(clip,this.ph)}
 loop(clip,seconds,dt){this.ph+=dt/seconds;this.set(clip,this.ph)}
 dispose(){this.root.removeFromParent();this.mesh.skeleton.dispose()}}
