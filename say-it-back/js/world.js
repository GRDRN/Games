// Loads the baked rooms and the moving parts, and makes their materials.
import*as THREE from'three';import{R,PHONE,Solid,store}from'./core.js';
const TL=new THREE.TextureLoader(),T={};
export const tex=(n,srgb=0,rep=1)=>T[n]||(T[n]=(()=>{const t=TL.load('a/'+n+'.webp');if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=PHONE?3:8;return t;})());
const dec=(s,A)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new A(a.buffer);};
function geo(o,lo,s){const g=new THREE.BufferGeometry(),p=dec(o.p,Uint16Array),f=new Float32Array(p.length);for(let i=0;i<p.length;i+=3)for(let k=0;k<3;k++)f[i+k]=lo[k]+p[i+k]/65535*s;g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('normal',new THREE.BufferAttribute(dec(o.n,Int8Array),3,true));
  if(o.u){const u=dec(o.u,Int16Array),v=new Float32Array(u.length);for(let i=0;i<u.length;i++)v[i]=u[i]/32767*o.us;g.setAttribute('uv',new THREE.BufferAttribute(v,2));}if(o.l)g.setAttribute('uvl',new THREE.BufferAttribute(dec(o.l,Uint16Array),2,true));
  if(o.c){const c=dec(o.c,Uint8Array),v=new Uint8Array(c.length*3);for(let i=0;i<c.length;i++)v[i*3]=v[i*3+1]=v[i*3+2]=c[i];g.setAttribute('color',new THREE.BufferAttribute(v,3,true));}g.setIndex(new THREE.BufferAttribute(dec(o.i,o.big?Uint32Array:Uint16Array),1));return g;}
// blue of the shape picture holds roughness
const NM=`vec3 mapN;mapN.xy=(texture2D(normalMap,vNormalMapUv).xy*2.-1.)*normalScale;mapN.z=sqrt(max(.05,1.-dot(mapN.xy,mapN.xy)));normal=normalize(tbn*mapN);`,RO='float roughnessFactor=clamp(roughness*texture2D(normalMap,vNormalMapUv).b*1.6,.07,1.);';
const REPK={};
export function base(n){const[t0,h='']=n.split('#'),[c,f]=h.split('/'),o={color:c.length===6?new THREE.Color('#'+c):0xffffff,roughness:.85,metalness:0};
  if(t0==='print'){o.map=tex('t_print',1,0);o.roughness=.55;}else if(t0==='huff'){o.map=tex('huff_c',1,0);o.normalMap=tex('t_felt_n');o.roughness=.63;}else if(t0){const m=t0==='skin'?'leather':t0;o.map=tex('t_'+m,1);o.normalMap=tex('t_'+m+'_n');o.roughness=.63;if(t0==='zinc')o.metalness=.35;}
  if(f==='m'){o.metalness=.85;o.roughness=.5;}if(f==='s')o.roughness=.12;return o;}
const patch=(s,m)=>{if(m.normalMap)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',RO).replace('#include <normal_fragment_maps>',NM);};
// moving things: lit by the lamp and by the room's own reflections
const DM={};export function dyn(n,o={}){const k=n+JSON.stringify(o);if(DM[k])return DM[k];if(n[0]==='!'){const[c,p='1']=n.slice(1).split('*');return DM[k]=new THREE.MeshBasicMaterial({color:new THREE.Color('#'+c).multiplyScalar(+p.split(',').pop())});}
  const m=new THREE.MeshStandardMaterial({...base(n),...o});m.onBeforeCompile=s=>patch(s,m);m.customProgramCacheKey=()=>'d'+!!m.normalMap;return DM[k]=m;}
// rooms: light was worked out beforehand, once with the power off and once with it on
const LFM=`vec3 bk=vec3(0.);{vec3 q=texture2D(lA,vL).rgb;bk+=q*q*kA;q=texture2D(lB,vL).rgb;bk+=q*q*kB;}irradiance+=bk*PI*(1.+.55*dot(normal-nonPerturbedNormal,normalize(vec3(.3,.8,.5))));
#ifdef ENVMAP_TYPE_CUBE_UV
{vec3 r=reflect(-geometryViewDir,geometryNormal);r=normalize(mix(r,geometryNormal,pow4(material.roughness)));r=transformDirectionByInverseViewMatrix(r,viewMatrix);vec3 a=(bMax-vW)/r,b=(bMin-vW)/r,c=max(a,b);float d=min(min(c.x,c.y),c.z);vec3 e=vW+r*max(d,0.)-bCen;radiance+=textureCubeUV(envMap,normalize(e),material.roughness).rgb*envMapIntensity*(.3+.7*smoothstep(0.,.16,dot(bk,vec3(.33))));}
#endif`;
export class Room{constructor(name){this.name=name;this.g=new THREE.Group();this.glow=[];this.on=0;this.S=[];this.u={lA:{value:null},lB:{value:null},kA:{value:new THREE.Vector3()},kB:{value:new THREE.Vector3()},bMin:{value:new THREE.Vector3()},bMax:{value:new THREE.Vector3()},bCen:{value:new THREE.Vector3()}};}
  async load(){const d=this.d=await(await fetch(`a/r_${this.name}.json`)).json(),st=['a','b'].filter(s=>d.lm[s]),u=this.u,L={};
    const pic=n=>new Promise((r,j)=>TL.load('a/'+n+'.webp',t=>{if(PHONE&&n.startsWith('lm_')&&store.get('small',0)){const c=document.createElement('canvas');c.width=c.height=t.image.width>>1;c.getContext('2d').drawImage(t.image,0,0,c.width,c.height);t.image=c;}r(t);},undefined,j));
    await Promise.all(st.map(async s=>{const t=await pic(`lm_${this.name}_${s}`);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;L[s]=t;const e=await pic(`ev_${this.name}_${s}`);L['e'+s]=envOf(e,d.lm['e'+s]);}));
    u.lA.value=L.a||L.b;u.lB.value=L.b||L.a;this.env={a:L.ea||L.eb,b:L.eb||L.ea};this.two=st.length>1;u.bMin.value.set(...d.box.slice(0,3));u.bMax.value.set(...d.box.slice(3));u.bCen.value.set(...d.env);
    this.mats=[];for(const p of d.parts){const g=geo(p,d.lo,d.s);let m;if(p.m[0]==='!'){const[c,k='1']=p.m.slice(1).split('*'),v=k.split(',').map(Number);m=new THREE.MeshBasicMaterial();this.glow.push({m,c:new THREE.Color('#'+c),a:v[0],b:v.at(-1)});}else{m=new THREE.MeshStandardMaterial(base(p.m));m.envMap=this.env.a;m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);patch(s,m);
        s.vertexShader='attribute vec2 uvl;varying vec2 vL;varying vec3 vW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvL=uvl;vW=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='varying vec2 vL;varying vec3 vW;uniform sampler2D lA,lB;uniform vec3 kA,kB,bMin,bMax,bCen;\n'+s.fragmentShader.replace('#include <lights_fragment_maps>',LFM);};m.customProgramCacheKey=()=>'r'+!!m.normalMap;this.mats.push(m);}
      const q=new THREE.Mesh(g,m);q.castShadow=p.m[0]!=='!';q.receiveShadow=true;q.matrixAutoUpdate=false;this.g.add(q);}
    delete d.parts;this.power(0);return this;}
  // 0 = off, 1 = on, between = flickering up; dim scales everything
  power(v,dim=1){this.on=v;const d=this.d.lm,u=this.u;if(this.two){u.kA.value.setScalar(d.a*(1-v)*dim);u.kB.value.setScalar(d.b*v*dim);}else{u.kA.value.setScalar((d.a||d.b)*dim);u.kB.value.setScalar(0);}const e=v>.5?this.env.b:this.env.a;for(const m of this.mats){m.envMap=e;m.envMapIntensity=dim;}for(const g of this.glow)g.m.color.copy(g.c).multiplyScalar(((1-v)*g.a+v*g.b)*dim);this.now=e;this.dim=dim;}
  solids(S){for(const[a,b,c,d,l]of this.d.solid)this.S.push(S.box(a,b,c,d,l));}
  drop(){this.g.traverse(m=>{m.geometry?.dispose();m.material?.dispose();});this.u.lA.value?.dispose();this.u.lB.value?.dispose();for(const k in this.env)this.env[k].dispose?.();}}
let pm;function envOf(t,k){pm??=new THREE.PMREMGenerator(R);const w=t.image.width,h=t.image.height,c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(t.image,0,0);const d=x.getImageData(0,0,w,h).data,f=new Float32Array(w*h*4);
  // Blender's middle of the picture looks along -z here; three.js wants it along +x
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const s=((h-1-j)*w+(i+w/4)%w)*4,o=(j*w+i)*4;for(let q=0;q<3;q++)f[o+q]=(d[s+q]/255)**2*k;f[o+3]=1;}
  const e=new THREE.DataTexture(f,w,h,THREE.RGBAFormat,THREE.FloatType);e.mapping=THREE.EquirectangularReflectionMapping;e.needsUpdate=true;const r=pm.fromEquirectangular(e).texture;e.dispose();t.dispose();return r;}
// moving parts by name
let PJ;const PG={};export async function loadParts(){PJ=await(await fetch('a/parts.json')).json();}
export const geos=n=>PG[n]||(PG[n]=PJ[n].map(o=>({m:o.m,g:geo(o,o.lo,o.s)})));
export function part(n,o={}){const g=new THREE.Group();for(const q of geos(n)){const opt={};if(q.g.attributes.color)opt.vertexColors=true;let nm=q.m;if(nm==='skin')nm='skin#'+(o.skin||'c98a1c');const m=new THREE.Mesh(q.g,dyn(nm,opt));m.castShadow=o.cast!==false&&nm[0]!=='!';m.receiveShadow=o.cast!==false;g.add(m);}g.name=n;return g;}
export function many(n,list,o={}){const G=new THREE.Group(),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3();for(const k of geos(n)){const I=new THREE.InstancedMesh(k.g,dyn(k.m),list.length);list.forEach((t,i)=>{M.compose(p.set(t[0],t[1],t[2]),q.setFromEuler(e.set(0,t[3]||0,0)),s.setScalar(t[4]||1));I.setMatrixAt(i,M);});I.castShadow=!!o.cast;I.frustumCulled=false;G.add(I);}return G;}
