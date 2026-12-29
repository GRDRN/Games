// Last Skate: picture. Baked neon light in two layers (night lamps, mains power), floor mirror, box reflections, flashlight haze, glow.
import*as THREE from'three';import{$,PHONE,opt,store,clamp,lerp,rnd,damp,hyp,G,P}from'./core.js';
const cv=$('c');export const R=new THREE.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance'});
R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.toneMapping=THREE.NoToneMapping;R.outputColorSpace=THREE.LinearSRGBColorSpace;
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.05,70);scene.background=new THREE.Color(0x020206);
// light levels everything shares: x night lamps, y mains, z flicker for signs
export const LV={night:1,power:0};const U={lm0:{value:null},lm1:{value:null},lk:{value:new THREE.Vector2()},ge:{value:new THREE.Vector2(1,0)},tc:{value:null},tn:{value:null},ta:{value:null},rf:{value:null},rfM:{value:new THREE.Matrix4()},rfK:{value:0},time:{value:0},disco:{value:new THREE.Vector2()},bp:{value:new THREE.Vector3(0,-9,0)},bl:{value:new THREE.Vector3()}};export const DISCO=U.disco.value;
const LM=[1.2,6];export function levels(n,p){LV.night=n;LV.power=p;U.lk.value.set(n*LM[0]*Math.PI,p*LM[1]*Math.PI*GAIN);U.ge.value.set(n,p);}
export const GAIN=2.6;
const BOXED=THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );','vec3 ta_=(bMx-wP)/reflectVec,tb_=(bMn-wP)/reflectVec,tm_=max(ta_,tb_);float td_=min(min(tm_.x,tm_.y),tm_.z);reflectVec=normalize(wP+reflectVec*td_-bC);vec4 envMapColor=textureCubeUV(envMap,envMapRotation*reflectVec,roughness);');
if(BOXED===THREE.ShaderChunk.envmap_physical_pars_fragment)console.error('box reflection hook missing');
const VT=s=>s.replace('#include <common>','#include <common>\nvarying vec3 wP;').replace('#include <begin_vertex>','#include <begin_vertex>\nwP=(modelMatrix*vec4(position,1.)).xyz;');
const inRoom=(m,r)=>({bMn:{value:new THREE.Vector3(r[1],0,r[2])},bMx:{value:new THREE.Vector3(r[3],r[5],r[4])},bC:{value:new THREE.Vector3((r[1]+r[3])/2,1.6,(r[2]+r[4])/2)},bk:{value:0}});
// wear on a room's own walls: grime low down and in corners, leaks from the ceiling, plaster showing through
const WEAR=`if(vY>2.5&&vY<4.5&&vM.w<.05){vec2 e=min(wP.xz-bMn.xz,bMx.xz-wP.xz);if(min(e.x,e.y)<.115&&wP.y>.01){float h=wP.y,al=e.x<e.y?wP.z:wP.x,co=max(e.x,e.y);
  float n=clamp((texture(tn,vec3(al*.21,h*.21,4.)).b-.42)*2.9,0.,1.),n2=clamp((texture(tn,vec3(al*.93+.3,h*.93,4.)).b-.42)*2.9,0.,1.),s=clamp((texture(tn,vec3(al*.71,h*.035+.4,4.)).b-.42)*2.9,0.,1.);
  float low=smoothstep(.75,.0,h)*(.35+.9*n2),cor=smoothstep(.55,.0,co)*(.25+.6*n),top=smoothstep(1.7,.0,bMx.y-h)*smoothstep(.45,.72,s)*smoothstep(.3,.6,n);
  float g=clamp(low*.5+cor*.42+top*.62,0.,.82);diffuseColor.rgb*=mix(vec3(1.),vec3(.40,.30,.19),g);
  if(vY>3.5){float ch=smoothstep(.70,.725,n2*.62+n*.42-.05*h+.12*smoothstep(1.2,.2,bMx.y-h)+.13*smoothstep(.5,.0,h));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.38,.33)*tx.g,ch*.85);}
  nrm3.b=min(1.,nrm3.b+g*.35);}}`;
// the lit spot lights the room around it, and light close up settles instead of burning out
const BNC='{vec3 q=bp-wP;float d2=dot(q,q);L_+=bl*(.35+.65*max(0.,dot(N_,q)/sqrt(d2+.01)))/(d2*.55+1.);}',SOFT='#include <lights_fragment_end>\n{float m=max(reflectedLight.directDiffuse.r,max(reflectedLight.directDiffuse.g,reflectedLight.directDiffuse.b));reflectedLight.directDiffuse/=1.+m*.34;}';
function worldMat(room){const m=new THREE.MeshStandardMaterial({roughness:.6}),box=inRoom(m,room);m.userData.bk=box.bk;m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,box);
  s.vertexShader=VT(s.vertexShader).replace('varying vec3 wP;','varying vec3 wP;attribute vec2 aU,aL;attribute vec3 aC;attribute vec4 aM;varying vec2 vU,vL;varying vec3 vC;varying vec4 vM;flat varying float vY;').replace('#include <uv_vertex>','float ly=floor(aM.x/16.);vY=ly;vU=ly>8.5?aU/65535.:(aU-32768.)/512.;vL=aL;vC=aC*aC;vM=vec4(mod(aM.x,16.)/8.,aM.y/100.,aM.z/255.,aM.w/9.);');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 wP;varying vec2 vU,vL;varying vec3 vC;varying vec4 vM;flat varying float vY;uniform highp sampler2DArray tc,tn;uniform sampler2D ta,lm0,lm1,rf;uniform vec2 lk,ge;uniform mat4 rfM;uniform float rfK;uniform vec3 bMn,bMx,bC;uniform vec2 disco;uniform vec3 bp,bl;uniform float bk;vec3 nrm3;vec3 LMv;`)
  .replace('#include <envmap_physical_pars_fragment>',BOXED)
  .replace('#include <map_fragment>','vec4 tx;if(vY>8.5){tx=texture2D(ta,vU);nrm3=vec3(.5,.5,.5);}else{tx=texture(tc,vec3(vU,vY));nrm3=texture(tn,vec3(vU,vY)).rgb;}diffuseColor.rgb=tx.rgb*vC;'+WEAR)
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(nrm3.b*vM.y,.06,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vM.z;')
  .replace('#include <normal_fragment_maps>',`{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vU),s1=dFdy(vU);vec3 N=normal,p1=cross(q1,N),p0=cross(N,q0),T=p1*s0.x+p0*s1.x,B=p1*s0.y+p0*s1.y;float d=max(dot(T,T),dot(B,B));if(d>0.&&vY<8.5){float k=inversesqrt(d);vec2 h=(nrm3.xy-.5)*2.;normal=normalize(T*k*h.x-B*k*h.y+N*1.15);}}`)
  .replace('#include <emissivemap_fragment>','{float g=vM.x>.5?ge.y:ge.x;totalEmissiveRadiance=diffuseColor.rgb*vM.w*g*(vY>8.5?1.:1.);if(vM.w>.05)diffuseColor.rgb*=.12;}')
  .replace('#include <lights_fragment_maps>',`{vec3 a=texture2D(lm0,vL).rgb,b=texture2D(lm1,vL).rgb;LMv=a*a*lk.x+b*b*lk.y;if(bk>0.){vec3 N_=inverseTransformDirection(normal,viewMatrix),L_=vec3(0.);${BNC}irradiance+=L_*bk;}irradiance+=LMv;
if(disco.x>0.&&bMx.x<26.5&&bMx.y>5.){vec3 b=wP-vec3(13.2,4.95,9.2);float bl=length(b);b/=bl;vec3 nw=normalize(cross(dFdx(wP),dFdy(wP)));float ph=asin(clamp(b.y,-1.,1.))*9.,ro=floor(ph),cs=max(1.,floor(30.*cos((ro+.5)/9.)));float az=(atan(b.z,b.x)+disco.y)/6.28318*cs;vec2 id=vec2(mod(floor(az),cs),ro),f=vec2(fract(az),fract(ph))-.5;float h=fract(sin(dot(id,vec2(12.98,78.23)))*43758.5);vec3 dc=h<.3?vec3(1.,.35,.75):h<.55?vec3(.3,.95,1.):h<.75?vec3(1.,.8,.4):vec3(.85,.85,1.);irradiance+=dc*smoothstep(.36,.22,length(f))*step(.25,fract(h*7.))*abs(dot(nw,b))*disco.x*95./(6.+bl*bl);}
#ifdef USE_ENVMAP
float oc=clamp(dot(LMv,vec3(.4))*2.2+.12,0.,1.);radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*oc;
#endif
}`)
  .replace('#include <lights_fragment_end>',SOFT)
  .replace('#include <opaque_fragment>',`if(rfK>0.&&wP.y<.01&&vY>.5&&vY<2.5){vec4 rp=rfM*vec4(wP.x,0.,wP.z,1.);vec3 vv=normalize(cameraPosition-wP);float rd=length(cameraPosition-wP);vec2 of=(nrm3.xy-.5)*.09/max(1.,rd*.3);vec3 c=texture2D(rf,rp.xy/rp.w+of,clamp(roughnessFactor*5.,0.,3.5)).rgb;float fr=.045+.75*pow(1.-clamp(vv.y,0.,1.),4.);outgoingLight+=min(c,vec3(7.))*fr*rfK*(1.-roughnessFactor*.9);}
  #include <opaque_fragment>`);};m.customProgramCacheKey=()=>'world';return m;}
// things that move are lit from a grid of baked ambient cubes, sampled where they stand
let probes=null;const AC=[];export function ambient(){const u={ac:{value:Array.from({length:6},()=>new THREE.Vector3())},bMn:{value:new THREE.Vector3(0,0,0)},bMx:{value:new THREE.Vector3(26,6,18)},bC:{value:new THREE.Vector3(13,1.6,9)}};AC.push(u);return u;}
export function relight(u,x,z){if(!probes)return;const[w,h,x0,z0,s]=probes.g;const fx=clamp((x-x0)/s,0,w-1.001),fz=clamp((z-z0)/s,0,h-1.001),i=fx|0,j=fz|0,a=fx-i,b=fz-j,[A,B]=probes.d,kn=LV.night*Math.PI,kp=LV.power*Math.PI*GAIN;
  for(let f=0;f<6;f++){const v=u.ac.value[f];let r=0,g=0,l=0;for(const[di,dj,k]of[[0,0,(1-a)*(1-b)],[1,0,a*(1-b)],[0,1,(1-a)*b],[1,1,a*b]]){const o=((j+dj)*w+i+di)*18+f*3;r+=k*(A[o]*kn+B[o]*kp);g+=k*(A[o+1]*kn+B[o+1]*kp);l+=k*(A[o+2]*kn+B[o+2]*kp);}v.set(r,g,l);}
  const m=roomAt(x,z);if(m){u.bMn.value.set(m[1],0,m[2]);u.bMx.value.set(m[3],m[5],m[4]);u.bC.value.set((m[1]+m[3])/2,1.6,(m[2]+m[4])/2);}}
export function lit(m,u,extra){m.onBeforeCompile=s=>{Object.assign(s.uniforms,u,{bp:U.bp,bl:U.bl});s.vertexShader=VT(s.vertexShader);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 wP;uniform vec3 ac[6],bMn,bMx,bC,bp,bl;').replace('#include <envmap_physical_pars_fragment>',BOXED)
  .replace('#include <lights_fragment_maps>',`{vec3 n=transformNormalByInverseViewMatrix(geometryNormal,viewMatrix),q=n*n;vec3 L=(n.x>0.?ac[0]:ac[1])*q.x+(n.y>0.?ac[2]:ac[3])*q.y+(n.z>0.?ac[4]:ac[5])*q.z;{vec3 N_=n,L_=vec3(0.);${BNC}irradiance+=L_;}irradiance+=L;
  #ifdef USE_ENVMAP
  float oc=clamp(dot(L,vec3(.4))*2.2+.15,0.,1.);radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*oc;
  #endif
  }`);extra?.(s);};m.customProgramCacheKey=()=>'lit'+(extra?extra.key||1:0);litMats.push(m);return m;}
const litMats=[];
export let MAP=null;export const roomAt=(x,z)=>{for(const r of MAP.rooms)if(x>r[1]&&x<r[3]&&z>r[2]&&z<r[4])return r;return null;};
export const b64=(s,T)=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return new T(a.buffer);};
export const tex=(u,o={})=>new Promise((ok,no)=>new THREE.TextureLoader().load('a/'+u,t=>{Object.assign(t,o);t.needsUpdate=true;ok(t);},undefined,no));
export const chunks=[];
async function layers(u,n,srgb){const i=await createImageBitmap(await(await fetch('a/'+u)).blob()),s=i.width,c=document.createElement('canvas');c.width=s;c.height=s;const x=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(s*s*4*n);for(let k=0;k<n;k++){x.drawImage(i,0,-k*s);d.set(x.getImageData(0,0,s,s).data,k*s*s*4);}i.close();const t=new THREE.DataArrayTexture(d,s,s,n);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=PHONE?4:8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null;};return t;}
export async function loadWorld(tick){const J=u=>fetch('a/'+u).then(r=>r.json()).then(v=>{tick();return v;}),W=p=>p.then(v=>{tick();return v;});
  const[map,w,a,b,c,n,at]=await Promise.all([J('map.json'),J('world.json'),W(tex('lm0.webp')),W(tex('lm1.webp')),W(layers('t_c.webp',8,1)),W(layers('t_n.webp',8)),W(tex('t_a.webp',{colorSpace:THREE.SRGBColorSpace,anisotropy:PHONE?4:8,flipY:false}))]);
  MAP=map;probes=map;for(const t of[a,b]){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;}LM[0]=map.k[0];LM[1]=map.k[1];U.lm0.value=a;U.lm1.value=b;U.tc.value=c;U.tn.value=n;U.ta.value=at;
  for(const o of w){const g=new THREE.BufferGeometry(),m=b64(o.m,Uint8Array),N=o.n,C=new Uint8Array(N*4),M=new Uint8Array(N*4),pp=b64(o.p,Uint16Array),nn=b64(o.nn,Int8Array),P4=new Uint16Array(N*4),N4=new Int8Array(N*4);for(let i=0;i<N;i++){for(let k=0;k<3;k++){C[i*4+k]=m[i*7+k];P4[i*4+k]=pp[i*3+k];N4[i*4+k]=nn[i*3+k];}for(let k=0;k<4;k++)M[i*4+k]=m[i*7+3+k];}
    const pi=new THREE.InterleavedBuffer(P4,4),ni=new THREE.InterleavedBuffer(N4,4);g.setAttribute('position',new THREE.InterleavedBufferAttribute(pi,3,0,false));g.setAttribute('normal',new THREE.InterleavedBufferAttribute(ni,3,0,true));g.setAttribute('aC',new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(C,4),3,0,true));g.setAttribute('aM',new THREE.BufferAttribute(M,4));g.setAttribute('aU',new THREE.BufferAttribute(b64(o.u,Uint16Array),2));g.setAttribute('aL',new THREE.BufferAttribute(b64(o.l,Uint16Array),2,true));g.setIndex(new THREE.BufferAttribute(b64(o.i,o.big?Uint32Array:Uint16Array),1));
    g.computeBoundingSphere();const q=new THREE.Mesh(g,worldMat(map.rooms[o.r]));q.position.set(...o.lo);q.scale.setScalar(o.sc);q.castShadow=q.receiveShadow=true;q.userData.room=o.r;q.matrixAutoUpdate=false;q.updateMatrix();scene.add(q);chunks.push(q);}
  levels(1,0);}
// reflections: one small surround picture per room, taken from the room itself, redone when the power state changes
let pm=null,envs=[];const sets={};export function useEnvs(k){if(envs===sets[k])return;envs=sets[k];for(const c of chunks)c.material.envMap=envs[c.userData.room].texture;lastEnv=-1;}
export function makeEnvs(hide=[],key=0){envs=sets[key]||[];pm??=new THREE.PMREMGenerator(R);const v=hide.map(o=>o.visible);hide.forEach(o=>o.visible=false);const ti=torch.intensity;torch.intensity=0;const t2=near.intensity;near.intensity=0;U.rfK.value=0;
  const got=MAP.rooms.map((r,i)=>{const p=new THREE.Vector3((r[1]+r[3])/2,1.6,(r[2]+r[4])/2);for(const c of chunks)c.material.envMap=null;return pm.fromScene(scene,0,.05,60,{size:PHONE?64:128,position:p});});
  envs.forEach(e=>e.dispose());envs=sets[key]=got;for(const c of chunks){c.material.envMap=envs[c.userData.room].texture;c.material.needsUpdate=!c.userData.e;c.userData.e=1;}hide.forEach((o,i)=>o.visible=v[i]);torch.intensity=ti;near.intensity=t2;lastEnv=-1;}
let lastEnv=-1;export function envFor(x,z){const r=roomAt(x,z);if(!r)return;const i=MAP.rooms.indexOf(r);if(i===lastEnv)return;lastEnv=i;for(const m of litMats){const had=!!m.envMap;m.envMap=envs[i].texture;if(!had)m.needsUpdate=true;}}
// ---------------------------------------------------------------- flashlight
export const TORCH=30;export const torch=new THREE.SpotLight(0xffeccb,0,30,.86,1,1.15);torch.castShadow=true;torch.shadow.mapSize.setScalar(PHONE?512:1024);torch.shadow.camera.near=.2;torch.shadow.camera.far=24;torch.shadow.bias=-.0015;torch.shadow.normalBias=.03;torch.shadow.radius=2.4;
{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,256,256);const g=x.createRadialGradient(128,128,0,128,128,126);for(const[a,v]of Array.from({length:21},(_,i)=>{const q=i/20;return[q,(.80*Math.exp(-q*q*20)+.15*Math.exp(-q*q*6)+.05*(1-q))*(1-q**6)];}))g.addColorStop(a,`rgb(${v*255|0},${v*250|0},${v*238|0})`);x.fillStyle=g;x.fillRect(0,0,256,256);x.globalAlpha=.05;x.strokeStyle='#000';for(let i=0;i<9;i++){x.lineWidth=2+i%3*2;x.beginPath();x.ellipse(128+(i%3-1)*5,128+(i%2)*6,18+i*12,17+i*12,i,0,7);x.stroke();}torch.map=new THREE.CanvasTexture(c);}
export const near=new THREE.PointLight(0xbfd0ff,.5,7,1.5);scene.add(torch,torch.target,near,cam);
let TK=1;export const TUNE={bnk:3.6};const ALB=[[.30,.20,.55],[.24,.18,.42],[.62,.50,.36],[.58,.46,.40],[.22,.50,.48],[.62,.42,.18],[.62,.52,.40],[.44,.45,.42],[.40,.43,.40],[.42,.42,.38],[.42,.42,.36]];
// how far the beam goes before it meets a wall, the floor, the ceiling or something solid, and in which room
function reach(o,d){if(!MAP)return[9,-1];let t=22;const H=o.x<26&&o.z<18?6:3.6;if(d.y<-.01)t=Math.min(t,-o.y/d.y);if(d.y>.01)t=Math.min(t,(H-o.y)/d.y);const ix=1/(d.x||1e-6),iz=1/(d.z||1e-6);
  for(const b of MAP.solids){const a=(b[0]-o.x)*ix,c=(b[2]-o.x)*ix,e=(b[1]-o.z)*iz,g=(b[3]-o.z)*iz,n=Math.max(Math.min(a,c),Math.min(e,g)),x=Math.min(Math.max(a,c),Math.max(e,g));if(n>.05&&n<x&&n<t&&(!b[4]||o.y+d.y*n<1))t=n;}
  const r=roomAt(o.x+d.x*(t-.2),o.z+d.z*(t-.2));return[t,r?MAP.rooms.indexOf(r):-1];}
const tq=new THREE.Quaternion(),tv=new THREE.Vector3();export function torchUp(dt,on,k=1){tq.slerp(cam.quaternion,1-Math.exp(-13*dt));tv.set(.2,-.18,-.1).applyQuaternion(cam.quaternion);torch.position.copy(cam.position).add(tv);tv.set(-.02,.03,-1).applyQuaternion(tq);torch.target.position.copy(torch.position).addScaledVector(tv,8);torch.target.updateMatrixWorld();const[hd,hr]=reach(torch.position,tv);TK=damp(TK,.42+.58*Math.min(1,hd/5),7,dt||1);torch.intensity=on?TORCH*k*TK:0;
  U.bp.value.copy(torch.position).addScaledVector(tv,Math.max(.1,hd-.25));const w=ALB[hr]||ALB[7],f=on?k*TK*TUNE.bnk/(1+hd*.05):0;U.bl.value.set(w[0]*f,w[1]*f*.94,w[2]*f*.82);const me=MAP&&roomAt(cam.position.x,cam.position.z);for(const c of chunks)c.material.userData.bk.value=c.userData.room===hr||me&&MAP.rooms[c.userData.room]===me?1:0;
  torch.castShadow=on;torch.visible=true;near.position.copy(cam.position);}
export const snapTorch=()=>tq.copy(cam.quaternion);
// ---------------------------------------------------------------- final picture
const V='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',rt=(s,d,o={})=>new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:s,depthBuffer:d,...o});
const main=rt(PHONE?2:4,true),b1=rt(0,false),b2=rt(0,false),b3=rt(0,false),b4=rt(0,false),hzT=rt(0,false),rfT=rt(PHONE?0:4,true,{generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1),quad=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),qs=new THREE.Scene();quad.frustumCulled=false;qs.add(quad);U.rf.value=rfT.texture;
const sm=(f,u)=>new THREE.ShaderMaterial({vertexShader:V,fragmentShader:f,uniforms:u,depthTest:false,depthWrite:false});
const blur=sm('varying vec2 u;uniform sampler2D t;uniform vec2 d;uniform float cut;vec3 S(vec2 p){vec3 c=min(texture2D(t,p).rgb,vec3(14.));return cut>0.?c*smoothstep(cut,cut*3.,max(c.r,max(c.g,c.b))):c;}void main(){vec3 c=vec3(0.);float w=0.;for(int i=-7;i<=7;i++){float g=exp(-float(i*i)/18.);c+=S(u+d*float(i))*g;w+=g;}gl_FragColor=vec4(c/w,1.);}',{t:{value:null},d:{value:new THREE.Vector2()},cut:{value:0}});
export const FX={fade:1,chroma:0,stat:0,flash:0,shake:0,red:0,cam:0,slit:0,breath:0,sat:1,expo:1};
const out=sm(`varying vec2 u;uniform sampler2D t,b,b2,hz;uniform vec3 hc;uniform vec2 hp;uniform float time,fade,chroma,stat,flash,red,cam,slit,sat,expo,asp;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u,c=u-.5;float r=dot(c,c);if(cam>0.){q=.5+c*(1.+r*.22);}
 float band=stat*step(.88,h(vec2(floor(u.y*34.),floor(time*14.))));q.x+=band*(h(vec2(floor(u.y*80.),floor(time*30.)))-.5)*.16*stat;
 float ca=(chroma+stat*.7+cam*.35)*.011*(.25+r*3.);vec3 k=vec3(texture2D(t,q+c*ca).r,texture2D(t,q).g,texture2D(t,q-c*ca).b)+texture2D(b,q).rgb*.17+texture2D(b2,q).rgb*.16;
 if(hc.r>0.)k+=hc*.25*(texture2D(hz,q+hp).r+texture2D(hz,q-hp).r+texture2D(hz,q+vec2(hp.x,-hp.y)).r+texture2D(hz,q+vec2(-hp.x,hp.y)).r);
 k=k*expo+vec3(.0014,.0015,.0045);{float mx=max(k.r,max(k.g,k.b));k=mix(aces(k),k/max(mx,1e-4)*aces(vec3(mx)).r,.4);}float l=dot(k,vec3(.3,.59,.11));k=mix(vec3(l),k,sat);k*=1.-smoothstep(.16,.7,r)*.62;k.r+=red*r*.9;k=pow(k,vec3(1./2.2));
 float n=h(u*vec2(711.,533.)+fract(time)*vec2(37.,91.));k+=(n-.5)*.038*(1.1-l);
 if(cam>0.){l=dot(k,vec3(.35,.5,.15));k=mix(k,vec3(.62,.9,1.)*pow(l,.8)*1.15,.72*cam);k*=1.-.13*step(.5,fract(gl_FragCoord.y*.25));k+=(n-.5)*.10;k*=1.-smoothstep(.2,.5,r)*.5;}
 if(slit>0.){float y=abs(c.y);float s=slit<1.5?smoothstep(.05,.0,abs(fract(u.y*7.)-.5)-.21):smoothstep(.0,.02,.30-y);float e=slit<1.5?s*smoothstep(.36,.30,y)*smoothstep(.40,.36,abs(c.x)):slit<2.5?smoothstep(.10,.14,abs(c.x+.02+.012*sin(u.y*9.)))<.5?1.:.015:smoothstep(-.30,-.26,-c.y-.0+.0)*1.;k*=mix(.02,1.,clamp(e,0.,1.));}
 k=mix(k,vec3(n*.85),clamp(stat*stat*.9,0.,.95));k+=flash;k*=1.-fade;gl_FragColor=vec4(k,1.);}`,{t:{value:null},b:{value:null},b2:{value:null},hz:{value:null},hc:{value:new THREE.Color(0,0,0)},hp:{value:new THREE.Vector2()},time:{value:0},fade:{value:1},chroma:{value:0},stat:{value:0},flash:{value:0},red:{value:0},cam:{value:0},slit:{value:0},sat:{value:1},expo:{value:1},asp:{value:1}});
const STEPS=PHONE?8:12,haze=sm(`varying vec2 u;uniform highp sampler2DShadow sh;uniform mat4 S,C;uniform vec2 fv;uniform float time;
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec4 a=vec4(0.,1.,57.,58.)+dot(i,vec3(1.,57.,113.));vec4 l=fract(sin(a)*437.5453),h=fract(sin(a+113.)*437.5453);vec4 m=mix(l,h,f.z);return mix(mix(m.x,m.y,f.x),mix(m.z,m.w,f.x),f.y);}
void main(){vec3 d=(C*vec4((u*2.-1.)*fv,-1.,0.)).xyz,o=C[3].xyz;vec4 A=S*vec4(o,1.),B=S*vec4(d,0.);vec2 g=mod(floor(gl_FragCoord.xy),2.);float j=(g.x*2.+abs(g.x-g.y)*1.+.5)*.25,sum=0.,L=length(d);
 for(int i=0;i<STEPS;i++){float z=.4*pow(42.,(float(i)+j)/float(STEPS));vec4 q=A+B*z;if(q.w<=0.)continue;vec3 s=q.xyz/q.w;float r=length(s.xy-.5)*2.;if(r>1.)continue;float c=.07*(1.-smoothstep(.35,.8,r))+.87*exp(-r*r*48.);vec3 w=o+d*z;vec3 v=w*vec3(1.1,2.1,1.1)+vec3(time*.17,-time*.08,time*.12);float n=n3(v)*.65+n3(v*2.3+7.)*.35;n=.3+2.2*n*n;sum+=c*n*texture(sh,vec3(s.xy,s.z-.0006))*z*L/(.5+z*z)*exp(-z*.06);}
 gl_FragColor=vec4(sum*3.738/float(STEPS));}`.replaceAll('STEPS',STEPS),{sh:{value:null},S:{value:new THREE.Matrix4()},C:{value:cam.matrixWorld},fv:{value:new THREE.Vector2()},time:{value:0}});
let lowRefl=false,W=1,H=1,qual=store.get('q',PHONE?.85:1),slow=0;
export function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,2),s=d*qual*Math.min(1,(PHONE?1500:1920)/(Math.max(W,H)*d));R.setPixelRatio(1);const w=Math.max(8,Math.round(W*s)),h=Math.max(8,Math.round(H*s));R.setSize(w,h,false);main.setSize(w,h);const q=(r,k)=>r.setSize(Math.max(2,w/k|0),Math.max(2,h/k|0));q(b1,4);q(b2,4);q(b3,16);q(b4,16);q(hzT,4);q(rfT,PHONE?3:2);cam.aspect=W/H;cam.fov=W>H?66:80;cam.updateProjectionMatrix();}
addEventListener('resize',size);size();
const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,oc);};const rc=new THREE.PerspectiveCamera(),rv=new THREE.Vector3(),rq=new THREE.Vector3(),FLIP=new THREE.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,1,0,0,0,0,1);
export const noMirror=[];
function mirror(c){U.rfK.value=0;if(!opt.refl||lowRefl)return false;c.updateMatrixWorld();c.getWorldDirection(rv);if(Math.asin(clamp(rv.y,-1,1))>c.fov*Math.PI/360)return false;const p=c.position;rq.copy(p).add(rv);rc.position.set(p.x,-p.y,p.z);rc.up.set(0,1,0).applyQuaternion(c.quaternion);rc.up.y*=-1;rc.up.negate();rc.lookAt(rq.x,-rq.y,rq.z);rc.near=c.near;rc.far=50;rc.fov=c.fov;rc.aspect=c.aspect;rc.updateProjectionMatrix();rc.updateMatrixWorld();
  // keep only what is above the floor
  const pl=new THREE.Vector4(0,1,0,-.02),m=rc.matrixWorldInverse,n=new THREE.Vector3(0,1,0).transformDirection(m),q0=new THREE.Vector3(0,.02,0).applyMatrix4(m);const cp=new THREE.Vector4(n.x,n.y,n.z,-n.dot(q0)),e=rc.projectionMatrix.elements,Q=new THREE.Vector4((Math.sign(cp.x)+e[8])/e[0],(Math.sign(cp.y)+e[9])/e[5],-1,(1+e[10])/e[14]);U.rfM.value.copy(FLIP).multiply(rc.projectionMatrix).multiply(rc.matrixWorldInverse);cp.multiplyScalar(2/cp.dot(Q));e[2]=cp.x;e[6]=cp.y;e[10]=cp.z+1;e[14]=cp.w;
  const v=noMirror.map(o=>o.visible);noMirror.forEach(o=>o.visible=false);U.rf.value=null;R.setRenderTarget(rfT);R.render(scene,rc);U.rf.value=rfT.texture;noMirror.forEach((o,i)=>o.visible=v[i]);U.rfK.value=1;return true;}
export function draw(t){const c=cam;U.time.value=t%600;const m=mirror(c);R.shadowMap.autoUpdate=!m;R.setRenderTarget(main);R.render(scene,c);R.shadowMap.autoUpdate=true;
  const hs=torch.intensity>0&&torch.shadow.map?torch.intensity/TORCH:0;if(hs>.01){const h=haze.uniforms,T=Math.tan(c.fov*Math.PI/360);h.sh.value=torch.shadow.map.depthTexture;h.S.value.copy(torch.shadow.matrix);h.fv.value.set(T*c.aspect,T);h.time.value=t%600;pass(haze,hzT);}
  const B=blur.uniforms;const go=(s,d,x,y,cut)=>{B.t.value=s.texture;B.d.value.set(x,y);B.cut.value=cut;pass(blur,d);};go(main,b1,1.1/b1.width,0,.9);go(b1,b2,0,1.1/b1.height,0);go(b2,b3,1.2/b3.width,0,0);go(b3,b4,0,1.2/b3.height,0);
  const o=out.uniforms;o.t.value=main.texture;o.b.value=b2.texture;o.b2.value=b4.texture;o.hz.value=hzT.texture;o.hp.value.set(.5/hzT.width,.5/hzT.height);o.hc.value.setRGB(1,.87,.66).multiplyScalar(hs*.05);o.time.value=t%97;for(const k of['fade','chroma','stat','red','cam','slit','sat'])o[k].value=FX[k];o.stat.value*=opt.flash?1:.45;o.flash.value=opt.flash?FX.flash:FX.flash*.2;o.expo.value=FX.expo*opt.bright*1.25;o.asp.value=W/H;pass(out,null);}
export function pace(dt){if(document.hidden||dt>.2)return;slow=lerp(slow||dt,dt,.02);if(slow>.034&&qual<=.5&&!lowRefl){lowRefl=true;slow=.02;}if(slow>.03&&qual>.5){qual-=.1;slow=.02;size();store.set('q',qual);}}

cv.addEventListener('webglcontextlost',e=>{e.preventDefault();const d=document.createElement('section');d.className='scr lost';d.innerHTML='<div><h2>The picture went dark</h2><p>Your phone ran short of memory. Your shift is saved.</p><div class="row"><button class="go">Reload</button></div></div>';d.querySelector('button').onclick=()=>location.reload();document.body.append(d);});
