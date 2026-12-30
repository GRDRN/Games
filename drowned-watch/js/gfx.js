// Drowned Watch: the picture. Baked light per lamp, a turning lens that throws beams, wet and worn surfaces, a real flashlight, mirrors, film finish.
import * as THREE from 'three';
import {$,clamp,lerp,PHONE,opt,store} from './util.js';
export {THREE};
const cv=$('c');export const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=true;R.setClearColor(0,1);
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,900);
export const LAMPS=['H','T','B','M','C'],LPOS={H:[0,4.45,0],T:[-.80,2.0,.30],B:[-.772,.475,-1.393],M:[-3.2,2.0,0],C:[-1.812,-.72,1.222]},LMP=[[-1.84,-0.72,1.241],[0.537,-2.62,-2.154],[0.832,-5.02,2.058],[-1.883,-7.42,-1.176],[2.215,-9.82,-0.155]];
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),V4=()=>new THREE.Vector4();
const depthT=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);depthT.compareFunction=THREE.LessEqualCompare;depthT.minFilter=depthT.magFilter=THREE.LinearFilter;
const SH=PHONE?1024:2048;export const shRT=new THREE.WebGLRenderTarget(SH,SH,{depthTexture:depthT,type:THREE.UnsignedByteType});
R.initRenderTarget(shRT);
// everything the light can do. K: colour and strength of each lamp. RF: how much of it gets into hall, bath, bedroom (doors)
export const U={K:{value:LAMPS.map(()=>V3(0,0,0))},LP:{value:LAMPS.map(k=>V3(...LPOS[k]))},RF:{value:LAMPS.map(()=>V3(1,1,1))},MX:{value:[1,1,1,1,1]},
 lH:{value:null},lT:{value:null},lB:{value:null},lM:{value:null},lC:{value:null},lA:{value:null},grunge:{value:null},heldF:{value:V4()},rot:{value:0},wet:{value:0},time:{value:0},phi:{value:0},lensK:{value:1},wl:{value:LMP.slice(1).map(p=>new THREE.Vector4(...p,0))},
 tP:{value:V3(0,0,0)},tD:{value:V3(0,0,-1)},tI:{value:0},tC:{value:V3(1,.90,.74)},tM:{value:new THREE.Matrix4()},tS:{value:depthT},bP:{value:V3(0,0,0)},bC:{value:V3(0,0,0)},
 gA:{value:V4()},gB:{value:V4()},pA:{value:V4()},envH:{value:null},envT:{value:null},envB:{value:null},envK:{value:0},amb:{value:.004},redK:{value:0}};
const COMMON=`precision highp float;precision highp sampler2DShadow;
uniform vec3 K[5],LP[5],RF[5];uniform float MX[5];uniform sampler2D grunge;uniform float rot,wet,time,envK,amb;
uniform vec3 tP,tD,tC,bP,bC;uniform float tI;uniform mat4 tM;uniform sampler2DShadow tS;uniform vec4 gA,gB,pA,wl[4];uniform float phi,lensK;
float sq(float x){return x*x;}
// watch room, lantern room above it, stair well below
vec3 room(vec3 p){float l=smoothstep(2.74,2.84,p.y),w=1.-smoothstep(-.12,-.03,p.y);return vec3(1.-l-w,l,w);}
// what the lens does to the lamp's light: eight flat beams that turn, a rim of colour, faint bars from the prisms
vec3 lensP(vec3 p){float l=smoothstep(2.8,2.95,p.y)*lensK;if(l<=0.)return vec3(1.);float r=max(length(p.xz),.05),a=(atan(p.z,p.x)-phi)*1.27324;float da=(fract(a+.5)-.5)*.785398,s=abs(r*sin(da)),h=abs(p.y-4.45);
 float yl=(p.y-4.45)/r*.5;float bw=smoothstep(.215,.165,s)*smoothstep(.98,.84,h);float bar=pow(.5+.5*sin(yl*58.),5.)*smoothstep(.0,.3,abs(yl))*(.4+.6*smoothstep(.36,.1,abs(da)));vec3 rb=exp(-pow((vec3(s)-vec3(.212,.226,.240))/.011,vec3(2.)))*smoothstep(1.,.85,h);
 return mix(vec3(1.),vec3(.42+.75*bar)+vec3(2.6)*bw+rb*1.5,l);}
// the small lamps down the stair, each lighting its own turn
void wellL(vec3 p,vec3 n,float ao,inout vec3 df){if(p.y>-.1)return;for(int i=0;i<4;i++){float k=wl[i].w;if(k<=0.)continue;vec3 L=wl[i].xyz-p;float dy=abs(L.y),d2=dot(L,L);L*=inversesqrt(d2);df+=vec3(1.,.60,.27)*k*ao*(max(dot(n,L),0.)*.95/(d2+.04)+.035)*smoothstep(2.9,1.2,dy);}}
// how much of a figure (a capsule) stands between a point and a lamp
float cap(vec3 p,vec3 l,vec4 A,vec4 B){if(A.w<=0.)return 1.;vec3 d1=l-p,d2=B.xyz-A.xyz,r=p-A.xyz;float a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r),c=dot(d1,r),b=dot(d1,d2),dn=a*e-b*b;float s=dn>1e-5?clamp((b*f-c*e)/dn,0.,1.):0.;float t=clamp((b*s+f)/e,0.,1.);s=clamp((b*t-c)/a,0.,1.);float d=length(p+d1*s-(A.xyz+d2*t));float w=.03+.35*s*0.+.10*(1.-s)*0.+.16*s;return mix(1.,smoothstep(A.w-w,A.w+w,d),smoothstep(.02,.1,s)*(1.-smoothstep(.8,.97,s)));}
float D_(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
float V_(float nl,float nv,float r){float k=(r+1.);k=k*k*.125;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
float specB(vec3 n,vec3 v,vec3 l,float r,out float hv){vec3 h=normalize(v+l);hv=max(dot(h,v),0.);return D_(max(dot(n,h),0.),r)*V_(max(dot(n,l),.001),max(dot(n,v),.02),r);}
vec3 fres(vec3 f,float c){return f+(1.-f)*pow(1.-c,5.);}
float torchSh(vec3 p,vec3 n){vec4 q=tM*vec4(p+n*.012,1.);if(q.w<=0.)return 0.;vec3 s=q.xyz/q.w;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 0.;float r=0.;float px=1.6/float(${SH});s.z-=.00035;
 ${PHONE?'for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))*2.-1.;r+=texture(tS,vec3(s.xy+o*px*.6,s.z));}return r*.25;':'for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)r+=texture(tS,vec3(s.xy+vec2(i,j)*px*.8,s.z));return r/9.;'}}
float cookie(float c){float a=acos(clamp(c,-1.,1.))/.50;if(a>1.)return 0.;float k=.12*(1.-smoothstep(.80,1.,a))+.34*(1.-smoothstep(.30,.86,a))+.62*exp(-a*a*15.)+.05*exp(-pow((a-.56)/.05,2.));return k;}
void torch(vec3 p,vec3 ng,vec3 n,vec3 v,float r,vec3 f0,float ao,inout vec3 df,inout vec3 sp){
 if(tI>0.){vec3 L=tP-p;float d=length(L);L/=d;float g=dot(n,L);float c=cookie(dot(-L,tD));if(c>0.&&dot(ng,L)>0.){float s=torchSh(p,ng);vec3 e=tC*(tI*c*s/(.9+d*d));df+=e*max(g,0.);float hv;float b=specB(n,v,L,max(r,.09),hv);sp+=min(e*b*max(g,0.)*fres(f0,hv)*3.14,vec3(12.));}}
 {vec3 L=bP-p;float d2=dot(L,L);L*=inversesqrt(d2+1e-4);df+=bC*(.35+.65*max(dot(n,L)*.6+.4,0.))/(1.1+d2)*ao;}}
uniform samplerCube env;uniform vec3 b0,b1,bc;
vec3 refl(vec3 p,vec3 n,vec3 v,float r,vec3 f0,float ao){vec3 d=reflect(-v,n);vec3 i=1./(abs(d)+1e-4)*sign(d);vec3 m=max((b0-p)*i,(b1-p)*i);float t=max(min(min(m.x,m.y),m.z),0.);vec3 q=p+d*t-bc;q.x=-q.x;
 float nv=max(dot(n,v),0.);vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 z=r*c0+c1;float a4=min(z.x*z.x,exp2(-9.28*nv))*z.x+z.y;vec2 ab=vec2(-1.04,1.04)*a4+z.zw;
 return textureLod(env,q,r*6.5).rgb*(f0*ab.x+ab.y)*envK*mix(ao*ao,1.,f0.g);}
`;
export const COMMONX=COMMON;
const VS=`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
in vec3 position,normal;in vec2 uv;in vec4 color;uniform vec4 uvR;uniform float cm;
#ifdef LMAP
in vec2 lm;out vec2 vLM;
#else
in vec4 l0,l1,l2,l3,l4;out vec4 vA;out vec3 vB,vC1,vD,vE;
#endif
out vec3 vP,vN,vC;out vec2 vUv;out float vR;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;vUv=uvR.xy+uv*uvR.zw;vC=color.rgb*color.rgb*cm;vR=color.a;
#ifdef LMAP
vLM=lm;
#else
vA=l0;vB=l1.rgb;vC1=l2.rgb;vD=l3.rgb;vE=l4.rgb;
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
const NMAP=`vec3 bump(vec3 n,vec3 p,vec2 u,vec2 m){vec3 q0=dFdx(p),q1=dFdy(p);vec2 s0=dFdx(u),s1=dFdy(u);vec3 q1p=cross(q1,n),q0p=cross(n,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float d=max(dot(T,T),dot(B,B));float s=d<1e-12?0.:inversesqrt(d);return normalize(T*(m.x*s)+B*(m.y*s)+n*sqrt(max(.04,1.-dot(m,m))));}
`;
export const NMAPX=NMAP;
const FS=COMMON+NMAP+`uniform sampler2D lH,lT,lB,lM,lC,lA;uniform sampler2D map,nrm;uniform float metal,bumpK,wear,gain;
#ifdef LMAP
in vec2 vLM;
#else
in vec4 vA;in vec3 vB,vC1,vD,vE;
#endif
in vec3 vP,vN,vC;in vec2 vUv;in float vR;out vec4 o;
void main(){vec3 ng=normalize(vN);vec3 v=normalize(cameraPosition-vP);if(dot(ng,v)<-.02)ng=-ng;vec3 n=ng;float r=vR;vec3 alb=vC;
#ifdef MAP
 vec4 t=texture(map,vUv);alb*=t.rgb*t.rgb*(t.rgb*.305+.695)*gain;if(gain>1.01)alb=mix(vec3(dot(alb,vec3(.34,.56,.10))),alb,.70);
 #ifdef NRM
 vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.)*bumpK);r=clamp(r+(m.z-textureLod(nrm,vUv,20.).z)*1.1,.06,1.);
 #endif
#endif
 vec3 E[5];float ao;
#ifdef LMAP
 E[0]=texture(lH,vLM).rgb;E[1]=texture(lT,vLM).rgb;E[2]=texture(lB,vLM).rgb;E[3]=texture(lM,vLM).rgb;E[4]=texture(lC,vLM).rgb;ao=sq(texture(lA,vLM).r);
#else
 E[0]=vA.rgb;E[1]=vB;E[2]=vC1;E[3]=vD;E[4]=vE;ao=sq(vA.a);
#endif
 // wear: broad patches, dirt in corners, damp running down the walls. Round walls are unrolled so the marks follow the curve
 vec3 an=abs(ng);bool hz=an.y>.6;float rr=length(vP.xz);bool rd=rr>1.25;vec2 wu=hz?vP.xz:rd?vec2(atan(vP.z,vP.x)*2.54648,vP.y):(an.x>.6?vP.zy:vP.xy),w2=hz?vP.xz:rd?vec2(atan(-vP.z,-vP.x)*2.54648,vP.y):wu;vec2 gx=dFdx(wu),gy=dFdy(wu),hx=dFdx(w2),hy=dFdy(w2);if(dot(hx,hx)+dot(hy,hy)<dot(gx,gx)+dot(gy,gy)){gx=hx;gy=hy;}
#define GR(s,o) textureGrad(grunge,wu*(s)+(o),gx*(s),gy*(s))
 vec4 g=GR(.3125,.13),g2=GR(1.25,0.);float fy=vP.y-(vP.y>2.8?2.9:vP.y>-.1?0.:-2.5);
 if(wear>0.){alb*=mix(1.,.62+.62*g.r,.75*wear);r=clamp(r+(g.r-.5)*.22*wear+(g2.b-.4)*.12*wear,.05,1.);float dirt=(1.-smoothstep(.1,.75,ao))*(.35+.65*g2.r);alb*=mix(vec3(1.),vec3(.40,.34,.27),dirt*.7*wear);
  float dr=hz?0.:GR(vec2(.6875,.3125),vec2(0.,-.12)).g*smoothstep(.1,.5,GR(.125,0.).r);alb*=mix(vec3(1.),vec3(.52,.43,.33),clamp(dr*(.55+rot*1.1),0.,.9)*wear);
  float mo=g.a*.62+GR(.875,.4).a*.38+(1.-ao)*.34+(hz?0.:.12*smoothstep(.5,.0,fy));float k=1.05-rot*.70;float mk=smoothstep(k,k+.30,mo)*wear*step(.01,rot);alb=mix(alb,vec3(.036,.037,.026)*(.5+g2.b),mk*.88);r=mix(r,.92,mk*.7);
  float we_=wet+(vP.y<-.1?.42:0.);float we=smoothstep(.62-we_*.5,.70-we_*.42,g.r*.6+g2.r*.25+(hz?.05:dr*.4))*we_*wear;alb*=1.-.42*we;r=mix(r,.09,we);n=normalize(mix(n,ng,we*.72));}
 vec3 f0=mix(vec3(.04),alb,metal),da=alb*(1.-metal);
 vec3 df=vec3(0.),sp=vec3(0.),rw=room(vP);
 for(int i=0;i<5;i++){vec3 k=K[i];float s=dot(rw,RF[i]);if(k.r+k.g+k.b<=0.||s<=0.)continue;if(i==0)k*=lensP(vP);vec3 e=E[i]*E[i]*MX[i];vec3 L=LP[i]-vP;float d2=dot(L,L);L*=inversesqrt(d2);float gl=max(dot(ng,L),0.),nl=max(dot(n,L),0.);
  float ex=.95*gl/d2;float vis=i==3?.5:clamp(e.g/(ex+.002)*1.25-.2,0.,1.);vis*=smoothstep(.0,.08,gl);if(i!=3&&gl>0.){float c=cap(vP,LP[i],gA,gB)*(pA.w>0.?mix(1.,cap(vP,LP[i],pA,vec4(pA.x,pA.y+1.15,pA.z,0.)),.8):1.);e*=mix(1.,c,vis*.93);}
  df+=e*k*s*mix(1.,clamp((nl+.12)/(gl+.12),.25,2.1),vis);float hv;float b=specB(n,v,L,max(r,.10),hv);sp+=min(e*b*nl/max(gl,.12)*vis*3.14*k*s*fres(f0,hv),vec3(9.));}
 // damp shadow at her feet
 if(gA.w>0.){float d=length(vP.xz-gA.xz);df*=1.-.55*exp(-d*d*14.)*smoothstep(.5,.0,abs(vP.y-gA.y+.35));}
 wellL(vP,n,ao,df);torch(vP,ng,n,v,r,f0,ao,df,sp);df+=amb*ao*vec3(.55,.75,1.);
 vec3 c=da*df+sp+refl(vP,n,v,r,f0,ao);
#ifdef EMIT
 c=emitC*(.55+.45*pow(max(dot(ng,v),0.),.7))+sp;
#endif
 o=vec4(c,1.);}`.replace('uniform sampler2D map,nrm;','uniform sampler2D map,nrm;uniform vec3 emitC;uniform vec3 cameraPosition;');
// things that move are lit from the lamps' positions instead of from the light pictures
const VSD=`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in vec2 uv;in vec4 color;uniform vec4 uvR;uniform float cm;out vec3 vP,vN,vC,vO;out vec2 vUv;out float vR;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vO=position;vN=normalize(mat3(modelMatrix)*normal);vUv=uvR.xy+uv*uvR.zw;vC=color.rgb*color.rgb*cm;vR=color.a;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const DYN=`uniform vec3 AMB[5];
void lampsD(vec3 p,vec3 n,vec3 v,float r,vec3 f0,float ao,inout vec3 df,inout vec3 sp){vec3 rw=room(p);for(int i=0;i<5;i++){vec3 k=K[i];float s=dot(rw,RF[i]);if(k.r+k.g+k.b<=0.||s<=0.)continue;vec3 L=LP[i]-p;float d2=dot(L,L);L*=inversesqrt(d2);float vis=dot(rw,i==0?vec3(.03,1.,0.):i==1?vec3(1.,.06,.12):i==2?vec3(1.,.02,.02):i==3?vec3(.10,.45,.01):vec3(.05,0.,1.));if(i==0)k*=lensP(p);
 float nl=max(dot(n,L),0.),wr=max(dot(n,L)*.75+.25,0.);vec3 e=k*s*(.95/(d2+.05))*vis;df+=e*mix(nl,wr,.35)+k*s*dot(rw,AMB[i])*ao*(.75+.25*n.y);float hv;float b=specB(n,v,L,max(r,.10),hv);sp+=min(e*b*nl*3.14*fres(f0,hv),vec3(9.));}wellL(p,n,ao,df);}
`;
const FSD=COMMON+NMAP+DYN+`uniform sampler2D map,nrm;uniform float metal,bumpK,wear,glow,gain;uniform vec4 heldF;uniform vec3 emitC,cameraPosition;in vec3 vP,vN,vC,vO;in vec2 vUv;in float vR;out vec4 o;
void main(){vec3 ng=normalize(vN);vec3 v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng;float r=vR;vec3 alb=vC;
#ifdef MAP
 vec4 t=texture(map,vUv);alb*=t.rgb*t.rgb*(t.rgb*.305+.695)*gain;if(gain>1.01)alb=mix(vec3(dot(alb,vec3(.34,.56,.10))),alb,.70);
 #ifdef NRM
 vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.)*bumpK);r=clamp(r+(m.z-textureLod(nrm,vUv,20.).z)*1.1,.06,1.);
 #endif
#endif
 if(wear>0.){vec3 an=abs(ng);vec2 wu=an.y>.6?vO.xz:(an.x>.6?vO.zy:vO.xy);vec4 g=texture(grunge,wu*.4),g2=texture(grunge,wu*1.27);alb*=mix(1.,.62+.62*g.r,.75*wear);r=clamp(r+(g2.b-.4)*.15,.05,1.);float mk=smoothstep(1.05-rot*.75,1.2-rot*.75,g.a+.12)*step(.01,rot);alb=mix(alb,vec3(.018,.019,.013),mk*.9*wear);}
 vec3 f0=mix(vec3(.04),alb,metal),da=alb*(1.-metal),df=vec3(0.),sp=vec3(0.);lampsD(vP,n,v,r,f0,1.,df,sp);torch(vP,ng,n,v,r,f0,1.,df,sp);df+=amb*vec3(.55,.75,1.);
 if(heldF.w>0.){float q=heldF.w*exp(-dot(vP-heldF.xyz,vP-heldF.xyz)*45.);float g=max(dot(n,normalize(v+vec3(0.,.55,0.))),0.);df+=q*vec3(1.,.90,.76)*(.10+.62*g);sp+=q*f0*pow(g,24.)*2.2;}
 o=vec4(da*df+sp+refl(vP,n,v,r,f0,.8)+emitC,1.);}`;
export const AMB={value:[V3(.006,.10,0),V3(.045,.004,.004),V3(.045,.001,.001),V3(.02,.09,.001),V3(.001,0,.045)]};
// ---- loading
const TL=new THREE.TextureLoader();export const tex=(f,wrap=true,flip=true)=>new Promise((ok,no)=>TL.load('a/'+f,t=>{t.flipY=flip;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=PHONE?4:8;t.colorSpace=THREE.NoColorSpace;ok(t);},undefined,()=>no(new Error('missing '+f))));
export const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
export const TX={};const NAMES=['paint','pbrick','granite','tread','iron','boards','veneer','woven'];
export const ENV={watch:null,lantern:null,well:null};export const BOX={watch:[[-2.2,0,-2.2],[2.2,2.72,2.2],[-.75,1.35,.95]],lantern:[[-2.0,2.9,-2.0],[2.0,6.1,2.0],[1.2,4.0,-.75]],well:[[-2.25,-6.2,-2.25],[2.25,-.15,2.25],[.9,-1.4,1.3]]};export const roomAt=y=>y>2.8?'lantern':y>-.35?'watch':'well';
for(const k in ENV){ENV[k]=new THREE.WebGLCubeRenderTarget(PHONE?64:128,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});}
const EU={};for(const r in ENV)EU[r]={env:{value:ENV[r].texture},b0:{value:V3(...BOX[r][0])},b1:{value:V3(...BOX[r][1])},bc:{value:V3(...BOX[r][2])}};export const envU=r=>EU[r];
const blankC=(()=>{const d=new Uint8Array(4),t=new THREE.CubeTexture(Array.from({length:6},()=>new THREE.DataTexture(d,1,1)));t.needsUpdate=true;return t;})();
const cubeC={};export function captureEnv(r){const c=cubeC[r]??=(()=>{const c=new THREE.CubeCamera(.05,900,ENV[r]);c.position.set(...BOX[r][2]);scene.add(c);return c;})();const k=U.envK.value,lk=U.lensK.value;U.envK.value=0;U.lensK.value=0;EU[r].env.value=blankC;const hid=[];scene.traverse(o=>{if(o.userData.noenv&&o.visible){o.visible=false;hid.push(o);}});const ti=U.tI.value,bc=U.bC.value.clone();U.tI.value=0;U.bC.value.set(0,0,0);c.update(R,scene);EU[r].env.value=ENV[r].texture;U.tI.value=ti;U.bC.value.copy(bc);for(const o of hid)o.visible=true;U.envK.value=k;U.lensK.value=lk;}
export const EM=Object.fromEntries(['gH','gT','gB','gX','gL1','gL2','gL3','gL4'].map(k=>[k,{value:V3(0,0,0)}]));
const one=V3(0,0,0);
export function statMat(m,room,lm){const D={};if(lm)D.LMAP=1;if(TX[m])D.MAP=1;if(TX[m+'_n'])D.NRM=1;if(EM[m])D.EMIT=1;
 return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,defines:D,side:m==='woven'?THREE.DoubleSide:THREE.FrontSide,uniforms:{...U,...envU(room),AMB,map:{value:TX[m]||null},nrm:{value:TX[m+'_n']||null},metal:{value:m==='metal'?1:0},gain:{value:m==='veneer'?1.9:m==='boards'?1.25:1},bumpK:{value:({paint:.34,woven:1.2,pbrick:.55,granite:1.1,iron:.8,tread:1.1}[m]||1)},wear:{value:({metal:.35,print:.5,plain:.7,woven:.8,iron:.8}[m]??1)},emitC:EM[m]||{value:one},uvR:{value:V4()},cm:{value:1}}});}
export function dynMat(m,room='watch',o={}){const D={};const mp=o.map||TX[m];if(mp)D.MAP=1;if(o.nrm||TX[m+'_n'])D.NRM=1;
 return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSD,fragmentShader:FSD,defines:D,side:THREE.DoubleSide,uniforms:{...U,...envU(room),AMB,map:{value:mp||null},nrm:{value:o.nrm||TX[m+'_n']||null},metal:{value:o.metal??(m==='metal'?1:0)},bumpK:{value:1},gain:{value:m==='veneer'?1.7:1},wear:{value:o.wear??({metal:.3,print:.2,plain:.35}[m]??.8)},emitC:o.emit||{value:V3(0,0,0)},uvR:{value:V4()},cm:{value:1}}});}
function geo(p,B,isLoose){const g=new THREE.BufferGeometry(),A=(T,o,n)=>new T(B,o,n),at=(k,a,n,nz)=>g.setAttribute(k,new THREE.BufferAttribute(a,n,nz));
 at('position',A(Int16Array,p.p,p.n*4),4);at('normal',A(Int16Array,p.N,p.n*4),4,true);at('uv',A(Uint16Array,p.u,p.n*2),2,true);at('color',A(Uint8Array,p.c,p.n*4),4,true);
 if(!isLoose){if(p.l)at('lm',A(Uint16Array,p.x,p.n*2),2,true);else{const ib=new THREE.InterleavedBuffer(A(Uint8Array,p.x,p.n*20),20);for(let i=0;i<5;i++)g.setAttribute('l'+i,new THREE.InterleavedBufferAttribute(ib,4,i*4,true));}}
 g.setIndex(new THREE.BufferAttribute(p.b?A(Uint32Array,p.I,p.i):A(Uint16Array,p.I,p.i),1));g.boundingSphere=new THREE.Sphere(V3(0,0,0),1e9);return g;}
export const LOOSE={},STAT=[];export let ATLAS={};
export async function loadWorld(step=()=>{}){
 const lm=PHONE&&opt.hq<2?'m_':'l_';const jobs=[];const J=(p,f)=>jobs.push(p.then(x=>{f(x);step();}));
 for(const n of NAMES){J(tex(n+'.webp'),t=>TX[n]=t);J(tex(n+'_n.webp'),t=>TX[n+'_n']=t);}J(tex('print.webp',false),t=>TX.print=t);J(tex('grunge.webp'),t=>U.grunge.value=t);
 for(const k of['H','T','B','M','C','ao'])J(tex(lm+k+'.webp',false,false),t=>{t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;U[k==='ao'?'lA':'l'+k].value=t;});
 let F,L;J(fetch('a/tower.json').then(r=>r.json()),j=>F=j);J(fetch('a/loose.json').then(r=>r.json()),j=>L=j);await Promise.all(jobs);
 preM??=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,colorWrite:false,polygonOffset:true,polygonOffsetFactor:.5,polygonOffsetUnits:1,vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;void main(){vec4 w=modelMatrix*vec4(position,1.);gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'precision highp float;out vec4 o;void main(){o=vec4(0.);}'});
 U.MX.value=F.max.slice(0,5);ATLAS=F.atlas;let B=b64(F.d);F.d=null;
 for(const p of F.parts){const m=statMat(p.m,p.r,p.l);m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm;const o=new THREE.Mesh(geo(p,B),m);o.scale.setScalar(F.s);o.position.set(...F.o);o.frustumCulled=false;o.matrixAutoUpdate=false;o.updateMatrix();o.userData={m:p.m,r:p.r};o.geometry.computeBoundingSphere();o.frustumCulled=true;scene.add(o);STAT.push(o);
  // the same shape once more, depth only and first, so hidden walls are never shaded
  if(!window.__nopre){const q=new THREE.Mesh(o.geometry,preM);q.matrixAutoUpdate=false;q.matrix.copy(o.matrix);q.renderOrder=-5;q.userData={nosh:1};scene.add(q);}}
 B=b64(L.d);L.d=null;for(const p of L.parts){const name=p.r.replace('d_','');const G=LOOSE[name]??=Object.assign(new THREE.Group(),{name});const m=dynMat(p.m);m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm;const o=new THREE.Mesh(geo(p,B,true),m);o.scale.setScalar(p.s);o.frustumCulled=false;o.userData.m=p.m;G.add(o);}
}
var preM;export const setRoom=(o,r)=>o.traverse(q=>{if(q.material?.uniforms?.env){const e=envU(r);for(const k in e)q.material.uniforms[k]=e[k];}});
// ---- flashlight
export const torch={on:false,k:0,q:new THREE.Quaternion(),cam:new THREE.PerspectiveCamera(60,1,.12,14),pow:17};
const depthM=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false}),BIAS=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);const d3=V3(0,0,0),p3=V3(0,0,0);
export function torchPose(pos,quat,dt,hand){torch.q.slerp(quat,1-Math.exp(-12*dt));const c=torch.cam;d3.set(.17,-.16,-.18).applyQuaternion(quat);c.position.copy(pos).add(d3);p3.set(0,.0,-4).applyQuaternion(torch.q).add(pos);c.up.set(0,1,0);c.lookAt(p3);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();U.tP.value.copy(c.position);c.getWorldDirection(U.tD.value);U.tM.value.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
 // where the beam lands, that patch throws light back into the room
 const P=U.tP.value,D=U.tD.value;let t=6;const r=BOX[roomAt(P.y)];for(const[k,i]of[['x',0],['y',1],['z',2]]){const q=D[k]>0?r[1][i]:r[0][i];if(Math.abs(D[k])>1e-4){const s=(q-P[k])/D[k];if(s>0)t=Math.min(t,s);}}U.bP.value.copy(P).addScaledVector(D,Math.max(.1,t-.35));const f=torch.k*torch.pow*.055/(1+t*.25);U.bC.value.set(f,f*.84,f*.62);U.tI.value=torch.k*torch.pow;}
function ghostOnly(g,f){const v=[];for(const o of scene.children)if(o.visible&&!o.getObjectById?.(g[0].id)){o.visible=false;v.push(o);}f();for(const o of v)o.visible=true;}
export function drawTorch(){if(torch.k<=.001)return;const h=[],g=[];scene.traverse(o=>{if((o.userData.nosh||o.userData.mirOnly)&&o.visible){o.visible=false;h.push(o);}if(o.userData.depth&&o.visible)g.push(o);});for(const o of g)o.visible=false;scene.overrideMaterial=depthM;R.setRenderTarget(shRT);R.clear();R.render(scene,torch.cam);scene.overrideMaterial=null;for(const o of g){o.visible=true;o.material=o.userData.depth;}if(g.length){ghostOnly(g,()=>{R.autoClear=false;R.render(scene,torch.cam);R.autoClear=true;});}for(const o of g)o.material=o.userData.look;for(const o of h)o.visible=true;R.setRenderTarget(null);}
// ---- mirrors
export const MIRR=[];const mc=new THREE.PerspectiveCamera(),mn=V3(0,0,0),mp=V3(0,0,0),pl=new THREE.Plane(),cp=new THREE.Vector4(),qv=new THREE.Vector4();
export function mirror(geom,rm,o={}){const S=PHONE?384:768,t=new THREE.WebGLRenderTarget(S,S,{type:THREE.HalfFloatType,samples:PHONE?0:2});const mm={value:new THREE.Matrix4()};
 const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,vertexShader:`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix,mm;in vec3 position;in vec2 uv;out vec4 q;out vec2 u;out vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;u=uv;q=mm*w;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader:`precision highp float;uniform sampler2D t,grunge;uniform vec3 cameraPosition;uniform float fog,time,k;uniform vec3 tP,tD;uniform float tI;in vec4 q;in vec2 u;in vec3 p;out vec4 o;void main(){vec2 s=q.xy/q.w;vec4 g=texture(grunge,u*.6),g2=texture(grunge,u*2.3+.3);float e=smoothstep(.40,.52,max(abs(u.x-.5),abs(u.y-.5)));vec2 w=(g.rb-.5)*.004;float f=clamp(fog*(.75+.5*g.r),0.,1.);vec3 c=texture(t,s+w).rgb;if(f>.01){float r=.018*f;for(int i=0;i<8;i++){float a=float(i)*.785;c+=texture(t,s+w+vec2(cos(a),sin(a))*r).rgb;}c/=9.;}
   float sp=smoothstep(.55,.9,g.a+e*.45+g2.b*.12);c*=mix(vec3(.80,.84,.80),vec3(.10,.08,.05),sp*.85);c+=vec3(.012,.013,.013)*(g.r+f*2.);vec3 L=normalize(tP-p);c+=f*tI*.004*smoothstep(.85,1.,dot(-L,tD))+(g2.b*.5+g.g)*.02*tI*smoothstep(.9,1.,dot(-L,tD));o=vec4(c*k,1.);}`,uniforms:{t:{value:t.texture},mm,grunge:U.grunge,fog:{value:o.fog||0},time:U.time,tP:U.tP,tD:U.tD,tI:U.tI,k:{value:1}}});
 const M=new THREE.Mesh(geom,m);M.frustumCulled=false;M.userData={noenv:1};M.mir={t,mm,rm,n:V3(0,0,1),only:null};MIRR.push(M);return M;}
const fr=new THREE.Frustum(),pm=new THREE.Matrix4(),bs=new THREE.Sphere();
export function drawMirrors(){pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);let n=0;for(const M of MIRR){const I=M.mir;if(!M.visible||!vis(M))continue;M.updateWorldMatrix(true,false);mn.copy(I.n).transformDirection(M.matrixWorld);mp.setFromMatrixPosition(M.matrixWorld);p3.copy(cam.position).sub(mp);const d=p3.dot(mn);if(d<.01||p3.length()>5)continue;bs.center.copy(mp);bs.radius=.55;if(!fr.intersectsSphere(bs))continue;
  cam.getWorldDirection(d3);const pos=mc.position.copy(cam.position).addScaledVector(mn,-2*d);d3.addScaledVector(mn,-2*d3.dot(mn)).add(pos);mc.up.set(0,1,0).applyQuaternion(cam.quaternion);mc.up.addScaledVector(mn,-2*mc.up.dot(mn));mc.lookAt(d3);mc.near=cam.near;mc.far=cam.far;mc.projectionMatrix.copy(cam.projectionMatrix);mc.updateMatrixWorld();
  I.mm.value.copy(BIAS).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
  pl.setFromNormalAndCoplanarPoint(mn,mp);pl.applyMatrix4(mc.matrixWorldInverse);cp.set(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant);const e=mc.projectionMatrix.elements;qv.set((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);cp.multiplyScalar(2/cp.dot(qv));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1-.002;e[14]=cp.w;mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
  M.visible=false;const sh=[];scene.traverse(o=>{if(o.userData.mirOnly){o.visible=true;sh.push(o);}else if(o.userData.nomir&&o.visible){o.visible=false;sh.push([o]);}});if(!M.geometry.boundingBox)M.geometry.computeBoundingBox();{// draw only the part of the picture that the glass covers on screen
   const bb=M.geometry.boundingBox;let x0=1,y0=1,x1=0,y1=0,bad=0;for(let i=0;i<4;i++){qv.set(i&1?bb.max.x:bb.min.x,i&2?bb.max.y:bb.min.y,0,1).applyMatrix4(M.matrixWorld).applyMatrix4(I.mm.value);if(qv.w<.05)bad=1;const x=qv.x/qv.w,y=qv.y/qv.w;x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);}if(bad){x0=y0=0;x1=y1=1;}const S=I.t.width,m=.03;x0=Math.floor(Math.max(0,x0-m)*S);y0=Math.floor(Math.max(0,y0-m)*S);x1=Math.ceil(Math.min(1,x1+m)*S);y1=Math.ceil(Math.min(1,y1+m)*S);if(x1<=x0||y1<=y0){M.visible=true;for(const o of sh)if(Array.isArray(o))o[0].visible=true;else o.visible=false;continue;}I.t.scissor.set(x0,y0,x1-x0,y1-y0);I.t.scissorTest=true;}
  R.setRenderTarget(I.t);R.clear();R.render(scene,mc);M.visible=true;for(const o of sh)if(Array.isArray(o))o[0].visible=true;else o.visible=false;n++;if(PHONE)break;}R.setRenderTarget(null);return n;}
const vis=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true;};
// ---- film
const VQ='precision highp float;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',rt=(s,d)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:d});
export const main=rt(PHONE?2:4,true);const B=[0,1,2,3].map(()=>[rt(0,false),rt(0,false)]),hz=rt(0,false),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene();quad.frustumCulled=false;qs.add(quad);
const sm=(f,u)=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VQ,fragmentShader:'precision highp float;precision highp sampler2DShadow;in vec2 u;out vec4 o;'+f,uniforms:u,depthTest:false,depthWrite:false});
const blur=sm('uniform sampler2D t;uniform vec2 d;uniform float cut;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/12.);vec3 k=min(texture(t,u+d*float(i)).rgb,vec3(20.));k*=smoothstep(cut,cut*2.5+.001,max(k.r,max(k.g,k.b)));c+=k*g;w+=g;}o=vec4(c/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2()},cut:{value:0}});
const haze=sm(`uniform sampler2DShadow sh;uniform mat4 S,C;uniform vec2 fv;uniform float time;
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 l=fract(sin(a)*437.5453),h=fract(sin(a+113.)*437.5453);vec4 m=mix(l,h,f.z);return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);}
void main(){vec3 d=(C*vec4((u*2.-1.)*fv,-1.,0.)).xyz,q0=C[3].xyz;vec4 A=S*vec4(q0,1.),B=S*vec4(d,0.);vec2 g=mod(floor(gl_FragCoord.xy),2.);float j=(g.x*2.+abs(g.x-g.y)+.5)*.25,sum=0.,L=length(d);
 for(int i=0;i<ST;i++){float z=.35*pow(26.,(float(i)+j)/float(ST));vec4 q=A+B*z;if(q.w<=0.)continue;vec3 s=q.xyz/q.w;float r=length(s.xy-.5)*2.;if(r>1.)continue;float c=.12*(1.-smoothstep(.55,1.,r))+.88*exp(-r*r*17.);vec3 w=q0+d*z;vec3 v=w*vec3(1.2,2.2,1.2)+vec3(time*.13,-time*.06,time*.09);float n=n3(v)*.65+n3(v*2.3+7.)*.35;n=.2+2.6*n*n;sum+=c*n*texture(sh,vec3(s.xy,s.z-.0006))*z*L/(.5+z*z);}
 o=vec4(sum*3.258/float(ST));}`.replaceAll('ST',PHONE?'7':'12'),{sh:{value:depthT},S:U.tM,C:{value:cam.matrixWorld},fv:{value:new THREE.Vector2()},time:U.time});
export const FX={fade:1,ca:0,grain:1,vig:1,sat:1,expo:1,shake:0,flash:0,haze:1,dof:0,focus:.5,red:0,stat:0,lid:0,warp:0,glare:V3(0,0,0)};
const out=sm(`uniform sampler2D t,b0,b1,b2,hz;uniform vec3 glare;uniform vec2 px,hp;uniform float time,fade,ca,grain,vig,sat,expo,flash,hk,dof,red,stat,lid,warp;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 film(vec3 c){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(b*c,0.,1.);}
void main(){vec2 c=u-.5;float r=dot(c,c);vec2 q=u;q+=c*r*warp*(.5+.5*sin(time*3.));float bn=stat*step(.88,h(vec2(floor(u.y*44.),floor(time*15.))));q.x+=bn*(h(vec2(floor(u.y*90.),floor(time*30.)))-.5)*.10;
 vec2 k=c*(.0022+ca*.02+stat*.01)*r*4.;vec3 m=vec3(texture(t,q+k).r,texture(t,q).g,texture(t,q-k).b);
 if(dof>0.){float s=dof*smoothstep(.05,.30,r);vec3 a=m;for(int i=0;i<12;i++){float w=float(i)*2.4;a+=texture(t,q+vec2(cos(w),sin(w))*sqrt(float(i)+.5)*px*s*5.5).rgb;}m=mix(m,a/13.,min(s*3.,1.));}
 vec3 bl=texture(b0,q).rgb*.5+texture(b1,q).rgb*.3+texture(b2,q).rgb*.2;m+=bl*.55;if(hk>0.)m+=vec3(1.,.87,.68)*hk*.25*(texture(hz,q+hp).r+texture(hz,q-hp).r+texture(hz,q+vec2(hp.x,-hp.y)).r+texture(hz,q+vec2(-hp.x,hp.y)).r);
 m*=expo;m+=glare*(.25+.75*exp(-r*3.));m=film(m*1.35);float l=dot(m,vec3(.3,.59,.11));m=mix(vec3(l),m,sat);m=mix(m,vec3(l*1.25,l*.12,l*.08),red);m*=1.-vig*smoothstep(.10,.60,r)*.62;m=mix(m,m*vec3(.95,1.,1.05)+vec3(.0,.0012,.0024),1.-smoothstep(0.,.35,l));m=mix(m*12.92,1.055*pow(max(m,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,m));
 float n=h(gl_FragCoord.xy*.731+fract(time*7.)*vec2(371.,917.))+h(gl_FragCoord.xy*.37+fract(time*5.)*vec2(171.,417.))-1.;m+=n*.032*grain*(1.-l*.7);m=mix(m,vec3(h(floor(gl_FragCoord.xy/2.)+fract(time)*99.)*.8),stat*stat*.8);m+=flash;
 float e=abs(c.y)*2.+(1.-pow(abs(c.x)*2.,2.))*-.18+.18;m*=1.-smoothstep(1.-lid*1.25-.10,1.-lid*1.25+.02,e)*step(.001,lid);o=vec4(m*(1.-fade),1.);}`,{t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},hz:{value:hz.texture},glare:{value:V3(0,0,0)},px:{value:new THREE.Vector2()},hp:{value:new THREE.Vector2()},time:U.time,...Object.fromEntries(['fade','ca','grain','vig','sat','expo','flash','hk','dof','red','stat','lid','warp'].map(k=>[k,{value:0}]))});
export let W=1,H=1;export const Q={v:store.get('q',PHONE?.85:1),slow:0};
export function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,PHONE?2:1.5),s=d*Q.v*Math.min(1,(PHONE?1250:1920)/(Math.max(W,H)*d));R.setPixelRatio(1);R.setSize(Math.round(W*d),Math.round(H*d),false);main.setSize(Math.max(2,W*s|0),Math.max(2,H*s|0));let a=main.width>>1,b=main.height>>1;for(const p of B){a=Math.max(2,a>>1);b=Math.max(2,b>>1);p[0].setSize(a,b);p[1].setSize(a,b);}hz.setSize(B[0][0].width,B[0][0].height);cam.aspect=W/H;cam.fov=W>H?clamp(66,50,80):78;cam.updateProjectionMatrix();}
addEventListener('resize',size);size();
const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,oc);};
export function draw(t){U.time.value=t%3600;cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();drawTorch();drawMirrors();R.setRenderTarget(main);R.clear();R.render(scene,cam);const u=blur.uniforms;let src=main.texture;
 for(let i=0;i<3;i++){const[p,q]=B[i];u.t.value=src;u.d.value.set(1/p.width,0);u.cut.value=i?0:.55;pass(blur,p);u.t.value=p.texture;u.d.value.set(0,1/p.height);u.cut.value=0;pass(blur,q);src=q.texture;}
 const hk=torch.k*FX.haze*.05*torch.pow/15;if(hk>.002){const T=Math.tan(cam.fov*Math.PI/360);haze.uniforms.fv.value.set(T*cam.aspect,T);pass(haze,hz);}
 const o=out.uniforms;o.t.value=main.texture;for(let i=0;i<3;i++)o['b'+i].value=B[i][1].texture;o.px.value.set(1/main.width,1/main.height);o.hp.value.set(.5/hz.width,.5/hz.height);for(const k of['fade','ca','grain','vig','sat','dof','red','stat','lid','warp'])o[k].value=FX[k];o.glare.value.copy(FX.glare).multiplyScalar(opt.flash?1:.4);o.flash.value=opt.flash?FX.flash:FX.flash*.2;o.hk.value=hk>.002?hk:0;o.expo.value=FX.expo*[.75,1,1.35][opt.bright]*1.6;pass(out,null);}
export function pace(dt){if(document.hidden||window.__manual)return;Q.slow=lerp(Q.slow||dt,dt,.02);if(Q.slow>.030&&Q.v>.5){Q.v-=.1;Q.slow=.02;size();store.set('q',Q.v);}}
