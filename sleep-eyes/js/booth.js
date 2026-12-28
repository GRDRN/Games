// The booth: baked light on everything that stays still, the lamp drawn live over it.
import * as T from '../lib/three.module.js';
import {geos,tx,HAIR,MARK} from './doll.js';
const bin=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a.buffer};
function geo(q){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(bin(q.p)),3));g.setAttribute('normal',new T.BufferAttribute(new Int16Array(bin(q.nm)),3,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(bin(q.u)),2));if(q.l)g.setAttribute('uv1',new T.BufferAttribute(new Uint16Array(bin(q.l)),2,true));const i=bin(q.i);g.setIndex(new T.BufferAttribute(q.n>65535?new Uint32Array(i):new Uint16Array(i),1));return g}
export const lampU={value:1};
export async function booth(scene,tex,phone){
 const J=await(await fetch('a/room.json')).json(),X={};
 await Promise.all([...['tile','wall','floor','wood','iron','paper'].flatMap(n=>[[n,'b_'+n,true],n=='paper'?null:[n+'_n','b_'+n+'_n',false]]).filter(Boolean),['lr','lm_room',true],['ll','lm_lamp',true]].map(async([k,f,s])=>X[k]=await tex(f,s)));
 for(const k of['lr','ll']){X[k].flipY=true;X[k].channel=1;X[k].wrapS=X[k].wrapT=T.ClampToEdgeWrapping;X[k].needsUpdate=true}
 const D={wall:{map:X.wall,normalMap:X.wall_n,roughness:.88},tile:{map:X.tile,normalMap:X.tile_n,roughness:.30,ns:.8},floor:{map:X.floor,normalMap:X.floor_n,roughness:.75,c:[.75,.62,.5]},wood:{map:X.wood,normalMap:X.wood_n,roughness:.52,c:[.70,.50,.36],ns:.6},dark:{map:X.wood,normalMap:X.wood_n,roughness:.48,c:[.30,.20,.15],ns:.6},iron:{map:X.iron,normalMap:X.iron_n,roughness:.55,metalness:.55,ns:.7,c:[1.1,1.1,1.1]},brass:{roughness:.36,metalness:.95,c:[.62,.42,.18],normalMap:X.iron_n,ns:.25},enamel:{roughness:.22,c:[.035,.075,.058],normalMap:X.iron_n,ns:.12},rubber:{roughness:.8,c:[.022,.022,.022]},belt:{map:X.iron,roughness:.7,c:[.62,.50,.40],normalMap:tx().weave_n,ns:1.2},white:{roughness:.24,c:[.70,.67,.58]},black:{roughness:.20,c:[.012,.012,.013]},paper:{map:X.paper,roughness:.95,c:[.95,.9,.8]},baize:{normalMap:tx().weave_n,roughness:1,c:[.020,.050,.032]},red:{roughness:.34,c:[.30,.03,.025]},glass:{roughness:.4,c:[.05,.06,.07]},glow:{c:[0,0,0],roughness:1}};
 const mat=(n,stat)=>{const{c,ns,...o}=D[n],m=new T.MeshStandardMaterial(o);if(c)m.color.setRGB(...c);if(ns)m.normalScale.set(ns,ns);
  if(stat){m.lightMap=X.lr;m.lightMapIntensity=J.k[0]*Math.PI*4.5;m.onBeforeCompile=s=>{s.uniforms.uL=lampU;s.uniforms.tL={value:X.ll};s.fragmentShader='uniform float uL;uniform sampler2D tL;\n'+s.fragmentShader.replace('#include <lights_fragment_maps>',`#include <lights_fragment_maps>
   #ifdef USE_ENVMAP
   iblIrradiance=vec3(0.);
   #endif
   irradiance+=texture2D(tL,vLightMapUv).rgb*uL*${(J.k[1]*Math.PI*10).toFixed(5)};`)}}
  return m};
 const B={at:J.at,d:{},m:{},g:new T.Group()};scene.add(B.g);
 for(const n in J.static){const m=mat(n,true);for(const q of J.static[n]){const o=new T.Mesh(geo(q),m);o.receiveShadow=true;o.castShadow=['iron','dark','brass','black','white','enamel'].includes(n)&&!phone;o.name=n;B.g.add(o)}}
 const dm={};
 for(const n in J.dyn){const g=new T.Group();g.position.fromArray(J.dyn[n].piv);for(const[k,q]of J.dyn[n].parts){const own=['glow','glass','enamel','white','paper'].includes(k)||n=='belt';const m=own?mat(k):(dm[k]=dm[k]||mat(k)),o=new T.Mesh(geo(q),m);o.receiveShadow=true;o.castShadow=n!='bulb'&&n!='pane';g.add(o);g.userData[k]=o}B.g.add(g);B.d[n]=g}
 const FB=new T.Box3().setFromBufferAttribute(B.d.fback.userData.glow.geometry.attributes.position);const glow=(n,k,c)=>{const m=B.d[n].userData[k].material;m.emissive.setRGB(...c);m.emissiveIntensity=1;return m};
 B.bulb=glow('bulb','glow',[1,.72,.40]);B.fglow=glow('fglow','glow',[1,.25,.035]);B.ft={value:0};B.fglow.onBeforeCompile=s=>{s.uniforms.ft=B.ft;s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');s.fragmentShader='varying vec3 vP;uniform float ft;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','float fl=sin(vP.x*31.+ft*1.7)*sin(vP.y*23.-ft*2.9)+.6*sin(vP.x*57.-ft*2.3+vP.y*40.-ft*4.);totalEmissiveRadiance*=.42+.40*fl*fl+.25*max(0.,fl);')};B.fback=glow('fback','glow',[1,.34,.06]);
 // the fire itself: three sheets of rising noise, from coals to dark
 B.fback.onBeforeCompile=s=>{s.uniforms.ft=B.ft;s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;');s.fragmentShader=`varying vec3 vP;uniform float ft;float fh(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float fn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(fh(i),fh(i+vec2(1,0)),f.x),mix(fh(i+vec2(0,1)),fh(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return fn(p)*.55+fn(p*2.1+7.)*.3+fn(p*4.3+3.)*.15;}
`+s.fragmentShader.replace('#include <emissivemap_fragment>',`vec2 q=vP.xy;float y=clamp((q.y-(${FB.min.y.toFixed(4)}))/${(FB.max.y-FB.min.y).toFixed(4)},0.,1.);float w=fb(vec2(q.x*7.,q.y*5.-ft*1.6));float f1=fb(vec2(q.x*11.+w*2.2,q.y*7.-ft*2.4)),f2=fb(vec2(q.x*19.-w*2.,q.y*11.-ft*3.6)+9.);float h=smoothstep(.02,.62,f1*.75+f2*.45+.30-y*.86);float core=smoothstep(.45,1.,h+.25*(1.-y)-.1);totalEmissiveRadiance*=mix(.035,1.,h)*mix(vec3(1.,.55,.30),vec3(1.2,1.25,1.1),core)*(.5+.75*core);`)};
 const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');f(x,w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
 // signs: planes laid on the enamel
 const plane=(w,h,t,p,ry,o={})=>{const m=new T.MeshStandardMaterial({map:t,transparent:true,roughness:.35,...o}),q=new T.Mesh(new T.PlaneGeometry(w,h),m);q.position.set(...p);q.rotation.y=ry;q.receiveShadow=true;scene.add(q);return q};
 const sg=(L,w=512,h=150)=>cv(w,h,x=>{x.strokeStyle='#cdbf9a';x.lineWidth=5;x.strokeRect(12,12,w-24,h-24);x.fillStyle='#d9cca8';x.textAlign='center';x.textBaseline='middle';L.forEach(([s,z,y])=>{x.font=`600 ${z}px Georgia,serif`;x.fillText(s,w/2,y)})});
 plane(.60,.34,sg([['TENTERDEN & DAUGHTER',35,78],['DOLLMAKERS',46,138],['Booth 9',34,212]],512,290),[-1.12,1.28,-.934],0);
 plane(.50,.135,sg([['ARRIVALS',64,78]]),[-1.733,.90,0],Math.PI/2);plane(.50,.135,sg([['PACKING',64,78]]),[1.733,.90,0],-Math.PI/2);
 // clock and gauge
 const A=B.at,face=cv(512,512,x=>{x.fillStyle='#d8cfb4';x.fillRect(0,0,512,512);x.translate(256,256);x.fillStyle='#17120d';for(let i=0;i<60;i++){x.save();x.rotate(i*Math.PI/30);x.fillRect(-(i%5?1.5:4),-238,i%5?3:8,i%5?14:26);x.restore()}x.font='600 50px Georgia,serif';x.textAlign='center';x.textBaseline='middle';['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((s,i)=>x.fillText(s,Math.sin(i*Math.PI/6)*176,-Math.cos(i*Math.PI/6)*176));x.font='italic 22px Georgia,serif';x.fillText('T & D',0,-86)});
 const disc=(r,t,p,ry)=>{const q=new T.Mesh(new T.CircleGeometry(r,48),new T.MeshStandardMaterial({map:t,roughness:.5}));q.position.set(...p);q.rotation.y=ry;q.receiveShadow=true;scene.add(q);return q};
 disc(.167,face,[A.clock[0],A.clock[1],A.clock[2]+.001],0);
 const hand=(w,l,p,par)=>{const q=new T.Mesh(new T.BoxGeometry(w,l,.003).translate(0,l*.42,0),new T.MeshStandardMaterial({color:0x0c0a08,roughness:.4}));q.position.set(...p);(par||scene).add(q);return q};
 B.hh=hand(.011,.095,[A.clock[0],A.clock[1],A.clock[2]+.006]);B.mh=hand(.007,.145,[A.clock[0],A.clock[1],A.clock[2]+.010]);
 const gf=cv(256,256,x=>{x.fillStyle='#d8cfb4';x.fillRect(0,0,256,256);x.translate(128,128);const a0=-2.3,a1=2.3;x.lineWidth=16;x.strokeStyle='#8e1c14';x.beginPath();x.arc(0,0,92,a0-Math.PI/2,a0+(a1-a0)*.25-Math.PI/2);x.stroke();x.fillStyle='#17120d';for(let i=0;i<=20;i++){x.save();x.rotate(a0+(a1-a0)*i/20);x.fillRect(-1.5,-112,i%5?2:4,i%5?10:18);x.restore()}x.font='600 19px Georgia,serif';x.textAlign='center';x.fillText('PRESSURE',0,58);x.fillText('lb',0,80)});
 disc(.116,gf,[A.gauge[0]-.002,A.gauge[1],A.gauge[2]],-Math.PI/2);const gp=new T.Group();gp.position.set(A.gauge[0]-.008,A.gauge[1],A.gauge[2]);gp.rotation.y=-Math.PI/2;scene.add(gp);B.needle=hand(.007,.10,[0,0,0],gp);
 // the equipment list on the wall
 B.setList=E=>{plane(.255,.335,cv(384,506,x=>{x.fillStyle='#d5c8a4';x.fillRect(0,0,384,506);x.fillStyle='#20170f';x.font='600 30px Georgia,serif';x.fillText(E[0],26,58);x.fillRect(26,72,330,2);x.font='26px Georgia,serif';E[1].split('\n').forEach((s,i)=>x.fillText(s,26,124+i*50))}),[A.list[0]-.002,A.list[1],A.list[2]],Math.PI/2,{roughness:.9})};
 // the window: frosted, someone behind it
 B.wu={l:{value:.35},s:{value:0},x:{value:0},t:{value:0}};const pw=new T.Mesh(new T.PlaneGeometry(1.05,.51),new T.ShaderMaterial({uniforms:B.wu,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float l,s,x,t;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
  void main(){vec2 p=(v-.5)*vec2(2.06,1.);float d=n(v*vec2(90,45))*.6+n(v*vec2(200,100))*.4;vec2 q=p+(d-.5)*.07;float g=exp(-dot(q-vec2(.3,.35),q-vec2(.3,.35))*1.6);vec3 c=mix(vec3(.10,.15,.22),vec3(.50,.62,.72),g)*(l*(.6+.4*n(vec2(t*3.,1.))*.3+.4));
  vec2 b=q-vec2(x,-.02);float hd=length((b-vec2(0.,.10))*vec2(1.25,1.));float sh=max(abs(b.x)-.26-.10*smoothstep(-.10,-.4,b.y),b.y+.13+.5*b.x*b.x*4.);float sil=max(1.-smoothstep(.10,.19,hd),1.-smoothstep(-.05,.07,sh));c*=1.-sil*s*.93;
  float gr=smoothstep(.35,.9,n(v*vec2(7,5))*.7+.4*(1.-v.y));c*=1.-gr*.35;c*=.75+.25*d;gl_FragColor=vec4(c*.8,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`}));pw.position.set(0,1.27,-.977);scene.add(pw);
 // ---- samples on the shelf: light copies, one draw per part
 const g=geos(),N=13,L={},c=new T.Color(),W=[[.42,.09,.09],[.62,.58,.48],[.10,.17,.30],[.10,.20,.13]],H=['brown','blonde','black','red'];
 const mk=(n,o)=>{const m=new T.InstancedMesh(g['lod_'+n]||n,new T.MeshStandardMaterial({vertexColors:true,...o}),N);m.frustumCulled=false;scene.add(m);return m};
 L.head=mk('head',{map:tx().head,roughness:.42});L.hair=mk('hair',{map:tx().hair,roughness:.5,side:T.DoubleSide});L.limb=mk('limb',{roughness:.45,color:new T.Color().setRGB(.86,.60,.49)});L.dress=mk('dress',{normalMap:tx().weave_n,roughness:.95,side:T.DoubleSide});L.white=mk('white',{roughness:.9,side:T.DoubleSide,color:new T.Color().setRGB(.66,.61,.50)});L.dark=mk('dark',{roughness:.4,color:new T.Color().setRGB(.045,.032,.028)});
 const eg=new T.SphereGeometry(MARK.er,16,12);L.eyes=new T.InstancedMesh(eg,new T.MeshStandardMaterial({map:tx().eye_gray,roughness:.12}),N*2);L.eyes.frustumCulled=false;eg.rotateY(-Math.PI/2);scene.add(L.eyes);
 B.sh=[];for(let i=0;i<N;i++){const row=i<6?0:1,col=i%6;const p=i<12?[(-1.2+col*.48),A.shelfY[row]+.002,A.shelfZ]:[.72,A.shelfY[1]+.002,A.shelfZ+.02];B.sh.push({p,ry:Math.PI+Math.sin(i*7.3)*.10,vis:i<12,look:0,head:0});const k=(i*5+2)%4;L.dress.setColorAt(i,c.setRGB(...(i==12?[.13,.08,.05]:W[k])));const h=HAIR[i==12?'brown':H[(i*3+1)%4]];L.hair.setColorAt(i,c.setRGB(h[0]*2,h[1]*2,h[2]*2))}
 const M4=new T.Matrix4(),R=new T.Matrix4(),E=new T.Euler(),S0=new T.Matrix4(),M2=new T.Matrix4(),nk=new T.Vector3().fromArray(MARK.neck);
 B.shelf=(cam)=>{B.sh.forEach((q,i)=>{const s=q.vis?(i==12?1.02:1):0;M4.makeRotationY(q.ry).setPosition(...q.p);M4.scale(new T.Vector3(s,s,s));for(const k of['limb','dress','white','dark'])L[k].setMatrixAt(i,M4);
   // the head may turn on the neck
   R.makeTranslation(nk.x,nk.y,nk.z).multiply(M2.makeRotationY(q.head)).multiply(S0.makeTranslation(-nk.x,-nk.y,-nk.z));const HM=M4.clone().multiply(R);L.head.setMatrixAt(i,HM);L.hair.setMatrixAt(i,HM);
   for(const e of[0,1]){const w=new T.Vector3(MARK.eye[0]*(e?-1:1),MARK.eye[1],MARK.eye[2]);let y=0,p=0;if(q.look&&cam){const l=cam.clone().applyMatrix4(HM.clone().invert());y=Math.max(-.5,Math.min(.5,Math.atan2(l.x-w.x,l.z-w.z)));p=Math.max(-.3,Math.min(.3,-Math.atan2(l.y-w.y,Math.hypot(l.x-w.x,l.z-w.z))))}E.set(p,y,0,'YXZ');L.eyes.setMatrixAt(i*2+e,HM.clone().multiply(new T.Matrix4().makeRotationFromEuler(E).setPosition(w)))}});
  for(const k in L){L[k].instanceMatrix.needsUpdate=true}};
 B.shelf();B.beltTex=B.d.belt.userData.belt.material;B.beltTex.map=B.beltTex.map.clone();B.beltTex.normalMap=B.beltTex.normalMap.clone();
 return B}
