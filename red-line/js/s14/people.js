// The Captain, who built it and listens with his eyes shut. Lorene Askew. And three players, once each has what was missing
import {THREE,scene,U,COMMONX,NMAPX,cage,b64,tex,TX,LOOSE,cam} from './gfx.js';import {pose,jnt,legs,sole,VSk} from '../s9/bones.js';import {clamp,lerp,damp,ss,rnd,hyp} from '../util.js';
import {SF,DUB,COT,SON,MIC,hgt} from './place.js';import {put,shade} from './world.js';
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
 al=texture(map,vUv).rgb;al*=al;vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.));r=clamp(m.z*.95,.3,1.);if(who>2.5){float hd=smoothstep(1.47,1.55,vO.y);al*=1.-.22*hd;ao*=1.-.25*hd;}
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
  if(!sk&&(k==='fenn'||k==='cap'||k==='lor')){// where a sleeve was joined to the coat in the hanging pose the join would stretch into a web: cut it and close both sides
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
function hatGeo(kind){if(kind===2){const g=new THREE.SphereGeometry(1,30,22);const p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const b=clamp(-x);p.setXYZ(i,x*.122-.012,y*.150-.010-(y<-.4?.02:0),z*(.098+.010*Math.max(0,-y))+.004*Math.sin(y*14)*b);}g.computeVertexNormals();return g;}
 const cap=kind===1,pr=(cap?[[.0,.108],[.055,.106],[.098,.092],[.122,.062],[.124,.040],[.112,.022],[.108,.004],[.104,.000],[.100,.010]]:[[.0,.135],[.045,.130],[.080,.128],[.098,.112],[.104,.070],[.109,.022],[.112,.006],[.135,-.002],[.170,-.006],[.190,-.003],[.196,.003],[.190,.006],[.170,.001],[.135,.006],[.114,.013]]).map(q=>new THREE.Vector2(...q)),g=new THREE.LatheGeometry(pr,34),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=hyp(x,z);let X=x*1.10,Y=y;if(cap){if(x>.06&&y<.03){X+=(x-.06)*1.1;Y-=.010+(x-.06)*.25;}Y+=x*-.12;}else{if(y>.09)Y-=.030*Math.exp(-(z*z)/.0009)*clamp((y-.09)*30)+(x>0?.016*x/.1:0);if(r>.12)Y+=(-x*x*.9+z*z*.9)*.55-(x>0?.012:0);}p.setXYZ(i,X,Y,z*.94);}g.computeVertexNormals();return g;}

// ---- who is here. yaw 0 faces +x, -PI/2 faces the house
const who=(o={})=>({on:false,x:0,y:SF,z:0,yaw:-Math.PI/2,sp:0,ph:0,k:0,hy:0,hp:0,look:null,talk:0,tk:0,hl:null,hr:null,iv:0,fade:1,fadeV:1,...o});
export const C=who(),L=who(),D=who({up:0}),B=who({up:0}),S=who({up:0,sit:1});export const BAND=[D,B,S];let PC,PL,PD,PB,PS;
export async function loadPeople(){await Promise.all([load('cap','s14/cap'),load('lor','s14/lor'),load('fenn','s5/fenn')]);PC=fig('cap',{who:1});PL=fig('lor',{who:2});PD=fig('fenn',{who:3,tint:[.095,.060,.040]});PB=fig('fenn',{who:3,tint:[.055,.070,.095],s:1.04});PS=fig('fenn',{who:3,tint:[.110,.095,.065],s:.98});
 [[PD,[.30,.25,.17]],[PB,[.055,.05,.045]],[PS,[.36,.33,.27]]].forEach(([P,c])=>{const g=hatGeo(0);const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,vertexShader:PLV,fragmentShader:HFS,uniforms:{...U,cage,fade:P.u.fade,tint:{value:V(...c)},kind:{value:0}}}));m.matrixAutoUpdate=false;m.frustumCulled=false;m.userData={nosh:1};P.g.add(m);P.hat=m;});LOOSE.hcap.traverse(o=>o.userData.nosh=1);LOOSE.hcap.matrixAutoUpdate=false;}
export function turnTo(q,a,k,dt){q.yaw+=Math.atan2(Math.sin(a-q.yaw),Math.cos(a-q.yaw))*(1-Math.exp(-k*dt));}
const F4=['index','middle','ring','pinky'];const loc=(P,p,o)=>o.copy(p).applyMatrix4(inv);
function body(q,P,dt,t,o){q.fadeV=damp(q.fadeV,q.on?q.fade:0,o.fk||2.2,dt);P.g.visible=q.fadeV>.015;if(!P.g.visible)return;P.u.fade.value=q.fadeV>.985?1:q.fadeV;const k=q.k=damp(q.k,q.sp>.06?1:0,6,dt),sw=Math.sin(q.ph),br=Math.sin(t*1.45+(o.b||0)),R={};legs(R,q.ph,k,o.A||.27);R.pelvis=[.02*sw*k,.05*sw*k,-.015*k];R.spine_01=[0,-.05*sw*k,0];R.spine_03=[0,-.05*sw*k,.012*br];R.upperarm_l=[0,0,-.16*sw*k];R.upperarm_r=[0,0,.16*sw*k];R.lowerarm_l=[0,0,.14+.08*k];R.lowerarm_r=[0,0,.14+.08*k];
 let hy=0,hp=o.nod||0;if(q.look){const dx=q.look.x-q.x,dz=q.look.z-q.z,a=Math.atan2(-dz,dx)-q.yaw;hy=clamp(Math.atan2(Math.sin(a),Math.cos(a)),-1.1,1.1);hp=clamp(Math.atan2(q.look.y-(o.eye||1.6)-q.y,hyp(dx,dz)),-.6,.5);}q.hy=damp(q.hy,hy,q.hk||2.4,dt);q.hp=damp(q.hp,hp,q.hk||2.4,dt);R.neck_01=[0,q.hy*.4,q.hp*.42];R.head=[.02*Math.sin(t*.6),q.hy*.6,q.hp*.58];R.eye_l=R.eye_r=[0,clamp(hy-q.hy,-.4,.4),clamp(hp-q.hp,-.3,.3)];
 if(q.sit){R.pelvis=[0,0,.02];R.spine_01=[0,0,-.08];for(const s of['l','r']){R['thigh_'+s]=[0,0,1.50];R['calf_'+s]=[0,0,-1.42];R['foot_'+s]=[0,0,-.05];}}
 o.f?.(R,sw,k,br);const sc=P.g.scale.x;P.root.identity();P.g.rotation.set(0,q.yaw,0);P.g.position.set(q.x,q.y,q.z);P.g.updateMatrixWorld();pose(P,R);P.g.position.y=q.sit?q.y+(q.sh||.56)-P.B[P.ix.pelvis].h.y*sc:q.y-sole(P)*sc;P.g.updateMatrixWorld();
 q.iv=damp(q.iv,q.hl||q.hr?1:0,4,dt);if(q.iv>.02){inv.copy(P.g.matrixWorld).invert();const ik=[];for(const s of['l','r']){const h=q['h'+s];if(!h)continue;ik.push({s,t:loc(P,h,V()).lerp(jnt(P,'hand_'+s,v1),1-q.iv)});for(const f of F4)for(const[n,g]of[['01',o.grip??.5],['02',(o.grip??.5)*1.4]])R[f+'_'+n+'_'+s]=[(s==='l'?-1:1)*g*q.iv,0,0];}pose(P,R,ik);}
 jnt(P,'head',q.head??=V()).applyMatrix4(P.g.matrixWorld);q.tk=damp(q.tk,q.sing??(q.talk>0?.25+.6*Math.abs(Math.sin(t*7.7)*Math.sin(t*4.3+1)):0),16,dt);q.talk-=dt;P.u.talk.value=q.tk;P.u.blink.value=o.shut?0:bl;if(P.hat){const h=P.B[P.ix.head];P.hat.matrix.copy(h.m).multiply(mA.makeTranslation(h.h.x-.004,1.772,0)).multiply(mB.makeRotationZ(-.10));P.hat.matrixWorldNeedsUpdate=true;P.hat.updateMatrixWorld(true);}}
let bl=0,nb=2;
// an instrument set by where it rests, which way its neck goes, and which way its face looks
const X_=V(),Y_=V(),Z_=V();function hold(k,at,neck,face){const o=LOOSE[k];Y_.copy(neck).normalize();Z_.copy(face).addScaledVector(Y_,-face.dot(Y_)).normalize();X_.crossVectors(Y_,Z_);mA.makeBasis(X_,Y_,Z_);o.quaternion.setFromRotationMatrix(mA);o.position.copy(at);o.visible=true;}
const w3=(q,x,y,z,o)=>{const c=Math.cos(q.yaw),s=Math.sin(q.yaw);return o.set(q.x+c*x+s*z,q.y+y,q.z-s*x+c*z);},wd=(q,x,y,z,o)=>{const c=Math.cos(q.yaw),s=Math.sin(q.yaw);return o.set(c*x+s*z,y,-s*x+c*z);};
const N1=V(),N2=V(),A1=V(),A2=V();export const capAt={v:1,p:V(),q:new THREE.Quaternion()};
// b: beats since the music began, m: how much the band is playing
export function peopleTick(dt,t,b,m){bl=Math.max(0,bl-dt*8);if((nb-=dt)<0){nb=rnd(1.8,5.5);bl=1;}
 body(C,PC,dt,t,{A:.30,shut:1,nod:-.10,eye:1.7,fk:C.fk||2.2,grip:.3,f(R,sw,k,br){R.head[0]+=.20*(1-(C.sit||0));R.neck_01[0]=.08;R.spine_01[2]-=.03;R.spine_03[2]+=.01*br;}});
 {const o=LOOSE.hcap;o.visible=C.fadeV>.5;if(o.visible){const h=PC.B[PC.ix.head];mA.copy(PC.g.matrixWorld).multiply(h.m).multiply(mB.makeScale(1.09,1.04,1.09).setPosition(h.h.x+.014,h.h.y+.130,0));if(C.off>0){// taken off, and held on the knee
   v1.setFromMatrixPosition(mA);q1.setFromRotationMatrix(mA);const k=ss(0,1,C.off);v2.copy(C.hr||v1);v2.y+=.03;v1.lerp(v2,k);v1.y+=Math.sin(k*Math.PI)*.10;mA.compose(v1,q1,v3.set(1,1,1));}o.matrix.copy(mA);o.matrixWorldNeedsUpdate=true;}}
 body(L,PL,dt,t,{eye:1.55,fk:1.1,grip:.35,f(R,sw,k,br){const s=L.sing||0;R.spine_01[0]=.018*Math.sin(t*.9);R.spine_03[2]+=.02*s;R.head[2]+=.05*s;}});
 // Dub, with a bow in his hand again
 {const q=D,dn=q.on?1:0;if(dn){const st=Math.sin(b*Math.PI*(1+(Math.floor(b/4)%2)))*.16*m;w3(q,.085,1.475,-.105,A1);wd(q,.62,-.10,-.78,N1);wd(q,.22,1,-.05,N2);hold('fiddle',A1,N1,N2);A2.copy(N1).normalize();(q.hl??=V()).copy(A1).addScaledVector(A2,.47).addScaledVector(Y_.set(0,1,0),-.055);
   // the bow lies across the strings, from his right hand
   const bx=v3.crossVectors(A2,Z_).normalize();v2.copy(A1).addScaledVector(A2,.150).addScaledVector(Z_,.070);const sgn=(bx.x*(-Math.sin(q.yaw))*-1+0)>=0?1:1;const c=Math.cos(q.yaw),s=Math.sin(q.yaw);const rt=bx.x*s+bx.z*c;if(rt<0)bx.negate();v2.addScaledVector(bx,.10+st);const o=LOOSE.bow;X_.copy(bx).negate();Y_.copy(Z_);N2.crossVectors(X_,Y_);mA.makeBasis(X_,Y_,N2);o.quaternion.setFromRotationMatrix(mA);o.position.copy(v2);o.visible=q.fadeV>.4;(q.hr??=V()).copy(v2).addScaledVector(bx,.335);q.hr.y-=.02;}}
 body(D,PD,dt,t,{nod:-.12,b:1,grip:.6,f(R,sw,k,br){const j=Math.sin(b*Math.PI)*m;R.head[0]-=.16;R.head[1]-=.22;R.spine_01[0]=.02*j;R.pelvis[2]+=.012*j;}});
 {const q=B;if(q.on){w3(q,.33,0,-.10,A1);wd(q,-.13,1,-.02,N1);wd(q,1,0,.12,N2);hold('bass',A1,N1,N2);for(const k of['bstr','bstr4']){const o=LOOSE[k];o.position.copy(LOOSE.bass.position);o.quaternion.copy(LOOSE.bass.quaternion);o.visible=true;}A2.copy(N1).normalize();const pl=(b%2+2)%2,p=Math.exp(-pl*5)*m;(q.hl??=V()).copy(A1).addScaledVector(A2,1.62+.06*Math.sin(Math.floor(b/4)*2.1)).addScaledVector(Z_,.02);wd(q,0,0,-1,X_);q.hl.addScaledVector(X_,.05);(q.hr??=V()).copy(A1).addScaledVector(A2,.98).addScaledVector(Z_,.19);wd(q,0,0,1,X_);q.hr.addScaledVector(X_,.05+.05*p);}}
 body(B,PB,dt,t,{nod:-.16,b:2.3,f(R){const j=Math.sin(b*Math.PI*.5)*m;R.spine_01[0]=.025*j;R.head[2]-=.05*Math.max(0,Math.cos(b*Math.PI))*m;}});
 {const q=S;if(q.on){const sl=.10*Math.sin(b*.8)+.05*Math.sin(b*2.1);w3(q,.52,.815,-.14+sl*m,q.hl??=V());w3(q,.52,.80,.20,q.hr??=V());q.hr.y+=.018*Math.max(0,Math.sin(b*Math.PI*2))*m;const o=put('bar',[q.hl.x,SF+.752,q.hl.z],0);o.rotation.set(0,q.yaw,0);}}
 body(S,PS,dt,t,{nod:-.34,b:4,f(R){R.spine_01[2]=-.10;R.head[0]+=.05*Math.sin(b*Math.PI*.5)*m;}});}
export const wipe=()=>{for(const q of[C,L,D,B,S]){q.on=false;q.fadeV=0;q.hl=q.hr=null;q.iv=0;q.look=null;q.sp=0;q.sing=undefined;q.talk=0;}C.sit=0;C.off=0;C.fk=0;};
