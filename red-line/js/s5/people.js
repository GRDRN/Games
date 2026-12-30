// Professor Fenn, the nurse, his lamp and her gurney: skin that follows bones, and the way each of them walks
import {THREE,scene,U,COMMONX,NMAPX,DYN,b64,tex,envU,LOOSE,setRoom,FX,cam} from './gfx.js';
import {W,put,glow} from './world.js';import {clamp,lerp,damp,ss,rnd,hyp} from '../util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),q1=new THREE.Quaternion(),e1=new THREE.Euler(),mA=M4(),mB=M4(),mC=M4(),v1=V(),v2=V();
// F: the Professor. N: the nurse. x,z and yaw (0 = facing +x), sp: how fast, look: where his eyes go
export const F={vis:false,x:0,y:0,z:0,yaw:0,sp:0,lamp:1,talk:0,smile:0,lie:0,look:null,read:0,ph:0,hy:0,hp:0},N={vis:false,x:0,y:0,z:0,yaw:0,sp:0,ph:0,gurn:1,fold:1,shr:0,look:null};
const VSk=nb=>`precision highp float;precision highp int;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform mat4 bm[${nb}];uniform float talk,blink;in vec4 position,normal,bi,bw;
#ifdef SKIN
in vec2 uv;in vec4 md,mb;out vec2 vUv;
#else
in vec4 kc;out vec4 vK;
#endif
out vec3 vP,vN,vO;out float vA;void main(){ivec4 b=ivec4(bi+.5);mat4 m=(bm[b.x]*bw.x+bm[b.y]*bw.y+bm[b.z]*bw.z+bm[b.w]*bw.w)/max(bw.x+bw.y+bw.z+bw.w,.01);vec3 p=position.xyz/8000.;vA=position.w/32767.;
#ifdef SKIN
p+=md.xyz/800000.*talk+mb.xyz/800000.*blink;vUv=uv;
#else
vK=kc;
#endif
vO=p;vec4 w=modelMatrix*m*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*mat3(m)*normal.xyz+1e-6;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FSk=COMMONX+NMAPX+DYN+`uniform vec3 emitC;uniform float ownL;
#ifdef SKIN
uniform sampler2D map,nrm;in vec2 vUv;
#else
in vec4 vK;uniform sampler2D weave;
#endif
in vec3 vP,vN,vO;in float vA;out vec4 o;
void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng,al;float r,ao=.25+.75*vA;
#ifdef SKIN
 al=texture(map,vUv).rgb;al*=al;vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.));r=clamp(m.z,.18,1.);
#else
 al=vK.rgb*vK.rgb;r=clamp(vK.a,.2,1.);vec3 an=abs(ng);vec2 wu=(an.y>.6?vO.xz:an.x>.6?vO.zy:vO.xy);vec2 t=texture(weave,wu*22.).xy*2.-1.;n=normalize(ng+(cross(ng,vec3(0.,1.,.01))*t.x+vec3(0.,1.,0.)*t.y)*.09);vec4 g=texture(grunge,wu*.8);al*=.86+.20*g.r;
#endif
 FS=1.5;vec3 f0=vec3(.04),df=vec3(0.),sp=vec3(0.);lampsD(vP,n,v,r,f0,ao,df,sp);torch(vP,ng,n,v,r,f0,ao,df,sp);df+=amb*vec3(.55,.75,1.)*ao;
#ifdef SKIN
 df*=vec3(1.05,.97,.94);
#endif
 o=vec4(air(al*df+sp+refl(vP,n,v,r,f0,ao)*.5,vP),1.);}`;
async function load(who){const D=await(await fetch('s5/'+who+'.json')).json(),B=b64(D.d);D.d=null;const nb=D.bones.length,P={who,B:D.bones.map(b=>({n:b[0],p:b[1],h:V(b[2],b[3],b[4]),m:M4()})),ix:{},grip:V(...D.grip),g:new THREE.Group(),hd:0};P.B.forEach((b,i)=>P.ix[b.n]=i);
 // parents before children
 P.order=[];{const dn=new Set();const go=i=>{if(dn.has(i))return;const p=P.B[i].p;if(p>=0)go(p);dn.add(i);P.order.push(i);};for(let i=0;i<nb;i++)go(i);}
 const u=P.u={...U,...envU('in'),bm:{value:P.B.map(b=>b.m)},talk:{value:0},blink:{value:0},shade:{value:.8},ownL:{value:0},emitC:{value:V()},weave:{value:null}};const map=await tex('s5/'+who+'_c.webp',false),nrm=await tex('s5/'+who+'_n.webp',false);
 for(const p of D.parts){const g=new THREE.BufferGeometry(),A=(k,T,o,n,s,nz)=>g.setAttribute(k,new THREE.BufferAttribute(new T(B,o,p.nv*n),s,nz)),sk=p.name==='skin';A('position',Int16Array,p.p,4,4);A('normal',Int16Array,p.n,4,4,true);A('bi',Uint8Array,p.j,4,4);A('bw',Uint8Array,p.w,4,4,true);if(sk){A('uv',Uint16Array,p.u,2,2,true);A('md',Int16Array,p.d,4,4);A('mb',Int16Array,p.b,4,4);}else A('kc',Uint8Array,p.k,4,4,true);g.setIndex(new THREE.BufferAttribute(new Uint16Array(B,p.i,p.nt*3),1));
  const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSk(nb),fragmentShader:FSk,uniforms:{...u,map:{value:map},nrm:{value:nrm}},defines:sk?{SKIN:1}:{},side:THREE.DoubleSide});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.userData={nosh:1,noenv:1};P.g.add(o);(P.mats??=[]).push(m);}
 P.setRoom=r=>{if(P.r===r)return;P.r=r;const e=envU(r);for(const m of P.mats)for(const k in e)m.uniforms[k]=e[k];};P.blob=W.blob(.95,.75);scene.add(P.blob);P.g.visible=false;scene.add(P.g);return P;}
export let PF,PN;export const FL=V(0,-9,0);let gl;
export async function loadPeople(weave){PF=await load('fenn');PN=await load('nurse');for(const P of[PF,PN])for(const m of P.mats)m.uniforms.weave.value=weave;
 for(const k of['lamp','gurn','fold','shroud']){scene.add(LOOSE[k]);LOOSE[k].visible=false;}gl=glow(1.7);
 // the lamp's glass
 LOOSE.lamp.traverse(o=>{if(o.userData.m==='e6')o.material.uniforms.emitC={value:LE};});const cm=new THREE.MeshBasicMaterial({color:new THREE.Color(1,.62,.28),transparent:true,opacity:.16,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide});LOOSE.chim.traverse(o=>{if(o.isMesh){o.material=cm;}});LOOSE.lamp.add(LOOSE.chim);LOOSE.chim.visible=true;LOOSE.lamp.traverse(o=>{o.userData.nosh=1;o.userData.noenv=1;});
 W.gb=W.blob(2.3,.95);scene.add(W.gb);W.gb.visible=false;}
const LE=V(30,20,9);
function pose(P,R){for(const i of P.order){const b=P.B[i],r=R[b.n],m=b.m;if(b.p<0)m.copy(P.root);else m.copy(P.B[b.p].m);if(r){q1.setFromEuler(e1.set(r[0],r[1],r[2],r[3]||'YZX'));mA.makeTranslation(b.h.x,b.h.y,b.h.z).multiply(mB.makeRotationFromQuaternion(q1)).multiply(mC.makeTranslation(-b.h.x,-b.h.y,-b.h.z));m.multiply(mA);}}}
const jnt=(P,n,o)=>o.copy(P.B[P.ix[n]].h).applyMatrix4(P.B[P.ix[n]].m);
// legs: the foot that is down goes back as fast as the body goes forward, so nobody slides
function legs(R,ph,k,A){for(const[s,o]of[['l',0],['r',Math.PI]]){const p=ph+o,sw=Math.sin(p),up=Math.max(0,Math.cos(p));R['thigh_'+s]=[0,0,(A*sw+.10*up)*k];R['calf_'+s]=[0,0,-(.10+.95*up*up)*k*(A/.30)];R['foot_'+s]=[0,0,(.05-.20*Math.max(0,-sw)*(1-up)+.18*up)*k];}}
function ground(P,rest=.04){let lo=9;for(const n of['ball_l','ball_r','foot_l','foot_r']){jnt(P,n,v1);lo=Math.min(lo,v1.y-P.B[P.ix[n]].h.y);}return lo;}
let bl=0,nb=2;
export function tick(dt,t,room){
 bl=Math.max(0,bl-dt*7);if((nb-=dt)<0){nb=rnd(1.6,5.5);bl=1;}
 {const C=F,P=PF;P.g.visible=C.vis;P.blob.visible=C.vis&&!C.lie;if(C.vis){P.setRoom(room);C.k=damp(C.k||0,C.sp>.05&&!C.lie?1:0,6,dt);C.ph+=C.sp*dt/.62*Math.PI;const R={},k=C.k,sw=Math.sin(C.ph),br=Math.sin(t*1.5);
  legs(R,C.ph,k,.30);R.pelvis=[.02*sw*k,.05*sw*k,-.02*k];R.spine_01=[0,-.04*sw*k,-.02];R.spine_03=[0,-.06*sw*k,.012*br];R.upperarm_l=[0,0,-.34*sw*k];R.lowerarm_l=[0,0,.12*k*(1-sw)];R.upperarm_r=[0,0,.03*sw*k+.02*br];
  // his head: the chart, or you, or straight on
  let hy=0,hp=0;if(C.look){v1.copy(C.look);const dx=v1.x-C.x,dz=v1.z-C.z,a=Math.atan2(-dz,dx)-C.yaw,w=Math.atan2(Math.sin(a),Math.cos(a));hy=clamp(w,-1.1,1.1);hp=clamp(Math.atan2(v1.y-1.66-C.y,hyp(dx,dz)),-.75,.5);}C.hy=damp(C.hy,hy,4,dt);C.hp=damp(C.hp,hp,4,dt);R.neck_01=[0,C.hy*.4,C.hp*.4];R.head=[.03*Math.sin(t*.7),C.hy*.6,C.hp*.6];const ey=.05*Math.sin(t*.9);R.eye_l=R.eye_r=[0,clamp(hy-C.hy,-.4,.4)+ey*.3,clamp(hp-C.hp,-.3,.3)];
  if(C.lie){for(const s of['l','r'])for(const q of['thigh_','calf_','foot_'])delete R[q+s];delete R.pelvis;delete R.spine_01;R.upperarm_r=[.10,0,.10];R.lowerarm_r=[0,0,-1.36];R.upperarm_l=[0,0,.0];R.lowerarm_l=[0,0,.05];R.neck_01=[0,0,0];R.head=[0,0,-.06];R.eye_l=R.eye_r=[0,0,-.1];}
  P.root??=M4();P.root.identity();pose(P,R);const lo=C.lie?0:ground(P);P.g.position.set(C.x,C.y-lo,C.z);P.g.rotation.set(0,C.yaw,C.lie?Math.PI/2:0,'YXZ');P.g.updateMatrixWorld();P.blob.position.set(C.x,C.y+.014,C.z);P.blob.rotation.y=C.yaw;
  C.tk=damp(C.tk||0,C.talk>0?.35+.65*Math.abs(Math.sin(t*9.3)*Math.sin(t*5.1+1)):0,18,dt);C.talk-=dt;P.u.talk.value=C.tk;P.u.blink.value=C.lie&&C.shut?1:Math.min(1,bl*1.6);
  const lm=LOOSE.lamp,on=C.lamp>.01&&!C.lie;lm.visible=C.vis&&C.hasLamp!==0&&!C.lie;if(lm.visible){v2.copy(P.grip).applyMatrix4(P.B[P.ix.hand_r].m).applyMatrix4(P.g.matrixWorld);lm.position.copy(v2);lm.rotation.set(.05*Math.sin(C.ph*2)*k,C.yaw,.05*Math.sin(C.ph+1)*k,'YXZ');const f=C.lamp*(.90+.06*Math.sin(t*11)*Math.sin(t*7.3)+.04*Math.sin(t*23));LE.set(34,21,9).multiplyScalar(f*.8);FL.set(.105,.06,0).applyEuler(lm.rotation).add(lm.position);U.fP.value.copy(FL);U.fC.value.set(1,.60,.29).multiplyScalar(f*1.55);gl.position.copy(FL);gl.material.uniforms.k.value=f;gl.visible=true;P.u.ownL.value=1;}else P.u.ownL.value=0;if(!lm.visible){U.fC.value.set(0,0,0);gl.visible=false;}
 }else{LOOSE.lamp.visible=false;U.fC.value.set(0,0,0);if(gl)gl.visible=false;}}
 {const C=N,P=PN;P.g.visible=C.vis;P.blob.visible=C.vis;for(const k of['gurn'])LOOSE[k].visible=C.vis&&C.gurn>0;LOOSE.fold.visible=C.vis&&C.fold>0;LOOSE.shroud.visible=C.vis&&C.shr>0;W.gb.visible=C.vis&&C.gurn>0;if(C.vis){P.setRoom(room);C.k=damp(C.k||0,C.sp>.05?1:0,6,dt);C.ph+=C.sp*dt/.52*Math.PI;const R={},k=C.k,sw=Math.sin(C.ph);legs(R,C.ph,k,.27);R.pelvis=[.015*sw*k,.04*sw*k,-.03*k];R.spine_01=[0,-.04*sw*k,0];R.spine_03=[0,0,.008*Math.sin(t*1.7)];let hy=0,hp=-.05;if(C.look){const dx=C.look.x-C.x,dz=C.look.z-C.z,a=Math.atan2(-dz,dx)-C.yaw;hy=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1,1);hp=clamp(Math.atan2(C.look.y-1.5,hyp(dx,dz)),-.6,.4);}C.hy=damp(C.hy||0,hy,3,dt);C.hp=damp(C.hp||0,hp,3,dt);R.neck_01=[0,C.hy*.4,C.hp*.4];R.head=[0,C.hy*.6,C.hp*.6];
  P.root??=M4();P.root.identity();pose(P,R);P.g.position.set(C.x,C.y-ground(P),C.z);P.g.rotation.set(0,C.yaw,0);P.blob.position.set(C.x,C.y+.014,C.z);P.blob.rotation.y=C.yaw;P.u.blink.value=Math.min(1,bl*1.6);
  // hands on the rail at the foot end, 1.02 from the middle of it
  const co=Math.cos(C.yaw),si=Math.sin(C.yaw),d=C.gd??1.40;C.gx=C.x+co*d;C.gz=C.z-si*d;const jl=C.sp>.05?Math.sin(t*31)*.0016:0;for(const k of['gurn','fold','shroud']){const o=LOOSE[k];o.position.set(C.gx,C.y+jl,C.gz);o.rotation.set(0,C.yaw+Math.PI,0);if(o.userData.r!==room){o.userData.r=room;setRoom(o,room);}}W.gb.position.set(C.gx,C.y+.012,C.gz);W.gb.rotation.y=C.yaw;}}
}
