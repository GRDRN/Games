// The woods on screen: ground, photographed timber and brush, creek, sky, light, weather and the final film-look pass.
// Atmosphere, forest pictures and the film pass are carried over from Heavy Timber; the ground, planting and roads are this game's own.
import * as THREE from '../lib/three.min.js?v=1';
import {rnd,hash,noise,fbm,ss,lerp,cover,height,creekD,waterStrip,HALF,inPines,PINEBOX,PINEROW,hardwood,STANDS,LAND,pineSize} from './block.js?v=24';
export {rnd,height,cover};
const V3=THREE.Vector3;
export const WX={
 clear:{name:'Clear and frosty',sky:'skydawn',sun:5.0,amb:.55,fog:.0009,mist:.0045,snow:0,expo:1.0,nose:.95},
 mist:{name:'Ground fog',sky:'skydawn',sun:3.0,amb:.7,fog:.0022,mist:.020,snow:0,expo:1.05,nose:1.2},
 grey:{name:'Overcast and damp',sky:'skygrey',sun:.9,amb:1.05,fog:.0012,mist:.0018,snow:0,expo:1.12,nose:1.1},
 dry:{name:'Warm and dry',sky:'skydawn',sun:5.4,amb:.5,fog:.0007,mist:.001,snow:0,expo:.98,nose:.75}};
export const mesh=n=>fetch(`assets/${n}-mesh.json`).then(r=>r.json()).then(j=>Uint8Array.from(atob(j.b64),c=>c.charCodeAt(0)).buffer);

// haze between the eye and a surface: thin air everywhere, mist lying low, a glow towards the sun
const FOG=`{float d=length(vFV);vec3 wd=(vFV/d)*mat3(viewMatrix);float y0=cameraPosition.y-uMistY,y1=y0+wd.y*d;
     float a=exp(-max(y0,0.)*.16),b=exp(-max(y1,0.)*.16),dy=(y1-y0)*.16;float mist=abs(dy)<.01?a:(a-b)/dy;
     float f=1.-exp(-d*(uFog.x+uFog.y*mist));float g=pow(max(dot(wd,uSun),0.),7.);
     gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(uFogC,uFogS,g),f);}`;

// The forest is photographs. A hunter never leaves the stand, so a flat picture turned to that one spot
// has no wrong side. Real height in metres, trunk radius a bullet can hit, by kind.
// 'beech' in the picture sheet now holds the tall bare-trunked loblolly pine
const KIND=['oak','redoak','hickory','maple','beech','pine','cedar','poles'],TALL=[17,14.5,19,16,23,18,6.2,8.5];
export const TRUNK=[.34,.30,.24,.42,.26,.27,.8,.3];
const SHADE=190; // metres of ground covered by the contact-shade map
const STRIP={woods:['woodsS',5.2],grass:['grassS',4.4],hay:['hayS',2.3],log:['logS',4.6],fern:['fern',3.6],litter:['litter',1.25]};

export class World{
 constructor(canvas,q){
  this.q=q;this.canvas=canvas;
  const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});
  r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.shadowMap.autoUpdate=false;r.toneMapping=THREE.NoToneMapping;
  this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(46,1,.06,900);this.cam.rotation.order='YXZ';
  this.u={uTime:{value:0},uWind:{value:new THREE.Vector2(.3,0)},uSun:{value:new V3(0,.2,-1)},uFogC:{value:new THREE.Color()},uFogS:{value:new THREE.Color()},uFog:{value:new THREE.Vector2(.0015,.01)},uSnow:{value:0},uSunC:{value:new THREE.Color()},uMistY:{value:0}};
  this.sun=new THREE.DirectionalLight(0xffffff,3);this.sun.castShadow=true;this.sun.shadow.mapSize.set(q.shadow,q.shadow);this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.03;this.sun.shadow.intensity=.86;this.scene.add(this.sun,this.sun.target);
  this.group=new THREE.Group();this.scene.add(this.group);
  this.focus=new V3();this.trees=null;this.shadowAt=new V3(1e9);this.wx=WX.clear;this.tod=0;
  this.initPost();
 }
 // ---------- shared atmosphere patch: height mist, aerial haze and sun glow on every material
 atm(m,o={}){
  const u=this.u,prev=m.onBeforeCompile;
  m.onBeforeCompile=(s,r)=>{Object.assign(s.uniforms,u,o.uniforms||{});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vFV;uniform float uTime;uniform vec2 uWind;\n'+(o.vh||'')).replace('#include <fog_vertex>','vFV=mvPosition.xyz;');
   if(o.v)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+o.v);
   if(o.vn)s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+o.vn);
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vFV;uniform float uTime;uniform vec3 uSun,uFogC,uFogS,uSunC;uniform vec2 uFog;uniform float uSnow,uMistY;\n'+(o.fh||''))
    .replace('#include <fog_fragment>',FOG);
   if(o.f)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',o.f);
   if(o.fn)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+o.fn);
   if(o.spec!==undefined)s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n{float sk='+o.spec+';material.specularColor*=sk;material.specularF90*=sk;}');
   if(o.fr)s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+o.fr);
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>','if(!(outgoingLight.r>=0.&&outgoingLight.r<1e4&&outgoingLight.g>=0.&&outgoingLight.g<1e4&&outgoingLight.b>=0.&&outgoingLight.b<1e4))outgoingLight=vec3(0.);\n#include <opaque_fragment>');
   if(o.flat)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
   if(o.fe)s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+o.fe);
   if(prev)prev(s,r)};
  m.customProgramCacheKey=()=>(o.key||'a')+(o.v||'').length+(o.f||'').length;m.fog=false;
  // fog chunk is only spliced when the include is present, whatever m.fog says
  return m}
 tex(url,o={}){return new Promise((ok,no)=>new THREE.TextureLoader().load(url,t=>{t.colorSpace=o.linear?THREE.NoColorSpace:THREE.SRGBColorSpace;if(o.rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(o.mir)t.wrapS=THREE.MirroredRepeatWrapping;t.anisotropy=this.q.aniso;t.needsUpdate=true;ok(t)},undefined,()=>no(new Error('Could not load '+url))))}
 async load(tick){
  const A='assets/',T=this.T={},jobs={leaves:['leaves.webp',{rep:1}],grass:['grass.webp',{rep:1}],bark:['bark.webp',{rep:1}],trees:['trees.webp'],treesN:['trees-n.webp',{linear:1}],strips:['strips.webp'],stripsN:['strips-n.webp',{linear:1}],skymorn:['skymorn.webp',{mir:1}],skydawn:['skydawn.webp',{mir:1}],skygrey:['skygrey.webp',{mir:1}],walnut:['walnut.webp',{rep:1}],rip:['ripple-n.webp',{rep:1,linear:1}]};
  await Promise.all(Object.entries(jobs).map(async([k,[f,o]])=>{T[k]=await this.tex(A+f,o);tick()}));
  this.atlas=await fetch(A+'forest.json').then(r=>r.json());
  this.makeMaterials();this.plant();this.makeSky();tick();
 }
 makeMaterials(){
  const T=this.T,u=this.u,own={tT:{value:T.trees},tN:{value:T.treesN},sT:{value:T.strips},sN:{value:T.stripsN},tB:{value:T.bark},uEye:this.uEye={value:new V3()},uAmbT:this.uAmbT={value:new THREE.Color()}};
  // iPos: foot of the plant and its width. iB: height, foot across the picture, ground slope, 1 for a strip. iR: place in the atlas. iC: tint, light at the ground, bark, fade at the ends
  const vh='attribute vec4 iPos,iB,iR,iC;uniform vec3 uEye,uSun;uniform float uTime;uniform vec2 uWind;',
   place=`vec2 to=TOWARD;vec3 rt=vec3(to.y,0.,-to.x);float y=uv.y*iB.x,w=length(uWind);
    float gu=sin(uTime*1.3+iPos.x*.6+iPos.z*.4+y*.25)*.5+sin(uTime*2.9+iPos.x+uv.x*3.)*.3;
    float sw=iB.w>.5?uv.y*uv.y*(sin(uTime*1.7+iPos.x*.35+iPos.z*.22)+.5*sin(uTime*4.1+iPos.x*1.3+uv.x*9.))*.03*w:gu*.0002*y*y*w;
    vec3 P=iPos.xyz+rt*((uv.x-iB.y)*iPos.w+sw)+vec3(0.,y+iB.z*(uv.x-.5),0.);`;
  this.mForest=new THREE.ShaderMaterial({transparent:true,side:THREE.DoubleSide,uniforms:{...u,...own},
   vertexShader:vh+`varying vec3 vFV,vRt,vTo;varying vec2 vUv,vQ;varying vec4 vB,vC;varying float vS;
    void main(){${place.replace('TOWARD','normalize(uEye.xz-iPos.xz)')}
     vUv=iR.xy+uv*iR.zw;vQ=vec2(uv.x*iPos.w,y);vB=vec4(iB.x,uv,iB.w);vC=iC;vS=sign(iR.z);vRt=rt;vTo=vec3(to.x,0.,to.y);
     vec4 m=viewMatrix*vec4(P,1.);vFV=m.xyz;gl_Position=projectionMatrix*m;}`,
   fragmentShader:`varying vec3 vFV,vRt,vTo;varying vec2 vUv,vQ;varying vec4 vB,vC;varying float vS;
    uniform sampler2D tT,tN,sT,sN,tB;uniform vec3 uSun,uFogC,uFogS,uSunC,uAmbT;uniform vec2 uFog;uniform float uSnow,uMistY;
    void main(){vec2 dx=dFdx(vUv)*.8,dy=dFdy(vUv)*.8;bool st=vB.w>.5;float y=vQ.y;
     vec4 c=st?textureGrad(sT,vUv,dx,dy):textureGrad(tT,vUv,dx,dy);float gr=c.g;
     float far=smoothstep(40.,160.,length(vFV));c.a=min(1.,c.a*(1.1+far*.5));
     c.a*=smoothstep(0.,st?.20*min(1.,vB.x):.10,y+(gr-.12)*.25);if(vC.w>.5)c.a*=smoothstep(0.,.25,vB.y+(gr-.12)*.4)*smoothstep(1.,.75,vB.y-(gr-.12)*.4);
     if(vC.z<0.)c.a*=smoothstep(.02,.75,vB.z+(gr-.10)*1.2); // grass melts into the sward it grows from
     if(c.a<.03)discard;
     vec3 nm=st?textureGrad(sN,vUv,dx,dy).rgb:textureGrad(tN,vUv,dx,dy).rgb;
     vec3 al=c.rgb;if(st)al=mix(vec3(dot(al,vec3(.33)))*vec3(1.1,1.,.82),al,.6);
     if(vC.z<-1.5)al=mix(vec3(dot(al,vec3(.33)))*vec3(1.10,1.,.80),al,.35);
     // through a scope the picture runs out of pixels, so real bark grain takes over
     float mag=smoothstep(1.1,.35,length(dy)*4096./.8)*vC.z*smoothstep(.75,.95,nm.z);
     if(mag>0.){float g=dot(texture2D(tB,vQ*vec2(.8,.55)).rgb,vec3(.33));al*=mix(1.,clamp(g/.13,.35,1.9),mag*.6);}
     al*=vC.x<0.?vec3(.62,.95,.42)*-vC.x:vec3(vC.x);vec2 n=(nm.xy*2.-1.)*1.25;n.x*=vS;vec3 N=normalize(vRt*n.x+vec3(0.,n.y,0.)+vTo*sqrt(max(.06,1.-dot(n,n))));
     if(st)N=normalize(N*.55+vec3(0.,1.,0.));
     float sn=uSnow*smoothstep(.10,.55,n.y+.12*st_(st))*smoothstep(.1,.5,c.a);if(st)al=mix(al,vec3(.6,.6,.62),uSnow*.25);al=mix(al,vec3(.78,.81,.87),sn*.85);
     float up=st?smoothstep(0.,.45,vB.z):smoothstep(0.,1.2,y);
     if(vC.z<0.)up=mix(up,1.,.7);float lit=st?vC.y:mix(vC.y,1.,smoothstep(3.,14.,y));
     vec3 v=normalize(vFV)*mat3(viewMatrix);float thin=1.-nm.z*.8;
     float sd=max(dot(N,uSun)*.8+.2,0.),tr=pow(max(dot(v,uSun),0.),3.)*thin;
     vec3 L=uAmbT*vec3(1.08,1.,.92)*(.62+.38*N.y)*mix(.42,1.,up)*mix(.75,1.,thin)+uSunC*(sd*.32+tr*.35)*lit*mix(.5,1.,up);
     gl_FragColor=vec4(al*L,c.a);
     ${FOG}
    }`.replace('.12*st_(st)','(st?.12:0.)')});
  Object.assign(this.mForest,{map:T.trees,alphaTest:.35}); // read by the shadow pass only
  // three draws shadows with its own material: give it the same pictures, turned to the sun so trunks throw full shadows
  this.mForestD=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:T.trees,alphaTest:.35,side:THREE.DoubleSide});
  this.mForestD.onBeforeCompile=s=>{Object.assign(s.uniforms,u,own);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+vh).replace('#include <begin_vertex>',place.replace('TOWARD','normalize(uSun.xz)')+'vec3 transformed=iB.w>.5?vec3(0.,-500.,0.):P;vMapUv=iR.xy+uv*iR.zw;')};
  this.mGround=this.atm(new THREE.MeshStandardMaterial({map:T.leaves,roughness:.97}),{key:'ground',uniforms:{uGrass:{value:T.grass},uShade:this.uShade={value:null},uEye:this.uEye},vh:'attribute vec4 aMix;attribute float aLay;varying float vLay;varying vec4 vMix;varying vec3 vWP;',v:'vMix=aMix;vLay=aLay;vWP=(modelMatrix*vec4(position,1.)).xyz;',
   fh:`varying float vLay;varying vec4 vMix;varying vec3 vWP;uniform sampler2D uGrass,uShade;uniform vec3 uEye;
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
    // The stand never moves, so the litter is laid out around it: leaves keep their true width but are drawn longer
    // where the ground runs away from the eye (vLay, see setFocus), the way curled leaves stand up. Rings of doubling radius hand over to each other.
    // Only the pictures that show are read: one ring away from a hand-over, and litter or grass where just one grows.
    vec2 q,dq,ex,ey;float qa,qb,qw;
    void ring(vec2 P,vec2 dx,vec2 dy,float vx,float vy){q=P-uEye.xz;float r=max(length(q),.5),l=log2(r/3.);vec2 o=vec2(-q.y,q.x)/(r*r);qa=atan(q.x,-q.y);qb=floor(l);qw=l-qb+(vn(P*1.3)-.5)*.5;ex=vec2(dot(dx,o),vx);ey=vec2(dot(dy,o),vy);}
    vec3 one(sampler2D t,float k,float seed,float n){float R=3.*exp2(n),j=h21(vec2(n+7.,seed));vec2 m=vec2(R,1.)*k;return textureGrad(t,vec2(qa,vLay)*m+vec2(j,j*3.7),ex*m,ey*m).rgb;}
    vec3 lay(sampler2D t,float k,float seed){
     if(qw<.15)return one(t,k,seed,qb);if(qw>.85)return one(t,k,seed,qb+1.);
     vec3 a=one(t,k,seed,qb),b=one(t,k,seed,qb+1.);return mix(a,b,smoothstep(.40,.60,qw+dot(b-a,vec3(.33))*1.2));}`,
   f:`vec2 P=vWP.xz;float n1=vn(P*.11),n2=vn(P*.9),n3=vn(P*4.);
    ring(P,dFdx(P),dFdy(P),dFdx(vLay),dFdy(vLay));float wl=clamp(vMix.x+(n3-.5)*.55*step(.02,vMix.x)*step(vMix.x,.98),0.,1.);
    vec3 L=vec3(0.),G=L;
    if(wl>0.){L=lay(map,`+'.36'+`,1.);L=mix(vec3(dot(L,vec3(.33))),L,.54)*mix(vec3(1.02,1.02,.84),vec3(1.07,.96,.77),smoothstep(.35,.7,vn(P*.8)));L=pow(L,vec3(1.18))*1.35;L*=mix(.72,1.22,smoothstep(.25,.75,vn(P*1.7)*.6+vn(P*.45)*.4));}
    if(wl<1.){G=lay(uGrass,.34,2.);G*=mix(vec3(.92,.88,.76),vec3(1.12,1.04,.84),n2*.5+n1*.5);G=mix(G,vec3(dot(G,vec3(.33)))*vec3(1.75,1.45,1.),min(vMix.w,1.)*.75*(1.-smoothstep(.42,.6,n1*.6+n2*.4)*.75));}
    vec3 plot=texture2D(uGrass,P*.55).rgb*vec3(.62,.95,.42);
    G*=mix(1.,.86+.28*vn(P*.35),.8);
    vec3 c=mix(G,L,wl);c=mix(c,plot,vMix.z*smoothstep(.25,.6,n2*.6+.5*vMix.z));
    c=mix(c,vec3(dot(c,vec3(.33))),.25)*mix(vec3(1.04,.96,.80),vec3(.95,.95,.68),smoothstep(.42,.62,n1*.7+n2*.3)*(1.-wl*.6))*mix(1.12,.80,wl);
    c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.12,1.03,.80),.45*wl);
    {float sg=vn(P*9.)*.5+vn(P*31.)*.5;vec3 sand=mix(vec3(.30,.215,.135),vec3(.42,.335,.235),smoothstep(.3,.75,n2*.6+n1*.4))*(.72+.42*sg)*(.55+1.5*dot(texture2D(uGrass,P*.62).rgb,vec3(.33)));sand*=mix(1.,.72,smoothstep(.55,.8,vn(P*vec2(1.7,1.9)+9.)));
     float rd=smoothstep(.28,.62,vMix.y+(n3-.5)*.34+(sg-.5)*.18);c=mix(c,sand,rd);
     // furrows and stubble where the beans were cut
     float rows=.5+.5*sin(P.x*6.9);c=mix(c,mix(vec3(.15,.105,.068),vec3(.34,.275,.165),smoothstep(.2,.8,rows*.6+n3*.4))*(.7+.5*sg),clamp(vMix.w-1.,0.,1.)*.86);}
    float lum=dot(c,vec3(.33));c*=mix(1.,smoothstep(.0,.16,lum)*.5+.62,.7);
    float sn=uSnow*smoothstep(.10,.34,n3*.35+n2*.25+n1*.2+.12-vMix.y*.5+(1.-vMix.x)*.08);
    c=mix(c,vec3(.80,.81,.85)*(.92+.12*n3),sn);
    vec2 sq=(P-uEye.xz)/SHADE+.5;float sh=texture2D(uShade,vec2(sq.x,1.-sq.y)).r;c*=mix(1.,sh,(1.-uSnow*.45)*step(abs(sq.x-.5),.499)*step(abs(sq.y-.5),.499));
    diffuseColor.rgb=c;`.replace('SHADE',SHADE.toFixed(1)),spec:'.35'});
  // black water over white sand: tea brown where it is shallow, a mirror where it is not
  this.mWater=this.atm(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.06,metalness:0,transparent:true,envMapIntensity:.55}),{key:'water',uniforms:{uRip:{value:this.T.rip}},vh:'attribute vec2 aW;varying vec2 vW;varying vec3 vWP;',v:'vW=aW;vWP=position;',
   fh:'varying vec2 vW;varying vec3 vWP;uniform sampler2D uRip;',f:`{float dp=vW.x;float k=1.-exp(-max(dp,0.)*5.);diffuseColor.rgb=mix(vec3(.12,.065,.028),vec3(.018,.014,.009),k);vec3 V=normalize(vFV)*mat3(viewMatrix);diffuseColor.a=mix(mix(.25,.93,k),1.,pow(1.-min(1.,abs(V.y)),4.)*.8)*smoothstep(-.02,.05,dp);}`,
   fn:`{vec2 p=vWP.xz;float t=uTime;vec2 a=texture2D(uRip,p*.13+vec2(t*.012,t*.045)).xy*2.-1.,b=texture2D(uRip,p*.37+vec2(-t*.02,t*.09)).xy*2.-1.;vec2 s=(a*.6+b*.4)*.16;normal=normalize(mat3(viewMatrix)*normalize(vec3(s.x,1.,s.y)));}`});
  this.mWater.side=THREE.DoubleSide;
 }
 // decide where every tree on the block grows, once
 plant(){
  const R=rnd(77),T=this.trees=[],put=(x,z,k,s)=>T.push({x,z,y:height(x,z)-.10,k,s,a:R()*6.283,t:R()});
  // planted pines stand in rows
  const[X0,X1,Z0,Z1]=PINEBOX,NI=Math.ceil(HALF/6.9);for(let x=X0;x<X1;x+=PINEROW[0])for(let z=Z0;z<Z1;z+=PINEROW[1]){const px=x+(R()-.5)*.7,pz=z+(R()-.5)*.9;if(inPines(px,pz)>-1||R()<.10)continue;const c=cover(px,pz);if(c.timber<.55)continue;put(px,pz,5,(.50+R()*.12)*pineSize(px,pz))}
  for(let i=-NI;i<NI;i++)for(let j=-NI;j<NI;j++){const x=(i+R()*.9)*6.9,z=(j+R()*.9)*6.9,r=R(),c=cover(x,z);
   if(inPines(x,z)<2)continue;
   if(c.young>.6){if(r<.42)put(x,z,5,.05+R()*.05);continue}
   if(c.cut>.6){if(r<.016)put(x,z,R()<.6?4:R()<.5?0:3,.7+R()*.3);else if(r<.30)put(x,z,5,.07+R()*R()*.16);continue} // a few seed trees and volunteer pines
   if(c.timber<.35)continue;const e=1-Math.abs(c.timber*2-1);
   if(c.swamp>.5){if(r>.93)continue;const q=R();put(x,z,q<.34?3:q<.52?0:q<.66?7:q<.84?6:4,.8+R()*.55);continue}
   if(r>.84+.1*e)continue;const hard=fbm(x*.012+40,z*.012)+hardwood(x,z);let k,s=.82+R()*.45;
   if(e>.15&&R()<.5){k=R()<.5?6:R()<.5?7:5;if(k===5)s*=.6}else if(hard<.53)k=R()<.80?5:R()<.6?6:1;else{const q=R();k=q<.26?0:q<.42?2:q<.55?1:q<.64?3:q<.86?5:6}
   put(x,z,k===5&&s>.7?4:k,s*(k===5?1.12:1))}
  // nobody makes a stand right behind a trunk
  if(LAND==='valley')this.trees=T.filter(t=>!STANDS.some(s=>{const d=Math.hypot(t.x-s.x,t.z-s.z),a=(s.cross[0][0]+s.cross[1][0])/2-s.x,b=(s.cross[0][1]+s.cross[1][1])/2-s.z;return d<6||d<30&&t.s>.3&&((t.x-s.x)*a+(t.z-s.z)*b)/(d*Math.hypot(a,b))>.9}));
 }
 // rebuild everything around a new viewpoint; detail falls off with distance from it
 setFocus(x,z,yaw,arc=110,clear=null,eye=2.3,view=null){
  const bear=(a,b)=>Math.atan2(a-x,-(b-z)),W1=view&&view.map(p=>bear(...p)),vmid=view&&bear((view[0][0]+view[1][0])/2,(view[0][1]+view[1][1])/2),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),half=view&&Math.max(...W1.map(a=>Math.abs(wrap(a-vmid))))*.86,vd=view&&Math.min(...view.map(p=>Math.hypot(p[0]-x,p[1]-z)));
  const seen=(px,pz,d)=>view&&d<vd*1.05&&Math.abs(wrap(bear(px,pz)-vmid))<half; // ground kept open between the stand and the crossing
  this.faceYaw=yaw*Math.PI/180;const all=arc>=180,K=all?1.3:1,g=this.group;g.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.userData.own)o.geometry.dispose()});g.clear();
  this.focus.set(x,height(x,z),z);const R=rnd(9),q=this.q,ya=this.faceYaw,ey=height(x,z)+eye;
  const ang=(a,b)=>{const t=Math.atan2(a-x,-(b-z))-ya;return Math.abs(Math.atan2(Math.sin(t),Math.cos(t)))*57.3};
  // ground: a polar grid, dense underfoot
  const rad=[0,.8],gk=Math.pow(520/.8,1/(q.rings-1)),cap=q.rings>100?4.5:6;while(rad.at(-1)<520){const o=rad.at(-1);rad.push(o<230?Math.min(o*gk,o+cap):o*1.09)}
  const nr=rad.length-1,na=q.segs,turn=j=>{const o=(j/na*2-1)*Math.PI;return ya+o*(.5+.5*o*o/9.8696)},lay=[],pos=[],mix=[],idx=[],uv=[];
  for(let i=0;i<=nr;i++){const rr=rad[i];for(let j=0;j<=na;j++){const a=turn(j),px=x+Math.sin(a)*rr,pz=z-Math.cos(a)*rr,c=cover(px,pz),cd=creekD(px,pz);
    pos.push(px,height(px,pz),pz);uv.push(px,pz);
    const leaf=(c.timber>.5?.55+.45*ss(.5,1,c.timber):0)*(1-c.field)*(1-c.lane),sand=Math.max(c.road,(1-ss(2.6,5.6,cd))*.9,c.lane*.45*ss(.56,.7,fbm(px*.09,pz*.09)));
    mix.push(Math.max(leaf,c.cut*.35),sand,c.field*.0+c.lane*.30*ss(.45,.65,fbm(px*.06+4,pz*.06)),c.field>.4?1+c.field:Math.max(c.lane*.9,c.cut,c.pond*.7))}}
  for(let i=0;i<=nr;i++)for(let j=0;j<=na;j++){const k=i*(na+1)+j,m=k-na-1;if(!i){lay.push(0);continue}
   const r0=Math.hypot(pos[m*3]-x,pos[m*3+2]-z),r1=Math.hypot(pos[k*3]-x,pos[k*3+2]-z),dr=r1-r0,dh=pos[k*3+1]-pos[m*3+1],D=Math.hypot((r0+r1)/2,ey-pos[k*3+1]),L=Math.hypot(dr,dh)||1,
    sn=(dr*(ey-(pos[k*3+1]+pos[m*3+1])/2)+dh*(r0+r1)/2)/(L*D);lay.push(lay[m]+L*Math.min(1,Math.max(.13,sn/.45)))}
  for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;idx.push(a,a+1,b,a+1,b+1,b)}
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('aMix',new THREE.Float32BufferAttribute(mix,4));G.setAttribute('aLay',new THREE.Float32BufferAttribute(lay,1));G.setIndex(idx);G.computeVertexNormals();
  if(G.attributes.normal.getY(400)<0){for(let i=0;i<idx.length;i+=3){const t=idx[i];idx[i]=idx[i+1];idx[i+1]=t}G.setIndex(idx);G.computeVertexNormals()}
  const gm=new THREE.Mesh(G,this.mGround);gm.receiveShadow=true;gm.userData.own=1;gm.frustumCulled=false;g.add(gm);
  // creek
  const cw=waterStrip(x,z,240);if(cw.I.length){const{P,A,I}=cw;
   const W=new THREE.BufferGeometry();W.setAttribute('position',new THREE.Float32BufferAttribute(P,3));W.setAttribute('aW',new THREE.Float32BufferAttribute(A,2));W.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3===1?1:0),3));W.setIndex(I);const wm=new THREE.Mesh(W,this.mWater);wm.receiveShadow=true;wm.renderOrder=1;wm.frustumCulled=false;wm.userData.own=1;g.add(wm)}
  // timber
  const F=[],AT=this.atlas;this.near=[];this.uEye.value.set(x,eye,z);const shade=this.shadeMap(),spot=(px,pz,rx,k)=>shade(px-x,pz-z,rx,k);
  const lit=(px,pz,c)=>1-.66*c.timber*ss(.34,.58,fbm(px*.06+3,pz*.06+8)); // sun reaches the floor of the woods in patches
  for(const t of this.trees){const d=Math.hypot(t.x-x,t.z-z);if(d>330||d<4.5)continue;const a=ang(t.x,t.z);if(a>arc+30&&d>30||d<11&&a<80||seen(t.x,t.z,d)&&!(t.k===5&&t.s<.2&&d>14)||clear&&clear(t,d,a))continue;if(d>200&&t.k===5&&t.s<.7&&t.t<.35)continue;
   this.near.push(t);const A=AT.trees[KIND[t.k]],h=TALL[t.k]*t.s*(.94+t.t*.12),fl=(t.a*7%1)>.5,[u,v,w,hh]=A.r,small=t.k===5&&t.s<.35,sink=t.k===5?(small?.30:t.s<.7?.17:.05)*h:0;
   if(d<SHADE*.7){spot(t.x,t.z,t.k===6?1.7*t.s:.9*t.s,.5);if(!small)spot(t.x,t.z,t.k===6?2.4:3.0,.16)}
   F.push({d,p:[t.x,t.y-sink,t.z,h*A.asp*(small?1.3:1)],b:[h,fl?1-A.foot:A.foot,0,0],r:fl?[u+w,v,-w,hh]:A.r,c:[(t.k>3&&t.k<6?.98:.80)+.32*(t.t*5%1),lit(t.x,t.z,cover(t.x,t.z)),t.k===6||small?0:1,0]})}
  // brush, broom straw, stubble and old logs: wide strips lying along the ground, each showing its own part of the photograph
  const strip=(kind,px,pz,k,win,tint)=>{const[n,full]=STRIP[kind],A=AT.strips[n],d=Math.hypot(px-x,pz-z),fl=R()<.5,[u,v,w,hh]=A.r,W=full*k*win,h=full*k/A.asp,o=(1-win)*R(),rx=(z-pz)/d,rz=-(x-px)/d,
    e=W*.36,y0=height(px-rx*e,pz-rz*e),y1=height(px+rx*e,pz+rz*e),r=[u+w*o,v,w*win,hh];if(fl){r[0]+=r[2];r[2]*=-1}
   if(d<SHADE*.7&&kind!=='hay'&&kind!=='litter')for(let i=-1;i<=1;i++)spot(px+rx*i*W*.3,pz+rz*i*W*.3,W*.24,kind==='log'?.6:.26);
   const f={d,p:[px,Math.min((y0+y1)/2,height(px,pz)+.1)-.05,pz,W],b:[h,.5,(y1-y0)/.72,1],r,c:[(tint||(kind==='hay'?.88:kind==='woods'?.84:.9))+R()*.25,lit(px,pz,cover(px,pz)),kind==='hay'?-1:kind==='grass'?-2:0,win<1?1:0]};F.push(f);return f};
  // how high a plant may stand here without hiding a deer that is crossing
  const lim=d=>d<6?.34:d<12?.42:d<45?.55:.8;
  for(let i=0;i<q.grass*K;i++){const d=3.2+Math.pow(R(),1.35)*(q.grassFar-3),a=ya+(R()*2-1)*(all?180:arc+28)/57.3,px=x+Math.sin(a)*d,pz=z-Math.cos(a)*d;if(creekD(px,pz)<3.6)continue;
   const c=cover(px,pz),r=R(),patch=fbm(px*.09+9,pz*.09),edge=1-Math.abs(c.timber*2-1);if(c.road>.35&&R()<.93)continue;
   const top=(f,m)=>{if(f.b[0]>m)f.b[0]=m*(.75+R()*.25)};
   if(c.field>.6){if(r<.75)top(strip('hay',px,pz,.5+R()*.5,.5+R()*.4,.80),.26);else top(strip('grass',px,pz,.3,.5),.35)}
   else if(c.cut>.6){top(strip(r<.52?'grass':r<.92?'woods':'log',px,pz,(.45+R()*.6)*(d<14?.6:1),.35+R()*.5),d<9?.45:r>.92?.7:1.25)}
   else if(c.lane>.5||c.pond>.5){if(patch<.36&&r<.5)continue;top(strip(r<.42?'hay':'grass',px,pz,r<.42?.7+R()*.8:.28+R()*.3,.35+R()*.45),lim(d))}
   else if(seen(px,pz,d))top(strip('woods',px,pz,.4+R()*.3,.4+R()*.4),.5);
   else if(edge>.4)top(strip(r<.55?'woods':'grass',px,pz,.5+R()*.55,.4+R()*.5),d<14?.6:1.5);
   else{if(c.pines>.5?r<.72:R()<(c.swamp>.5?.35:.62))continue;const f=strip(c.swamp>.5&&R()<.6?'fern':R()<.4?'fern':'woods',px,pz,(.5+R()*.5)*(d>75?1.3:1),.3+R()*.5);top(f,d<16?.7:c.swamp>.5?2.2:1.5)}}
  // thick skirt along every edge, so the woods read as cover and a deer has something to break out of
  for(const t of this.trees){const d=Math.hypot(t.x-x,t.z-z);if(d>22&&d<230&&t.t<.8&&ang(t.x,t.z)<arc+10&&t.k!==5)strip(t.t<.2?'fern':'woods',t.x+R()*4-2,t.z+R()*4-2,.6+R()*.6,.4+R()*.5)}
  for(let i=0;i<q.litter*.10*K;i++){const d=2.2+Math.pow(R(),1.25)*45,a=ya+(R()*2-1)*(all?180:arc+20)/57.3,px=x+Math.sin(a)*d,pz=z-Math.cos(a)*d,c=cover(px,pz);
   if(c.timber<.5)continue;const f=strip('litter',px,pz,.55+R()*.6+d*.02,.3+R()*.5);f.b[0]*=.5+R()*.35;f.c[0]=.66+R()*.34}
  // beyond that, more ranks of the same timber, soft in the haze
  for(let i=0;i<q.far*K;i++){const d=300+R()*130,a=ya+(R()*2-1)*(all?180:arc+34)/57.3,px=x+Math.sin(a)*d,pz=z-Math.cos(a)*d;if(cover(px,pz).lane>.3&&d<390)continue;const k=R()<.66?4:R()<.4?1:R()<.4?7:R()*4|0,y=height(px,pz)*.6+this.focus.y*.4-1,A=AT.trees[KIND[k]],h=TALL[k]*(1+R()*.4);
   F.push({d,p:[px,y,pz,h*A.asp],b:[h,.5,0,0],r:A.r,c:[.85+R()*.2,.5,0,0]});
   if(i%3===0){const W=30+R()*20,B=AT.strips.woodsS;F.push({d:d-.1,p:[px,y-1,pz,W],b:[W/B.asp*.7,.5,0,1],r:B.r,c:[.6,.3,0,0]})}}
  this.extra?.(x,z,g,spot,F);
  this.uShade.value=shade();
  // painted back to front from the stand, so every twig can be truly see-through
  F.sort((a,b)=>b.d-a.d);const fg=new THREE.InstancedBufferGeometry(),pq=new THREE.PlaneGeometry(1,1);fg.index=pq.index;fg.setAttribute('position',pq.attributes.position);fg.setAttribute('uv',pq.attributes.uv);fg.instanceCount=F.length;
  for(const[n,k]of[['iPos','p'],['iB','b'],['iR','r'],['iC','c']]){const a=new Float32Array(F.length*4);F.forEach((f,i)=>a.set(f[k],i*4));fg.setAttribute(n,new THREE.InstancedBufferAttribute(a,4))}
  const fm=new THREE.Mesh(fg,this.mForest);fm.customDepthMaterial=this.mForestD;fm.castShadow=true;fm.frustumCulled=false;fm.renderOrder=2;fm.userData.own=1;g.add(fm);this.count=F.length;
  this.sky.position.set(x,this.focus.y,z);this.u.uMistY.value=this.focus.y-1;this.shadowAt.set(1e9,0,0);
 }
 // soft dark where trees and brush meet the ground, drawn from above into one picture
 shadeMap(){
  const N=1024,cv=this.shadeCv??=Object.assign(document.createElement('canvas'),{width:N,height:N}),g=cv.getContext('2d'),k=N/SHADE;g.globalCompositeOperation='source-over';g.fillStyle='#fff';g.fillRect(0,0,N,N);
  return(dx,dz,r,a)=>{if(dx===undefined){this.shadeT?.dispose();const t=this.shadeT=new THREE.CanvasTexture(cv);t.anisotropy=this.q.aniso;return t}
   const X=N/2+dx*k,Y=N/2+dz*k,q=r*k;if(X<-q||Y<-q||X>N+q||Y>N+q)return;const f=g.createRadialGradient(X,Y,0,X,Y,q);f.addColorStop(0,`rgba(0,0,0,${a})`);f.addColorStop(.5,`rgba(0,0,0,${a*.55})`);f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fillRect(X-q,Y-q,q*2,q*2)}}
 makeSky(){
  this.mSky=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...this.u,t:{value:this.T.skydawn},uK:{value:1},uYaw:{value:0},uTint:{value:new THREE.Color(1,1,1)}},
   vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
   fragmentShader:`varying vec3 d;uniform sampler2D t;uniform float uK,uYaw;uniform vec3 uSun,uSunC,uTint,uFogC,uFogS;uniform vec2 uFog;void main(){vec3 v=normalize(d);float a=(atan(v.x,-v.z)-uYaw)/3.14159265;a=a-2.*floor(a*.5+.5);float e=asin(clamp(v.y,-1.,1.));
    float vv=clamp(pow(max(e,0.)/1.35,.8),.004,.985);vec3 c=textureLod(t,vec2(a+.5,vv),0.).rgb;c=mix(c,textureLod(t,vec2(.5,.93),4.).rgb,smoothstep(.75,1.3,e));c*=uTint;
    float s=max(dot(v,uSun),0.);c+=uSunC*(pow(s,900.)*9.+pow(s,60.)*.16+pow(s,8.)*.05);
    float h=exp(-max(e,0.)*(9.-uFog.x*600.));c=mix(c,mix(uFogC,uFogS,pow(s,7.)),h*clamp(.25+uFog.x*130.,0.,.95));gl_FragColor=vec4(c*uK,1.);}`});
  this.sky=new THREE.Mesh(new THREE.SphereGeometry(800,48,24),this.mSky);this.sky.frustumCulled=false;this.sky.renderOrder=-1;this.scene.add(this.sky);
  this.envScene=new THREE.Scene();this.envSky=new THREE.Mesh(this.sky.geometry,this.mSky);this.envScene.add(this.envSky);const gd=new THREE.Mesh(new THREE.CircleGeometry(500,24),this.envG=new THREE.MeshBasicMaterial({color:0x2b241c}));gd.rotation.x=-Math.PI/2;gd.position.y=-6;this.envScene.add(gd);
  this.pm=new THREE.PMREMGenerator(this.r);
  // drifting flakes / motes
  const n=1400,p=new Float32Array(n*3),R=rnd(4);for(let i=0;i<n*3;i++)p[i]=R();const fg=new THREE.BufferGeometry();fg.setAttribute('position',new THREE.BufferAttribute(p,3));
  this.flakes=new THREE.Points(fg,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{...this.u,uC:{value:new V3()},uPx:{value:900}},vertexShader:'uniform float uTime,uPx;uniform vec2 uWind;uniform vec3 uC;varying float a;void main(){vec3 b=vec3(46.,20.,46.);vec3 p=position*b;p.y-=uTime*(1.1+position.x*.6);p.xz+=uWind*uTime*1.4+.4*sin(uTime+position.zx*20.);p=mod(p-uC,b)-b*.5+uC;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(.012*uPx*projectionMatrix[1][1]/-m.z,1.,9.);a=smoothstep(.5,2.,-m.z);}',fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.8,.84,.9,a*.75*smoothstep(.5,.2,r));}'}));this.flakes.frustumCulled=false;this.flakes.renderOrder=3;this.flakes.visible=false;this.scene.add(this.flakes);
 }
 // time of day: t 0 = shooting light, 1 = full morning (or the reverse for an evening sit)
 setWeather(key,sunYaw,evening=false){this.wx=WX[key];this.wxKey=key;this.sunYaw=sunYaw;this.evening=evening;const blue=this.wx.sky==='skydawn';this.mSky.uniforms.t.value=this.lowSun?this.T.skydawn:blue?this.T.skymorn:this.T[this.wx.sky];this.mSky.uniforms.uYaw.value=sunYaw;this.u.uSnow.value=this.wx.snow;this.flakes.visible=!!this.wx.snow;this.setTime(0,true)}
 setTime(t,force){
  this.tod=t;const w=this.wx,k=this.evening?1-t:t,el=this.lowSun||(.40+.34*k),s=this.u.uSun.value.set(Math.sin(this.sunYaw)*Math.cos(el),Math.sin(el),-Math.cos(this.sunYaw)*Math.cos(el));
  // full daylight all day: a steady sun, blue air and little haze, or flat light under cloud
  const grey=w.sky!=='skydawn',c=this.u.uSunC.value.setRGB(1,grey?.97:.86,grey?.93:.66).multiplyScalar(w.sun*(grey?1:.92+.08*k)),sky=this.mSky.uniforms,F=this.u;
  this.sun.color.setRGB(1,grey?.97:.80-.10*(1-k),grey?.93:.60-.16*(1-k)).multiplyScalar(w.sun*(grey?1:.95));this.sun.intensity=1;this.grade=0;
  if(grey){const L=.40+.60*ss(0,.45,k);sky.uTint.value.setRGB(1,1,1);sky.uK.value=.95*L;F.uFogC.value.setRGB(.51,.555,.58).multiplyScalar(L*.95);F.uFogS.value.copy(F.uFogC.value);F.uFog.value.set(w.fog,w.mist*(1-.65*k)).multiplyScalar(.7)}
  else{sky.uTint.value.setRGB(1,1,1);sky.uK.value=.80;F.uFogC.value.setRGB(.40,.44,.47);F.uFogS.value.setRGB(.92,.70,.46);F.uFog.value.set(Math.max(w.fog,.0007),w.mist*.10)}
  this.uAmbT.value.copy(this.u.uFogC.value).multiplyScalar(w.amb*1.25);
  this.air0={c:this.u.uFogC.value.clone(),s:this.u.uFogS.value.clone(),f:this.u.uFog.value.clone()};
  this.expo=w.expo*(grey?2.4:1.7);
  if(force||Math.abs((this.envT??9)-k)>.12){this.envT=k;this.envG.color.setRGB(.13,.105,.08).multiplyScalar(w.snow?4:1);const ut=this.mSky.uniforms.uTint.value,u0=ut.clone();ut.multiply(grey?new THREE.Color(1.04,1,.95):new THREE.Color(.84,1.06,.98));const e=this.pm.fromScene(this.envScene,0,1,900);ut.copy(u0);this.scene.environment=e.texture;this.envRT?.dispose();this.envRT=e;this.scene.environmentIntensity=w.amb*1.25;this.shadowAt.set(1e9,0,0)}
 }
 // seen from the seat: a little mist between the trees ahead, k 0 to 1, and back to the morning's own air on foot
 haze(k){const F=this.u,A=this.air0;if(!A)return;const g=(A.c.r+A.c.g+A.c.b)/3,t=this.hz??=new THREE.Color();F.uFogC.value.copy(A.c).lerp(t.setRGB(g*1.03,g*1.08,g*1.06),k*.7);F.uFogS.value.copy(A.s).lerp(t.setRGB(.74,.75,.70),k*.55);F.uFog.value.set(A.f.x+(Math.max(A.f.x,.0030)-A.f.x)*k,A.f.y+(Math.max(A.f.y,.0085)-A.f.y)*k)}
 shadowFocus(p,r){ // re-aim the shadow map at what is being looked at
  if(this.shadowAt.distanceToSquared(p)<r*r*.03&&Math.abs(this.shadowR-r)<r*.2&&!this.dyn){return}
  this.shadowAt.copy(p);this.shadowR=r;const c=this.sun.shadow.camera;c.left=c.bottom=-r;c.right=c.top=r;c.near=1;c.far=260;c.updateProjectionMatrix();
  const tx=2*r/this.q.shadow,s=this.u.uSun.value;this.sun.target.position.set(Math.round(p.x/tx)*tx,p.y,Math.round(p.z/tx)*tx);this.sun.position.copy(this.sun.target.position).addScaledVector(s,130);this.sun.target.updateMatrixWorld();this.r.shadowMap.needsUpdate=true}
 // ---------- post
 initPost(){
  const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));this.fs=new THREE.Mesh(tri);this.fs.frustumCulled=false;this.fsS=new THREE.Scene();this.fsS.add(this.fs);this.fsC=new THREE.Camera();
  const vs='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  this.mBright=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},px:{value:new THREE.Vector2()}},vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px;vec3 s=texture2D(t,v+o).rgb;if(!(s.r>=0.&&s.r<1e4&&s.g>=0.&&s.g<1e4&&s.b>=0.&&s.b<1e4))s=vec3(0.);s=min(s,vec3(6.));c+=s*smoothstep(.75,1.6,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}'});
  this.mBlur=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:vs,fragmentShader:'varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;for(int i=1;i<6;i++){float f=float(i);float w=.16*exp(-f*f*.09);c+=(texture2D(t,v+d*f).rgb+texture2D(t,v-d*f).rgb)*w;}gl_FragColor=vec4(c,1.);}'});
  this.mRay=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:null},z:{value:null},sun:{value:new THREE.Vector2()},asp:{value:1},one:{value:1}},vertexShader:vs,fragmentShader:`varying vec2 v;uniform sampler2D t,z;uniform vec2 sun;uniform float asp,one;void main(){vec2 d=(sun-v)*(one>.5?.62:.10);float l=length(d);d*=min(1.,.62/max(l,.001));vec3 c=vec3(0.);float w=0.;for(int i=0;i<12;i++){float f=(float(i)+.5)/12.;vec2 u=v+d*f;float k=1.-f*.55;
     vec3 s;if(one>.5){float o=step(.99995,texture2D(z,u).r);vec2 e=(u-sun)*vec2(asp,1.);s=min(texture2D(t,u).rgb,vec3(1.4))*o*(.25+exp(-dot(e,e)*5.));}else s=texture2D(t,u).rgb;c+=s*k;w+=k;}gl_FragColor=vec4(c/w,1.);}`});
  this.mFinal=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,defines:{TAPS:this.q.taps},uniforms:{ry:{value:null},rk:{value:0},grade:{value:0},t:{value:null},b:{value:null},z:{value:null},res:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2()},focus:{value:60},coc:{value:0},expo:{value:1},scope:{value:0},asp:{value:1},sway:{value:new THREE.Vector2()},time:{value:0},flash:{value:0},night:{value:0},rad:{value:.46},rush:{value:0}},vertexShader:vs,
   fragmentShader:`varying vec2 v;uniform sampler2D t,b,z,ry;uniform float rk,grade;uniform vec2 res,nf,sway;uniform float focus,coc,expo,scope,asp,time,flash,night,rad,rush;
    float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
    float cc(float d){return clamp(abs(1./focus-1./d)*coc,0.,1.);}
    vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
    void main(){vec2 u=v;vec2 q=(v-.5)*vec2(asp,1.);float r=length(q)/rad;if(scope>.5&&asp<1.)r=length(q/asp)/rad;
     if(scope>.5){u=.5+(v-.5)*(1.+.035*r*r);}
     vec3 c;
     #if TAPS>0
     if(coc>0.){float d0=lin(texture2D(z,u).r),c0=cc(d0);vec3 s=texture2D(t,u).rgb;float w=1.;float R=16.*res.y/900.;
      for(int i=0;i<TAPS;i++){float f=float(i)+.5;float a=f*2.39996,rr=sqrt(f/float(TAPS))*R;vec2 o=u+vec2(cos(a),sin(a))*rr/res;float dd=lin(texture2D(z,o).r),ci=cc(dd);float k=step(rr,(dd<d0?ci:min(ci,c0))*R+.6);s+=min(texture2D(t,o).rgb,vec3(4.))*k;w+=k;}
      c=s/w;}else
     #endif
     c=texture2D(t,u).rgb;
     // speed from the seat: the edges stream past, while the trail ahead and the machine under you stay sharp
     float zd=rush>0.?lin(texture2D(z,u).r):0.;if(zd>1.7){vec2 e=u-vec2(.5,.62);float m=smoothstep(.16,.62,length(e*vec2(min(asp,1.6),1.)))*rush*smoothstep(1.7,4.5,zd);if(m>.02){vec3 s=min(c,vec3(4.));float w=1.,j=fract(sin(dot(u*res,vec2(12.9898,78.233)))*43758.5453);for(int i=0;i<7;i++){vec2 o=u-e*m*.055*(float(i)+j)/7.;float k=step(1.7,lin(texture2D(z,o).r));s+=min(texture2D(t,o).rgb,vec3(4.))*k;w+=k;}c=s/w;}}
     if(scope>.5){vec2 e=(u-.5)*.0016*r*r;c.r=mix(c.r,texture2D(t,u+e).r,.8);c.b=mix(c.b,texture2D(t,u-e).b,.8);}
     c+=texture2D(b,u).rgb*.10;if(rk>0.)c+=texture2D(ry,u).rgb*rk;c*=expo;c=aces(c);
     float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.04);c=mix(c,c*c*(3.-2.*c),.42);
     c*=mix(vec3(.955,1.005,.985),vec3(1.03,1.,.95),smoothstep(.1,.8,l));
     if(grade>0.){float m=dot(c,vec3(.3,.59,.11));vec3 w=mix(vec3(m),c,.66)*mix(vec3(1.02,.98,.93),vec3(1.05,.99,.89),smoothstep(0.,.7,m));c=mix(c,mix(w,w*w*(3.-2.*w),.30),grade);}
     float vg=scope>.5?1.:1.-.30*smoothstep(.45,1.15,length((v-.5)*vec2(min(asp,1.6),1.))*1.35);c*=vg;
     if(scope>.5)c=mix(c,smoothstep(.02,.84,c),.38);
     if(night>.5){l=pow(l,.75)*1.25;c=vec3(l*.95,l,l*.97);}
     c=pow(max(c,0.),vec3(1./2.2));float g=fract(sin(dot(v*res+fract(time)*91.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.016*(1.-l*.5);
     if(scope>.5){float rs=length(q+sway)/rad;if(asp<1.)rs=length((q)/asp+sway)/rad;float e=1.-smoothstep(.965,1.,r);e*=1.-smoothstep(.90,1.03,rs)*.97;c*=e;}
     c=mix(c,vec3(1.,.93,.8),flash);gl_FragColor=vec4(c,1.);}`});
 }
 resize(w,h,dpr){this.r.setPixelRatio(1);const W=Math.round(w*dpr),H=Math.round(h*dpr);this.r.setSize(W,H,false);this.W=W;this.H=H;this.rt?.dispose();this.rt?.depthTexture?.dispose();
  this.rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:this.q.msaa,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});
  const bw=Math.max(2,W>>2),bh=Math.max(2,H>>2);this.b1?.dispose();this.b2?.dispose();this.b1=new THREE.WebGLRenderTarget(bw,bh,{type:THREE.HalfFloatType});this.b2=this.b1.clone();this.b3?.dispose();this.b3=this.b1.clone();
  this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.mFinal.uniforms.res.value.set(W,H);this.mFinal.uniforms.asp.value=w/h;this.flakes&&(this.flakes.material.uniforms.uPx.value=H*.5)}
 pass(m,to){this.fs.material=m;this.r.setRenderTarget(to);this.r.render(this.fsS,this.fsC)}
 render(dt){
  this.u.uTime.value+=dt;const r=this.r,F=this.mFinal.uniforms;this.flakes.material.uniforms.uC.value.copy(this.cam.position);
  r.setRenderTarget(this.rt);r.render(this.scene,this.cam);
  this.mBright.uniforms.t.value=this.rt.texture;this.mBright.uniforms.px.value.set(1/this.W,1/this.H);this.pass(this.mBright,this.b1);
  for(let i=0;i<2;i++){const k=1+i*2.2;this.mBlur.uniforms.t.value=this.b1.texture;this.mBlur.uniforms.d.value.set(k/this.b1.width,0);this.pass(this.mBlur,this.b2);this.mBlur.uniforms.t.value=this.b2.texture;this.mBlur.uniforms.d.value.set(0,k/this.b1.height);this.pass(this.mBlur,this.b1)}
  F.rk.value=0;F.grade.value=(this.grade||0)*(F.scope.value>.5?.55:1);if(this.rays){const p=this.sunP??=new V3();p.copy(this.u.uSun.value).multiplyScalar(500).add(this.cam.position);const fw=this.cam.getWorldDirection(this.sunF??=new V3()).dot(this.u.uSun.value);if(fw>.2){p.project(this.cam);const m=this.mRay.uniforms;m.sun.value.set(p.x*.5+.5,p.y*.5+.5);m.asp.value=this.W/this.H;m.z.value=this.rt.depthTexture;m.t.value=this.rt.texture;m.one.value=1;this.pass(this.mRay,this.b2);m.t.value=this.b2.texture;m.one.value=0;this.pass(this.mRay,this.b3);for(const[t,o,x,y]of[[this.b3,this.b2,2.2/this.b1.width,0],[this.b2,this.b3,0,2.2/this.b1.height]]){this.mBlur.uniforms.t.value=t.texture;this.mBlur.uniforms.d.value.set(x,y);this.pass(this.mBlur,o)}F.ry.value=this.b3.texture;F.rk.value=this.rays*ss(.2,.7,fw)*ss(3.5,1.2,Math.hypot(p.x,p.y))}}
  F.t.value=this.rt.texture;F.b.value=this.b1.texture;F.z.value=this.rt.depthTexture;F.nf.value.set(this.cam.near,this.cam.far);F.expo.value=this.expo*(this.expoK||1)*(1);F.time.value=this.u.uTime.value%10;
  this.pass(this.mFinal,this.outRT||null);
 }
 // small picture of the current view, for trail cameras and trophies
 snap(w,h,night){const rt=new THREE.WebGLRenderTarget(w,h);const F=this.mFinal.uniforms,a=this.cam.aspect,as=F.asp.value,sc=F.scope.value;this.cam.aspect=w/h;this.cam.updateProjectionMatrix();F.asp.value=w/h;F.scope.value=0;F.night.value=night?1:0;this.outRT=rt;this.render(0);this.outRT=null;F.night.value=0;F.scope.value=sc;F.asp.value=as;this.cam.aspect=a;this.cam.updateProjectionMatrix();
  const b=new Uint8Array(w*h*4);this.r.readRenderTargetPixels(rt,0,0,w,h,b);rt.dispose();const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h);for(let y=0;y<h;y++)im.data.set(b.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);x.putImageData(im,0,0);return c.toDataURL('image/jpeg',.82)}
}
