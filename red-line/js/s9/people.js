// Miss Ola in her rocker, and the neighbor: skin that follows bones. And the shape of heat, which is the neighbor's own
import {THREE,scene,U,COMMONX,NMAPX,cage,b64,tex,TX,LOOSE,cam} from './gfx.js';import {OLA} from './place.js';import {clamp,lerp,damp,ss,rnd,hyp} from '../util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),q1=new THREE.Quaternion(),e1=new THREE.Euler(),mA=M4(),mB=M4(),mC=M4(),v1=V(),v2=V();
// yaw 0 faces +x. look: where the eyes go, talk: seconds of speech left, hl hr: where a hand is wanted
export const O={vis:true,talk:0,look:null,rock:1,x:OLA[0],y:OLA[1],z:OLA[2],yaw:0},N={vis:false,x:0,y:0,z:0,yaw:0,sp:0,ph:0,talk:0,look:null,up:0,laugh:0,hl:V(),hr:V()};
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
const FSk=COMMONX+NMAPX+`
#ifdef SKIN
uniform sampler2D map,nrm;in vec2 vUv;
#else
in vec4 vK;uniform sampler2D weave;
#endif
uniform float sup;in vec3 vP,vN,vO;in float vA;out vec4 o;
void main(){if(mirr>.5)discard;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng,al;float r,ao=.22+.78*clamp(vA,0.,1.);
#ifdef SKIN
 al=texture(map,vUv).rgb;al*=al;vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.));r=clamp(m.z*.92,.18,1.);
#else
 al=vK.rgb*vK.rgb;r=clamp(vK.a,.2,1.);vec3 an=abs(ng);vec2 wu=(an.y>.6?vO.xz:an.x>.6?vO.zy:vO.xy);vec2 t=texture(weave,wu*(sup>.5?9.:15.)).xy*2.-1.;n=normalize(ng+(cross(ng,vec3(0.,1.,.01))*t.x+vec3(0.,1.,0.)*t.y)*.13);vec4 g=texture(grunge,wu*.8),g2=texture(grunge,wu*3.1);if(sup<.5)al=mix(vec3(dot(al,vec3(.4,.5,.1))),al,.80)*.92;al*=(.80+.24*g.r)*(.90+.18*g2.g);
#endif
 vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.04);float sh=1.;if(sup>.5)sh=.0;// she sits under a roof
 float q=max(dot(n,MD),0.);df+=kM*(q*.8*sh+vec3(.17,.21,.27)*(.6+.4*n.y)*(sup>.5?.55:1.))*ao;float hv;sp+=min(kM*sh*q*specB(n,v,MD,max(r,.3),hv)*3.14*fres(f0,hv),vec3(3.));{vec3 d2=vec3(0.),s2=vec3(0.);lampD(vP,n,v,r,f0,ao,d2,s2);if(kD.r<=0.)d2*=.55*ao;df+=d2;sp+=s2*.6;}{vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);d2/=1.+.75*max(d2.r,max(d2.g,d2.b));df+=d2*.6;sp+=min(s2*.25,vec3(.10));}df+=amb*vec3(.55,.75,1.)*ao+(1.-sup)*kD*vec3(.62,.52,.42)*(.6+.4*max(dot(n,v),0.))*ao;
 {float rm=pow(1.-abs(dot(n,v)),3.);df+=(kDs*rm*.9*pow(max(dot(-v,DD)*.5+.5,0.),2.)*.45+kM*rm*.35)*ao;}
#ifdef SKIN
 df*=vec3(1.05,.97,.94);sp*=.85;
#endif
 o=vec4(air(al*df+sp,vP),1.);}`;
async function load(who,sup){const D=await(await fetch('s9/'+who+'.json')).json(),B=b64(D.d);D.d=null;const nb=D.bones.length,P={who,nb,B:D.bones.map(b=>({n:b[0],p:b[1],h:V(b[2],b[3],b[4]),m:M4()})),ix:{},g:new THREE.Group(),order:[],root:M4(),geo:[]};P.B.forEach((b,i)=>P.ix[b.n]=i);
 {const dn=new Set();const go=i=>{if(dn.has(i))return;const p=P.B[i].p;if(p>=0)go(p);dn.add(i);P.order.push(i);};for(let i=0;i<nb;i++)go(i);}
 const map=await tex('s9/'+who+'_c.webp',false),nrm=await tex('s9/'+who+'_n.webp',false),u=P.u={...U,cage,sup:{value:sup},bm:{value:P.B.map(b=>b.m)},talk:{value:0},blink:{value:0},weave:{value:TX.woven_n},map:{value:map},nrm:{value:nrm}};
 for(const p of D.parts){const g=new THREE.BufferGeometry(),A=(k,T,o,n,s,nz)=>g.setAttribute(k,new THREE.BufferAttribute(new T(B,o,p.nv*n),s,nz)),sk=p.name==='skin';A('position',Int16Array,p.p,4,4);A('normal',Int16Array,p.n,4,4,true);A('bi',Uint8Array,p.j,4,4);A('bw',Uint8Array,p.w,4,4,true);if(sk){A('uv',Uint16Array,p.u,2,2,true);A('md',Int16Array,p.d,4,4);A('mb',Int16Array,p.b,4,4);}else A('kc',Uint8Array,p.k,4,4,true);g.setIndex(new THREE.BufferAttribute(new Uint16Array(B,p.i,p.nt*3),1));
  const o=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSk(nb),fragmentShader:FSk,uniforms:u,defines:sk?{SKIN:1}:{},side:THREE.DoubleSide}));o.frustumCulled=false;o.userData={nosh:1};P.g.add(o);P.geo.push([g,sk]);}
 P.g.visible=false;scene.add(P.g);return P;}
// one arm to a point: shoulder, elbow, hand
const kS=V(),kT=V(),kE=V(),kD=V(),kR=V(),kP=V(),inv=M4(),q2=new THREE.Quaternion();
const aim=(b,from,to)=>{q2.setFromUnitVectors(kR.copy(from).normalize(),kP.copy(to).normalize());const h=b.h;mB.makeRotationFromQuaternion(q2);b.m.makeTranslation(b.at.x,b.at.y,b.at.z).multiply(mB).multiply(mC.makeTranslation(-h.x,-h.y,-h.z));};
function reach(P,b,I){if(b.n==='upperarm_'+I.s){const el=P.B[P.ix['lowerarm_'+I.s]],ha=P.B[P.ix['hand_'+I.s]],l1=b.h.distanceTo(el.h),l2=el.h.distanceTo(ha.h);kS.copy(b.h).applyMatrix4(P.B[b.p].m);kT.copy(I.t).sub(kS);let d=Math.min(kT.length(),(l1+l2)*.985);kT.normalize();const c=(l1*l1+d*d-l2*l2)/(2*l1*d),sn=Math.sqrt(Math.max(0,1-c*c));kD.set(-.2,-1,I.s==='r'?.55:-.55).addScaledVector(kT,-kD.dot(kT)).normalize();kE.copy(kS).addScaledVector(kT,l1*c).addScaledVector(kD,l1*sn);(I.end??=V()).copy(kS).addScaledVector(kT,d);(b.at??=V()).copy(kS);(el.at??=V()).copy(kE);aim(b,v1.subVectors(el.h,b.h),v2.subVectors(kE,kS));}
 else if(b.n==='lowerarm_'+I.s){const ha=P.B[P.ix['hand_'+I.s]];aim(b,v1.subVectors(ha.h,b.h),v2.subVectors(I.end,b.at));}}
export function pose(P,R,ik){for(const i of P.order){const b=P.B[i],r=R[b.n],m=b.m;if(b.p<0)m.copy(P.root);else m.copy(P.B[b.p].m);if(r){q1.setFromEuler(e1.set(r[0],r[1],r[2],r[3]||'YZX'));mA.makeTranslation(b.h.x,b.h.y,b.h.z).multiply(mB.makeRotationFromQuaternion(q1)).multiply(mC.makeTranslation(-b.h.x,-b.h.y,-b.h.z));m.multiply(mA);}if(ik)for(const I of ik)reach(P,b,I);}}
export const jnt=(P,n,o)=>o.copy(P.B[P.ix[n]].h).applyMatrix4(P.B[P.ix[n]].m);
export function legs(R,ph,k,A){for(const[s,o]of[['l',0],['r',Math.PI]]){const p=ph+o,sw=Math.sin(p),up=Math.max(0,Math.cos(p));R['thigh_'+s]=[0,0,(A*sw+.10*up)*k];R['calf_'+s]=[0,0,-(.10+.95*up*up)*k*(A/.30)];R['foot_'+s]=[0,0,(.05-.20*Math.max(0,-sw)*(1-up)+.18*up)*k];}}
export function sole(P){let lo=9;for(const n of['ball_l','ball_r','foot_l','foot_r']){jnt(P,n,v1);lo=Math.min(lo,v1.y-P.B[P.ix[n]].h.y);}return lo;}
export let PO,PN;export async function loadPeople(){[PO,PN]=await Promise.all([load('ola',1),load('nb',0)]);}
const lk=(C,h0,dt,mx)=>{let hy=0,hp=0;if(C.look){const dx=C.look.x-C.x,dz=C.look.z-C.z,a=Math.atan2(-dz,dx)-C.yaw,w=Math.atan2(Math.sin(a),Math.cos(a));hy=clamp(w,-mx,mx);hp=clamp(Math.atan2(C.look.y-h0-C.y,hyp(dx,dz)),-.6,.5);}C.hy=damp(C.hy||0,hy,3,dt);C.hp=damp(C.hp||0,hp,3,dt);return[hy,hp];};
let bl=0,nb=2;
export function peopleTick(dt,t){bl=Math.max(0,bl-dt*7);if((nb-=dt)<0){nb=rnd(1.8,5.5);bl=1;}
 {const C=O,P=PO;P.g.visible=C.vis;if(C.vis){C.talk=Math.max(0,C.talk-dt);C.tk=damp(C.tk||0,C.talk>.2?.25+.65*Math.abs(Math.sin(t*7.7)*Math.sin(t*4.3+1)):0,16,dt);const[hy,hp]=lk(C,1.19,dt,1.0),br=Math.sin(t*1.25),nd=C.talk>0?.03*Math.sin(t*2.3)*Math.sin(t*.9):0,R={spine_02:[0,0,.008*br],spine_03:[0,0,.010*br],neck_01:[0,C.hy*.4,C.hp*.4+nd],head:[.02*Math.sin(t*.5),C.hy*.6,C.hp*.6+nd],eye_l:[0,clamp(hy-C.hy,-.4,.4),clamp(hp-C.hp,-.3,.3)]};R.eye_r=R.eye_l;P.root.identity();pose(P,R);
   C.rk=damp(C.rk||0,C.rock*.045,.8,dt);const a=C.rk*Math.sin(t*1.55);P.g.rotation.set(0,C.yaw,a,'YXZ');P.g.position.set(C.x-.075,C.y-.012,C.z);LOOSE.rocker.rotation.set(-a,-Math.PI/2,0,'YXZ');LOOSE.rocker.position.set(C.x,C.y,C.z);P.g.updateMatrixWorld();P.u.talk.value=C.tk;P.u.blink.value=Math.min(1,bl*1.6);}}
 {const C=N,P=PN;P.g.visible=C.vis;if(C.vis){C.talk=Math.max(0,C.talk-dt);C.tk=damp(C.tk||0,C.talk>.2?.25+.65*Math.abs(Math.sin(t*7.7)*Math.sin(t*4.3+1)):C.laugh*.35,16,dt);C.k=damp(C.k||0,C.sp>.05?1:0,6,dt);C.ph+=C.sp*dt/.60*Math.PI;const[hy,hp]=lk(C,1.50,dt,1.1),k=C.k,sw=Math.sin(C.ph),br=Math.sin(t*1.5),lf=C.laugh*Math.sin(t*15)*.02,R={};legs(R,C.ph,k,.26);R.pelvis=[.02*sw*k,.05*sw*k,-.01*k];R.spine_01=[0,-.05*sw*k,.01];R.spine_03=[0,-.04*sw*k,.012*br+lf];R.upperarm_l=[0,0,-.28*sw*k];R.upperarm_r=[0,0,.28*sw*k];R.lowerarm_l=[0,0,.12+.10*k];R.lowerarm_r=[0,0,.12+.10*k];R.neck_01=[0,C.hy*.4,C.hp*.4+lf];R.head=[.03*Math.sin(t*.6),C.hy*.6,C.hp*.6+C.laugh*.10+lf];R.eye_l=R.eye_r=[0,clamp(hy-C.hy,-.4,.4),clamp(hp-C.hp,-.3,.3)];
   C.uv=damp(C.uv||0,C.up,3,dt);P.root.identity();P.g.rotation.set(0,C.yaw,0);P.g.position.set(C.x,C.y,C.z);P.g.updateMatrixWorld();let ik=null;if(C.uv>.02){pose(P,R);inv.copy(P.g.matrixWorld).invert();ik=['l','r'].map(s=>({s,t:V().copy(s==='l'?C.hl:C.hr).applyMatrix4(inv).lerp(jnt(P,'hand_'+s,kR).clone(),1-C.uv)}));for(const s of['l','r'])for(const f of['index','middle','ring','pinky'])for(const[n,g]of[['01',.35],['02',.55]])R[f+'_'+n+'_'+s]=[(s==='l'?-1:1)*g*C.uv,0,0];}
   pose(P,R,ik);P.g.position.y=C.y-sole(P);P.g.updateMatrixWorld();P.u.talk.value=C.tk;P.u.blink.value=Math.max(Math.min(1,bl*1.6),C.laugh*.55);}}}
