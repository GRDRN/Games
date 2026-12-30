// The Head Usher and the girl: skin that follows bones, and the way each of them walks
import {THREE,scene,U,COMMONX,NMAPX,DYN,b64,tex,envU,LOOSE,setRoom,FX,cam} from './gfx.js';
import {W,put,glow} from './world.js';import {clamp,lerp,damp,ss,rnd,hyp} from '../util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),q1=new THREE.Quaternion(),e1=new THREE.Euler(),mA=M4(),mB=M4(),mC=M4(),v1=V(),v2=V();
// A: the usher. B: the girl. x,z,l (floor) and yaw (0 = facing +x), sp: how fast, look: where the eyes go, aim: where his light points
export const A={vis:false,x:0,y:0,z:0,l:0,yaw:0,sp:0,torch:1,talk:0,look:null,aim:null,arm:0,ph:0},B={vis:false,x:0,y:0,z:0,l:0,yaw:0,sp:0,ph:0,hold:0,sit:0,look:null,hand:V(),glow:0};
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
#ifdef GIRL
 // parted down the middle and combed to two plaits: strands run toward where each plait is tied
 {float dk=1.-smoothstep(.035,.075,dot(al,vec3(.3,.6,.1)));float hd=dk*smoothstep(1.215,1.245,vO.y);if(hd>0.){float s=vO.z<0.?-1.:1.;vec3 q=vO-vec3(-.055,1.235,.062*s);float an=atan(q.y,q.x+.02),ro=length(q);
  vec2 u=vec2(an*2.6+s*.37,ro*.9);float f=texture(grunge,u*vec2(1.,.16)).r*.5+texture(grunge,u*vec2(3.7,.25)+.3).g*.5;float w=sin(an*95.+f*9.)*.5+.5;float c=mix(.42,1.55,f*.75+w*.25);al*=mix(1.,c,hd);r=mix(r,.62+.2*w,hd);n=normalize(n+vec3(-q.y,q.x,0.)/max(ro,.02)*cos(an*95.+f*9.)*.16*hd);
  float pl=smoothstep(.0045,.0015,abs(vO.z+.0012*sin(vO.y*70.)))*hd;al=mix(al,vec3(.21,.125,.085),pl*.85);al*=mix(1.,.55,smoothstep(.012,.0045,abs(vO.z))*(1.-pl)*hd);ao*=mix(1.,.55+.45*smoothstep(1.23,1.33,vO.y),hd);}}
#endif
#else
 al=vK.rgb*vK.rgb;r=clamp(vK.a,.2,1.);vec3 an=abs(ng);vec2 wu=(an.y>.6?vO.xz:an.x>.6?vO.zy:vO.xy);vec2 t=texture(weave,wu*22.).xy*2.-1.;n=normalize(ng+(cross(ng,vec3(0.,1.,.01))*t.x+vec3(0.,1.,0.)*t.y)*.09);vec4 g=texture(grunge,wu*.8);al*=.86+.20*g.r;
#endif
 FS=1.5;vec3 f0=vec3(.04),df=vec3(0.),sp=vec3(0.);lampsD(vP,n,v,r,f0,ao,df,sp);torch(vP,ng,n,v,r,f0,ao,df,sp);df+=amb*vec3(.55,.75,1.)*ao;
#ifdef SKIN
 df*=vec3(1.05,.97,.94);
#endif
 o=vec4(air(al*df+sp+refl(vP,n,v,r,f0,ao)*.5,vP),1.);}`;
async function load(who){const D=await(await fetch('s6/'+who+'.json')).json(),B=b64(D.d);D.d=null;const nb=D.bones.length,P={who,B:D.bones.map(b=>({n:b[0],p:b[1],h:V(b[2],b[3],b[4]),m:M4()})),ix:{},grip:V(...D.grip),g:new THREE.Group(),hd:0};P.B.forEach((b,i)=>P.ix[b.n]=i);
 // parents before children
 P.order=[];{const dn=new Set();const go=i=>{if(dn.has(i))return;const p=P.B[i].p;if(p>=0)go(p);dn.add(i);P.order.push(i);};for(let i=0;i<nb;i++)go(i);}
 const u=P.u={...U,...envU('in'),bm:{value:P.B.map(b=>b.m)},talk:{value:0},blink:{value:0},shade:{value:.5},ownL:{value:0},emitC:{value:V()},weave:{value:null}};const map=await tex('s6/'+who+'_c.webp',false),nrm=await tex('s6/'+who+'_n.webp',false);
 for(const p of D.parts){const g=new THREE.BufferGeometry(),A=(k,T,o,n,s,nz)=>g.setAttribute(k,new THREE.BufferAttribute(new T(B,o,p.nv*n),s,nz)),sk=p.name==='skin';A('position',Int16Array,p.p,4,4);A('normal',Int16Array,p.n,4,4,true);A('bi',Uint8Array,p.j,4,4);A('bw',Uint8Array,p.w,4,4,true);if(sk){A('uv',Uint16Array,p.u,2,2,true);A('md',Int16Array,p.d,4,4);A('mb',Int16Array,p.b,4,4);}else A('kc',Uint8Array,p.k,4,4,true);g.setIndex(new THREE.BufferAttribute(new Uint16Array(B,p.i,p.nt*3),1));
  const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSk(nb),fragmentShader:FSk,uniforms:{...u,map:{value:map},nrm:{value:nrm}},defines:sk?(who==='girl'?{SKIN:1,GIRL:1}:{SKIN:1}):{},side:THREE.DoubleSide});const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.userData={nosh:1,noenv:1};P.g.add(o);(P.mats??=[]).push(m);}
 P.setRoom=r=>{if(P.r===r)return;P.r=r;const e=envU(r);for(const m of P.mats)for(const k in e)m.uniforms[k]=e[k];};P.blob=W.blob(.95,.75);scene.add(P.blob);P.g.visible=false;scene.add(P.g);return P;}
// an arm that ends where another hand is: shoulder, elbow, hand
const kS=V(),kT=V(),kE=V(),kD=V(),kR=V(),kP=V(),inv=M4(),q2=new THREE.Quaternion();
const aim=(b,from,to)=>{q2.setFromUnitVectors(kR.copy(from).normalize(),kP.copy(to).normalize());const h=b.h;mB.makeRotationFromQuaternion(q2);b.m.makeTranslation(b.at.x,b.at.y,b.at.z).multiply(mB).multiply(mC.makeTranslation(-h.x,-h.y,-h.z));};
function reach(P,b){const I=P.ik;if(b.n==='upperarm_'+I.s){const el=P.B[P.ix['lowerarm_'+I.s]],ha=P.B[P.ix['hand_'+I.s]],l1=b.h.distanceTo(el.h),l2=el.h.distanceTo(ha.h);kS.copy(b.h).applyMatrix4(P.B[b.p].m);kT.copy(I.t).sub(kS);let d=Math.min(kT.length(),(l1+l2)*.985);kT.normalize();const c=(l1*l1+d*d-l2*l2)/(2*l1*d),sn=Math.sqrt(Math.max(0,1-c*c));kD.set(-.2,-1,I.s==='r'?.3:-.3).addScaledVector(kT,-kD.dot(kT)).normalize();kE.copy(kS).addScaledVector(kT,l1*c).addScaledVector(kD,l1*sn);I.end=V().copy(kS).addScaledVector(kT,d);(b.at??=V()).copy(kS);(el.at??=V()).copy(kE);const v=V().subVectors(el.h,b.h);aim(b,v,V().subVectors(kE,kS));}
 else if(b.n==='lowerarm_'+I.s){const ha=P.B[P.ix['hand_'+I.s]];aim(b,V().subVectors(ha.h,b.h),V().subVectors(I.end,b.at));}}
function pose(P,R){for(const i of P.order){const b=P.B[i],r=R[b.n],m=b.m;if(b.p<0)m.copy(P.root);else m.copy(P.B[b.p].m);if(r){q1.setFromEuler(e1.set(r[0],r[1],r[2],r[3]||'YZX'));mA.makeTranslation(b.h.x,b.h.y,b.h.z).multiply(mB.makeRotationFromQuaternion(q1)).multiply(mC.makeTranslation(-b.h.x,-b.h.y,-b.h.z));m.multiply(mA);}if(P.ik)reach(P,b);}}
const jnt=(P,n,o)=>o.copy(P.B[P.ix[n]].h).applyMatrix4(P.B[P.ix[n]].m);
// legs: the foot that is down goes back as fast as the body goes forward, so nobody slides
function legs(R,ph,k,A){for(const[s,o]of[['l',0],['r',Math.PI]]){const p=ph+o,sw=Math.sin(p),up=Math.max(0,Math.cos(p));R['thigh_'+s]=[0,0,(A*sw+.10*up)*k];R['calf_'+s]=[0,0,-(.10+.95*up*up)*k*(A/.30)];R['foot_'+s]=[0,0,(.05-.20*Math.max(0,-sw)*(1-up)+.18*up)*k];}}
function ground(P,rest=.04){let lo=9;for(const n of['ball_l','ball_r','foot_l','foot_r']){jnt(P,n,v1);lo=Math.min(lo,v1.y-P.B[P.ix[n]].h.y);}return lo;}

export let PA,PB;export const TL=V(0,-9,0);let ug;
const TE=V(0,0,0),lk=(C,h0,dt,mx=1.1)=>{let hy=0,hp=0;if(C.look){const dx=C.look.x-C.x,dz=C.look.z-C.z,a=Math.atan2(-dz,dx)-C.yaw,w=Math.atan2(Math.sin(a),Math.cos(a));hy=clamp(w,-mx,mx);hp=clamp(Math.atan2(C.look.y-h0-C.y,hyp(dx,dz)),-.7,.6);}C.hy=damp(C.hy||0,hy,4,dt);C.hp=damp(C.hp||0,hp,4,dt);return[hy,hp];};
export async function loadPeople(weave){PA=await load('usher');PB=await load('girl');for(const P of[PA,PB])for(const m of P.mats)m.uniforms.weave.value=weave;ug=glow(1.5);ug.material.uniforms.c.value.set(1,.92,.78);
 scene.add(LOOSE.utorch);LOOSE.utorch.traverse(o=>{if(o.userData.m==='e6')o.material.uniforms.emitC={value:TE};o.userData.nosh=1;o.userData.noenv=1;});LOOSE.utorch.visible=false;}
let bl=0,nb=2;const d1=V(),d2=V(),qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),zz=V(0,0,-1);
export function tick(dt,t,room){
 bl=Math.max(0,bl-dt*7);if((nb-=dt)<0){nb=rnd(1.8,5.5);bl=1;}
 {const C=A,P=PA;P.g.visible=P.blob.visible=C.vis;const T=LOOSE.utorch;T.visible=C.vis&&C.torch>=0;if(C.vis){const rm=C.l===2||C.z>.2?'out':'in';P.setRoom(rm);C.k=damp(C.k||0,C.sp>.05?1:0,6,dt);C.ph+=C.sp*dt/.64*Math.PI;const R={},k=C.k,sw=Math.sin(C.ph),br=Math.sin(t*1.5);
  legs(R,C.ph,k,.28);R.pelvis=[.015*sw*k,.04*sw*k,-.01*k];R.spine_01=[0,-.03*sw*k,.01];R.spine_03=[0,-.04*sw*k,.010*br];R.upperarm_l=[0,0,-.24*sw*k];R.lowerarm_l=[0,0,.10*k*(1-sw)];
  // the light hand: steady, a little raised when he looks up; the other goes to his cap or holds the ticket
  let up=0;if(C.aim){up=clamp(Math.atan2(C.aim.y-1.2-C.y,hyp(C.aim.x-C.x,C.aim.z-C.z)),-.5,.9);}C.up=damp(C.up||0,up,4,dt);R.upperarm_r=[0,0,C.up*.55+.02*sw*k];R.lowerarm_r=[0,0,C.up*.35-.1*(C.rest||0)];
  if(C.arm>.01){const q=C.arm;R.upperarm_l=[-.10*q,0,.62*q-.24*sw*k*(1-q)];R.lowerarm_l=[.25*q,.35*q,.95*q];}
  const[hy,hp]=lk(C,1.72,dt);R.neck_01=[0,C.hy*.4,C.hp*.4+(C.bow||0)*-.25];R.head=[.02*Math.sin(t*.7),C.hy*.6,C.hp*.6+(C.bow||0)*-.25];R.spine_02=[0,0,(C.bow||0)*-.30];R.eye_l=R.eye_r=[0,clamp(hy-C.hy,-.4,.4),clamp(hp-C.hp,-.3,.3)];
  P.root??=M4();P.root.identity();pose(P,R);P.g.position.set(C.x,C.y-ground(P),C.z);P.g.rotation.set(0,C.yaw,0);P.g.updateMatrixWorld();P.blob.position.set(C.x,C.y+.014,C.z);P.blob.rotation.y=C.yaw;
  C.tk=damp(C.tk||0,C.talk>0?.35+.65*Math.abs(Math.sin(t*9.3)*Math.sin(t*5.1+1)):0,18,dt);C.talk-=dt;P.u.talk.value=C.tk;P.u.blink.value=Math.min(1,bl*1.6);
  // his torch
  v2.copy(P.grip).applyMatrix4(P.B[P.ix.hand_r].m).applyMatrix4(P.g.matrixWorld);T.position.copy(v2);if(C.aim)d1.copy(C.aim).sub(v2).normalize();else{const s=Math.sin(t*.8)*.22*(C.sweep??1);d1.set(Math.cos(C.yaw+s),-.22+.06*Math.sin(t*.53),-Math.sin(C.yaw+s)).normalize();}(C.td??=V().copy(d1)).lerp(d1,1-Math.exp(-7*dt)).normalize();qb.setFromUnitVectors(zz,C.td);T.quaternion.copy(qb);const f=Math.max(0,C.torch);C.tv=damp(C.tv||0,f,14,dt);const q=C.tv;TL.copy(C.td).multiplyScalar(.12).add(v2);U.fP.value.copy(TL);U.fD.value.copy(C.td);U.fC.value.set(1,.90,.70).multiplyScalar(q>.01?q*26:0);TE.set(30,27,20).multiplyScalar(q);
  const face=d2.copy(cam.position).sub(TL).normalize().dot(C.td);ug.visible=q>.01;ug.position.copy(TL);ug.material.uniforms.k.value=q*(.10+1.5*Math.pow(Math.max(0,face),5));C.face=face;W.beam.visible=q>.02;W.beam.position.copy(TL);W.beam.quaternion.copy(qb);const L=C.bl??9;W.beam.scale.set(L*.20,L*.20,L);W.beam.material.uniforms.k.value=q;
 }else{U.fC.value.set(0,0,0);ug.visible=false;W.beam.visible=false;}}
 {const C=B,P=PB;P.g.visible=C.vis;P.blob.visible=C.vis&&C.sit<.5;if(C.vis){const rm=C.l===2||C.z>.2?'out':'in';P.setRoom(rm);C.k=damp(C.k||0,C.sp>.05?1:0,7,dt);C.ph+=C.sp*dt/.44*Math.PI;const R={},k=C.k*(1-C.sit),sw=Math.sin(C.ph),q=C.sit;
  legs(R,C.ph,k,.31);R.pelvis=[.02*sw*k,.05*sw*k,-.02*k];R.spine_01=[0,-.05*sw*k,.01+.04*q];R.spine_03=[0,-.04*sw*k,.012*Math.sin(t*1.9)];R.upperarm_l=[.02,0,-.36*sw*k];R.lowerarm_l=[0,0,.14*k*(1-sw)+.10];R.upperarm_r=[-.02,0,.36*sw*k];R.lowerarm_r=[0,0,.14*k*(1+sw)+.10];
  if(q>0){const sg=.10*Math.sin(t*2.3);for(const s of['l','r']){R['thigh_'+s]=[0,0,1.46*q];R['calf_'+s]=[0,0,-(1.20+(s==='l'?sg:-sg))*q];R['foot_'+s]=[0,0,-.25*q];R['upperarm_'+s]=[(s==='l'?1:-1)*-.10*q,0,.42*q];R['lowerarm_'+s]=[0,(s==='l'?-1:1)*.3*q,.62*q];}}
  const[hy,hp]=lk(C,1.36-.35*q,dt,1.25);R.neck_01=[0,C.hy*.4,C.hp*.4];R.head=[.03*Math.sin(t*.6),C.hy*.6,C.hp*.6];R.eye_l=R.eye_r=[0,clamp(hy-C.hy,-.4,.4),clamp(hp-C.hp,-.3,.3)];
  C.h1=damp(C.h1||0,C.hold,5,dt);P.root??=M4();P.root.identity();if(q)P.root.makeTranslation(.0,-(C.drop??.33)*q,0);
  P.g.rotation.set(0,C.yaw,0);P.ik=null;if(C.h1>.02){P.g.position.set(C.x,C.y,C.z);P.g.updateMatrixWorld();inv.copy(P.g.matrixWorld).invert();const s=C.side||'r';const rs=jnt(P,'hand_'+s,v1).clone();P.ik={s,t:V().copy(C.hand).applyMatrix4(inv).lerp(rs,1-C.h1)};}
  if(P.ik){const h=C.h1;for(const f of['index','middle','ring','pinky']){R[f+'_01_r']=[.35*h,0,0];R[f+'_02_r']=[.75*h,0,0];R[f+'_03_r']=[.5*h,0,0];}}
  pose(P,R);P.g.position.set(C.x,C.y-(q>.5?0:ground(P)),C.z);P.g.updateMatrixWorld();if(P.ik){jnt(P,'middle_01_'+(C.side||'r'),C.tip??=V()).applyMatrix4(P.g.matrixWorld);}P.blob.scale.setScalar(.72);P.blob.position.set(C.x,C.y+.014,C.z);P.u.blink.value=Math.min(1,bl*1.6);P.u.ownL.value=0;}}
}
