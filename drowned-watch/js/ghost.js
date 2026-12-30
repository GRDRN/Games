// Widow Marrow, from the cards of Maybury: body, black wet gown, hair, and a torn net for a veil. Walking, listening, leaning in, reaching.
import {THREE,scene,cam,U,AMB,DYN,b64,tex,envU,roomAt} from './gfx.js';
import {clamp,lerp,damp,rnd,ss,PHONE} from './util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const A={g:null,x:0,y:0,z:0,yaw:0,sp:0,ph:0,vis:0,look:0,lean:0,reach:0,jaw:0,blink:0,twitch:1,crouch:0,sway:0,headX:0,headY:0,sit:0,drop:0,mirOnly:false};
let B={},rest={},mats=[],gu={t:{value:0},sw:{value:V()},jw:{value:0},bl:{value:0},fd:{value:1}};
const VSK=e=>`#define EYE float(${e})
precision highp float;precision highp sampler2D;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform sampler2D bones;uniform float t,jw,bl;uniform vec3 sw;in vec4 position;in vec4 normal;in vec2 uv;in vec4 skinIndex,skinWeight;
#ifdef SKIN
in vec3 md,mb;
#endif
#if defined(HAIR)||defined(KELP)
in vec2 hx;out vec2 vS;
#endif
out vec3 vP,vN,vO,vT;out vec2 vUv;out float vAo,vE;
mat4 bm(float i){int x=int(i)*4,y=0;return mat4(texelFetch(bones,ivec2(x,0),0),texelFetch(bones,ivec2(x+1,0),0),texelFetch(bones,ivec2(x+2,0),0),texelFetch(bones,ivec2(x+3,0),0));}
void main(){vec3 p=position.xyz;
#ifdef SKIN
 p+=md*jw+mb*bl;
#endif
 mat4 m=bm(skinIndex.x)*skinWeight.x+bm(skinIndex.y)*skinWeight.y+bm(skinIndex.z)*skinWeight.z+bm(skinIndex.w)*skinWeight.w;m/=m[3][3];
#ifdef GOWN
 float k=smoothstep(1.0,.25,p.y);p+=sw*k*k*.6;p.x+=sin(t*1.7+p.y*6.+p.z*9.)*.012*k;p.z+=sin(t*1.3+p.y*5.+p.x*8.)*.012*k;
#endif
#if defined(VEIL)||defined(KELP)
 float k=smoothstep(1.45,.75,p.y);p+=sw*k*.5;p.x+=sin(t*1.4+p.y*5.+p.z*8.)*.010*k;p.z+=sin(t*1.1+p.y*4.+p.x*7.)*.010*k;
#endif
#ifdef HAIR
 float k=uv.y*uv.y;p+=sw*k*.35+vec3(sin(t*1.1+hx.x*4.),0.,cos(t*.9+hx.x*7.))*.008*k;
#endif
#if defined(HAIR)||defined(KELP)
 vS=hx;
#endif
 vE=(skinIndex.x==EYE||skinIndex.x==EYE+1.)?skinWeight.x:0.;vec4 w=modelMatrix*(m*vec4(p,1.));vP=w.xyz;vO=position.xyz;vN=normalize(mat3(modelMatrix)*(mat3(m)*normal.xyz));vT=normalize(mat3(modelMatrix)*(mat3(m)*vec3(0.,-1.,0.)));vUv=uv;vAo=position.w;vec4 e_=viewMatrix*w;
#ifdef VEIL
 e_.xyz*=1.-.006/length(e_.xyz);
#endif
#ifdef GOWN
 e_.xyz*=1.+.005/length(e_.xyz);
#endif
#ifdef KELP
 e_.xyz*=1.-.009/length(e_.xyz);
#endif
 gl_Position=projectionMatrix*e_;}`;
export async function loadGhost(gfx){const j=await(await fetch('a/widow.json')).json(),buf=b64(j.d);j.d=null;const[c,n,ht,wv]=[await tex('widow_c.webp',false),await tex('widow_n.webp',false),await tex('hair.webp',false),gfx.TX.woven_n];
 const g=A.g=new THREE.Group();g.visible=false;scene.add(g);const bones=j.bones.map(b=>{const o=new THREE.Bone();o.name=b[0];return o;});j.bones.forEach((b,i)=>{const o=bones[i],p=b[1]>=0?j.bones[b[1]]:null;o.position.set(b[2]-(p?p[2]:0),b[3]-(p?p[3]:0),b[4]-(p?p[4]:0));(p?bones[b[1]]:g).add(o);B[b[0]]=o;rest[b[0]]=o.position.clone();});g.updateMatrixWorld(true);
 const inv=j.bones.map(b=>new THREE.Matrix4().makeTranslation(-b[2],-b[3],-b[4]));const eye=j.bones.findIndex(b=>b[0]==='eye_l');const N=bones.length,data=new Float32Array(N*16),bt=new THREE.DataTexture(data,N*4,1,THREE.RGBAFormat,THREE.FloatType);bt.needsUpdate=true;A.bones=bones;A.sync=()=>{g.updateMatrixWorld(true);const gi=T.copy(g.matrixWorld).invert();for(let i=0;i<N;i++){M.copy(gi).multiply(bones[i].matrixWorld).multiply(inv[i]);M.toArray(data,i*16);}bt.needsUpdate=true;};
 const base=()=>({...U,...envU('watch'),AMB,bones:{value:bt},...gu,cameraPosition:{value:V()}});const HEAD=gfx.COMMONX+gfx.NMAPX+DYN;
 const mk=(D,fs,u,o={})=>{const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSK(eye),fragmentShader:HEAD+'uniform vec3 cameraPosition;uniform float fd,t;in vec3 vP,vN,vO,vT;in vec2 vUv;in float vAo,vE;out vec4 o;'+fs,defines:{[D]:1},side:THREE.DoubleSide,uniforms:{...base(),...u},...o});mats.push(m);return m;};
const SOFT='vec3 soft(vec3 n,float ao){vec3 a=vec3(0.),rw=room(vP);for(int i=0;i<3;i++){vec3 q=LP[i]-vP;float q2=dot(q,q);a+=K[i]*dot(rw,RF[i])*(.07+.07*max(0.,-n.y))/(q2+.5)*vec3(1.,.93,.86);}return a*ao;}\n';
 const FM={skin:mk('SKIN',SOFT+`uniform sampler2D map,nrm;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);vec3 al=texture(map,vUv).rgb;al=al*al*(al*.305+.695);al*=vec3(.90,1.,1.);vec3 m=texture(nrm,vUv).xyz;vec3 n=bump(ng,vP,vUv,(m.xy*2.-1.)*1.1);float r=clamp(m.z,.12,1.),ao=mix(vAo,1.,.10);
   if(vE>.5){n=ng;r=.07;float lid=smoothstep(.0,.55,dot(ng,v));al*=mix(.35,1.,lid)*mix(.62,1.,smoothstep(.45,-.25,n.y));ao=max(ao,.8);}
   vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.034);lampsD(vP,normalize(mix(n,ng,.25)),v,r,f0,ao,df,sp);vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);df+=d2*.46/(1.+dot(d2,vec3(.19)));sp+=s2*.6;
   // light that goes in and comes out redder past the edge of the shade
   vec3 L=normalize(tP-vP);float w=max(dot(ng,L)+.32,0.)-max(dot(ng,L),0.);float c=cookie(dot(-L,tD));df+=tC*tI*c*w*.35/(.9+dot(tP-vP,tP-vP))*vec3(1.,.28,.2);df+=amb*vec3(.55,.75,1.)+soft(ng,1.);
   df/=1.+dot(df,vec3(.22));sp*=.7*smoothstep(.0,.02,al.g);sp/=1.+dot(sp,vec3(.35));vec3 col=al*df*ao+sp*ao+refl(vP,n,v,r,f0,ao)*(vE>.5?1.3:.8);o=vec4(col*fd,1.);}`,{map:{value:c},nrm:{value:n}}),
  gown:mk('GOWN',SOFT+`uniform sampler2D wn;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec2 u=vec2(vO.z+vO.x*.6,vO.y);vec4 g=texture(grunge,u*.55+.2),g2=texture(grunge,u*2.1),g3=texture(grunge,vec2(u.x*3.1,u.y*.35));
   float an=atan(vO.z,vO.x+.05),rag=.13+.20*g3.r+.10*g2.g+.05*sin(an*7.);if(vO.y<rag*1.05&&vO.y<.42)discard;if(smoothstep(.70,.76,g2.a+.16*smoothstep(1.,.3,vO.y))>.5&&vO.y<.60&&g3.g>.52)discard;
   vec3 m=texture(wn,u*7.5).xyz;vec3 n=bump(ng,vP,u,(m.xy*2.-1.)*.5);
   float hem=smoothstep(1.0,.25,vO.y+(g.r-.5)*.5);vec3 al=mix(vec3(.058,.072,.068),vec3(.098,.108,.096),g.r);al=mix(al,vec3(.030,.042,.027),hem*.70);al=mix(al,vec3(.135,.145,.13),smoothstep(.62,.9,g3.r+g2.g*.25)*.45*(1.-hem));al=mix(al,vec3(.045,.050,.028),smoothstep(.55,.8,g2.a+hem*.15)*.55);al*=mix(.72,1.1,g2.b)*(vO.y<rag*1.05+.02?.6:1.);
   float we=smoothstep(.35,.7,g3.g*.6+hem*.45+.12);float r=mix(.66,.30,we);al*=mix(1.,.55,we);float ao=mix(vAo,1.,.05);ao*=ao;vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.035);lampsD(vP,n,v,r,f0,ao,df,sp);vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);df+=d2*.24/(1.+dot(d2,vec3(.14)));sp+=s2*.5;df+=amb*vec3(.55,.75,1.)+soft(ng,1.);df/=1.+dot(df,vec3(.2));sp/=1.+dot(sp,vec3(.6));o=vec4((al*df*ao+sp*ao*.7+refl(vP,n,v,r,f0,ao)*.6)*fd,1.);}`,{wn:{value:wv}})};
 // hair is drawn twice: the solid heart of each lock first, then its fine edge laid over softly
 const HF=`uniform sampler2D ht;in vec2 vS;void main(){vec3 h=texture(ht,vec2(vUv.x,1.-vUv.y)).rgb;float a=h.r*smoothstep(.005,.10,vUv.y);
   #ifdef EDGE
   if(a<.03)discard;
   #else
   if(a<.52)discard;
   #endif
   vec3 v=normalize(cameraPosition-vP),n=normalize(vN);if(dot(n,v)<0.)n=normalize(n+v*.7);vec3 T=normalize(vT+n*(h.b-.5)*.28);float ao=mix(.30,1.,vAo)*mix(.45,1.,h.b)*mix(.55,1.,vS.y);vec3 al=vec3(.0085,.0085,.0095)*(.3+1.5*h.g);vec3 df=vec3(0.),sp=vec3(0.);lampsD(vP,n,v,.5,vec3(0.),ao,df,sp);torch(vP,n,n,v,.5,vec3(0.),ao,df,sp);df/=1.+dot(df,vec3(.12));
   vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 K_,L;if(i<3){L=LP[i]-vP;float d2=dot(L,L);L*=inversesqrt(d2);K_=K[i]*dot(room(vP),RF[i])*(i==2?.4:1.)*.95/(d2+.1);}else{L=tP-vP;float d=length(L);L/=d;K_=tC*tI*cookie(dot(-L,tD))/(.9+d*d)*torchSh(vP,n)*.6;}K_/=1.+dot(K_,vec3(.05));vec3 hv=normalize(L+v);float th=dot(T,hv)+(h.g-.5)*.12,s=sqrt(max(0.,1.-th*th)),t2=th+.14,s2=sqrt(max(0.,1.-t2*t2));c+=K_*(pow(s,200.)*.26*h.g*h.g+pow(s2,34.)*.020*h.g*vec3(.85,.95,1.))*max(dot(n,L)*.75+.25,0.)*ao;}
   c/=1.+dot(c,vec3(1.6));c+=al*(df+amb*vec3(.55,.75,1.));o=vec4(c*fd,a);}`;
 FM.hair=mk('HAIR',HF,{ht:{value:ht}});const hairE=mk('HAIR','\n#define EDGE\n'+HF,{ht:{value:ht}},{transparent:true,depthWrite:false});
 FM.veil=mk('VEIL',SOFT+`void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec2 u=vUv;vec4 g=texture(grunge,u*vec2(1.3,.9)),g2=texture(grunge,u*vec2(4.1,3.1)+.4),g3=texture(grunge,u*vec2(9.,7.));float s=abs(u.x-.5)*2.;
   // torn rim: distance to the cut edge, chewed by noise
   float ed=min(min(1.-s,1.-u.y)*1.1,u.y*1.4+.02*step(s,.10));float tear=ed-(.010+.060*g2.r*g2.r+.055*smoothstep(.45,.8,g.g))*smoothstep(.10,.35,s+u.y);vec4 g4=texture(grunge,u*vec2(1.9,1.3)+.7);float hole=smoothstep(.75,.79,g4.a*.9+g.g*.12)*smoothstep(.15,.45,s+u.y);
   float cut_=min(tear,(.5-hole)*.05);if(cut_<0.)discard;float rim=smoothstep(.016,.0,cut_);
   vec2 q=u*vec2(330.,250.);vec2 wv=abs(fract(q)-.5);float px=length(fwidth(q));float thr=mix(max(smoothstep(.28,.46,wv.x),smoothstep(.28,.46,wv.y)),.55,smoothstep(.35,1.1,px));
   float wet=smoothstep(.40,.72,g.r*.8+g3.g*.22);float a=mix(.24,.46,thr)+.16*wet+.30*rim;float nv=max(abs(dot(ng,v)),.16);a=1.-pow(1.-min(a,.93),.62/nv+.38);
   vec3 al=mix(vec3(.105,.140,.128),vec3(.165,.195,.175),g3.r);al=mix(al,vec3(.050,.075,.064),wet*.8);al=mix(al,vec3(.052,.058,.026),smoothstep(.50,.78,g2.b)*.7);al*=mix(1.,.55,smoothstep(.55,1.,u.y));al+=rim*vec3(.055,.065,.055);float r=mix(.62,.26,wet);
   vec3 n=normalize(ng+(g3.rgb-.5)*.35);vec3 df=vec3(0.),sp=vec3(0.),b=vec3(0.),bs=vec3(0.),f0=vec3(.035);lampsD(vP,n,v,r,f0,1.,df,sp);torch(vP,ng,n,v,r,f0,1.,df,sp);lampsD(vP,-n,-v,1.,vec3(0.),1.,b,bs);df+=b*.45+amb*vec3(.55,.75,1.)+soft(ng,1.);df/=1.+dot(df,vec3(.22));sp/=1.+dot(sp,vec3(.5));o=vec4((al*df+sp*.55/max(a,.4)+refl(vP,n,v,r,f0,1.)*.5)*fd,a);}`,{},{transparent:true,depthWrite:false,side:THREE.BackSide});
 const veilF=mk('VEIL',FM.veil.fragmentShader.slice(FM.veil.fragmentShader.indexOf('vec3 soft(')),{},{transparent:true,depthWrite:false,side:THREE.FrontSide});
 FM.kelp=mk('KELP',SOFT+`in vec2 vS;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec4 g=texture(grunge,vec2(vO.z+vO.x,vO.y)*6.+vS.x);float e=abs(vUv.x-.5)*2.;vec3 al=mix(vec3(.040,.044,.012),vec3(.105,.098,.030),g.r*.8+vS.x*.3);if(vS.y>.5){al*=mix(.55,1.1,smoothstep(.0,.12,e));al=mix(al,vec3(.020,.018,.007),smoothstep(.55,.8,g.a+.2*vUv.y));ng=normalize(ng+(g.rgb-.5)*.5);}else al*=.6;float r=mix(.16,.42,g.g);vec3 df=vec3(0.),sp=vec3(0.),b=vec3(0.),bs=vec3(0.),f0=vec3(.04);lampsD(vP,ng,v,r,f0,1.,df,sp);torch(vP,ng,ng,v,r,f0,1.,df,sp);lampsD(vP,-ng,-v,1.,vec3(0.),1.,b,bs);df+=b*.35*vS.y+amb*vec3(.55,.75,1.)+soft(ng,1.);df/=1.+dot(df,vec3(.2));sp/=1.+dot(sp,vec3(2.5));o=vec4((al*df+sp*.28+refl(vP,ng,v,r,f0,1.)*.6)*fd,1.);}`);
 for(const p of j.parts){const q=new THREE.BufferGeometry(),pa=new Int16Array(buf,p.p,p.nv*4),f=new Float32Array(p.nv*4);for(let i=0;i<p.nv;i++){f[i*4]=pa[i*4]/8000;f[i*4+1]=pa[i*4+1]/8000;f[i*4+2]=pa[i*4+2]/8000;f[i*4+3]=pa[i*4+3]/32767;}
  q.setAttribute('position',new THREE.BufferAttribute(f,4));q.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(buf,p.n,p.nv*4),4,true));q.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(buf,p.u,p.nv*2),2,true));q.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(buf,p.j,p.nv*4),4));q.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(buf,p.w,p.nv*4),4,true));
  if(p.d!==undefined)for(const[k,o]of[['md',p.d],['mb',p.b]]){const s=new Int16Array(buf,o,p.nv*4),e=new Float32Array(p.nv*3);for(let i=0;i<p.nv;i++)for(let c=0;c<3;c++)e[i*3+c]=s[i*4+c]/2e5;q.setAttribute(k,new THREE.BufferAttribute(e,3));}
  if(p.h!==undefined){const s=new Uint8Array(buf,p.h,p.nv*4),e=new Float32Array(p.nv*2);for(let i=0;i<p.nv;i++){e[i*2]=s[i*4]/255;e[i*2+1]=s[i*4+1]/255;}q.setAttribute('hx',new THREE.BufferAttribute(e,2));}
  q.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,p.i,p.nt*3),1));const m=new THREE.Mesh(q,FM[p.name]);m.frustumCulled=false;m.userData={noenv:1,part:p.name};if(p.name==='hair'||p.name==='veil'){const x=new THREE.Mesh(q,p.name==='hair'?hairE:veilF);x.frustumCulled=false;x.userData={noenv:1,nosh:1,part:p.name+'2'};x.renderOrder=p.name==='hair'?8:10;g.add(x);if(p.name==='veil'){m.renderOrder=9;m.userData.nosh=1;g.add(m);continue;}}
  // the flashlight's shadow pass needs the same bones
  const dm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSK(eye),fragmentShader:p.name==='hair'?'precision highp float;uniform sampler2D ht;in vec2 vUv;out vec4 o;void main(){if(texture(ht,vec2(vUv.x,1.-vUv.y)).r<.5)discard;o=vec4(1.);}':'precision highp float;out vec4 o;void main(){o=vec4(1.);}',defines:{[p.name.toUpperCase()]:1},side:THREE.DoubleSide,uniforms:FM[p.name].uniforms,colorWrite:false});m.userData.depth=dm;m.userData.look=FM[p.name];g.add(m);}
 return g;}
export const ghostRoom=r=>{const e=envU(r);for(const m of mats)for(const k in e)m.uniforms[k]=e[k];};
const T=new THREE.Matrix4(),M=new THREE.Matrix4(),t0=V(),t1=V(),q0=new THREE.Quaternion();let tw=0,twx=0,twy=0,twz=0,tt=0,lastYaw=0,sv=V(),room_='';
const R=(n,x,y,z)=>B[n]?.rotation.set(x,y,z,'YZX');
export function ghostTick(dt,t){const g=A.g;if(!g)return;g.visible=A.vis>0&&!A.mirOnly;g.traverse(o=>{if(o.isMesh)o.userData.mirOnly=A.mirOnly&&A.vis>0;});if(A.mirOnly&&A.vis>0){g.visible=true;g.traverse(o=>{if(o.isMesh)o.visible=false;});}else g.traverse(o=>{if(o.isMesh)o.visible=true;});
 const k=g.visible;U.gA.value.w=k&&!A.mirOnly&&A.vis>0?.15:0;if(!k)return;const rm=roomAt(A.y+1.3);if(rm!==room_){room_=rm;ghostRoom(rm);}
 g.position.set(A.x,A.y+.004-A.drop-A.sit*.42,A.z);g.rotation.y=A.yaw;U.gA.value.set(A.x,A.y+.35,A.z,.15);U.gB.value.set(A.x,A.y+1.5-A.sit*.4,A.z,0);
 A.ph+=A.sp*dt*6.4;const w=clamp(A.sp/.9),s=Math.sin(A.ph),c=Math.cos(A.ph),st=A.sit;
 // bones turn round world-aligned axes: x along her chest, y up, z to her right
 R('thigh_l',0,0,s*.27*w+st*1.45);R('thigh_r',0,0,-s*.27*w+st*1.45);R('calf_l',0,0,-Math.max(0,-c)*.42*w-st*1.4);R('calf_r',0,0,-Math.max(0,c)*.42*w-st*1.4);R('foot_l',0,0,Math.max(0,-s)*.2*w);R('foot_r',0,0,Math.max(0,s)*.2*w);
 B.pelvis.position.y=rest.pelvis.y+Math.abs(c)*.010*w-A.crouch*.02;const br=Math.sin(t*1.5)*.014;
 tt-=dt;if(tt<0){tt=A.twitch>1?rnd(.05,.5):rnd(.6,3.5);if(Math.random()<.7){twx=rnd(-.22,.22)*A.twitch;twy=rnd(-.2,.2)*A.twitch;twz=rnd(-.12,.12)*A.twitch;}}twx*=Math.exp(-dt*9);twy*=Math.exp(-dt*9);twz*=Math.exp(-dt*9);
 const L=A.lean;R('spine_01',s*.02*w,0,-L*.32+br*.3);R('spine_02',0,-s*.05*w,-L*.30+br);R('spine_03',0,-s*.05*w,-L*.24+br);
 // head and eyes follow the player when she is aware
 let hy=A.headY,hz=A.headX;if(A.look>0){t0.copy(cam.position).sub(t1.set(A.x,A.y+1.53-L*.18,A.z));const yaw=Math.atan2(-t0.z,t0.x);let d=(yaw-A.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;const p=Math.atan2(t0.y,Math.hypot(t0.x,t0.z));hy=lerp(hy,clamp(d,-1.35,1.35),A.look);hz=lerp(hz,clamp(p+L*.86,-.6,1.),A.look);}
 A.hy=damp(A.hy||0,hy,6,dt);A.hz=damp(A.hz||0,hz,6,dt);R('neck_01',twx*.4,A.hy*.4,A.hz*.45+.05);R('head',twx+Math.sin(t*.7)*.03+(A.tilt||0),A.hy*.6+twy,A.hz*.55+twz);
 for(const e of['eye_l','eye_r']){const o=B[e];if(A.look>0){o.parent.updateWorldMatrix(true,false);t1.copy(cam.position);o.parent.worldToLocal(t1).sub(o.position).normalize();const y=clamp(Math.atan2(-t1.z,t1.x),-.5,.5)*A.look,p=clamp(Math.asin(clamp(t1.y,-1,1)),-.4,.4)*A.look;o.rotation.set(0,y,p,'YZX');}else o.rotation.set(0,0,-.1);}
 // arms: hang and swing a little, or come up toward the player
 const r=A.reach*(1-(A.shield||0)),of=A.offer||0,sh=A.shield||0,rr=A.reach*(1-sh);for(const[q,z]of[['l',-1],['r',1]]){const sw=(q==='l'?-s:s)*.10*w,o=q==='r'?of:0,k=q==='l'?sh:sh*.75;R('upperarm_'+q,z*(.02+rr*.05)-z*k*.35,z*rr*-.06+z*k*.45,sw*(1-k)+rr*1.30+br*.5+(st*.25)+o*.82+k*1.25);R('lowerarm_'+q,0,z*k*.5,.04+rr*.18+st*.5+o*.35+k*1.45+Math.sin(t*2.3+z)*.03*A.twitch*(rr+k));R('hand_'+q,Math.sin(t*3.1+z)*.05*rr+(q==='r'?o*-1.2:0),0,rr*.30-o*.15-k*.3);for(const f of['index','middle','ring','pinky']){const u=Math.sin(t*(2.1+f.length*.3)+z+f.length)*.06*(1-o);R(f+'_01_'+q,0,0,rr*.10+u);R(f+'_02_'+q,0,0,-rr*.12+u);}}
 gu.jw.value=damp(gu.jw.value,A.jaw,A.jaw>.5?16:6,dt);A.bt=(A.bt??3)-dt;if(A.bt<0)A.bt=rnd(3,8);gu.bl.value=Math.max(A.blink,ss(.12,.06,Math.abs(A.bt-.12)));gu.t.value=t%3600;gu.fd.value=A.fd??1;
 sv.set(-A.sp*.16,0,(lastYaw-A.yaw)*2);lastYaw=A.yaw;gu.sw.value.lerp(sv,1-Math.exp(-4*dt));A.sync();}
export function facePos(o=V()){B.head.updateWorldMatrix(true,false);return o.set(.10,.06,0).applyMatrix4(B.head.matrixWorld);}
