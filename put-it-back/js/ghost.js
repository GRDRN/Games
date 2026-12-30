// Ada. Body, wet gown and hair with bones; walking, listening, leaning in, reaching.
import {THREE,scene,cam,U,AMB,DYN,b64,tex,envU} from './gfx.js';
import {clamp,lerp,damp,rnd,ss,PHONE} from './util.js';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const A={g:null,x:0,z:0,yaw:0,sp:0,ph:0,vis:0,look:0,lean:0,reach:0,jaw:0,blink:0,twitch:1,crouch:0,sway:0,headX:0,headY:0,sit:0,drop:0,mirOnly:false};
let B={},rest={},mats=[],gu={t:{value:0},sw:{value:V()},jw:{value:0},bl:{value:0},fd:{value:1}};
const VSK=`precision highp float;precision highp sampler2D;uniform mat4 modelMatrix,viewMatrix,projectionMatrix;uniform sampler2D bones;uniform float t,jw,bl;uniform vec3 sw;in vec4 position;in vec4 normal;in vec2 uv;in vec4 skinIndex,skinWeight;
#ifdef SKIN
in vec3 md,mb;
#endif
#ifdef HAIR
in vec2 hx;out float vS;
#endif
out vec3 vP,vN,vO,vT;out vec2 vUv;out float vAo;
mat4 bm(float i){int x=int(i)*4,y=0;return mat4(texelFetch(bones,ivec2(x,0),0),texelFetch(bones,ivec2(x+1,0),0),texelFetch(bones,ivec2(x+2,0),0),texelFetch(bones,ivec2(x+3,0),0));}
void main(){vec3 p=position.xyz;
#ifdef SKIN
 p+=md*jw+mb*bl;
#endif
 mat4 m=bm(skinIndex.x)*skinWeight.x+bm(skinIndex.y)*skinWeight.y+bm(skinIndex.z)*skinWeight.z+bm(skinIndex.w)*skinWeight.w;m/=m[3][3];
#ifdef GOWN
 float k=smoothstep(1.0,.25,p.y);p+=sw*k*k*.6;p.x+=sin(t*1.7+p.y*6.+p.z*9.)*.012*k;p.z+=sin(t*1.3+p.y*5.+p.x*8.)*.012*k;
#endif
#ifdef HAIR
 p.z*=mix(.93,.74,smoothstep(1.52,1.18,p.y));float k=uv.y*uv.y;p+=sw*k*.35+vec3(sin(t*1.1+hx.x*40.),0.,cos(t*.9+hx.x*70.))*.010*k;vS=hx.x;
#endif
 vec4 w=modelMatrix*(m*vec4(p,1.));vP=w.xyz;vO=position.xyz;vN=normalize(mat3(modelMatrix)*(mat3(m)*normal.xyz));vT=normalize(mat3(modelMatrix)*(mat3(m)*vec3(0.,-1.,0.)));vUv=uv;vAo=position.w;gl_Position=projectionMatrix*viewMatrix*w;}`;
export async function loadGhost(gfx){const j=await(await fetch('a/ghost.json')).json(),buf=b64(j.d);j.d=null;const[c,n,wv]=[await tex('ghost_c.webp',false),await tex('ghost_n.webp',false),gfx.TX.woven_n];
 const g=A.g=new THREE.Group();g.visible=false;scene.add(g);const bones=j.bones.map(b=>{const o=new THREE.Bone();o.name=b[0];return o;});j.bones.forEach((b,i)=>{const o=bones[i],p=b[1]>=0?j.bones[b[1]]:null;o.position.set(b[2]-(p?p[2]:0),b[3]-(p?p[3]:0),b[4]-(p?p[4]:0));(p?bones[b[1]]:g).add(o);B[b[0]]=o;rest[b[0]]=o.position.clone();});g.updateMatrixWorld(true);
 const inv=j.bones.map(b=>new THREE.Matrix4().makeTranslation(-b[2],-b[3],-b[4]));const N=bones.length,data=new Float32Array(N*16),bt=new THREE.DataTexture(data,N*4,1,THREE.RGBAFormat,THREE.FloatType);bt.needsUpdate=true;A.bones=bones;A.sync=()=>{g.updateMatrixWorld(true);const gi=T.copy(g.matrixWorld).invert();for(let i=0;i<N;i++){M.copy(gi).multiply(bones[i].matrixWorld).multiply(inv[i]);M.toArray(data,i*16);}bt.needsUpdate=true;};
 const base=()=>({...U,...envU('hall'),AMB,bones:{value:bt},...gu,cameraPosition:{value:V()}});const HEAD=gfx.COMMONX+gfx.NMAPX+DYN;
 const mk=(D,fs,u,o={})=>{const m=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSK,fragmentShader:HEAD+'uniform vec3 cameraPosition;uniform float fd,t;in vec3 vP,vN,vO,vT;in vec2 vUv;in float vAo;out vec4 o;'+fs,defines:{[D]:1},side:THREE.DoubleSide,uniforms:{...base(),...u},...o});mats.push(m);return m;};
 const FM={skin:mk('SKIN',`uniform sampler2D map,nrm;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);vec3 al=texture(map,vUv).rgb;al=al*al*(al*.305+.695)*vec3(1.18,1.22,1.21)+vec3(.006);vec3 m=texture(nrm,vUv).xyz;vec3 n=bump(ng,vP,vUv,(m.xy*2.-1.)*.95);float r=clamp(m.z*.80+.24,.26,1.),ao=mix(vAo,1.,.18);vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.032);
   lampsD(vP,normalize(mix(n,ng,.25)),v,r,f0,ao,df,sp);vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);df+=d2*.55/(1.+dot(d2,vec3(.10)));sp+=s2*.5;vec3 L=normalize(tP-vP);float w=max(dot(ng,L)+.32,0.)-max(dot(ng,L),0.);float c=cookie(dot(-L,tD));df+=tC*tI*c*w*.35/(.9+dot(tP-vP,tP-vP))*vec3(1.,.28,.2);df+=amb*vec3(.55,.75,1.);
   // light coming back up off the floor and walls, and a little through the skin
   for(int i=0;i<3;i++){vec3 q=LP[i]-vP;float q2=dot(q,q);df+=K[i]*dot(room(vP),RF[i])*(.07+.07*max(0.,-ng.y)+.05*max(0.,dot(ng,v)))/(q2+.5)*vec3(1.,.93,.86);}
   df/=1.+dot(df,vec3(.3));sp*=.55;sp/=1.+dot(sp,vec3(.4));vec3 col=al*df*ao+sp*ao+refl(vP,n,v,r,f0,ao)*.8;o=vec4(col*fd,1.);}`,{map:{value:c},nrm:{value:n}}),
  gown:mk('GOWN',`uniform sampler2D wn;void main(){vec3 ng=normalize(vN),v=normalize(cameraPosition-vP);if(!gl_FrontFacing)ng=-ng;vec3 a=abs(ng);vec2 u=vec2(vO.z+vO.x*.6,vO.y);vec4 g=texture(grunge,u*.55+.2),g2=texture(grunge,u*2.1);vec3 m=texture(wn,u*6.5).xyz;vec3 n=bump(ng,vP,u,(m.xy*2.-1.)*.55);
   float hem=smoothstep(1.05,.2,vO.y+(g.r-.5)*.55);vec3 al=vec3(.36,.345,.30)*mix(.62,1.12,g.r);al=mix(al,vec3(.10,.085,.06),hem*.7);al=mix(al,vec3(.055,.05,.035),smoothstep(.25,1.1,g.a+hem*.3)*.55);al=mix(al,vec3(.10,.04,.03),smoothstep(.6,.9,g.g)*.5);al*=mix(.8,1.1,g2.b);
   float we=smoothstep(.35,.8,g2.r*.4+hem*.6+.18);float r=mix(.78,.30,we);al*=mix(1.,.62,we);float ao=mix(vAo,1.,.1);vec3 df=vec3(0.),sp=vec3(0.),f0=vec3(.035);lampsD(vP,n,v,r,f0,ao,df,sp);vec3 d2=vec3(0.),s2=vec3(0.);torch(vP,ng,n,v,r,f0,ao,d2,s2);df+=d2*.30/(1.+dot(d2,vec3(.12)));sp+=s2*.3;df+=amb*vec3(.55,.75,1.);df/=1.+dot(df,vec3(.3));al*=.85;o=vec4((al*df*ao+sp*ao+refl(vP,n,v,r,f0,ao))*fd,1.);}`,{wn:{value:wv}}),
  hair:mk('HAIR',`in float vS;float hh(float x){return fract(sin(x*91.7)*4375.5);}void main(){vec3 v=normalize(cameraPosition-vP);float x=fract(vUv.x*8.),y=vUv.y;float k=x*7.+vS*50.;float f=fract(k),id=hh(floor(k)+floor(vS*999.));float e=abs(x-.5)*2.;float a=1.-smoothstep(.62,1.,e+.35*(id-.5)*smoothstep(.1,.8,y));a*=1.-smoothstep(.55+.45*id,1.02,y);a*=mix(1.,smoothstep(.0,.35,f)*smoothstep(1.,.65,f),smoothstep(.25,.9,y)*.8);
   #ifndef A2C
   if(a<.45)discard;a=1.;
   #else
   if(a<.04)discard;
   #endif
   vec3 T=normalize(vT+vN*(id-.5)*.35),n=normalize(vN);if(dot(n,v)<0.)n=normalize(n+v*.6);vec3 al=vec3(.020,.0165,.0135)*(.6+.9*id);vec3 df=vec3(0.),sp=vec3(0.);float ao=mix(.42,1.,smoothstep(.0,.35,y));lampsD(vP,n,v,.5,vec3(.0),ao,df,sp);torch(vP,n,n,v,.5,vec3(0.),ao,df,sp);
   vec3 c=al*df;for(int i=0;i<4;i++){vec3 K_,L;if(i<3){L=LP[i]-vP;float d2=dot(L,L);L*=inversesqrt(d2);K_=K[i]*dot(room(vP),RF[i])*(i==2?.4:1.)*.95/(d2+.1);}else{L=tP-vP;float d=length(L);L/=d;K_=tC*tI*cookie(dot(-L,tD))/(.9+d*d)*torchSh(vP,n);}vec3 h=normalize(L+v);float th=dot(T,h),s=sqrt(max(0.,1.-th*th));c+=K_*(pow(s,90.)*.085+pow(max(0.,1.-pow(th+.12,2.)),22.)*.020*vec3(1.,.8,.6))*max(dot(n,L)*.7+.3,0.)*(.35+.9*id)*ao;}
   o=vec4(c*fd,a);}`,{},{alphaToCoverage:true})};FM.hair.defines.A2C=1;
 for(const p of j.parts){const q=new THREE.BufferGeometry(),pa=new Int16Array(buf,p.p,p.nv*4),f=new Float32Array(p.nv*4);for(let i=0;i<p.nv;i++){f[i*4]=pa[i*4]/8000;f[i*4+1]=pa[i*4+1]/8000;f[i*4+2]=pa[i*4+2]/8000;f[i*4+3]=pa[i*4+3]/32767;}
  q.setAttribute('position',new THREE.BufferAttribute(f,4));q.setAttribute('normal',new THREE.BufferAttribute(new Int16Array(buf,p.n,p.nv*4),4,true));q.setAttribute('uv',new THREE.BufferAttribute(new Uint16Array(buf,p.u,p.nv*2),2,true));q.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(buf,p.j,p.nv*4),4));q.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(buf,p.w,p.nv*4),4,true));
  if(p.d!==undefined)for(const[k,o]of[['md',p.d],['mb',p.b]]){const s=new Int16Array(buf,o,p.nv*4),e=new Float32Array(p.nv*3);for(let i=0;i<p.nv;i++)for(let c=0;c<3;c++)e[i*3+c]=s[i*4+c]/2e5;q.setAttribute(k,new THREE.BufferAttribute(e,3));}
  if(p.h!==undefined){const s=new Uint8Array(buf,p.h,p.nv*4),e=new Float32Array(p.nv*2);for(let i=0;i<p.nv;i++){e[i*2]=s[i*4]/255+(i>>1)%977*.001;e[i*2+1]=s[i*4+1]/255;}for(let i=0;i<p.nv;i+=30){const r=Math.random();for(let k=0;k<30&&i+k<p.nv;k++)e[(i+k)*2]=r;}q.setAttribute('hx',new THREE.BufferAttribute(e,2));}
  q.setIndex(new THREE.BufferAttribute(new Uint16Array(buf,p.i,p.nt*3),1));const m=new THREE.Mesh(q,FM[p.name]);m.frustumCulled=false;m.userData={noenv:1,part:p.name};
  // the flashlight's shadow pass needs the same bones
  const dm=new THREE.RawShaderMaterial({glslVersion:THREE.GLSL3,vertexShader:VSK,fragmentShader:'precision highp float;out vec4 o;void main(){o=vec4(1.);}',defines:{[p.name.toUpperCase()]:1},side:THREE.DoubleSide,uniforms:FM[p.name].uniforms,colorWrite:false});m.userData.depth=dm;m.userData.look=FM[p.name];g.add(m);}
 return g;}
export const ghostRoom=r=>{const e=envU(r);for(const m of mats)for(const k in e)m.uniforms[k]=e[k];};
const T=new THREE.Matrix4(),M=new THREE.Matrix4(),t0=V(),t1=V(),q0=new THREE.Quaternion();let tw=0,twx=0,twy=0,twz=0,tt=0,lastYaw=0,sv=V(),room_='';
const R=(n,x,y,z)=>B[n]?.rotation.set(x,y,z,'YZX');
export function ghostTick(dt,t){const g=A.g;if(!g)return;g.visible=A.vis>0&&!A.mirOnly;g.traverse(o=>{if(o.isMesh)o.userData.mirOnly=A.mirOnly&&A.vis>0;});if(A.mirOnly&&A.vis>0){g.visible=true;g.traverse(o=>{if(o.isMesh)o.visible=false;});}else g.traverse(o=>{if(o.isMesh)o.visible=true;});
 const k=g.visible;U.gA.value.w=k&&!A.mirOnly&&A.vis>0?.15:0;if(!k)return;const rm=A.x<-.04?'bath':A.x>1.74?'bed':'hall';if(rm!==room_){room_=rm;ghostRoom(rm);}
 g.position.set(A.x,.004-A.drop-A.sit*.42,A.z);g.rotation.y=A.yaw;U.gA.value.set(A.x,.35,A.z,.15);U.gB.value.set(A.x,1.5-A.sit*.4,A.z,0);
 A.ph+=A.sp*dt*6.4;const w=clamp(A.sp/.9),s=Math.sin(A.ph),c=Math.cos(A.ph),st=A.sit;
 // bones turn round world-aligned axes: x along her chest, y up, z to her right
 R('thigh_l',0,0,s*.27*w+st*1.45);R('thigh_r',0,0,-s*.27*w+st*1.45);R('calf_l',0,0,-Math.max(0,-c)*.42*w-st*1.4);R('calf_r',0,0,-Math.max(0,c)*.42*w-st*1.4);R('foot_l',0,0,Math.max(0,-s)*.2*w);R('foot_r',0,0,Math.max(0,s)*.2*w);
 B.pelvis.position.y=rest.pelvis.y+Math.abs(c)*.010*w-A.crouch*.02;const br=Math.sin(t*1.5)*.014;
 tt-=dt;if(tt<0){tt=A.twitch>1?rnd(.05,.5):rnd(.6,3.5);if(Math.random()<.7){twx=rnd(-.22,.22)*A.twitch;twy=rnd(-.2,.2)*A.twitch;twz=rnd(-.12,.12)*A.twitch;}}twx*=Math.exp(-dt*9);twy*=Math.exp(-dt*9);twz*=Math.exp(-dt*9);
 const L=A.lean;R('spine_01',s*.02*w,0,-L*.32+br*.3);R('spine_02',0,-s*.05*w,-L*.30+br);R('spine_03',0,-s*.05*w,-L*.24+br);
 // head and eyes follow the player when she is aware
 let hy=A.headY,hz=A.headX;if(A.look>0){t0.copy(cam.position).sub(t1.set(A.x,1.53-L*.18,A.z));const yaw=Math.atan2(-t0.z,t0.x);let d=(yaw-A.yaw+Math.PI*3)%(Math.PI*2)-Math.PI;const p=Math.atan2(t0.y,Math.hypot(t0.x,t0.z));hy=lerp(hy,clamp(d,-1.35,1.35),A.look);hz=lerp(hz,clamp(p+L*.86,-.6,1.),A.look);}
 A.hy=damp(A.hy||0,hy,6,dt);A.hz=damp(A.hz||0,hz,6,dt);R('neck_01',twx*.4,A.hy*.4,A.hz*.45+.05);R('head',twx+Math.sin(t*.7)*.03+(A.tilt||0),A.hy*.6+twy,A.hz*.55+twz);
 for(const e of['eye_l','eye_r']){const o=B[e];if(A.look>0){o.parent.updateWorldMatrix(true,false);t1.copy(cam.position);o.parent.worldToLocal(t1).sub(o.position).normalize();const y=clamp(Math.atan2(-t1.z,t1.x),-.5,.5)*A.look,p=clamp(Math.asin(clamp(t1.y,-1,1)),-.4,.4)*A.look;o.rotation.set(0,y,p,'YZX');}else o.rotation.set(0,0,-.1);}
 // arms: hang and swing a little, or come up toward the player
 const r=A.reach;for(const[q,z]of[['l',-1],['r',1]]){const sw=(q==='l'?-s:s)*.10*w;R('upperarm_'+q,z*(.02+r*.05),z*r*-.06,sw+r*1.30+br*.5+(st*.25));R('lowerarm_'+q,0,0,.04+r*.18+st*.5+Math.sin(t*2.3+z)*.03*A.twitch*r);R('hand_'+q,Math.sin(t*3.1+z)*.05*r,0,r*.30);for(const f of['index','middle','ring','pinky']){const u=Math.sin(t*(2.1+f.length*.3)+z+f.length)*.06;R(f+'_01_'+q,0,0,r*.10+u);R(f+'_02_'+q,0,0,-r*.12+u);}}
 gu.jw.value=damp(gu.jw.value,A.jaw,A.jaw>.5?16:6,dt);A.bt=(A.bt??3)-dt;if(A.bt<0)A.bt=rnd(3,8);gu.bl.value=Math.max(A.blink,ss(.12,.06,Math.abs(A.bt-.12)));gu.t.value=t%3600;gu.fd.value=A.fd??1;
 sv.set(-A.sp*.16,0,(lastYaw-A.yaw)*2);lastYaw=A.yaw;gu.sw.value.lerp(sv,1-Math.exp(-4*dt));A.sync();}
export function facePos(o=V()){B.head.updateWorldMatrix(true,false);return o.set(.10,.06,0).applyMatrix4(B.head.matrixWorld);}
