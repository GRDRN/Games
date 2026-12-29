// Rendering kit: model loading, one shared toy material, light looked up by place, small geometry helpers.
import * as T from './three.js';
export {T};
export const {sin,cos,PI,abs,min,max,hypot,floor,sqrt,atan2,pow}=Math;
export const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
export const damp=(a,b,k,dt)=>b+(a-b)*Math.exp(-k*dt);
export const angd=(a,b)=>{let d=(b-a)%(2*PI);return d>PI?d-2*PI:d<-PI?d+2*PI:d};
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const h2=(x,y)=>{const n=sin(x*127.1+y*311.7)*43758.5453;return n-floor(n)};
export const noise=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h2(i,j),h2(i+1,j),u),mix(h2(i,j+1),h2(i+1,j+1),u),v)};

// Shared uniforms. uSky: r = how much sky a spot on the ground sees, g = height of the ground there / 16.
export const U={uTime:{value:0},uSky:{value:null},uWind:{value:.5},uWet:{value:0},uYou:{value:new T.Vector4(0,0,0,1)},uWarm:{value:new T.Color(1,.9,.7)},uLampPos:{value:Array.from({length:4},()=>new T.Vector3(0,-99,0))},uLampCol:{value:Array.from({length:4},()=>new T.Color(0,0,0))}};
export const WX=90,WZ=70; // half size of the light map
const leafChunk=T.ShaderChunk.lights_physical_pars_fragment.replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );','float ndl0 = dot( geometryNormal, directLight.direction );\nfloat dotNL = ndl0 > 0. ? ndl0 : -ndl0 * gLeaf * .62;')
  .replaceAll('directSpecular += irradiance *','directSpecular += step(0.,ndl0) * irradiance *'); // no shine on the far side of a leaf: it blew up to white along the edges
if(leafChunk===T.ShaderChunk.lights_physical_pars_fragment)console.warn('leaf light patch did not apply');
// o: {toy, leaf, wind(glsl editing vec3 transformed; wp = world position before wind), frag(glsl after color), rough(glsl after roughness), norm, lift}
export function dress(m,o={}){
  m.onBeforeCompile=s=>{
    Object.assign(s.uniforms,U,o.u||{});
    s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
uniform float uTime,uWind;uniform vec4 uYou;varying vec3 vW;
${o.toy?'attribute vec2 mat;varying vec2 vMat;varying float vAO;':''}${o.vpre||''}`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
wp=modelMatrix*wp;
{${o.wind||''}}${o.vend||''}
${o.toy?'vMat=mat;vAO=color.a;':''}`)
    .replace('#include <beginnormal_vertex>',o.vnorm||'#include <beginnormal_vertex>')
    .replace('#include <color_vertex>',o.toy?`vColor=vec4(color.rgb*color.rgb,1.);
#ifdef USE_INSTANCING_COLOR
vColor.rgb*=instanceColor.rgb;
#endif`:'#include <color_vertex>')
    .replace('#include <project_vertex>',`#include <project_vertex>
vec4 wq=vec4(transformed,1.);
#ifdef USE_INSTANCING
wq=instanceMatrix*wq;
#endif
vW=(modelMatrix*wq).xyz;`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D uSky;uniform float uTime,uWet;uniform vec4 uYou;uniform vec3 uWarm;uniform vec3 uLampPos[4];uniform vec3 uLampCol[4];varying vec3 vW;float gAO=1.,gLeaf=0.;
${o.toy?'varying vec2 vMat;varying float vAO;':''}${o.fpre||''}`)
    .replace('#include <lights_physical_pars_fragment>',leafChunk)
    .replace('#include <color_fragment>','#include <color_fragment>\n'+(o.plant||o.toy||o.occ?`{vec3 Y=uYou.xyz+vec3(0.,1.1,0.)-cameraPosition,p=vW-cameraPosition;float yl=length(Y),k=dot(p,Y)/yl,dd=length(p-Y*(k/yl));float a=smoothstep(.5,1.7,length(p));if(uYou.w>0.&&k<yl-${o.plant?'.55':'1.5'})a=min(a,smoothstep(.35,1.05,dd-.25*k/yl));if(a<fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*.98+.01)discard;}`:'')+'{'+(o.frag||'')+'}')
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+(o.toy?'roughnessFactor=clamp(vMat.x,.12,1.);':'')+(o.rough||''))
    .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+(o.toy&&!o.plant?'metalnessFactor=vMat.y;':''))
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(o.norm||''))
    .replace('#include <aomap_fragment>',`
vec4 sk=texture2D(uSky,vec2(vW.x/${(WX*2).toFixed(1)}+.5,vW.z/${(WZ*2).toFixed(1)}+.5));
float hi=vW.y-sk.g*16.;float seen=mix(sk.r,1.,smoothstep(-.2,${(o.lift||7).toFixed(1)},hi));
gAO*=${o.toy?'vAO':'1.'};float amb=gAO*seen;
reflectedLight.indirectDiffuse*=amb;
float sNV=saturate(dot(geometryNormal,geometryViewDir));
reflectedLight.indirectSpecular*=saturate(pow(sNV+amb,exp2(-16.*material.roughness-1.))-1.+amb)*mix(.35,1.,seen);
reflectedLight.directDiffuse*=mix(.55,1.,gAO);reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(7.))*mix(.4,1.,gAO);
vec3 nW=inverseTransformDirection(normal,viewMatrix);
for(int i=0;i<4;i++){vec3 L=uLampPos[i]-vW;float q=dot(L,L);reflectedLight.directDiffuse+=uLampCol[i]*diffuseColor.rgb*(1.-metalnessFactor*.7)*gAO*saturate(dot(nW,L/sqrt(q))*.7+.3)/(1.+q*.09)*smoothstep(500.,150.,q);}
${o.toy?'if(vMat.x>.9){float f=pow(1.-sNV,2.5);reflectedLight.indirectDiffuse+=diffuseColor.rgb*f*.5*irradiance*amb*RECIPROCAL_PI;}':''}
${o.end||''}`);
  };
  m.customProgramCacheKey=()=>JSON.stringify([o.occ,o.toy,o.leaf,o.wind,o.frag,o.rough,o.norm,o.lift,o.vpre,o.fpre,o.end,o.vnorm,o.plant]);
  return m;
}
export const toyMat=dress(new T.MeshStandardMaterial({vertexColors:true}),{toy:1});
// ---- models
const b64=(s,A)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new A(u.buffer)};
export const G={};
export async function loadModels(url,step){
  const J=await(await fetch(url)).json();let k=0;const names=Object.keys(J);
  for(const n of names){const j=J[n],g=new T.BufferGeometry,p=b64(j.p,Uint16Array),P=new Float32Array(j.n*3);
    for(let i=0;i<P.length;i++)P[i]=j.lo[i%3]+p[i]/65535*(j.hi[i%3]-j.lo[i%3]);
    g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(b64(j.q,Int16Array),3,true));
    g.setAttribute('color',new T.BufferAttribute(b64(j.c,Uint8Array),4,true));g.setAttribute('mat',new T.BufferAttribute(b64(j.m,Uint8Array),2,true));
    g.setIndex(new T.BufferAttribute(b64(j.i,j.n<65536?Uint16Array:Uint32Array),1));g.computeBoundingSphere();G[n]=g;
    if(++k%8==0){step?.(k/names.length);await new Promise(r=>setTimeout(r))}}
}
// the same small texture from three sides, for big sculpted things that have no texture coordinates
export const TRI=`vec3 triN(sampler2D t,vec3 n,float s,float k){vec3 g=normalize((vec4(n,0.)*viewMatrix).xyz),w=pow(abs(g),vec3(4.));w/=w.x+w.y+w.z;vec2 a=texture2D(t,vW.zy*s).xy*2.-1.,b=texture2D(t,vW.xz*s).xy*2.-1.,c=texture2D(t,vW.xy*s).xy*2.-1.;return normalize(n+(viewMatrix*vec4(vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,-b.y)*w.y+vec3(c.x,c.y,0.)*w.z,0.)).xyz*k);}
vec3 triC(sampler2D t,vec3 g,float s){vec3 w=pow(abs(g),vec3(4.));w/=w.x+w.y+w.z;return texture2D(t,vW.zy*s).rgb*w.x+texture2D(t,vW.xz*s).rgb*w.y+texture2D(t,vW.xy*s).rgb*w.z;}`;
export const toy=(n,cast=1)=>{const m=new T.Mesh(G[n],toyMat);m.castShadow=!!cast;m.receiveShadow=true;return m};
// plain colored geometry in the same format as the sculpted models
const lin=c=>c<=.04045?c/12.92:pow((c+.055)/1.055,2.4);
export function tint(g,hex,r=.6,m=0,ao){
  const n=g.attributes.position.count,c=new Uint8Array(n*4),q=new Uint8Array(n*2),k=[hex>>16&255,hex>>8&255,hex&255].map(v=>Math.round(sqrt(lin(v/255))*255)),P=g.attributes.position;
  for(let i=0;i<n;i++){c.set(k,i*4);c[i*4+3]=ao?cl(ao(P.getX(i),P.getY(i),P.getZ(i)))*255:255;q[i*2]=r*255;q[i*2+1]=m*255}
  g.setAttribute('color',new T.BufferAttribute(c,4,true));g.setAttribute('mat',new T.BufferAttribute(q,2,true));g.deleteAttribute('uv');g.deleteAttribute('ed');return g;
}
export function merge(gs){ // all with the same attributes
  const out=new T.BufferGeometry;let nv=0,ni=0;for(const g of gs){nv+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count}
  const I=new Uint32Array(ni);let a=0,b=0;
  for(const g of gs){const n=g.attributes.position.count;if(g.index)for(let i=0;i<g.index.count;i++)I[b++]=g.index.array[i]+a;else for(let i=0;i<n;i++)I[b++]=i+a;a+=n}
  for(const k in gs[0].attributes){const A=gs[0].attributes[k],S=A.itemSize,arr=new A.array.constructor(nv*S);let o=0;for(const g of gs){arr.set(g.attributes[k].array,o);o+=g.attributes[k].array.length}out.setAttribute(k,new T.BufferAttribute(arr,S,A.normalized))}
  out.setIndex(new T.BufferAttribute(I,1));return out;
}
// box with soft edges and wood-friendly texture coordinates (u along the longest side). ed: 1 at the worn corners, 1 on the sawn ends, where uv is in units
export function plank(w,h,d,r=.12,scale=1/9,seed=0){
  const g=new T.BoxGeometry(w,h,d,3,3,3),P=g.attributes.position,N=g.attributes.normal,uv=g.attributes.uv,H=[w/2,h/2,d/2];r=min(r,...H.map(x=>x*.9));
  const long=w>=h&&w>=d?0:h>=d?1:2,ed=new Float32Array(P.count*2);
  for(let i=0;i<P.count;i++){const p=[P.getX(i),P.getY(i),P.getZ(i)],n0=[N.getX(i),N.getY(i),N.getZ(i)];
    const q=p.map((v,a)=>abs(v)>H[a]*.9?v:Math.sign(v)*(H[a]-r)),e=q.map((v,a)=>cl(v,-(H[a]-r),H[a]-r)),d3=q.map((v,a)=>v-e[a]),l=hypot(...d3)||1,m=d3.map(v=>v/l);
    ed[i*2]=m.filter(v=>abs(v)>.3).length>1?1:0;if(abs(n0[long])>.5)ed[i*2+1]=1;P.setXYZ(i,e[0]+m[0]*r,e[1]+m[1]*r,e[2]+m[2]*r);N.setXYZ(i,...m);
    const o=[0,1,2].filter(a=>a!=long),f=abs(n0[o[0]])>.5?o[1]:o[0];
    if(abs(n0[long])>.5)uv.setXY(i,q[o[0]]+.31*(seed%1),q[o[1]]-H[o[1]]*(1.2+seed%1));else uv.setXY(i,q[long]*scale+seed,q[f]*scale*2.+seed*1.37+(f==o[0]?.3:0))}
  g.setAttribute('ed',new T.BufferAttribute(ed,2));return g;
}
export const place=(g,x,y,z,ry=0,rx=0,rz=0,s=1)=>g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(s,s,s)));
