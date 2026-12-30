// Drawing: one material for almost everything, soft overhead light, people with bones.
import*as THREE from'../lib/three.module.js';import{$,PHONE,opt,clamp,damp,hyp}from'./util.js';
export{THREE};export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const cv=$('c');export const R=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFShadowMap;R.shadowMap.autoUpdate=false;
export const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(66,1,.04,60);scene.background=new THREE.Color(0x9fc3dd);scene.add(cam);
export const U={room:{value:new THREE.Vector4(7,8,3.4,3)},night:{value:0},det:{value:null},atl:{value:null},time:{value:0}};
const TL=new THREE.TextureLoader();export const tex=(f,srgb=true,rep=true)=>new Promise((ok,no)=>TL.load(f,t=>{if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=PHONE?4:8;t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace;ok(t);},0,no));
// light that gathers less in corners: worked out from the distance to walls, floor and ceiling
const AO=`float cornerAO(vec3 p,vec3 n){if(p.z>8.02||p.x<-.02)return 1.;bool st=p.z<-.05;float W=st?room.z:room.x,z0=st?-3.5:0.,z1=st?-.1:8.,H=st?2.7:room.w;vec3 lo=max(vec3(p.x,p.y,p.z-z0),0.),hi=max(vec3(W-p.x,H-p.y,z1-p.z),0.);
 vec3 kl=1.-.42*exp(-lo/.32)*(1.-max(n,0.)),kh=1.-.36*exp(-hi/.34)*(1.-max(-n,0.));return kl.x*kl.y*kl.z*kh.x*kh.y*kh.z;}`;
const patch=(m,o={})=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{room:U.room,det:U.det,atl:U.atl,night:U.night});if(o.u)Object.assign(s.uniforms,o.u);
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>\n${o.people?'attribute vec4 pa;attribute vec4 pc;varying vec4 vPA;varying vec3 vPC;':'attribute vec3 col;attribute vec4 aux;varying vec3 vCol;varying vec4 vAux;varying vec2 vU;varying vec3 vNo;'}${o.vh||''}varying vec3 vO;varying vec3 vWp;varying vec3 vWn;`)
   .replace('#include <project_vertex>',`#include <project_vertex>\nvec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nwq=modelMatrix*wq;vWp=wq.xyz;vWn=inverseTransformDirection(transformedNormal,viewMatrix);vO=position;${o.people?'vPA=pa;vPC=pc.rgb*pc.rgb;':'vCol=col;vAux=aux;vU=uv;vNo=normal;'}${o.vm||''}`);
  let f=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform vec4 room;uniform sampler2D det,atl;uniform float night;varying vec3 vO,vWp,vWn;${o.people?'varying vec4 vPA;varying vec3 vPC;':'varying vec3 vCol,vNo;varying vec4 vAux;varying vec2 vU;'}${o.fh||''}\n${AO}`);
  if(o.people)f=f.replace('#include <color_fragment>',`#include <color_fragment>\nvec3 k=vPC;float pt=floor(vPA.z*4.+.5);if(pt==1.){float b=smoothstep(.46,.50,abs(fract(vO.y*11.)-.5)*2.);k=mix(vec3(.88,.82,.70),k,b);}else if(pt==2.){float a=step(.62,fract(vO.x*9.+.25)),b=step(.62,fract(vO.y*9.));k*=mix(1.,.34,a*.55)*mix(1.,.34,b*.55);}diffuseColor.rgb=k;`).replace('#include <roughnessmap_fragment>','float roughnessFactor=vPA.x;').replace('#include <aomap_fragment>',`float ca=cornerAO(vWp,vWn)*vPA.y;reflectedLight.indirectDiffuse*=ca;reflectedLight.indirectSpecular*=ca*ca;reflectedLight.directDiffuse*=mix(1.,ca,.45);float rimL=pow(1.-saturate(dot(normal,geometryViewDir)),3.);reflectedLight.indirectDiffuse+=k*rimL*.16*ca;`);
  else f=f.replace('#include <color_fragment>',`#include <color_fragment>\nfloat bump=0.;if(vAux.w<0.){diffuseColor.rgb*=texture2D(atl,vU).rgb;}else{vec3 k=vCol;float t=floor(vAux.z+.5);if(t>0.){vec3 an=abs(vNo);vec2 q;float ro=vAux.w*7.3;
     if(t<3.5){vec3 pp=t<1.5?vO.yxz:t<2.5?vO.xyz:vO.xzy;vec3 nn=t<1.5?an.yxz:t<2.5?an.xyz:an.xzy;q=nn.x>nn.z?pp.zy:pp.xy;q=q/vec2(.62,.95)+vec2(ro,ro*1.7);float g=texture2D(det,q).r-.5;k*=1.+g*1.5;bump=g;}
     else if(t<4.5){q=an.y>.5?vO.xz:an.x>an.z?vO.zy:vO.xy;k*=1.+(texture2D(det,q*1.1+ro).g-.5)*.55+(texture2D(det,q*4.).b-.5)*.16;}
     else if(t<5.5){q=an.y>.5?vO.xz:an.x>an.z?vO.zy:vO.xy;k*=1.+(texture2D(det,q*3.).b-.5)*.8;}
     else{q=an.y>.5?vO.xz:an.x>an.z?vO.zy:vO.xy;k*=1.+(texture2D(det,q*.42).g-.5)*.20;}}
     #ifdef USE_INSTANCING_COLOR\n k*=1.;\n#endif\n diffuseColor.rgb*=k;}`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=clamp(vAux.x-bump*.35,.05,1.);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vAux.y;').replace('#include <aomap_fragment>',`float ca=cornerAO(vWp,vWn);reflectedLight.indirectDiffuse*=ca;reflectedLight.indirectSpecular*=ca;reflectedLight.directDiffuse*=mix(1.,ca,.5);${o.fm||''}`);
  s.fragmentShader=f;};m.customProgramCacheKey=()=>o.key||(o.people?'pp':'st');return m;};
export const MAT=patch(new THREE.MeshStandardMaterial({envMapIntensity:.62}));
export const GHOST=patch(new THREE.MeshStandardMaterial({envMapIntensity:.6,transparent:true,opacity:.55,depthWrite:false}),{key:'gh'});
export const PMAT=patch(new THREE.MeshStandardMaterial({envMapIntensity:.6}),{people:1});
export const GLOW=new THREE.MeshBasicMaterial({color:0xfff1d6,toneMapped:false});
export const GLASS=new THREE.MeshStandardMaterial({color:0xdfeeee,roughness:.04,metalness:0,transparent:true,opacity:.13,envMapIntensity:1.6,depthWrite:false});
export let FLOOR,WALLN;
export const hemi=new THREE.HemisphereLight(0xfff6e6,0xd2b993,1.75),key=new THREE.DirectionalLight(0xffe6c0,2.0),fill=new THREE.DirectionalLight(0xcfe2ff,.55);
export async function loadGfx(){
  const[oak,oakn,det,atl,pn]=await Promise.all([tex('m/oak.webp'),tex('m/oak_n.webp',false),tex('m/detail.webp',false),tex('m/atlas.webp',true,false),tex('m/plaster_n.webp',false)]);U.det.value=det;U.atl.value=atl;
  FLOOR=new THREE.MeshStandardMaterial({map:oak,color:0xd6d0cc,normalMap:oakn,normalScale:new THREE.Vector2(.55,.55),roughness:.46,envMapIntensity:.75});FLOOR.onBeforeCompile=s=>{s.uniforms.room=U.room;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>\nuniform vec4 room;varying vec3 vWp;\n${AO}`).replace('#include <aomap_fragment>','float ca=cornerAO(vWp,vec3(0.,1.,0.));reflectedLight.indirectDiffuse*=ca;reflectedLight.indirectSpecular*=ca;reflectedLight.directDiffuse*=mix(1.,ca,.5);');};
  // what shiny things mirror: a plain warm room with lamps above and a bright window
  const pm=new THREE.PMREMGenerator(R),s=new THREE.Scene(),b=(w,h,d,x,y,z,c,k=1)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(k),side:THREE.DoubleSide}));m.position.set(x,y,z);s.add(m);};
  b(8,3,8,0,1.5,0,'#c9b899',.62);b(7.9,.05,7.9,0,.02,0,'#7a5736',.55);b(7.9,1,7.9,0,.5,0,'#1f4a4b',.5);for(const x of[-2.4,0,2.4])for(const z of[-1.7,1.7])b(1.5,.04,.22,x,2.9,z,'#ffe9c4',13);b(3.2,1.7,.05,.8,1.7,3.9,'#d5e8ff',3.4);scene.environment=pm.fromScene(s,.03,.1,20).texture;
  key.castShadow=true;const S=PHONE?1024:2048;key.shadow.mapSize.set(S,S);key.shadow.bias=-.0006;key.shadow.normalBias=.022;key.shadow.radius=PHONE?3:5;Object.assign(key.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:12});scene.add(hemi,key,key.target,fill,fill.target);fill.position.set(1.5,2.2,4);
}
export function aim(x,z){ // the shadow picture follows you, in whole-pixel steps so edges don't crawl
  const s=12/key.shadow.mapSize.x*8;x=Math.round(x/s)*s;z=Math.round(z/s)*s;key.target.position.set(x,0,z);key.position.set(x+1.1,7,z+.7);}
export let W=1,H=1;export const Q={v:1,slow:0};
export function size(){W=innerWidth;H=innerHeight;const d=Math.min(devicePixelRatio||1,PHONE?2:1.6),s=d*Q.v*Math.min(1,(PHONE?1280:2100)/(Math.max(W,H)*d));R.setPixelRatio(s);R.setSize(W,H,false);cam.aspect=W/H;cam.fov=W>H*1.25?58:W<H*.8?76:68;cam.updateProjectionMatrix();}
let odd=0;export function draw(){if(!PHONE||(odd^=1))R.shadowMap.needsUpdate=true;R.render(scene,cam);}
export function pace(dt){if(document.hidden||window.__manual)return;Q.slow+=(dt-Q.slow)*.02;if(Q.slow>.034&&Q.v>.55){Q.v-=.12;Q.slow=.02;size();}}
// ---- people
const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<a.length;i++)a[i]=b.charCodeAt(i);return a.buffer;};
export function figure(j){const g=new THREE.BufferGeometry(),p=new Int16Array(b64(j.p)),n=p.length/3,f=new Float32Array(n*3);for(let i=0;i<f.length;i++)f[i]=p[i]/16000;g.setAttribute('position',new THREE.BufferAttribute(f,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b64(j.q)),4,true));const N=new Int8Array(b64(j.q)),nn=new Float32Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)nn[i*3+k]=N[i*4+k]/127;g.setAttribute('normal',new THREE.BufferAttribute(nn,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b64(j.i)),1));return[g,n];}
function skin(j){const[g,n]=figure(j),s=new Uint8Array(b64(j.s)),si=new Uint8Array(n*4),sw=new Float32Array(n*4);for(let i=0;i<n;i++){si[i*4]=s[i*4];si[i*4+1]=s[i*4+1];const w=s[i*4+2]/255;sw[i*4]=1-w;sw[i*4+1]=w;}g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('pc',new THREE.BufferAttribute(new Uint8Array(b64(j.c)),4,true));g.setAttribute('pa',new THREE.BufferAttribute(new Uint8Array(b64(j.a)),4,true));return g;}
export const FOLK={};export async function loadFolk(id){const j=await(await fetch(`m/p_${id}.json`)).json();const F={b:j.b,kid:j.kid,body:skin(j.body),face:{}};for(const f in j.face)F.face[f]=skin(j.face[f]);FOLK[id]=F;}
const PAR=[-1,0,1,1,1,3,4,0,0,7,8];
export function person(id){ // side 0 is x<0
  const F=FOLK[id],b=F.b,sh=.205*b,hx=.092*(.55+.45*b),J=[[0,.86,0],[0,.95,-.03],[0,1.29,-.02],[-sh,1.150,-.03],[sh,1.150,-.03],[-sh-.075,.945,-.045],[sh+.075,.945,-.045],[-hx,.80,-.03],[hx,.80,-.03],[-hx*1.06,.44,-.02],[hx*1.06,.44,-.02]],B=J.map(()=>new THREE.Bone());B.forEach((o,i)=>{const p=PAR[i];if(p<0)o.position.set(...J[i]);else{o.position.set(J[i][0]-J[p][0],J[i][1]-J[p][1],J[i][2]-J[p][2]);B[p].add(o);}});
  const g=new THREE.Group();g.add(B[0]);g.updateMatrixWorld(true);const sk=new THREE.Skeleton(B),mk=(q,sd)=>{const m=new THREE.SkinnedMesh(q,PMAT);m.bind(sk,new THREE.Matrix4());m.castShadow=sd;m.receiveShadow=true;m.frustumCulled=false;g.add(m);return m;};
  const o={g,B,J,id,body:mk(F.body,true),face:{},f:'calm',ph:Math.random()*6,bl:Math.random()*4,am:0};for(const k in F.face){o.face[k]=mk(F.face[k],false);o.face[k].visible=k==='calm';}if(F.kid)g.scale.setScalar(.88);return o;}
export function setFace(o,f){if(o.f===f)return;o.face[o.f].visible=false;o.face[o.f=f].visible=true;}
const E=(b,x,y,z)=>b.rotation.set(x,y,z);
export function animate(o,p,dt,t){ // p: v speed, reach 0..1, sit, carry 0..1, talk, look (radians)
  o.ph+=p.v*dt*4.15/(o.g.scale.x);o.am=damp(o.am,clamp(p.v/.9),9,dt);o.re=damp(o.re||0,p.reach||0,7,dt);o.ca=damp(o.ca||0,p.carry||0,9,dt);o.si=p.sit?1:0;o.lk=damp(o.lk||0,clamp(p.look||0,-.9,.9),6,dt);const B=o.B,a=o.am,s=Math.sin(o.ph),c=Math.cos(o.ph),br=Math.sin(t*1.7+o.bl);
  const th=.50*a;for(const k of[0,1]){const q=k?-1:1,l=s*q,lift=Math.max(0,c*q);E(B[7+k],o.si?-1.45:-l*th,0,0);E(B[9+k],o.si?1.45:(lift*.85+.05)*a,0,0);const r=k===1?o.re:0,ca=o.ca;E(B[3+k],l*.48*a*(1-ca)-1.25*r-.35*ca-(o.si?.75:0),0,(k?1:-1)*(-.02+.0*r-(.12*ca)));E(B[5+k],(-.18*a-.10-.0*r)*(1-ca)-.55*r-1.15*ca-(o.si?.75:0),(k?-1:1)*.45*ca,0);}
  B[0].position.y=o.J[0][1]+(o.si?-.30:Math.abs(c)*.028*a-.012*a);E(B[0],0,s*.07*a,0);E(B[1],.03*a+br*.008+.10*o.re,-s*.13*a+o.lk*.2,0);E(B[2],-.02*a+(p.nod||0)+(p.talk?Math.sin(t*9+o.bl)*.045:0),s*.05*a+o.lk*.8,(p.talk?Math.sin(t*5.1)*.04:0)+br*.01);
  o.bl2=(o.bl2??2)-dt;const want=p.face||'calm';if(o.bl2<0){setFace(o,'blink');if(o.bl2<-.12)o.bl2=1.8+Math.random()*3.5;}else setFace(o,want);}
