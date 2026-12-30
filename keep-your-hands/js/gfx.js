// Keep Your Hands in the Boat: the picture. Light baked per lamp group and per scene, living water, jointed dolls, film finish.
import * as THREE from 'three';
import {$,clamp,lerp,PHONE,opt,store,off,path,LEN} from './util.js';
export {THREE};
const cv=$('c');export const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=true;R.setClearColor(0,1);R.info.autoReset=false;
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.06,45);
export const V3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),V4=(x=0,y=0,z=0,w=0)=>new THREE.Vector4(x,y,z,w);
export const ZN=['st','town','sea','tea','night','dark'];export const zoneAt=s=>{s=((s%LEN)+LEN)%LEN;return s<7||s>=61.5?0:s<18?1:s<32.1?2:s<41?3:s<50.2?4:5;};
const NL=PHONE?6:9;
export const U={grunge:{value:null},time:{value:0},envK:{value:0},amb:{value:.002},haze:{value:V3(.010,.011,.014)},clipY:{value:-9}};
// per scene: strength of the show lamps (A), the coloured lamps (B) and what is left in a blackout (C)
export const Z={};
for(const z of ZN)Z[z]={K:{value:[V3(1,1,1),V3(1,1,1),V3()]},MX:{value:[1,1,1]},em:{value:V4(1,1,1,0)},lA:{value:null},lB:{value:null},lC:{value:null},lO:{value:null},env:{value:null},LP:{value:Array.from({length:NL},()=>V4())},LD:{value:Array.from({length:NL},()=>V4())},LC:{value:Array.from({length:NL},()=>V3())},envK:{value:0},lamps:[],g:new THREE.Group(),probe:{}};
export const COMMON=`precision highp float;uniform sampler2D grunge;uniform float time,envK,amb,clipY;uniform vec3 haze,cameraPosition;uniform samplerCube env;
float sq(float x){return x*x;}float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
float D_(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
float V_(float nl,float nv,float r){float k=(r+1.);k=k*k*.125;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
vec3 fres(vec3 f,float c){return f+(1.-f)*pow(clamp(1.-c,0.,1.),5.);}
vec3 specL(vec3 n,vec3 v,vec3 l,float r,vec3 f0){vec3 h=normalize(v+l);return min(D_(max(dot(n,h),0.),r)*V_(max(dot(n,l),.001),max(dot(n,v),.03),r)*fres(f0,max(dot(h,v),0.)),vec3(30.));}
vec2 envAB(float r,float nv){vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 z=r*c0+c1;float a4=min(z.x*z.x,exp2(-9.28*nv))*z.x+z.y;return vec2(-1.04,1.04)*a4+z.zw;}
vec3 refl(vec3 n,vec3 v,float r,vec3 f0){vec3 d=reflect(-v,n);d.x=-d.x;vec2 ab=envAB(r,max(dot(n,v),0.));return textureLod(env,d,r*6.).rgb*(f0*ab.x+ab.y)*envK;}
vec3 bump(vec3 n,vec3 p,vec2 u,vec2 m){vec3 q0=dFdx(p),q1=dFdy(p);vec2 s0=dFdx(u),s1=dFdy(u);vec3 q1p=cross(q1,n),q0p=cross(n,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float d=max(dot(T,T),dot(B,B));float s=d<1e-12?0.:inversesqrt(d);return normalize(T*(m.x*s)+B*(m.y*s)+n*sqrt(max(.04,1.-dot(m,m))));}
vec3 cube6(vec3 c[6],vec3 n){vec3 q=n*n;return q.x*(n.x>0.?c[0]:c[1])+q.y*(n.y>0.?c[2]:c[3])+q.z*(n.z>0.?c[4]:c[5]);}
vec3 air(vec3 c,vec3 p){float d=length(p-cameraPosition);return mix(haze,c,exp(-d*.024));}
`;
const VS=`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in vec2 uv;in vec4 color;uniform vec4 uvR;uniform float cm;
#ifdef LMAP
in vec2 lm;out vec2 vLM;
#elif defined(CUBE)
in float ao1;out float vAO;
#else
in vec4 l0,l1,l2;out vec4 vA;out vec3 vB,vC1;
#endif
out vec3 vP,vN,vC,vO;out vec2 vUv;out float vR;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vO=position;vN=mat3(modelMatrix)*normal;vUv=uvR.xy+uv*uvR.zw;vC=color.rgb*color.rgb*cm;vR=color.a;
#ifdef LMAP
vLM=lm;
#elif defined(CUBE)
vAO=ao1;
#else
vA=l0;vB=l1.rgb;vC1=l2.rgb;
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=COMMON+`uniform sampler2D map,nrm;uniform float metal,bumpK,wear;uniform vec3 K[3];uniform float MX[3];uniform vec4 em;uniform vec4 LP[${NL}],LD[${NL}];uniform vec3 LC[${NL}];
#ifdef LMAP
uniform sampler2D lA,lB,lC,lO;in vec2 vLM;
#elif defined(CUBE)
uniform vec3 AC[6];in float vAO;
#else
in vec4 vA;in vec3 vB,vC1;
#endif
in vec3 vP,vN,vC,vO;in vec2 vUv;in float vR;out vec4 o;
void main(){if(vP.y<clipY)discard;vec3 ng=normalize(vN);vec3 v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng;float r=clamp(vR,.04,1.);vec3 alb=max(vC,vec3(0.));
#ifdef CUBE
 vec3 wp=vO;
#else
 vec3 wp=vP;
#endif
 vec3 an=abs(vN);vec2 wu=an.y>.7?wp.xz:(an.x>an.z?wp.zy:wp.xy);
#ifdef MAP
 vec4 t=texture(map,vUv);alb*=t.rgb*t.rgb*(t.rgb*.305+.695);
#endif
#ifdef NRM
 #ifdef PRINT
 vec2 nu=wu*1.1;
 #else
 vec2 nu=vUv;
 #endif
 vec3 m=texture(nrm,nu).xyz;n=bump(ng,vP,nu,(m.xy*2.-1.)*bumpK);r=clamp(r+(m.z-textureLod(nrm,nu,20.).z)*.9,.06,1.);
#endif
#ifdef EMIT
 {float red=step(.9,alb.r/(alb.r+alb.g+alb.b+1e-4));float e=EMIT==0?em.x*7.:EMIT==1?mix(em.y*1.9,em.w*3.2,red):EMIT==2?em.z*1.25:em.z*.9;vec3 c=alb*e;
 #if EMIT==2
 c*=mix(vec3(1.),vec3(.45,.6,1.),em.w*.8);
 #endif
 #if EMIT==1
 c*=.45+.75*pow(max(dot(ng,v),0.),.8);c+=alb*.02;
 #endif
 o=vec4(air(c,vP),1.);return;}
#endif
 vec3 E;float ao;
#ifdef LMAP
 {vec3 a=texture(lA,vLM).rgb,b=texture(lB,vLM).rgb,c=texture(lC,vLM).rgb;E=a*a*MX[0]*K[0]+b*b*MX[1]*K[1]+c*c*MX[2]*K[2];ao=sq(texture(lO,vLM).r);}
#elif defined(CUBE)
 ao=sq(clamp(vAO,0.,1.));E=cube6(AC,n)*mix(.35,1.,ao);
#else
 E=vA.rgb*vA.rgb*MX[0]*K[0]+vB*vB*MX[1]*K[1]+vC1*vC1*MX[2]*K[2];ao=sq(clamp(vA.a,0.,1.));
#endif
 vec4 g=texture(grunge,wu*.31+.13),g2=texture(grunge,wu*1.27);
 if(wear>0.){alb*=mix(1.,.62+.62*g.r,.7*wear);r=clamp(r+(g.r-.5)*.22*wear+(g2.b-.4)*.14*wear,.05,1.);float dirt=(1.-smoothstep(.1,.8,ao))*(.35+.65*g2.r);alb*=mix(vec3(1.),vec3(.42,.35,.28),dirt*.75*wear);
#ifndef CUBE
  float wet=smoothstep(.34,.0,vP.y)*(.6+.8*g.g);alb*=mix(vec3(1.),vec3(.20,.26,.19),clamp(wet,0.,.92));r=mix(r,.14,clamp(wet,0.,.85));
#endif
 }
 vec3 f0=mix(vec3(.04),alb,metal),da=alb*(1.-metal),sp=vec3(0.),Dm=vec3(0.);float W=0.,X=0.;
#ifndef CUBE
 vec3 SS=vec3(0.);
 for(int i=0;i<${NL};i++){vec3 L=LP[i].xyz-vP;float d2=dot(L,L);L*=inversesqrt(d2);float gl=dot(ng,L);if(gl<=0.)continue;float cn=smoothstep(LD[i].w,mix(LD[i].w,1.,.35),dot(-L,LD[i].xyz));float w=cn/(d2+.05);float q=w*lum(LC[i])*gl;Dm+=L*q;W+=q;SS+=LC[i]*w*max(dot(n,L),0.)*specL(n,v,L,max(r,.12),f0);}
 float vis=clamp(lum(E)/(W*.8+1e-4),0.,1.);vis*=vis;sp=SS*3.1416*vis;
 if(W>0.){vec3 D=normalize(Dm);E*=mix(1.,clamp((dot(n,D)+.14)/(dot(ng,D)+.14),.25,2.2),.85*vis);}
#else
 vec3 rd=reflect(-v,n);sp=cube6(AC,rd)*fres(f0,max(dot(n,v),0.))*(.3+.7*ao)*.9;
#endif
 sp=min(sp,vec3(5.));vec3 c=da*(E+amb*ao*vec3(.55,.75,1.))+sp+refl(n,v,r,f0)*mix(ao,1.,.3);
 if(!(dot(c,c)<1e6))c=vec3(0.);o=vec4(air(c,vP),1.);}`;
const TL=new THREE.TextureLoader();export const tex=(f,wrap=true,flip=true)=>new Promise((ok,no)=>TL.load('a/'+f,t=>{t.flipY=flip;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=PHONE?4:8;t.colorSpace=THREE.NoColorSpace;ok(t);},undefined,()=>no(new Error('missing '+f))));
export const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
export const TX={};const EMT={bulb:0,glow:1,moon:2,window:3};
const blankC=(()=>{const d=new Uint8Array([0,0,0,255]),t=new THREE.CubeTexture(Array.from({length:6},()=>new THREE.DataTexture(d,1,1)));t.needsUpdate=true;return t;})();
for(const z of ZN)Z[z].env.value=blankC;
export function statMat(m,z,mode,o={}){const D={};if(mode==='L')D.LMAP=1;if(mode==='C')D.CUBE=1;const mp=o.map||TX[m==='moon'?'print':m];if(mp)D.MAP=1;const nm=m==='print'?TX.paint_n:TX[m+'_n'];if(nm&&m!=='moon')D.NRM=1;if(m==='print')D.PRINT=1;if(m in EMT)D.EMIT=EMT[m];const q=Z[z];
 return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,defines:D,side:m==='woven'||o.two?THREE.DoubleSide:THREE.FrontSide,uniforms:{...U,K:q.K,MX:q.MX,em:q.em,lA:q.lA,lB:q.lB,lC:q.lC,lO:q.lO,env:o.env||q.env,envK:o.envK||q.envK,LP:q.LP,LD:q.LD,LC:q.LC,AC:o.AC||{value:Array.from({length:6},()=>V3())},map:{value:mp||null},nrm:{value:nm||null},metal:{value:m==='metal'?1:0},bumpK:{value:({print:.5,paint:.4,woven:1.2,plaster:1}[m]||1)},wear:{value:o.wear??({print:.35,plain:.7,metal:.5,woven:.7}[m]??1)},uvR:{value:V4(0,0,1,1)},cm:{value:1}}});}
function geo(p,B,cube){const g=new THREE.BufferGeometry(),A=(T,o,n)=>new T(B,o,n),at=(k,a,n,nz)=>g.setAttribute(k,new THREE.BufferAttribute(a,n,nz));at('position',A(Int16Array,p.p,p.n*4),4);at('normal',A(Int16Array,p.N,p.n*4),4,true);at('uv',A(Uint16Array,p.u,p.n*2),2,true);at('color',A(Uint8Array,p.c,p.n*4),4,true);
 if(p.l)at('lm',A(Uint16Array,p.x,p.n*2),2,true);else{const n=cube?4:12,ib=new THREE.InterleavedBuffer(A(Uint8Array,p.x,p.n*n),n);if(cube)g.setAttribute('ao1',new THREE.InterleavedBufferAttribute(ib,1,0,true));else for(let i=0;i<3;i++)g.setAttribute('l'+i,new THREE.InterleavedBufferAttribute(ib,4,i*4,true));}
 g.setIndex(new THREE.BufferAttribute(p.b?A(Uint32Array,p.I,p.i):A(Uint16Array,p.I,p.i),1));g.boundingSphere=new THREE.Sphere(V3(),1e9);return g;}
// ---- light bookkeeping
const cA=V3(),t3=V3();
export function mixCube(pr,K,out){for(let f=0;f<6;f++){const v=out[f].set(0,0,0);for(let g=0;g<3;g++){const c=pr[g][f],k=K[g];v.x+=c[0]*k.x;v.y+=c[1]*k.y;v.z+=c[2]*k.z;}}return out;}
const tmpA=Array.from({length:6},()=>V3()),tmpB=Array.from({length:6},()=>V3());
export function pathCube(s,out){s=((s%LEN)+LEN)%LEN;const i=Math.floor(s),f=s-i,get=(k,o)=>{k=(k+64)%64;for(const z of[ZN[zoneAt(k)],...ZN]){const p=Z[z].probe['s_'+k];if(p)return mixCube(p,Z[z].K.value,o);}return o;};get(i,tmpA);get(i+1,tmpB);for(let k=0;k<6;k++)out[k].copy(tmpA[k]).lerp(tmpB[k],f);return out;}
export function setLamps(){for(const z of ZN){const q=Z[z],K=q.K.value;q.lamps.forEach((l,i)=>{if(i>=NL)return;const k=K['ABC'.indexOf(l.g)],e=l.t==='DISK'?l.e*.16:l.e*.0796*(l.t==='SPOT'?1.:1.);q.LC.value[i].set(l.c[0]*k.x*e,l.c[1]*k.y*e,l.c[2]*k.z*e);});}}
export let RIDE=null;export const boat=new THREE.Group(),boatAC={value:Array.from({length:6},()=>V3())},boatEnv={value:blankC},boatEK={value:0};export const world=new THREE.Group();scene.add(world,boat);
export async function loadWorld(step=()=>{}){
 const hi=!PHONE||opt.hq>1,px=hi?'l_':'m_',jobs=[],J=(p,f)=>jobs.push((window.__part?p.catch(()=>null):p).then(x=>{if(x)f(x);step();}));
 for(const n of['paint','boards','veneer','plaster','woven']){J(tex(n+'.webp'),t=>TX[n]=t);J(tex(n+'_n.webp'),t=>TX[n+'_n']=t);}J(tex(hi?'print.webp':'print_m.webp',false),t=>TX.print=t);J(tex('grunge.webp'),t=>U.grunge.value=t);
 for(const z of ZN)for(const k of['A','B','C','ao'])J(tex(px+z+'_'+k+'.webp',false,false),t=>{t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;Z[z]['l'+(k==='ao'?'O':k)].value=t;});
 J(fetch('a/ride.json').then(r=>r.json()),j=>RIDE=j);const W={};for(const z of[...ZN,'boat'])J(fetch('a/w_'+z+'.json').then(r=>r.json()),j=>W[z]=j);await Promise.all(jobs);
 for(const z of[...ZN,'boat']){const F=W[z];if(!F){Z[z].shafts=[];Z[z].part=1;world.add(Z[z].g);continue;}const B=b64(F.d);F.d=null;const isB=z==='boat',G=isB?boat:Z[z].g;if(!isB){world.add(G);const q=Z[z];q.MX.value=F.max.slice(0,3);q.probe=F.probe;
   const imp=l=>l.e*(l.t==='SPOT'?1:l.t==='DISK'?20:3)*(l.g==='C'?1e3:1);q.lamps=F.lights.sort((a,b)=>imp(b)-imp(a)).slice(0,NL);q.lamps.forEach((l,i)=>{q.LP.value[i].set(...l.p,1);if(l.to){t3.set(l.to[0]-l.p[0],l.to[1]-l.p[1],l.to[2]-l.p[2]).normalize();q.LD.value[i].set(t3.x,t3.y,t3.z,l.t==='SPOT'?Math.cos(l.ang/2):-.2);}else q.LD.value[i].set(0,-1,0,-2);});q.shafts=F.lights.filter(l=>l.shaft);}
  for(const p of F.parts){const m=isB?statMat(p.m,'st','C',{AC:boatAC,env:boatEnv,envK:boatEK,wear:p.m==='leather'?.5:undefined}):statMat(p.m,z,p.l?'L':'V');m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm*(isB&&p.m==='veneer'?4:p.m==='boards'?2:1);const o=new THREE.Mesh(geo(p,B,isB),m);o.scale.setScalar(F.s);o.position.set(F.o[0],F.o[1]-(isB?30:0),F.o[2]);o.frustumCulled=false;o.userData.m=p.m;G.add(o);}}
 setLamps();}
// ---- mirrors of the surroundings, one per scene
const cubes={};export function captureEnv(z){const q=Z[z],i=ZN.indexOf(z),s=[2.6,12.5,25,36.5,45.9,56][i];const rt=cubes[z]??=new THREE.WebGLCubeRenderTarget(PHONE?64:128,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});const c=new THREE.CubeCamera(.05,20,rt);const[x,,zz]=off(s,0);c.position.set(x,1.5,zz);for(const j of ZN)Z[j].envK.value=0;boatEK.value=0;const e=q.env.value;q.env.value=blankC;const hid=[];scene.traverse(o=>{if(o.userData.noenv&&o.visible){o.visible=false;hid.push(o);}});const vis=ZN.map(k=>Z[k].g.visible);ZN.forEach(k=>Z[k].g.visible=k===z);scene.add(c);c.update(R,scene);scene.remove(c);ZN.forEach((k,j)=>Z[k].g.visible=vis[j]);for(const o of hid)o.visible=true;q.env.value=rt.texture;for(const j of ZN)Z[j].envK.value=1;}
// ---- water
export const wake={value:V4()},rings={value:Array.from({length:6},()=>V4(0,0,0,0))};
const mirRT=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:PHONE?0:2}),mm={value:new THREE.Matrix4()},WAC={value:Array.from({length:6},()=>V3())};export let water;
export function buildWater(){const P=[],I=[],n=PHONE?260:420;for(let i=0;i<=n;i++){const s=i/n*LEN;for(const o of[-1.12,1.12])P.push(...off(s,o,0));if(i<n)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);
 water=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,vertexShader:`precision highp float;uniform mat4 viewMatrix,projectionMatrix,mm;in vec3 position;out vec3 p;out vec4 q;void main(){p=position;q=mm*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:COMMON+`uniform sampler2D mir;uniform vec4 wk,rg[6];uniform vec3 WC[6];in vec3 p;in vec4 q;out vec4 o;
  vec2 rip(vec2 x,float t){vec2 g=vec2(0.);float a=.9,f=5.;for(int i=0;i<${PHONE?4:6};i++){float an=float(i)*2.4+.5;vec2 d=vec2(cos(an),sin(an));float ph=dot(d,x)*f+t*(1.1+f*.11)+sin(dot(x,d.yx)*f*.43+t*.5)*1.4;g+=d*cos(ph)*a;f*=1.63;a*=.72;}return g;}
  void main(){vec3 v=normalize(cameraPosition-p);float ds=length(cameraPosition-p);vec2 g=rip(p.xz,time)*.017*(1.+.3*sin(time*.3+p.x));
  vec2 d=p.xz-wk.xy;float l=length(d);vec2 h=vec2(cos(wk.z),-sin(wk.z));float al=dot(d,h),ac=abs(dot(d,vec2(-h.y,h.x)));g+=d/(l+.01)*sin(l*16.-time*7.)*.055*wk.w*smoothstep(3.2,.5,l);g+=vec2(-h.y,h.x)*sign(dot(d,vec2(-h.y,h.x)))*sin((al+ac*1.6)*9.-time*2.)*.07*wk.w*smoothstep(-6.,-1.,al)*smoothstep(1.,-.6,al);
  for(int i=0;i<6;i++){if(rg[i].w<=0.)continue;vec2 e=p.xz-rg[i].xy;float m=length(e);g+=e/(m+.01)*sin(m*30.-rg[i].z*9.)*.09*rg[i].w*exp(-m*2.2)*smoothstep(rg[i].z*1.1,rg[i].z*1.1-.3,m);}
  g*=1./(1.+ds*.06);vec3 n=normalize(vec3(-g.x,1.,-g.y));vec2 s=q.xy/q.w;vec2 of=vec2(dot(g,vec2(v.z,-v.x)),dot(g,vec2(v.x,v.z)))*vec2(.55,.95)/(1.+ds*.05);vec3 r=texture(mir,clamp(s+of,.002,.998)).rgb;float c=max(dot(n,v),0.);float F=.09+.91*pow(clamp(1.-c,0.,1.),3.2);
  vec4 G=texture(grunge,p.xz*.4+g*.6+vec2(time*.002,0.));float film=smoothstep(.55,.85,G.r)*.35;vec3 E=WC[2];vec3 deep=E*mix(vec3(.004,.022,.020),vec3(.020,.032,.022),film+.2*G.g);
  float ed=0.;vec3 col=deep+r*F*mix(vec3(.80,.97,.93),vec3(.8,.85,.7),film);o=vec4(air(col,p),1.);}`,uniforms:{...U,env:{value:blankC},mir:{value:mirRT.texture},mm,wk:wake,rg:rings,WC:WAC}}));water.frustumCulled=false;water.userData.noenv=1;scene.add(water);}
const mc=new THREE.PerspectiveCamera(),BIAS=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),d3=V3(),pl=new THREE.Plane(),cp=V4(),qv=V4();export const hooks={mirror:null,main:null};
function drawMirror(){cam.getWorldDirection(d3);mc.position.set(cam.position.x,-cam.position.y,cam.position.z);d3.y*=-1;mc.up.set(0,1,0).applyQuaternion(cam.quaternion);mc.up.y*=-1;mc.up.negate();mc.up.set(0,1,0).applyQuaternion(cam.quaternion);mc.up.y=-mc.up.y;
 mc.lookAt(t3.copy(mc.position).add(d3));mc.projectionMatrix.copy(cam.projectionMatrix);mc.updateMatrixWorld();mc.matrixWorldInverse.copy(mc.matrixWorld).invert();mm.value.copy(BIAS).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
 pl.setComponents(0,1,0,.02);pl.applyMatrix4(mc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=mc.projectionMatrix.elements;qv.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(qv));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
 hooks.mirror?.(true);const hid=[];for(const o of[water,boat,...extras])if(o&&o.visible){o.visible=false;hid.push(o);}R.setRenderTarget(mirRT);R.clear();R.render(scene,mc);R.setRenderTarget(null);for(const o of hid)o.visible=true;hooks.mirror?.(false);}
export const extras=[];// things left out of the reflection
// ---- light shafts and dust
export const shafts=[];export function buildAir(){for(const z of ZN)for(const l of Z[z].shafts){const L=3.4,r=Math.tan(l.ang/2*.62)*L,g=new THREE.CylinderGeometry(.09,r,L,36,1,true);g.translate(0,-L/2,0);const m=new THREE.Mesh(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,vertexShader:`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;out vec3 p,n;out float h;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;n=normalize(mat3(modelMatrix)*vec3(normal.x,0.,normal.z));h=-position.y/${L.toFixed(2)};gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:`precision highp float;uniform vec3 col,cameraPosition;uniform float time;uniform sampler2D grunge;in vec3 p,n;in float h;out vec4 o;void main(){vec3 v=normalize(cameraPosition-p);float e=pow(abs(dot(normalize(n),v)),2.4);float g=texture(grunge,p.xy*.16+vec2(time*.012,-time*.006)).r*.6+texture(grunge,p.zy*.23-vec2(time*.01,0.)).b*.7;o=vec4(col*e*(1.-h)*(1.-h)*smoothstep(0.,.05,h)*(.35+g),1.);}`,uniforms:{col:{value:V3()},time:U.time,grunge:U.grunge}}));
  m.position.set(...l.p);m.quaternion.setFromUnitVectors(V3(0,-1,0),t3.set(l.to[0]-l.p[0],l.to[1]-l.p[1],l.to[2]-l.p[2]).normalize());m.userData={noenv:1,l,z};m.renderOrder=5;Z[z].g.add(m);shafts.push(m);extras.push(m);}
 const n=PHONE?110:240,P=new Float32Array(n*3);for(let i=0;i<P.length;i++)P[i]=Math.random();const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));dust=new THREE.Points(g,new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,vertexShader:`precision highp float;uniform mat4 viewMatrix,projectionMatrix;uniform vec3 cameraPosition;uniform float time,px;in vec3 position;out float a;void main(){vec3 b=vec3(5.,3.2,5.),d=position*b+vec3(sin(time*.13+position.y*40.)*.3+time*.02,sin(time*.1+position.x*50.)*.2-time*.012,cos(time*.11+position.z*30.)*.3);vec3 w=mod(d-cameraPosition,b)-b*.5+cameraPosition;vec4 e=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*e;float z=-e.z;gl_PointSize=clamp(px*.0042/z,1.,7.);a=smoothstep(.25,.7,z)*smoothstep(2.6,1.4,z)*(.4+.6*sin(time*.7+position.x*80.))*step(.05,w.y);}`,fragmentShader:`precision highp float;uniform vec3 col;in float a;out vec4 o;void main(){float d=length(gl_PointCoord-.5);o=vec4(col*a*smoothstep(.5,.1,d),1.);}`,uniforms:{time:U.time,px:{value:1000},col:{value:V3()}}}));dust.frustumCulled=false;dust.userData.noenv=1;dust.renderOrder=6;scene.add(dust);extras.push(dust);}
export let dust;
// ---- film
const VQ='precision highp float;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',rt=(s,d)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:d});
export const main=rt(PHONE?2:4,true);const BL=[0,1,2,3].map(()=>[rt(0,false),rt(0,false)]),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene();quad.frustumCulled=false;qs.add(quad);
const sm=(f,u)=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VQ,fragmentShader:'precision highp float;in vec2 u;out vec4 o;'+f,uniforms:u,depthTest:false,depthWrite:false});
const blur=sm('uniform sampler2D t;uniform vec2 d;uniform float cut;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/12.);vec3 k=min(texture(t,u+d*float(i)).rgb,vec3(20.));k*=smoothstep(cut,cut*2.5+.001,max(k.r,max(k.g,k.b)));c+=k*g;w+=g;}o=vec4(c/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2()},cut:{value:0}});
export const FX={fade:1,ca:0,grain:1,vig:1,sat:1.08,expo:1,flash:0,dof:0,lid:0,cold:0};
const outM=sm(`uniform sampler2D t,b0,b1,b2,b3;uniform vec2 px;uniform float time,fade,ca,grain,vig,sat,expo,flash,dof,lid,cold;
float lum1(vec3 c){return dot(c,vec3(.3,.59,.11));}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 film(vec3 c){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(b*c,0.,1.);}
void main(){vec2 c=u-.5;float r=dot(c,c);vec2 q=u;vec2 k=c*(.0016+ca*.02)*r*4.;vec3 m=vec3(texture(t,q+k).r,texture(t,q).g,texture(t,q-k).b);
 vec3 nb=(texture(t,q+vec2(px.x,0.)).rgb+texture(t,q-vec2(px.x,0.)).rgb+texture(t,q+vec2(0.,px.y)).rgb+texture(t,q-vec2(0.,px.y)).rgb)*.25;{vec3 a=m/(1.+m),b=nb/(1.+nb);float sh=clamp(lum1(a-b),-.10,.10)*.42;a=clamp(a+sh,a*.8,vec3(.985));m=a/(1.-a);}
 if(dof>0.){float s=dof*smoothstep(.04,.30,r);vec3 a=m;for(int i=0;i<12;i++){float w=float(i)*2.4;a+=texture(t,q+vec2(cos(w),sin(w))*sqrt(float(i)+.5)*px*s*6.).rgb;}m=mix(m,a/13.,min(s*3.,1.));}
 vec3 bl=texture(b0,q).rgb*.34+texture(b1,q).rgb*.28+texture(b2,q).rgb*.22+texture(b3,q).rgb*.16;m+=bl*.62;
 m*=expo;m=film(m);float l=dot(m,vec3(.3,.59,.11));m=mix(vec3(l),m,sat);m=mix(m,vec3(l)*vec3(.62,.86,1.22),cold*.55);m*=1.-vig*smoothstep(.10,.62,r)*.58;m=mix(m,m*vec3(.92,1.,1.06)+vec3(.0,.0014,.0026),1.-smoothstep(0.,.3,l));m=mix(m*12.92,1.055*pow(max(m,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,m));
 float n=h(gl_FragCoord.xy*.731+fract(time*7.)*vec2(371.,917.))+h(gl_FragCoord.xy*.37+fract(time*5.)*vec2(171.,417.))-1.;m+=n*.030*grain*(1.-l*.7);m+=flash;
 float e=abs(c.y)*2.+(1.-pow(abs(c.x)*2.,2.))*-.18+.18;m*=1.-smoothstep(1.-lid*1.25-.10,1.-lid*1.25+.02,e)*step(.001,lid);o=vec4(m*(1.-fade),1.);}`,{t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},b3:{value:null},px:{value:new THREE.Vector2()},time:U.time,...Object.fromEntries(['fade','ca','grain','vig','sat','expo','flash','dof','lid','cold'].map(k=>[k,{value:0}]))});
export let W=1,H=1;export const Q={v:store.get('q',PHONE?.9:1),slow:0};
export function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,PHONE?2:1.5),s=d*Q.v*Math.min(1,(PHONE?1250:1920)/(Math.max(W,H)*d));R.setPixelRatio(1);R.setSize(Math.round(W*d),Math.round(H*d),false);main.setSize(Math.max(2,W*s|0),Math.max(2,H*s|0));const k=PHONE?.42:.6;mirRT.setSize(Math.max(2,main.width*k|0),Math.max(2,main.height*k|0));let a=main.width>>1,b=main.height>>1;for(const p of BL){a=Math.max(2,a>>1);b=Math.max(2,b>>1);p[0].setSize(a,b);p[1].setSize(a,b);}cam.aspect=W/H;cam.fov=W>H?clamp(66,50,80):76;cam.updateProjectionMatrix();if(dust)dust.material.uniforms.px.value=main.height;}
addEventListener('resize',size);size();
const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,oc);};
export function draw(t,waterCube){U.time.value=t%3600;R.info.reset();cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();if(waterCube)for(let i=0;i<6;i++)WAC.value[i].copy(waterCube[i]);
 for(const m of shafts){const k=Z[m.userData.z].K.value[0],l=m.userData.l;m.material.uniforms.col.value.set(l.c[0]*k.x,l.c[1]*k.y,l.c[2]*k.z).multiplyScalar(.045);}
 if(dust){const c=dust.material.uniforms.col.value;c.copy(boatAC.value[2]).multiplyScalar(.045);}
 drawMirror();hooks.main?.();R.setRenderTarget(main);R.clear();R.render(scene,cam);const u=blur.uniforms;let src=main.texture;
 for(let i=0;i<4;i++){const[p,q]=BL[i];u.t.value=src;u.d.value.set(1/p.width,0);u.cut.value=i?0:.6;pass(blur,p);u.t.value=p.texture;u.d.value.set(0,1/p.height);u.cut.value=0;pass(blur,q);src=q.texture;}
 const o=outM.uniforms;o.t.value=main.texture;for(let i=0;i<4;i++)o['b'+i].value=BL[i][1].texture;o.px.value.set(1/main.width,1/main.height);for(const k of['fade','ca','grain','vig','sat','dof','lid','cold'])o[k].value=FX[k];o.flash.value=opt.flash?FX.flash:FX.flash*.2;o.expo.value=FX.expo*[.75,1,1.35][opt.bright];pass(outM,null);}
export function pace(dt){if(document.hidden||window.__manual)return;Q.slow=lerp(Q.slow||dt,dt,.02);if(Q.slow>.030&&Q.v>.5){Q.v-=.1;Q.slow=.02;size();store.set('q',Q.v);}}
let ringI=0;export function ring(x,z){rings.value[ringI].set(x,z,0,1);ringI=(ringI+1)%6;}export function stepRings(dt){for(const r of rings.value)if(r.w>0){r.z+=dt;r.w=Math.max(0,1-r.z/3.2);}}
