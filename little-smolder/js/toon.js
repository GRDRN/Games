// The one paint used for everything: two-tone cartoon shading with a dark ink edge.
import * as T from '../lib/three.module.js';
T.ColorManagement.enabled = false;
export const C = h => new T.Color(h);
// Shared by every material, so changing the time of day repaints the whole den.
export const L = {
  uSun: { value: new T.Vector3(-.45, .75, .62).normalize() }, uKey: { value: C('#fff3dc') }, uShade: { value: C('#6a4a86') },
  uRim: { value: C('#9fc4ff') }, uTime: { value: 0 }, uFireGlow: { value: 0 }, uFirePos: { value: new T.Vector3(0, 1.5, 1) }, uFireCol: { value: C('#ff9a3a') },
};
const VERT = `
#include <common>
#include <skinning_pars_vertex>
attribute float ao; attribute float m1; attribute float m2; attribute float m3; attribute vec3 col;
varying vec3 vN,vP,vW,vV,vC; varying float vA,v1,v2,v3; uniform float uInk;
void main(){
  vA=ao;v1=m1;v2=m2;v3=m3;vC=col;
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  vP=position;
  #include <skinning_vertex>
  vec3 n=normalize(mat3(modelMatrix)*objectNormal);
  vec4 w=modelMatrix*vec4(transformed,1.);
  #ifdef INK
    float dist=length(cameraPosition-w.xyz); w.xyz+=n*uInk*clamp(dist,2.,9.)*.0030;
  #endif
  vN=n;vW=w.xyz;vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
}`;
const HEAD = `
varying vec3 vN,vP,vW,vV,vC; varying float vA,v1,v2,v3;
uniform vec3 uSun,uKey,uShade,uRim,uA,uB,uBelly,uGlow,uFirePos,uFireCol,uInkC; uniform float uTime,uHeat,uFireGlow,uGloss,uFade;
vec2 h2(vec2 p){p=vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3)));return fract(sin(p)*43758.5453);}
vec3 vor(vec2 x){vec2 n=floor(x),f=fract(x),mg,mr;float md=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(i,j),r=g+h2(n+g)-f;float d=dot(r,r);if(d<md){md=d;mr=r;mg=g;}}
 float e=8.;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=mg+vec2(i,j),r=g+h2(n+g)-f;if(dot(mr-r,mr-r)>1e-5)e=min(e,dot(.5*(mr+r),normalize(r-mr)));}return vec3(e,h2(n+mg));}
vec3 lit(vec3 base,vec3 n,float ao,float gloss){
  vec3 v=normalize(vV); float d=dot(n,uSun)*.5+.5; float a=clamp(ao*1.25,0.,1.);
  float s=d*mix(.62,1.,a);
  float k=smoothstep(.49,.57,s)*.72+smoothstep(.40,.95,s)*.28;
  vec3 sh=base*mix(uShade,vec3(1.),.36)*mix(.60,1.,a); vec3 c=mix(sh,base*uKey,k);
  float r=pow(1.-max(dot(n,v),0.),3.)*smoothstep(-.1,.6,n.y+.35); c+=uRim*base*r*.75+uRim*r*.10;
  vec3 h=normalize(uSun+v); c+=uKey*smoothstep(.0,.06,pow(max(dot(n,h),0.),48.)-.45)*gloss;
  vec3 f=uFirePos-vW; float fl=uFireGlow*max(dot(n,normalize(f))*.6+.4,0.)/(1.+dot(f,f)*1.4); c+=uFireCol*(base+.12)*fl*1.5;
  return c;
}`;
const U = o => { const r = {}; for (const k in o) r[k] = { value: typeof o[k] === 'string' ? C(o[k]) : o[k] }; return r; };
export function paint(body, u = {}, opt = {}) {
  return new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: HEAD + (opt.pars || '') + `void main(){vec3 n=normalize(vN);${opt.flip ? 'if(!gl_FrontFacing)n=-n;' : ''}float ao=vA;vec3 c=uA;float gloss=uGloss,alpha=1.;${body}gl_FragColor=vec4(c,alpha);}`,
    uniforms: { ...U({ uA: '#cc4433', uB: '#882233', uBelly: '#ffd9a8', uGlow: '#ff8a2a', uHeat: 0, uGloss: .25, uInk: 0, uInkC: '#2c1020' }), ...L, ...U(u) }, side: opt.side ?? T.FrontSide, transparent: !!opt.clear });
}
export const ink = (color = '#331026', w = 1) => new T.ShaderMaterial({ vertexShader: VERT, defines: { INK: 1 }, side: T.BackSide, uniforms: { ...L, ...U({ uInk: w, uInkC: color }) }, fragmentShader: 'uniform vec3 uInkC;void main(){gl_FragColor=vec4(uInkC,1.);}' });
export const flat = (color, gloss = .25, extra = '') => paint(`c=lit(c,n,ao,gloss);${extra}`, { uA: color, uGloss: gloss });
export const tinted = (gloss = .15) => paint('c=lit(vC,n,ao,gloss);', { uGloss: gloss });
// Any three.js shape needs the extra fields the paint reads.
export function ready(g, color) {
  const n = g.attributes.position.count, one = v => new T.BufferAttribute(new Float32Array(n).fill(v), 1);
  if (!g.attributes.ao) g.setAttribute('ao', one(1)); for (const k of ['m1', 'm2', 'm3']) if (!g.attributes[k]) g.setAttribute(k, one(0));
  if (!g.attributes.col) { const c = C(color || '#ffffff'), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute('col', new T.BufferAttribute(a, 3)); }
  return g;
}
const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export function unpack(o, stride = 4) {
  const g = new T.BufferGeometry(), p = new Uint16Array(bytes(o.pos).buffer), q = new Int16Array(bytes(o.nor).buffer), n = o.n, P = new Float32Array(n * 3), N = new Float32Array(n * 3);
  for (let i = 0; i < n * 3; i++) { P[i] = o.lo[i % 3] + p[i] / 65535 * o.size[i % 3]; N[i] = q[i] / 32767; }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3));
  for (const k of ['ao', 'm1', 'm2', 'm3']) if (o[k]) g.setAttribute(k, new T.BufferAttribute(bytes(o[k]), 1, true));
  if (o.col) g.setAttribute('col', new T.BufferAttribute(bytes(o.col), 3, true));
  if (o.si) { g.setAttribute('skinIndex', new T.BufferAttribute(new Uint16Array(bytes(o.si)), 4)); const w = Float32Array.from(bytes(o.sw)); for (let i = 0; i < n; i++) { const s = w[i * 4] + w[i * 4 + 1] + w[i * 4 + 2] + w[i * 4 + 3] || 1; for (let j = 0; j < 4; j++) w[i * 4 + j] /= s; } g.setAttribute('skinWeight', new T.BufferAttribute(w, 4)); }
  const ib = bytes(o.idx).buffer; g.setIndex(new T.BufferAttribute(o.wide ? new Uint32Array(ib) : new Uint16Array(ib), 1)); return ready(g);
}
export function part(g, mat, edge = 1, color) { const m = new T.Mesh(ready(g), mat); if (edge) { const k = new T.Mesh(g, ink(color, edge)); k.name = 'ink'; m.add(k); } return m; }
