// The steward, who sees nobody that is working. Hester and her girl. The men in the cots, and the others who did the work
import {THREE,scene,U,COMMONX,NMAPX,cage,b64,tex,TX,LOOSE,cam} from './gfx.js';import {pose,jnt,legs,sole,VSk} from '../s9/bones.js';import {clamp,lerp,damp,ss,rnd,hyp} from '../util.js';
import {HF,COTN,COTS,WZ} from './place.js';import {W,FLS,put,shade} from './world.js';import {push} from '../nav.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),v1=V(),v2=V(),v3=V(),inv=M4(),q1=new THREE.Quaternion(),e1=new THREE.Euler();
const FS=COMMONX+NMAPX+`
#ifdef SKIN
in vec2 vUv;uniform sampler2D map,nrm;
#else
in vec4 vK;uniform sampler2D weave;
#endif
uniform vec4 tint,hair;uniform vec3 clip;uniform float who,dusk;in vec3 vP,vN,vO;in float vA;out vec4 o;
void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng,al;if(who>.5&&who<1.5)lq0=mix(.55,.16,smoothstep(1.30,1.50,vO.y));float r=.9,ao=.25+.75*clamp(vA,0.,1.);vec4 g=texture(grunge,vO.xy*.9+vO.z*.7);
#ifdef SKIN
 al=texture(map,vUv).rgb;al*=al;float L=dot(al,vec3(.33)),sat=max(al.r-al.b,0.)/(max(al.r,.004));if(hair.w>.5&&vO.y>1.50){float h=(1.-smoothstep(.018,.05,L))+(1.-smoothstep(.10,.24,sat))*smoothstep(.10,.2,L);al=mix(al,hair.rgb*(.55+L*2.2),clamp(h,0.,1.));}
 vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.));r=clamp(m.z*.95,.3,1.);
 // ill for a long time, or a long time without being looked at
 if(who>1.5&&who<2.5){float l=dot(al,vec3(.3,.5,.2));al=mix(vec3(l),al,.62)*vec3(1.02,1.,.94);}
 if(who>.5&&who<1.5){float hd=smoothstep(1.44,1.52,vO.y);float l=dot(al,vec3(.3,.5,.2));al=mix(al,vec3(l)*vec3(.92,.95,.88),.7*hd);ao*=1.-.35*hd;float ey=exp(-pow(length((vO.yz-vec2(1.672,sign(vO.z)*.031))*vec2(1.15,.9))/.021,2.))*step(.0,vO.x);al*=1.-.62*ey;}
#else
 al=vK.rgb*vK.rgb;float l=dot(al,vec3(.33));r=clamp(vK.a,.3,1.);vec3 an=abs(ng);vec2 wu=(an.y>.6?vO.xz:an.x>.6?vO.zy:vO.xy);vec2 t=texture(weave,wu*13.).xy*2.-1.;n=normalize(ng+(cross(ng,vec3(0.,1.,.01))*t.x+vec3(0.,1.,0.)*t.y)*.17);
 #ifndef OWN
 if(tint.w>.5)al=tint.rgb*(.55+min(l,.4)*1.3);
 #endif
 al*=.72+.5*g.r;
 // shirt sleeves and a dark waistcoat, the bib of a long apron over both
 #ifndef OWN
 if(who>.5&&who<1.5){float bib=smoothstep(.150,.144,abs(vO.z))*smoothstep(1.385,1.378,vO.y)*smoothstep(-.14,-.12,vO.x)*step(.98,vO.y);al=mix(al,vec3(.40,.385,.33)*(.7+.5*g.r),bib);float sp_=abs(abs(vO.z)-mix(.128,.062,clamp((vO.y-1.37)/.15,0.,1.)));al=mix(al,vec3(.36,.345,.295)*(.7+.5*g.r),smoothstep(.017,.013,sp_)*step(1.37,vO.y)*step(vO.y,1.54)*step(-.3,vO.x));}
 #endif
#endif
 vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.035);float q=max(dot(n,MD),0.);df+=kM*(q*.10+vec3(.03,.04,.05))*ao;lampD(vP,n,v,r,f0,ao,df,sp);sp*=.6;{vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);if(who>.5&&who<1.5)d2*=.55;d2/=1.+.35*max(d2.r,max(d2.g,d2.b));df+=d2;sp+=min(s2*.4,vec3(.3));}
 df+=amb*vec3(.7,.75,.9)*ao;o=vec4(air((al*df+sp)*dusk,vP),1.);}`;
const Bs={};
async function load(k,f){const D=await(await fetch(f+'.json')).json(),B=b64(D.d);D.d=null;const nb=D.bones.length,R={nb,bones:D.bones,order:[],geo:[],grip:D.grip};{const dn=new Set();const go=i=>{if(dn.has(i))return;const p=D.bones[i][1];if(p>=0)go(p);dn.add(i);R.order.push(i);};for(let i=0;i<nb;i++)go(i);}
 [R.map,R.nrm]=await Promise.all([tex(f+'_c.webp',false),tex(f+'_n.webp',false)]);const am=D.bones.map(b=>/arm|hand|index|middle|ring|pinky|thumb/.test(b[0]));
 for(const p of D.parts){const g=new THREE.BufferGeometry(),A=(k,T,o,n,s,nz)=>g.setAttribute(k,new THREE.BufferAttribute(new T(B,o,p.nv*n),s,nz)),sk=p.name==='skin';A('position',Int16Array,p.p,4,4);A('normal',Int16Array,p.n,4,4,true);A('bi',Uint8Array,p.j,4,4);A('bw',Uint8Array,p.w,4,4,true);if(sk){A('uv',Uint16Array,p.u,2,2,true);A('md',Int16Array,p.d,4,4);A('mb',Int16Array,p.b,4,4);}else A('kc',Uint8Array,p.k,4,4,true);
  const X=new Int16Array(B,p.p,p.nv*4),J=new Uint8Array(B,p.j,p.nv*4),Wt=new Uint8Array(B,p.w,p.nv*4),aw=i=>{let a=0,t=0;for(let k=0;k<4;k++){t+=Wt[i*4+k];if(am[J[i*4+k]])a+=Wt[i*4+k];}return a/(t||1);};let ix=new Uint16Array(B,p.i,p.nt*3);
  if(!sk&&(k==='fenn'||k==='nb'||k[0]==='m')){// where a sleeve was joined to the coat in the hanging pose the join would stretch into a web: cut it and close both sides
   const q=[],cut=[],key=i=>X[i*4]+','+X[i*4+1]+','+X[i*4+2],up=new Map(),fd=k=>{while(up.has(k)&&up.get(k)!==k)k=up.get(k);return k;};for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],a=t.map(aw);if(Math.max(...a)-Math.min(...a)<.8)q.push(...t);else{cut.push(t);const k=t.map(v=>(aw(v)>.5?'a':'b')+key(v));for(let u=0;u<3;u++)for(let w=0;w<u;w++)if(k[u][0]===k[w][0])up.set(fd(k[u]),fd(k[w]));t.k=k;}}
   const hub={};for(const t of cut)t.k.forEach((k,u)=>{hub[fd(k)]??=t[u];});for(const t of cut)for(let u=0;u<3;u++){const w=(u+1)%3;if(t.k[u][0]===t.k[w][0]){const h=hub[fd(t.k[u])];if(h!==t[u]&&h!==t[w])q.push(t[u],t[w],h);}}ix=new Uint16Array(q);}
  g.setIndex(new THREE.BufferAttribute(ix,1));R.geo.push([g,sk]);
  // only what shows above a blanket
  if(k==='man1'||k==='man2'){const y0=sk?1.33:1.08,q=[],pt=new Float32Array(p.nv).map((_,i)=>X[i*4+1]/8000>y0||aw(i)>.5&&(sk||Math.abs(X[i*4+2]/8000)>.225)?1:0);for(let i=0;i<ix.length;i+=3)if(pt[ix[i]]&&pt[ix[i+1]]&&pt[ix[i+2]])q.push(ix[i],ix[i+1],ix[i+2]);const h=g.clone();for(const n in g.attributes)h.setAttribute(n,g.attributes[n]);h.setIndex(new THREE.BufferAttribute(new Uint16Array(q),1));(R.top??=[]).push([h,sk]);}
  if(sk)R.X=X;else R.C=X;R[sk?'nS':'nC']=p.nv;}
 return Bs[k]=R;}
let CV;function fig(k,o={}){const R=Bs[k],P={k,B:R.bones.map(b=>({n:b[0],p:b[1],h:V(b[2],b[3],b[4]),m:M4()})),ix:{},order:R.order,g:new THREE.Group(),root:M4(),grip:R.grip&&V(...R.grip)};P.B.forEach((b,i)=>P.ix[b.n]=i);
 P.u={...U,cage,bm:{value:P.B.map(b=>b.m)},talk:{value:0},blink:{value:0},weave:{value:TX.woven_n},map:{value:R.map},nrm:{value:R.nrm},tint:{value:new THREE.Vector4(...(o.tint||[0,0,0]),o.tint?1:0)},hair:{value:new THREE.Vector4(...(o.hair||[0,0,0]),o.hair?1:0)},who:{value:o.who||0},dusk:{value:1},clip:{value:V()}};P.nb=R.nb;
 for(const[g,sk]of o.top?R.top:R.geo)add(P,g,sk);P.g.visible=false;P.g.scale.setScalar(o.s||1);scene.add(P.g);return P;}
function add(P,g,sk,own){const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSk(P.nb),fragmentShader:FS,uniforms:P.u,defines:sk?{SKIN:1}:own?{OWN:1}:{},side:THREE.DoubleSide}));m.frustumCulled=false;m.userData={nosh:1};P.g.add(m);return m;}
// cloth wrapped round a part of the body: at each height, the tightest curve that goes round everything there
function wrap(P,X,nv,o){const N=o.n||40,rows=o.rows,pos=[],nor=[],bi=[],bw=[],kc=[],ix=[],Q=[];
 for(let r=0;r<=rows;r++){const u=r/rows,y=lerp(o.y0,o.y1,u),h=o.band||.03,pts=[];for(let i=0;i<nv;i++){const Y=X[i*4+1]/8000;if(Math.abs(Y-y)<h&&(!o.ok||o.ok(i)))pts.push([X[i*4]/8000,X[i*4+2]/8000]);}Q.push(pts);}
 for(let r=0;r<=rows;r++){const u=r/rows,y=lerp(o.y0,o.y1,u);const pts=Q[r],[cx,cz]=o.c;for(let j=0;j<=N;j++){const t=lerp(o.a0,o.a1,j/N),dx=Math.cos(t),dz=Math.sin(t);let d=0;for(let q=-6;q<=6;q++){const b=t+q*.24,bx=Math.cos(b),bz=Math.sin(b);let s=0;for(const p of pts)s=Math.max(s,(p[0]-cx)*bx+(p[1]-cz)*bz);const k=s/Math.max(.2,Math.cos(b-t));d=q===-6?k:Math.min(d,k);}d+=o.off(u,t);const x=cx+dx*d,z=cz+dz*d;pos.push(x*8000,y*8000,z*8000,32767*(o.ao?o.ao(u,t):.9));const w=o.w(u,t,z);const k=Object.entries(w).filter(e=>e[1]>.01).slice(0,4);for(let q=0;q<4;q++){bi.push(k[q]?P.ix[k[q][0]]:0);bw.push(k[q]?Math.round(k[q][1]*255):0);}kc.push(...o.col.map(c=>Math.round(Math.sqrt(c)*255)),235);}}
 const W_=N+1;for(let r=0;r<rows;r++)for(let j=0;j<N;j++){const a=r*W_+j;ix.push(a,a+1,a+W_,a+1,a+W_+1,a+W_);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Int16Array(pos),4));g.setIndex(ix);
 {const p=new THREE.BufferGeometry(),f=new Float32Array(pos.length/4*3);for(let i=0;i<pos.length/4;i++)for(let k=0;k<3;k++)f[i*3+k]=pos[i*4+k];p.setAttribute('position',new THREE.BufferAttribute(f,3));p.setIndex(ix);p.computeVertexNormals();const n=p.attributes.normal;const sg=o.flip?-1:1;for(let i=0;i<n.count;i++)nor.push(n.getX(i)*32767*sg,n.getY(i)*32767*sg,n.getZ(i)*32767*sg,0);}
 g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(nor),4,true));g.setAttribute('bi',new THREE.BufferAttribute(new Uint8Array(bi),4));g.setAttribute('bw',new THREE.BufferAttribute(new Uint8Array(bw),4,true));g.setAttribute('kc',new THREE.BufferAttribute(new Uint8Array(kc),4,true));return add(P,g,false,1);}
// ---- who is here. yaw 0 faces +x
const who=(o={})=>({on:false,x:0,y:HF,z:0,yaw:0,sp:0,ph:0,k:0,hy:0,hp:0,look:null,talk:0,tk:0,hl:null,hr:null,iv:0,...o});
export const M=who({look:null,lampV:1,sheet:1,stand:0,up:0}),HE=who(),KI=who(),SI=who(),DI=who();export const MEN=[];
let PM,PH,PK,PS,PD;
export async function loadPeople(){await Promise.all([load('fenn','s5/fenn'),load('man1','s12/man1'),load('man2','s12/man2'),load('nb','s9/nb'),load('hes','s12/hes'),load('kid','s12/kid')]);
 PM=fig('fenn',{who:1,tint:[.115,.108,.098]});const F=Bs.fenn;
 // his apron, down to the shin, and the cloth tied round his jaw
 const lin=[.36,.345,.30],half=2.05;wrap(PM,F.C,F.nC,{rows:16,y0:1.055,y1:.30,n:34,c:[-.13,0],a0:-half,a1:half,band:.035,ok:i=>Math.abs(F.C[i*4+2]/8000)<.30&&!(Math.abs(F.C[i*4+2]/8000)>.19&&F.C[i*4+1]/8000>.75),off:(u,t)=>.014+.05*u+.012*u*Math.sin(t*7)+.007*u*Math.sin(t*13+1),w:(u,t,z)=>{const a=clamp((u-.10)/.55)*.62,l=clamp(.5-z*4.2);return{pelvis:1-a,thigh_l:a*l,thigh_r:a*(1-l)};},col:lin,ao:(u,t)=>.75+.25*Math.abs(Math.sin(t*3.5+u))});
 wrap(PM,F.C,F.nC,{rows:2,y0:1.075,y1:1.035,n:40,c:[-.13,0],a0:-Math.PI,a1:Math.PI,band:.03,ok:i=>Math.abs(F.C[i*4+2]/8000)<.19,off:()=>.020,w:()=>({pelvis:.5,spine_01:.5}),col:[.33,.315,.27]});
 wrap(PM,F.X,F.nS,{rows:9,y0:1.625,y1:1.525,n:44,c:[-.045,0],a0:-Math.PI,a1:Math.PI,band:.012,ok:i=>F.X[i*4+1]/8000>1.5,off:(u,t)=>.004+.0025*Math.sin(u*19+t*2)+.004*Math.exp(-Math.pow((Math.abs(t)-3.14)/.3,2)),w:()=>({head:1}),col:[.42,.40,.34],ao:(u,t)=>.7+.3*Math.abs(Math.sin(u*9.5+t))});
 PH=fig('hes');PK=fig('kid');PS=fig('nb',{tint:[.085,.075,.062]});PD=fig('nb',{tint:[.060,.075,.088]});
 // a cloth tied over the hair
 for(const[P,c]of[[PS,[.34,.31,.25]],[PD,[.20,.09,.07]]]){const g=new THREE.SphereGeometry(1,30,20),n=g.attributes.position,B_=Bs.nb,hd=B_.bones[P.ix.head],pos=[],bi=[],bw=[],kc=[],nor=[];for(let i=0;i<n.count;i++){const x=n.getX(i),y=n.getY(i),z=n.getZ(i);v1.set(x*.116-.035+(x>.3?-.02*(x-.3):0),Math.max(y,-.55)*.135+.055,z*.094);n.setXYZ(i,v1.x+hd[2],v1.y+hd[3]+.02,v1.z+hd[4]);}g.computeVertexNormals();for(let i=0;i<n.count;i++){pos.push(n.getX(i)*8000,n.getY(i)*8000,n.getZ(i)*8000,30000);bi.push(P.ix.head,0,0,0);bw.push(255,0,0,0);kc.push(...c.map(v=>Math.sqrt(v)*255),235);const q=g.attributes.normal;nor.push(q.getX(i)*32767,q.getY(i)*32767,q.getZ(i)*32767,0);}const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.BufferAttribute(new Int16Array(pos),4));h.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(nor),4,true));h.setAttribute('bi',new THREE.BufferAttribute(new Uint8Array(bi),4));h.setAttribute('bw',new THREE.BufferAttribute(new Uint8Array(bw),4,true));h.setAttribute('kc',new THREE.BufferAttribute(new Uint8Array(kc),4,true));const id=[...g.index.array];h.setIndex(id);add(P,h,false,1).userData.cap=1;P.capCol=c;}
 // the men: eleven of them, two cots empty
 const HR=[[.05,.032,.02],[.17,.055,.018],[.10,.08,.05],[.03,.024,.02],[.14,.10,.06],[.06,.04,.025]];let n=0;const mk=(x,z,s,i)=>{const kd=n%2?'man2':'man1',P=fig(kd,{top:1,who:2,hair:n%5===2?HR[n%6]:null});MEN.push({P,x,z,s,i:n,yaw:s>0?-Math.PI/2:Math.PI/2,hy:0,ty:[.5,-.6,.1,-.2,.7,-.5,.2,-.7,.35,0,.6][n%11],talk:0,tk:0,eye:n%4===1?0:1,arm:n%3,br:rnd(6),look:null});n++;};
 COTN.forEach((x,i)=>i!==3&&mk(x,WZ[0]+.42,1,i));COTS.forEach((x,i)=>i!==4&&mk(x,WZ[1]-.42,-1,i));
 for(const m of MEN)lie(m,0,0);
 // one man has less of him awake than the rest
}
export const headAt=C=>C.head??=V();
function lie(m,dt,t){const P=m.P,R={};let hy=m.ty,hp=0;if(m.look){hy=clamp(m.lookY??0,-1,1);hp=.22;}m.hy=dt?damp(m.hy,hy,2.2,dt):hy;m.hq=dt?damp(m.hq||0,hp,2.2,dt):hp;const br=Math.sin(t*1.15+m.br);R.spine_02=[0,0,.010*br];R.spine_03=[0,0,.014*br];R.neck_01=[0,m.hy*.35,.10+m.hq*.5];R.head=[0,m.hy*.65,.06+m.hq*.6];const a=m.arm;R.upperarm_r=a===1?[0,.92,.12,'YZX']:[0,0,-.17];R.upperarm_l=a===2?[0,-.92,.12,'YZX']:[0,0,-.17];R.lowerarm_r=[0,0,a===1?1.30:-.02];R.lowerarm_l=[0,0,a===2?1.30:-.02];
 P.root.identity();pose(P,R);P.g.position.set(m.x,HF+.765,m.z+1.64*m.s);P.g.rotation.set(0,m.yaw,Math.PI/2,'YXZ');P.g.updateMatrixWorld();jnt(P,'head',m.hd??=V());m.hd.applyMatrix4(P.g.matrixWorld);m.tk=damp(m.tk,m.talk>0?.2+.5*Math.abs(Math.sin(t*7.7)*Math.sin(t*4.3+1)):0,14,dt||1);m.talk-=dt;P.u.talk.value=m.tk;P.u.blink.value=m.eye&&!m.look?1:Math.sin(t*.7+m.br*3)>.985?1:0;}
export function turnTo(C,a,k,dt){C.yaw+=Math.atan2(Math.sin(a-C.yaw),Math.cos(a-C.yaw))*(1-Math.exp(-k*dt));}
const F4=['index','middle','ring','pinky'];
// somebody on their feet
function walker(C,P,dt,t,o){P.g.visible=C.on;if(!C.on)return;C.k=damp(C.k,C.sp>.06?1:0,6,dt);C.ph+=C.sp*dt/(o.st||.60)*Math.PI;const k=C.k,sw=Math.sin(C.ph),br=Math.sin(t*1.45+(o.b||0)),R={};legs(R,C.ph,k,o.A||.27);R.pelvis=[.02*sw*k,.05*sw*k,-.015*k];R.spine_01=[0,-.05*sw*k,-.01-(o.bend||0)*.3];R.spine_02=[0,0,-(o.bend||0)*.4];R.spine_03=[0,-.05*sw*k,.012*br-(o.bend||0)*.3];R.upperarm_l=[0,0,-.28*sw*k];R.upperarm_r=[0,0,.28*sw*k];R.lowerarm_l=[0,0,.12+.10*k];R.lowerarm_r=[0,0,.12+.10*k];
 let hy=0,hp=o.nod||0;if(C.look){const dx=C.look.x-C.x,dz=C.look.z-C.z,a=Math.atan2(-dz,dx)-C.yaw;hy=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-(o.mx||1.1),o.mx||1.1);hp=clamp(Math.atan2(C.look.y-(o.eye||1.5)-C.y,hyp(dx,dz)),-.75,.95);}C.hy=damp(C.hy,hy,C.hk||3.5,dt);C.hp=damp(C.hp,hp,C.hk||3.5,dt);R.neck_01=[0,C.hy*.4,C.hp*.42];R.head=[.02*Math.sin(t*.6),C.hy*.6,C.hp*.58];R.eye_l=R.eye_r=[0,clamp(hy-C.hy,-.4,.4),clamp(hp-C.hp,-.3,.3)];o.f?.(R,sw,k,br);
 P.root.identity();P.g.rotation.set(0,C.yaw,0);P.g.position.set(C.x,C.y,C.z);P.g.updateMatrixWorld();let ik=null;C.iv=damp(C.iv,C.hl||C.hr?1:0,5,dt);if(C.iv>.02){pose(P,R);inv.copy(P.g.matrixWorld).invert();ik=[];for(const s of['l','r']){const h=s==='l'?C.hl:C.hr;if(!h)continue;(C['g'+s]??=V()).copy(h).applyMatrix4(inv);ik.push({s,t:C['g'+s].clone().lerp(jnt(P,'hand_'+s,v1),1-C.iv)});for(const f of F4)for(const[n,g]of[['01',.35],['02',.55]])R[f+'_'+n+'_'+s]=[(s==='l'?-1:1)*g*C.iv,0,0];}}
 pose(P,R,ik);P.g.position.y=C.y-sole(P)*(o.s||1);P.g.updateMatrixWorld();jnt(P,'head',C.head??=V()).applyMatrix4(P.g.matrixWorld);C.tk=damp(C.tk,C.talk>0?.25+.6*Math.abs(Math.sin(t*7.7)*Math.sin(t*4.3+1)):0,16,dt);C.talk-=dt;P.u.talk.value=C.tk;P.u.blink.value=bl;}
let bl=0,nb=2;export const FLP=V(0,-9,0);
export const hands=(C,n,o)=>jnt(C===M?PM:C===HE?PH:C===KI?PK:C===SI?PS:PD,n,o).applyMatrix4((C===M?PM:C===HE?PH:C===KI?PK:C===SI?PS:PD).g.matrixWorld);
export function peopleTick(dt,t){bl=Math.max(0,bl-dt*8);if((nb-=dt)<0){nb=rnd(1.8,5.5);bl=1;}
 walker(M,PM,dt,t,{st:.64,A:.29,eye:1.66,nod:-.10,mx:1.25,f(R,sw,k,br){const s=M.sheet||M.hold?1:0;R.upperarm_r=[0,0,-.12+.03*sw*k+.02*br];R.lowerarm_r=[0,0,.10];M.sv=damp(M.sv??1,s,4,dt);R.upperarm_l=[0,0,lerp(-.28*sw*k,-.06,M.sv)];R.lowerarm_l=[0,0,lerp(.15,1.32,M.sv)];if(M.nh)R.head[2]+=M.nh;}});
 // the light he carries, and the sheet over his arm
 const tc=LOOSE.tcan,tf=LOOSE.tflame,sh=LOOSE.ssheet;tc.visible=tf.visible=M.on&&M.lampV>.01;sh.visible=M.on&&!!M.sheet;if(M.on){v2.copy(PM.grip).applyMatrix4(PM.B[PM.ix.hand_r].m).applyMatrix4(PM.g.matrixWorld);tc.position.copy(v2);tc.position.y+=.05;tc.rotation.set(.02*Math.sin(M.ph*2)*M.k,M.yaw,.02*Math.sin(M.ph)*M.k,'YXZ');tc.position.x+=Math.cos(M.yaw)*.12;tc.position.z-=Math.sin(M.yaw)*.12;tf.position.copy(tc.position);tf.rotation.copy(tc.rotation);const f=M.lampV*(.92+.05*Math.sin(t*11)*Math.sin(t*7.3)+.03*Math.sin(t*23));FLS.value.set(46*f,27*f,11*f);FLP.set(.03,.10,0).applyEuler(tc.rotation).add(tc.position);U.LQ.value[0].set(FLP.x+Math.cos(M.yaw)*.10,FLP.y,FLP.z-Math.sin(M.yaw)*.10,1.15*f);
   if(M.sheet){hands(M,'lowerarm_l',v1);hands(M,'hand_l',v3);sh.position.lerpVectors(v1,v3,.62);sh.position.y+=.045;sh.rotation.set(0,M.yaw+Math.PI/2+Math.PI/2,0,'YXZ');}}else U.LQ.value[0].w=0;
 walker(HE,PH,dt,t,{st:.58,A:.24,eye:1.52,nod:-.22,b:1});walker(KI,PK,dt,t,{st:.42,A:.27,eye:1.02,b:2,f(R){if(KI.point){R.upperarm_r=[.1,0,2.55*KI.point];R.lowerarm_r=[0,0,.12];for(const f of['middle','ring','pinky'])for(const[n,g]of[['01',.9],['02',1.2]])R[f+'_'+n+'_r']=[g*KI.point,0,0];}}});
 walker(SI,PS,dt,t,{st:.60,A:.24,eye:1.5,nod:-.25,b:3});walker(DI,PD,dt,t,{eye:1.5,nod:-.45,b:4,bend:.5});
 const vw=W.ward&&cam.position.z<-20;for(const m of MEN){m.P.g.visible=!!vw;if(vw){m.skip=((m.skip||0)+1)%3;if(m.look||m.talk>-1||m.skip===m.i%3)lie(m,m.look||m.talk>-1?dt:dt*3,t);}}}
export const showMen=v=>{for(const m of MEN)m.P.g.visible=v;};
