// Papaw, on a stool that is too small for him. And whoever holds the lamp at the bend
import {THREE,scene,U,COMMONX,NMAPX,cage,b64,tex,TX,LOOSE,cam,dynMat} from './gfx.js';import {pose,jnt,legs,sole,VSk} from '../s9/bones.js';import {clamp,lerp,damp,ss,rnd,hyp} from '../util.js';
import {hgt,TURN,STOOL} from './place.js';import {NT} from './world.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),v1=V(),v2=V(),v3=V(),inv=M4(),mA=M4(),mB=M4(),q1=new THREE.Quaternion(),e1=new THREE.Euler();
const FS=COMMONX+NMAPX+`
#ifdef SKIN
in vec2 vUv;uniform sampler2D map,nrm;
#else
in vec4 vK;uniform sampler2D weave;
#endif
uniform vec4 tint,hair;uniform vec3 clip;uniform float who,fade;in vec3 vP,vN,vO;in float vA;out vec4 o;
void main(){float dz=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(fade<.995&&dz>fade)discard;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng,al;float r=.9,ao=.25+.75*clamp(vA,0.,1.);vec4 g=texture(grunge,vO.xy*.9+vO.z*.7);
#ifdef SKIN
 al=texture(map,vUv).rgb;al*=al;vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.));r=clamp(m.z*.95,.3,1.);if(who>3.5&&vO.y>1.30){al*=.02;r=1.;ao*=.1;}
#else
 al=vK.rgb*vK.rgb;float l=dot(al,vec3(.33));r=clamp(vK.a,.3,1.);vec3 an=abs(ng);vec2 wu=(an.y>.6?vO.xz:an.x>.6?vO.zy:vO.xy);vec2 t=texture(weave,wu*13.).xy*2.-1.;n=normalize(ng+(cross(ng,vec3(0.,1.,.01))*t.x+vec3(0.,1.,0.)*t.y)*.17);if(tint.w>.5)al=tint.rgb*(.55+min(l,.4)*1.3);al*=.72+.5*g.r;
#endif
 vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.035);float q=max(dot(n,MD),0.);df+=kM*(q*.10+vec3(.03,.04,.05))*ao;lampD(vP,n,v,r,f0,ao,df,sp);sp*=.6;{vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);d2/=1.+.35*max(d2.r,max(d2.g,d2.b));df+=d2;sp+=min(s2*.4,vec3(.3));}
 df+=amb*vec3(.7,.75,.9)*ao;o=vec4(air(al*df+sp,vP),1.);}`;
const Bs={};
async function load(k,f){const D=await(await fetch(f+'.json')).json(),B=b64(D.d);D.d=null;const nb=D.bones.length,R={nb,bones:D.bones,order:[],geo:[],grip:D.grip};{const dn=new Set();const go=i=>{if(dn.has(i))return;const p=D.bones[i][1];if(p>=0)go(p);dn.add(i);R.order.push(i);};for(let i=0;i<nb;i++)go(i);}
 [R.map,R.nrm]=await Promise.all([tex(f+'_c.webp',false),tex(f+'_n.webp',false)]);const am=D.bones.map(b=>/arm|hand|index|middle|ring|pinky|thumb/.test(b[0]));
 for(const p of D.parts){const g=new THREE.BufferGeometry(),A=(k,T,o,n,s,nz)=>g.setAttribute(k,new THREE.BufferAttribute(new T(B,o,p.nv*n),s,nz)),sk=p.name==='skin';A('position',Int16Array,p.p,4,4);A('normal',Int16Array,p.n,4,4,true);A('bi',Uint8Array,p.j,4,4);A('bw',Uint8Array,p.w,4,4,true);if(sk){A('uv',Uint16Array,p.u,2,2,true);A('md',Int16Array,p.d,4,4);A('mb',Int16Array,p.b,4,4);}else A('kc',Uint8Array,p.k,4,4,true);
  const X=new Int16Array(B,p.p,p.nv*4),J=new Uint8Array(B,p.j,p.nv*4),Wt=new Uint8Array(B,p.w,p.nv*4),aw=i=>{let a=0,t=0;for(let k=0;k<4;k++){t+=Wt[i*4+k];if(am[J[i*4+k]])a+=Wt[i*4+k];}return a/(t||1);};let ix=new Uint16Array(B,p.i,p.nt*3);
  if(!sk&&(k==='fenn'||k==='cap'||k==='lor'||k==='pap')){// where a sleeve was joined to the coat in the hanging pose the join would stretch into a web: cut it and close both sides
   const q=[],cut=[],key=i=>X[i*4]+','+X[i*4+1]+','+X[i*4+2],up=new Map(),fd=k=>{while(up.has(k)&&up.get(k)!==k)k=up.get(k);return k;};for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],a=t.map(aw);if(Math.max(...a)-Math.min(...a)<.8)q.push(...t);else{cut.push(t);const k=t.map(v=>(aw(v)>.5?'a':'b')+key(v));for(let u=0;u<3;u++)for(let w=0;w<u;w++)if(k[u][0]===k[w][0])up.set(fd(k[u]),fd(k[w]));t.k=k;}}
   const hub={};for(const t of cut)t.k.forEach((k,u)=>{hub[fd(k)]??=t[u];});for(const t of cut)for(let u=0;u<3;u++){const w=(u+1)%3;if(t.k[u][0]===t.k[w][0]){const h=hub[fd(t.k[u])];if(h!==t[u]&&h!==t[w])q.push(t[u],t[w],h);}}ix=new Uint16Array(q);}
  g.setIndex(new THREE.BufferAttribute(ix,1));R.geo.push([g,sk]);
  if(sk)R.X=X;else R.C=X;R[sk?'nS':'nC']=p.nv;}
 return Bs[k]=R;}
let CV;function fig(k,o={}){const R=Bs[k],P={k,B:R.bones.map(b=>({n:b[0],p:b[1],h:V(b[2],b[3],b[4]),m:M4()})),ix:{},order:R.order,g:new THREE.Group(),root:M4(),grip:R.grip&&V(...R.grip)};P.B.forEach((b,i)=>P.ix[b.n]=i);
 P.u={...U,cage,bm:{value:P.B.map(b=>b.m)},talk:{value:0},blink:{value:0},weave:{value:TX.woven_n},map:{value:R.map},nrm:{value:R.nrm},tint:{value:new THREE.Vector4(...(o.tint||[0,0,0]),o.tint?1:0)},hair:{value:new THREE.Vector4(...(o.hair||[0,0,0]),o.hair?1:0)},who:{value:o.who||0},fade:{value:1},clip:{value:V()}};P.nb=R.nb;
 for(const[g,sk]of R.geo)add(P,g,sk);P.g.visible=false;P.g.scale.setScalar(o.s||1);scene.add(P.g);return P;}
function add(P,g,sk,own){const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSk(P.nb),fragmentShader:FS,uniforms:P.u,defines:sk?{SKIN:1}:own?{OWN:1}:{},side:THREE.DoubleSide}));m.frustumCulled=false;m.userData={nosh:1};P.g.add(m);return m;}
const PLV='precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;out vec3 vP,vN,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}';
const HFS=COMMONX+`uniform vec3 tint;uniform float fade,kind;in vec3 vP,vN,vO;out vec4 o;void main(){float dz=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(fade<.995&&dz>fade)discard;if(kind>1.5&&vO.x>.052&&vO.y<.055+.03*cos(vO.z*20.)&&vO.y>-.085)discard;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);bool bk=!gl_FrontFacing;if(bk)ng=-ng;vec4 g=texture(grunge,vO.xz*3.+vO.y*4.);vec3 al=tint*(.6+.8*g.r);if(bk)al*=.25;if(kind<.5)al*=mix(1.,.35,smoothstep(.012,.02,vO.y)*smoothstep(.040,.034,vO.y)*step(length(vO.xz),.125));
 vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.03);df+=kM*(max(dot(ng,MD),0.)*.8+vec3(.15,.19,.25)*(.6+.4*ng.y));lampD(vP,ng,v,.95,f0,1.,df,sp);vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,ng,v,.95,f0,1.,d2,s2);d2/=1.+.35*max(d2.r,max(d2.g,d2.b));df+=d2;df+=amb*vec3(.55,.75,1.);{float rm=pow(1.-abs(dot(ng,v)),3.);df+=kM*rm*1.2;}o=vec4(air(al*df,vP),1.);}`;

const who=(o={})=>({on:false,x:0,y:0,z:0,yaw:0,sp:0,ph:0,k:0,hy:0,hp:0,look:null,talk:0,tk:0,hl:null,hr:null,iv:0,fade:1,fadeV:1,...o});
export const PA=who({sit:1,sh:.40}),YC=who();let PP,PY;export const papH=()=>PA.head;
const X_=V(),Y_=V(),Z_=V();
// a wet yellow slicker with the hood up: turned like a pot, creased by hand
function slicker(P){const sh=[],N=40,L=[[.0,1.38,.17,.15],[.10,1.33,.225,.165],[.30,1.12,.225,.175],[.52,.90,.22,.18],[.80,.62,.25,.21],[1.,.42,.275,.235]],pt=v=>{let i=0;while(i<L.length-2&&L[i+1][0]<v)i++;const f=(v-L[i][0])/(L[i+1][0]-L[i][0]);return L[i].map((q,k)=>lerp(q,L[i+1][k],f));};
 const mk=(fn,nu,nv,bone)=>{const P_=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P_.push(...fn(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const o=j*(nu+1)+i;I.push(o,o+1,o+nu+1,o+1,o+nu+2,o+nu+1);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));g.setIndex(I);g.computeVertexNormals();const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,vertexShader:PLV,fragmentShader:SLF,uniforms:{...U,cage,fade:P.u.fade}}));m.frustumCulled=false;m.matrixAutoUpdate=false;m.userData={nosh:1};P.g.add(m);sh.push([m,bone]);};
 mk((u,v)=>{const t=u*Math.PI*2,q=pt(v),c=Math.cos(t),s=Math.sin(t),w=1+.035*Math.sin(t*5+v*3)*v+.02*Math.sin(t*9+1)*v;return[c*q[3]*w+.01,q[1],s*q[2]*w];},N,18,'spine_02');
 // the hood: deep, and it stands forward of whatever is in it
 mk((u,v)=>{const t=(u-.5)*Math.PI*1.86,f=v,r=lerp(.150,.128,Math.abs(f-.45)),x=lerp(-.135,.150,f),k=Math.sqrt(Math.max(.05,1-Math.pow((x+.0)/.178,2)*(x<0?1:.28)));return[x+.02*Math.cos(t)*f,1.545+Math.cos(t)*r*1.12*k-.015,Math.sin(t)*r*k];},26,14,'head');
 P.sl=sh;}
const SLF=COMMONX+`uniform float fade;in vec3 vP,vN,vO;out vec4 o;void main(){float dz=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));if(fade<.995&&dz>fade)discard;vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);bool bk=!gl_FrontFacing;if(dot(ng,v)<0.)ng=-ng;bool hood=vO.y>1.37;float rin=length(vP-vec3(vP.x,vP.y,vP.z));vec4 g=texture(grunge,vec2(atan(vO.z,vO.x)*.9,vO.y*.55)),g2=texture(grunge,vO.xz*4.+vO.y*3.);vec3 n=normalize(ng+vec3(g.r-.5,(g2.r-.5)*.5,g.b-.5)*.55);vec3 al=vec3(.46,.30,.034)*(.75+.5*g.g);float r=.22+.25*g2.g;if(hood&&bk!=IN_)al*=.03;
 vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.05);df+=kM*(max(dot(n,MD),0.)*.6+vec3(.10,.13,.18));lampD(vP,n,v,r,f0,1.,df,sp);torch(vP,ng,n,v,r,f0,1.,df,sp);sp=min(sp,vec3(.7));df+=amb*vec3(.7,.75,.9);o=vec4(air(al*df+sp+refl(n,v,r,f0,1.)*.5,vP),1.);}`.replace('IN_','false');
// the red string and the tag on it, round his neck
let ST_;function string(P){const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.035,1.560,-.062],[.035,1.500,-.075],[.090,1.40,-.050],[.118,1.300,-.004],[.118,1.300,.004],[.090,1.40,.050],[.035,1.500,.075],[-.035,1.560,.062]].map(q=>V(...q))),40,.0013,5),n=g.attributes.position.count,c=new Uint8Array(n*4);for(let i=0;i<n;i++)c.set([150,40,34,230],i*4);g.setAttribute('color',new THREE.BufferAttribute(c,4,true));const m=dynMat('plain',{wear:0});m.uniforms.uvR.value.set(0,0,1,1);ST_=new THREE.Mesh(g,m);ST_.frustumCulled=false;ST_.matrixAutoUpdate=false;ST_.userData={nosh:1};P.g.add(ST_);}
export const TG={on:1};
export async function loadPeople(){await Promise.all([load('pap','s16/pap'),load('lor','s14/lor')]);PP=fig('pap',{who:1});PY=fig('lor',{who:4,tint:[.42,.28,.035]});slicker(PY);string(PP);}
export function turnTo(q,a,k,dt){q.yaw+=Math.atan2(Math.sin(a-q.yaw),Math.cos(a-q.yaw))*(1-Math.exp(-k*dt));}
const F4=['index','middle','ring','pinky'];const loc=(P,p,o)=>o.copy(p).applyMatrix4(inv);
export const SIT={th:1.86,ca:-1.92,fo:.16};
function body(q,P,dt,t,o){q.fadeV=damp(q.fadeV,q.on?q.fade:0,o.fk||2.2,dt);P.g.visible=q.fadeV>.015;if(!P.g.visible)return;P.u.fade.value=q.fadeV>.985?1:q.fadeV;const k=q.k=damp(q.k,q.sp>.06?1:0,6,dt),sw=Math.sin(q.ph),br=Math.sin(t*1.45+(o.b||0)),R={};legs(R,q.ph,k,o.A||.27);R.pelvis=[.02*sw*k,.05*sw*k,-.015*k];R.spine_01=[0,-.05*sw*k,0];R.spine_03=[0,-.05*sw*k,.012*br];R.upperarm_l=[0,0,-.16*sw*k];R.upperarm_r=[0,0,.16*sw*k];R.lowerarm_l=[0,0,.14+.08*k];R.lowerarm_r=[0,0,.14+.08*k];
 let hy=0,hp=o.nod||0;if(q.look){const dx=q.look.x-q.x,dz=q.look.z-q.z,a=Math.atan2(-dz,dx)-q.yaw;hy=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.1,1.1);hp=clamp(Math.atan2(q.look.y-(o.eye||1.6)-q.y,hyp(dx,dz)),-.6,.5)+(q.sit&&!q.cab?.36:0);}q.hy=damp(q.hy,hy,q.hk||2.4,dt);q.hp=damp(q.hp,hp,q.hk||2.4,dt);R.neck_01=[0,q.hy*.4,q.hp*.42];R.head=[.02*Math.sin(t*.6),q.hy*.6,q.hp*.58];R.eye_l=R.eye_r=[0,clamp(hy-q.hy,-.4,.4),clamp(hp-q.hp,-.3,.3)];
 if(q.sit){const c=q.cab?1:0;R.pelvis=[0,0,c?.10:-.10];R.spine_01=[0,0,c?-.02:-.16];R.spine_03[2]-=c?0:.12;R.neck_01[2]-=.04;for(const s of['l','r']){const z=s==='l'?-1:1;R['thigh_'+s]=[0,z*(c?.02:.16),c?1.40:SIT.th];R['calf_'+s]=[0,0,c?-1.05:SIT.ca];R['foot_'+s]=[0,0,c?-.2:SIT.fo];}}
 o.f?.(R,sw,k,br);const sc=P.g.scale.x;P.root.identity();P.g.rotation.set(0,q.yaw,0);P.g.position.set(q.x,q.y,q.z);P.g.updateMatrixWorld();pose(P,R);P.g.position.y=q.sit?q.y+(q.sh||.56)-P.B[P.ix.pelvis].h.y*sc:q.y-sole(P)*sc;P.g.updateMatrixWorld();
 q.iv=damp(q.iv,q.hl||q.hr?1:0,4,dt);if(q.iv>.02){inv.copy(P.g.matrixWorld).invert();const ik=[];for(const s of['l','r']){const h=q['h'+s];if(!h)continue;ik.push({s,t:loc(P,h,V()).lerp(jnt(P,'hand_'+s,v1),1-q.iv)});for(const f of F4)for(const[n,g]of[['01',o.grip??.5],['02',(o.grip??.5)*1.4]])R[f+'_'+n+'_'+s]=[(s==='l'?-1:1)*g*q.iv,0,0];}pose(P,R,ik);}
 jnt(P,'head',q.head??=V()).applyMatrix4(P.g.matrixWorld);q.tk=damp(q.tk,q.sing??(q.talk>0?.25+.6*Math.abs(Math.sin(t*7.7)*Math.sin(t*4.3+1)):0),16,dt);q.talk-=dt;P.u.talk.value=q.tk;P.u.blink.value=o.shut?0:bl;if(P.hat){const h=P.B[P.ix.head];P.hat.matrix.copy(h.m).multiply(mA.makeTranslation(h.h.x-.004,1.772,0)).multiply(mB.makeRotationZ(-.10));P.hat.matrixWorldNeedsUpdate=true;P.hat.updateMatrixWorld(true);}}
let bl=0,nb=2;

const w3=(q,x,y,z,o)=>{const c=Math.cos(q.yaw),s=Math.sin(q.yaw);return o.set(q.x+c*x+s*z,q.y+y,q.z-s*x+c*z);};
export const at3=w3;
export function peopleTick(dt,t){bl=Math.max(0,bl-dt*8);if((nb-=dt)<0){nb=rnd(1.8,5.5);bl=1;}
 body(PA,PP,dt,t,{A:.20,nod:PA.sit&&!PA.cab?-.22:-.10,eye:PA.sit?1.15:1.66,fk:PA.fk||2.2,grip:PA.grip??.25,f(R,sw,k,br){if(!PA.sit){R.spine_01[2]-=.09;R.spine_03[2]-=.08;R.neck_01[2]+=.10;}R.spine_03[2]+=.012*br;if(PA.cry){R.neck_01[2]-=.25*PA.cry;R.spine_03[2]-=.02*Math.sin(t*5)*PA.cry;}}});
 {const h=PP.B[PP.ix.spine_03],v=PA.fadeV>.5&&TG.on;ST_.visible=!!v;NT.m.visible=v||!!NT.held;if(v){ST_.matrix.copy(h.m);ST_.matrixWorldNeedsUpdate=true;v1.set(.128,1.268,0).applyMatrix4(h.m).applyMatrix4(PP.g.matrixWorld);NT.m.position.copy(v1);NT.m.rotation.set(-.12,PA.yaw+Math.PI/2,.03*Math.sin(t*1.1),'YXZ');}}
 body(YC,PY,dt,t,{eye:1.5,b:2,fk:1.2,grip:1.1,nod:-.12,f(R){R.spine_01[2]-=.02;}});
 if(PY.g.visible)for(const[m,b]of PY.sl){m.matrix.copy(PY.B[PY.ix[b]].m);m.matrixWorldNeedsUpdate=true;m.updateMatrixWorld(true);}}
export const wipe=()=>{for(const q of[PA,YC]){q.on=false;q.fadeV=0;q.hl=q.hr=null;q.iv=0;q.look=null;q.sp=0;q.talk=0;q.cab=0;q.cry=0;}PA.sit=1;PA.sh=.40;TG.on=1;};
