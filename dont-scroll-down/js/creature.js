// Loads a sculpted creature (skinned body, separate head) and gives its bones easy names.
import * as THREE from 'three';
const dec=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer);};
const TL=new THREE.TextureLoader();
export const tex=(n,srgb,cb)=>{const t=TL.load('a/'+n+'.webp',cb);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;};
function geo(o){const p=dec(o.p,Int16Array),f=new Float32Array(p.length),n=dec(o.n,Int8Array),fn=new Float32Array(n.length),u=dec(o.u,Uint16Array),fu=new Float32Array(u.length);
  for(let i=0;i<p.length;i++){f[i]=p[i]/32767*o.s;fn[i]=n[i]/127;}for(let i=0;i<u.length;i+=2){fu[i]=u[i]/65535;fu[i+1]=1-u[i+1]/65535;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('normal',new THREE.BufferAttribute(fn,3));g.setAttribute('uv',new THREE.BufferAttribute(fu,2));g.setIndex(new THREE.BufferAttribute(dec(o.i,Uint16Array),1));return g;}
const cache={};
export async function data(n){return cache[n]||(cache[n]=(async()=>{const o=await(await fetch('a/'+n+'.json')).json(),T={};await Promise.all(['head','body'].flatMap(p=>['c','n'].map(k=>new Promise((r,j)=>{T[p+k]=TL.load(`a/${n}_${p}_${k}.webp`,r,undefined,j);if(k==='c')T[p+k].colorSpace=THREE.SRGBColorSpace;T[p+k].anisotropy=4;}))));return{o,T};})());}
export async function creature(n,opt={}){
  const{o,T}=await data(n),g=geo(o.body),si=dec(o.body.si,Uint8Array),sw=dec(o.body.sw,Uint8Array),w=new Float32Array(sw.length);for(let i=0;i<sw.length;i++)w[i]=sw[i]/255;
  g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint16Array(si),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(w,4));
  const mat=p=>new THREE.MeshStandardMaterial({map:T[p+'c'],normalMap:T[p+'n'],roughness:opt.rough??(p==='head'?.5:.85),metalness:0,envMapIntensity:.4});
  const B={},bones0=[],bones=o.bones.map(([name,par,pos])=>{const b=new THREE.Bone();b.name=name;b.position.fromArray(pos);if(par>=0){const q=o.bones[par][2];b.position.sub(new THREE.Vector3(...q));bones0[par].add(b);}bones0.push(b);b.userData.p=b.position.clone();B[name]=b;return b;});
  const m=new THREE.SkinnedMesh(g,mat('body'));m.add(bones[0]);m.updateMatrixWorld(true);m.bind(new THREE.Skeleton(bones));m.frustumCulled=false;m.castShadow=true;
  const h=new THREE.Mesh(geo(o.head),mat('head')),hb=o.bones.find(b=>b[0]==='head')[2];h.position.set(o.hc[0]-hb[0],o.hc[1]-hb[1],o.hc[2]-hb[2]);h.castShadow=true;B.head.add(h);h.frustumCulled=false;
  const root=new THREE.Group();root.add(m);root.visible=false;
  return{root,mesh:m,headMesh:h,B,name:n,rest(){for(const k in B){B[k].rotation.set(0,0,0);B[k].position.copy(B[k].userData.p);}},mats:[m.material,h.material]};
}
