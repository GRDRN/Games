// The audience: seated people drawn many at a time. Each has an amount shown, a head turn toward the booth.
import {THREE,HOUSE,U,UH,DYN,b64,COMMONX,NMAPX,envU} from './gfx.js';
import {clamp,damp} from './util.js';
const AISLE=.72,PIT=.56,fl=z=>-3-1.15*clamp((-z-1.5)/11.5);export const rowZ=r=>-2.35-.98*r,seatX=(s,k)=>s*(AISLE+PIT*(k+.5)),F9={x:AISLE+PIT*.5,y:fl(rowZ(5)),z:rowZ(5)};export const floorY=fl;
const VS=`precision highp float;uniform mat4 viewMatrix,projectionMatrix;in vec4 position,normal,color;in vec4 iP;in vec4 iA;uniform float s,head;uniform vec3 piv;out vec3 vP,vN;out float vL,vK;
void main(){vec3 p=position.xyz*s*iA.w,n=normal.xyz;float c,q;if(head>.5){float a=iA.x*2.35,b=iA.y*.38;c=cos(b);q=sin(b);p=vec3(p.x*c-p.y*q,p.x*q+p.y*c,p.z);n=vec3(n.x*c-n.y*q,n.x*q+n.y*c,n.z);c=cos(a);q=sin(a);p=vec3(p.x*c+p.z*q,p.y,-p.x*q+p.z*c);n=vec3(n.x*c+n.z*q,n.y,-n.x*q+n.z*c);p+=piv*iA.w;}
 // body x is forward: seats face the screen, down the hall
 c=cos(1.5708+iP.w);q=sin(1.5708+iP.w);p=vec3(p.x*c+p.z*q,p.y,-p.x*q+p.z*c);n=vec3(n.x*c+n.z*q,n.y,-n.x*q+n.z*c);vP=p+iP.xyz;vN=n;vL=color.r;vK=iA.z;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
const FS=COMMONX+DYN+`uniform vec3 cameraPosition;uniform float gain;in vec3 vP,vN;in float vL,vK;out vec4 o;float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){if(hs(floor(gl_FragCoord.xy))>vK)discard;vec3 n=normalize(vN),v=normalize(cameraPosition-vP);vec3 df=vec3(0.),sp=vec3(0.);lampsD(vP,n,v,.8,vec3(.03),1.,df,sp);df+=amb;float rim=pow(1.-max(dot(n,v),0.),3.);float l=dot(vL*vL*df*(1.+rim*2.)+sp*.5,vec3(.3,.59,.11))*.8;o=vec4(vec3(l*(.85+.3*hs(floor(gl_FragCoord.xy*.7)+fract(time*3.)))*gain),1.);}`;
export const people=[];let M=[];export const CU={gain:{value:1}};
export async function loadCrowd(){const j=await(await fetch('a/crowd.json')).json(),B=b64(j.d);const S=[];let sd=7;const rn=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let r=0;r<11;r++)for(const s of[-1,1])for(let k=0;k<8;k++){if(s===1&&k===0&&r>=5&&r<=8||s===1&&k===1&&(r===6||r===7))continue;S.push({r,s,k,o:rn()});}S.sort((a,b)=>a.o-b.o);
 S.forEach((q,i)=>people.push({x:seatX(q.s,q.k),z:rowZ(q.r),r:q.r,y:fl(rowZ(q.r)),yaw:(rn()-.5)*.3,sc:.95+.1*rn(),v:i%3,show:0,want:0,turn:0,wturn:0,up:0,wup:0,rate:.6+rn(),o:q.o,i}));
 for(let v=0;v<3;v++)for(const h of[0,1]){const p=j.parts[v*2+h],q=new THREE.InstancedBufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(new Int16Array(B,p.p,p.nv*4),4));q.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(B,p.N,p.nv*4),4,true));q.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(B,p.c,p.nv*4),4,true));q.setIndex(new THREE.BufferAttribute(new Uint16Array(B,p.i,p.ni),1));
  const L=people.filter(a=>a.v===v),a=new THREE.InstancedBufferAttribute(new Float32Array(L.length*4),4),b=new THREE.InstancedBufferAttribute(new Float32Array(L.length*4),4);b.setUsage(THREE.DynamicDrawUsage);a.setUsage(THREE.DynamicDrawUsage);q.setAttribute('iP',a);q.setAttribute('iA',b);q.instanceCount=0;
  const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,uniforms:{...U,...UH,...envU('house'),...CU,s:{value:j.s},head:{value:h},piv:{value:new THREE.Vector3(...p.piv)}}});const o=new THREE.Mesh(q,m);o.frustumCulled=false;o.userData.noenv=1;HOUSE.add(o);M.push({o,q,L,a,b,m});}}
export const crowdSet=(n,turn=0,up=0)=>people.forEach((p,i)=>{p.want=i<n?1:0;p.wturn=turn;p.wup=up;});
export const crowdSnap=()=>people.forEach(p=>{p.show=p.want;p.turn=p.wturn;p.up=p.wup;});
export function crowdTick(dt){for(const p of people){p.show=damp(p.show,p.want,.8*p.rate,dt);if(Math.abs(p.show-p.want)<.02)p.show=p.want;p.turn=damp(p.turn,p.wturn,1.1*p.rate,dt);p.up=damp(p.up,p.wup,1.1*p.rate,dt);}
 for(const m of M){let n=0;for(const p of m.L)if(p.show>.02){m.a.setXYZW(n,p.x,p.y+.02,p.z+.03,p.yaw);m.b.setXYZW(n,p.turn*(p.x<0?-1:1),p.up,p.show,p.sc);n++;}m.q.instanceCount=n;m.o.visible=n>0;m.a.needsUpdate=m.b.needsUpdate=true;}}
export const crowdLights=u=>{for(const m of M)for(const k in u)if(m.m.uniforms[k])m.m.uniforms[k]=u[k];};
