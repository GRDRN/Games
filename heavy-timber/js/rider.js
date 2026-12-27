// You, on the ATV and at the wheel of the side by side. The body and clothes are the seated people made for Turn 'Em Loose.
// A mesh file holds place (16 bit), picture spot (16 bit), direction and one weight: above zero goes with the head, below with the arms.
import * as THREE from '../lib/three.min.js?v=2';
const RIDE={atv:{f:'atv',piv:[.5,.79,0],ax:[-.289,.957,0],z:0},bike:{f:'dirt',piv:[.378,.93,0],ax:[-.454,.891,0],z:0},utv:{f:'sxs',piv:[.33,1.10,0],ax:[-.581,.814,0],z:-.35}},K={};
export const loadRider=(W,k)=>K[k]??=load(W,k).catch(e=>{K[k]=null;throw e});
async function load(W,k){const R=RIDE[k],n='rider-'+R.f,[j,map,nm]=await Promise.all([fetch(`assets/${n}.json`).then(r=>r.json()),W.tex(`assets/${n}.webp`),W.tex(`assets/${n}-n.webp`,{linear:1})]),b=Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0)).buffer;let o=0;
 const take=(A,c)=>{const a=new A(b,o,c);o+=c*A.BYTES_PER_ELEMENT;return a},p=take(Uint16Array,j.n*3),P=Float32Array.from(p,(v,i)=>j.min[i%3]+v/65535*j.size[i%3]),uv=take(Uint16Array,j.n*2),nh=take(Int8Array,j.n*4),g=new THREE.BufferGeometry(),N=new Int8Array(j.n*4),L=new Uint8Array(j.n*2);
 for(let i=0;i<j.n;i++){for(let c=0;c<3;c++)N[i*4+c]=nh[i*4+c];const w=nh[i*4+3];L[i*2]=Math.max(0,w)*2;L[i*2+1]=Math.max(0,-w)*2}
 const set=(n,a,c,f)=>g.setAttribute(n,new THREE.BufferAttribute(a,c,f));set('position',P,3);set('uv',uv,2,true);set('normal',N,4,true);set('aLimb',L,2,true);g.setIndex(new THREE.BufferAttribute(take(Uint16Array,j.t*3),1));
 // the head turns about the neck; the hands stay on the bars and the arms follow them
 const u={uHd:{value:0},uBar:{value:0},uSeat:{value:0},uNk:{value:new THREE.Vector3(...j.neck)},uAx:{value:new THREE.Vector3(...R.ax)},uPv:{value:new THREE.Vector3(...R.piv)}},
  vh='attribute vec2 aLimb;varying float vArm;uniform float uHd,uBar;uniform vec3 uNk,uAx,uPv;vec3 hd(vec3 p){float a=uHd*aLimb.x,c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}vec3 arm(vec3 p){float c=cos(uBar),s=sin(uBar);return p*c+cross(uAx,p)*s+uAx*dot(uAx,p)*(1.-c);}',
  v='vArm=aLimb.y;transformed=hd(transformed-uNk)+uNk;transformed=mix(transformed,uPv+arm(transformed-uPv),aLimb.y);',
  m=W.atm(new THREE.MeshStandardMaterial({map,roughness:1,metalness:0,side:THREE.DoubleSide}),{key:'rider',spec:'.45',uniforms:{...u,uNm:{value:nm}},vh,v,vn:'objectNormal=hd(objectNormal);',fh:'varying float vArm;uniform float uSeat;uniform sampler2D uNm;',
   f:'if(uSeat>.5&&vArm<.12)discard;\n#include <map_fragment>',fr:'roughnessFactor=nq0.z;',
   // the bump picture is laid out with the colour picture, so its directions come from how both run across the screen
   fn:'{vec2 e=nq0.xy*2.-1.;vec3 q0=dFdx(vFV),q1=dFdy(vFV),qn=normal*faceDirection;vec2 s0=dFdx(vMapUv),s1=dFdy(vMapUv);vec3 a=cross(q1,qn),b=cross(qn,q0),T=a*s0.x+b*s1.x,B=a*s0.y+b*s1.y;float d=max(dot(T,T),dot(B,B));float sc=d==0.?0.:inversesqrt(d);normal=normalize(T*e.x*sc+B*e.y*sc+qn*sqrt(max(.05,1.-dot(e,e))))*faceDirection;}',
   // blaze orange gives back more light than falls on it as orange
   fe:'{vec3 c=diffuseColor.rgb;float bz=smoothstep(3.2,5.,c.r/(c.g+.004))*smoothstep(.10,.3,c.r)*step(c.b,.10);diffuseColor.rgb*=1.-.22*bz;totalEmissiveRadiance+=c*bz*.17*(uFogC+uSunC*.06);}'}),q=m.onBeforeCompile;
 m.onBeforeCompile=(s,r)=>{q(s,r);s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\nvec3 nq0=texture2D(uNm,vMapUv).xyz;')};
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});d.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+vh).replace('#include <begin_vertex>','#include <begin_vertex>\n'+v)};
 const me=new THREE.Mesh(g,m);me.castShadow=me.receiveShadow=true;me.customDepthMaterial=d;me.frustumCulled=false;me.position.z=R.z;
 // bars: how far they are turned, left positive. seat: only your arms show
 me.userData.ride=(dt,bars,seat)=>{u.uBar.value=Math.max(-.85,Math.min(.85,bars));u.uHd.value+=(bars*.8-u.uHd.value)*Math.min(1,dt*4);u.uSeat.value=seat?1:0};return me}
