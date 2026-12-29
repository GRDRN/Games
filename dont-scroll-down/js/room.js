// Your bedroom: modelled in Blender, with the light of the lamp, the screen and the window each worked out ahead
// and stored apart (red, green, blue), so any of them can dim, flicker or flash. Alpha holds soft corner shade.
import * as THREE from 'three';import{PHONE,R,G}from'./core.js';import{tex}from'./creature.js';import{canvasTex}from'./build.js';
const U={lm:{value:null},mx:{value:new THREE.Vector4(1,1,1,1)},kL:{value:new THREE.Color()},kC:{value:new THREE.Color()},kM:{value:new THREE.Color()},kE:{value:0},pL:{value:new THREE.Vector3()},pC:{value:new THREE.Vector3(.60,1,1.95)},eP:{value:new THREE.Vector3(1.95,1.25,2.05)}};
export const LOOK={lamp:new THREE.Color(1,.63,.33).multiplyScalar(2.5),crt:new THREE.Color(.42,.66,1).multiplyScalar(2.1),moon:new THREE.Color(.36,.50,.80).multiplyScalar(.42),env:1};
// the room's still lamps carry a decay of 1.61 (lamp) and 1.62 (screen): here they only add shine, their light is in the stored pictures
const PL=THREE.ShaderChunk.lights_fragment_begin.replace('getPointLightInfo( pointLight, geometryPosition, directLight );',`getPointLightInfo( pointLight, geometryPosition, directLight );
	rs=step(abs(pointLight.decay-1.615),.007);rk=reflectedLight.directDiffuse;directLight.color*=mix(1.,clamp((pointLight.decay<1.615?bk.r*3.:bk.g*9.),0.,1.),rs);`);
const PB=(()=>{const a=PL.indexOf('rs=step'),k='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',i=PL.indexOf(k,a);if(i<0)throw Error('room light');return PL.slice(0,i)+'if(directLight.color.r+directLight.color.g+directLight.color.b>.002){'+k+'}reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,rk,rs);'+PL.slice(i+k.length);})();
const EP=THREE.ShaderChunk.envmap_physical_pars_fragment.replace('vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );',`{vec3 iv=1./reflectVec,a=(vec3(4.106,2.592,3.906)-wP)*iv,b=(vec3(.094,.004,.094)-wP)*iv,m=max(a,b);reflectVec=wP+reflectVec*min(min(m.x,m.y),m.z)-eP;}vec4 envMapColor = textureCubeUV( envMap, normalize(reflectVec), roughness );`);
// the rest of the house: its window lights and the bedroom's two (all marked by decay) are in the stored light, so they are skipped
const HB=(()=>{const a=PL.indexOf('rs=step'),k='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );',i=PL.indexOf(k,a);return PL.slice(0,i).replace('getPointLightInfo( pointLight, geometryPosition, directLight );','getPointLightInfo( pointLight, geometryPosition, directLight );directLight.color*=abs(pointLight.decay-1.5)<.01?.6:1.;')+'if(abs(pointLight.decay-1.615)>.007&&directLight.color.r+directLight.color.g+directLight.color.b>.002){'+k+'}'+PL.slice(i+k.length).replace('getSpotLightInfo( spotLight, geometryPosition, directLight );','getSpotLightInfo( spotLight, geometryPosition, directLight );{float q=max(directLight.color.r,max(directLight.color.g,directLight.color.b));directLight.color*=q>kS?(kS+(q-kS)/(1.+(q-kS)*.9/kS))/q:1.;}');})();
// each room's own window seen in what is polished: floor, tiles, enamel, glass
const GL=`{vec4 w=vec4(0.);float wz=0.;if(wP.z>5.6){wz=10.62;w=wP.x<6.8?vec4(3.3,1.40,.88,.45):vec4(8.3,1.52,.68,.37);}else if(wP.x>6.6&&wP.z<4.){wz=-.02;w=vec4(10.15,1.36,.63,.41);}
   if(w.z>0.){vec3 r=(vec4(reflect(-geometryViewDir,normal),0.)*viewMatrix).xyz;float t=(wz-wP.z)/r.z;if(t>.25){vec2 h=wP.xy+r.xy*t,q;float b=.03+roughnessFactor*roughnessFactor*t*.9;q=abs(h-w.xy)-w.zw;float a=smoothstep(b,-b,q.x)*smoothstep(b,-b,q.y)*min(1.,w.z/(b+.3));a*=1.-.8*smoothstep(.05+b*.5,.0,abs(h.x-w.x))*step(b,.3);
    float f=.04+.96*pow(1.-clamp(dot(normal,geometryViewDir),0.,1.),5.);vec3 F=mix(vec3(f),max(diffuseColor.rgb,vec3(f)),metalnessFactor);reflectedLight.indirectSpecular+=kW*a*F*smoothstep(.12,.4,abs(r.z))*min(1.,bk.a*1.6)*(1.-roughnessFactor*.75);}}}`;
export function lit(m,isL,bump,U_=U,H){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U_);
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float rgh;varying float vR;varying vec3 wP;'+(isL?'attribute vec2 uvl;varying vec2 vL;':'attribute vec4 bkd;varying vec4 vB;')).replace('#include <begin_vertex>','#include <begin_vertex>\nvR=rgh;wP=(modelMatrix*vec4(position,1.)).xyz;'+(isL?'vL=uvl;':'vB=bkd*bkd;'));
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vR;varying vec3 wP;uniform vec3 kL,kC,kM,pL,pC,eP,kW,kB;uniform float kS;uniform vec4 mx;uniform float kE;'+(isL?'uniform sampler2D lm;varying vec2 vL;':'varying vec4 vB;'))
   .replace('#include <envmap_physical_pars_fragment>',H?THREE.ShaderChunk.envmap_physical_pars_fragment:EP)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=vR'+(bump||'')+';')
   .replace('#include <lights_fragment_begin>',`${isL?'vec4 bk=texture2D(lm,vL);bk*=bk;':'vec4 bk=vB;'}bk*=mx;bk.g/=1.+${H?'.3':'1.6'}*bk.g;bk.r/=1.+.55*bk.r;${H?'':`{vec2 hz=(wP.yz-vec2(1.12,1.98))*vec2(1.,.82);bk.g+=.115*exp(-dot(hz,hz)*1.9)*smoothstep(.34,.12,wP.x)*bk.a;}`}float rs;vec3 rk;
   #include <lights_fragment_begin>`.replace('#include <lights_fragment_begin>',H?HB:PB))
   .replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n\n#ifdef USE_ENVMAP\niblIrradiance=vec3(0.);radiance*=kE*min(1.,bk.a*1.4);\n#endif\nirradiance*=bk.a;')
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {vec3 g=normalize(vNormal);
   #ifdef DOUBLE_SIDED
   g*=faceDirection;
   #endif
   vec3 vp=-vViewPosition,l1=normalize((viewMatrix*vec4(pL,1.)).xyz-vp),l2=normalize((viewMatrix*vec4(pC,1.)).xyz-vp),l3=normalize((viewMatrix*vec4(${H?'0.,.45,wP.z>4.8?1.:-1.':'-.13,.75,-.64'},0.)).xyz);
   #define RT(l) clamp((dot(normal,l)+.45)/max(dot(g,l)+.45,.2),.35,1.8)
   reflectedLight.indirectDiffuse+=diffuseColor.rgb*(kL*bk.r*RT(l1)+kC*bk.g*RT(l2)+kM*bk.b*RT(l3)${H?'+kB*bk.a*bk.a*(.35+.65*exp(-dot(vViewPosition,vViewPosition)*.045))':''});}${H?GL:''}`);};m.customProgramCacheKey=()=>(H?'home':'room')+isL+(bump||'');return m;}
let data=null,mats=null;export const wrap=(n,srgb)=>{const t=tex(n,srgb);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=PHONE?4:8;return t;};
// four grey pictures become one texture
export function sheet(L){const S=PHONE?1024:Math.min(2048,L[0].width),c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true}),D=new Uint8Array(S*S*4);L.forEach((i,k)=>{x.drawImage(i,0,0,S,S);const d=x.getImageData(0,0,S,S).data;for(let j=0;j<S*S;j++)D[j*4+k]=d[j*4];i.src='';});c.width=1;
  const t=new THREE.DataTexture(D,S,S,THREE.RGBAFormat);t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.flipY=false;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null;};return t;}
export const unpack=o=>{const b=atob(o.d),B=new Uint8Array(b.length);for(let i=0;i<b.length;i++)B[i]=b.charCodeAt(i);o.d='';return{o,B:B.buffer};};
export const image=n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src='a/'+n+'.webp';});
export const settled=ms=>Promise.all(ms.flatMap(m=>[m.map,m.normalMap]).filter(Boolean).map(t=>t.image?.complete===false||!t.image?new Promise(ok=>{const f=()=>t.image&&(t.image.complete!==false)?ok():setTimeout(f,40);f();}):0));
async function files(){
  const[o,...L]=await Promise.all([fetch('a/room.json').then(r=>r.json()),...['lamp','crt','moon','ao'].map(n=>image('r_l_'+n))]);
  U.lm.value=sheet(L);U.mx.value.set(...o.max);U.pL.value.set(...o.lamp);
  data=unpack(o);
  const M=(n,p,col,isL,x={},bump)=>lit(new THREE.MeshStandardMaterial({vertexColors:true,color:col,...(p?{map:p[0]&&wrap(p[0],true),normalMap:p[1]&&wrap(p[1],false)}:{}),...x}),isL,bump),V2=k=>new THREE.Vector2(k,k);
  const T={paper:['t_paper','t_paper_n'],floor:['t_wood','t_wood_n'],plaster:['r_plaster','r_plaster_n'],wood:['r_wood','r_wood_n'],quilt:['r_quilt','r_quilt_n'],rug:['r_rug','r_rug_n'],cloth:['t_cloth','t_cloth_n'],print:['r_print',null]};
  mats={};const X={paper:[0xa9b4b0,{normalScale:V2(.6)}],floor:[0xffffff,{normalScale:V2(1)},'+(1.-dot(texture2D(map,vMapUv).rgb,vec3(.8)))*.25-.1'],plaster:[0xffffff,{}],wood:[0xffffff,{normalScale:V2(.7)}],quilt:[0xffffff,{normalScale:V2(1.2)}],rug:[0xffffff,{normalScale:V2(1.2)}],cloth:[0xffffff,{side:THREE.DoubleSide,normalScale:V2(.9)}],print:[0xffffff,{side:THREE.DoubleSide}],plain:[0xffffff,{side:THREE.DoubleSide}],metal:[0xffffff,{metalness:.9,side:THREE.DoubleSide}]};
  for(const p of o.parts){const k=p.m+p.l;if(X[p.m])mats[k]=M(p.m,T[p.m],X[p.m][0],p.l,X[p.m][1],X[p.m][2]);}
  await settled(Object.values(mats));}
let once=null,env=null;const geos=[];
export function geo({o,B},p){const g=new THREE.BufferGeometry(),n=p.n,P=new Int16Array(B,p.p,n*4),N=new Int16Array(B,p.N,n*4),u=new Uint16Array(B,p.u,n*2),c=new Uint8Array(B,p.c,n*4),a=new Float32Array(n*3),q=new Int16Array(n*4),w=new Float32Array(n*2),C=new Float32Array(n*3),r=new Uint8Array(n);
   for(let i=0;i<n;i++){for(let k=0;k<3;k++){a[i*3+k]=P[i*4+k]*o.s+o.o[k];q[i*4+k]=N[i*4+k];const v=c[i*4+k]/255;C[i*3+k]=v*v*p.cm;}r[i]=c[i*4+3];for(let k=0;k<2;k++)w[i*2+k]=u[i*2+k]/65535*p.ur[k]+p.ul[k];}
   g.setAttribute('position',new THREE.BufferAttribute(a,3));g.setAttribute('normal',new THREE.BufferAttribute(q,4,true));g.setAttribute('uv',new THREE.BufferAttribute(w,2));g.setAttribute('color',new THREE.BufferAttribute(C,3));g.setAttribute('rgh',new THREE.BufferAttribute(r,1,true));
   if(p.l)g.setAttribute('uvl',new THREE.BufferAttribute(new Uint16Array(B.slice(p.x,p.x+n*4)),2,true));else g.setAttribute('bkd',new THREE.BufferAttribute(new Uint8Array(B.slice(p.x,p.x+n*4)),4,true));
   g.setIndex(new THREE.BufferAttribute(p.b?new Uint32Array(B.slice(p.I,p.I+p.i*4)):new Uint16Array(B.slice(p.I,p.I+p.i*2)),1));g.computeBoundingSphere();return g;}
function geometry(){for(const p of data.o.parts)geos.push([p.m,p.l,geo(data,p)]);data=null;}
// rain that has caught on the outside of the window: beads and a few runs, each with a bright lower rim
export const beads=()=>canvasTex(512,560,(c,w,h,r)=>{r=r||Math.random;c.clearRect(0,0,w,h);const bead=(x,y,q)=>{const g=c.createRadialGradient(x,y-q*.3,q*.1,x,y,q);g.addColorStop(0,'rgba(6,9,14,.75)');g.addColorStop(.72,'rgba(20,28,40,.55)');g.addColorStop(1,'rgba(20,28,40,0)');c.fillStyle=g;c.beginPath();c.ellipse(x,y,q*.85,q*1.1,0,0,7);c.fill();c.fillStyle='rgba(190,212,240,.85)';c.beginPath();c.ellipse(x,y+q*.55,q*.42,q*.2,0,0,7);c.fill();};
 for(let i=0;i<620;i++)bead(r()*w,r()*h,1+r()*r()*3.4);for(let i=0;i<13;i++){let x=r()*w,y=r()*h*.5;const e=y+60+r()*260;c.lineWidth=1.6;c.strokeStyle='rgba(150,176,210,.20)';c.beginPath();c.moveTo(x,y);while(y<e){y+=6;x+=(r()-.5)*2.6;c.lineTo(x,y);}c.stroke();bead(x,e,4+r()*2);}});
const glowMap=()=>canvasTex(16,256,(c,w,h)=>{const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,'#b98a5c');g.addColorStop(.32,'#fff0d8');g.addColorStop(.55,'#ffe6c4');g.addColorStop(1,'#a87a50');c.fillStyle=g;c.fillRect(0,0,w,h);});
// puts the room into a house scene; o is the house (its lamp, crt, shade and glass are what the stories change)
export function bedroom(s,o){const g=new THREE.Group();s.add(g);o.shade.map=glowMap();o.shade.side=THREE.DoubleSide;
 const wet=new THREE.Mesh(new THREE.PlaneGeometry(1.02,1.12),new THREE.MeshBasicMaterial({map:beads(),transparent:true,depthWrite:false}));wet.position.set(1.8,1.5,-.042);g.add(wet);
 const fill=()=>{for(const[m,l,q]of geos){let M=mats[m+l];if(m==='shade')M=o.shade;if(m==='glow'){M=mats.glow??=new THREE.MeshBasicMaterial({map:wrap('r_print',true),vertexColors:true});}const e=new THREE.Mesh(q,M);e.userData.keep=1;e.receiveShadow=true;e.castShadow=m!=='shade'&&m!=='glow'&&m!=='paper'&&m!=='plaster'&&m!=='floor';g.add(e);}};
 s.onBeforeRender=()=>{const a=o.lamp.intensity/1.9,c=o.crt.intensity/1.45,q=o.glass.color;U.kL.value.copy(LOOK.lamp).multiplyScalar(a);U.kC.value.copy(LOOK.crt).multiplyScalar(c);U.kM.value.copy(LOOK.moon).multiplyScalar(o.moonK??1);U.kM.value.r*=q.r/.55;U.kM.value.g*=q.g/.55;U.kM.value.b*=q.b/.55;wet.material.color.copy(q).multiplyScalar(1.1);U.kE.value=LOOK.env*Math.min(1.2,a*.75+c*.25);};
 o.ready=(once??=files().then(geometry)).then(()=>{fill();
  if(!env){// what shiny things in the room see: the room itself, taken once from its middle
   const P=new THREE.PMREMGenerator(R),n=128,rt=new THREE.WebGLCubeRenderTarget(n,{type:THREE.HalfFloatType}),cc=new THREE.CubeCamera(.05,12,rt);cc.position.copy(U.eP.value);const L=[o.lamp.intensity,o.crt.intensity,o.shade.color.getHex()];o.lamp.intensity=1.9;o.crt.intensity=1.45;o.shade.color.set(0xffb873);
   const sa=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;cc.update(R,s);R.shadowMap.autoUpdate=sa;env=P.fromCubemap(rt.texture).texture;rt.dispose();[o.lamp.intensity,o.crt.intensity]=L;o.shade.color.set(L[2]);}
  for(const k in mats)if(/^(wood|floor|plain|metal|print)/.test(k)&&mats[k].envMap!==env){mats[k].envMap=env;mats[k].needsUpdate=true;}}).catch(e=>{console.warn('bedroom',e);once=null;});
 // the monitor's glass: phosphor stripes, dark edges and a faint reflection of the lit room
 o.screen.material.onBeforeCompile=m=>{m.uniforms.kL=U.kL;m.vertexShader=m.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;vN=normalize(mat3(modelMatrix)*normal);');
  m.fragmentShader=m.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW,vN;uniform vec3 kL;').replace('#include <opaque_fragment>',`{vec2 q=vMapUv;float px=fwidth(q.y)*400.;float k=clamp(1.4-px*1.1,0.,1.);outgoingLight*=1.45;outgoingLight*=mix(1.,.72+.56*pow(.5+.5*cos(q.y*400.*6.2832),1.),k*.8);
   float sx=fwidth(q.x)*512.;float ks=clamp(1.2-sx*2.4,0.,1.);vec3 st=.5+.5*cos(6.2832*(q.x*512.+vec3(0.,.333,.666)));outgoingLight*=mix(vec3(1.),.55+.9*st,ks*.7);
   vec2 e=q*2.-1.;outgoingLight*=1.-.45*pow(max(abs(e.x),abs(e.y)),6.);outgoingLight+=vec3(.010,.014,.020);
   vec3 v=normalize(vW-cameraPosition),r=reflect(v,normalize(vN));vec3 lp=vec3(2.40,.87,.33);float t=(lp.x-vW.x)/max(r.x,.05);vec3 h=vW+r*t;float lampG=smoothstep(.17,.09,length((h-lp).zy*vec2(1.,1.1)));vec3 wn=vW+r*((.0-vW.z)/min(r.z,-.05));
   float fr=.05+.6*pow(1.-max(dot(-v,normalize(vN)),0.),4.);outgoingLight+=kL*lampG*fr*2.2;}
  #include <opaque_fragment>`);};
 return g;}
