// The camera and light for the polished stretch: sun with two shadow pictures (woods and truck), a live picture of the woods that paint and
// water reflect, soft dark in the corners (half size), sunlight hanging in the air (quarter size), and the film pass.
import * as THREE from '../lib/three.min.js?v=1';
import {FILM_PARS,FILM_BODY,filmUniforms,filmFrame} from './film.js?v=25';
const V3=THREE.Vector3;
// ---- patches to three's own shaders, made once, before any material is built
{const C=THREE.ShaderChunk;
 // the sun is dimmed by both shadow pictures; what is left of it is kept in gSun for light coming through leaves
 const shadowLine=/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap\[ i \][^;]*;/;
 if(!shadowLine.test(C.lights_fragment_begin))console.warn('shadow patch missed');
 C.lights_fragment_begin=C.lights_fragment_begin.replace(shadowLine,m=>m.replace('directLight.color *=','shd=')+`
		#if UNROLLED_LOOP_INDEX == 0 && NUM_DIR_LIGHT_SHADOWS > 1
		shd*=getShadow(directionalShadowMap[1],directionalLightShadows[1].shadowMapSize,directionalLightShadows[1].shadowIntensity,directionalLightShadows[1].shadowBias,directionalLightShadows[1].shadowRadius,vDirectionalShadowCoord[1]);
		#endif
		#if UNROLLED_LOOP_INDEX == 0
		gSun=shd;
		#endif
		directLight.color*=shd;`);
 if(!/interleavedGradientNoise\( gl_FragCoord\.xy \)/.test(C.shadowmap_pars_fragment))console.warn('noise patch missed');
 C.shadowmap_pars_fragment=C.shadowmap_pars_fragment.replace(/interleavedGradientNoise\( gl_FragCoord\.xy \)/g,'.13');/* no speckle in the shadow edges */
 C.shadowmap_pars_fragment='float gSun=1.,shd=1.;\n'+C.shadowmap_pars_fragment;
 // shiny things look into the live picture of the woods, rough ones into the blurred sky
 C.envmap_physical_pars_fragment=C.envmap_physical_pars_fragment.replace('vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {',m=>m+`
		#ifdef SURR
		if(uSurr.y>0.){vec3 rv=inverseTransformDirection(normalize(mix(reflect(-viewDir,normal),normal,roughness*roughness)),viewMatrix);float lo=clamp(roughness*7.5,0.,6.);
		 vec3 s=mix(textureLod(uCubeA,rv,lo).rgb,textureLod(uCubeB,rv,lo).rgb,uSurr.x);float sl=dot(s,vec3(.33));s*=mix(1.,.18+1.9*smoothstep(.06,.55,sl),smoothstep(.3,.08,roughness));/* deeper darks, so trunks stand out against the sky */return s*uSurr.y;}
		#endif`).replace('vec3 getIBLIrradiance( const in vec3 normal ) {',m=>m+`
		#ifdef SURR
		return vec3(0.);// the soft light is the hemisphere's
		#endif`)}
// air: thin haze, thicker low down, glowing towards the sun
export const AIR=`uniform vec3 uSun,uFogC,uFogS,uSunC;uniform vec4 uFog;
 vec4 air(vec3 wd,float d){float y0=cameraPosition.y-uFog.z,dy=wd.y*d*.09,a=exp(-max(y0,0.)*.09);float m=a*(abs(dy)<.01?1.:(1.-exp(-min(max(dy,-1.),20.)))/max(dy,-1.));
  float f=1.-exp(-d*(uFog.x+uFog.y*m)-pow(d*uFog.w,3.));float g=max(dot(wd,uSun),0.);return vec4(mix(uFogC,uFogS,pow(g,5.)*.62+pow(g,24.)*.38),f);}`;
export class Stage{
 constructor(canvas,q){this.q=q;if(!q.phone)THREE.ShaderChunk.shadowmap_pars_fragment=THREE.ShaderChunk.shadowmap_pars_fragment.replace('#define FILM_TAPS 8','#define FILM_TAPS 12');const r=this.r=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;r.toneMapping=THREE.NoToneMapping;r.info.autoReset=false;
  this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(50,1,.06,700);
  this.u={uTime:{value:0},uWind:{value:new THREE.Vector2(.6,.25)},uSun:{value:new V3(0,.5,-1)},uSunC:{value:new THREE.Color()},uFogC:{value:new THREE.Color()},uFogS:{value:new THREE.Color()},uFog:{value:new THREE.Vector4(.0012,.0075,0,.0062)},uSnow:{value:0},
   uCubeA:{value:null},uCubeB:{value:null},uSurr:{value:new THREE.Vector2(0,0)},uTruck:{value:new THREE.Vector4(0,0,0,1)},uTruckY:{value:0},uTs:{value:new THREE.Vector2(2.1,.6)},
   // uLift: how much sky light reaches the ground where the sun does not. uSkyL: that light's color. uFeet: animals close by, for the soft dark under them
   uLift:{value:0},uSkyL:{value:new THREE.Color()},uFeet:{value:[...Array(8)].map(()=>new THREE.Vector4(1e5,1e5,1,0))},uFeetN:{value:0}};
  const L=this.sun=new THREE.DirectionalLight(0xffffff,1),D=this.sun2=new THREE.DirectionalLight(0,1);
  for(const[l,s,bias,nb,rad]of[[L,q.shadow,-.0007,.04,1.6],[D,q.shadow2,-.0008,.02,1.8]]){l.castShadow=true;l.shadow.mapSize.set(s,s);l.shadow.bias=bias;l.shadow.normalBias=nb;l.shadow.radius=rad;l.shadow.autoUpdate=false;l.layers.enable(1);this.scene.add(l,l.target)}
  this.hemi=new THREE.HemisphereLight(0xffffff,0x443322,1);this.hemi.layers.enable(1);this.scene.add(this.hemi);
  this.filmOn=false;this.ride=null;this.movers=[];this.still=[];this.shAt=new V3(1e9,0,0);this.post()}
 atm(m,o={}){const u=this.u,prev=m.onBeforeCompile;m.fog=false;
  m.onBeforeCompile=(s,r)=>{Object.assign(s.uniforms,u,o.uniforms||{});let v=s.vertexShader,f=s.fragmentShader;
   v=v.replace('#include <common>','#include <common>\nvarying vec3 vFV;uniform float uTime;uniform vec2 uWind;\n'+(o.vh||'')).replace('#include <fog_vertex>','vFV=mvPosition.xyz;');
   if(o.v)v=v.replace('#include <begin_vertex>','#include <begin_vertex>\n'+o.v);if(o.vn)v=v.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+o.vn);
   f=f.replace('#include <common>','#define SURR\n#include <common>\nvarying vec3 vFV;uniform float uTime,uSnow;uniform samplerCube uCubeA,uCubeB;uniform vec2 uSurr;\n'+AIR+'\n'+(o.fh||'')).replace('#include <fog_fragment>','{float d=length(vFV);vec4 a=air((vFV/d)*mat3(viewMatrix),d);gl_FragColor.rgb=mix(gl_FragColor.rgb,a.rgb,a.a'+(o.air?'*'+o.air:'')+');'+(o.air?'gl_FragColor.rgb*=1.-.45*smoothstep(18.,55.,d);':'')+'}');
   if(o.f)f=f.replace('#include <map_fragment>',o.f);if(o.fr)f=f.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+o.fr);if(o.fn)f=f.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+o.fn);
   if(o.fe)f=f.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+o.fe);if(o.spec!==undefined)f=f.replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n{float sk='+o.spec+';material.specularColor*=sk;material.specularF90*=sk;}');
   if(o.fl)f=f.replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+o.fl);if(o.flat)f=f.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;');
   s.vertexShader=v;s.fragmentShader=f;f=f.replace('#include <opaque_fragment>','if(!(outgoingLight.r>=0.&&outgoingLight.r<1e4&&outgoingLight.g>=0.&&outgoingLight.g<1e4&&outgoingLight.b>=0.&&outgoingLight.b<1e4))outgoingLight=vec3(0.);\n#include <opaque_fragment>');s.fragmentShader=f;if(prev)prev(s,r)};
  m.customProgramCacheKey=()=>(o.key||'a')+(o.v||'').length+(o.f||'').length;return m}
 tex(url,o={}){return new Promise((ok,no)=>new THREE.TextureLoader().load(url,t=>{t.colorSpace=o.linear?THREE.NoColorSpace:THREE.SRGBColorSpace;if(o.rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;if(o.mir)t.wrapS=THREE.MirroredRepeatWrapping;t.anisotropy=o.an??this.q.aniso;ok(t)},undefined,()=>no(new Error('Could not load '+url))))}
 // the sky picture, the sun, and the first blurred surroundings
 sky(tex,yaw,el){const U=this.u,s=U.uSun.value.set(Math.sin(yaw)*Math.cos(el),Math.sin(el),-Math.cos(yaw)*Math.cos(el)),c=U.uSunC.value;c.setRGB(1,.80,.53).multiplyScalar(6.6);this.sun.color.copy(c);
  U.uFogC.value.setRGB(.165,.215,.225);U.uFogS.value.setRGB(1.05,.80,.50);this.hemi.color.setRGB(.60,.74,.86);this.hemi.groundColor.setRGB(.20,.155,.10);this.hemi.intensity=1.25;
  const m=this.mSky=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{...U,t:{value:tex},uYaw:{value:yaw},uTint:{value:new THREE.Color(1,1,1)}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
   fragmentShader:'varying vec3 d;uniform sampler2D t;uniform float uYaw;uniform vec3 uTint;'+AIR+`void main(){vec3 v=normalize(d);float a=(atan(v.x,-v.z)-uYaw)/3.14159265;a=a-2.*floor(a*.5+.5);float e=asin(clamp(v.y,-1.,1.));vec3 c=textureLod(t,vec2(a+.5,clamp(pow(max(e,0.)/1.35,.8),.004,.985)),0.).rgb;c=mix(c,textureLod(t,vec2(.5,.93),4.).rgb,smoothstep(.75,1.3,e))*vec3(.92,1.,1.04)*1.15*uTint;
    float s=max(dot(v,uSun),0.);c+=uSunC*(pow(s,1200.)*7.+pow(s,90.)*.16+pow(s,10.)*.05);vec4 q=air(v,e>.02?min(260.,26./max(v.y,.02)):260.);c=mix(c,q.rgb,q.a);gl_FragColor=vec4(c,1.);}`});
  this.dome=new THREE.Mesh(new THREE.SphereGeometry(500,40,20),m);this.dome.frustumCulled=false;this.dome.renderOrder=-9;this.dome.layers.enableAll();this.scene.add(this.dome)}
 // what paint and water see: a small picture of the woods in all six directions, taken a side at a time, then faded over
 surround(size){{/* three only asks for reflections when a scene has surroundings; this blank set opens that door, and the live picture answers */const g=new THREE.PMREMGenerator(this.r),e=new THREE.Scene();e.background=new THREE.Color(.02,.025,.02);this.scene.environment=g.fromScene(e,0,.1,10).texture;g.dispose()}const mk=()=>{const t=new THREE.WebGLCubeRenderTarget(size,{type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter});t.texture.generateMipmaps=false;return t};this.cA=mk();this.cB=mk();this.cc=new THREE.CubeCamera(.3,300,this.cA);this.cc.coordinateSystem=this.r.coordinateSystem;this.cc.updateCoordinateSystem();for(const c of this.cc.children){c.layers.set(1)}this.face=0;this.mixT=1;this.u.uCubeA.value=this.cA.texture;this.u.uCubeB.value=this.cB.texture;this.u.uSurr.value.set(1,0)}
 // one side of the picture. The woods' shadow picture is refreshed here too, because this camera sees every tree and not just those ahead
 oneFace(at,sh){const r=this.r,i=this.face,t=this.cA,vis=this.movers.map(o=>o.visible);if(i===0)this.cc.position.copy(at);this.cc.updateMatrixWorld(true);if(sh){this.sun.shadow.needsUpdate=true;for(const o of this.casters||[])o.castShadow=true;}this.movers.forEach(o=>o.visible=false);
  const keep=this.u.uCubeB.value,ka=this.u.uCubeA.value;this.u.uCubeA.value=this.u.uCubeB.value=this.cB.texture;t.texture.generateMipmaps=i===5;this.lite?.(true);r.setRenderTarget(t,i);r.render(this.scene,this.cc.children[i]);this.lite?.(false);r.setRenderTarget(null);this.u.uCubeA.value=ka;this.u.uCubeB.value=keep;this.movers.forEach((o,j)=>o.visible=vis[j]);this.sun.shadow.needsUpdate=false;for(const o of this.casters||[])o.castShadow=false;this.face=(i+1)%6;return this.face===0}
 capture(at,dt,sh,every=1){const s=this.u.uSurr.value;if(this.mixT<1){this.mixT=Math.min(1,this.mixT+dt/.35);s.x=1-this.mixT;if(sh)this.shadowOnly(at);return}if(sh){this.shadowOnly(at);return}if((this.fc=(this.fc||0)+1)%every===0)if(this.oneFace(at,sh)){[this.cA,this.cB]=[this.cB,this.cA];/* new picture is now B */this.u.uCubeA.value=this.cB.texture;this.u.uCubeB.value=this.cA.texture;s.x=1;this.mixT=0}}
 shadowOnly(at){const f=this.face,p=this.cc.position.clone();if(!this.tiny)this.tiny=new THREE.WebGLRenderTarget(4,4);const vis=this.movers.map(o=>o.visible);this.movers.forEach(o=>o.visible=false);this.sun.shadow.needsUpdate=true;for(const o of this.casters||[])o.castShadow=true;const c=this.eye0??=(()=>{const c=new THREE.PerspectiveCamera(1,1,.1,.2);c.layers.set(1);return c})();c.position.copy(at);c.lookAt(at.x,at.y+9,at.z+.1);c.updateMatrixWorld();this.r.setRenderTarget(this.tiny);this.r.render(this.scene,c);this.r.setRenderTarget(null);this.movers.forEach((o,j)=>o.visible=vis[j]);this.sun.shadow.needsUpdate=false;for(const o of this.casters||[])o.castShadow=false}
 fill(at,c=at){this.face=0;this.sunAt(c,true);this.shadowOnly(at);this.u.uSurr.value.set(1,0);for(let k=0;k<2;k++){for(let i=0;i<6;i++)this.oneFace(at,false);[this.cA,this.cB]=[this.cB,this.cA];this.u.uCubeA.value=this.cB.texture;this.u.uCubeB.value=this.cA.texture;this.u.uSurr.value.set(0,1.15)}this.mixT=1;this.u.uSurr.value.x=0}
 // aim the woods' shadows; true when they have to be drawn again
 sunAt(p,force){const R=this.q.shR;if(!force&&Math.hypot(this.shAt.x-p.x,this.shAt.z-p.z)<R*(this.q.phone?.17:.12))return false;this.shAt.copy(p);this.aim(this.sun,p,R,this.q.shadow,150);return true}
 aim(l,p,R,n,far){const s=this.u.uSun.value,c=l.shadow.camera;if(c.right!==R){c.left=c.bottom=-R;c.right=c.top=R;c.near=1;c.far=far*2;c.updateProjectionMatrix()}const rt=(l._r??=new V3()).set(-s.z,0,s.x).normalize(),up=(l._u??=new V3()).crossVectors(rt,s).normalize(),t=2*R/n,a=Math.round(p.dot(rt)/t)*t-p.dot(rt),b=Math.round(p.dot(up)/t)*t-p.dot(up);l.target.position.copy(p).addScaledVector(rt,a).addScaledVector(up,b);l.position.copy(l.target.position).addScaledVector(s,far);l.target.updateMatrixWorld();l.updateMatrixWorld()}
 post(){const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));this.fs=new THREE.Mesh(tri);this.fs.frustumCulled=false;this.fsS=new THREE.Scene();this.fsS.add(this.fs);this.fsC=new THREE.Camera();
  const vs='varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',S=(fragmentShader,uniforms,defines={})=>new THREE.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:vs,fragmentShader,uniforms,defines}),tv=()=>({value:null}),v2=()=>({value:new THREE.Vector2()});
  const LIN='uniform vec2 nf;float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}';this.nf=v2();this.pj=v2();
  // soft dark in corners and under things
  this.mAO=S(`varying vec2 v;uniform sampler2D z;uniform vec2 pj,px;${LIN}
   vec3 P(vec2 u){float d=lin(textureLod(z,u,0.).r);return vec3((u*2.-1.)*pj*d,-d);}
   void main(){vec3 p=P(v);float D=-p.z;if(D>55.){gl_FragColor=vec4(1.,D,0.,1.);return;}
    vec3 a=P(v+vec2(px.x,0.))-p,b=p-P(v-vec2(px.x,0.)),c=P(v+vec2(0.,px.y))-p,d=p-P(v-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float R=.62,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;vec2 s=R/(pj*D)*.5;s*=min(1.,.09/max(s.y,1e-4));
    for(int i=0;i<TAPS;i++){float f=(float(i)+.5)/float(TAPS),t=j+float(i)*2.39996;vec3 q=P(v+vec2(cos(t),sin(t))*s*(.12+.88*f))-p;float l=length(q);o+=max(0.,dot(q,n)/max(l,.001)-.12-.004*D/max(l,.05))*smoothstep(R*1.6,R*.3,l);}
    gl_FragColor=vec4(clamp(1.-o/float(TAPS)*2.6,0.,1.),D,0.,1.);}`,{z:tv(),pj:this.pj,px:v2(),nf:this.nf},{TAPS:this.q.ao});
  this.mAOb=S('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec2 c=texture2D(t,v).rg;float s=c.r*1.5,w=1.5;for(int i=-3;i<4;i++){if(i==0)continue;vec2 q=texture2D(t,v+d*float(i)).rg;float k=exp(-abs(q.g-c.g)/(c.g*.03+.02))*(1.-abs(float(i))*.16);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}',{t:tv(),d:v2()});
  // sunlight caught in the mist between the trees, stepping from the eye through the shadow picture
  this.mVol=S(`varying vec2 v;uniform sampler2D z;uniform sampler2DShadow sm;uniform mat4 smM,cw;uniform vec2 pj;uniform float uTime;${LIN}${AIR}
   void main(){float d=lin(textureLod(z,v,0.).r);vec3 vd=vec3((v*2.-1.)*pj,-1.);float k=length(vd);vec3 wd=(cw*vec4(vd/k,0.)).xyz;float L=min(d*k,FAR);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float s=0.,st=L/float(STEPS),T=0.;for(int i=0;i<STEPS;i++){float f=(float(i)+j)*st;vec3 p=cameraPosition+wd*f;vec4 q=smM*vec4(p,1.);float h=max(0.,p.y-uFog.z),de=exp(-h*.10)*(.75+.5*sin(p.x*.21+p.z*.17+uTime*.12)*sin(p.z*.13-p.x*.07));s+=texture(sm,vec3(q.xy,q.z-.0006))*de*exp(-f*.016)*st;}
    float g=max(dot(wd,uSun),0.);float ph=.10+.34*pow(g,3.)+.95*pow(g,14.);gl_FragColor=vec4(uSunC*s*ph*.0026,d);}`,{...this.u,z:tv(),sm:tv(),smM:{value:new THREE.Matrix4()},cw:{value:new THREE.Matrix4()},pj:this.pj,nf:this.nf},{STEPS:this.q.vol,FAR:'52.'});
  this.mVolB=S('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec4 c=texture2D(t,v);vec3 s=c.rgb;float w=1.;for(int i=-3;i<4;i++){if(i==0)continue;vec4 q=texture2D(t,v+d*float(i));float k=exp(-abs(q.a-c.a)/(c.a*.25+.6))*(1.-abs(float(i))*.18);s+=q.rgb*k;w+=k;}gl_FragColor=vec4(s/w,c.a);}',{t:tv(),d:v2()});
  this.mBright=S('varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px;vec3 s=min(texture2D(t,v+o).rgb,vec3(9.));if(!(s.r>=0.))s=vec3(0.);c+=s*smoothstep(.8,2.2,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}',{t:tv(),px:v2()});
  this.mBlur=S('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;for(int i=1;i<6;i++){float f=float(i);float w=.16*exp(-f*f*.09);c+=(texture2D(t,v+d*f).rgb+texture2D(t,v-d*f).rgb)*w;}gl_FragColor=vec4(c,1.);}',{t:tv(),d:v2()});
  this.mFinal=S(`varying vec2 v;uniform sampler2D t,b,ao,vo,z;uniform vec2 res,sway;uniform float expo,asp,time,dof,on,scope,coc,flash,night,rad,rush;${LIN}${FILM_PARS}
   vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
   void main(){vec2 u=v,q=(v-.5)*vec2(asp,1.);float r=length(q)/rad;if(scope>.5){if(asp<1.)r=length(q/asp)/rad;u=.5+(v-.5)*(1.+.035*r*r);}
    vec3 c=texture2D(t,u).rgb;float d=lin(texture2D(z,u).r);
    #ifdef DOF
    if(dof>0.){float k=clamp((d-26.)/90.,0.,1.)*dof+smoothstep(2.6,1.2,d)*dof*1.3;if(k>.03){vec3 s=c;float w=1.;for(int i=0;i<10;i++){float f=float(i)+.5,a=f*2.39996,r=sqrt(f/10.)*k*5.*res.y/1080.;vec2 o=u+vec2(cos(a),sin(a))*r/res;float q=step(d*.8,lin(texture2D(z,o).r));s+=min(texture2D(t,o).rgb,vec3(5.))*q;w+=q;}c=s/w;}}
    #endif
${FILM_BODY}    // speed from the seat: the edges stream past, while the trail ahead and the machine under you stay sharp
    if(rush>0.&&mir<.5&&d>1.7){vec2 e=u-vec2(.5,.62);float m=smoothstep(.16,.62,length(e*vec2(min(asp,1.6),1.)))*rush*smoothstep(1.7,4.5,d);if(m>.02){vec3 s=min(c,vec3(4.));float w=1.,j=fract(sin(dot(u*res,vec2(12.9898,78.233)))*43758.5453);for(int i=0;i<7;i++){vec2 o=u-e*m*.055*(float(i)+j)/7.;float k=step(1.7,lin(texture2D(z,o).r));s+=min(texture2D(t,o).rgb,vec3(4.))*k;w+=k;}c=s/w;}}
    if(scope>.5){vec2 e=(u-.5)*.0016*r*r;c.r=mix(c.r,texture2D(t,u+e).r,.8);c.b=mix(c.b,texture2D(t,u-e).b,.8);}
    // the half-size shading, taken from the neighbour that is on the same surface
    float a=1.;{vec2 p=2./res;float bw=0.;a=0.;for(int i=0;i<4;i++){vec2 q=texture2D(ao,u+vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*p).rg;float k=1./(.02+abs(q.g-d)/d);a+=q.r*k;bw+=k;}a/=bw;}
    float l0=dot(c,vec3(.3,.59,.11));a=mix(1.,a,on);c*=mix(vec3(a),mix(vec3(a),vec3(1.),.55),smoothstep(.5,2.2,l0))*mix(vec3(1.),vec3(1.06,1.,.94),(1.-a)*.5);
    c+=texture2D(vo,u).rgb*on;c+=texture2D(b,u).rgb*.13;c*=expo;c=aces(c);
    float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.06);c=mix(c,c*c*(3.-2.*c),.30);c*=mix(vec3(.90,1.0,1.06),vec3(1.04,1.,.93),smoothstep(.04,.62,l));
    if(scope<.5)c*=1.-.34*smoothstep(.42,1.15,length((v-.5)*vec2(min(asp,1.7),1.))*1.3);else c=mix(c,smoothstep(.0,.86,c),.3);
    if(night>.5){l=pow(l,.75)*1.25;c=vec3(l*.95,l,l*.97);}
    c=pow(max(c,0.),vec3(1./2.2));float g=fract(sin(dot(v*res+fract(time)*91.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=g*.014*(1.-l*.5);
    if(scope>.5){float rs=length(q+sway)/rad;if(asp<1.)rs=length(q/asp+sway)/rad;float e=1.-smoothstep(.965,1.,r);e*=1.-smoothstep(.90,1.03,rs)*.97;c*=e;}
    c=mix(c,vec3(1.,.93,.8),flash);gl_FragColor=vec4(c,1.);}`,{t:tv(),b:tv(),ao:tv(),vo:tv(),z:tv(),res:v2(),sway:v2(),expo:{value:1.72},asp:{value:1},time:{value:0},dof:{value:0},on:{value:1},scope:{value:0},coc:{value:0},flash:{value:0},night:{value:0},rad:{value:.46},rush:{value:0},nf:this.nf,...filmUniforms()},{MIR:this.q.phone?4:6,MBT:this.q.phone?5:8,...(this.q.dof?{DOF:1}:{})})}
 // the film look on or off. shadows: false keeps the old even edges, for a phone that is struggling
 film(on,shadows=true){this.filmOn=on;this.sun.shadow.radius=on&&shadows?-(this.q.phone?4.6:6.2):1.6}
 resize(w,h,dpr){const W=Math.round(w*dpr),H=Math.round(h*dpr);this.r.setPixelRatio(1);this.r.setSize(W,H,false);this.W=W;this.H=H;this.rt?.depthTexture?.dispose();this.rt?.dispose();for(const k of['a1','a2','v1','v2','b1','b2'])this[k]?.dispose();
  this.rt=new THREE.WebGLRenderTarget(W,H,{type:THREE.HalfFloatType,samples:this.q.msaa,depthTexture:new THREE.DepthTexture(W,H,THREE.UnsignedIntType)});const T=(k,o={})=>new THREE.WebGLRenderTarget(Math.max(2,W/k|0),Math.max(2,H/k|0),{type:THREE.HalfFloatType,depthBuffer:false,...o});this.a1=T(2);this.a2=T(2);this.v1=T(4);this.v2=T(4);this.b1=T(4);this.b2=T(4);
  this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.mFinal.uniforms.res.value.set(W,H);this.mFinal.uniforms.asp.value=w/h}
 pass(m,to){this.fs.material=m;this.r.setRenderTarget(to);this.r.render(this.fsS,this.fsC)}
 render(dt){const r=this.r,c=this.cam,F=this.mFinal.uniforms;r.info.reset();this.u.uTime.value+=dt;
  this.sun2.shadow.needsUpdate=true;for(const o of this.casters||[])o.castShadow=false;r.setRenderTarget(this.rt);r.render(this.scene,c);this.tris=r.info.render.triangles;this.calls=r.info.render.calls;
  const z=this.rt.depthTexture,ty=Math.tan(c.fov*Math.PI/360);this.nf.value.set(c.near,c.far);this.pj.value.set(ty*c.aspect,ty);
  const A=this.mAO.uniforms;A.z.value=z;A.px.value.set(1/this.W,1/this.H);this.pass(this.mAO,this.a1);const B=this.mAOb.uniforms;B.t.value=this.a1.texture;B.d.value.set(1/this.a1.width,0);this.pass(this.mAOb,this.a2);B.t.value=this.a2.texture;B.d.value.set(0,1/this.a1.height);this.pass(this.mAOb,this.a1);
  const V=this.mVol.uniforms,sm=this.sun.shadow.map;if(sm){V.z.value=z;V.sm.value=sm.depthTexture||sm.texture;V.smM.value.copy(this.sun.shadow.matrix);V.cw.value.copy(c.matrixWorld);this.pass(this.mVol,this.v1);const G=this.mVolB.uniforms;G.t.value=this.v1.texture;G.d.value.set(1/this.v1.width,0);this.pass(this.mVolB,this.v2);G.t.value=this.v2.texture;G.d.value.set(0,1/this.v1.height);this.pass(this.mVolB,this.v1)}
  const R=this.mBright.uniforms;R.t.value=this.rt.texture;R.px.value.set(1/this.W,1/this.H);this.pass(this.mBright,this.b1);for(let i=0;i<2;i++){const k=1+i*2.2,U=this.mBlur.uniforms;U.t.value=this.b1.texture;U.d.value.set(k/this.b1.width,0);this.pass(this.mBlur,this.b2);U.t.value=this.b2.texture;U.d.value.set(0,k/this.b1.height);this.pass(this.mBlur,this.b1)}
  F.t.value=this.rt.texture;F.z.value=z;F.ao.value=this.a1.texture;F.vo.value=this.v1.texture;F.b.value=this.b1.texture;F.time.value=this.u.uTime.value%10;filmFrame(this,dt);this.pass(this.mFinal,this.outRT||null)}
}
