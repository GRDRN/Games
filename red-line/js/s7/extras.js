// what is in your hand, and the dust in the light
import {THREE,scene,cam,U,torch,dynMat,b64,tex,main} from './gfx.js';
import {PHONE,lerp,damp,clamp} from '../util.js';const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const hand=new THREE.Group();
const mark=o=>o.traverse(q=>{q.frustumCulled=false;q.userData.nosh=1;});
const HI={value:0};
export async function loadExtras(){
 const white=(g,c,r)=>{const n=g.attributes.position.count,a=new Uint8Array(n*4);for(let i=0;i<n;i++){a[i*4]=Math.sqrt(c[0])*255;a[i*4+1]=Math.sqrt(c[1])*255;a[i*4+2]=Math.sqrt(c[2])*255;a[i*4+3]=r*255;}g.setAttribute('color',new THREE.BufferAttribute(a,4,true));return g;};
 const mk=(m,o)=>{const q=dynMat(m,{wear:0,...o});q.uniforms.uvR.value.set(0,0,1,1);return q;},own=q=>{q.uniforms.tI={value:0};return q;};
 const g=new THREE.Group(),mt=own(mk('metal',{metal:.75})),pl=own(mk('plain',{metal:0})),lens={value:V()},le=own(mk('plain',{emit:lens}));hand.userData.lens=lens;
 const C=(a,b,l,z,c=[.07,.075,.08],r=.42,m=mt)=>{const q=new THREE.Mesh(white(new THREE.CylinderGeometry(a,b,l,32).rotateX(-Math.PI/2),c,r),m);q.position.z=z;g.add(q);};
 C(.0165,.0165,.075,-.0675);C(.0168,.0168,.085,.0125,[.05,.052,.056],.55);C(.0172,.0172,.012,.061);C(.0265,.0172,.034,-.122);for(const z of[-.108,-.114,-.120])C(.0172+(-z-.105)*.27+.0008,.0172+(-z-.105)*.27+.0002,.0022,z);C(.0275,.0272,.030,-.154);C(.0290,.0290,.007,-.172,[.5,.5,.48],.28);C(.025,.025,.002,-.1762,[.3,.3,.28],.2,le);
 const torchParts=[...g.children];hand.userData.g=g;hand.add(g);
 const h=await(await fetch('a/hand.json')).json(),geo=o=>{const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.BufferAttribute(Float32Array.from(new Int16Array(b64(o.p)),v=>v/1e4),3));q.setAttribute('normal',new THREE.BufferAttribute(Float32Array.from(new Int8Array(b64(o.n)),v=>v/127),3));q.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(b64(o.u)),2,true));q.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(o.i)),1));white(q,[1,1,1],.5);return q;};
 const skT={map:await tex('a/hand_c.webp',false),nrm:await tex('a/hand_n.webp',false)},clT={map:await tex('a/t_cloth.webp'),nrm:await tex('a/t_cloth_n.webp')},sk=own(mk('plain',skT)),cl=own(mk('woven',clT)),half=q=>{q.uniforms.tI=HI;return q;},skL=half(mk('plain',skT)),clL=half(mk('woven',clT));
 const g2=new THREE.Group();for(const k in h){if(!h[k]?.p)continue;const G_=geo(h[k]),c=/sl|cu|cloth/.test(k),m=new THREE.Mesh(G_,c?cl:sk),m2=new THREE.Mesh(G_,c?clL:skL);g.add(m);g2.add(m2);if(c){G_.computeBoundingBox();const z0=G_.boundingBox.min.z;m2.scale.z=2.8;m2.position.z=z0*(1-2.8);}}hand.userData.t=torchParts;hand.userData.g2=g2;g2.visible=false;
 mark(hand);hand.visible=false;scene.add(hand);
 // dust and small flying things in the light
 const n=PHONE?110:260,dg=new THREE.BufferGeometry(),dp=new Float32Array(n*3),ds=new Float32Array(n);for(let i=0;i<n*3;i++)dp[i]=Math.random()*3;for(let i=0;i<n;i++)ds[i]=Math.random();dg.setAttribute('position',new THREE.BufferAttribute(dp,3));dg.setAttribute('s',new THREE.BufferAttribute(ds,1));
 DU.m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:U.time,o:{value:V()},tP:U.tP,tD:U.tD,tI:U.tI,tC:U.tC,lan:U.lan,w:{value:0},px:{value:400}},vertexShader:'precision highp float;uniform mat4 viewMatrix,projectionMatrix;in vec3 position;in float s;uniform vec3 o,tP,tD,tC;uniform float time,tI,px,lan,w;out vec3 c;void main(){float t=time*(.4+s);vec3 p=position+vec3(sin(t*.31+s*40.)*.35,sin(t*.23+s*71.)*.2-time*.012,cos(t*.27+s*23.)*.35-w);p=o+mod(p-o,3.)-1.5;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;vec3 l=p-tP;float d=length(l);float b=smoothstep(.88,.99,dot(l/d,tD))/(.6+d*d*.5)*tI*.055;c=tC*min(b,.6);float z=-v.z,q=(.0022+.005*s*s*s)*px/max(z,.1);gl_PointSize=clamp(q,1.3,8.);c*=min(1.,q*q)*smoothstep(.3,.7,z)*(1.-smoothstep(1.1,1.5,length(p-o)));}',fragmentShader:'precision highp float;in vec3 c;out vec4 o;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;o=vec4(c*(1.-r),1.);}'});
 const d=new THREE.Points(dg,DU.m);d.frustumCulled=false;d.userData={nosh:1};scene.add(d);}
export const DU={};
export function handTick(dt,t,on,bob,mv){const asp=cam.aspect,X=asp<.8?.125:asp<1.2?.18:.235,h=hand.userData,g=h.g,g2=h.g2;
 {hand.position.copy(cam.position);hand.quaternion.copy(cam.quaternion).slerp(torch.q,.35);h.k=lerp(h.k??1,on?0:1,1-Math.exp(-10*dt));const k=h.k;hand.visible=k<.96;g.position.set(X,-.205,-.37);g.rotation.set(.04,.06,0);hand.rotateX(-k*.55+Math.sin(bob)*.006*mv);hand.rotateY(Math.cos(bob*.5)*.004*mv);hand.translateY(-k*.16+Math.abs(Math.sin(bob))*.006*mv);const l=torch.k;h.lens.value.set(9*l,8*l,6.4*l);}
 DU.m.uniforms.o.value.set(0,0,-1.2).applyQuaternion(cam.quaternion).add(cam.position);DU.m.uniforms.px.value=main.height/Math.tan(cam.fov*Math.PI/360)/2;}
