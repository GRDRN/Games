// Banjo, and the thing that wears him. One skeleton solved by hand: feet are placed first and the legs follow.
import {THREE,scene,U,AMB,DYN,COMMONX,NMAPX,b64,tex,envU} from './gfx.js';import {O} from './woods.js';
import {clamp,lerp,damp,rnd,ss,PHONE} from './util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion(),ZX=V(0,0,1),YX=V(0,1,0),XX=V(1,0,0),PI=Math.PI;
const SHELL=PHONE?6:12;let J,geoS,geoH,BN={},REST=[],PAR=[],tC_,tN_;
const VS=`precision highp float;precision highp sampler2D;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform sampler2D bones;uniform float shells,grin,time;uniform vec3 cameraPosition;in vec4 position,normal;in vec2 uv;in vec4 skinIndex,skinWeight,color;uniform sampler2D nrm;
out vec3 vP,vN,vO,vT;out vec2 vUv;out float vAo,vS;out vec4 vC;
mat4 bm(float i){int x=int(i+.5)*4;return mat4(texelFetch(bones,ivec2(x,0),0),texelFetch(bones,ivec2(x+1,0),0),texelFetch(bones,ivec2(x+2,0),0),texelFetch(bones,ivec2(x+3,0),0));}
void main(){vec3 p=position.xyz,n=normal.xyz;
#ifdef HARD
 if(p.x>.55&&p.y>.70)p+=vec3(-.012,-.002,0.)*(1.-grin);mat4 m=bm(skinIndex.x);vS=0.;vC=color;
#else
 mat4 m=bm(skinIndex.x)*skinWeight.x+bm(skinIndex.y)*skinWeight.y+bm(skinIndex.z)*skinWeight.z+bm(skinIndex.w)*skinWeight.w;m/=m[3][3];vC=vec4(0.);
 // the smile: the corners of the mouth drawn back and up, further than a dog's go
 {vec3 c=vec3(.515,.742,sign(p.z)*.034);vec3 q=(p-c)*vec3(1.,1.25,1.);float w=exp(-dot(q,q)*900.)*grin;p+=vec3(-.020,.021,sign(p.z)*.004)*w;}
 vS=float(gl_InstanceID)/shells;float len=textureLod(nrm,uv,1.).b;vec3 T=normalize(vec3(-1.,-.55,0.)-n*dot(vec3(-1.,-.55,0.),n)+1e-4);p+=(n*vS+T*vS*vS*.9)*len*.0105;vT=normalize(mat3(modelMatrix)*(mat3(m)*(T+n*.5)));
#endif
 vec4 w=modelMatrix*(m*vec4(p,1.));vP=w.xyz;vO=position.xyz;vN=normalize(mat3(modelMatrix)*(mat3(m)*n));vUv=uv;vAo=position.w;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FH=COMMONX+NMAPX+DYN+`uniform vec3 cameraPosition,hC,aC_,sC,sD;uniform float fogK,real,shine,blink,wetF,fd,snowy;in vec3 vP,vN,vO,vT;in vec2 vUv;in float vAo,vS;in vec4 vC;out vec4 o;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 air(vec3 c){if(vP.z<6.7)return c;float d=distance(vP,cameraPosition);return mix(c,hC*vec3(.60,.68,.80),1.-exp(-d*fogK));}
void fill(vec3 n,vec3 v,float ao,inout vec3 df){for(int i=0;i<5;i++){if(i==3)continue;vec3 q=LP[i]-vP;float q2=dot(q,q);df+=K[i]*dot(room(vP),RF[i])*(i==0?1.9:1.)*(.055+.07*max(0.,-n.y)+.04*max(0.,dot(n,v)))/(q2+.6)*vec3(1.,.92,.84)*ao;}if(vP.z>6.5)df+=(aC_*(.6+.4*n.y)+sC*max(dot(n,sD)*.7+.3,0.))*ao*smoothstep(6.5,7.2,vP.z);}
`;
const FSKIN=`uniform sampler2D map,nrm;uniform float shells;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);vec4 nt=texture(nrm,vUv);float len=nt.b;float al_=1.;
 if(vS>0.){if(len<.05)discard;vec2 c=vUv*vec2(1150.);vec2 id=floor(c),f=fract(c)-.5;float r=hs(id);float fw=max(length(fwidth(c))*.6,.001);float d=length(f+vec2(hs(id+3.)-.5,hs(id+5.)-.5)*.5);float R_=.62*(1.-vS/(.35+.65*r));float a=smoothstep(.12+fw*.3,-.12-fw*.3,d-R_);float cov=clamp(.95*(1.-vS/.98),0.,1.);cov*=cov;al_=mix(a,cov*.8,smoothstep(.8,2.,fw));if(al_<.05)discard;}
 vec3 al=texture(map,vUv).rgb;al*=al;float l=dot(al,vec3(.33));float strand=hs(floor(vUv*1150.)+9.);vec3 n=bump(ng,vP,vUv,(nt.xy*2.-1.)*.8);float nose=1.-smoothstep(.02,.10,len);
 al*=mix(1.,.72+.5*strand,1.-nose);al*=mix(.55,1.12,vS)*mix(1.,.9,0.);float ao=mix(vAo,1.,.10)*mix(1.,mix(.62,1.,vS),1.-nose);float r=mix(.72,.30,nose);
 vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(mix(.018,.045,nose));lampsD(vP,n,v,r,f0,ao,df,sp);sp*=mix(.35,.9,nose);vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);df+=d2*.65/(1.+dot(d2,vec3(.08)));sp+=s2*mix(.12,.6,nose);df+=amb*vec3(.55,.75,1.);fill(n,v,ao,df);
 // light running along and through the coat at its edges
 if(nose<.5){vec3 T=normalize(vT);for(int i=0;i<6;i++){vec3 L,k;if(i==3${PHONE?'||i==2||i==4':''})continue;if(i<5){L=LP[i]-vP;float q=dot(L,L);L*=inversesqrt(q);k=K[i]*dot(room(vP),RF[i])*.95/(q+.05);}else{L=tP-vP;float d=length(L);L/=d;k=tC*tI*cookie(dot(-L,tD))/(1.9+d*d)*torchSh(vP,ng)*.6;}vec3 h=normalize(L+v);float th=dot(T,h),s=sqrt(max(0.,1.-th*th));sp+=k*pow(s,28.)*.022*(.4+.8*strand)*max(dot(n,L)*.7+.3,0.)*vS*ao;float rim=pow(1.-max(dot(ng,v),0.),3.);df+=k*rim*max(dot(-v,L)*.6+.4,0.)*.45*vS;}}
 if(snowy>0.){float s=smoothstep(.55,.95,n.y+strand*.3-.1)*snowy*vS;al=mix(al,vec3(.7,.74,.8),s);}
 vec3 c=al*df*mix(.6,1.,ao)+sp*ao;if(nose>.5)c+=refl(vP,n,v,r,f0,ao)*.8;o=vec4(air(c)*fd,al_);}`;
const FHARD=`void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);if(dot(n,v)<0.&&vC.a>.1)n=-n;vec3 al=vC.rgb*vC.rgb;float r=vC.a,ao=.8;vec3 em=vec3(0.),f0=vec3(.045);float met=0.;
 if(vC.a<.1){// the eye: t runs from the middle of the pupil to the edge of the ball
  float t=vC.r*.62*3.1416,a=vC.g*6.2832;float lid=cos(a)*t;float iris=.62,pup=mix(.30,.46,real)*1.0;vec3 br=mix(vec3(.13,.052,.016),vec3(.060,.022,.008),smoothstep(.30,iris,t));br*=.7+.6*hs(vec2(floor(a*22.),2.));al=mix(br,vec3(.16,.11,.085),smoothstep(iris-.02,iris+.10,t));al*=mix(1.,.15,smoothstep(iris-.10,iris-.01,t)*(1.-smoothstep(iris,iris+.05,t)));al*=smoothstep(pup-.03,pup+.03,t);float li=smoothstep(.02,-.02,mix(.66,-.95,blink)-lid);al=mix(al,vec3(.020,.017,.016),li);r=mix(.06,.6,li);ao=smoothstep(1.35,.55,t)*.85+.15;
  // a dog's eye throws a flashlight straight back, green. Not every eye does.
  vec3 L=normalize(tP-vP);float c=cookie(dot(-L,tD));float d=distance(tP,vP);float back=pow(max(dot(L,v),0.),60.)*pow(max(dot(n,v),0.),.6);em=vec3(.35,1.,.42)*real*shine*back*c*tI*smoothstep(iris+.05,pup*.2,t)*3.2/(1.+d*d*.12)*(1.-li)*step(.01,tI);}
 else if(vC.a>.25&&vC.a<.34&&al.r>.25&&al.b<.32&&al.g/al.r>.55){met=1.;}
 vec3 da=al*(1.-met);f0=mix(f0,al,met);vec3 df=vec3(0.),sp=vec3(0.);lampsD(vP,n,v,r,f0,ao,df,sp);vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,n,n,v,r,f0,ao,d2,s2);df+=d2*.6;sp+=s2*.6;df+=amb*vec3(.55,.75,1.);fill(n,v,ao,df);
 vec3 c=da*df*ao+min(sp,vec3(5.))*ao+refl(vP,n,v,r,f0,ao)*(vC.a<.1?2.2:1.)+em;o=vec4(air(c)*fd,1.);}`;
export async function loadDogs(){J=await(await fetch('a/dog.json')).json();const B=b64(J.d);J.d=null;[tC_,tN_]=await Promise.all([tex('dog_c.webp',false),tex('dog_n.webp',false)]);
 J.bones.forEach((b,i)=>{BN[b[0]]=i;PAR.push(b[1]);REST.push(V(b[2],b[3],b[4]));});
 const mk=(p,hard)=>{const g=hard?new THREE.BufferGeometry():new THREE.InstancedBufferGeometry(),n=p.n,q=new Int16Array(B,p.p,n*4),f=new Float32Array(n*4);for(let i=0;i<n;i++){f[i*4]=q[i*4]/4e4;f[i*4+1]=q[i*4+1]/4e4;f[i*4+2]=q[i*4+2]/4e4;f[i*4+3]=q[i*4+3]/32767;if(!hard){const x=f[i*4],y=f[i*4+1],z=f[i*4+2],w=Math.exp(-(((x-.452)/.050)**2)-((z/.034)**2))*ss(.785,.835,y);f[i*4+1]+=.017*w;}}g.setAttribute('position',new THREE.BufferAttribute(f,4));g.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(B,p.N,n*4),4,true));
  if(hard){g.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(B,p.c,n*4),4,true));const j=new Uint8Array(B,p.j,n),k=new Uint8Array(n*4);for(let i=0;i<n;i++)k[i*4]=j[i];g.setAttribute('skinIndex',new THREE.BufferAttribute(k,4));}
  else{g.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(B,p.u,n*2),2,true));g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(B,p.j,n*4),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(B,p.w,n*4),4,true));}
  g.setIndex(new THREE.BufferAttribute(new Uint16Array(B,p.I,p.i),1));g.boundingSphere=new THREE.Sphere(V(),1e9);return g;};geoS=()=>{const g=mk(J.skin,0);g.instanceCount=SHELL;return g;};geoH=()=>mk(J.hard,1);const a=geoS(),b=geoH(),d=mk(J.skin,0);d.instanceCount=1;geoS=()=>a;geoH=()=>b;geoS.d=d;}
// ---- poses. hips x,y and pitch; bend along the spine; head pitch against the world; feet: x, y, how far the lower foot is turned, paw turn
const f=(x,y,m=0,p=0,z=0)=>[x,y,m,p,z];
const P0={hx:-.25,hy:.56,hp:0,sp:0,nk:0,hd:0,fL:f(.24,.05),fR:f(.24,.05),rL:f(-.352,.055),rR:f(-.352,.055),tl:0,tc:0,long:0,chairs:0};
export const POSE={stand:P0,
 sit:{...P0,hx:-.17,hy:.205,hp:.78,sp:.12,nk:-.42,hd:0,fL:f(.170,.05),fR:f(.165,.05),rL:f(.02,.050,1.42,-1.42,-.045),rR:f(.03,.050,1.42,-1.42,.045),tl:-1.25,tc:.35},
 lie:{...P0,hx:-.22,hy:.150,hp:.06,sp:-.02,nk:.0,hd:-.05,fL:f(.50,.040,1.20,-1.20,-.01),fR:f(.47,.040,1.20,-1.20,.01),rL:f(-.03,.045,1.45,-1.45,-.075),rR:f(-.05,.045,1.45,-1.45,.075),tl:-.35,tc:.25},
 sleep:{...P0,hx:-.22,hy:.140,hp:.0,sp:-.08,nk:-.55,hd:-.12,fL:f(.52,.040,1.25,-1.25,-.02),fR:f(.45,.040,1.25,-1.25,.02),rL:f(-.03,.045,1.45,-1.45,-.075),rR:f(-.05,.045,1.45,-1.45,.075),tl:-.4,tc:.3},
 eat:{...P0,hy:.545,hp:-.05,sp:-.10,nk:-1.75,hd:-1.15},
 up:{...P0,hx:-.06,hy:.605,hp:1.30,sp:.10,nk:-1.0,hd:.0,fL:f(.09,.575,-.12,-.35),fR:f(.11,.585,-.12,-.35),rL:f(-.04,.055,.12,-.12,-.012),rR:f(-.02,.055,.12,-.12,.012),tl:-1.5,tc:-.1},
 paws:{...P0,hx:-.10,hy:.600,hp:1.18,sp:.06,nk:-.85,hd:.05,fL:f(.36,1.02,1.2,.2,-.02),fR:f(.36,1.00,1.2,.2,.02),rL:f(-.12,.055,.1,-.1),rR:f(-.08,.055,.1,-.1),tl:-1.3,tc:0},
 door:{...P0,hx:-.12,hy:.605,hp:1.25,sp:.08,nk:-.95,hd:.10,fL:f(.27,1.30,1.3,.1,-.02),fR:f(.27,1.33,1.3,.1,.02),rL:f(-.14,.055,.1,-.1),rR:f(-.10,.055,.1,-.1),tl:-1.3,tc:0},
 chair:{...P0,hx:-.12,hy:.60,hp:1.36,sp:.10,nk:-1.05,hd:-.02,fL:f(.18,.66,1.0,-.5,-.10),fR:f(.18,.66,1.0,-.5,.10),rL:f(.30,.16,.10,-.1,-.05),rR:f(.31,.16,.10,-.1,.05),tl:-1.5,tc:.3}};
const mixP=(o,a,b,t)=>{for(const k in P0){const A=a[k],B=b[k];if(Array.isArray(A)){const C=o[k]??=[0,0,0,0,0];for(let i=0;i<5;i++)C[i]=lerp(A[i]||0,B[i]||0,t);}else o[k]=lerp(A,B,t);}return o;};
const q1=Q(),q2=Q(),v1=V(),v2=V(),v3=V(),M=new THREE.Matrix4(),E=new THREE.Matrix4();
const rz=(q,a)=>q.setFromAxisAngle(ZX,a),wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));export {wrapA};
export class Dog{
 constructor(stray){this.stray=stray;Object.assign(this,{x:0,y:0,z:0,yaw:0,sp:0,ph:0,pose:'stand',from:'stand',k:1,dur:.8,lk:{y:0,p:0,r:0},look:{y:0,p:0,r:0},jaw:0,jawT:0,grin:0,long:0,longT:0,wag:0,ear:0,vis:true,blink:0,bt:2,breath:0,ups:0,twist:0,stiff:0,tilt:0});
  const n=J.bones.length;this.data=new Float32Array(n*16);this.bt_=new THREE.DataTexture(this.data,n*4,1,THREE.RGBAFormat,THREE.FloatType);this.q=REST.map(Q);this.p=REST.map(()=>V());this.st=REST.map(()=>1);this.cur=mixP({},P0,P0,0);
  const g=this.g=new THREE.Group();this.u={bones:{value:this.bt_},shells:{value:SHELL},grin:{value:0},real:{value:stray?0:1},shine:{value:1},blink:{value:0},wetF:{value:0},fd:{value:1},snowy:{value:0}};
  const base=()=>({...U,...envU('main'),AMB,hC:O.hC,aC_:O.aC_,sC:O.sC,sD:O.sD,fogK:O.fogK,map:{value:tC_},nrm:{value:tN_},...this.u});
  const mk=(geo,fs,D,o={})=>new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VS,fragmentShader:fs,defines:D,side:THREE.DoubleSide,uniforms:base(),...o});
  const a=new THREE.Mesh(geoS(),mk(0,FH+FSKIN,{},{alphaToCoverage:true})),b=new THREE.Mesh(geoH(),mk(0,FH+FHARD,{HARD:1}));this.mats=[a.material,b.material];
  for(const m of[a,b]){m.frustumCulled=false;m.userData={noenv:1,look:m.material};g.add(m);}this.skin=a;this.hard=b;
  const dm=new THREE.Mesh(geoS.d,mk(0,'precision highp float;out vec4 o;void main(){o=vec4(1.);}',{},{colorWrite:false}));dm.frustumCulled=false;const sh=this.u.shells;a.onBeforeRender=(r,s,c)=>{const d=v3.set(this.x,this.y+.4,this.z).distanceTo(c.position),n=PHONE?(d<1.5?6:d<3?4:3):(d<2.5?12:d<6?8:5);a.geometry.instanceCount=n;sh.value=n;a.material.uniformsNeedUpdate=true;};dm.visible=false;this.dep=dm;a.userData.depth=dm.material;b.userData.nosh=1;scene.add(g);}
 room(r){if(this.rm===r)return;this.rm=r;const e=envU(r);for(const m of this.mats)for(const k in e)m.uniforms[k]=e[k];}
 to(p,dur=.8){if(p===this.pose)return;this.snap??={};mixP(this.snap,this.cur0||P0,P0,0);this.fromP=mixP({},this.cur0||P0,P0,0);this.pose=p;this.k=0;this.dur=dur;}
 set(p){this.pose=p;this.k=1;this.fromP=POSE[p];}
 mirror(on){for(const o of this.g.children)o.userData.mirOnly=on;if(on)this.g.children.forEach(o=>o.visible=false);else this.g.children.forEach(o=>o.visible=true);}
 get upright(){return this.pose==='up'||this.pose==='paws'||this.pose==='door';}
 update(dt,t){if(this.k<1)this.k=Math.min(1,this.k+dt/this.dur);const e=this.k*this.k*(3-2*this.k),c=this.cur0=mixP(this.cur0||{},this.fromP||POSE[this.pose],POSE[this.pose],e),L=this.look,K=this.lk;
  const j=this.stiff?3:7;for(const k of['y','p','r'])K[k]=damp(K[k],L[k],j,dt);this.jaw=damp(this.jaw,this.jawT,10,dt);this.long=damp(this.long,this.longT,2.5,dt);this.u.grin.value=damp(this.u.grin.value,this.grin,3,dt);
  this.bt-=dt;if(this.bt<0){this.blink=1;this.bt=this.stray?rnd(9,20):rnd(1.6,5);}this.blink=Math.max(0,this.blink-dt*(this.stray?3:7));this.u.blink.value=this.eyes==='shut'?1:Math.sin(Math.min(1,this.blink)*PI);
  this.breath+=dt*(this.pose==='sleep'?1.6:2.6)*(this.pant?3.5:1);const br=Math.sin(this.breath);
  const up=c.hp>1?1:0,s=this.sp,lg=1+.34*this.long,p=this.cur=mixP(this.cur,c,c,0);let bob=0,roll=0,yw=0;
  if(s>.02){const w=ss(0,.35,s);if(!up){const tr=s>1.25,stride=tr?lerp(.95,1.35,ss(1.3,3.4,s)):lerp(.40,.72,ss(.1,1.2,s)),duty=tr?.46:.64,lift=tr?.085:.050;this.ph=(this.ph+s*dt/stride*duty)%1;const of=tr?{fL:0,rR:0,fR:.5,rL:.5}:{rL:0,fL:.25,rR:.5,fR:.75};for(const k in of){const u=(this.ph+of[k])%1,F=p[k];let x,y=0,m=0;if(u<duty){x=.5-u/duty;}else{const v=(u-duty)/(1-duty);x=-.5+v*v*(3-2*v);y=Math.sin(v*PI);m=Math.sin(v*PI);}F[0]+=x*stride*w;F[1]+=y*lift*w+(m?0:0);F[2]+=(k[0]==='f'?-1.15:-.55)*m*w+(k[0]==='r'?-x*.35:-x*.30)*w;F[3]+=(k[0]==='f'?-.35:-.5)*m*w+(k[0]==='r'?x*.35:x*.30)*w;}
     bob=Math.sin(this.ph*PI*4+(tr?1:.6))*(tr?.016:.006)*w;roll=Math.sin(this.ph*PI*2)*.03*w;yw=Math.sin(this.ph*PI*2+1)*.05*w;p.nk+=Math.sin(this.ph*PI*4)*.03*w;}
   else{const stride=.62*lg,duty=.60;this.ph=(this.ph+s*dt/stride*duty)%1;for(const[k,o]of[['rL',0],['rR',.5]]){const u=(this.ph+o)%1,F=p[k];let x,y=0,m=0;if(u<duty)x=.5-u/duty;else{const v=(u-duty)/(1-duty);x=-.5+v*v*(3-2*v);y=Math.sin(v*PI);m=y;}F[0]+=x*stride*w;F[1]+=y*.09*w;F[2]+=(-.75*m-x*.30)*w;F[3]+=(-.2*m+x*.30)*w;}
     const a=Math.sin(this.ph*PI*2);p.fL[0]+=a*.07*w;p.fR[0]-=a*.07*w;bob=-Math.abs(Math.cos(this.ph*PI*2))*.030*w;roll=a*.07*w;yw=a*.10*w;}}
  // ---- solve
  const q=this.q,P=this.p,S=this.st;S.fill(1);const leg=['fA','fB','fC','rA','rB','rC'];for(const k of leg)for(const s of'LR')S[BN[k+s]]=lg*(k[0]==='f'?1+.12*this.long:1);for(const k of['spine1','spine2','chest'])S[BN[k]]=1+.16*this.long*up;S[BN.neck1]=S[BN.neck2]=1+.30*this.long;
  const hy=up?p.hy*(1+(lg-1)*.98):p.hy;P[0].set(p.hx,hy+bob+br*.0016,0);q[0].setFromAxisAngle(YX,yw);q[0].multiply(rz(q1,p.hp));q[0].multiply(q1.setFromAxisAngle(XX,roll));
  const loc=(n,y,z,x=0)=>{const i=BN[n],a=PAR[i];q[i].copy(q[a]);if(y)q[i].multiply(q1.setFromAxisAngle(YX,y));if(z)q[i].multiply(rz(q1,z));if(x)q[i].multiply(q1.setFromAxisAngle(XX,x));this.at(i);};
  loc('spine1',-yw*.4,p.sp*.4);loc('spine2',-yw*.6,p.sp*.3);loc('chest',-yw*.6+this.twist,p.sp*.3+br*.006,-roll*1.4);
  // the neck shares the turn of the head; the head then holds its own line against the world
  const tw=this.tilt,hy_=K.y,tp=p.hp+p.sp,n1=p.nk*.5,n2=p.nk*.5+K.p*.35;loc('neck1',up?0:hy_*.30,n1,up?-hy_*.3:0);loc('neck2',up?0:hy_*.30,n2,up?-hy_*.3:0);
  {const i=BN.head;q[i].setFromAxisAngle(YX,hy_).multiply(rz(q1,p.hd+K.p)).multiply(q1.setFromAxisAngle(XX,K.r+tw));this.at(i);}
  loc('jaw',0,-this.jaw*.62);const er=this.ear+Math.sin(t*1.1)*.01,sw=(this.ev=damp(this.ev||0,Math.sin(this.ph*PI*4)*Math.min(1,s)*.16,8,dt)),dr=-(p.hd+K.p);for(const[k,z]of[['L',-1],['R',1]]){loc('ear1'+k,0,dr*.8+sw,z*(er*.8)-(K.r+tw)*.7);loc('ear2'+k,0,dr*.15+sw*.7,z*er*.4);}
  const wg=Math.sin(t*(this.wag>.6?13:8))*this.wag;loc('tail1',wg*.5,p.tl+(up?0:this.tup||0));loc('tail2',wg*.35,p.tc+(this.tup||0)*.5);loc('tail3',wg*.3,p.tc+(this.tup||0)*.5);loc('tail4',wg*.25,p.tc);
  for(const s of'LR'){this.leg('f',s,p['f'+s],-1,up,hy);this.leg('r',s,p['r'+s],1,up,hy);}
  // ---- out to the picture
  const d=this.data;for(let i=0;i<q.length;i++){M.makeRotationFromQuaternion(q[i]);const k=S[i];if(k!==1){v1.copy(this.dir(i));const a=k-1,x=v1.x,y=v1.y,z=v1.z;E.set(1+a*x*x,a*x*y,a*x*z,0,a*x*y,1+a*y*y,a*y*z,0,a*x*z,a*y*z,1+a*z*z,0,0,0,0,1);M.multiply(E);}const r=REST[i];v2.copy(r).applyMatrix4(M);M.setPosition(P[i].x-v2.x,P[i].y-v2.y,P[i].z-v2.z);M.toArray(d,i*16);}
  this.bt_.needsUpdate=true;const g=this.g;g.visible=this.vis;g.position.set(this.x,this.y,this.z);g.rotation.set(this.gp||0,this.yaw-PI/2,0,'YXZ');g.scale.set(1,1,this.stray?-1:1);g.updateMatrixWorld(true);}
 dir(i){DIR[i]??=(()=>{let c=-1;for(let k=0;k<PAR.length;k++)if(PAR[k]===i){c=k;break;}return c<0?V(1,0,0):REST[c].clone().sub(REST[i]).normalize();})();return DIR[i];}
 at(i){const a=PAR[i],o=v1.copy(REST[i]).sub(REST[a]);if(this.st[a]!==1){const d=this.dir(a);o.addScaledVector(d,o.dot(d)*(this.st[a]-1));}this.p[i].copy(o.applyQuaternion(this.q[a]).add(this.p[a]));}
 leg(w,s,F,bend,up,hy){const a=BN[w+'A'+s],b=BN[w+'B'+s],c=BN[w+'C'+s],d=BN[w+'D'+s],R=REST,S=this.st,P=this.p,q=this.q;this.at(a);const A=P[a],sg=s==='L'?-1:1;
  let tx=F[0],ty=F[1];if(up&&w==='f'){tx=F[0]+(A.x-.02)*.6;ty=hy+(F[1]-.60)*1.0+(this.long*.02);}else if(up&&w==='r')tx*=1;
  const tz=R[d].z+F[4]*1,m=v2.copy(R[d]).sub(R[c]).multiplyScalar(S[c]);const cs=Math.cos(F[2]),sn=Math.sin(F[2]);const Cx=tx-(m.x*cs-m.y*sn),Cy=ty-(m.x*sn+m.y*cs);
  const l1=Math.hypot(R[b].x-R[a].x,R[b].y-R[a].y)*S[a],l2=Math.hypot(R[c].x-R[b].x,R[c].y-R[b].y)*S[b];let dx=Cx-A.x,dy=Cy-A.y,D=Math.hypot(dx,dy);const mx=(l1+l2)*.997;D=Math.max(D,Math.abs(l1-l2)*1.03);const D_=Math.min(D,mx),g=Math.atan2(dy,dx),k=Math.acos(clamp((l1*l1+D_*D_-l2*l2)/(2*l1*D_),-1,1));
  const a1=g+bend*k,Bx=A.x+Math.cos(a1)*l1,By=A.y+Math.sin(a1)*l1,ex=A.x+Math.cos(g)*D_,ey=A.y+Math.sin(g)*D_,a2=Math.atan2(ey-By,ex-Bx);
  const ab=-clamp((tz-R[a].z-(R[d].z-R[a].z))/Math.max(.1,D),-.9,.9)-sg*(this.spread||0);
  rz(q[a],a1-Math.atan2(R[b].y-R[a].y,R[b].x-R[a].x)).premultiply(q1.setFromAxisAngle(XX,ab));this.at(b);rz(q[b],a2-Math.atan2(R[c].y-R[b].y,R[c].x-R[b].x)).premultiply(q1);this.at(c);rz(q[c],F[2]).premultiply(q1);this.at(d);rz(q[d],F[2]+F[3]);}
 // head and body places in the world, for looking, sound and shadows
 head(o=V()){return o.copy(this.p[BN.head]).applyMatrix4(this.g.matrixWorld);}
 bone(n,o=V()){return o.copy(this.p[BN[n]]).applyMatrix4(this.g.matrixWorld);}
 shadow(){const a=this.bone('hips',v1),b=this.bone('chest',v2);U.gA.value.set(a.x,a.y,a.z,this.vis?.13:0);U.gB.value.set(b.x,b.y,b.z,0);U.gF.value=this.y;U.gC.value=.62*ss(.95,.1,Math.min(a.y,b.y)-this.y);}
}
const DIR=[];
