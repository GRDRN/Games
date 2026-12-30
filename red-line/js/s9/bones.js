// skin that follows bones, shared by the people of more than one stop
import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),q1=new THREE.Quaternion(),e1=new THREE.Euler(),mA=M4(),mB=M4(),mC=M4(),v1=V(),v2=V();
export const VSk=nb=>`precision highp float;precision highp int;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform mat4 bm[${nb}];uniform float talk,blink;in vec4 position,normal,bi,bw;
#ifdef SKIN
in vec2 uv;in vec4 md,mb;out vec2 vUv;
#else
in vec4 kc;out vec4 vK;
#endif
#ifdef HEAT
uniform float time,open;
#endif
out vec3 vP,vN,vO;out float vA;void main(){ivec4 b=ivec4(bi+.5);mat4 m=(bm[b.x]*bw.x+bm[b.y]*bw.y+bm[b.z]*bw.z+bm[b.w]*bw.w)/max(bw.x+bw.y+bw.z+bw.w,.01);vec3 p=position.xyz/8000.;vA=position.w/32767.;
#ifdef SKIN
p+=md.xyz/800000.*talk+mb.xyz/800000.*blink;vUv=uv;
#else
vK=kc;
#endif
vO=p;vec4 w=modelMatrix*m*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*mat3(m)*normal.xyz+1e-6;
#ifdef HEAT
// the edge of it is never still: it wavers more the higher it goes, and streams off upward
{vec3 n=normalize(vN);float h=clamp(p.y/1.7,0.,1.);float a=sin(p.y*13.-time*4.1+p.x*9.)+.6*sin(p.y*29.-time*7.3+p.z*21.);w.xyz+=n*(.018+.016*a*(.4+h)+.012*open)+vec3(sin(p.y*5.-time*2.3)*.022*h,max(n.y,0.)*.05*(1.+.5*sin(time*6.+p.x*30.)),cos(p.y*4.6-time*1.9)*.022*h);}
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
// one arm to a point: shoulder, elbow, hand
const kS=V(),kT=V(),kE=V(),kD=V(),kR=V(),kP=V(),inv=M4(),q2=new THREE.Quaternion();
const aim=(b,from,to)=>{q2.setFromUnitVectors(kR.copy(from).normalize(),kP.copy(to).normalize());const h=b.h;mB.makeRotationFromQuaternion(q2);b.m.makeTranslation(b.at.x,b.at.y,b.at.z).multiply(mB).multiply(mC.makeTranslation(-h.x,-h.y,-h.z));};
function reach(P,b,I){if(b.n==='upperarm_'+I.s){const el=P.B[P.ix['lowerarm_'+I.s]],ha=P.B[P.ix['hand_'+I.s]],l1=b.h.distanceTo(el.h),l2=el.h.distanceTo(ha.h);kS.copy(b.h).applyMatrix4(P.B[b.p].m);kT.copy(I.t).sub(kS);let d=Math.min(kT.length(),(l1+l2)*.985);kT.normalize();const c=(l1*l1+d*d-l2*l2)/(2*l1*d),sn=Math.sqrt(Math.max(0,1-c*c));kD.set(-.2,-1,I.s==='r'?.55:-.55).addScaledVector(kT,-kD.dot(kT)).normalize();kE.copy(kS).addScaledVector(kT,l1*c).addScaledVector(kD,l1*sn);(I.end??=V()).copy(kS).addScaledVector(kT,d);(b.at??=V()).copy(kS);(el.at??=V()).copy(kE);aim(b,v1.subVectors(el.h,b.h),v2.subVectors(kE,kS));}
 else if(b.n==='lowerarm_'+I.s){const ha=P.B[P.ix['hand_'+I.s]];aim(b,v1.subVectors(ha.h,b.h),v2.subVectors(I.end,b.at));}}
export function pose(P,R,ik){for(const i of P.order){const b=P.B[i],r=R[b.n],m=b.m;if(b.p<0)m.copy(P.root);else m.copy(P.B[b.p].m);if(r){q1.setFromEuler(e1.set(r[0],r[1],r[2],r[3]||'YZX'));mA.makeTranslation(b.h.x,b.h.y,b.h.z).multiply(mB.makeRotationFromQuaternion(q1)).multiply(mC.makeTranslation(-b.h.x,-b.h.y,-b.h.z));m.multiply(mA);}if(ik)for(const I of ik)reach(P,b,I);}}
export const jnt=(P,n,o)=>o.copy(P.B[P.ix[n]].h).applyMatrix4(P.B[P.ix[n]].m);
export function legs(R,ph,k,A){for(const[s,o]of[['l',0],['r',Math.PI]]){const p=ph+o,sw=Math.sin(p),up=Math.max(0,Math.cos(p));R['thigh_'+s]=[0,0,(A*sw+.10*up)*k];R['calf_'+s]=[0,0,-(.10+.95*up*up)*k*(A/.30)];R['foot_'+s]=[0,0,(.05-.20*Math.max(0,-sw)*(1-up)+.18*up)*k];}}
export function sole(P){let lo=9;for(const n of['ball_l','ball_r','foot_l','foot_r']){jnt(P,n,v1);lo=Math.min(lo,v1.y-P.B[P.ix[n]].h.y);}return lo;}
