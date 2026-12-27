// The people in the woods: Royce, Big Wade, Junior and Miss Earline, each with their own body, clothes and gun.
// A mesh file holds place (16 bit), picture spot (16 bit), direction and how far a point goes with the head.
import * as THREE from '../lib/three.min.js?v=1';
import {height} from './block.js?v=23';
export const WHOS=['royce','wade','junior','earline'];
// you, sitting on the four-wheeler, on the dirt bike and at the wheel of the side by side: where the bars pivot and the line they turn about
const RIDE={atv:{piv:[.5,.79,0],ax:[-.289,.957,0]},sxs:{piv:[.33,1.10,0],ax:[-.581,.814,0]},dirt:{piv:[.378,.93,0],ax:[-.454,.891,0]}};
export const world=()=>loadPeople.W;
const K={};
export async function loadPeople(W){loadPeople.W=W;await Promise.all(WHOS.map(n=>load(n,W)))}
export const loadRider=n=>K['rider-'+n]?Promise.resolve():(load[n]??=load('rider-'+n,loadPeople.W).catch(e=>{load[n]=null;throw e}));
async function load(n,W){
 const[j,map,nm]=await Promise.all([fetch(`assets/${n}.json`).then(r=>r.json()),W.tex(`assets/${n}.webp`),W.tex(`assets/${n}-n.webp`,{linear:1})]),b=Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0)).buffer;let o=0;
 const take=(A,k)=>{const a=new A(b,o,k);o+=k*A.BYTES_PER_ELEMENT;return a},p=take(Uint16Array,j.n*3),P=new Float32Array(j.n*3);for(let i=0;i<p.length;i++)P[i]=j.min[i%3]+p[i]/65535*j.size[i%3];
 const uv=take(Uint16Array,j.n*2),nh=take(Int8Array,j.n*4),g=new THREE.BufferGeometry(),N=new Int8Array(j.n*4),H=new Uint8Array(j.n),A=n.startsWith('rider')?new Uint8Array(j.n):null;for(let i=0;i<j.n;i++){for(let c=0;c<3;c++)N[i*4+c]=nh[i*4+c];H[i]=Math.max(0,nh[i*4+3])*2;if(A)A[i]=Math.max(0,-nh[i*4+3])*2}
 g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2,true));g.setAttribute('normal',new THREE.BufferAttribute(N,4,true));g.setAttribute('aHead',new THREE.BufferAttribute(H,1,true));if(A)g.setAttribute('aArm',new THREE.BufferAttribute(A,1,true));g.setIndex(new THREE.BufferAttribute(take(Uint16Array,j.t*3),1));g.computeBoundingSphere();
 K[n]={g,map,nm,neck:new THREE.Vector3(...j.neck)}}
// the head turns about the neck and the chest rises a little with each breath
const TURN='attribute float aHead;uniform vec4 uHd;uniform vec3 uNk;vec3 hd(vec3 p){float a=uHd.x*aHead,b=uHd.y*aHead,c=cos(a),s=sin(a);p=vec3(p.x*cos(b)-p.y*sin(b),p.x*sin(b)+p.y*cos(b),p.z);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}';
const MOVE='transformed=hd(transformed-uNk)+uNk;transformed.x+=uHd.z*.005*smoothstep(.95,1.2,position.y)*(1.-smoothstep(1.35,1.5,position.y));transformed.x+=uHd.w*.004*position.y;';
// the hands stay on the bars, and the arms follow them
const ARMS='attribute float aArm;uniform vec4 uAx;uniform vec3 uPv;vec3 arm(vec3 p){vec3 u=uAx.xyz;float c=cos(uAx.w),s=sin(uAx.w);return p*c+cross(u,p)*s+u*dot(u,p)*(1.-c);}',REACH='transformed=mix(transformed,uPv+arm(transformed-uPv),aArm);';
export class Person{
 constructor(name,seed=0){const k=K[name],W=loadPeople.W;this.name=name;this.t=seed*7.3;this.u={uHd:{value:new THREE.Vector4()},uNk:{value:k.neck}};this.look=0;const R=RIDE[name.replace('rider-','')],vh=R?TURN+ARMS:TURN,mv=R?MOVE+REACH:MOVE;if(R){this.u.uAx={value:new THREE.Vector4(...R.ax,0)};this.u.uPv={value:new THREE.Vector3(...R.piv)}}this.nod=0;this.want=0;this.next=0;
  const m=this.mat=W.atm(new THREE.MeshStandardMaterial({map:k.map,roughness:1,metalness:0,side:THREE.DoubleSide}),{key:R?'rider':'person',spec:'.45',uniforms:{...this.u,uNm:{value:k.nm}},vh,v:mv,vn:'objectNormal=hd(objectNormal);',
   fh:'uniform sampler2D uNm;',
   fr:'vec3 nq=texture2D(uNm,vMapUv).xyz;roughnessFactor=nq.z;',
   // the bump picture is laid out with the colour picture, so its directions come from how both run across the screen
   fn:'{vec2 e=nq0.xy*2.-1.;vec3 q0=dFdx(vFV),q1=dFdy(vFV),qn=normal*faceDirection;vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);vec3 a=cross(q1,qn),b=cross(qn,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B));float sc=d==0.?0.:inversesqrt(d);normal=normalize(T*e.x*sc+B*e.y*sc+qn*sqrt(max(.05,1.-dot(e,e))))*faceDirection;}',
   // blaze orange gives back more light than falls on it as orange
   fe:'{vec3 c=diffuseColor.rgb;float bz=smoothstep(3.2,5.,c.r/(c.g+.004))*smoothstep(.10,.3,c.r)*step(c.b,.10);diffuseColor.rgb*=1.-.22*bz;totalEmissiveRadiance+=c*bz*.17*(uFogC+uSunC*.06);}'});
  const b=m.onBeforeCompile;m.onBeforeCompile=(s,r)=>{b(s,r);s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nvec3 nq0=texture2D(uNm,vMapUv).xyz;')};
  this.dep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});this.dep.onBeforeCompile=s=>{Object.assign(s.uniforms,this.u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+vh).replace('#include <begin_vertex>','#include <begin_vertex>\n'+mv)};
  this.root=new THREE.Mesh(k.g,m);this.root.castShadow=this.root.receiveShadow=true;this.root.customDepthMaterial=this.dep}
 at(x,z,h,g,spot){this.root.position.set(x,height(x,z)-.01,z);this.root.rotation.y=Math.PI/2-h;this.h=h;g?.add(this.root);spot?.(x,z,.6,.5);return this}
 // look: where they'd like to face, off their body line; null and they glance about on their own
 pose(dt,look=null){this.t+=dt;if((this.next-=dt)<0){this.next=2.5+Math.random()*5;this.want=(Math.random()-.5)*1.2}const w=Math.max(-1.05,Math.min(1.05,look??this.want)),k=Math.min(1,dt*2.6);this.look+=(w-this.look)*k;this.u.uHd.value.set(-this.look,Math.sin(this.t*.31)*.03,Math.sin(this.t*1.45),Math.sin(this.t*.43)*.6)}
 // bars: how far the handlebars are turned, left positive
 ride(dt,bars){this.pose(dt,-bars*1.3);this.u.uAx.value.w=bars;this.u.uHd.value.w=0}
 drop(){this.root.removeFromParent();this.mat.dispose();this.dep.dispose()}
}
