// The man at the crossroads: tall, the color of the road, a hat, and no face you can make out. His hands are placed on the guitar and the arms follow
import {THREE,scene,U,COMMONX,NMAPX,cage,b64,tex,LOOSE,TX} from './gfx.js';import {ground} from '../nav.js';import {clamp,lerp,damp,ss,hyp} from '../util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),M4=()=>new THREE.Matrix4(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),e1=new THREE.Euler(),mA=M4(),mB=M4(),mC=M4(),v1=V(),v2=V(),v3=V();
export const C={vis:false,x:0,y:0,z:0,yaw:0,sp:0,ph:0,k:0,look:null,hy:0,hp:0,gt:0,play:0,reach:0,give:0,nod:0,tune:0,t:0};
const VS=nb=>`precision highp float;precision highp int;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform mat4 bm[${nb}];in vec4 position,normal,bi,bw;
#ifdef SKIN
in vec2 uv;out vec2 vUv;
#else
in vec4 kc;out vec4 vK;
#endif
out vec3 vP,vN,vO;out float vA;void main(){ivec4 b=ivec4(bi+.5);mat4 m=(bm[b.x]*bw.x+bm[b.y]*bw.y+bm[b.z]*bw.z+bm[b.w]*bw.w)/max(bw.x+bw.y+bw.z+bw.w,.01);vec3 p=position.xyz/8000.;vA=position.w/32767.;
#ifdef SKIN
vUv=uv;
#else
vK=kc;
#endif
vO=p;vec4 w=modelMatrix*m*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*mat3(m)*normal.xyz+1e-6;gl_Position=projectionMatrix*viewMatrix*w;}`;
const LIT=`vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.03);float q=max(dot(n,MD),0.);df+=kM*(q*.9+vec3(.07,.10,.14)*(.6+.4*n.y))*ao;float rm=pow(1.-abs(dot(n,v)),2.6)*pow(max(dot(-v,MD)*.5+.5,0.),2.);df+=kM*rm*1.5;float hv;sp+=min(kM*q*specB(n,v,MD,.7,hv)*3.14*fres(f0,hv),vec3(4.));{vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);df+=d2*.42;sp+=s2*.2;}df+=headD(vP,n)*ao*.10+amb*vec3(.55,.75,1.)*ao;`;
const FS=COMMONX+NMAPX+`
#ifdef SKIN
in vec2 vUv;uniform sampler2D nrm;
#else
in vec4 vK;uniform sampler2D weave;
#endif
in vec3 vP,vN,vO;in float vA;out vec4 o;
void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng,al;float r=.9,ao=.25+.75*vA;vec4 g=texture(grunge,vO.xy*.9+vO.z*.7),g2=texture(grunge,vO.zy*3.1);vec3 road=vec3(.150,.120,.088);
#ifdef SKIN
 vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.)*.8);al=vec3(.052,.036,.026)*(.8+.4*g.r);
 // under the hat there is only the shade of the hat
 float hd=smoothstep(1.555,1.60,vO.y);al*=1.-.80*hd;ao*=1.-.72*hd;r=.95;
#else
 float l=dot(vK.rgb*vK.rgb,vec3(.33));al=road*(.34+min(l,.35)*2.4)*(.72+.55*g.r);vec3 an=abs(ng);vec2 wu=(an.y>.6?vO.xz:an.x>.6?vO.zy:vO.xy);vec2 t=texture(weave,wu*22.).xy*2.-1.;n=normalize(ng+(cross(ng,vec3(0.,1.,.01))*t.x+vec3(0.,1.,0.)*t.y)*.12);
 float du=clamp(smoothstep(.62,.0,vO.y)*.8+max(ng.y,0.)*.5+(g2.r-.5)*.7,0.,1.);al=mix(al,road*1.25,du*.7);
#endif
 `+LIT+`o=vec4(air(al*df+sp,vP),1.);}`;
export let P;let hat;const GU=[];// a piece of the same cloth under each arm, where the sleeve meets the coat
export async function loadMan(){const Dt=await(await fetch('s5/fenn.json')).json(),B=b64(Dt.d);Dt.d=null;const nb=Dt.bones.length;P={B:Dt.bones.map(b=>({n:b[0],p:b[1],h:V(b[2],b[3],b[4]),m:M4()})),ix:{},g:new THREE.Group(),order:[],root:M4()};P.B.forEach((b,i)=>P.ix[b.n]=i);{const dn=new Set();const go=i=>{if(dn.has(i))return;const p=P.B[i].p;if(p>=0)go(p);dn.add(i);P.order.push(i);};for(let i=0;i<nb;i++)go(i);}
 const nrm=await tex('s5/fenn_n.webp',false),u={...U,cage,bm:{value:P.B.map(b=>b.m)},nrm:{value:nrm},weave:{value:TX.woven_n}};
 for(const p of Dt.parts){const g=new THREE.BufferGeometry(),A=(k,T,o,n,s,nz)=>g.setAttribute(k,new THREE.BufferAttribute(new T(B,o,p.nv*n),s,nz)),sk=p.name==='skin';A('position',Int16Array,p.p,4,4);A('normal',Int16Array,p.n,4,4,true);A('bi',Uint8Array,p.j,4,4);A('bw',Uint8Array,p.w,4,4,true);if(sk)A('uv',Uint16Array,p.u,2,2,true);else A('kc',Uint8Array,p.k,4,4,true);let ix=new Uint16Array(B,p.i,p.nt*3);if(!sk){// where the coat was joined to the sleeve in the hanging pose, the join would stretch into a web
   const J=new Uint8Array(B,p.j,p.nv*4),W=new Uint8Array(B,p.w,p.nv*4),am=P.B.map(b=>/arm|hand/.test(b.n)),aw=i=>{let a=0,t=0;for(let k=0;k<4;k++){t+=W[i*4+k];if(am[J[i*4+k]])a+=W[i*4+k];}return a/(t||1);},q=[],cut=[],X=new Int16Array(B,p.p,p.nv*4),key=i=>X[i*4]+','+X[i*4+1]+','+X[i*4+2],up=new Map(),fd=k=>{while(up.has(k)&&up.get(k)!==k)k=up.get(k);return k;};for(let i=0;i<ix.length;i+=3){const t=[ix[i],ix[i+1],ix[i+2]],a=t.map(aw);if(Math.max(...a)-Math.min(...a)<.8)q.push(...t);else{cut.push(t);const k=t.map(v=>(aw(v)>.5?'a':'b')+key(v));for(let u=0;u<3;u++)for(let w=0;w<u;w++)if(k[u][0]===k[w][0])up.set(fd(k[u]),fd(k[w]));t.k=k;}}
   // close each side of the cut with a fan of its own edges
   const hub={};for(const t of cut)t.k.forEach((k,u)=>{hub[fd(k)]??=t[u];});for(const t of cut)for(let u=0;u<3;u++){const w=(u+1)%3;if(t.k[u][0]===t.k[w][0]){const h=hub[fd(t.k[u])];if(h!==t[u]&&h!==t[w])q.push(t[u],t[w],h);}}ix=new Uint16Array(q);}
  g.setIndex(new THREE.BufferAttribute(ix,1));
  if(!sk&&!GU.length){const X=new Int16Array(B,p.p,p.nv*4),K_=new Uint8Array(B,p.k,p.nv*4);for(const s of['l','r']){const H=P.B[P.ix['upperarm_'+s]].h;let c=[0,0,0],n=0;for(let i=0;i<p.nv;i++){const x=X[i*4]/8000-H.x,y=X[i*4+1]/8000-H.y,z=X[i*4+2]/8000-H.z;if(x*x+y*y+z*z<.017&&x>0&&K_[i*4]>70){for(let k=0;k<3;k++)c[k]+=K_[i*4+k]/255;n++;}}c=c.map(v=>v/Math.max(1,n));const sg=Math.sign(H.z),sp=new THREE.SphereGeometry(1,28,18);
    const o=new THREE.Mesh(sp,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{...u,kc_:{value:new THREE.Vector4(...c,1)}},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform vec4 kc_;in vec3 position,normal;out vec3 vP,vN,vO;out vec4 vK;out float vA;void main(){vO=position*.1+vec3(0.,1.35,0.);vK=kc_;vA=.62+.38*position.y;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=transpose(inverse(mat3(modelMatrix)))*normal;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:FS}));o.frustumCulled=false;o.userData.nosh=1;o.matrixAutoUpdate=false;P.g.add(o);GU.push({o,s,H,sg});}}
  const o=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS(nb),fragmentShader:FS,uniforms:u,defines:sk?{SKIN:1}:{},side:THREE.DoubleSide}));o.frustumCulled=false;o.userData.nosh=1;P.g.add(o);}
 // the hat, pulled down
 const pr=[[.0,.135],[.045,.130],[.080,.128],[.098,.112],[.104,.070],[.109,.022],[.112,.006],[.135,-.002],[.175,-.008],[.205,-.004],[.212,.003],[.206,.006],[.175,.000],[.135,.006],[.114,.013]].map(q=>new THREE.Vector2(...q)),hg=new THREE.LatheGeometry(pr,34),pa=hg.attributes.position;for(let i=0;i<pa.count;i++){const x=pa.getX(i),y=pa.getY(i),z=pa.getZ(i),r=hyp(x,z);let Y=y;if(y>.09)Y-=.030*Math.exp(-(z*z)/.0009)*clamp((y-.09)*30)+(x>0?.016*x/.1:0);if(r>.12)Y+=(-x*x*.9+z*z*.9)*.55-(x>0?.012:0);pa.setXYZ(i,x*1.10,Y,z*.94);}hg.computeVertexNormals();
 hat=new THREE.Mesh(hg,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,uniforms:{...U,cage},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;out vec3 vP,vN,vO;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:COMMONX+`in vec3 vP,vN,vO;out vec4 o;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng;float r=.95,ao=1.;vec4 g=texture(grunge,vO.xz*3.+vO.y*4.);vec3 al=vec3(.060,.047,.034)*(.6+.8*g.r);al*=mix(1.,.35,smoothstep(.012,.02,vO.y)*smoothstep(.040,.034,vO.y)*step(length(vO.xz),.125));al=mix(al,vec3(.17,.14,.10),max(ng.y,0.)*.40*g.g);`+LIT+`o=vec4(air(al*df+sp,vP),1.);}`}));hat.userData.nosh=1;hat.frustumCulled=false;hat.matrixAutoUpdate=false;P.g.add(hat);P.g.scale.setScalar(1.075);P.g.visible=false;scene.add(P.g);}
const rotTo=(a,b,o)=>o.setFromUnitVectors(a,b),T1=M4(),aw=V(),bw_=V(),E_=V(),pl=V();
// two bones to a point: shoulder, elbow, wrist
function arm(s,T,pole,twist){const U_=P.B[P.ix['upperarm_'+s]],L=P.B[P.ix['lowerarm_'+s]],H=P.B[P.ix['hand_'+s]],par=P.B[U_.p].m,S=v1.copy(U_.h).applyMatrix4(par);const a=v2.copy(L.h).sub(U_.h).length(),b=v2.copy(H.h).sub(L.h).length();aw.copy(T).sub(S);let d=aw.length();const mx=(a+b)*.998;if(d>mx){aw.multiplyScalar(mx/d);d=mx;}const dir=aw.clone().normalize(),c=clamp((a*a+d*d-b*b)/(2*a*d),-1,1);pl.copy(pole).addScaledVector(dir,-pole.dot(dir)).normalize();E_.copy(S).addScaledVector(dir,a*c).addScaledVector(pl,a*Math.sqrt(Math.max(0,1-c*c)));const W=aw.add(S).clone();
 rotTo(v2.copy(L.h).sub(U_.h).normalize(),v3.copy(E_).sub(S).normalize(),q1);U_.o=T1.clone().makeRotationFromQuaternion(q1).multiply(mA.makeTranslation(-U_.h.x,-U_.h.y,-U_.h.z)).premultiply(mB.makeTranslation(S.x,S.y,S.z));
 rotTo(v2.copy(H.h).sub(L.h).normalize(),v3.copy(W).sub(E_).normalize(),q2);if(twist)q2.premultiply(new THREE.Quaternion().setFromAxisAngle(v3,twist));L.o=T1.clone().makeRotationFromQuaternion(q2).multiply(mA.makeTranslation(-L.h.x,-L.h.y,-L.h.z)).premultiply(mB.makeTranslation(E_.x,E_.y,E_.z));}
function pose(R,arms){for(const b of P.B)b.o=null;for(const i of P.order){const b=P.B[i],r=R[b.n],m=b.m;if(b.n==='upperarm_l')arm('l',...arms.l);if(b.n==='upperarm_r')arm('r',...arms.r);if(b.o){m.copy(b.o);continue;}if(b.p<0)m.copy(P.root);else m.copy(P.B[b.p].m);if(r){q1.setFromEuler(e1.set(r[0],r[1],r[2],r[3]||'YZX'));mA.makeTranslation(b.h.x,b.h.y,b.h.z).multiply(mB.makeRotationFromQuaternion(q1)).multiply(mC.makeTranslation(-b.h.x,-b.h.y,-b.h.z));m.multiply(mA);}}}
const jnt=(n,o)=>o.copy(P.B[P.ix[n]].h).applyMatrix4(P.B[P.ix[n]].m);
const gA_=V(),gB_=V(),gX=V(),gY=V(),gZ=V();
function gusset(){for(const q of GU){const L=P.B[P.ix['lowerarm_'+q.s]].h;gA_.set(q.H.x+.012,q.H.y-.115,q.H.z-q.sg*.045).applyMatrix4(P.B[P.ix.spine_03].m);gB_.copy(L).sub(q.H).multiplyScalar(.42).add(q.H).applyMatrix4(P.B[P.ix['upperarm_'+q.s]].m);gX.copy(gB_).sub(gA_);const l=gX.length()||1;gX.multiplyScalar(1/l);gZ.set(0,1,0).addScaledVector(gX,-gX.y).normalize();gY.crossVectors(gZ,gX);const a=l*.5+.040;q.o.matrix.makeBasis(gX.multiplyScalar(a),gZ.multiplyScalar(.070),gY.multiplyScalar(.068)).setPosition((gA_.x+gB_.x)/2,(gA_.y+gB_.y)/2,(gA_.z+gB_.z)/2);q.o.matrixWorldNeedsUpdate=true;}}
const GM=M4(),gx=V(),gy=V(),gz=V(),wl=V(),wr=V(),nl=V(),nr=V();
export const HA={r:V(),l:V()};
export function manTick(dt,t){P.g.visible=C.vis;if(!C.vis){if(U.gA.value.w>0&&C.was){U.gA.value.w=0;C.was=0;U.GO.value[6].z=-9;}return;}C.was=1;C.t+=dt;C.k=damp(C.k,C.sp>.05?1:0,6,dt);C.ph+=C.sp*dt/.70*Math.PI;const R={},k=C.k,sw=Math.sin(C.ph),br=Math.sin(t*1.3),beat=C.play?Math.sin(C.t*Math.PI*2*1.533):0;
 for(const[s,o]of[['l',0],['r',Math.PI]]){const p=C.ph+o,w=Math.sin(p),up=Math.max(0,Math.cos(p));R['thigh_'+s]=[0,0,(.31*w+.10*up)*k];R['calf_'+s]=[0,0,-(.10+.95*up*up)*k];R['foot_'+s]=[0,0,(.05-.20*Math.max(0,-w)*(1-up)+.18*up)*k+(s==='r'&&C.play?Math.max(0,beat)*.16:0)];}
 R.pelvis=[.02*sw*k,.05*sw*k,-.02*k];R.spine_01=[0,-.04*sw*k,-.02-.03*C.gt];R.spine_03=[C.play*.02*beat,-.06*sw*k,.012*br-.05*C.gt];let hy=0,hp=-.10;if(C.look){const dx=C.look.x-C.x,dz=C.look.z-C.z,a=Math.atan2(-dz,dx)-C.yaw;hy=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-.9,.9);hp=clamp(Math.atan2(C.look.y-1.78,hyp(dx,dz)),-.6,.2)-.08;}if(C.gt>.5&&(C.play||C.tune)){hy=-.42;hp=-.40+.05*beat;}hp-=C.nod*.3;C.hy=damp(C.hy,hy,2.4,dt);C.hp=damp(C.hp,hp,2.4,dt);R.neck_01=[0,C.hy*.4,C.hp*.4];R.head=[0,C.hy*.6,C.hp*.6];
 // the guitar across him: neck to his left and up
 gy.set(.10,.46,-.88).normalize();gz.set(.985,.06,.14);gz.addScaledVector(gy,-gz.dot(gy)).normalize();gx.crossVectors(gy,gz);GM.makeBasis(gx,gy,gz).setPosition(.145,1.115,.115);
 const g=C.gt,sr=C.play?Math.sin(C.t*Math.PI*2*3.066):0,fret=C.play?[.50,.43,.50,.38][Math.floor(C.t*.7665)%4]:C.tune?.665+.02*Math.sin(t*2.6):.48;C.fr=damp(C.fr??.48,fret,9,dt);
 wr.set(-.035,.030+.010*sr,.100).applyMatrix4(GM);wl.set(.058,C.fr,-.026).applyMatrix4(GM);if(C.play)wr.addScaledVector(gx,.022*sr);
 nr.set(-.03+.17*sw*k,.90,.275+.0*br);nl.set(-.03-.17*sw*k,.90,-.275);nr.lerp(v1.set(.47,1.16+.01*br,.17),C.reach);const ge=C.give;if(ge>0){wr.lerp(v1.set(.44,1.02,.16),ge);wl.lerp(v2.set(.44,1.22,-.16),ge);}
 nr.lerp(wr,g);nl.lerp(wl,g);
 if(g>0)for(const[f,c]of[['index',1],['middle',1.06],['ring',1.1],['pinky',1.0]])for(const[n,q]of[['01',.75],['02',.95],['03',.45]])R[f+'_'+n+'_l']=[-q*c*g*(1-ge)*(C.tune?.6:1),0,0];
 pose(R,{r:[nr,V(lerp(-.55,.62,g*(1-ge)),lerp(-.55,.30,g*(1-ge)),lerp(.62,.72,g*(1-ge))),lerp(0,-.35,g)+C.reach*(1-g)*1.2],l:[nl,V(-.45,-.9,-.35),lerp(0,-1.4,g)]});gusset();let lo=9;for(const n of['ball_l','ball_r','foot_l','foot_r']){jnt(n,v1);lo=Math.min(lo,v1.y-P.B[P.ix[n]].h.y);}C.y=ground(C.x,C.z);P.g.position.set(C.x,C.y-lo*1.075,C.z);P.g.rotation.set(0,C.yaw,0);P.g.updateMatrixWorld();jnt('hand_r',HA.r).applyMatrix4(P.g.matrixWorld);jnt('hand_l',HA.l).applyMatrix4(P.g.matrixWorld);
 hat.matrix.copy(P.B[P.ix.head].m).multiply(mA.makeTranslation(-.012,1.772,0)).multiply(mB.makeRotationZ(-.10));hat.matrixWorldNeedsUpdate=true;hat.updateMatrixWorld(true);
 if(g>.5){if(ge>0)GM.setPosition(.145+.30*ge,1.115-.02*ge,.115-.115*ge);for(const n of['guitar','gstr']){const o=LOOSE[n];o.visible=true;mA.copy(P.g.matrixWorld).multiply(GM);mA.decompose(o.position,o.quaternion,o.scale);o.scale.setScalar(1);}}
 U.gA.value.set(C.x,C.y+.10,C.z,.23);U.gB.value.set(C.x,C.y+1.80,C.z,0);U.GO.value[6].set(C.x,C.z,.0,1);}
