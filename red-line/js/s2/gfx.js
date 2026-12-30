// Follow the Red Line, stop two: the picture (made from js/gfx.js by b2/mk2.py). Adds a shadow with nobody to throw it. Light worked out for each lamp ahead of time, a real flashlight, night air, film finish.
import {src} from '../pack.js';
import * as THREE from 'three';
import {$,clamp,lerp,PHONE,opt,store} from '../util.js';
export {THREE};
const cv=$('c');export const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=true;R.setClearColor(0,1);
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,95);
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),V4=(x=0,y=0,z=0,w=0)=>new THREE.Vector4(x,y,z,w),V2=(x,y)=>new THREE.Vector2(x,y);
// inside sheet: F lobby, N hall 1-2, M hall 3-4, D hall 5-6, H small lights. outside sheet: F lot, N the ghost light, M footlights, D moon, H wall lamps
export const LAMPS=['F','N','M','D','H'],MOON=V3(1.6,9,-1.2).normalize(),TRUCK=[7.6,13.2],END=-19.5,ST=.92,ZS=-30.6;
const depthT=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);depthT.compareFunction=THREE.LessEqualCompare;depthT.minFilter=depthT.magFilter=THREE.LinearFilter;
const SH=PHONE?1024:2048;export const shRT=new THREE.WebGLRenderTarget(SH,SH,{depthTexture:depthT,type:THREE.UnsignedByteType});
R.initRenderTarget(shRT);
export const U={K:{value:LAMPS.map(()=>V3(0,0,0))},sil:{value:null},sB:{value:V4()},sL:{value:V4(0,2,0,1)},sF:{value:V4(0,0,0,1)},sD:{value:V4(1.25,2,0,0)},bG:{value:0},RF:{value:LAMPS.map(()=>V2(1,1))},MX:{value:[1,1,1,1,1]},grunge:{value:null},heldF:{value:V4()},time:{value:0},
 tP:{value:V3(0,0,0)},tD:{value:V3(0,0,-1)},tI:{value:0},tC:{value:V3(1,.90,.74)},tM:{value:new THREE.Matrix4()},tS:{value:depthT},bP:{value:V3(0,0,0)},bC:{value:V3(0,0,0)},
 gA:{value:V4()},gB:{value:V4()},envK:{value:0},amb:{value:.004},fogC:{value:V3(.008,.012,.019)},fogK:{value:.011},gF:{value:0}};
const COMMON=`precision highp float;precision highp sampler2DShadow;
uniform vec3 K[5];uniform sampler2D sil;uniform vec4 sB,sL,sF,sD;uniform vec2 RF[5];uniform float MX[5];uniform sampler2D grunge;uniform float time,envK,amb,fogK;uniform vec3 fogC;
uniform vec3 tP,tD,tC,bP,bC;uniform float tI;uniform mat4 tM;uniform sampler2DShadow tS;uniform vec4 gA,gB;
float sq(float x){return x*x;}
// 1 in the mall, 0 in the lot and the old house
float inside(vec3 p){return step(-19.72,p.z)*step(p.z,7.03);}
float IN_=0.;
// ---- a man's shadow with no man. A flat outline stands at sB; whatever is behind it, seen from sL, goes dark
float cel(vec2 q,float f){q=clamp(q,vec2(.012),vec2(.988));vec2 c=vec2(mod(f,4.),floor(f*.25));return textureLod(sil,vec2((c.x+q.x)*.25,1.-(c.y+1.-q.y)/3.),0.).r;}
float man(vec3 p){if(sB.w<=0.)return 1.;vec2 n=normalize(sB.xz-sL.xz);float a=dot(p.xz-sB.xz,n),b=dot(sL.xz-sB.xz,n);if(a<-.02)return 1.;float t=a/(a-b);vec3 q=p+(sL.xyz-p)*t;vec2 u=vec2(dot(q.xz-sB.xz,vec2(-n.y,n.x))/sD.x*sF.w+.5,(q.y-sB.y)/sD.y+.012);if(u.x<0.||u.x>1.||u.y<-.02||u.y>1.)return 1.;
 float d=mix(cel(u,sF.x),cel(u,sF.y),sF.z),l=length(p-q),w=clamp((.018+.045*l)*sL.w,.05,.42);float m=smoothstep(.5-w,.5+w,d);if(sD.z>0.){vec2 e=vec2(abs(u.x-.5)-.030,(u.y-.862)*1.6);m*=1.-sD.z*smoothstep(.017,.007,length(e));}
 return 1.-sB.w*m*smoothstep(9./sL.w,5./sL.w,l);}
vec3 lampL(int i,vec3 p,out float d2){vec3 q;if(IN_>.5){if(i==0)q=vec3(p.x<4.5?2.6:6.4,3.2,p.z<3.6?2.:5.2);else if(i<4){float z=-6.5*float(i-1);q=vec3(clamp(p.x,4.,5.),2.68,p.z>z-3.3?z-1.7:z-4.9);}else q=p.x>6.05&&p.z<-3.?vec3(7.4,2.35,-15.6):p.z<-3.?vec3(.36,1.10,-8.45):p.x<5.?vec3(1.25,1.90,2.35):vec3(8.1,1.3,2.);}
 else{if(i==0)q=vec3(9.5,5.7,15.2);else if(i==1)q=vec3(4.5,2.38,-32.6);else if(i==2)q=vec3(clamp(p.x,1.,8.),1.0,-30.72);else if(i==3){d2=1.;return vec3(.1735,.9762,-.1302);}else q=vec3(p.x<4.5?-2.:11.,2.5,p.z>-22.8?-21.2:p.z>-26.?-24.4:-27.6);}vec3 L=q-p;d2=dot(L,L);return L*inversesqrt(d2);}
vec3 air(vec3 c,vec3 p){float d=distance(p,cameraPosition);if(d<3.)return c;float lo=exp(-max(p.y+.4,0.)*.30),f=1.-exp(-(d-3.)*fogK*(.55+1.5*lo));vec3 v=(p-cameraPosition)/d;vec3 g=fogC;return mix(c,g,f);}
float D_(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
float V_(float nl,float nv,float r){float k=(r+1.);k=k*k*.125;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
float specB(vec3 n,vec3 v,vec3 l,float r,out float hv){vec3 h=normalize(v+l);hv=max(dot(h,v),0.);return D_(max(dot(n,h),0.),r)*V_(max(dot(n,l),.001),max(dot(n,v),.02),r);}
vec3 fres(vec3 f,float c){return f+(1.-f)*pow(1.-c,5.);}
float torchSh(vec3 p,vec3 n){vec4 q=tM*vec4(p+n*.012,1.);if(q.w<=0.)return 0.;vec3 s=q.xyz/q.w;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return 0.;float r=0.;float px=1.6/float(${SH});s.z-=.00035;
 ${PHONE?'for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))*2.-1.;r+=texture(tS,vec3(s.xy+o*px*.6,s.z));}return r*.25;':'for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)r+=texture(tS,vec3(s.xy+vec2(i,j)*px*.8,s.z));return r/9.;'}}
float cookie(float c){float a=acos(clamp(c,-1.,1.))/.50;if(a>1.)return 0.;float k=.12*(1.-smoothstep(.80,1.,a))+.34*(1.-smoothstep(.30,.86,a))+.62*exp(-a*a*15.)+.05*exp(-pow((a-.56)/.05,2.));return k;}
void torch(vec3 p,vec3 ng,vec3 n,vec3 v,float r,vec3 f0,float ao,inout vec3 df,inout vec3 sp){
 if(tI>0.){vec3 L=tP-p;float d=length(L);L/=d;float g=dot(n,L);float c=cookie(dot(-L,tD));if(c>0.&&dot(ng,L)>0.){float s=torchSh(p,ng);vec3 e=tC*(tI*c*s/(.9+d*d))*mix(1.,man(p),max(sD.w,sL.w<.5?1.:.55));df+=e*max(g,0.);float hv;float b=specB(n,v,L,max(r,.09),hv);sp+=min(e*b*max(g,0.)*fres(f0,hv)*3.14,vec3(12.));}}
 {vec3 L=bP-p;float d2=dot(L,L);L*=inversesqrt(d2+1e-4);df+=bC*(.35+.65*max(dot(n,L)*.6+.4,0.))/(1.1+d2)*ao;}}
uniform samplerCube env;uniform vec3 b0,b1,bc;
vec3 refl(vec3 p,vec3 n,vec3 v,float r,vec3 f0,float ao){vec3 d=reflect(-v,n);vec3 i=1./(abs(d)+1e-4)*sign(d);vec3 m=max((b0-p)*i,(b1-p)*i);float t=max(min(min(m.x,m.y),m.z),0.);vec3 q=p+d*t-bc;q.x=-q.x;
 float nv=max(dot(n,v),0.);vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 z=r*c0+c1;float a4=min(z.x*z.x,exp2(-9.28*nv))*z.x+z.y;vec2 ab=vec2(-1.04,1.04)*a4+z.zw;
 return textureLod(env,q,r*6.5).rgb*(f0*ab.x+ab.y)*envK*mix(ao*ao,1.,f0.g);}
`;
export const COMMONX=COMMON.replace('uniform vec3 fogC;','uniform vec3 fogC,cameraPosition;');
const NMAP=`vec3 bump(vec3 n,vec3 p,vec2 u,vec2 m){vec3 q0=dFdx(p),q1=dFdy(p);vec2 s0=dFdx(u),s1=dFdy(u);vec3 q1p=cross(q1,n),q0p=cross(n,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float d=max(dot(T,T),dot(B,B));float s=d<1e-12?0.:inversesqrt(d);return normalize(T*(m.x*s)+B*(m.y*s)+n*sqrt(max(.04,1.-dot(m,m))));}
`;
export const NMAPX=NMAP;const COM=COMMONX;
const VS=`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
in vec3 position,normal;in vec2 uv;in vec4 color;uniform vec4 uvR;uniform float cm;
#ifdef LMAP
in vec2 lm;out vec2 vLM;
#else
in vec4 l0,l1,l2,l3,l4;out vec4 vA;out vec3 vB,vC1,vD,vE;
#endif
out vec3 vP,vN,vC;out vec2 vUv;out float vR;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal+1e-6;vUv=uvR.xy+uv*uvR.zw;vC=color.rgb*color.rgb*cm;vR=color.a;
#ifdef LMAP
vLM=lm;
#else
vA=l0;vB=l1.rgb;vC1=l2.rgb;vD=l3.rgb;vE=l4.rgb;
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=COM+NMAP+`uniform sampler2D l0,l1,l2,l3,l4,lA;uniform sampler2D map,nrm;uniform vec3 emitC;uniform float metal,bumpK,wear,gain,wet;
#define LIFT .8
#ifdef LMAP
in vec2 vLM;
#else
in vec4 vA;in vec3 vB,vC1,vD,vE;
#endif
in vec3 vP,vN,vC;in vec2 vUv;in float vR;out vec4 o;
void main(){vec3 ng=normalize(vN);vec3 v=normalize(cameraPosition-vP);if(dot(ng,v)<-.02)ng=-ng;vec3 n=ng;float r=vR;vec3 alb=vC;float spark=0.;
#ifdef MAP
 vec4 t=texture(map,vUv);alb*=t.rgb*t.rgb*(t.rgb*.305+.695)*gain;
 #ifdef NRM
 vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.)*bumpK);r=clamp(r+(m.z-textureLod(nrm,vUv,20.).z)*1.1,.06,1.);
 #endif
#endif
 vec3 E[5];float ao;
#ifdef LMAP
 E[0]=texture(l0,vLM).rgb;E[1]=texture(l1,vLM).rgb;E[2]=texture(l2,vLM).rgb;E[3]=texture(l3,vLM).rgb;E[4]=texture(l4,vLM).rgb;ao=sq(texture(lA,vLM).r);
#else
 E[0]=vA.rgb;E[1]=vB;E[2]=vC1;E[3]=vD;E[4]=vE;ao=sq(vA.a);
#endif
 float in_=IN_=inside(vP+ng*.03);
 vec3 an=abs(ng);vec2 wu=an.y>.6?vP.xz:(an.x>.6?vP.zy:vP.xy);vec4 g=texture(grunge,wu*.31+.13),g2=texture(grunge,wu*1.27);
 if(wear>0.){alb*=mix(1.,.62+.62*g.r,.75*wear);r=clamp(r+(g.r-.5)*.22*wear+(g2.b-.4)*.12*wear,.05,1.);float dirt=(1.-smoothstep(.1,.75,ao))*(.35+.65*g2.r);alb*=mix(vec3(1.),vec3(.42,.36,.30),dirt*.7*wear);}
 if(wet>0.&&in_<.5){float q=smoothstep(.42,.60,g.r*.6+g2.g*.25+.12);float up=smoothstep(.9,.98,ng.y);alb*=mix(1.,.45,q*up);r=mix(r*.8,.07,q*up);n=normalize(mix(n,ng,q*up*.93));}
 vec3 f0=mix(vec3(.04),alb,metal),da=alb*(1.-metal),df=vec3(0.),sp=vec3(0.);float mn=mix(man(vP+ng*.004),1.,sD.w);
 for(int i=0;i<5;i++){vec3 k=K[i]*mix(RF[i].y,RF[i].x,in_);if(k.r+k.g+k.b<=1e-5)continue;vec3 e=E[i]*E[i]*MX[i]*mn;e*=1.+LIFT*(1.-smoothstep(0.,.10,e.g));float d2;vec3 L=lampL(i,vP,d2);float gl=max(dot(ng,L),0.),nl=max(dot(n,L),0.);
  float vis=in_<.5&&i<4&&i!=2?clamp(e.g/((i==0?12./d2:i==1?1.6/d2:1.6)*gl+.002)*1.25-.2,0.,1.):.45;vis*=smoothstep(.0,.08,gl);
  df+=e*k*mix(1.,clamp((nl+.12)/(gl+.12),.25,2.1),vis);float hv;float b=specB(n,v,L,max(r,.10),hv);sp+=min(e*b*nl/max(gl,.12)*vis*3.14*k*fres(f0,hv),vec3(9.));}
 torch(vP,ng,n,v,r,f0,ao,df,sp);df+=amb*ao*vec3(.55,.75,1.);
 vec3 c=da*df+sp+refl(vP,n,v,r,f0,ao);
#ifdef EMIT
 c=alb*emitC*(.55+.45*pow(max(dot(ng,v),0.),.7))*mix(1.,mn,.7)+c*.4;
#endif
 o=vec4(air(c,vP),1.);}`;
// things that move are lit from where the lamps are instead of from the light pictures
const VSD=`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in vec2 uv;in vec4 color;uniform vec4 uvR;uniform float cm;out vec3 vP,vN,vC,vO;out vec2 vUv;out float vR;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vO=position;vN=normalize(mat3(modelMatrix)*normal+1e-6);vUv=uvR.xy+uv*uvR.zw;vC=color.rgb*color.rgb*cm;vR=color.a;gl_Position=projectionMatrix*viewMatrix*w;}`;
export const DYN=`uniform float shade;
// shade: how much of the moon and dawn reaches this thing
const vec3 CI[5]=vec3[5](vec3(1.,.80,.80),vec3(1.,.85,.80),vec3(1.,.85,.80),vec3(1.,.85,.80),vec3(1.,.62,.30)),CO[5]=vec3[5](vec3(1.,.62,.34),vec3(1.,.80,.54),vec3(1.,.55,.28),vec3(.70,.84,1.),vec3(1.,.52,.22));
vec3 lampE(int i,vec3 p,float in_,out vec3 L){float d2;L=lampL(i,p,d2);if(in_>.5){float w;bool hall=p.x>2.95&&p.x<6.05,sm=!hall&&p.z<-3.;if(i==0)w=smoothstep(-2.,.6,p.z)*3.4;else if(i<4){float z=-6.5*float(i-1);w=sm?0.:smoothstep(z+1.,z-.6,p.z)*smoothstep(z-7.5,z-5.9,p.z)*3.6;}else w=sm?.40:p.z>-.5?.45:0.;return K[i]*CI[i]*w/(d2+.25);}
 float ho=step(p.z,0.);if(i==0)return K[i]*CO[i]*18.*(1.-ho)/(d2+1.);if(i==1)return K[i]*CO[i]*1.9*ho/(d2+.04);if(i==2)return K[i]*CO[i]*.12*ho/(d2+.1);if(i==3)return K[i]*CO[i]*shade*1.6;return K[i]*CO[i]*.30*ho/(d2+.1);}
void lampsD(vec3 p,vec3 n,vec3 v,float r,vec3 f0,float ao,inout vec3 df,inout vec3 sp){float in_=IN_=inside(p);for(int i=0;i<5;i++){vec3 L;vec3 e=lampE(i,p,in_,L);if(e.r+e.g+e.b<=1e-5)continue;float nl=max(dot(n,L),0.),wr=max(dot(n,L)*.75+.25,0.);df+=e*mix(nl,wr,.6)+e*.16*ao*(.7+.3*n.y);float hv;float b=specB(n,v,L,max(r,.10),hv);sp+=min(e*b*nl*3.14*fres(f0,hv),vec3(9.));}}
`;
const FSD=COM+NMAP+DYN+`uniform sampler2D map,nrm;uniform float metal,bumpK,wear,gain;uniform vec4 heldF;uniform vec3 emitC;in vec3 vP,vN,vC,vO;in vec2 vUv;in float vR;out vec4 o;
void main(){vec3 ng=normalize(vN);vec3 v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng;float r=vR;vec3 alb=vC;
#ifdef MAP
 vec4 t=texture(map,vUv);alb*=t.rgb*t.rgb*(t.rgb*.305+.695)*gain;
 #ifdef NRM
 vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.)*bumpK);r=clamp(r+(m.z-textureLod(nrm,vUv,20.).z)*1.1,.06,1.);
 #endif
#endif
 if(wear>0.){vec3 an=abs(ng);vec2 wu=an.y>.6?vO.xz:(an.x>.6?vO.zy:vO.xy);wu/=12000.;vec4 g=texture(grunge,wu*.4),g2=texture(grunge,wu*1.27);alb*=mix(1.,.62+.62*g.r,.75*wear);r=clamp(r+(g2.b-.4)*.15,.05,1.);}
 vec3 f0=mix(vec3(.04),alb,metal),da=alb*(1.-metal),df=vec3(0.),sp=vec3(0.);lampsD(vP,n,v,r,f0,1.,df,sp);torch(vP,ng,n,v,r,f0,1.,df,sp);df+=amb*vec3(.55,.75,1.);if(sL.w<.5){float mf=man(vP);df*=mf;sp*=mf;}
 if(heldF.w>0.){float q=heldF.w*exp(-dot(vP-heldF.xyz,vP-heldF.xyz)*45.);float g=max(dot(n,normalize(v+vec3(0.,.55,0.))),0.);df+=q*vec3(1.,.90,.76)*(.10+.62*g);sp+=q*f0*pow(g,24.)*2.2;}
 o=vec4(air(da*df+sp+refl(vP,n,v,r,f0,.8)+alb*emitC,vP),1.);}`;
// ---- loading
const TL=new THREE.TextureLoader();export const tex=(f,wrap=true,flip=true)=>src(f).then(z=>new Promise((ok,no)=>TL.load((/[/:]/.test(z)?'':'a/')+z,t=>{t.flipY=flip;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=PHONE?4:8;t.colorSpace=THREE.NoColorSpace;ok(t);},undefined,()=>no(new Error('missing '+f)))));
export const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
export const TX={};const NAMES=['s2/gal','s2/stuc','s2/brick','s2/tile','s2/ceil','s2/asph','s2/dam','s2/carp','s2/velvet','a/veneer','a/plank','a/woven'];
export const ENV={in:null,out:null};export const ROOMS={lobby:[[0,0,0],[9,3.3,7],[4.6,1.5,3.6]],hall1:[[3,0,-6.5],[6,2.75,0],[4.5,1.4,-3.2]],hall2:[[3,0,-13],[6,2.75,-6.5],[4.5,1.4,-9.7]],hall3:[[3,0,-19.5],[6,2.75,-13],[4.5,1.4,-16.2]],office:[[0,0,-9.8],[2.86,2.5,-6.9],[1.5,1.4,-8.2]],store:[[6.14,0,-17.1],[8.64,2.5,-14.2],[7.2,1.4,-15.6]],house:[[-2.4,0,-35.6],[11.4,6.5,-19.9],[4.5,2.0,-26.5]],lot:[[-40,-.1,7.1],[50,30,60],[4.5,1.5,11.0]]};const BOX={in:ROOMS.lobby,out:ROOMS.lot};
for(const k in ENV)ENV[k]=new THREE.WebGLCubeRenderTarget(PHONE?64:128,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});
const EU={};for(const r in ENV)EU[r]={env:{value:ENV[r].texture},b0:{value:V3(...BOX[r][0])},b1:{value:V3(...BOX[r][1])},bc:{value:V3(...BOX[r][2])}};export const envU=r=>EU[r];
export function setBox(r,n){if(BOX[r]===ROOMS[n])return;const b=BOX[r]=ROOMS[n];EU[r].b0.value.set(...b[0]);EU[r].b1.value.set(...b[1]);EU[r].bc.value.set(...b[2]);if(cubeC[r])cubeC[r].position.set(...b[2]);}
const blankC=(()=>{const d=new Uint8Array(4),t=new THREE.CubeTexture(Array.from({length:6},()=>new THREE.DataTexture(d,1,1)));t.needsUpdate=true;return t;})();
const cubeC={};export function captureEnv(r){const c=cubeC[r]??=(()=>{const c=new THREE.CubeCamera(.05,60,ENV[r]);c.position.set(...BOX[r][2]);scene.add(c);return c;})();const k=U.envK.value;U.envK.value=0;for(const q in EU)EU[q].env.value=blankC;const hid=[];scene.traverse(o=>{if(o.userData.noenv&&o.visible){o.visible=false;hid.push(o);}});const ti=U.tI.value,bc=U.bC.value.clone();U.tI.value=0;U.bC.value.set(0,0,0);c.update(R,scene);for(const q in EU)EU[q].env.value=ENV[q].texture;U.tI.value=ti;U.bC.value.copy(bc);for(const o of hid)o.visible=true;U.envK.value=k;}
const one=V3(0,0,0);const LMT={in:{},out:{}};
export const EM={};for(const r of['in','out'])for(let i=0;i<7;i++)EM[r+i]={value:V3(0,0,0)};
export function statMat(m,room,lm){const D={};if(lm)D.LMAP=1;if(TX[m])D.MAP=1;if(TX[m+'_n'])D.NRM=1;const em=/^e\d$/.test(m)?EM[room+m[1]]:null;if(em)D.EMIT=1;const L=LMT[room];
 return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,defines:D,side:m==='woven'?THREE.DoubleSide:THREE.FrontSide,uniforms:{...U,...envU(room),...L,map:{value:TX[m]||null},nrm:{value:TX[m+'_n']||null},metal:{value:m==='metal'?1:0},gain:{value:m==='veneer'&&room==='in'?2.4:1},bumpK:{value:({brick:1.2,velvet:1.1,asph:1.2,tile:.6,stuc:.55}[m]||1)},wear:{value:({metal:.35,print:.25,plain:.45,woven:.8,velvet:.6,gal:.7,tile:.8}[m]??1)},wet:{value:m==='asph'&&room==='out'?1:0},emitC:em||{value:one},uvR:{value:V4()},cm:{value:1}}});}
export function dynMat(m,room='in',o={}){const D={};const mp=o.map||TX[m];if(mp)D.MAP=1;if(o.nrm||TX[m+'_n'])D.NRM=1;
 return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSD,fragmentShader:FSD,defines:D,side:THREE.DoubleSide,uniforms:{...U,...envU(room),shade:{value:o.shade??.8},map:{value:mp||null},nrm:{value:o.nrm||TX[m+'_n']||null},metal:{value:o.metal??(m==='metal'?1:0)},bumpK:{value:1},gain:{value:1},wear:{value:o.wear??({metal:.3,print:.2,plain:.35}[m]??.8)},emitC:o.emit||{value:V3(0,0,0)},uvR:{value:V4()},cm:{value:1}}});}
function geo(p,B,isLoose){const g=new THREE.BufferGeometry(),A=(T,o,n)=>new T(B,o,n),at=(k,a,n,nz)=>g.setAttribute(k,new THREE.BufferAttribute(a,n,nz));
 at('position',A(Int16Array,p.p,p.n*4),4);at('normal',A(Int16Array,p.N,p.n*4),4,true);at('uv',A(Uint16Array,p.u,p.n*2),2,true);at('color',A(Uint8Array,p.c,p.n*4),4,true);
 if(!isLoose){if(p.l)at('lm',A(Uint16Array,p.x,p.n*2),2,true);else{const ib=new THREE.InterleavedBuffer(A(Uint8Array,p.x,p.n*20),20);for(let i=0;i<5;i++)g.setAttribute('l'+i,new THREE.InterleavedBufferAttribute(ib,4,i*4,true));}}
 g.setIndex(new THREE.BufferAttribute(p.b?A(Uint32Array,p.I,p.i):A(Uint16Array,p.I,p.i),1));g.boundingSphere=new THREE.Sphere(V3(0,0,0),1e9);return g;}
export const LOOSE={},STAT=[];export let ATLAS={};
export async function loadWorld(step=()=>{}){
 const lm=PHONE&&opt.hq<2?'m':'l';const jobs=[];const J=(p,f)=>jobs.push(p.then(x=>{f(x);step();}));
 for(const n of NAMES){const k=n.split('/')[1];J(tex(n+'.webp'),t=>TX[k]=t);J(tex(n+'_n.webp'),t=>TX[k+'_n']=t);}J(tex('s2/print.webp',false),t=>TX.print=t);J(tex('s2/sil.webp',false),t=>{t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;U.sil.value=t;});J(tex('grunge.webp'),t=>U.grunge.value=t);
 for(const[r,q]of[['in','i'],['out','o']])for(const[i,k]of['F','N','M','D','H','A'].entries()){const u=LMT[r][k==='A'?'lA':'l'+i]={value:null};J(tex('s2/'+lm+q+'_'+k+'.webp',false,false),t=>{t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;u.value=t;});}
 let F,L;J(fetch('s2/pic.json').then(r=>r.json()),j=>F=j);J(fetch('s2/things.json').then(r=>r.json()),j=>L=j);await Promise.all(jobs);
 U.MX.value=F.max.slice(0,5);ATLAS=F.atlas;let B=b64(F.d);F.d=null;
 for(const p of F.parts){const m=statMat(p.m,p.r,p.l);m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm;const o=new THREE.Mesh(geo(p,B),m);o.scale.setScalar(p.s);o.position.set(...p.o);o.frustumCulled=false;o.matrixAutoUpdate=false;o.updateMatrix();o.userData={m:p.m,r:p.r};scene.add(o);STAT.push(o);}
 B=b64(L.d);L.d=null;for(const p of L.parts){const name=p.r.replace('d_','');const G=LOOSE[name]??=Object.assign(new THREE.Group(),{name});const m=dynMat(p.m);m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm;const o=new THREE.Mesh(geo(p,B,true),m);o.scale.setScalar(p.s);o.position.set(...p.o);o.frustumCulled=false;o.userData.m=p.m;G.add(o);}
}
export const setRoom=(o,r)=>o.traverse(q=>{if(q.material?.uniforms?.env){const e=envU(r);for(const k in e)q.material.uniforms[k]=e[k];}});
export const isIn=(x,z)=>z>-19.72&&z<7.03;
// ---- flashlight
export const torch={on:false,k:0,q:new THREE.Quaternion(),cam:new THREE.PerspectiveCamera(60,1,.12,26),pow:15};
const depthM=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false}),BIAS=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);const d3=V3(0,0,0),p3=V3(0,0,0);
export function torchPose(pos,quat,dt){torch.q.slerp(quat,1-Math.exp(-12*dt));const c=torch.cam;torch.arm?d3.set(.10,-.10,-.92):d3.set(.17,-.16,-.18);d3.applyQuaternion(quat);c.position.copy(pos).add(d3);p3.set(0,.0,-4).applyQuaternion(torch.q).add(pos);c.up.set(0,1,0);c.lookAt(p3);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();U.tP.value.copy(c.position);c.getWorldDirection(U.tD.value);U.tM.value.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
 // where the beam lands, that patch throws light back
 const P=U.tP.value,D=U.tD.value;let t=6;{const r=BOX[isIn(P.x,P.z)?'in':'out'];for(const[k,i]of[['x',0],['y',1],['z',2]]){const q=D[k]>0?r[1][i]:r[0][i];if(Math.abs(D[k])>1e-4){const s=(q-P[k])/D[k];if(s>0)t=Math.min(t,s);}}}U.bP.value.copy(P).addScaledVector(D,Math.max(.1,t-.35));const f=torch.k*torch.pow*.05/(1+t*.25);U.bC.value.set(f,f*.84,f*.62);U.tI.value=torch.k*torch.pow;}
export function drawTorch(){if(torch.k<=.001)return;const h=[],g=[];scene.traverse(o=>{if(!o.visible)return;if(o.userData.nosh){o.visible=false;h.push(o);}else if(o.userData.depth)g.push(o);});for(const o of g)o.visible=false;scene.overrideMaterial=depthM;R.setRenderTarget(shRT);R.clear();R.render(scene,torch.cam);scene.overrideMaterial=null;for(const o of g){o.visible=true;o.material=o.userData.depth;}if(g.length){const v=[];for(const o of scene.children)if(o.visible&&!g.some(q=>{for(let p=q;p;p=p.parent)if(p===o)return true;return false;})){o.visible=false;v.push(o);}R.autoClear=false;R.render(scene,torch.cam);R.autoClear=true;for(const o of v)o.visible=true;}for(const o of g)o.material=o.userData.look;for(const o of h)o.visible=true;R.setRenderTarget(null);}
// ---- film
const VQ='precision highp float;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',rt=(s,d)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:d});
export const main=rt(PHONE?2:4,true);const B=[0,1,2,3].map(()=>[rt(0,false),rt(0,false)]),hz=rt(0,false),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene();quad.frustumCulled=false;qs.add(quad);
const sm=(f,u)=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VQ,fragmentShader:'precision highp float;precision highp sampler2DShadow;in vec2 u;out vec4 o;'+f,uniforms:u,depthTest:false,depthWrite:false});
const blur=sm('uniform sampler2D t;uniform vec2 d;uniform float cut;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/12.);vec3 k=min(texture(t,u+d*float(i)).rgb,vec3(20.));if(any(isnan(k)))k=vec3(0.);k*=smoothstep(cut,cut*2.5+.001,max(k.r,max(k.g,k.b)));c+=k*g;w+=g;}o=vec4(c/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2()},cut:{value:0}});
const haze=sm(`uniform sampler2D sil;uniform vec4 sB,sL,sF,sD;float cel(vec2 q,float f){q=clamp(q,vec2(.012),vec2(.988));vec2 c=vec2(mod(f,4.),floor(f*.25));return textureLod(sil,vec2((c.x+q.x)*.25,1.-(c.y+1.-q.y)/3.),0.).r;}
float man(vec3 p){if(sB.w<=0.)return 1.;vec2 n=normalize(sB.xz-sL.xz);float a=dot(p.xz-sB.xz,n),b=dot(sL.xz-sB.xz,n);if(a<-.02)return 1.;float t=a/(a-b);vec3 q=p+(sL.xyz-p)*t;vec2 u=vec2(dot(q.xz-sB.xz,vec2(-n.y,n.x))/sD.x*sF.w+.5,(q.y-sB.y)/sD.y+.012);if(u.x<0.||u.x>1.||u.y<-.02||u.y>1.)return 1.;
 float d=mix(cel(u,sF.x),cel(u,sF.y),sF.z),l=length(p-q),w=clamp((.018+.045*l)*sL.w,.05,.42);float m=smoothstep(.5-w,.5+w,d);if(sD.z>0.){vec2 e=vec2(abs(u.x-.5)-.030,(u.y-.862)*1.6);m*=1.-sD.z*smoothstep(.017,.007,length(e));}
 return 1.-sB.w*m*smoothstep(9./sL.w,5./sL.w,l);}
uniform float bG;uniform sampler2DShadow sh;uniform mat4 S,C;uniform vec2 fv;uniform float time;
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 l=fract(sin(a)*437.5453),h=fract(sin(a+113.)*437.5453);vec4 m=mix(l,h,f.z);return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);}
void main(){vec3 d=(C*vec4((u*2.-1.)*fv,-1.,0.)).xyz,q0=C[3].xyz;vec4 A=S*vec4(q0,1.),B=S*vec4(d,0.);vec2 g=mod(floor(gl_FragCoord.xy),2.);float j=(g.x*2.+abs(g.x-g.y)+.5)*.25,sum=0.,L=length(d);
 for(int i=0;i<ST;i++){float z=.35*pow(26.,(float(i)+j)/float(ST));vec4 q=A+B*z;if(q.w<=0.)continue;vec3 s=q.xyz/q.w;float r=length(s.xy-.5)*2.;if(r>1.)continue;float c=.12*(1.-smoothstep(.55,1.,r))+.88*exp(-r*r*17.);vec3 w=q0+d*z;vec3 v=w*vec3(1.2,2.2,1.2)+vec3(time*.13,-time*.06,time*.09);float n=n3(v)*.65+n3(v*2.3+7.)*.35;n=.2+2.6*n*n;sum+=c*n*(sL.w<.5?man(w):1.)*texture(sh,vec3(s.xy,s.z-.0006))*z*L/(.5+z*z);}
 sum*=3.258/float(ST);if(bG>0.){vec2 m=normalize(sB.xz-q0.xz);float k=(dot(sB.xz-q0.xz,m)+.45)/max(dot(d.xz,m),1e-3);if(k>0.){vec3 w=q0+d*k;vec4 q=A+B*k;vec3 s=q.xyz/q.w;vec2 e=vec2(dot(w.xz-sB.xz,vec2(-m.y,m.x)),(w.y-1.15)*.72);float n=n3(w*vec3(1.6,2.4,1.6)+time*.2);sum+=bG*exp(-dot(e,e)*1.5)*(.55+.9*n*n)*man(w)*texture(sh,vec3(s.xy,s.z-.0006));}}
 o=vec4(sum);}`.replaceAll('ST',PHONE?'7':'12'),{bG:U.bG,sil:U.sil,sB:U.sB,sL:U.sL,sF:U.sF,sD:U.sD,sh:{value:depthT},S:U.tM,C:{value:cam.matrixWorld},fv:{value:new THREE.Vector2()},time:U.time});
export const FX={fade:1,ca:0,grain:1,vig:1,sat:1,expo:1,shake:0,flash:0,haze:1,dof:0,focus:.5,red:0,stat:0,lid:0,warp:0,hands:0};
const out=sm(`uniform sampler2D t,b0,b1,b2,hz;uniform vec2 px,hp;uniform float time,fade,ca,grain,vig,sat,expo,flash,hk,dof,red,stat,lid,warp,hands,asp;uniform sampler2D sil;
float hnd(vec2 c,float s){vec2 p=vec2((c.x*s+.62-hands*.58)/.62,(c.y-.10)*1.0);float a=(1.05-.35*hands);p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;vec2 q=vec2(p.x*1.15+.5,p.y*.80+.62);if(q.x<.01||q.x>.99||q.y>.99)return 0.;q.y=max(q.y,.012);return smoothstep(.40,.60,texture(sil,vec2((2.+q.x)*.25,1.-(2.+1.-q.y)/3.)).r);}
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 film(vec3 c){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(b*c,0.,1.);}
void main(){vec2 c=u-.5;float r=dot(c,c);vec2 q=u;q+=c*r*warp*(.5+.5*sin(time*3.));float bn=stat*step(.88,h(vec2(floor(u.y*44.),floor(time*15.))));q.x+=bn*(h(vec2(floor(u.y*90.),floor(time*30.)))-.5)*.10;
 vec2 k=c*(.0022+ca*.02+stat*.01)*r*4.;vec3 m=vec3(texture(t,q+k).r,texture(t,q).g,texture(t,q-k).b);
 if(dof>0.){float s=dof*smoothstep(.05,.30,r);vec3 a=m;for(int i=0;i<12;i++){float w=float(i)*2.4;a+=texture(t,q+vec2(cos(w),sin(w))*sqrt(float(i)+.5)*px*s*5.5).rgb;}m=mix(m,a/13.,min(s*3.,1.));}
 vec3 bl=texture(b0,q).rgb*.5+texture(b1,q).rgb*.3+texture(b2,q).rgb*.2;m+=bl*.55;if(hk>0.)m+=vec3(1.,.87,.68)*hk*.25*(texture(hz,q+hp).r+texture(hz,q-hp).r+texture(hz,q+vec2(hp.x,-hp.y)).r+texture(hz,q+vec2(-hp.x,hp.y)).r);
 m*=expo;m=film(m*1.35);float l=dot(m,vec3(.3,.59,.11));m=mix(vec3(l),m,sat);m=mix(m,vec3(l*1.25,l*.12,l*.08),red);m*=1.-vig*smoothstep(.10,.60,r)*.62;m=mix(m,m*vec3(.95,1.,1.05)+vec3(.0,.0012,.0024),1.-smoothstep(0.,.35,l));m=mix(m*12.92,1.055*pow(max(m,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,m));
 float n=h(gl_FragCoord.xy*.731+fract(time*7.)*vec2(371.,917.))+h(gl_FragCoord.xy*.37+fract(time*5.)*vec2(171.,417.))-1.;m+=n*.032*grain*(1.-l*.7);m=mix(m,vec3(h(floor(gl_FragCoord.xy/2.)+fract(time)*99.)*.8),stat*stat*.8);m+=flash;
 float e=abs(c.y)*2.+(1.-pow(abs(c.x)*2.,2.))*-.18+.18;m*=1.-smoothstep(1.-lid*1.25-.10,1.-lid*1.25+.02,e)*step(.001,lid);if(hands>0.){vec2 z=vec2(c.x*max(asp,1.),c.y/min(asp,1.)*1.);float k=max(hnd(z,1.),hnd(z,-1.));m*=1.-k*.985;m*=1.-smoothstep(.75,1.,hands);}o=vec4(m*(1.-fade),1.);}`,{t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},hz:{value:hz.texture},sil:U.sil,asp:{value:1},px:{value:new THREE.Vector2()},hp:{value:new THREE.Vector2()},time:U.time,...Object.fromEntries(['fade','ca','grain','vig','sat','expo','flash','hk','dof','red','stat','lid','warp','hands'].map(k=>[k,{value:0}]))});
export let W=1,H=1;export const Q={v:store.get('q',PHONE?.85:1),slow:0};
export function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,PHONE?2:1.5),s=d*Q.v*Math.min(1,(PHONE?1250:1920)/(Math.max(W,H)*d));R.setPixelRatio(1);R.setSize(Math.round(W*d),Math.round(H*d),false);main.setSize(Math.max(2,W*s|0),Math.max(2,H*s|0));let a=main.width>>1,b=main.height>>1;for(const p of B){a=Math.max(2,a>>1);b=Math.max(2,b>>1);p[0].setSize(a,b);p[1].setSize(a,b);}hz.setSize(B[0][0].width,B[0][0].height);cam.aspect=W/H;cam.fov=W>H?66:78;cam.updateProjectionMatrix();}
addEventListener('resize',size);size();
const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,oc);};
export function draw(t){U.time.value=t%3600;cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();drawTorch();R.setRenderTarget(main);R.clear();R.render(scene,cam);const u=blur.uniforms;let src=main.texture;
 for(let i=0;i<3;i++){const[p,q]=B[i];u.t.value=src;u.d.value.set(1/p.width,0);u.cut.value=i?0:.55;pass(blur,p);u.t.value=p.texture;u.d.value.set(0,1/p.height);u.cut.value=0;pass(blur,q);src=q.texture;}
 const hk=torch.k*FX.haze*.05*torch.pow/15;if(hk>.002){const T=Math.tan(cam.fov*Math.PI/360);haze.uniforms.fv.value.set(T*cam.aspect,T);pass(haze,hz);}
 const o=out.uniforms;o.t.value=main.texture;for(let i=0;i<3;i++)o['b'+i].value=B[i][1].texture;o.asp.value=W/H;o.px.value.set(1/main.width,1/main.height);o.hp.value.set(.5/hz.width,.5/hz.height);for(const k of['fade','ca','grain','vig','sat','dof','red','stat','lid','warp','hands'])o[k].value=FX[k];o.flash.value=opt.flash?FX.flash:FX.flash*.2;o.hk.value=hk>.002?hk:0;o.expo.value=FX.expo*[.75,1,1.35][opt.bright]*1.6;pass(out,null);}
export function pace(dt){if(document.hidden||window.__manual)return;Q.slow=lerp(Q.slow||dt,dt,.02);if(Q.slow>.030&&Q.v>.5){Q.v-=.1;Q.slow=.02;size();store.set('q',Q.v);}}
