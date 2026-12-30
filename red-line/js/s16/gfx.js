// Stop sixteen: a moon behind you on the way down, six lamps under a rock, and one sunrise, worked out ahead of time
import * as THREE from 'three';
import {ground as GRD} from '../nav.js';import {$,clamp,lerp,PHONE,opt,store} from '../util.js';import {dry,LAMP,P1,P2,ROAD} from './place.js';
export {THREE};
const cv=$('c');export const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=true;R.setClearColor(0,1);
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,220);
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),V4=(x=0,y=0,z=0,w=0)=>new THREE.Vector4(x,y,z,w);
export const MOON=V3(-.42,.66,.50).normalize(),SUN=V3(.62,.34,.55).normalize();
const depthT=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);depthT.compareFunction=THREE.LessEqualCompare;depthT.minFilter=depthT.magFilter=THREE.LinearFilter;
const SH=PHONE?1024:2048;export const shRT=new THREE.WebGLRenderTarget(SH,SH,{depthTexture:depthT,type:THREE.UnsignedByteType});R.initRenderTarget(shRT);
// kM moon, kH the truck's headlights. t.. the light that throws shadows: lan 0 flashlight, 1 lantern, 2 what comes down the line. h.. the other light
export const U={LQ:{value:[0,1,2].map(()=>new THREE.Vector4(0,-99,0,0))},kF:{value:0},fro:{value:0},WL:{value:-99},kD:{value:V3(0,0,0)},kDs:{value:V3(0,0,0)},MXD:{value:1},gD:{value:null},LK:{value:[0,0,0,0,0,0]},kM:{value:V3(0,0,0)},kH:{value:V3(0,0,0)},MX:{value:V3(1,1,1)},gM:{value:null},gH:{value:null},gA_:{value:null},grunge:{value:null},time:{value:0},
 tP:{value:V3(0,0,0)},tD:{value:V3(0,0,-1)},tI:{value:0},tC:{value:V3(1,.90,.74)},tM:{value:new THREE.Matrix4()},tS:{value:depthT},lan:{value:0},bP:{value:V3(0,0,0)},bC:{value:V3(0,0,0)},
 hP:{value:V3(0,-50,0)},hC:{value:V3(0,0,0)},hG:{value:1},gA:{value:V4()},gB:{value:V4()},gC:{value:V4()},mirr:{value:0},mk:{value:0},kL:{value:V3(0,0,0)},amb:{value:.004},fogK:{value:.010},uCup:{value:0},cupD:{value:V3(0,0,-1)},heldF:{value:V4()},veil:{value:0},GO:{value:[0,1,2,3,4,5,6].map(()=>new THREE.Vector4(0,0,-9,1))}};
const COMMON=`precision highp float;precision highp sampler2DShadow;
uniform vec3 kM,kH,MX,cameraPosition,tP,tD,tC,bP,bC,hP,hC;uniform sampler2D grunge;uniform float time,amb,fogK,tI,lan,hG,veil;uniform mat4 tM;uniform sampler2DShadow tS;uniform vec4 gA,gB,gC;uniform float mirr;uniform vec3 kL,kD,kDs;uniform float LK[6],MXD;uniform float WL,kF,fro;uniform vec4 LQ[3];
const vec3 LP[6]=vec3[6](${LAMP.map(l=>`vec3(${l.map(v=>v.toFixed(3))})`).join(',')});const vec3 DD=vec3(${SUN.toArray().map(v=>v.toFixed(5))});
const vec3 MD=vec3(${MOON.toArray().map(v=>v.toFixed(5))});
float sq(float x){return x*x;}
vec2 guv(vec2 p){return vec2((p.x+60.)/120.,1.-(p.y+60.)/120.);}
// 1 inside a house
float bx(vec3 p,vec4 b,float y0,float y1){vec2 a=abs(p.xz-b.xy)-b.zw;return step(max(a.x,a.y),0.)*step(y0,p.y)*step(p.y,y1);}
float inside(vec3 p){vec2 a=abs(p.xz-vec2(-9.05,-34.8))-vec2(12.6,5.6);float d=max(a.x,a.y);return smoothstep(0.,-3.2,d)*step(p.y,-1.6);}
const float LW[6]=float[6](.86,.86,.86,.66,.66,.66);
float bank(vec3 p){return LK[0];}
// the lamp nearest to a spot, and how far up it is
vec4 lampAt(vec3 p){int k=0;float b=1e9;for(int i=0;i<6;i++){vec3 d=p-LP[i];float q=dot(d,d);if(q<b){b=q;k=i;}}return vec4(LP[k],bank(p)*LW[k]);}
float room(vec3 p){return 1.;}
float cap(vec3 p,vec3 l,vec4 A,vec4 B){if(A.w<=0.)return 1.;vec3 d1=l-p,d2=B.xyz-A.xyz,r=p-A.xyz;float a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r),c=dot(d1,r),b=dot(d1,d2),dn=a*e-b*b;float s=dn>1e-5?clamp((b*f-c*e)/dn,0.,1.):0.;float t=clamp((b*s+f)/e,0.,1.);s=clamp((b*t-c)/a,0.,1.);float d=length(p+d1*s-(A.xyz+d2*t));float w=.02+.10*s;float R_=A.w*(t>.93?.62:1.);return mix(1.,smoothstep(R_-w,R_+w,d),smoothstep(.005,.03,s)*(1.-smoothstep(.9,.99,s)));}
// how much of a small light hangs in the damp air between the eye and a thing
float hang(vec3 ro,vec3 rd,float d,vec3 l){vec3 q=l-ro;float b=dot(q,rd),h=sqrt(max(dot(q,q)-b*b,0.)+.012);return (atan((d-b)/h)+atan(b/h))/h;}
vec3 lamps(vec3 ro,vec3 rd,float d){vec3 c=hC*hG*.0065*min(hang(ro,rd,d,hP),14.);if(lan>.5&&lan<1.5&&tI>0.)c+=tC*tI*.00012*min(hang(ro,rd,d,tP),9.);return c;}
vec3 fogc(vec3 v){float m=max(dot(v,MD),0.),q=max(dot(v,DD),0.),y=max(v.y,0.);return kM*(vec3(.016,.022,.034)*(1.-.75*smoothstep(0.,.6,y))+vec3(.03,.034,.038)*pow(m,6.))+kF*vec3(.062,.068,.074)*exp(-y*2.2)+kD*(vec3(.34,.42,.54)*(1.-.35*y)+vec3(.62,.36,.20)*pow(q,2.5)*(1.-.5*y)+vec3(1.5,.86,.42)*pow(q,14.)+vec3(3.2,2.,1.1)*pow(q,160.));}
vec3 air(vec3 c,vec3 p){vec3 v=p-cameraPosition;float d=length(v);v/=d;float f=1.-exp(-max(d-1.5,0.)*fogK*(.7+.6*exp(-max(p.y+8.,0.)*.2)));f*=1.-inside(p)*.93;if(!(dot(c,c)<4e3))c=vec3(0.);return mix(c,fogc(v),f);}
float D_(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
float V_(float nl,float nv,float r){float k=(r+1.);k=k*k*.125;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
float specB(vec3 n,vec3 v,vec3 l,float r,out float hv){vec3 h=normalize(v+l);hv=max(dot(h,v),0.);return D_(max(dot(n,h),0.),r)*V_(max(dot(n,l),.001),max(dot(n,v),.02),r);}
vec3 fres(vec3 f,float c){return f+(1.-f)*pow(1.-c,5.);}
float torchSh(vec3 p,vec3 n){vec4 q=tM*vec4(p+n*(lan>.5?.02:.012),1.);float o_=lan>.5&&lan<1.5?1.:0.;if(q.w<=0.)return o_;vec3 s=q.xyz/q.w;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return o_;float r=0.;float px=1.6/float(${SH});s.z-=lan>.5?.0009:.00035;
 ${PHONE?'for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))*2.-1.;r+=texture(tS,vec3(s.xy+o*px*.6,s.z));}return r*.25;':'for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)r+=texture(tS,vec3(s.xy+vec2(i,j)*px*.8,s.z));return r/9.;'}}
float cookie(float c){float a=acos(clamp(c,-1.,1.))/.50;if(a>1.)return 0.;return .12*(1.-smoothstep(.80,1.,a))+.34*(1.-smoothstep(.30,.86,a))+.62*exp(-a*a*15.)+.05*exp(-pow((a-.56)/.05,2.));}
uniform vec2 cage;uniform float uCup;uniform vec3 cupD;
// what the lantern's own frame keeps back: the oil pot below, the lid above, six thin wires. d points away from the lantern
float frame(vec3 d){return smoothstep(-1.,-.80,d.y)*(1.-uCup*.72*smoothstep(-.35,.55,dot(d,cupD)));}
float beamK(vec3 L){return lan<.5?cookie(dot(-L,tD)):lan<1.5?frame(-L):.05*smoothstep(.55,.8,dot(-L,tD))+.55*smoothstep(.88,.97,dot(-L,tD))+1.8*smoothstep(.965,.998,dot(-L,tD));}
float fallK(float d){return lan<.5?.9+d*d:lan<1.5?.95+d*d:26.+d*d*.10;}
void torch(vec3 p,vec3 ng,vec3 n,vec3 v,float r,vec3 f0,float ao,inout vec3 df,inout vec3 sp){
 if(tI>0.){vec3 L=tP-p;float d=length(L);L/=d;float g=dot(n,L);float c=beamK(L);if(c>0.&&dot(ng,L)>0.){float s=torchSh(p,ng);vec3 e=tC*(tI*c*s/fallK(d));df+=e*max(g,0.);float hv;float b=specB(n,v,L,max(r,.09),hv);sp+=min(e*b*max(g,0.)*fres(f0,hv)*3.14,vec3(12.));}if(lan>.5&&lan<1.5)df+=tC*tI*.035*ao/(.5+d*d)*(.6+.4*n.y);}
 {vec3 L=bP-p;float d2=dot(L,L);L*=inversesqrt(d2+1e-4);df+=bC*(.35+.65*max(dot(n,L)*.6+.4,0.))/(1.1+d2)*ao;}
 for(int i=0;i<3;i++){if(LQ[i].w<=0.)continue;vec3 L=LQ[i].xyz-p;float d2=dot(L,L);if(d2>120.)continue;L*=inversesqrt(d2+1e-4);float g=max(dot(n,L),0.);vec3 e=vec3(1.,.70,.40)*LQ[i].w*(1.-smoothstep(60.,120.,d2))*mix(.03,1.,1.-abs(inside(p)-inside(LQ[i].xyz)))/(.22+d2);df+=e*(g*smoothstep(-.02,.06,dot(ng,L))+.05*ao);float hv;sp+=min(e*specB(n,v,L,max(r,.2),hv)*g*fres(f0,hv)*3.14,vec3(2.));}
 if(hC.r>0.){vec3 L=hP-p;float d2=dot(L,L);L*=inversesqrt(d2);float g=max(dot(n,L),0.);vec3 e=hC*mix(1.,.03,abs(inside(p)-inside(hP)))*cap(p,hP,gA,gB)*smoothstep(-.02,.06,dot(ng,L))/(1.2+d2*.06);df+=e*g+hC*.03*ao/(1.+d2);float hv;float b=specB(n,v,L,max(r,.12),hv);sp+=min(e*b*g*fres(f0,hv)*3.14,vec3(8.));}}
vec3 refl(vec3 n,vec3 v,float r,vec3 f0,float ao){vec3 d=reflect(-v,n);float m=max(dot(d,MD),0.);vec3 q=kM*mix(vec3(.010,.012,.014),vec3(.030,.042,.066)+vec3(.35,.38,.42)*pow(m,mix(24.,4.,r)),smoothstep(-.2-r*.3,.25+r*.3,d.y));float nv=max(dot(n,v),0.);vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 z=r*c0+c1;float a4=min(z.x*z.x,exp2(-9.28*nv))*z.x+z.y;vec2 ab=vec2(-1.04,1.04)*a4+z.zw;{float k=max(dot(d,DD),0.);q+=kD*(vec3(.40,.46,.54)+vec3(1.4,.8,.4)*pow(k,mix(20.,3.,r)));}return q*(f0*ab.x+ab.y)*ao*ao;}
// the lamps in the rooms for things that move; and how much of them an arm keeps off the wall
float armSh(vec3 p,vec3 L){return cap(p,L,gA,gB)*cap(p,L,vec4(gB.xyz,gA.w*.72),gC);}
void lampD(vec3 p,vec3 n,vec3 v,float r,vec3 f0,float ao,inout vec3 df,inout vec3 sp){df+=kD*(vec3(.28,.33,.40)*(.6+.4*n.y))*ao+kDs*max(dot(n,DD),0.)*ao*(1.-inside(p));vec4 l=lampAt(p);if(l.w<=0.)return;vec3 L=l.xyz-p;float d2=dot(L,L);L*=inversesqrt(d2);vec3 e=kL*l.w*mix(.004,.6,inside(p))/(.18+d2);df+=e*(max(dot(n,L),0.)+.20*ao);float hv;sp+=min(e*specB(n,v,L,max(r,.24),hv)*max(dot(n,L),0.)*fres(f0,hv)*3.14,vec3(.30));}
// light worked out ahead of time: m moon and sky, h the lamps, d the sunrise
void still(vec3 p,vec3 ng,vec3 n,vec3 v,float r,vec3 f0,float ao,float m,float h,float d,inout vec3 df,inout vec3 sp){float hv;
 if(kM.r>0.){if(gA.w>0.&&inside(p)<.5)m*=mix(.40,1.,cap(p+ng*.02,p+MD*9.,gA,gB));float gl=max(dot(ng,MD),0.),nl=max(dot(n,MD),0.);float vis=clamp((m-.24*ao)/(gl*.8+.05),0.,1.)*smoothstep(.0,.08,gl);
 vec3 k=mix(vec3(.76,.90,1.12),vec3(1.02,1.,.95),vis);df+=kM*k*m*mix(1.,clamp((nl+.12)/(gl+.12),.2,2.2),vis*.8);float b=specB(n,v,MD,max(r,.16),hv);sp+=min(kM*vec3(1.04,1.,.94)*m*b*nl/max(gl,.12)*vis*3.14*fres(f0,hv),kM*.55)*(1.-.8*inside(p));}
 if(kD.r>0.){df+=kD*inside(p)*(min(h,1.6)*1.6+.13*ao);float gl=max(dot(ng,DD),0.),nl=max(dot(n,DD),0.),vis=clamp((d-.30*ao)/(gl+.04),0.,1.)*smoothstep(.0,.06,gl);{float q=inside(p);vis*=1.-.97*q;d=mix(d,min(d*1.6,.20),q);}df+=mix(kD*vec3(.80,.94,1.12),kDs,vis)*d*mix(1.,clamp((nl+.12)/(gl+.12),.2,2.2),vis);float b=specB(n,v,DD,max(r,.16),hv);sp+=min(kDs*d*b*nl/max(gl,.12)*vis*3.14*fres(f0,hv),vec3(5.))*(1.-.95*inside(p));}
 {vec4 la=lampAt(p);if(la.w>0.){vec3 kk=kL*bank(p);vec3 L=normalize(la.xyz-p);float g=max(dot(ng,L),0.),q=max(dot(n,L),0.);df+=kk*h*mix(1.,clamp((q+.12)/(g+.12),.2,2.),.6);float b2=specB(n,v,L,max(r,.12),hv);sp+=min(kk*h*b2*q/max(g,.15)*2.*fres(f0,hv),vec3(6.)*h)*smoothstep(.10,.3,r);}}}
`;
export const COMMONX=COMMON;
export const NMAPX=`vec3 bump(vec3 n,vec3 p,vec2 u,vec2 m){vec3 q0=dFdx(p),q1=dFdy(p);vec2 s0=dFdx(u),s1=dFdy(u);vec3 q1p=cross(q1,n),q0p=cross(n,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float d=max(dot(T,T),dot(B,B));float s=d<1e-12?0.:inversesqrt(d);return normalize(T*(m.x*s)+B*(m.y*s)+n*sqrt(max(.04,1.-dot(m,m))));}
`;
const VS=`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in vec2 uv;in vec4 color,lt;uniform vec4 uvR;uniform float cm;out vec3 vP,vN,vC,vO;out vec4 vL;out vec2 vUv;out float vR;
void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vO=position;vN=mat3(modelMatrix)*normal+1e-6;vUv=uvR.xy+uv*uvR.zw;vC=color.rgb*color.rgb*cm;vR=color.a;vL=lt;gl_Position=projectionMatrix*viewMatrix*w;}`;
const GFS=COMMON+NMAPX+`uniform vec4 GO[7];uniform sampler2D gM,gH,gA_,gD,sand,sand_n,litter,litter_n;in vec3 vP,vN,vC;in vec4 vL;in vec2 vUv;in float vR;out vec4 o;
vec2 h22(vec2 p){vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));a+=dot(a,a.yzx+33.33);return fract((a.xx+a.yz)*a.zy);}
// crushed stone: x how high, yz which way it leans, w its shade
vec4 stones(vec2 p){vec2 c=floor(p),f=fract(p);float b=9.,b2=9.;vec2 q=vec2(0.),id=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r_=h22(c+g),d=g+.5+(r_-.5)*.85-f;float l=dot(d,d);if(l<b){b2=b;b=l;q=d;id=r_;}else if(l<b2)b2=l;}float e=sqrt(b2)-sqrt(b);return vec4(smoothstep(0.,.32,e),q*1.6+(id-.5)*.9,id.x);}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);vec2 P=vP.xz;float D=length(cameraPosition-vP);vec4 g=texture(grunge,P*.043),g2=texture(grunge,P*.31+.2),g3=texture(grunge,P*1.7);float jn=(g2.r-.5)+(g3.r-.5)*.4;
 vec3 b=texture(litter,P*.55).rgb,bn=texture(litter_n,P*.55).xyz,b2=texture(litter,mat2(.8,-.6,.6,.8)*P*.21).rgb;b*=b;b=mix(vec3(dot(b,vec3(.33))),b,.60)*vec3(.74,.61,.47)*(.45+1.5*dot(b2*b2,vec3(.33))+.5*g.r);vec2 lm=bn.xy*2.-1.;float r=.90;
 // the way down, one person wide; a gravel road with two ruts; and under the rock dry sand that somebody rakes
 float pd=9.;pd=min(pd,seg(P,vec2(3.60,24.00),vec2(1.60,21.00)));pd=min(pd,seg(P,vec2(1.60,21.00),vec2(0.35,17.50)));pd=min(pd,seg(P,vec2(0.35,17.50),vec2(-0.50,12.00)));pd=min(pd,seg(P,vec2(-0.50,12.00),vec2(-3.30,5.00)));pd=min(pd,seg(P,vec2(-3.30,5.00),vec2(0.70,-2.00)));pd=min(pd,seg(P,vec2(0.70,-2.00),vec2(3.30,-9.00)));pd=min(pd,seg(P,vec2(3.30,-9.00),vec2(-0.70,-15.50)));pd=min(pd,seg(P,vec2(-0.70,-15.50),vec2(1.90,-22.00)));pd=min(pd,seg(P,vec2(1.90,-22.00),vec2(4.60,-27.00)));pd=min(pd,seg(P,vec2(4.60,-27.00),vec2(3.40,-31.20)));pd=min(pd,seg(P,vec2(3.40,-31.20),vec2(0.80,-34.25)));pd=min(pd,seg(P,vec2(0.80,-34.25),vec2(-13.60,-34.25)));pd=min(pd,seg(P,vec2(-13.60,-34.25),vec2(-16.40,-33.60)));float rd=99.;rd=min(rd,seg(P,vec2(-64.00,29.40),vec2(-20.00,27.60)));rd=min(rd,seg(P,vec2(-20.00,27.60),vec2(4.00,26.60)));rd=min(rd,seg(P,vec2(4.00,26.60),vec2(28.00,28.00)));rd=min(rd,seg(P,vec2(28.00,28.00),vec2(64.00,31.00)));
 float yd;{vec2 q=abs(P-vec2(-9.05,-34.6))-vec2(12.2,4.9);yd=max(q.x,q.y)+jn*.9;}float swept=1.-smoothstep(-1.2,.8,yd);
 float shore=1.-smoothstep(2.7,3.9,rd+jn*1.2);float ruts=exp(-pow((abs(rd)-.80)/.30,2.));{float po=length((P-vec2(3.2,23.6))*vec2(.8,1.))-3.2+jn;shore=max(shore,.8*(1.-smoothstep(-.6,.9,po)));}
 float tr=(1.-smoothstep(.26,.95,pd+jn*.6))*(1.-shore);tr=max(tr,swept);
 vec3 a=texture(sand,P*.42).rgb,an=texture(sand_n,P*.42).xyz;a*=a;a=mix(vec3(dot(a,vec3(.33))),a,.6);
 vec3 dirt=a*mix(vec3(.60,.49,.38),vec3(.95,.80,.62),swept)*(.7+.7*g2.g)*mix(1.,.8,swept);float cov=smoothstep(.25,.65,tr+(g3.b-.5)*.5);vec3 alb=mix(b,dirt,cov*.88);vec2 m=mix(lm,an.xy*2.-1.,cov);
 // a broom has been over the yard: long shallow strokes, all one way then all another
 if(swept>.01){float a0=1.57+.10*sin(P.x*.5)+.07*sin(P.y*1.1),t0=P.x*cos(a0)+P.y*sin(a0);float w0=sin(t0*62.+g3.r*2.)*.5+.5,w1=texture(grunge,vec2(t0*2.3,(P.y*cos(a0)-P.x*sin(a0))*.16)).r;float fd=swept*(1.-smoothstep(4.,13.,D));alb*=1.+fd*((w0-.5)*.10+(w1-.5)*.55);m+=vec2(cos(a0),-sin(a0))*(cos(t0*62.+g3.r*2.)*.34+(w1-.5)*.35)*fd;}
 // moss where nobody goes
 {float ms=smoothstep(.56,.70,g.g*.6+g2.b*.4)*(1.-cov)*(1.-swept)*(1.-shore);alb=mix(alb,vec3(.060,.085,.028)*(.6+.9*g3.g),ms*.55);}
 if(shore>.01){float fd=1.-smoothstep(4.,15.,D);vec4 s1=fd>0.?stones(P*9.):vec4(.6,0.,0.,.5),s2=fd>0.?stones(P*23.+7.):vec4(.6,0.,0.,.5);float big=smoothstep(.55,.72,s1.w+.15*g2.g);vec4 s=mix(s2,s1,big);s=mix(vec4(.62,0.,0.,.5),s,fd);vec3 st=mix(vec3(.20,.185,.16),vec3(.30,.25,.19),fract(s.w*7.))*(.45+.9*s.w)*(.35+.65*s.x);st=mix(st,a*vec3(.62,.55,.46),smoothstep(.45,.75,g2.g)*.8);
  float wt=0.;st*=1.-.35*ruts;st=mix(st,b*.8,(1.-smoothstep(.0,.42,rd))*.6);alb=mix(alb,st,shore);m=mix(m,s.yz*fd*.75,shore);r=mix(r,mix(.86,.30,wt),shore);}
 // frost, thickest on what lies loose and looks at the sky
 if(fro>0.){float f=smoothstep(.62-.42*fro,1.05-.30*fro,texture(grunge,P*.9+.4).r*.42+g2.r*.48+.25*bn.z)*(1.-.75*shore);alb=mix(alb,vec3(.50,.54,.58),f*.42*min(fro*1.4,1.));r=mix(r,.62,f);}
 vec3 n=normalize(vec3(m.x*.8,1.,-m.y*.8)+vec3(ng.x,0.,ng.z)/max(ng.y,.3));vec2 q=vUv;float M_=sq(texture(gM,q).r)*MX.x,H_=sq(texture(gH,q).r)*MX.y,ao=sq(texture(gA_,q).r),D_1=sq(texture(gD,q).r)*MXD;for(int i=0;i<4;i++){if(GO[i].z<0.)continue;vec2 d=P-GO[i].xy;float b_=1.-.6*exp(-dot(d,d)*7.);ao*=b_;M_*=mix(1.,b_,.75);}
 float cav=mix(.5,1.,smoothstep(.35,.95,n.y));vec3 f0=vec3(.035),df=vec3(0.),sp=vec3(0.);still(vP,ng,n,v,r,f0,ao,M_,H_,D_1,df,sp);sp=min(sp,vec3(.028));torch(vP,ng,n,v,r,f0,ao,df,sp);df+=amb*ao*vec3(.55,.75,1.);df*=cav;o=vec4(air(alb*df+sp+refl(n,v,r,f0,ao*.7),vP),1.);}`;
const FS=COMMON+NMAPX+`uniform sampler2D map,nrm;uniform float metal,bumpK,wear,dyn,shade;uniform vec3 emitC;uniform vec4 heldF;in vec3 vP,vN,vC,vO;in vec4 vL;in vec2 vUv;in float vR;out vec4 o;uniform vec4 GO[7];
void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng;float r=clamp(vR,0.,1.);vec3 alb=clamp(vC,0.,1.);
#ifdef SCR
 vec2 w_=abs(fract(vUv*180.)-.5);float fw=max(fwidth(vUv.x),fwidth(vUv.y))*180.;float al=mix(step(.36,max(w_.x,w_.y)),.44,smoothstep(.25,.7,fw));if(al<.05)discard;alb=vec3(.05,.052,.05);
#endif
#ifdef ROCK
 // stone keeps its grain whichever way a face looks: three flat projections, and the thin beds the water left in it
 {vec3 w=pow(abs(ng),vec3(5.));w/=w.x+w.y+w.z;vec2 ux=vP.zy*.62,uy=vP.xz*.62,uz=vP.xy*.62;vec3 c=texture(map,ux).rgb*w.x+texture(map,uy).rgb*w.y+texture(map,uz).rgb*w.z;c=mix(vec3(dot(c,vec3(.33))),c,.55);
 vec3 mx=texture(nrm,ux*1.7).xyz*2.-1.,my=texture(nrm,uy*1.7).xyz*2.-1.,mz=texture(nrm,uz*1.7).xyz*2.-1.;vec3 d=vec3(0.,mx.y,mx.x)*w.x+vec3(my.x,0.,my.y)*w.y+vec3(mz.x,mz.y,0.)*w.z;
 float al_=(vP.x*.8+vP.z*.6),wv=(texture(grunge,vP.xz*.05).r-.5)*.35,yb=vP.y+wv;float b0=texture(grunge,vec2(al_*.045,yb*.62)).r,b1=texture(grunge,vec2(al_*.045,(yb+.02)*.62)).r,f0_=texture(grunge,vec2(al_*.11+.3,yb*1.9)).g;float up=1.-w.y;
 n=normalize(ng+d*1.35+vec3(0.,(b0-b1)*2.*up,0.));float cr=smoothstep(.40,.30,b0)*up;c*=(.86+.28*b0+.14*(f0_-.5))*(1.-.22*cr);float l_=texture(grunge,vP.xz*.55+vP.y*.4).b;alb=mix(alb,vec3(dot(alb,vec3(.33))),.25)*c*c*1.9*(.8+.4*l_);r=clamp(r+(b0-.5)*.2,.3,1.);}
#elif defined(MAP)
 vec4 t=texture(map,vUv);
 #ifdef LEAF
 float aa=clamp((t.a-.38)/max(fwidth(t.a),.05)+.5,0.,1.);if(aa<.03)discard;n=normalize(ng*.6+v*.5);
 #endif
alb*=t.rgb*t.rgb*(t.rgb*.305+.695);
 #ifdef NRM
 vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.)*bumpK);r=clamp(r+(m.z-textureLod(nrm,vUv,20.).z)*1.1,.06,1.);
 #endif
#endif
#ifdef WOOD
 if(dyn<.5){float l=dot(alb,vec3(.33));alb=mix(alb,vec3(l)*vec3(1.05,1.08,1.08),WOOD);}
#endif
 float ao=dyn>.5?1.:sq(clamp(vL.b,0.,1.));
#ifdef ROCK
 ao=mix(ao,smoothstep(.0,1.,ao),.35)*.85+.10;
#endif
vec3 an=abs(ng),W=dyn>.5?vO/12000.:vP;vec2 wu=an.y>.6?W.xz:(an.x>.6?W.zy:W.xy);vec4 g=texture(grunge,wu*.31+.13),g2=texture(grunge,wu*1.27);
 if(wear>0.){alb*=mix(1.,.62+.62*g.r,.75*wear);r=clamp(r+(g.r-.5)*.22*wear+(g2.b-.4)*.12*wear,.05,1.);if(dyn<.5){float dirt=(1.-smoothstep(.1,.75,ao))*(.35+.65*g2.r);alb*=mix(vec3(1.),vec3(.42,.36,.30),dirt*.6*wear);}}
 if(fro>0.&&ng.y>.25){float f=smoothstep(.60-.40*fro,1.05-.30*fro,g2.g*.6+g.r*.5)*smoothstep(.25,.7,ng.y)*(1.-inside(vP))*smoothstep(.2,.6,sq(vL.b))*(1.-step(.5,dyn));alb=mix(alb,vec3(.50,.54,.58),f*.65);}
 vec3 f0=mix(vec3(.04),alb,metal),da=alb*(1.-metal*.75),df=vec3(0.),sp=vec3(0.);
 {vec3 nx=dFdx(n),ny=dFdy(n);r=sqrt(clamp(r*r+min(.8*(dot(nx,nx)+dot(ny,ny)),.45),0.,1.));}if(dyn<.5)still(vP,ng,n,v,r,f0,ao,sq(clamp(vL.r,0.,1.))*MX.x,sq(clamp(vL.g,0.,1.))*MX.y,sq(clamp(vL.a,0.,1.))*MXD,df,sp);else{float q=max(dot(n,MD),0.);df+=kM*shade*(q+vec3(.07,.10,.14)*(.6+.4*n.y));float hv;sp+=min(kM*shade*q*specB(n,v,MD,max(r,.2),hv)*3.14*fres(f0,hv),vec3(.35));}
 if(dyn<.5&&ng.y>.7)for(int i=0;i<4;i++){if(GO[i].z<0.||abs(vP.y-GO[i].w)>.3)continue;vec2 d=vP.xz-GO[i].xy;df*=1.-.62*exp(-dot(d,d)*9.);}
 if(dyn>.5)lampD(vP,n,v,r,f0,1.,df,sp);torch(vP,ng,n,v,r,f0,ao,df,sp);if(dyn>.5)sp=min(sp,vec3(.05)+f0*.30);
#ifdef CANV
 if(LK[0]>0.){float g_=0.;for(int i=0;i<3;i++){vec3 L=LP[i]-vP;g_+=1./(.7+dot(L,L));}df+=vec3(1.,.66,.34)*LK[0]*g_*1.7;}
#endif
df+=amb*ao*vec3(.55,.75,1.);
 if(heldF.w>0.){float q=heldF.w*exp(-dot(vP-heldF.xyz,vP-heldF.xyz)*30.);float gg=max(dot(n,normalize(v+vec3(0.,.55,0.))),0.);df+=q*vec3(1.,.90,.76)*(.10+.62*gg);sp+=q*f0*pow(gg,24.)*2.2*(dyn>.5?.5:1.);}
 o=vec4(air(da*df+sp+refl(n,v,r,f0,ao)*(dyn>.5?shade:1.)*(1.-.9*inside(vP))+emitC,vP),1.);
#ifdef LEAF
 o.a=aa;
#endif
#ifdef SCR
 o.a=al;
#endif
}`;
// ---- loading
const TL=new THREE.TextureLoader();export const tex=(f,wrap=true,flip=true)=>new Promise((ok,no)=>TL.load(f,t=>{t.flipY=flip;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=PHONE?4:8;t.colorSpace=THREE.NoColorSpace;ok(t);},undefined,()=>no(new Error('missing '+f))));
export const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
export const TX={};const NM=[['a/',['plank','stone','woven','bark','litter','hewn','quilt']],['s13/',['rock']],['s3/',['tie','straw']],['s4/',['clap']],['s9/',['sand']]];export const LOOSE={},STAT=[];export let ATLAS={};
const none={value:V3(0,0,0)};
export function statMat(m,o={}){const D={};const mp=o.map||TX[m];if(mp)D.MAP=1;if(o.nrm||TX[m+'_n'])D.NRM=1;if(m==='leaf')D.LEAF=1;if((m==='plank'||m==='tie'||m==='bark'||m==='hewn')&&o.wood)D.WOOD=o.wood.toFixed(2);if(m==='scr')D.SCR=1;if(m==='canvas')D.CANV=1;if(m==='rock')D.ROCK=1;return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,defines:D,side:o.dyn||m==='leaf'||m==='scr'||m==='straw'?THREE.DoubleSide:THREE.FrontSide,alphaToCoverage:m==='leaf',transparent:m==='scr',depthWrite:m!=='scr',uniforms:{...U,cage,map:{value:mp||null},nrm:{value:o.nrm||TX[m+'_n']||null},metal:{value:o.metal??(m==='metal'?1:0)},bumpK:{value:({rock:1.5,tie:1.15,hewn:1.35,quilt:1.2,woven:1.3,mud:1.3}[m]||1)},wear:{value:o.wear??({metal:.6,print:.35,plain:.4,leaf:0,scr:0,woven:.4,bead:.6}[m]??.8)},dyn:{value:o.dyn?1:0},shade:{value:o.shade??.8},emitC:o.emit||none,uvR:{value:V4()},cm:{value:1}}});}
export const cage={value:new THREE.Vector2()};export const dynMat=(m,o={})=>statMat(m,{...o,dyn:1});
// old window glass: a film of dust, the lamp behind it, and the sky in it
function paneMat(emit){return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,transparent:true,depthWrite:false,vertexShader:VS,fragmentShader:COMMON+`uniform vec3 emitC;in vec3 vP,vN;out vec4 o;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec2 q=abs(ng.x)>.5?vP.zy:vP.xy;vec4 g=texture(grunge,q*.55+.1),g2=texture(grunge,q*2.1);float du=.35+.8*smoothstep(.35,.7,g.r*.6+g2.r*.4);vec3 df=vec3(0.),sp=vec3(0.);torch(vP,ng,ng,v,.35,vec3(.04),1.,df,sp);df+=kM*(max(dot(ng,MD),0.)*.5+vec3(.05,.07,.10));float d=length(cameraPosition-vP),fr=smoothstep(3.,26.,d);vec4 la=lampAt(vP);float in_=inside(la.xyz)*(1.-inside(cameraPosition));df+=kD*.3;vec3 c=vec3(.30,.28,.24)*df*du*.30+sp*.35+refl(ng,v,.12,vec3(.04),1.)*(1.-.9*inside(cameraPosition));c+=emitC*la.w*in_*(.22+.65*fr)*(.6+.55*g.g);o=vec4(air(c,vP),clamp(.10+.16*du+.62*fr,0.,.95));}`,uniforms:{...U,cage,emitC:emit,uvR:{value:V4()},cm:{value:1}}});}
function geo(p,B,lo){const g=new THREE.BufferGeometry(),A=(T,o,n)=>new T(B,o,n),at=(k,a,n,nz)=>g.setAttribute(k,new THREE.BufferAttribute(a,n,nz));at('position',A(Int16Array,p.p,p.n*4),4);at('normal',A(Int8Array,p.N,p.n*4),4,true);at('uv',A(Uint16Array,p.u,p.n*2),2,true);at('color',A(Uint8Array,p.c,p.n*4),4,true);if(p.x!==undefined)at('lt',A(Uint8Array,p.x,p.n*4),4,true);
 g.setIndex(new THREE.BufferAttribute(p.b?A(Uint32Array,p.I,p.i):A(Uint16Array,p.I,p.i),1));g.boundingSphere=new THREE.Sphere(V3(0,0,0),lo?1e9:p.R/p.s);return g;}
export const LN8=['s1','s2','s3','s4','s5','s6'],SHADE=Object.fromEntries(LN8.map(k=>[k,{value:V3(0,0,0)}])),CHIM=Object.fromEntries(LN8.map(k=>[k,{value:V3(0,0,0)}])),GLOW={value:V3(0,0,0)};let lfd=null;const LFD=()=>lfd??=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,colorWrite:false,uniforms:{map:{value:TX.leaf},uvR:{value:V4(0,0,1,1)}},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;uniform sampler2D map;in vec2 u;out vec4 o;void main(){if(texture(map,u).a<.4)discard;o=vec4(1.);}'});
export async function loadWorld(step=()=>{}){
 const jobs=[],J=(p,f)=>jobs.push(p.then(x=>{f(x);step();}));for(const[d,L]of NM)for(const n of L){J(tex(d+n+'.webp'),t=>TX[n]=t);J(tex(d+n+'_n.webp'),t=>TX[n+'_n']=t);}J(tex('s16/print.webp',true),t=>TX.print=t);J(tex('a/plants.webp',false),t=>TX.plants=t);J(tex('s4/leaf.webp',false),t=>TX.leaf=t);J(tex('a/grunge.webp'),t=>U.grunge.value=t);
 for(const[k,u]of[['M','gM'],['H','gH'],['A','gA_'],['D','gD']])J(tex('s16/g_'+k+'.webp',false,false),t=>{t.anisotropy=4;U[u].value=t;});let F,L;J(fetch('s16/place.json').then(r=>r.json()),j=>F=j);J(fetch('s16/things.json').then(r=>r.json()),j=>L=j);await Promise.all(jobs);
 U.MX.value.set(...F.max.slice(0,3));U.MXD.value=F.max[3];ATLAS=F.atlas;let B=b64(F.d);F.d=null;
 for(const p of F.parts){let m;const[pr,lk]=p.r.split('-');p.r=pr;if(p.r==='g'){m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:GFS,uniforms:{...U,cage,...Object.fromEntries(['sand','sand_n','litter','litter_n'].map(k=>[k,{value:TX[k]}])),uvR:{value:V4()},cm:{value:1}}});}else if(p.r==='glass'||p.r==='pane')m=paneMat(p.r==='glass'?GLOW:none);else m=statMat(p.m,p.r==='shade'?{metal:0,wear:0,emit:SHADE[lk]}:p.r==='chim'?{metal:0,wear:0,emit:CHIM[lk]}:{wood:{lo:.35,rf:.7,po:.8,ya:.75}[p.r]||.12});
  m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm*(p.m==='print'?.55:1);const o=new THREE.Mesh(geo(p,B),m);o.scale.setScalar(p.s);o.position.set(...p.o);o.matrixAutoUpdate=false;o.updateMatrix();o.updateMatrixWorld();if(p.r==='g')o.frustumCulled=false;o.userData={m:p.m,r:p.r};if(p.r==='chim'){m.transparent=true;m.blending=THREE.AdditiveBlending;m.depthWrite=false;o.renderOrder=4;o.userData.nosh=1;}if(p.r==='g')o.userData.nomir=1;if(p.r==='lan'||p.r==='shade'||p.r==='glass'||p.r==='pane')o.userData.nosh=1;if(p.m==='scr')o.renderOrder=4;if(p.m==='leaf')o.userData.depth=LFD();scene.add(o);STAT.push(o);}
 B=b64(L.d);L.d=null;for(const p of L.parts){const name=p.r.replace('d_','');const G=LOOSE[name]??=Object.assign(new THREE.Group(),{name});const m=dynMat(p.m,{});m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm*(p.m==='print'?.6:1);const o=new THREE.Mesh(geo(p,B,true),m);o.scale.setScalar(p.s);o.position.set(...p.o);o.frustumCulled=false;o.userData.m=p.m;G.add(o);}}
export const isIn=dry;
// ---- the light that throws shadows
export const torch={on:false,k:0,lit:0,pow:11,mode:0,q:new THREE.Quaternion(),cam:new THREE.PerspectiveCamera(60,1,.12,26),lp:V3(0,0,0),tr:null,pw:9.0,col:V3(1,.66,.34)};
const depthM=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false}),BIAS=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);const d3=V3(0,0,0),p3=V3(0,0,0);
const FL=V3(1,.90,.74),LN=V3(1,.66,.34),TN=V3(1,.93,.80);
export function torchPose(pos,quat,dt,yaw=0){torch.q.slerp(quat,1-Math.exp(-12*dt));const c=torch.cam,T=torch.tr;let f,n,r;U.lan.value=T?2:torch.mode;
 if(T){f=46;n=1.2;r=130;c.position.copy(T.p);p3.copy(T.to);}else if(torch.mode){f=128;n=.05;r=30;c.position.copy(torch.lp);p3.set(-Math.sin(yaw),-.30,-Math.cos(yaw)).add(c.position);}else{f=60;n=.12;r=26;d3.set(.17,-.16,-.18).applyQuaternion(quat);c.position.copy(pos).add(d3);p3.set(0,0,-4).applyQuaternion(torch.q).add(pos);}
 if(c.fov!==f||c.near!==n){c.fov=f;c.near=n;c.far=r;c.updateProjectionMatrix();}c.up.set(0,1,0);c.lookAt(p3);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();U.tP.value.copy(c.position);c.getWorldDirection(U.tD.value);U.tM.value.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
 const P=U.tP.value,D=U.tD.value;if(T){U.tI.value=T.k;U.tC.value.copy(TN);U.bC.value.set(0,0,0);return;}if(torch.mode){U.tI.value=torch.lit*torch.pw;U.tC.value.copy(torch.col);U.bC.value.set(0,0,0);return;}
 let t=6;if(D.y<-.02)t=Math.min(t,(Math.min(P.y-.4,GRD(P.x,P.z)+.1)-P.y)/D.y);if(isIn(P.x,P.z))t=Math.min(t,2.2);U.tC.value.copy(FL);U.bP.value.copy(P).addScaledVector(D,Math.max(.1,t-.35));const k=torch.k*torch.pow*.05/(1+t*.25);U.bC.value.set(k,k*.84,k*.62);U.tI.value=torch.k*torch.pow;}
export function drawTorch(){if(U.tI.value<=.001)return;const h=[];scene.traverse(o=>{if(o.visible&&o.userData.nosh){o.visible=false;h.push(o);}});scene.overrideMaterial=null;const g=[];scene.traverse(o=>{if(o.visible&&o.isMesh){g.push([o,o.material]);o.material=o.userData.depth||depthM;}});R.setRenderTarget(shRT);R.clear();R.render(scene,torch.cam);for(const[o,m]of g)o.material=m;for(const o of h)o.visible=true;R.setRenderTarget(null);}
// ---- film
const VQ='precision highp float;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',rt=(s,d)=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:d});
export const main=rt(PHONE?2:4,true);const B=[0,1,2,3].map(()=>[rt(0,false),rt(0,false)]),hz=rt(0,false),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene();quad.frustumCulled=false;qs.add(quad);
const sm=(f,u)=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VQ,fragmentShader:'precision highp float;precision highp sampler2DShadow;in vec2 u;out vec4 o;'+f,uniforms:u,depthTest:false,depthWrite:false});
const blur=sm('uniform sampler2D t;uniform vec2 d;uniform float cut;void main(){vec3 c=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float g=exp(-float(i*i)/12.);vec3 k=min(texture(t,u+d*float(i)).rgb,vec3(20.));if(any(isnan(k)))k=vec3(0.);k*=smoothstep(cut,cut*2.5+.001,max(k.r,max(k.g,k.b)));c+=k*g;w+=g;}o=vec4(c/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2()},cut:{value:0}});
const haze=sm(`uniform sampler2DShadow sh;uniform mat4 S,C;uniform vec2 fv;uniform vec3 lp;uniform float time,lan;
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 l=fract(sin(a)*437.5453),h=fract(sin(a+113.)*437.5453);vec4 m=mix(l,h,f.z);return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);}
void main(){vec3 d=(C*vec4((u*2.-1.)*fv,-1.,0.)).xyz,q0=C[3].xyz;vec4 A=S*vec4(q0,1.),B=S*vec4(d,0.);vec2 g=mod(floor(gl_FragCoord.xy),2.);float j=(g.x*2.+abs(g.x-g.y)+.5)*.25,sum=0.,L=length(d),far=lan>1.5?200.:26.;
 for(int i=0;i<ST;i++){float z=.35*pow(far,(float(i)+j)/float(ST));vec4 q=A+B*z;vec3 w=q0+d*z;float c=0.,b=1.;if(q.w>0.){vec3 s=q.xyz/q.w;float r=length(s.xy-.5)*2.;if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.){b=texture(sh,vec3(s.xy,s.z-.0006));if(lan<.5)c=.12*(1.-smoothstep(.55,1.,r))+.88*exp(-r*r*17.);else if(lan>1.5)c=.20*(1.-smoothstep(.5,1.,r))+1.4*exp(-r*r*9.);}}if(lan>.5&&lan<1.5)c=.10;
  vec3 v=w*vec3(1.2,2.2,1.2)*(lan>1.5?.4:1.)+vec3(time*.13,-time*.06,time*.09);float n=n3(v)*.65+n3(v*2.3+7.)*.35;n=.2+2.6*n*n;float e=dot(w-lp,w-lp);sum+=c*n*b*z*L/(lan>1.5?60.+e*.25:.5+e);}
 o=vec4(sum*3.258*(lan>1.5?1.6:1.)/float(ST));}`.replaceAll('ST',PHONE?'8':'14'),{sh:{value:depthT},S:U.tM,lp:U.tP,lan:U.lan,C:{value:cam.matrixWorld},fv:{value:new THREE.Vector2()},time:U.time});
export const FX={fade:1,ca:0,grain:1,vig:1,sat:1,expo:1,shake:0,flash:0,haze:1,dof:0,focus:.5,red:0,stat:0,lid:0,warp:0,heat:0};
const out=sm(`uniform sampler2D t,b0,b1,b2,hz;uniform vec2 px,hp;uniform vec3 hc;uniform float heat,time,fade,ca,grain,vig,sat,expo,flash,hk,dof,red,stat,lid,warp;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 film(vec3 c){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(b*c,0.,1.);}
void main(){vec2 c=u-.5;float r=dot(c,c);vec2 q=u;q+=c*r*warp*(.5+.5*sin(time*3.));float bn=stat*step(.88,h(vec2(floor(u.y*44.),floor(time*15.))));q.x+=bn*(h(vec2(floor(u.y*90.),floor(time*30.)))-.5)*.10;
 float ht=0.;if(heat>0.){vec2 e=px*2.5;float a0=min(max(texture(t,u).a-6.,0.)/40.,1.),a1=min(max(texture(t,u+vec2(e.x,0.)).a-6.,0.)/40.,1.),a2=min(max(texture(t,u+vec2(0.,e.y)).a-6.,0.)/40.,1.);vec2 gg=vec2(a1-a0,a2-a0);ht=max(a0,max(a1,a2));float w1=sin(u.y*90.-time*5.+sin(u.x*40.+time*2.)*2.),w2=sin(u.x*70.+u.y*50.-time*4.);q+=(clamp(gg,-.3,.3)*vec2(.030,.030)+vec2(w1,w2)*.0056*ht)*heat;}
 vec2 k=c*(.0022+ca*.02+stat*.01)*r*4.;vec3 m=vec3(texture(t,q+k).r,texture(t,q).g,texture(t,q-k).b);
 if(dof>0.){float s=dof*smoothstep(.05,.30,r);vec3 a=m;for(int i=0;i<12;i++){float w=float(i)*2.4;a+=texture(t,q+vec2(cos(w),sin(w))*sqrt(float(i)+.5)*px*s*5.5).rgb;}m=mix(m,a/13.,min(s*3.,1.));}
 vec3 bl=texture(b0,q).rgb*.5+texture(b1,q).rgb*.3+texture(b2,q).rgb*.2;m+=bl*.55;if(hk>0.)m+=hc*hk*.25*(texture(hz,q+hp).r+texture(hz,q-hp).r+texture(hz,q+vec2(hp.x,-hp.y)).r+texture(hz,q+vec2(-hp.x,hp.y)).r);
 m*=expo;m=film(m*1.35);float l=dot(m,vec3(.3,.59,.11));m=mix(vec3(l),m,sat);m=mix(m,vec3(l*1.25,l*.12,l*.08),red);m*=1.-vig*smoothstep(.10,.60,r)*.62;m=mix(m,m*vec3(.95,1.,1.05)+vec3(.0,.0012,.0024),1.-smoothstep(0.,.35,l));m=mix(m*12.92,1.055*pow(max(m,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,m));
 float n=h(gl_FragCoord.xy*.731+fract(time*7.)*vec2(371.,917.))+h(gl_FragCoord.xy*.37+fract(time*5.)*vec2(171.,417.))-1.;m+=n*.032*grain*(1.-l*.7);m=mix(m,vec3(h(floor(gl_FragCoord.xy/2.)+fract(time)*99.)*.8),stat*stat*.8);m+=flash;
 float e=abs(c.y)*2.+(1.-pow(abs(c.x)*2.,2.))*-.18+.18;m*=1.-.34*smoothstep(.0,.22,ht);m*=1.-smoothstep(1.-lid*1.25-.10,1.-lid*1.25+.02,e)*step(.001,lid);o=vec4(m*(1.-fade),1.);}`,{t:{value:null},b0:{value:null},b1:{value:null},b2:{value:null},hz:{value:hz.texture},px:{value:new THREE.Vector2()},hp:{value:new THREE.Vector2()},hc:U.tC,time:U.time,...Object.fromEntries(['heat','fade','ca','grain','vig','sat','expo','flash','hk','dof','red','stat','lid','warp'].map(k=>[k,{value:0}]))});
export const BASE={fov:66};export let W=1,H=1;export const Q={v:store.get('q',PHONE?.85:1),slow:0};
export function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,PHONE?2:1.5),s=d*Q.v*Math.min(1,(PHONE?1250:1920)/(Math.max(W,H)*d));R.setPixelRatio(1);R.setSize(Math.round(W*d),Math.round(H*d),false);main.setSize(Math.max(2,W*s|0),Math.max(2,H*s|0));let a=main.width>>1,b=main.height>>1;for(const p of B){a=Math.max(2,a>>1);b=Math.max(2,b>>1);p[0].setSize(a,b);p[1].setSize(a,b);}hz.setSize(B[0][0].width,B[0][0].height);cam.aspect=W/H;cam.fov=(W>H?66:78);BASE.fov=cam.fov;cam.updateProjectionMatrix();}
addEventListener('resize',size);size();
const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,oc);};
export function draw(t){U.time.value=t%3600;cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert();drawTorch();R.setRenderTarget(main);R.clear();R.render(scene,cam);const u=blur.uniforms;let src=main.texture;
 for(let i=0;i<3;i++){const[p,q]=B[i];u.t.value=src;u.d.value.set(1/p.width,0);u.cut.value=i?0:.55;pass(blur,p);u.t.value=p.texture;u.d.value.set(0,1/p.height);u.cut.value=0;pass(blur,q);src=q.texture;}
 const hk=(torch.tr?torch.tr.k*.0022:torch.mode?torch.lit*.0055:torch.k*.034)*FX.haze;if(hk>.0005){const T=Math.tan(cam.fov*Math.PI/360);haze.uniforms.fv.value.set(T*cam.aspect,T);pass(haze,hz);}
 const o=out.uniforms;o.t.value=main.texture;for(let i=0;i<3;i++)o['b'+i].value=B[i][1].texture;o.px.value.set(1/main.width,1/main.height);o.hp.value.set(.5/hz.width,.5/hz.height);for(const k of['heat','fade','ca','grain','vig','sat','dof','red','stat','lid','warp'])o[k].value=FX[k];o.flash.value=opt.flash?FX.flash:FX.flash*.2;o.hk.value=hk>.0005?hk:0;o.expo.value=FX.expo*[.75,1,1.35][opt.bright]*1.6;pass(out,null);}
export function pace(dt){if(document.hidden||window.__manual)return;Q.slow=lerp(Q.slow||dt,dt,.02);if(Q.slow>.030&&Q.v>.5){Q.v-=.1;Q.slow=.02;size();store.set('q',Q.v);}}
