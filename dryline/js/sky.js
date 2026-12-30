// The sky, the storm and the tornado: one ray-marched pass at low size, then the final picture.
import * as THREE from '../lib/three.min.js';
export const U={// shared by everything that is lit
 uTime:{value:0},uMeso:{value:new THREE.Vector4()},uSun:{value:new THREE.Vector3()},uInvView:{value:new THREE.Matrix4()},uFlash:{value:new THREE.Vector4(0,900,0,0)},uWind:{value:new THREE.Vector3(-1,0,6)},uWet:{value:0},uNight:{value:0}};
function noise3(S=64){// R: billowy, G: fine cells. Tiles in every direction
 const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(4711),out=new Uint8Array(S*S*S*2),sm=t=>t*t*t*(t*(t*6-15)+10);
 const lat=p=>{const a=new Float32Array(p*p*p);for(let i=0;i<a.length;i++)a[i]=rnd();return{p,a}},L=[4,8,16,32].map(lat);
 const val=(l,x,y,z)=>{const p=l.p,a=l.a;x*=p;y*=p;z*=p;const i=x|0,j=y|0,k=z|0,u=sm(x-i),v=sm(y-j),w=sm(z-k),i2=(i+1)%p,j2=(j+1)%p*p,k2=(k+1)%p*p*p,J=j*p,K=k*p*p,m=(p,q,t)=>p+(q-p)*t;return m(m(m(a[i+J+K],a[i2+J+K],u),m(a[i+j2+K],a[i2+j2+K],u),v),m(m(a[i+J+k2],a[i2+J+k2],u),m(a[i+j2+k2],a[i2+j2+k2],u),v),w)};
 const cells=p=>{const a=new Float32Array(p*p*p*3);for(let i=0;i<a.length;i++)a[i]=rnd();return(x,y,z)=>{x*=p;y*=p;z*=p;const i=x|0,j=y|0,k=z|0;let b=9;for(let c=-1;c<2;c++)for(let d=-1;d<2;d++)for(let e=-1;e<2;e++){const q=(((i+e+p)%p)+((j+d+p)%p)*p+((k+c+p)%p)*p*p)*3,u=i+e+a[q]-x,v=j+d+a[q+1]-y,w=k+c+a[q+2]-z,r=u*u+v*v+w*w;if(r<b)b=r}return 1-Math.min(1,Math.sqrt(b))}},W1=cells(5),W2=cells(12);
 let o=0;for(let z=0;z<S;z++)for(let y=0;y<S;y++)for(let x=0;x<S;x++){const a=x/S,b=y/S,c=z/S,f=val(L[0],a,b,c)*.5+val(L[1],a,b,c)*.27+val(L[2],a,b,c)*.15+val(L[3],a,b,c)*.08,w=W1(a,b,c),w2=W2(a,b,c);out[o++]=Math.min(255,255*(f*.62+w*.38));out[o++]=Math.min(255,255*(w2*.6+val(L[2],a,b,c)*.25+val(L[3],a,b,c)*.15))}
 const t=new THREE.Data3DTexture(out,S,S,S);t.format=THREE.RGFormat;t.minFilter=t.magFilter=THREE.LinearFilter;t.wrapS=t.wrapT=t.wrapR=THREE.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
const COMMON=`precision highp float;precision highp sampler3D;
uniform sampler3D uN;uniform vec3 uCam,uSun,uZen,uHor,uGlow,uCloud,uLit,uSunC,uAmb,uGnd,uHaze,uDust;uniform float uTime,uH,uWall,uMs,uNight;uniform vec4 uMeso,uFlash;
uniform vec4 uA[2],uB[2],uC[2];// A: x,z,radius,cond  B: lean x,z,top radius,dust  C: multi,spin,rope,phase
uniform vec4 uR[3];uniform vec2 uDk;uniform vec2 uWC;uniform float uWS;
float sq(float x){return x*x;}
float erfA(float x){float a=abs(x);float t=1.+a*(.278393+a*(.230389+a*(.000972+a*.078108)));t*=t;t*=t;return sign(x)*(1.-1./t);}
// rain between the eye and t: soft upright columns, summed without steps
float rainOD(vec3 o,vec3 d,float t){float s=0.;float hl=max(length(d.xz),1e-3);vec2 q=d.xz/hl;t*=hl;for(int i=0;i<3;i++){vec4 b=uR[i];vec2 c=b.xy-o.xz;float m=dot(c,q),h=dot(c,c)-m*m;s+=b.w*exp(-h/(b.z*b.z))*b.z*.886*(erfA((t-m)/b.z)-erfA(-m/b.z));}
 float up=d.y/hl;return s/900.*mix(1.,.0,smoothstep(.25,1.1,up));}
vec3 sky(vec3 d){
 float up=max(d.y,0.);vec2 az=normalize(d.xz+1e-5),sa=normalize(uSun.xz);float toS=dot(az,sa)*.5+.5;
 vec3 hz=mix(uHor*vec3(.52,.62,.78),uHor,smoothstep(.15,.9,toS));
 vec3 c=mix(hz,uZen,1.-exp(-up*4.2));
 c+=uGlow*(pow(toS,5.)*exp(-up*7.)*.75+pow(max(dot(d,uSun),0.),40.)*.8);
 // high anvil spread out over everything downwind
 if(d.y>.0){float t=(7200.-uCam.y)/max(d.y,.02);vec2 p=uCam.xz+d.xz*t;vec2 q=p-uMeso.xy-(uMeso.zw*4300.-vec2(-uMeso.w,uMeso.z)*1630.);float r=length(q*vec2(.85,1.));
  float n=texture(uN,vec3(p/21000.,.3+uTime*.0004)).r,n2=texture(uN,vec3(p/5200.,.1)).g,n3=texture(uN,vec3(p/52000.,.7)).r;
  float e=smoothstep(15500.,9500.,r+(n-.5)*9000.+(n3-.5)*5000.)*smoothstep(.012,.10,d.y);
  vec3 a=mix(uCloud*.95,uCloud*1.9,n2*.6+n*.4);float edge=smoothstep(6000.,14500.,r)*toS;a+=uLit*(.10+.42*edge)*(.45+.8*n2);a+=vec3(.7,.75,1.)*uFlash.w*.05;
  c=mix(c,a,e*.95);
  // low broken cloud
  float t2=(1500.-uCam.y)/max(d.y,.02);p=uCam.xz+d.xz*t2+uTime*vec2(9.,-5.);float m=texture(uN,vec3(p/9000.,.5)).r*.65+texture(uN,vec3(p/2300.,.2)).r*.35,k=smoothstep(.50,.66,m)*smoothstep(.03,.16,d.y)*smoothstep(26000.,9000.,t2);
  float m2=texture(uN,vec3((p+sa*260.)/2300.,.2)).r;vec3 b=mix(uCloud*1.3,uLit*.75+uCloud,clamp(.35+(m-m2)*2.2+toS*.25,0.,1.));c=mix(c,b,k*.8);}
 return c;}
vec3 hazeCol(vec3 d){vec2 az=normalize(d.xz+1e-5);float toS=dot(az,normalize(uSun.xz))*.5+.5;return mix(uHaze*vec3(.62,.72,.86),uHaze+uGlow*.16,smoothstep(.2,1.,toS))+vec3(.5,.55,.8)*uFlash.w*.05;}
`;
const VOL=`
uniform int uSteps;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x+s*p.y,-s*p.x+c*p.y);}
vec2 axis(int i,float y,out float h){h=clamp(y/uH,0.,1.);vec4 b=uB[i],c=uC[i];float k=c.z;vec2 q=uA[i].xy+b.xy*h*h;q+=vec2(sin(h*5.+c.w+uTime*.23),cos(h*4.2+c.w*2.-uTime*.19))*h*(1.-h)*(34.+115.*k)*k;return q;}
float prof(int i,float h){vec4 a=uA[i];float r=mix(a.z,uB[i].z,pow(h,1.55))+smoothstep(.44,.80,h)*(70.+a.z*.55);r*=1.+.10*sin(h*9.+uC[i].w+uTime*.4)*uC[i].z;float tip=1.-a.w;return r*smoothstep(tip-.02,tip+.34,h+.34*step(.995,a.w));}
float gN,gB,gW,gU;vec3 gT;
float funnel(int i,vec3 p){float h;vec2 c=axis(i,p.y,h);if(uA[i].w<.03)return 1e5;float r=prof(i,h);vec2 q=p.xz-c;float l=length(q),d=l-r;
 if(uC[i].x>.5&&h<.62){float R=uA[i].z*.62*(1.-h*.5);float m=1e5;for(int k=0;k<3;k++){float a=uC[i].y+float(k)*2.094+h*1.6;vec2 o=vec2(cos(a),-sin(a))*R;m=min(m,length(q-o)-uA[i].z*(.17+.35*h*h));}d=mix(m,d,smoothstep(.30,.62,h));}
 float amp=min(r*.34,60.)+4.;if(d<amp*1.6){vec2 w=rot(q,-uC[i].y*1.-h*5.);float s=1./(r*2.6+70.);vec3 e=vec3(w.x*s,p.y*s*.55-uTime*.06,w.y*s);float n=texture(uN,e).r;float n2=texture(uN,e*2.7).g;gN=n*.65+n2*.35;d+=(gN-.45)*amp*1.15;}
 float tip=(1.-uA[i].w)*uH;return max(d,(tip-p.y)*.8);}
float dust(int i,vec3 p,out float den){float R=uA[i].z,D=uB[i].w,R3=min(R,300.);den=0.;if(D<.03)return 1e5;vec2 q=p.xz-uA[i].xy;float l=length(q),hd=(26.+R3*.95)*(.5+D*.6),w=R+R3*.35+20.+p.y*.42;float d=max(l-w*1.25,p.y-hd*2.6);if(d<12.){vec2 e=rot(q,-uC[i].y*.8);float s=1./(R3*1.5+48.);float n=texture(uN,vec3(e.x*s,p.y*s*.8-uTime*.05,e.y*s)).r,n2=texture(uN,vec3(e.x*s*3.1,p.y*s*2.6-uTime*.1,e.y*s*3.1)).g;
  float f=n*.6+n2*.4;den=smoothstep(.34,.72,f+.42*smoothstep(w*1.25,w*.35,l)-.36*p.y/hd+.10)*exp(-p.y/hd*.9)*D*smoothstep(w*1.25,w*.80,l+(n2-.5)*w*.35);}return d;}
float body(vec3 p,out float hb){vec2 q=p.xz-uMeso.xy;float r=length(q);hb=uH;
 float R=2250.+max(p.y-uH,0.)*.16+90.*sin(p.y/150.)*smoothstep(4200.,900.,p.y)+smoothstep(4300.,7200.,p.y)*3800.;
 vec2 qe=vec2(dot(q,uMeso.zw),dot(q,vec2(-uMeso.w,uMeso.z)));float re=length(qe*vec2(.78,1.));
 vec2 qw=p.xz-uWC;float rw=length(qw),wl=smoothstep(760.,430.,rw/uWS+sin(atan(qw.y,qw.x)*3.+uMs*9.)*60.)*uWall;hb-=wl*185.+smoothstep(420.,60.,rw/uWS)*95.*uWall;hb+=smoothstep(900.,2300.,re)*150.;
 float d=max(hb-p.y,(re-R)*.8);gU=step((re-R)*.8+200.,hb-p.y);
 if(d<330.){vec2 w=mix(rot(q,-uMs),rot(qw,-uMs*4.),step(.02,wl));float n=texture(uN,vec3(w/2900.,p.y/2300.)).r,n2=texture(uN,vec3(w/760.,p.y/900.)).r;float hi=smoothstep(uH+350.,uH+1500.,p.y);d+=(n-.5)*mix(210.,560.,hi)*(1.-wl*.6)+(n2-.5)*mix(120.,230.,hi);
  float n3=.5;if(d<70.&&d>-100.){n3=texture(uN,vec3(w/230.,p.y/230.)).g;d+=(n3-.45)*52.;}gN=n*.35+n2*.4+n3*.25;gB=n;gW=wl;}
 return d;}
vec4 march(vec3 o,vec3 dir,float jit,out float depth){
 vec3 col=vec3(0.);float T=1.,t=0.,wd=0.,ws=0.;depth=6e4;float tmax=dir.y<-.0005?min(24000.,(o.y+2.)/-dir.y):24000.;
 vec3 bl=normalize(vec3(uSun.x,.0,uSun.z));t=1.+jit*6.;
 for(int s=0;s<uSteps;s++){vec3 p=o+dir*t;if(t>tmax||T<.02||p.y>9200.)break;
  float hb;float dB=body(p,hb),nB=gN;float d=dB;int id=-1;float dn=1e5,dd=1e5,den=0.;int di=0;vec3 cc;
  for(int i=0;i<2;i++){float f=p.y<uH+160.?funnel(i,p):1e5;if(f<dn){dn=f;if(f<d)id=i;gT.x=gN;}float e;float u=dust(i,p,e);if(u<dd){dd=u;}if(e>den){den=e;di=i;}}
  float soft=id>=0?max(5.,uA[id].z*.16):mix(16.,60.,clamp(t/6000.,0.,1.));d=min(d,dn);float st;
  if(d<soft*.35||den>.01){float a=0.;vec3 c=vec3(0.);
   st=id>=0||den>.01?max(4.+t*.0035,(id>=0?uA[id].z:uA[di].z)*.16):max(18.,t*.012);
   if(d<soft*.35){a=clamp((soft*.35-d)/soft,0.,1.);
    if(id>=0){float h;vec2 ax=axis(id,p.y,h);vec3 n=normalize(vec3(p.xz-ax,.0)).xzy;n.y=-.12;float nz=(gT.x-.5);float w=dot(n,bl)*.5+.5;float lee=smoothstep(.12,1.,w+nz*1.5);
     vec3 amb=mix(uCloud*.80,uHor*.34+uGlow*.09,lee*lee);float su=clamp(dot(n,uSun)*1.05+.08+nz*2.4,0.,1.)*smoothstep(uH*.95,uH*.18,p.y);
     c=amb+uSunC*.115*su;c*=.50+1.0*clamp(gT.x+.03,0.,1.);c=mix(c,uCloud*(.14+.62*gT.x)+uHor*.035*lee,smoothstep(.30,.60,h)*.95);c=mix(c,uDust*(uAmb*.40+uSunC*.09*su),smoothstep(.34,0.,h)*.65*uB[id].w);c*=1.-(id==0?uDk.x:uDk.y)*(.62-.30*lee*lee*smoothstep(.55,.0,h));
    }else{vec2 q=p.xz-uMeso.xy;float hi=smoothstep(hb+140.,hb+900.,p.y);float side=dot(normalize(q),bl.xz);
     float bg=gB,ww=gW;vec2 wq=rot(q+bl.xz*420.,-uMs);float n1=texture(uN,vec3(wq/2900.,(p.y+160.)/2300.)).r,em=clamp(1.35-nB*1.75,0.,1.);
     float rim=smoothstep(300.,2600.,dot(q,bl.xz)+300.);vec3 low=uCloud*(.22+1.0*em)+uHor*(.015+.24*rim)*(.15+1.1*em*em)+uGlow*.08*rim*em;low*=1.-.42*ww;low+=uGnd*.05;
     float sl=clamp(side*.70+.34+(n1-bg)*1.1+(.5-nB)*.55+.10*sin(p.y/115.+gB*5.)*smoothstep(4500.,1500.,p.y),0.,1.);sl=mix(sl,sl*sl*(3.-2.*sl),.5);vec3 up=mix(uCloud*1.25+uZen*.22,uLit*.95,sl*sl);up*=.72+.28*smoothstep(900.,4200.,p.y);c=mix(low,up,hi);}
    vec3 fl=p-uFlash.xyz;c+=vec3(.72,.78,1.15)*uFlash.w*(1.6/(1.+dot(fl,fl)/5.e5)+.03)*(id>=0?.10:.35+nB*1.2);a*=st/soft*1.7;}
   if(den>.01){vec3 rr=p-vec3(uA[di].x,0.,uA[di].y);float su=clamp(dot(normalize(vec3(rr.x,30.,rr.z)),uSun)*.7+.45,0.,1.);vec3 dc=uDust*(uAmb*.50+uSunC*.13*su+uHor*.10);dc*=1.15-.75*smoothstep(.1,.9,den)+.3*su;float da=den*st/(uA[di].z*.40+14.);float k=da/(da+a+1e-4);c=mix(c,dc,clamp(k,0.,1.));a+=da;c+=vec3(.6,.65,1.)*uFlash.w*.12;}
   a=1.-exp(-a*1.6);float w=T*a;col+=c*w;wd+=t*w;ws+=w;T*=1.-a;
  }else{float lim=min(dn,dd>0.?dd+3.:6.+max(uA[0].z,uA[1].z)*.16);float sB=dB;if(gU>.5&&dB>110.)sB=dB/clamp(dir.y*1.4+.05,.30,1.);sB+=max(float(s)-24.,0.)*max(float(s)-24.,0.)*.05;st=max(min(sB,lim)*.72,2.5+t*.004);}
  t+=st;}
 if(ws>.004)depth=wd/ws;return vec4(col,1.-T);}
`;
const mat=(fs,u,def={})=>new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:fs,uniforms:u,depthTest:false,depthWrite:false,defines:def});
export class Sky{
 constructor(R,phone){this.R=R;this.phone=phone;this.steps=phone?58:92;this.div=phone?3:2.6;const v=()=>({value:new THREE.Vector3()}),v4=n=>({value:Array.from({length:n},()=>new THREE.Vector4())});
  this.u={uN:{value:noise3()},uCam:v(),uSun:U.uSun,uZen:v(),uHor:v(),uGlow:v(),uCloud:v(),uLit:v(),uSunC:v(),uAmb:v(),uGnd:v(),uHaze:v(),uDust:v(),uTime:U.uTime,uH:{value:780},uWall:{value:1},uMs:{value:0},uMeso:U.uMeso,uFlash:U.uFlash,uNight:U.uNight,uA:v4(2),uB:v4(2),uC:v4(2),uR:v4(3),uWC:{value:new THREE.Vector2()},uWS:{value:1},uDk:{value:new THREE.Vector2()},uSteps:{value:this.steps},uInvVP:{value:new THREE.Matrix4()},uPrevVP:{value:new THREE.Matrix4()},uH0:{value:null},uH1:{value:null},uKeep:{value:0},uFr:{value:0},uPx:{value:new THREE.Vector2()}};
  this.scene=new THREE.Scene();this.cam=new THREE.Camera();this.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2));this.q.frustumCulled=false;this.scene.add(this.q);
  this.mV=mat(COMMON+VOL+`in vec2 vUv;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;uniform mat4 uInvVP,uPrevVP;uniform sampler2D uH0,uH1;uniform float uKeep,uFr;uniform vec2 uPx;
void main(){vec4 a=uInvVP*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*uFr,vec2(.06711056,.00583715))));float z;vec4 c=march(uCam,d,j,z);vec3 s=sky(normalize(vec3(d.x,max(d.y,.0),d.z)));
 vec4 q=uPrevVP*vec4(uCam+d*min(z,30000.),1.);vec2 u=q.xy/q.w*.5+.5;float k=uKeep*step(0.,q.w);k*=step(abs(u.x-.5),.5)*step(abs(u.y-.5),.5);vec4 h0=texture(uH0,u),h1=texture(uH1,u);
 vec4 b=vec4(s,log2(max(z,1.)));o0=mix(c,h0,k);o1=mix(b,h1,k);}`,this.u);
  this.pm=new THREE.PMREMGenerator(R);
  this.mE=mat(COMMON+VOL+`in vec2 vUv;out vec4 o;void main(){float a=(vUv.x-.5)*6.2831853,e=(vUv.y-.5)*3.14159265;vec3 d=vec3(cos(e)*cos(a),sin(e),cos(e)*sin(a));float z;vec3 s=sky(normalize(vec3(d.x,max(d.y,0.),d.z)));vec4 c=march(uCam,normalize(vec3(d.x,max(d.y,.004),d.z)),.5,z);s=s*(1.-c.a)+c.rgb;s=mix(s,uGnd*(uAmb*.6+uSunC*.12),smoothstep(.0,-.05,d.y));o=vec4(min(s,vec3(12.)),1.);}`,this.u);
  this.rE=new THREE.WebGLRenderTarget(160,80,{type:THREE.HalfFloatType,depthBuffer:false});this.rE.texture.mapping=THREE.EquirectangularReflectionMapping;
  const w={value:null};this.pu={...this.u,uS:w,uZ:{value:null},uV0:{value:null},uV1:{value:null},uB2:{value:null},uNF:{value:new THREE.Vector2(.1,3e4)},uExp:{value:1},uDrops:{value:0},uCamMode:{value:0},uAsp:{value:1},uHurt:{value:0},uRain:{value:0},uVP:{value:new THREE.Matrix4()},uFx:{value:1},uAO:{value:null},uAx:{value:new THREE.Vector3()},uWt:{value:0},uScope:{value:0},uClr:{value:0}};
  this.mP=mat(COMMON+`in vec2 vUv;out vec4 o;uniform sampler2D uS,uZ,uV0,uV1,uB2;uniform mat4 uInvVP;uniform vec2 uNF,uPx;uniform sampler2D uAO;uniform mat4 uVP;uniform float uWt;uniform vec3 uAx;uniform float uClr,uExp,uDrops,uCamMode,uAsp,uHurt,uRain,uFx,uFr;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 uv=vUv;
 if(uDrops>.01){for(int i=0;i<2;i++){float s=i==0?7.:13.;vec2 g=vec2(uv.x*uAsp,uv.y)*s;g.y+=uTime*(i==0?.10:.03);vec2 c=floor(g),f=fract(g)-.5;float r=hh(c+float(i)*17.),b=fract(uTime*.13+r*7.);vec2 p=(vec2(hh(c+3.),hh(c+9.))-.5)*.55;float z=(.05+.13*r)*smoothstep(1.,.7,b)*step(1.-uDrops*.8,hh(c+21.));if(z<.012)continue;vec2 e=f-p;float l=length(e*vec2(1.,.8));uv+=e*smoothstep(z,z*.3,l)*vec2(1./uAsp,1.)*-1.6/s*2.;}}
 float zb=texture(uZ,uv).r;float z=uNF.x*uNF.y/(uNF.y-zb*(uNF.y-uNF.x));vec4 a=uInvVP*vec4(uv*2.-1.,1.,1.);vec3 d=normalize(a.xyz/a.w-uCam);vec4 f4=uInvVP*vec4(0.,0.,1.,1.);float dist=z/max(dot(d,normalize(f4.xyz/f4.w-uCam)),.05);
 vec4 v0=texture(uV0,uv),v1=texture(uV1,uv);float vz=exp2(v1.a);bool isSky=zb>=.99999;
 vec3 hz=hazeCol(d);vec3 c;float zs=isSky?26000.:dist;
 vec4 sc=texture(uS,uv);c=isSky?v1.rgb:sc.rgb;
 if(uAx.z>0.&&!isSky&&z<260.){vec2 A1=uAx.xy*vec2(1.,.5),A2=uAx.xy*vec2(-.5,1.);float ao=(texture(uAO,uv+A1).r+texture(uAO,uv-A1).r+texture(uAO,uv+A2).r+texture(uAO,uv-A2).r+texture(uAO,uv+A1*2.4).r+texture(uAO,uv-A1*2.4).r+texture(uAO,uv+A2*2.4).r+texture(uAO,uv-A2*2.4).r)*.5*.25;c*=mix(1.,ao*ao*.35+ao*.65,uAx.z*(sc.a>.93&&sc.a<.95?.45:1.));}
 if(!isSky&&sc.a<.875&&sc.a>.36&&uWt>.02&&d.y<0.){float rf=(.88-sc.a)*2.;vec3 P=uCam+d*dist,m=normalize(vec3((texture(uN,vec3(P.xz/.9,uTime*.25)).g-.5)*.030,1.,(texture(uN,vec3(P.zx/.9,uTime*.25+.5)).g-.5)*.030)),rd=reflect(d,m);float t=.25+dist*.012,sp=t*.55,hit=0.;vec2 hu=vec2(0.);for(int i=0;i<18;i++){vec4 h=uVP*vec4(P+rd*t,1.);vec2 u=h.xy/h.w*.5+.5;if(u.x<0.||u.x>1.||u.y>1.)break;float zz=uNF.x*uNF.y/(uNF.y-textureLod(uZ,u,0.).r*(uNF.y-uNF.x));float dz=h.w-zz;if(dz>0.&&dz<sp*1.8+.25){hit=smoothstep(0.,.08,u.x)*smoothstep(1.,.92,u.x)*smoothstep(1.,.9,u.y);hu=u;break;}t+=sp;sp*=1.32;}if(hit>0.){vec3 rc=textureLod(uS,hu,0.).rgb;float fr=.10+.90*pow(1.-max(-d.y,0.),5.);c=mix(c,rc*.9+c*.08,hit*clamp(rf*(.35+fr),0.,.88));}}
 float k=uNight>.5?1./9000.:1./11500.;
 c=mix(hz,c,exp(-zs*k*(isSky?.18:1.)));
 float od=rainOD(uCam,d,zs);vec3 rc=mix(uHaze*vec3(.62,.72,.80),hz,.35)*(uNight>.5?1.:.62);
 // streaks hanging in distant rain
 float ang=atan(d.z,d.x);float sn=texture(uN,vec3(ang*3.,d.y*.55+uTime*.006,.2)).r*.6+texture(uN,vec3(ang*11.,d.y*.9+uTime*.02,.6)).r*.4;od*=.55+.9*sn;
 float vis=isSky?1.:smoothstep(-.06,.02,(dist-vz)/max(vz,1.));if(!isSky)vis*=mix(1.,.22+.78*smoothstep(16.,110.,dist),uClr);
 if(v0.a>.002&&vis>0.){float odc=rainOD(uCam,d,min(vz,zs))*(.55+.9*sn);vec3 cc=v0.rgb/max(v0.a,.002);cc=mix(hz,cc,exp(-vz*k*.55));
  c=mix(rc,c,exp(-od*1.25));float ca=v0.a*vis;c=mix(c,mix(rc,cc,exp(-odc*1.25)),ca);}
 else c=mix(rc,c,exp(-od*1.25));
 if(isSky)c=c*(1.-clamp(sc.a,0.,1.))+sc.rgb;
 if(uFx>.5)c+=texture(uB2,uv).rgb*.55;
 c*=uExp;c=aces(c);
 // grade: cool shadows, warm lights, a little less green
 float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.10);c=mix(c*vec3(.95,1.,1.05),c*vec3(1.03,1.,.965),smoothstep(.12,.75,l));
 vec2 w=vUv-.5;c*=1.-dot(w,w)*(uCamMode>.5?.62:.42);c=mix(c,vec3(c.r*.9+.12,c.g*.55,c.b*.5),uHurt*smoothstep(.2,.7,length(w)));
 c=pow(max(c,0.),vec3(1./2.2));c+=(hh(gl_FragCoord.xy+fract(uTime)*91.)-.5)*(uCamMode>.5?.022:.012);o=vec4(c,1.);}`,this.pu);
  // contact shading: how closed-in each spot is, read from the depth picture at half size
  this.mO=mat(`precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uZ;uniform vec2 uNF,uTx;uniform vec4 uPr;uniform float uN8;
float lz(vec2 u){return uNF.x*uNF.y/(uNF.y-textureLod(uZ,u,0.).r*(uNF.y-uNF.x));}
vec3 vp(vec2 u){float z=lz(u);return vec3((u*2.-1.)*uPr.xy*z,z);}
void main(){vec2 px=uTx;ivec2 ip=ivec2(vUv/px);vec2 uv=(vec2(ip/1)+.5)*px;vec3 P=vp(uv);if(P.z>260.){o=vec4(1.);return;}
 vec3 a=vp(uv+vec2(px.x,0.))-P,b=P-vp(uv-vec2(px.x,0.)),c=vp(uv+vec2(0.,px.y))-P,d=P-vp(uv-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));if(dot(n,P)>0.)n=-n;
 float R=min(1.25+P.z*.008,P.z*.30),pr=min(R/P.z/uPr.y*.5,.16),g=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),s=0.;
 for(float i=0.;i<uN8;i++){float r=(i+.35+g*.6)/uN8,A=(i*2.39996+g*6.2832);vec2 e=vec2(cos(A)*uPr.y/uPr.x,sin(A))*pr*r*r+vec2(cos(A),sin(A))*px*1.2;vec3 v=vp(uv+e)-P;float L=dot(v,v);s+=max(0.,dot(v,n)/sqrt(L+1e-5)-.10-.0006*P.z)*smoothstep(R*R*1.8,R*R*.2,L);}
 float ao=clamp(1.-s*2.1/uN8,0.,1.);o=vec4(mix(ao,1.,smoothstep(160.,260.,P.z)));}`,{uZ:{value:null},uNF:{value:new THREE.Vector2()},uTx:{value:new THREE.Vector2()},uPr:{value:new THREE.Vector4()},uN8:{value:7}});
  this.mB=mat(`precision highp float;in vec2 vUv;out vec4 o;uniform sampler2D uS;uniform vec2 uD;uniform float uT;void main(){vec3 s=vec3(0.);float w=0.;for(int i=-4;i<=4;i++){float g=exp(-float(i*i)/7.);vec3 c=texture(uS,vUv+uD*float(i)).rgb;if(uT>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uT,uT*2.,l);c=min(c,vec3(8.));}s+=c*g;w+=g;}o=vec4(s/w,1.);}`,{uS:{value:null},uD:{value:new THREE.Vector2()},uT:{value:0}});
  this.fr=0;this.rt=[];this.VP=new THREE.Matrix4();this.PV=new THREE.Matrix4();this.fresh=true}
 light(L,soil,rot=0){const u=this.u,s=(k,a)=>u[k].value.set(...a);s('uZen',L.zen);s('uHor',L.hor);s('uGlow',L.glow);s('uCloud',L.cloud);s('uLit',L.lit);s('uSunC',L.sun);s('uAmb',L.amb);s('uGnd',L.gnd);s('uHaze',L.haze);s('uDust',soil||[.50,.305,.20]);{const c=Math.cos(rot),q=Math.sin(rot);u.uSun.value.set(-.93*c-.38*q,L.sunY,.38*c-.93*q).normalize()};u.uNight.value=L.night?1:0;this.pu.uExp.value=L.exp;this.fresh=true}
 storm(s){const u=this.u,m=Math.hypot(s.vx,s.vz);u.uMeso.value.set(s.mx,s.mz,s.vx/m,s.vz/m);u.uWall.value=s.wall;{let T=s.tors.find(T=>!T.done)||s.tors[0],a=this.wc||(this.wc=[0,0]);const x=T.x+T.tx-s.mx,z=T.z+T.tz-s.mz,k=this.fresh?1:.02;a[0]+=(x-a[0])*k;a[1]+=(z-a[1])*k;u.uWS.value=Math.min(2.5,1+T.r/210);u.uWC.value.set(s.mx+a[0],s.mz+a[1])}u.uMs.value=s.t*.012;u.uH.value=s.H;u.uDk.value.set(s.tors[0]?.q.f5?1:0,s.tors[1]?.q.f5?1:0);for(let i=0;i<2;i++){const T=s.tors[i],k=T?.cond||0;if(!T||(k<.03&&T.deb<.03)){u.uA.value[i].set(1e6,1e6,10,0);u.uB.value[i].set(0,0,10,0);u.uC.value[i].set(0,0,0,0);continue}u.uA.value[i].set(T.x,T.z,T.r,k);u.uB.value[i].set(T.tx,T.tz,T.r*1.7+60*Math.min(1,k*1.4)*(1-.45*Math.min(1,T.rope)),T.deb);u.uC.value[i].set(T.q.multi||0,T.spin,Math.min(1.7,T.rope),T.ph)}
  s.blobs().forEach((b,i)=>u.uR.value[i].set(...b))}
 size(w,h){this.w=w;this.h=h;for(const r of this.rt)r.dispose();this.scn?.depthTexture?.dispose();this.scn?.dispose();const hf={type:THREE.HalfFloatType,depthBuffer:false};this.scn=new THREE.WebGLRenderTarget(w,h,{type:THREE.HalfFloatType,samples:4});this.scn.depthTexture=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);
  const a=Math.max(64,Math.round(w/this.div)),b=Math.max(64,Math.round(h/this.div));this.vw=a;this.vh=b;const V=()=>new THREE.WebGLRenderTarget(a,b,{...hf,count:2}),c=w>>2,d=h>>2,B=()=>new THREE.WebGLRenderTarget(c,d,hf);this.rt=[V(),V(),B(),B(),new THREE.WebGLRenderTarget(w>>1,h>>1,{depthBuffer:false,format:THREE.RedFormat})];this.fresh=true}
 pass(m,t){this.q.material=m;this.R.setRenderTarget(t);this.R.render(this.scene,this.cam)}
 env(){const m=this.steps;this.u.uSteps.value=36;this.pass(this.mE,this.rE);this.u.uSteps.value=m;const o=this.pmT;this.pmT=this.pm.fromEquirectangular(this.rE.texture);const t=this.pmT.texture;this.R.setRenderTarget(null);if(o)setTimeout(()=>o.dispose(),0);return t}
 draw(scene,cam,cut){const R=this.R,u=this.u;cam.updateMatrixWorld();this.VP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);u.uInvVP.value.copy(this.VP).invert();u.uCam.value.setFromMatrixPosition(cam.matrixWorld);U.uInvView.value.copy(cam.matrixWorld);
  const[A,B]=this.fr&1?[this.rt[0],this.rt[1]]:[this.rt[1],this.rt[0]];u.uH0.value=A.textures[0];u.uH1.value=A.textures[1];u.uPrevVP.value.copy(this.PV);u.uKeep.value=this.fresh||cut?0:.80;u.uFr.value=this.fr%64;this.pass(this.mV,B);this.fresh=false;this.PV.copy(this.VP);this.fr++;this.last=B;
  R.setRenderTarget(this.scn);R.setClearColor(0,0);R.clear();R.render(scene,cam);
  if(this.ao!==0){const u=this.mO.uniforms,e=cam.projectionMatrix.elements;u.uZ.value=this.scn.depthTexture;u.uNF.value.set(cam.near,cam.far);u.uTx.value.set(1/(this.w>>1),1/(this.h>>1));u.uPr.value.set(1/e[0],1/e[5],0,0);u.uN8.value=this.aoN||7;this.pass(this.mO,this.rt[4]);this.pu.uAO.value=this.rt[4].texture;this.pu.uAx.value.set(1/(this.w>>1),1/(this.h>>1),this.ao||.95)}else this.pu.uAx.value.z=0;
  const p=this.pu,b=this.mB.uniforms;if(p.uFx.value>.5){b.uS.value=this.scn.texture;b.uT.value=2.2;b.uD.value.set(1.6/this.w*2,0);this.pass(this.mB,this.rt[2]);b.uS.value=this.rt[2].texture;b.uT.value=0;b.uD.value.set(0,4/this.h*1.3);this.pass(this.mB,this.rt[3]);p.uB2.value=this.rt[3].texture}
  p.uVP.value.copy(this.VP);p.uWt.value=this.ref===0?0:U.uWet.value;p.uS.value=this.scn.texture;p.uZ.value=this.scn.depthTexture;p.uV0.value=B.textures[0];p.uV1.value=B.textures[1];p.uNF.value.set(cam.near,cam.far);p.uAsp.value=this.w/this.h;this.pass(this.mP,null)}
}
