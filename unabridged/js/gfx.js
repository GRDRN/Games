// The painted look: watercolor washes and pen lines, drawn on an old page.
import * as T from '../lib/three.js';
import {LOOK,FS_LIT,FS_PAPER,PF_LIT,PF_OIL0,PF_OIL,PF_PAPER} from './look.js';
export {T,LOOK};const LIT=LOOK===1||LOOK===2;
export const U={ // shared by every material
  uTime:{value:0},uBoil:{value:0},uDecay:{value:0},uSun:{value:new T.Vector3(.45,.75,.4).normalize()},
  uSunAmt:{value:1},uNoise:{value:null},uShadow:{value:null},uShadowM:{value:new T.Matrix4()},uShadowOn:{value:1},
  uLamp:{value:new T.Vector4(0,0,0,0)},uLampR:{value:6},uWind:{value:.5},uHero:{value:new T.Vector3()},uRes:{value:new T.Vector2(1,1)},uTone:{value:0},uGob:{value:1}};
export const phone=matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<900;
export const Q=phone?{dpr:1.5,maxpx:1.05e6,shadow:1024,grass:.8,far:.7}:{dpr:1.5,maxpx:1.9e6,shadow:2048,grass:2.2,far:1};
export function rng(s){let a=s>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
// one tiling picture of noise: r paper fibre, g broad clouds, b middle, a fine speckle
function noiseTex(){const N=256,d=new Uint8Array(N*N*4),r=rng(7),lat=n=>{const g=new Float32Array(n*n).map(r);return(x,y)=>{x=x/N*n;y=y/N*n;const i=x|0,j=y|0;let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=(p,q)=>g[(q%n)*n+p%n];return(a(i,j)*(1-u)+a(i+1,j)*u)*(1-v)+(a(i,j+1)*(1-u)+a(i+1,j+1)*u)*v}};
  const L=[4,8,16,32,64,128].map(lat),f=[lat(256),lat(128),lat(64)];
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const o=(y*N+x)*4,w=(L[0](x,y)*8+L[1](x,y)*4+L[2](x,y)*2+L[3](x,y))/15,m=(L[2](x,y)*4+L[3](x,y)*2+L[4](x,y)*1.4+L[5](x,y))/8.4;
    d[o]=255*(f[0](x,y)*.45+f[1](x,y)*.35+f[2](x,y)*.2);d[o+1]=255*Math.min(1,Math.max(0,(w-.5)*1.9+.5));d[o+2]=255*Math.min(1,Math.max(0,(m-.5)*1.8+.5));d[o+3]=255*r()}
  const t=new T.DataTexture(d,N,N,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
U.uNoise.value=noiseTex();

const VS=`
#include <common>
#include <skinning_pars_vertex>
attribute vec3 col; attribute float ink; attribute vec2 huv;
#ifdef INST
attribute vec4 icol;
#endif
#ifdef MORPH
attribute vec3 morph;
#endif
uniform float uTime,uDecay,uWind,uId; uniform mat4 uShadowM; uniform vec3 uHero;
uniform vec4 uA; uniform vec3 uTint;
varying vec3 vN,vW,vC; varying float vInk,vId,vZ; varying vec2 vH,vUv; varying vec4 vS;
void main(){
 vUv=uv; vC=col*uTint; vInk=ink; vH=huv; vId=uId;
 #include <beginnormal_vertex>
 #include <begin_vertex>
 float ph=0.;
 #ifdef INST
  vC*=icol.rgb; ph=icol.a; vId=fract(ph*7.31+uId);
  transformed*=1.;
 #endif
 #ifdef MORPH
  transformed+=morph*uDecay;
 #endif
 #ifdef LEAF
  float al=clamp((1.15-uDecay*1.25)*1.6-ph*.6,0.,1.); transformed*=mix(.0,1.,al);
  vC=mix(vC,vec3(.62,.42,.18),clamp(uDecay*2.2-ph*.5,0.,.85));
 #endif
 #ifdef CLOTH
  { // cape: hem trails and swings. uA = lag x, lag z, step phase, step size
   float d=clamp((1.02-position.y)/.8,0.,1.); d*=d;
   transformed.x+=uA.x*d+sin(uA.z+position.z*4.)*.03*uA.w*d; transformed.z+=uA.y*d+sin(uA.z*2.+position.x*5.)*.045*uA.w*d;
   transformed.y+=length(uA.xy)*.12*d;
   transformed.xz*=1.+.03*sin(uTime*1.7+position.x*6.)*d;
  }
 #endif
 #ifdef CURL
  { // paper peeling off from one corner. uA.x = how far, 0..1
   vec2 dir=normalize(vec2(-1.,-.55)); vec2 half2=vec2(uA.y,uA.z)*.5; float ext=dot(half2,abs(dir));
   vec2 q=vec2(position.x,position.y-half2.y); float d=dot(q,dir); float c=mix(-ext-.02,ext+.6,1.-uA.x); float R=.13*uA.z+.03;
   float e=(-d)-( -ext + (1.-uA.x)*(2.*ext+.05) );
   if(e>0.){ float an=min(e/R,3.6); float rest=max(e-R*3.6,0.); float along=R*sin(an)+rest*cos(an); float lift=R*(1.-cos(an))+rest*sin(an);
     vec2 base=q+dir*e; vec2 nq=base-dir*along; transformed.xy=vec2(nq.x,nq.y+half2.y); transformed.z+=lift;
     objectNormal=normalize(vec3(-dir*sin(an),cos(an))); }
   transformed.z+=sin(position.x*3.+uTime*1.3)*.012+.02*position.y*sin(uTime*.9);
  }
 #endif
 #include <skinbase_vertex>
 #include <skinnormal_vertex>
 #include <skinning_vertex>
 vec4 w=vec4(transformed,1.); vec3 n=objectNormal;
 #ifdef USE_INSTANCING
  w=instanceMatrix*w; n=mat3(instanceMatrix)*n;
 #endif
 w=modelMatrix*w; n=normalize(mat3(modelMatrix)*n);
 #ifdef SWAY
  float sw=max(0.,position.y)*SWAY; w.x+=sin(uTime*1.3+w.x*.6+ph*6.)*sw*uWind; w.z+=cos(uTime*1.1+w.z*.5+ph*5.)*sw*uWind*.7;
  vec2 hd=w.xz-uHero.xz; float hl=length(hd); w.xz+=hd/max(hl,.05)*max(0.,.75-hl)*min(1.,position.y*2.)*.6;
 #endif
 vW=w.xyz; vN=n; vS=uShadowM*vec4(w.xyz+n*.04,1.);
 vec4 mv=viewMatrix*w; vZ=-mv.z; gl_Position=projectionMatrix*mv;
}`;
const FS=`
precision highp float; precision highp sampler2D;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
uniform sampler2D uNoise,uShadow,map; uniform vec3 uSun; uniform float uWarp,uSunAmt,uDecay,uTime,uShadowOn,uHatch,uSpace,uGlow,uTone,uBoil,uLampR,uAlpha; uniform vec4 uLamp; uniform vec2 uShPx;
varying vec3 vN,vW,vC; varying float vInk,vId,vZ; varying vec2 vH,vUv; varying vec4 vS;
float sh(){ vec3 s=vS.xyz/vS.w*.5+.5; if(uShadowOn<.5||s.x<.01||s.y<.01||s.x>.99||s.y>.99||s.z>1.) return 1.;
 float a=texture(uNoise,gl_FragCoord.xy/97.).a*6.28; vec2 r=vec2(cos(a),sin(a))*uShPx.x*1.6, q=vec2(-r.y,r.x); float z=s.z-.0018, t=0.;
 t+=step(z,texture(uShadow,s.xy+r).r)+step(z,texture(uShadow,s.xy-r).r)+step(z,texture(uShadow,s.xy+q).r)+step(z,texture(uShadow,s.xy-q).r)+step(z,texture(uShadow,s.xy).r); return t*.2; }
// pen strokes that stay on the surface but keep their spacing on the page
float pen(vec2 h,float dark,float fw){
 float l=log2(max(fw,1e-5)*uSpace); float k=floor(l), f=l-k; float r=0.;
 for(int i=0;i<2;i++){ float fr=exp2(-(k+float(i))); 
  float nz=texture(uNoise,vec2(h.x*fr*.021,h.y*fr*.035)).b; float u=h.x*fr+nz*uWarp; float c=floor(u);
  float brk=texture(uNoise,vec2(c*.137+.3,h.y*fr*.045+c*.31)).b; 
  float w=clamp(dark*1.5-brk*.85,0.,.62); float d=abs(fract(u)-.5); float aa=fw*fr*.9+.02;
  float ln=smoothstep(w*.5+aa,w*.5-aa*.2,d)*step(.02,w); r=mix(r,ln,i==0?1.-f*.0:0.)+ (i==1? ln*f*(1.-r):0.); if(i==0) r*=1.-f*.75; }
 return r; }
void main(){
 vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n;
 vec4 m=vec4(1.,1.,1.,0.);
 vec3 c=vC; float ink=vInk;
 #ifdef MAP
  m=texture(map,vUv); 
  #ifdef CUT
   if(m.a<.5) discard; c=gl_FrontFacing?m.rgb:vec3(.93,.89,.78)*(.94+.1*texture(uNoise,vUv*2.).r); ink=0.;
  #else
   c*=m.rgb; ink=max(ink,1.-m.a);
  #endif
 #endif
 float s=sh(); float nl=dot(n,uSun); 
 float wob=(texture(uNoise,vW.xz*.11+vW.y*.09).b-.5);
 float lit=smoothstep(-.12,.42,nl+wob*.45)*mix(.25,1.,s)*uSunAmt;
 float sky=.5+.5*n.y;
 vec3 ld=uLamp.xyz-vW; float la=length(ld); float lp=uLamp.w*smoothstep(uLampR,0.,la)*(.35+.65*smoothstep(-.2,.7,dot(n,ld/max(la,.01))+wob*.5));
 float tone=clamp(lit*.62+sky*.27+lp*.95+uTone,0.,1.);
 #ifdef CUT
  tone=mix(tone,1.,.75);
 #endif
 #ifdef MAP
 #ifndef CUT
  tone=max(tone,mix(.36,.52,sky)); 
 #endif
 #endif
 // wash: where light falls the paper shows through, in shade the pigment pools
 float pool=texture(uNoise,vW.xy*.17+vW.zz*.13).g;
 vec3 paper=vec3(.965,.925,.82);
 vec3 pg=c*mix(.8,1.12,pool);
 vec3 lo=pg*mix(vec3(.47,.43,.47),vec3(.73,.68,.67),sky);
 vec3 hi=mix(pg,paper,.34);
 vec3 a=mix(lo,pg,smoothstep(.08,.46,tone)); a=mix(a,hi,smoothstep(.5,.95,tone));
 a+=vec3(.95,.55,.18)*lp*.16;
 #ifdef CUT
  a=mix(a,c*(.78+.24*min(1.,tone)),.85);
 #endif
 #ifdef HATCH
  vec2 hx=vH; float fw=max(length(vec2(dFdx(hx.x),dFdy(hx.x))),1e-5); fw=min(fw,length(fwidth(vW))*3.);
  float cl=dot(c,vec3(.33)); float dk=((1.-smoothstep(.1,.78,tone))+BASEH)*uHatch*mix(1.3,.30,smoothstep(.3,.75,cl))+ink*.55; 
  #ifdef MAP
   dk*=.22;
  #endif
  if(hx.x<900.) ink=max(ink*.9,pen(hx,dk,fw)*smoothstep(60.,18.,vZ));
 #endif
 #ifdef GLOW
  a=mix(a,vC,uGlow); ink*=1.-uGlow;
 #endif
 o0=vec4(a,clamp(ink,0.,1.));
 vec3 vn=normalize((viewMatrix*vec4(n,0.)).xyz);
 #ifdef SOFT
 o1=vec4(vn.xy,-1.-vId,vZ);
 #else
 o1=vec4(vn.xy,vId,vZ);
 #endif
}`;
let idc=0;
export function paint(o={}){const d={};if(o.hatch!==0)d.HATCH=1;for(const k of['inst','morph','leaf','cloth','curl','map','cut','glow','soft','earth'])if(o[k])d[k.toUpperCase()]=1;d.BASEH=(o.base??0).toFixed(2);if(o.sway)d.SWAY=o.sway.toFixed(3);
  const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:LIT?FS_LIT:LOOK===3?FS_PAPER:FS,glslVersion:T.GLSL3,defines:d,side:o.side??(o.curl||o.double?T.DoubleSide:T.FrontSide),blending:T.NoBlending,
    uniforms:{...U,uHatch:{value:o.hatch??1},uWarp:{value:o.warp??1.6},uSpace:{value:o.space??7},uGlow:{value:o.glow??0},uId:{value:o.id??(idc=(idc+.381966)%1)},uA:{value:o.uA||new T.Vector4()},uTint:{value:new T.Color(1,1,1)},map:{value:o.map||null},uShPx:{value:new T.Vector2(1/Q.shadow,1/Q.shadow)}}});
  if(o.tint)m.uniforms.uTint.value.setRGB(...o.tint);return m}
// shadow material mirrors the moving parts of the vertex shader
const FSs=`precision highp float; uniform sampler2D map; varying vec2 vUv; out vec4 o; void main(){
#ifdef CUT
 if(texture(map,vUv).a<.5) discard;
#endif
 o=vec4(1.);}`;
export function shadowMat(m){if(m._sh)return m._sh;const d={...m.defines};delete d.HATCH;m._sh=new T.ShaderMaterial({vertexShader:VS,fragmentShader:FSs,glslVersion:T.GLSL3,defines:d,uniforms:m.uniforms,side:T.DoubleSide});return m._sh}

const PV=`varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const PF=`
precision highp float; precision highp sampler2D; varying vec2 v; out vec4 o;
uniform sampler2D c0,c1,uNoise; uniform vec2 px,asp; uniform float uBoil,uTime,uDecay,uFar,uFog0,uBleed,uBlood,uInk,uMargin,uLine,uFade,uDim,uTear; uniform vec3 uFogC,uSkyA,uSkyB; uniform vec4 uRect; uniform vec2 uSunS;
float N(vec2 p){return texture(uNoise,p).b;} float G(vec2 p){return texture(uNoise,p).g;}
void main(){
 // --- the page itself, sized in screen heights so stains do not stretch
 vec2 q=(v-.5)*asp; float fib=texture(uNoise,q*3.1).r, big=G(q*.43+.2), mid=N(q*1.1+.4);
 vec3 page=mix(vec3(.945,.895,.775),vec3(.975,.94,.85),big)*(.955+.08*fib);
 float ed=min(min(v.x,1.-v.x)*asp.x,min(v.y,1.-v.y)*asp.y);
 page*=mix(vec3(.88,.80,.66),vec3(1.),smoothstep(-.02,.16+.1*uDecay,ed+(mid-.5)*.12));
 float fox=smoothstep(.70-.13*uDecay,.80,N(q*.9+3.1)*.72+G(q*.31+.7)*.36); page=mix(page,vec3(.68,.47,.26),fox*(.10+.5*uDecay));
 // --- where the picture sits on it
 vec2 r0=uRect.xy,r1=uRect.zw; vec2 pv=(v-r0)/(r1-r0);
 float bx=min(min(v.x-r0.x,r1.x-v.x)*asp.x,min(v.y-r0.y,r1.y-v.y)*asp.y);
 float rag=(N(q*.75)-.5)*.09+(N(q*2.7)-.5)*.035+(texture(uNoise,q*7.).r-.5)*.012;
 float inside=smoothstep(0.,.010,bx-uMargin+rag*min(1.,uMargin*22.+.12)); 
 vec3 col=page; 
 if(inside>0.&&pv.x>0.&&pv.y>0.&&pv.x<1.&&pv.y<1.){
  vec2 sp=pv; vec2 sq=(pv-.5)*asp;
  vec2 wb=(vec2(N(sq*1.9+uBoil*.37),N(sq*1.9+.5+uBoil*.23))-.5)*px*3.4+(vec2(texture(uNoise,sq*5.+uBoil*.7).r,texture(uNoise,sq*5.+.3+uBoil*.51).r)-.5)*px*1.5;
  vec2 p=sp+wb;
  vec4 g=texture(c1,p); float z=g.a; vec4 a=texture(c0,p); 
  // color creeps a little past its line, and pools at its edge
  vec2 b1=(vec2(N(sq*3.3),N(sq*3.3+.4))-.5)*px*13.; vec3 bl=(texture(c0,p+b1).rgb+texture(c0,p-b1.yx).rgb+texture(c0,p+vec2(px.x*3.,-px.y*2.)).rgb)/3.;
  vec3 w=mix(a.rgb,bl,.42); w*=1.-.35*clamp(dot(abs(a.rgb-bl),vec3(.5)),0.,.4);
  float sky=step(uFar*.98,z);
  float fog=1.-exp(-max(z-uFog0,0.)/ (uFar*.16)); fog=min(fog,.93);
  // pen outline
  float lw=mix(1.15,.8,clamp(z/30.,0.,1.))*uLine*(1.+uDecay*.35)*(.65+.8*N(sq*2.3+.7)); vec2 e=px*lw;
  vec4 gl=texture(c1,p-vec2(e.x,0.)),gr=texture(c1,p+vec2(e.x,0.)),gu=texture(c1,p+vec2(0.,e.y)),gd=texture(c1,p-vec2(0.,e.y));
  float zn=min(z,min(min(gl.a,gr.a),min(gu.a,gd.a)));
  float dz=max(max(gl.a+gr.a-2.*z,gu.a+gd.a-2.*z),max(abs(gl.a-gr.a),abs(gu.a-gd.a))*.55)/zn;
  float eg=smoothstep(.045,.13,dz);
  float dn=length(gl.xy-gr.xy)+length(gu.xy-gd.xy); eg=max(eg,smoothstep(.62,1.35,dn)*.8*smoothstep(28.,8.,zn));
  float did=max(abs(gl.b-gr.b),abs(gu.b-gd.b)); eg=max(eg,step(.004,did)*step(-.5,min(min(gl.b,gr.b),min(gu.b,gd.b)))*smoothstep(.008,.03,dz+.012)*.75);
  float zid=zn<z-.02?(gl.a==zn?gl.b:gr.a==zn?gr.b:gu.a==zn?gu.b:gd.b):g.b; if(zid<-.5) eg*=mix(.42,.8,uDecay);
  float dry=smoothstep(.12,.42,N(sq*4.1+.13)+.18); eg*=mix(.45,1.,dry);
  float hat=a.a*(.72+.28*dry);
  float fgl=1.-exp(-max(zn-uFog0,0.)/(uFar*.2));
  vec3 inkc=mix(vec3(.13,.095,.075),vec3(.075,.07,.08),uDecay);
  // sky as one loose wash
  float cl=G(sq*.35+vec2(uTime*.002,0.)); float cl2=N(sq*.8+cl*.3);
  vec3 sk=mix(uSkyB,uSkyA,smoothstep(-.35,.5,sq.y+(cl-.5)*.5)); sk=mix(sk,vec3(.97,.94,.85),smoothstep(.5,.72,cl*.6+cl2*.4)*.55*(1.-uDecay*.6));
  sk*=1.-.06*smoothstep(.03,.0,abs(cl*.6+cl2*.4-.55));
  float sd=length((pv-uSunS)*asp); sk=mix(sk,vec3(.99,.93,.74),smoothstep(.42,.0,sd)*.55*(1.-uDecay));
  vec3 fc=mix(uFogC,sk,.35);
  w=mix(w,fc,fog); w=mix(w,sk,sky);
  // tone down, then drain everything but red
  float L=dot(w,vec3(.3,.56,.14)); float red=smoothstep(.10,.30,w.r-max(w.g,w.b*1.0)-.04)*step(w.g,w.r*.62);
  vec3 gy=mix(vec3(L),vec3(L)*vec3(1.05,1.,.92),.8); gy=mix(gy,gy*gy*1.15+.02,uDecay*.55);
  float dr=clamp(uDecay*1.15,0.,1.); w=mix(w,gy,dr*(1.-red)); w=mix(w,w*vec3(1.08,.72,.66),red*dr*.4);
  // granulation in the paper's tooth
  float gr2=texture(uNoise,sq*4.3).r; w*=1.-(gr2-.45)*.30*(1.-.55*L); w=mix(w,page,.05+.07*smoothstep(.55,.95,L));
  float ik=max(eg*(1.-fgl*.86),hat*(1.-fgl)); ik*=uInk; w=mix(w,inkc,clamp(ik,0.,1.)*mix(.88,.96,uDecay));
  // ink creeping in from the edge of the picture
  float dE=min(min(pv.x,1.-pv.x)*asp.x,min(pv.y,1.-pv.y)*asp.y); 
  float vein=abs(N(sq*.95+vec2(0.,uTime*.003))-.5)*2.; float ten=dE*1.7+vein*.34+(N(sq*2.2)-.5)*.16; 
  float bd=smoothstep(uBleed*1.25-.02,uBleed*1.25-.09,ten); w=mix(w,vec3(.06,.05,.055),bd*.95);
  float rm=smoothstep(uBleed*1.25+.07,uBleed*1.25-.02,ten)*step(.001,uBleed); w*=1.-.35*rm*(1.-bd);
  w=mix(w,vec3(.55,.04,.03)*(.6+.6*L),uBlood*smoothstep(.55,.0,dE+vein*.15)*.9);
  w=mix(w,vec3(.045,.038,.04),uDim);
  // tears
  float line=smoothstep(.028,.0,bx-uMargin+rag*min(1.,uMargin*22.+.12))*.45; w*=1.-line*.55;
  col=mix(page,w,inside);
 }
 // tears bite in from the rim; their depth is read along the rim, so no loose holes
 vec2 hs=asp*.5; vec2 dd=hs-abs(q); vec2 eq=dd.x<dd.y?vec2(sign(q.x)*hs.x,q.y):vec2(q.x,sign(q.y)*hs.y);
 float tn=mix(G(eq*1.15+.37),N(eq*.6+.8),.45); float dp=uTear*(smoothstep(.47,.72,tn)*.15+(N(eq*1.3+.2)-.4)*.03)+(uTear>0.?(texture(uNoise,q*3.).r-.5)*.006*min(1.,uTear*4.):0.);
 float tr=min(dd.x,dd.y)-dp, on=step(.001,uTear);
 float rim=smoothstep(.013,.006,tr+(texture(uNoise,q*9.).r-.5)*.008)*on;
 col=mix(col,vec3(.90,.84,.71),rim*.85); col*=1.-.22*on*smoothstep(.05,.012,tr);
 col=mix(col,vec3(.05,.042,.04),on*smoothstep(.0015,-.0015,tr));
 col=mix(col,vec3(.05,.042,.04),uFade);
 o=vec4(col,1.);
}`;
export class Painter{
  constructor(canvas){const r=this.r=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.__manual});r.outputColorSpace=T.LinearSRGBColorSpace;r.toneMapping=T.NoToneMapping;r.autoClear=false;r.info.autoReset=false;
    this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(50,1,.08,260);this.far=95;
    const rt=this.rt=new T.WebGLRenderTarget(4,4,{count:2,depthBuffer:true,generateMipmaps:false});rt.textures[1].type=T.HalfFloatType;if(LIT){rt.textures[0].type=T.HalfFloatType;rt.textures[0].generateMipmaps=true;rt.textures[0].minFilter=T.LinearMipmapLinearFilter}rt.textures[1].minFilter=rt.textures[1].magFilter=T.NearestFilter;for(const t of rt.textures)t.colorSpace=T.NoColorSpace;
    const S=Q.shadow;this.srt=new T.WebGLRenderTarget(S,S,{depthTexture:new T.DepthTexture(S,S,T.UnsignedIntType)});this.srt.depthTexture.minFilter=this.srt.depthTexture.magFilter=T.NearestFilter;U.uShadow.value=this.srt.depthTexture;
    this.sc=new T.OrthographicCamera(-1,1,1,-1,1,90);this.shR=17;this.scale=1;
    const V=T.Vector3;this.p={c0:{value:rt.textures[0]},c1:{value:rt.textures[1]},px:{value:new T.Vector2()},asp:{value:new T.Vector2(1,1)},uFar:{value:this.far},uFog0:{value:9},uBleed:{value:0},uBlood:{value:0},uInk:{value:1},uMargin:{value:.02},uLine:{value:1.2},uFade:{value:0},uDim:{value:0},uTear:{value:0},uFogC:{value:new V(.90,.87,.74)},uSkyA:{value:new V(.74,.80,.76)},uSkyB:{value:new V(.95,.89,.72)},uRect:{value:new T.Vector4(0,0,1,1)},uSunS:{value:new T.Vector2(.7,.8)},uNoise:U.uNoise,uBoil:U.uBoil,uTime:U.uTime,uDecay:U.uDecay,uShadow:U.uShadow,uShadowM:U.uShadowM,uSun:U.uSun,uIVP:{value:new T.Matrix4()},uCam:{value:new V()},uInd:{value:0},uGob:U.uGob};
    this.pm=new T.ShaderMaterial({vertexShader:PV,fragmentShader:LOOK===1?PF_LIT:LOOK===2?PF_OIL0:LOOK===3?PF_PAPER:PF,glslVersion:T.GLSL3,uniforms:this.p,depthTest:false,depthWrite:false});this.ps=new T.Scene();const m=new T.Mesh(new T.PlaneGeometry(2,2),this.pm);m.frustumCulled=false;this.ps.add(m);this.pc=new T.OrthographicCamera(-1,1,1,-1,0,1);if(LOOK===2){this.o=new T.WebGLRenderTarget(4,4);this.o.texture.colorSpace=T.NoColorSpace;this.om=new T.ShaderMaterial({vertexShader:PV,fragmentShader:PF_OIL,glslVersion:T.GLSL3,depthTest:false,depthWrite:false,uniforms:{cc:{value:this.o.texture},c1:this.p.c1,uNoise:U.uNoise,px:{value:new T.Vector2()},asp:this.p.asp,uRect:this.p.uRect}})}}
  size(w,h){let d=Math.min(devicePixelRatio||1,Q.dpr)*this.scale;d=Math.min(d,Math.sqrt(Q.maxpx/(w*h)));this.r.setPixelRatio(d);this.r.setSize(w,h,false);this.w=w;this.h=h;this.d=d;this.fit()}
  fit(){const R=this.p.uRect.value,pw=Math.max(8,Math.round(this.w*(R.z-R.x)*this.d)),ph=Math.max(8,Math.round(this.h*(R.w-R.y)*this.d));if(this.rt.width!==pw||this.rt.height!==ph)this.rt.setSize(pw,ph);this.p.px.value.set(1/pw,1/ph);this.p.asp.value.set(this.w/this.h,1);this.cam.aspect=(this.w*(R.z-R.x))/(this.h*(R.w-R.y));this.cam.updateProjectionMatrix();this.p.uLine.value=Math.max(1,ph/620)*1.05}
  render(focus){const r=this.r;r.info.reset();const s=this.scene;s.updateMatrixWorld();this.cam.updateMatrixWorld();
    if(U.uShadowOn.value>.5&&!(phone&&!window.__manual&&(this.n=(this.n||0)+1)%2)){const c=this.sc,R=this.shR,su=U.uSun.value;c.left=c.bottom=-R;c.right=c.top=R;const g=R*2/64,f=focus;c.position.set(Math.round(f.x/g)*g,Math.round(f.y/g)*g,Math.round(f.z/g)*g).addScaledVector(su,42);c.up.set(0,1,0);c.lookAt(c.position.x-su.x,c.position.y-su.y,c.position.z-su.z);c.updateMatrixWorld();c.updateProjectionMatrix();
      U.uShadowM.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);const sw=[],hid=[];s.traverseVisible(o=>{if(o.isMesh){if(o.userData.noShadow)hid.push(o);else{sw.push(o,o.material);o.material=shadowMat(o.material)}}});for(const o of hid)o.visible=false;
      const sv=U.uShadow.value;U.uShadow.value=null;r.setRenderTarget(this.srt);r.clear();r.render(s,c);U.uShadow.value=sv;for(let i=0;i<sw.length;i+=2)sw[i].material=sw[i+1];for(const o of hid)o.visible=true}
    r.setRenderTarget(this.rt);r.setClearColor(0xffffff,0);const gl=r.getContext();r.clear(true,true,true);r.state.buffers.depth.setMask(true);gl.clearBufferfv(gl.COLOR,1,[0,0,0,this.far]);r.render(s,this.cam);
    this.p.uIVP.value.multiplyMatrices(this.cam.projectionMatrix,this.cam.matrixWorldInverse).invert();this.p.uCam.value.copy(this.cam.position);
    if(this.o){const w=r.domElement.width,h=r.domElement.height;if(this.o.width!==w||this.o.height!==h)this.o.setSize(w,h);this.om.uniforms.px.value.set(1/w,1/h);r.setRenderTarget(this.o);r.render(this.ps,this.pc);const q=this.ps.children[0];q.material=this.om;r.setRenderTarget(null);r.render(this.ps,this.pc);q.material=this.pm}else{r.setRenderTarget(null);r.render(this.ps,this.pc)}}
}
