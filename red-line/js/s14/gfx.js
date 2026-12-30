// Stop fourteen, a hall built as a church: light worked out ahead of time for tonight, for one Saturday in 1953, and for the morning after
import * as THREE from 'three';
import {$,clamp,lerp,PHONE,opt,store} from '../util.js';import {roomAt,LMPH,LMPN} from './place.js';
export {THREE};
const cv=$('c');export const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;R.autoClear=true;R.setClearColor(0,1);
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,220);
const V3=(x,y,z)=>new THREE.Vector3(x,y,z),V4=(x=0,y=0,z=0,w=0)=>new THREE.Vector4(x,y,z,w);
export const MOON=V3(-.72,.50,.28).normalize(),SUN=V3(.80,.42,.35).normalize();
const depthT=new THREE.DepthTexture(4,4,THREE.UnsignedIntType);depthT.compareFunction=THREE.LessEqualCompare;depthT.minFilter=depthT.magFilter=THREE.LinearFilter;
const SH=PHONE?1024:2048;export const shRT=new THREE.WebGLRenderTarget(SH,SH,{depthTexture:depthT,type:THREE.UnsignedByteType});R.initRenderTarget(shRT);
// kM moon, kH the truck's headlights. t.. the light that throws shadows: lan 0 flashlight, 1 lantern, 2 what comes down the line. h.. the other light
const vL=(L,n)=>Array.from({length:n},(_,i)=>new THREE.Vector4(...(L[i]||[0,-99,0,-9])));
export const U={LQ:{value:[0,1,2].map(()=>new THREE.Vector4(0,-99,0,0))},kF:{value:0},WL:{value:-99},kD:{value:V3(0,0,0)},kDs:{value:V3(0,0,0)},MXD:{value:1},gD:{value:null},LK:{value:[0,0,0,0,0,0]},kM:{value:V3(0,0,0)},kH:{value:V3(0,0,0)},MX:{value:V3(1,1,1)},gM:{value:null},gH:{value:null},gA_:{value:null},grunge:{value:null},time:{value:0},
 tP:{value:V3(0,0,0)},tD:{value:V3(0,0,-1)},tI:{value:0},tC:{value:V3(1,.90,.74)},tM:{value:new THREE.Matrix4()},tS:{value:depthT},lan:{value:0},bP:{value:V3(0,0,0)},bC:{value:V3(0,0,0)},
 hP:{value:V3(0,-50,0)},hC:{value:V3(0,0,0)},hG:{value:1},gA:{value:V4()},gB:{value:V4()},gC:{value:V4()},mirr:{value:0},mk:{value:0},kL:{value:V3(0,0,0)},amb:{value:.004},fogK:{value:.010},heldF:{value:V4()},heldR:{value:30},veil:{value:0},kX:{value:V3(0,0,0)},OLD:{value:1},capS:{value:V4(0,-99,.4,0)},spk:{value:V4()},LH:{value:vL(LMPH,18)},LD:{value:vL(LMPN,3)},PF:{value:1},inc:{value:0},RG:{value:[0,1,2,3,4,5,6,7].map(()=>new THREE.Vector4(0,0,99,0))},GO:{value:[0,1,2,3,4,5,6].map(()=>new THREE.Vector4(0,0,-9,1))}};
const COMMON=`precision highp float;precision highp sampler2DShadow;
uniform vec3 kM,kH,MX,cameraPosition,tP,tD,tC,bP,bC,hP,hC;uniform sampler2D grunge;uniform float time,amb,fogK,tI,lan,hG,veil;uniform mat4 tM;uniform sampler2DShadow tS;uniform vec4 gA,gB,gC;uniform float mirr;uniform vec3 kL,kD,kDs;uniform vec3 kX;uniform vec4 LH[18],LD[3];uniform vec4 capS,spk;uniform float MXD;uniform float WL,kF;uniform vec4 LQ[3];
const vec3 DD=vec3(${SUN.toArray().map(v=>v.toFixed(5))});
const vec3 MD=vec3(${MOON.toArray().map(v=>v.toFixed(5))});
float sq(float x){return x*x;}float lq0=1.;
vec2 guv(vec2 p){return vec2((p.x+60.)/120.,1.-(p.y+60.)/120.);}
// which room a place is in: 0 alley, 1 hall, 2 stage, 3 vestibule, 4 dressing room, 5 washroom, 6 booth, 7 under the floor
float rid(vec3 p){if(p.x>50.)return 7.;if(p.x>12.24||p.x<-12.3||p.z>22.3||p.y>9.4)return 0.;if(p.z>-.62)return p.x<-8.03&&p.z>18.02&&p.y<2.8?6.:1.;if(p.z<-8.05)return p.x>8.05?5.:0.;return p.x>8.05?3.:p.x<-8.05?4.:2.;}
// the windows: eight a side, pointed, one row under the balcony and one over it. Small panes in lead
float lanc(float z,float y,vec2 q){float w=1.12,c=1.9+2.6*floor((z-1.9)/2.6+.5);float t=z-c;if(c<1.||c>21.)return 0.;float h=y<=q.y?w*.5:sqrt(max(0.,w*w-(y-q.y)*(y-q.y)))-w*.5;return smoothstep(.0,.03,h-abs(t))*smoothstep(q.x-.01,q.x+.03,y);}
float win(float z,float y){return max(lanc(z,y,vec2(1.2,2.05)),lanc(z,y,vec2(4.95,6.45)));}
vec3 panec(float z,float y,float s){float c=1.9+2.6*floor((z-1.9)/2.6+.5);vec2 q=vec2((z-c)/.28+4.,(y-1.2)/.26);vec2 i=floor(q),f=fract(q);float h=fract(sin(dot(i+floor(c)*7.+s*31.,vec2(12.9898,78.233)))*43758.5453);
 vec3 a=h<.26?vec3(.86,.10,.07):h<.50?vec3(.10,.22,.80):h<.74?vec3(.98,.66,.16):h<.84?vec3(.16,.52,.26):vec3(.92,.86,.70);float b=abs(i.x-3.5);if(b>1.6)a=mix(a,vec3(.90,.62,.18),.55);vec2 e=min(f,1.-f);return a*(.35+.65*smoothstep(.0,.07,min(e.x,e.y)));}
// how much sun gets through a window to a place, and its color. n2: how soft the edge has gone
vec3 sunIn(vec3 p,vec3 L,float X,float s){float t=(X-p.x)/L.x;if(t<.02)return vec3(0.);vec3 q=p+L*t;float m=win(q.z,q.y);if(m<=0.)return vec3(0.);return panec(q.z,q.y,s)*m;}
// light through the boards over your head: a slit every foot, dark where somebody stands on it
float slit(vec2 p){float k=(p.x-60.+5.608)/.3;float h=fract(sin(floor(k+.5)*91.7)*437.5);float on=.45+.55*texture(grunge,vec2(h,p.y*.07)).r;vec2 d=p-vec2(60.+capS.x,capS.y);float sh=1.-capS.w*(1.-smoothstep(capS.z*.55,capS.z,length(d)));return on*sh;}
float slits(vec3 p,float w){float k=(p.x-60.+5.608)/.3;float d=abs(fract(k+.5)-.5)*.3;return exp(-d*d/(w*w))*slit(p.xz);}
float inside(vec3 p){return step(.5,rid(p));}
float opn(vec3 p){return mix(1.,.10,inside(p));}
// the small lamp nearest to a place, in its own room if there is one
vec4 nrst(vec4 L[18],vec3 p,float r){vec4 b=vec4(0.,-99.,0.,0.);float d=1e6;for(int i=0;i<18;i++){if(L[i].w<-1.)break;vec3 q=L[i].xyz-p;float e=dot(q,q)+(abs(L[i].w-r)<.5?0.:900.);if(e<d){d=e;b=vec4(L[i].xyz,1.);}}return b;}
vec4 nrstD(vec3 p,float r){vec4 b=vec4(0.,-99.,0.,0.);float d=1e6;for(int i=0;i<3;i++){if(LD[i].w<-1.)break;vec3 q=LD[i].xyz-p;float e=dot(q,q)+(abs(LD[i].w-r)<.5?0.:900.);if(e<d){d=e;b=vec4(LD[i].xyz,1.);}}return b;}
vec4 lampAt(vec3 p){return nrst(LH,p,rid(p));}
float cap(vec3 p,vec3 l,vec4 A,vec4 B){if(A.w<=0.)return 1.;vec3 d1=l-p,d2=B.xyz-A.xyz,r=p-A.xyz;float a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r),c=dot(d1,r),b=dot(d1,d2),dn=a*e-b*b;float s=dn>1e-5?clamp((b*f-c*e)/dn,0.,1.):0.;float t=clamp((b*s+f)/e,0.,1.);s=clamp((b*t-c)/a,0.,1.);float d=length(p+d1*s-(A.xyz+d2*t));float w=.02+.10*s;float R_=A.w*(t>.93?.62:1.);return mix(1.,smoothstep(R_-w,R_+w,d),smoothstep(.005,.03,s)*(1.-smoothstep(.9,.99,s)));}
// how much of a small light hangs in the damp air between the eye and a thing
float hang(vec3 ro,vec3 rd,float d,vec3 l){vec3 q=l-ro;float b=dot(q,rd),h=sqrt(max(dot(q,q)-b*b,0.)+.012);return (atan((d-b)/h)+atan(b/h))/h;}
vec3 lamps(vec3 ro,vec3 rd,float d){vec3 c=hC*hG*.0065*min(hang(ro,rd,d,hP),14.);if(lan>.5&&lan<1.5&&tI>0.)c+=tC*tI*.00020*min(hang(ro,rd,d,tP),9.);return c;}
vec3 fogc(vec3 v){float m=max(dot(v,MD),0.),q=max(dot(v,DD),0.),y=max(v.y,0.);return kM*(vec3(.016,.022,.034)*(1.-.75*smoothstep(0.,.6,y))+vec3(.03,.034,.038)*pow(m,6.))+kF*vec3(.062,.068,.074)*exp(-y*2.2)+kD*(vec3(.34,.42,.54)*(1.-.35*y)+vec3(.62,.36,.20)*pow(q,2.5)*(1.-.5*y)+vec3(1.5,.86,.42)*pow(q,14.)+vec3(3.2,2.,1.1)*pow(q,160.));}
vec3 air(vec3 c,vec3 p){vec3 v=p-cameraPosition;float d=length(v);v/=d;float f=1.-exp(-max(d-1.5,0.)*fogK);if(!(dot(c,c)<4e3))c=vec3(0.);float in_=inside(p);vec3 q=mix(fogc(v)+kX*vec3(.010,.008,.005),kL*.0035+kX*.0016+kM*.0020,in_);return mix(c,q,f*mix(1.,.8,in_));}
float D_(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.1416*d*d);}
float V_(float nl,float nv,float r){float k=(r+1.);k=k*k*.125;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
float specB(vec3 n,vec3 v,vec3 l,float r,out float hv){vec3 h=normalize(v+l);hv=max(dot(h,v),0.);return D_(max(dot(n,h),0.),r)*V_(max(dot(n,l),.001),max(dot(n,v),.02),r);}
vec3 fres(vec3 f,float c){return f+(1.-f)*pow(1.-c,5.);}
float torchSh(vec3 p,vec3 n){vec4 q=tM*vec4(p+n*(lan>.5?.02:.012),1.);float o_=lan>.5&&lan<1.5?1.:0.;if(q.w<=0.)return o_;vec3 s=q.xyz/q.w;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.)return o_;float r=0.;float px=1.6/float(${SH});s.z-=lan>.5?.0009:.00035;
 ${PHONE?'for(int i=0;i<4;i++){vec2 o=vec2(float(i&1),float(i>>1))*2.-1.;r+=texture(tS,vec3(s.xy+o*px*.6,s.z));}return r*.25;':'for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)r+=texture(tS,vec3(s.xy+vec2(i,j)*px*.8,s.z));return r/9.;'}}
float cookie(float c){float a=acos(clamp(c,-1.,1.))/.50;if(a>1.)return 0.;return .12*(1.-smoothstep(.80,1.,a))+.34*(1.-smoothstep(.30,.86,a))+.62*exp(-a*a*15.)+.05*exp(-pow((a-.56)/.05,2.));}
uniform vec2 cage;
// what the lantern's own frame keeps back: the oil pot below, the lid above, six thin wires. d points away from the lantern
float frame(vec3 d){float y=d.y;float k=smoothstep(-.93,-.80,y)*(1.-smoothstep(.72,.90,y));float a=atan(d.z,d.x)*.9549+cage.x;float w=abs(fract(a)-.5);k*=1.-.45*(1.-smoothstep(.0,.045,w));k*=1.-.30*(1.-smoothstep(.0,.05,abs(y+.12)));return k;}
float beamK(vec3 L){return lan<.5?cookie(dot(-L,tD)):lan<1.5?frame(-L):.16*smoothstep(.66,.90,dot(-L,tD))+.42*smoothstep(.86,.97,dot(-L,tD))+.9*smoothstep(.95,.998,dot(-L,tD));}
float fallK(float d){return lan<.5?.9+d*d:lan<1.5?.12+d*d:26.+d*d*.10;}
void torch(vec3 p,vec3 ng,vec3 n,vec3 v,float r,vec3 f0,float ao,inout vec3 df,inout vec3 sp){
 if(tI>0.){vec3 L=tP-p;float d=length(L);L/=d;float g=dot(n,L);float c=beamK(L);if(c>0.&&dot(ng,L)>0.){float s=torchSh(p,ng);vec3 e=tC*(tI*c*s/fallK(d));df+=e*max(g,0.);float hv;float b=specB(n,v,L,max(r,.09),hv);sp+=min(e*b*max(g,0.)*fres(f0,hv)*3.14,vec3(12.));}if(lan>.5&&lan<1.5)df+=tC*tI*.035*ao/(.5+d*d)*(.6+.4*n.y);}
 {vec3 L=bP-p;float d2=dot(L,L);L*=inversesqrt(d2+1e-4);df+=bC*(.35+.65*max(dot(n,L)*.6+.4,0.))/(1.1+d2)*ao;}
 for(int i=0;i<3;i++){if(LQ[i].w<=0.)continue;vec3 L=LQ[i].xyz-p;float d2=dot(L,L);if(d2>120.)continue;L*=inversesqrt(d2+1e-4);float g=max(dot(n,L),0.);vec3 e=vec3(1.,.70,.40)*LQ[i].w*(1.-smoothstep(60.,120.,d2))*mix(.03,1.,1.-abs(inside(p)-inside(LQ[i].xyz)))*(i==0?lq0*mix(.07,1.,smoothstep(.02,.45,d2)):1.)/(.62+d2);df+=e*(g*smoothstep(-.02,.06,dot(ng,L))+.05*ao);float hv;sp+=min(e*specB(n,v,L,max(r,.2),hv)*g*fres(f0,hv)*3.14,vec3(i==0?.5:2.));}
 if(hC.r>0.){vec3 L=hP-p;float d2=dot(L,L);L*=inversesqrt(d2);float g=max(dot(n,L),0.);vec3 e=hC*mix(1.,.03,abs(inside(p)-inside(hP)))*cap(p,hP,gA,gB)*smoothstep(-.02,.06,dot(ng,L))/(1.2+d2*.06);df+=e*g+hC*.03*ao/(1.+d2);float hv;float b=specB(n,v,L,max(r,.12),hv);sp+=min(e*b*g*fres(f0,hv)*3.14,vec3(8.));}}
vec3 refl(vec3 n,vec3 v,float r,vec3 f0,float ao){vec3 d=reflect(-v,n);float m=max(dot(d,MD),0.);vec3 q=kM*mix(vec3(.010,.012,.014),vec3(.030,.042,.066)+vec3(.35,.38,.42)*pow(m,mix(24.,4.,r)),smoothstep(-.2-r*.3,.25+r*.3,d.y));float nv=max(dot(n,v),0.);vec4 c0=vec4(-1.,-.0275,-.572,.022),c1=vec4(1.,.0425,1.04,-.04);vec4 z=r*c0+c1;float a4=min(z.x*z.x,exp2(-9.28*nv))*z.x+z.y;vec2 ab=vec2(-1.04,1.04)*a4+z.zw;{float k=max(dot(d,DD),0.);q+=kD*(vec3(.40,.46,.54)+vec3(1.4,.8,.4)*pow(k,mix(20.,3.,r)));}return q*(f0*ab.x+ab.y)*ao*ao;}
// the lamps in the rooms for things that move; and how much of them an arm keeps off the wall
float armSh(vec3 p,vec3 L){return cap(p,L,gA,gB)*cap(p,L,vec4(gB.xyz,gA.w*.72),gC);}
uniform float lmH,lmD;
void one(vec3 L,vec3 c,vec3 p,vec3 n,vec3 v,float r,vec3 f0,float ao,float mx,inout vec3 df,inout vec3 sp){L-=p;float d2=dot(L,L);if(d2>150.)return;L*=inversesqrt(d2);vec3 e=c*(1.-smoothstep(90.,150.,d2))/(.06+d2);df+=e*(max(dot(n,L),0.)+.16*ao);float hv;sp+=min(e*specB(n,v,L,max(r,.24),hv)*max(dot(n,L),0.)*fres(f0,hv)*3.14,vec3(mx));}
void lampD(vec3 p,vec3 n,vec3 v,float r,vec3 f0,float ao,inout vec3 df,inout vec3 sp){float q=rid(p);df+=kL*(q>.5&&q<6.5?.05:0.);
 if(kL.r>0.&&q<6.5)for(int i=0;i<18;i++){if(LH[i].w<-1.)break;float s_=abs(LH[i].w-q);float k=s_<.5?1.:q>.5&&q<2.5&&LH[i].w>.5&&LH[i].w<2.5?.55:.02;one(LH[i].xyz,kL*lmH*k*(LH[i].y>5.?(LH[i].w>1.5?10.:7.):LH[i].w>1.5?.8:1.),p,n,v,r,f0,ao,.8,df,sp);}
 if(kX.r>0.)for(int i=0;i<3;i++){if(LD[i].w<-1.)break;float k=abs(LD[i].w-q)<.5?1.:.03;one(LD[i].xyz,kX*lmD*k,p,n,v,r,f0,ao,.8,df,sp);}
 if(spk.w>0.){vec3 L=vec3(0.,7.15,16.)-p;float d=length(L);L/=d;vec3 ax=normalize(vec3(spk.x,2.2,spk.z)-vec3(0.,7.15,16.));float c=smoothstep(.9955,.9975,dot(-L,ax));float hv;vec3 e=vec3(1.,.88,.68)*spk.w*c*.50;df+=e*max(dot(n,L),0.);sp+=min(e*specB(n,v,L,max(r,.24),hv)*max(dot(n,L),0.)*fres(f0,hv)*3.14,vec3(.8));}
 if(kD.r>0.&&q>.5&&q<1.5){vec3 s=sunIn(p,DD,12.,0.);df+=kD*s*1.6*max(dot(n,DD),0.);df+=kD*.10*(.6+.4*n.x)*ao;}
 if(q>6.5){df+=vec3(1.,.72,.42)*(slits(p,.045)*.9+.10)*max(n.y*.6+.4,0.)*ao;}}
// light worked out ahead of time: m moon and sky, h the lamps, d the sunrise
void still(vec3 p,vec3 ng,vec3 n,vec3 v,float r,vec3 f0,float ao,float m,float h,float d,inout vec3 df,inout vec3 sp){float hv;
 float q_=rid(p);
 if(kM.r>0.){float gl=max(dot(ng,MD),0.),nl=max(dot(n,MD),0.);vec3 lb=vec3(12.94,4.05,-3.925)-p;float wm=q_>2.5&&q_<3.5?1.:q_<.5?clamp(9./(1.+dot(lb,lb)),0.,1.):0.;
 if(q_>.5&&q_<1.5){vec3 s=sunIn(p,MD,-12.,3.);float vis=smoothstep(.06,.24,m);df+=kM*m*.30*vec3(.76,.90,1.12)+kM*(s*.55+vec3(dot(s,vec3(.45))))*vis*(nl*.9+.1)*1.5;}
 else{float vis=clamp((m-.18*ao)/(gl*.8+.05),0.,1.)*smoothstep(.0,.08,gl)*(1.-wm);vec3 k=mix(mix(vec3(.76,.90,1.12),vec3(1.02,1.,.95),vis),vec3(1.7,1.12,.62),wm);if(q_>1.5&&q_<2.5)k=mix(k,vec3(1.6,1.08,.64),.6);vec3 L=wm>.5?normalize((q_>2.5?vec3(10.1,3.55,-3.2)-p:lb)):MD;float g2=max(dot(ng,L),0.),n2=max(dot(n,L),0.);df+=kM*k*m*mix(1.,clamp((n2+.12)/(g2+.12),.2,2.2),max(vis,wm)*.8);float b=specB(n,v,L,max(r,.16),hv);sp+=min(kM*k*m*b*n2/max(g2,.12)*max(vis,wm)*3.14*fres(f0,hv),kM*.8)*(1.-.5*inside(p));}}
 if(kD.r>0.){float g=max(dot(ng,DD),0.),q=max(dot(n,DD),0.);if(q_<.5)df+=kD*d*mix(vec3(.55,.70,1.),vec3(1.5,1.0,.62),clamp(d*1.6-.4*ao,0.,1.));else{vec3 s=sunIn(p,DD,12.,0.);float vis=mix(.28,1.,smoothstep(.16,.36,d));df+=kD*(q_>1.5&&q_<2.5?.10:.20)*(.65+.35*n.y)*ao;df+=kD*min(d,.5)*vec3(.80,.72,.62)*3.8+kD*s*vis*(q*.85+.15)*5.2;float b=specB(n,v,DD,max(r,.18),hv);sp+=min(kD*s*vis*b*q*3.*fres(f0,hv),vec3(3.));}}
 if(q_>6.5){float dn=1.06-p.y;df+=vec3(1.,.72,.42)*(slits(p,.012+.034*dn)*max(ng.y*.9+.1,0.)*3.4+.055*(1.-.5*dn)*(.5+.5*abs(ng.x)))*ao;}
 if(spk.w>0.&&q_>.5&&q_<2.5){vec3 L=vec3(0.,7.15,16.)-p;float dd=length(L);L/=dd;vec3 ax=normalize(vec3(spk.x,2.2,spk.z)-vec3(0.,7.15,16.));float c=smoothstep(.9955,.9975,dot(-L,ax));float vis=q_>1.5?1.:0.;df+=vec3(1.,.88,.68)*spk.w*c*max(dot(n,L),0.)*vis;}
 {vec4 la=lampAt(p);if(la.w>0.){vec3 kk=kL*la.w*(q_>6.5?vec3(.55,.42,.30):vec3(1.));vec3 L=normalize(la.xyz-p);float g=max(dot(ng,L),0.),q=max(dot(n,L),0.);df+=kL*(q_>6.5?0.:q_>1.5?.030:.045)*(.75+.25*n.y)*ao;df+=kk*h*mix(1.,clamp((q+.12)/(g+.12),.2,2.),.6);float b2=specB(n,v,L,max(r,.12),hv);sp+=min(kk*h*b2*q/max(g,.15)*2.*fres(f0,hv),vec3(6.)*h)*smoothstep(.10,.3,r);}}}
`;
export const COMMONX=COMMON;
export const NMAPX=`vec3 bump(vec3 n,vec3 p,vec2 u,vec2 m){vec3 q0=dFdx(p),q1=dFdy(p);vec2 s0=dFdx(u),s1=dFdy(u);vec3 q1p=cross(q1,n),q0p=cross(n,q0);vec3 T=q1p*s0.x+q0p*s1.x,B=q1p*s0.y+q0p*s1.y;float d=max(dot(T,T),dot(B,B));float s=d<1e-12?0.:inversesqrt(d);return normalize(T*(m.x*s)+B*(m.y*s)+n*sqrt(max(.04,1.-dot(m,m))));}
`;
const VS=`precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position,normal;in vec2 uv;in vec4 color,lt;uniform vec4 uvR;uniform float cm;
#ifdef INST
in mat4 instanceMatrix;
#endif
out vec3 vP,vN,vC,vO;out vec4 vL;out vec2 vUv;out float vR;
void main(){mat4 mm=modelMatrix;
#ifdef INST
mm=modelMatrix*instanceMatrix;
#endif
vec4 w=mm*vec4(position,1.);vP=w.xyz;vO=position;vN=mat3(mm)*normal+1e-6;vUv=uvR.xy+uv*uvR.zw;vC=color.rgb*color.rgb*cm;vR=color.a;vL=lt;gl_Position=projectionMatrix*viewMatrix*w;}`;
const GFS=COMMON+NMAPX+`uniform vec4 GO[7];uniform sampler2D gM,gH,gA_,gD,asph,asph_n;in vec3 vP,vN,vC;in vec4 vL;in vec2 vUv;in float vR;out vec4 o;
void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);vec2 P=vP.xz;vec4 g=texture(grunge,P*.07),g2=texture(grunge,P*.33+.2),g3=texture(grunge,P*1.9);
 vec3 a=texture(asph,P*.55).rgb,an=texture(asph_n,P*.55).xyz;a*=a;float l=dot(a,vec3(.33));vec3 alb=mix(vec3(l),a,.5)*(.55+.7*g.r);vec2 m=an.xy*2.-1.;float r=.86;
 // brick setts where the asphalt has worn through down the middle, a gutter, and patches
 float mid=abs(P.x-15.6+(g2.r-.5)*.5);float worn=smoothstep(.55,.72,g.g*.6+g2.g*.4+.28*exp(-mid*mid*.9));vec2 bq=vec2(P.x*4.6,P.y*8.9);bq.x+=.5*mod(floor(bq.y),2.);vec2 bf=fract(bq),bi=floor(bq);float jt=smoothstep(.0,.09,min(bf.x,1.-bf.x)*.9)*smoothstep(0.,.14,min(bf.y,1.-bf.y));float bh=fract(sin(dot(bi,vec2(12.9,78.2)))*43758.5);
 vec3 bk=vec3(.115,.070,.055)*(.6+.8*bh)*mix(.30,1.,jt)*(.6+.8*g3.r);alb=mix(alb,bk,worn);m=mix(m,(bf-.5)*(1.-jt)*-.9+(g3.rg-.5)*.4,worn);r=mix(r,.72,worn);
 // it rained: the low places still hold it
 float lo=smoothstep(.50,.62,g.b*.55+g2.b*.30+.30*exp(-mid*mid*2.2)-worn*jt*.05);float wet=.45+.55*g2.r;alb*=mix(1.,.55,wet);r=mix(r,.42,wet);alb=mix(alb,alb*.42,lo);r=mix(r,.055,lo);m*=1.-lo*.97;
 vec3 n=normalize(vec3(m.x*.7,1.,-m.y*.7)+vec3(ng.x,0.,ng.z)/max(ng.y,.3));vec3 f0=vec3(.035);
 vec2 q=vUv;float M_=sq(texture(gM,q).r)*MX.x,H_=sq(texture(gH,q).r)*MX.y,ao=sq(texture(gA_,q).r),D_1=sq(texture(gD,q).r)*MXD;{vec2 d=P-GO[0].xy;if(GO[0].z>0.)ao*=1.-.5*exp(-dot(d,d)*7.);}
 vec3 df=vec3(0.),sp=vec3(0.);still(vP,ng,n,v,r,f0,ao,M_,H_,D_1,df,sp);torch(vP,ng,n,v,r,f0,ao,df,sp);df+=amb*ao*vec3(.55,.75,1.);
 // lamps in the puddles: a long streak toward you
 vec3 rr=reflect(-v,normalize(n+vec3(0.,.4,0.)));for(int i=0;i<3;i++){if(LD[i].w<-1.)break;if(LD[i].w>.5)continue;vec3 L=LD[i].xyz-vP;float d=length(L);L/=d;float k=max(dot(rr,L),0.);sp+=kX*(pow(k,900.)*9.*lo+pow(k,90.)*.10*(lo+.3*wet))*(LD[i].y>6.?2.:1.)/(1.+d*.05);}
 o=vec4(air(alb*df+sp+refl(n,v,r,f0,ao)*(1.+2.*lo),vP),1.);}`;
const FS=COMMON+NMAPX+`uniform float OLD,ek;uniform sampler2D map,nrm;uniform float metal,bumpK,wear,dyn,shade;uniform vec3 emitC;uniform vec4 heldF;uniform float heldR;in vec3 vP,vN,vC,vO;in vec4 vL;in vec2 vUv;in float vR;out vec4 o;uniform vec4 GO[7];
void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 n=ng;float r=clamp(vR,0.,1.);vec3 alb=clamp(vC,0.,1.);
#ifdef SCR
 vec2 w_=abs(fract(vUv*180.)-.5);float fw=max(fwidth(vUv.x),fwidth(vUv.y))*180.;float al=mix(step(.36,max(w_.x,w_.y)),.44,smoothstep(.25,.7,fw));if(al<.05)discard;alb=vec3(.05,.052,.05);
#endif
#ifdef MAP
 vec4 t=texture(map,vUv);
 #ifdef LEAF
 float aa=clamp((t.a-.38)/max(fwidth(t.a),.05)+.5,0.,1.);if(aa<.03)discard;n=normalize(ng*.6+v*.5);
 #endif
alb*=t.rgb*t.rgb*(t.rgb*.305+.695);
 #ifdef NRM
 vec3 m=texture(nrm,vUv).xyz;n=bump(ng,vP,vUv,(m.xy*2.-1.)*bumpK);r=clamp(r+(m.z-textureLod(nrm,vUv,20.).z)*1.1,.06,1.);
 #endif
#endif
#ifdef FADE
 if(dyn<.5){float l=dot(alb,vec3(.3,.55,.15));alb=mix(alb,vec3(l)*vec3(1.10,1.02,.88),.52)*.86;}
#endif
#ifdef WOOD
 if(dyn<.5){float l=dot(alb,vec3(.33));alb=mix(alb,vec3(l)*vec3(1.05,1.08,1.08),WOOD);}
#endif
 float ao=dyn>.5?1.:sq(clamp(vL.b,0.,1.));vec3 an=abs(ng),W=dyn>.5?vO/12000.:vP;vec2 wu=an.y>.6?W.xz:(an.x>.6?W.zy:W.xy);vec4 g=texture(grunge,wu*.31+.13),g2=texture(grunge,wu*1.27);
 if(wear>0.){alb*=mix(1.,.62+.62*g.r,.75*wear);r=clamp(r+(g.r-.5)*.22*wear+(g2.b-.4)*.12*wear,.05,1.);if(dyn<.5){float dirt=(1.-smoothstep(.1,.75,ao))*(.35+.65*g2.r);alb*=mix(vec3(1.),vec3(.42,.36,.30),dirt*.6*wear);}}
#ifdef BRICK
 // soot under the caps, damp from the ground up, streaks where water comes down
 {vec2 w=an.x>.6?W.zy:W.xy;float run=smoothstep(.46,.72,texture(grunge,vec2(w.x*.35,w.y*.03),2.5).r);alb*=mix(1.,.45,run*.8);alb*=mix(.45,1.,smoothstep(-.1,1.1,W.y+(g2.r-.5)*.8));alb*=mix(1.,.55,smoothstep(.45,.8,g.g));}
#endif
#ifdef PLAST
 // old water, old hands
 if(OLD>.5){float st=smoothstep(.55,.66,texture(grunge,wu*.11+.4).r*.65+g2.r*.35),ed=st*(1.-smoothstep(.66,.76,texture(grunge,wu*.11+.4).r*.65+g2.r*.35));alb=mix(alb,alb*vec3(.66,.54,.38),st*.55+ed*.4);float run=smoothstep(.5,.75,texture(grunge,vec2(wu.x*.5,wu.y*.04),2.).r);if(an.y<.5)alb*=mix(1.,.72,run);}
#endif
 vec3 f0=mix(vec3(.04),alb,metal),da=alb*(1.-metal*.75),df=vec3(0.),sp=vec3(0.);
 {vec3 nx=dFdx(n),ny=dFdy(n);r=sqrt(clamp(r*r+min(.8*(dot(nx,nx)+dot(ny,ny)),.45),0.,1.));}if(dyn<.5)still(vP,ng,n,v,r,f0,ao,sq(clamp(vL.r,0.,1.))*MX.x,sq(clamp(vL.g,0.,1.))*MX.y,sq(clamp(vL.a,0.,1.))*MXD,df,sp);else{float q=max(dot(n,MD),0.);df+=kM*shade*opn(vP)*(q+vec3(.07,.10,.14)*(.6+.4*n.y));float hv;sp+=min(kM*shade*opn(vP)*q*specB(n,v,MD,max(r,.2),hv)*3.14*fres(f0,hv),vec3(.35));}
 if(dyn<.5&&ng.y>.7)for(int i=0;i<2;i++){if(GO[i].z<0.||abs(vP.y-GO[i].w)>.3)continue;vec2 d=vP.xz-GO[i].xy;df*=1.-.62*exp(-dot(d,d)*9.);}
 if(dyn>.5)lampD(vP,n,v,r,f0,1.,df,sp);{vec3 d1=vec3(0.),s1=d1;torch(vP,ng,n,v,r,f0,ao,d1,s1);float hq=dyn>.5&&heldF.w>0.?1.-.94*exp(-dot(vP-heldF.xyz,vP-heldF.xyz)*heldR*.12):1.;df+=d1*hq;sp+=s1*hq;}if(dyn>.5)sp=min(sp,vec3(.05)+f0*.30);
df+=amb*ao*vec3(.55,.75,1.);
 if(heldF.w>0.&&dyn>.5){float q=heldF.w*exp(-dot(vP-heldF.xyz,vP-heldF.xyz)*heldR);float gg=max(dot(n,normalize(v+vec3(0.,.55,0.))),0.);df+=q*vec3(1.,.90,.76)*(.10+.62*gg);sp+=q*f0*pow(gg,24.)*2.2*(dyn>.5?.5:1.);}
 o=vec4(air(da*df+sp+opn(vP)*refl(n,v,r,f0,ao)*(dyn>.5?shade:1.)*(1.-.9*inside(vP))+emitC*(ek>1.5?vec3(slit(vP.xz)):ek>.5?alb:vec3(1.)),vP),1.);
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
export const TX={};const NM=[['a/',['plank','woven','bark','plaster','stone']],['s2/',['brick','stuc','asph','tile']],['s4/',['clap','bead','mud']],['s6/',['crug']],['s11/',['conc']],['s3/',['tie','straw']]];export const LOOSE={},STAT=[],WARD=[];export let ATLAS={};
const none={value:V3(0,0,0)};
export function statMat(m,o={}){const D={};const mp=o.map||TX[m];if(mp)D.MAP=1;if(o.nrm||TX[m+'_n'])D.NRM=1;if(m==='leaf')D.LEAF=1;if((m==='plank'||m==='tie'||m==='bark')&&o.wood)D.WOOD=o.wood.toFixed(2);if(m==='scr')D.SCR=1;if(m==='woven')D.FADE=1;if(m==='brick')D.BRICK=1;if(m==='plaster')D.PLAST=1;if(o.inst)D.INST=1;return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:FS,defines:D,side:o.dyn||m==='leaf'||m==='scr'?THREE.DoubleSide:THREE.FrontSide,alphaToCoverage:m==='leaf',transparent:m==='scr'||m==='paint',depthWrite:m!=='scr'&&m!=='paint',polygonOffset:m==='paint',polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{...U,cage,map:{value:mp||null},nrm:{value:o.nrm||TX[m+'_n']||null},ek:{value:o.ek||0},...(o.mx||{}),metal:{value:o.metal??(m==='metal'?1:m==='gilt'?.8:0)},bumpK:{value:({brick:1.2,tie:1.15,woven:1.3,mud:1.3}[m]||1)},wear:{value:o.wear??({metal:.6,print:.35,plain:.4,leaf:0,scr:0,woven:.4,bead:.6,velvet:.5,gilt:.4}[m]??.8)},dyn:{value:o.dyn?1:0},shade:{value:o.shade??.8},emitC:o.emit||none,uvR:{value:V4()},cm:{value:1}}});}
export const cage={value:new THREE.Vector2()};U.lmH={value:.6};U.lmD={value:.6};export const dynMat=(m,o={})=>statMat(m,{...o,dyn:1});
// the windows: little panes in lead, a street lamp or a morning behind them, the lamps of the house in front. And two old mirrors
function paneMat(mir){return new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:COMMON+`in vec3 vP,vN;out vec4 o;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec2 q=abs(ng.x)>.5?vP.zy:vP.xy;vec4 g=texture(grunge,q*.55+.1),g2=texture(grunge,q*2.1);float du=.35+.8*smoothstep(.35,.7,g.r*.6+g2.r*.4);vec3 df=vec3(0.),sp=vec3(0.);vec3 n=normalize(ng+(g2.rgb-.5)*.10);torch(vP,ng,n,v,.3,vec3(.04),1.,df,sp);vec3 d1=vec3(0.),s1=d1;lampD(vP+ng*.2,n,v,.12,vec3(.04),1.,d1,s1);
 ${mir?'vec3 c=vec3(.10,.105,.10)*(df+d1*.5)*du+sp*.7+s1*2.+kM*.006+kL*.012*(1.-du*.4);':'float s=vP.x>0.?0.:3.;vec3 pc=panec(vP.z,vP.y,s);float ld=smoothstep(.36,.60,dot(pc,vec3(.5)));vec3 c=pc*.30*(df+d1*.35)*du*.35+sp*.35+s1*1.2;c+=kM*pc*(s>1.?.16:.05)*(.5+.6*du);float sk=smoothstep(2.6,4.2,vP.y);c+=kD*pc*pc*(s<1.?mix(.5,2.6,sk):.55)*(.7+.5*du);'}
 o=vec4(${mir===2?'c*.30':'air(c,vP)'},${mir===2?'.07+.10*du':'1.'});}`,uniforms:{...U,cage,uvR:{value:V4()},cm:{value:1}}});}
function geo(p,B,lo){const g=new THREE.BufferGeometry(),A=(T,o,n)=>new T(B,o,n),at=(k,a,n,nz)=>g.setAttribute(k,new THREE.BufferAttribute(a,n,nz));at('position',A(Int16Array,p.p,p.n*4),4);at('normal',A(Int8Array,p.N,p.n*4),4,true);at('uv',A(Uint16Array,p.u,p.n*2),2,true);at('color',A(Uint8Array,p.c,p.n*4),4,true);if(p.x!==undefined)at('lt',A(Uint8Array,p.x,p.n*4),4,true);
 g.setIndex(new THREE.BufferAttribute(p.b?A(Uint32Array,p.I,p.i):A(Uint16Array,p.I,p.i),1));g.boundingSphere=new THREE.Sphere(V3(0,0,0),lo?1e9:p.R/p.s);return g;}
export const LN8=['a','b','c','d','k','l','m','n','o','q','r','s','v','w'],SHADE=Object.fromEntries(LN8.map(k=>[k,{value:V3(0,0,0)}])),CHIM=Object.fromEntries(LN8.map(k=>[k,{value:V3(0,0,0)}])),GLOW={value:V3(0,0,0)};let lfd=null;const LFD=()=>lfd??=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,side:THREE.DoubleSide,colorWrite:false,uniforms:{map:{value:TX.leaf},uvR:{value:V4(0,0,1,1)}},vertexShader:'precision highp float;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;in vec3 position;in vec2 uv;out vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;uniform sampler2D map;in vec2 u;out vec4 o;void main(){if(texture(map,u).a<.4)discard;o=vec4(1.);}'});
export async function loadWorld(step=()=>{}){
 const jobs=[],J=(p,f)=>jobs.push(p.then(x=>{f(x);step();}));for(const[d,L]of NM)for(const n of L){J(tex(d+n+'.webp'),t=>TX[n]=t);J(tex(d+n+'_n.webp'),t=>TX[n+'_n']=t);}J(tex('s14/print.webp',true),t=>TX.print=t);J(tex('a/grunge.webp'),t=>U.grunge.value=t);
 for(const[k,u]of[['M','gM'],['H','gH'],['A','gA_'],['D','gD']])J(tex('s14/g_'+k+'.webp',false,false),t=>{t.anisotropy=4;U[u].value=t;});const D={};for(const f of['place','things'])J(fetch('s14/'+f+'.json').then(r=>r.json()),j=>D[f]=j);await Promise.all(jobs);
 ATLAS=D.place.atlas;const key=k=>k,EK={k:1,o:1,s:2,m:0};
 for(const[F,L,out]of[[D.place,D.things,STAT]]){const wd=0;if(!wd){U.MX.value.set(...F.max.slice(0,3));U.MXD.value=F.max[3];}const mx=wd?{MX:{value:V3(...F.max.slice(0,3))},MXD:{value:F.max[3]}}:{};let B=b64(F.d);F.d=null;
  for(const p of F.parts){let m;const[pr,lk]=p.r.split('-');p.r=pr;if(p.r==='g'){if(wd)continue;m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:GFS,uniforms:{...U,cage,asph:{value:TX.asph},asph_n:{value:TX.asph_n},uvR:{value:V4()},cm:{value:1}}});}else if(p.r==='glass3'){m=paneMat(2);m.transparent=true;m.depthWrite=false;}else if(p.r==='glass'||p.r==='glass2')m=paneMat(p.r==='glass2');else m=statMat(p.m,{...(p.r==='shade'?{metal:0,wear:0,emit:SHADE[key(lk)],ek:EK[lk]||0}:{})});
   m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm*(p.m==='print'?.52:1);const o=new THREE.Mesh(geo(p,B),m);o.scale.setScalar(p.s);o.position.set(...p.o);o.matrixAutoUpdate=false;o.updateMatrix();o.updateMatrixWorld();if(p.r==='g')o.frustumCulled=false;o.userData={m:p.m,r:p.r};if(p.r==='lan'||p.r==='shade'||p.r==='glass'||p.r==='ink'||p.r==='glass2'||p.r==='glass3')o.userData.nosh=1;if(wd)o.visible=false;scene.add(o);out.push(o);}
  B=b64(L.d);L.d=null;for(const p of L.parts){const name=p.r.replace('d_','');const G=LOOSE[name]??=Object.assign(new THREE.Group(),{name}),in_=name==='fan1'||name==='fan2';const m=dynMat(p.m,{inst:in_});m.uniforms.uvR.value.set(...p.ul,...p.ur);m.uniforms.cm.value=p.cm*(p.m==='print'?.6:1);const o=in_?new THREE.InstancedMesh(geo(p,B,true),m,300):new THREE.Mesh(geo(p,B,true),m);if(in_){o.userData.base=new THREE.Matrix4().makeScale(p.s,p.s,p.s).setPosition(...p.o);o.count=0;}else{o.scale.setScalar(p.s);o.position.set(...p.o);}o.frustumCulled=false;o.userData.m=p.m;G.add(o);}}}
export const isIn=(x,z)=>roomAt(x,z)>0;
// ---- the light that throws shadows
export const torch={on:false,k:0,lit:0,pow:11,mode:0,q:new THREE.Quaternion(),cam:new THREE.PerspectiveCamera(60,1,.12,26),lp:V3(0,0,0),tr:null};
const depthM=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false}),BIAS=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);const d3=V3(0,0,0),p3=V3(0,0,0);
const FL=V3(1,.90,.74),LN=V3(1,.66,.34),TN=V3(1,.93,.80);
export function torchPose(pos,quat,dt,yaw=0){torch.q.slerp(quat,1-Math.exp(-12*dt));const c=torch.cam,T=torch.tr;let f,n,r;U.lan.value=T?2:torch.mode;
 if(T){f=97;n=.35;r=90;c.position.copy(T.p);p3.copy(T.to);}else if(torch.mode){f=138;n=.09;r=30;c.position.copy(torch.lp);p3.set(-Math.sin(yaw),-.42,-Math.cos(yaw)).add(c.position);}else{f=60;n=.12;r=26;d3.set(.17,-.16,-.18).applyQuaternion(quat);c.position.copy(pos).add(d3);p3.set(0,0,-4).applyQuaternion(torch.q).add(pos);}
 if(c.fov!==f||c.near!==n){c.fov=f;c.near=n;c.far=r;c.updateProjectionMatrix();}c.up.set(0,1,0);c.lookAt(p3);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();U.tP.value.copy(c.position);c.getWorldDirection(U.tD.value);U.tM.value.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
 const P=U.tP.value,D=U.tD.value;if(T){U.tI.value=T.k;U.tC.value.copy(TN);U.bC.value.set(0,0,0);return;}if(torch.mode){U.tI.value=torch.lit*6.5;U.tC.value.copy(LN);U.bC.value.set(0,0,0);return;}
 let t=6;if(D.y<-.02)t=Math.min(t,(-.2-P.y)/D.y);if(isIn(P.x,P.z))t=Math.min(t,2.2);U.tC.value.copy(FL);U.bP.value.copy(P).addScaledVector(D,Math.max(.1,t-.35));const k=torch.k*torch.pow*.05/(1+t*.25);U.bC.value.set(k,k*.84,k*.62);U.tI.value=torch.k*torch.pow;}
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
 const hk=(torch.tr?torch.tr.k*.0022:torch.mode?torch.lit*.009:torch.k*.034)*FX.haze;if(hk>.0005){const T=Math.tan(cam.fov*Math.PI/360);haze.uniforms.fv.value.set(T*cam.aspect,T);pass(haze,hz);}
 const o=out.uniforms;o.t.value=main.texture;for(let i=0;i<3;i++)o['b'+i].value=B[i][1].texture;o.px.value.set(1/main.width,1/main.height);o.hp.value.set(.5/hz.width,.5/hz.height);for(const k of['heat','fade','ca','grain','vig','sat','dof','red','stat','lid','warp'])o[k].value=FX[k];o.flash.value=opt.flash?FX.flash:FX.flash*.2;o.hk.value=hk>.0005?hk:0;o.expo.value=FX.expo*[.75,1,1.35][opt.bright]*1.6;pass(out,null);}
export function pace(dt){if(document.hidden||window.__manual)return;Q.slow=lerp(Q.slow||dt,dt,.02);if(Q.slow>.030&&Q.v>.5){Q.v-=.1;Q.slow=.02;size();store.set('q',Q.v);}}
