// Renderer: digitized sprites with cutting, soaking and lighting; blood-pool floor; bloom and grading.
export const VH = 720, S0 = 0.8, S1 = 1.1;
export const V = { shd: [.55, .26], look: 1, W: 1280, zoom: 1, fx: 640, fy: 420, sx: 0, sy: 0, roll: 0, cam: 800 };
let gl, cv, RW = 1280, RH = 720, quality = 1;
const P = {}, tex = {};
export const getGL = () => gl;

const NOISE = `uniform sampler2D uNoise;float nz(vec2 p){return texture(uNoise,p).r;}`;
const CAMV = `uniform vec4 uCam;uniform vec4 uSh;uniform vec2 uView;
vec4 toClip(vec2 p){vec2 q=(p-uCam.xy)*uCam.z;float c=cos(uCam.w),s=sin(uCam.w);q=mat2(c,s,-s,c)*q+uCam.xy+uSh.xy;return vec4(q.x/uView.x*2.-1.,1.-q.y/uView.y*2.,0.,1.);}`;

const SRC = {
  bg: [`#version 300 es
layout(location=0) in vec2 a;out vec2 v;uniform vec4 uCam;uniform vec4 uSh;uniform vec2 uView;
void main(){vec2 q=vec2(a.x,1.-a.y)*uView-uCam.xy-uSh.xy;float c=cos(-uCam.w),s=sin(-uCam.w);v=mat2(c,s,-s,c)*q/uCam.z+uCam.xy;gl_Position=vec4(a*2.-1.,0.,1.);}`,
  `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uA,uB,uF,uD;${NOISE}
uniform vec4 uS;uniform vec4 uG;uniform vec2 uView;uniform float uT,uDim,uFlash,uKind;uniform vec3 uFog,uSky,uHaze,uAir;
// uS: scenery w, horizon, scenery h, floor w | uG: floor y0, camX, decal row length, stage fog
float dec(vec2 w,float r){float u=(w.x-r*uG.z)/uG.z;return texture(uD,vec2(u,(r+clamp((w.y-400.)/320.,.004,.996))*.5)).r;}
void main(){vec3 c;vec2 p=v;
 float hz=uS.y;
 if(p.y<uS.z){vec2 q=p;
  if(uKind>2.5&&uKind<3.5)q.x+=sin(q.y*.09+uT*5.)*1.1*smoothstep(80.,400.,q.y),q.y+=sin(q.x*.05+uT*4.)*.8;
  if(uKind>1.5&&uKind<2.5)q.x+=sin(q.y*.5+uT*2.)*1.6*smoothstep(330.,360.,q.y);
  float x=uG.y*.8-uView.x*.5+q.x;float h=uS.x*.5;float yy=clamp(q.y,1.,uS.z-1.)/uS.z;
  x=clamp(x,1.,uS.x-1.);
  c=x<h?textureLod(uA,vec2(x/h,yy),0.).rgb:textureLod(uB,vec2((x-h)/h,yy),0.).rgb;
  float f=nz(vec2((x+uT*14.)*.0009,p.y*.0022))*nz(vec2((x-uT*9.)*.0017,p.y*.003+.4));
  c=mix(c,uFog,smoothstep(.12,.42,f)*uG.w*smoothstep(hz-330.,hz-20.,p.y));
  c+=uSky*uFlash*smoothstep(hz,0.,p.y)*.8;
 }
 float mist=uAir.x*(.55+.6*nz(vec2((uG.y*.8+p.x+uT*11.)*.0011,p.y*.004+.2)));c=mix(c,uFog*uAir.z,clamp(mist*smoothstep(hz-210.,hz-8.,p.y),0.,.8));
 float m=smoothstep(hz-1.,hz+13.,p.y);
 if(m>0.){float k=clamp((p.y-hz)/(720.-hz),0.,1.);float s=mix(.8,1.1,k);float wx=uG.y+(p.x-uView.x*.5)/s;
  vec3 f=texture(uF,vec2(wx/uS.w,(p.y-uG.x)/(720.-uG.x))).rgb;
  float r=wx<uG.z?0.:1.;vec2 w=vec2(wx,p.y);vec2 e=vec2(1.6,0.);
  float a=dec(w,r);
  if(a>.02){float n=nz(w*vec2(.006,.012));float n2=nz(w*vec2(.021,.04));
   float A=a+(n-.5)*.22*step(.05,a)+(n2-.5)*.1;
   float st=smoothstep(.08,.3,A)*.72;float mk=smoothstep(.36,.44,A);
   vec2 g=vec2(dec(w+e.xy,r)-dec(w-e.xy,r),dec(w+e.yx,r)-dec(w-e.yx,r))+(vec2(n2,nz(w.yx*.03))-.5)*.05;
   vec3 N=normalize(vec3(-g*4.,1.));float sp=pow(max(dot(N,normalize(vec3(-.25,-.55,.8))),0.),26.);
   float sp2=pow(max(dot(N,normalize(vec3(.5,-.75,.55))),0.),40.);
   f=mix(f,f*vec3(.52,.055,.05)+vec3(.05,0.,0.),st);
   vec3 b=mix(vec3(.40,.006,.01),vec3(.15,0.,.004),smoothstep(.45,1.,A));
   b+=sp*vec3(.75,.55,.5)*.55+sp2*uSky*.8+uSky*.05;f=mix(f,b,mk*.96);
  }
  f*=mix(.8,1.02,k);if(uAir.y>0.){float gl=dot(f,vec3(.35,.5,.15));f+=uSky*uAir.y*(gl*1.6+.012)*(1.2-k*.6);f=mix(f,uFog*uAir.z,clamp(mist*(1.-smoothstep(0.,.28,k))*.8,0.,.8));}c=mix(c,f,m);
  float ff=nz(vec2((wx+uT*20.)*.0008,p.y*.004));c=mix(c,uFog,smoothstep(.45,.8,ff)*uG.w*.35*(1.-k));
 }
 c+=uHaze*.5;o=vec4(c*uDim,1.);}`],
  spr: [`#version 300 es
layout(location=0) in vec2 a;out vec2 vP;out float vT;uniform vec4 uR;uniform vec4 uAn;uniform vec4 uXf;uniform vec4 uDf;uniform vec4 uPv;uniform vec2 uShd;${CAMV}
// uAn: ax, up, scale, flip | uXf: x,y,rot,uniform scale | uDf: sqx,sqy,shear,bend | uPv: pivot px, mirrored(1 refl,2 shadow)
void main(){vec2 p=a*uR.zw;vP=p;vec2 l=vec2((p.x-uAn.x)*uAn.w,p.y-uR.w-uAn.y)*uAn.z*uXf.w;
 vec2 pv=vec2((uPv.x-uAn.x)*uAn.w,uPv.y-uR.w-uAn.y)*uAn.z*uXf.w;
 float H=uR.w*uAn.z*uXf.w;float t=clamp(-l.y/H,0.,1.);vT=t;
 float c=cos(uXf.z),s=sin(uXf.z);l=mat2(c,s,-s,c)*(l-pv)+pv*(1.-uPv.w);
 l.x*=uDf.x;l.y*=uDf.y;l.x+=-l.y*uDf.z+uDf.w*t*t*H;
 if(uPv.z>1.5){l=vec2(l.x-l.y*uShd.x,l.y*uShd.y);}else if(uPv.z>.5)l.y=-l.y;
 gl_Position=toClip(uXf.xy+l);}`,
  `#version 300 es
precision highp float;in vec2 vP;in float vT;out vec4 o;uniform sampler2D uX;${NOISE}
uniform vec4 uR,uTint,uFlash,uFx,uRim,uGr;uniform vec2 uTs;uniform vec3 uPl[4];uniform vec4 uPm;uniform float uSoak,uMode,uSeed,uT;uniform vec2 uRd;uniform vec3 uKey;
float A(vec2 q,float l){vec2 e=smoothstep(vec2(-2.),vec2(2.),q)*smoothstep(vec2(-2.),vec2(2.),uR.zw-q);return textureLod(uX,(uR.xy+q)/uTs,l).a*e.x*e.y;}
void main(){vec2 p=vP;float md=1e3;float j=(nz(p*.013+uSeed)-.5)*13.+(nz(p*.05)-.5)*5.;
 for(int i=0;i<4;i++){if(uPm[i]>0.){float d=dot(uPl[i].xy,p)-uPl[i].z+j;if(d<0.)discard;if(uPm[i]>1.5)md=min(md,d);}}
 vec2 uv=(uR.xy+p)/uTs;
 if(uMode>.5){float a=textureLod(uX,uv,uMode>1.5?1.5:3.2).a;
  if(uMode<1.5){o=vec4(0.,0.,0.,a*uTint.a);return;}
  vec4 c=textureLod(uX,uv,1.5);o=c*uTint*vec4(uTint.aaa,1.);return;}
 vec4 c=texture(uX,uv);if(c.a<.01)discard;vec3 k=c.rgb/max(c.a,.01);
 float lum=dot(k,vec3(.35,.5,.15));
 float n=nz(p*.0042+uSeed)*.65+nz(p*.017+uSeed*1.7)*.35;
 if(uSoak>.01){float th=1.-uSoak*.5;float m=smoothstep(th,th+.09,n+.12);float dx=dFdx(lum),dy=dFdy(lum);
  vec3 b=mix(vec3(.2,.0,.003),vec3(.6,.03,.025),lum*1.3)*(.22+lum*1.2);b+=smoothstep(.03,.16,-dy-dx*.5+lum*.05)*vec3(.6,.42,.4)*.32;k=mix(k,b,m*.9);}
 if(md<17.){float q=nz(p*.045+uSeed);float q2=nz(p*.11);vec3 mt=mix(vec3(.28,.0,.005),vec3(.72,.07,.05),q);mt=mix(mt,vec3(.93,.82,.62),smoothstep(.63,.7,nz(p*.02+uSeed*3.))*smoothstep(1.,5.,md));
  mt+=smoothstep(.6,.8,q2)*.35;mt*=.75+md*.03;k=mix(mt,k,smoothstep(12.,17.,md+(q2-.5)*8.));}
 float al;
 if(uKey.x>0.){ // one light behind the fighters: thin edge, softer fill inside it, relief from the painting, darker far side
  vec4 q=textureLod(uX,uv+uRd*3./uTs,.6);al=A(p+uRd*2.6,.3);float l2=dot(q.rgb/max(q.a,.05),vec3(.35,.5,.15));
  float e2=1.-A(p+uRd*10.,2.),e3=1.-A(p+uRd*30.,3.5),op=1.-A(p-uRd*26.,3.5),rel=clamp((lum-l2)*2.2,-.35,.8)*smoothstep(.5,.9,al);
  k*=1.+uKey.y+uKey.x*(e3*.45-op*.36+rel*.26);
  k+=uRim.rgb*uRim.a*uKey.z*((1.-al)*(.3+lum*.8)+e2*e2*(.05+lum*.5)+max(rel,0.)*(.03+lum*.2));
 }else{
 vec2 rd=uRd*3.2/uTs;al=texture(uX,uv+rd).a;float al2=texture(uX,uv-rd*1.3+vec2(0.,-2./uTs.y)).a;
 k+=uRim.rgb*(1.-al)*uRim.a*(.3+lum)*.95;k+=uRim.rgb*(1.-al2)*uRim.a*.1;}
 k*=mix(vec3(.72),vec3(1.06),smoothstep(0.,.5,vT));
 if(uGr.x>0.){float g=(nz(p*.0052+uSeed)*.65+nz(p*.0131)*.35);vec3 ic=mix(vec3(.25,.5,.78),vec3(.85,.97,1.),smoothstep(.2,.8,lum*1.5+g*.5));ic+=pow(g,6.)*1.4;k=mix(k,ic,smoothstep(1.-uGr.x*1.2,1.2-uGr.x*1.2,1.-vT*.8+g*.2-.2)*.86);}
 if(uGr.y>0.){float g=(nz(p*.0047+uSeed)*.7+nz(p*.0113)*.3);float cr=smoothstep(.04,.0,abs(g-.5));k=mix(k,vec3(.05,.035,.03)*(.5+lum*2.)+cr*vec3(1.6,.42,.05)*uGr.w,uGr.y);}
 if(uGr.z>0.){float g=(nz(p*.0052+uSeed)*.65+nz(p*.0131)*.35)*.7+nz(p*.07)*.3;float e=g-uGr.z*1.05;if(e<0.)discard;k+=smoothstep(.07,0.,e)*uFlash.rgb*2.;}
 if(uFx.x>0.){vec3 x=mix(vec3(.02,.05,.1),vec3(.25,.6,.85),pow(lum,1.3)*.8+(1.-al)*.9);k=mix(k,x,uFx.x);c.a*=mix(1.,.72,uFx.x);}
 k*=uTint.rgb;k=mix(k,uFlash.rgb,uFlash.a);float a=c.a*uTint.a;o=vec4(k*a,a);}`],
  bat: [`#version 300 es
layout(location=0) in vec2 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;out vec2 vU;out vec4 vC;uniform float uScr;${CAMV}
void main(){vU=b;vC=c;gl_Position=uScr>.5?vec4(a.x/uView.x*2.-1.,1.-a.y/uView.y*2.,0.,1.):toClip(a);}`,
  `#version 300 es
precision mediump float;in vec2 vU;in vec4 vC;out vec4 o;uniform sampler2D uX;void main(){vec4 t=texture(uX,vU);o=vec4(t.rgb*vC.rgb,t.a*vC.a);}`],
  dec: [`#version 300 es
layout(location=0) in vec2 a;layout(location=1) in vec2 b;layout(location=2) in vec4 c;out vec2 vU;out vec4 vC;void main(){vU=b;vC=c;gl_Position=vec4(a*2.-1.,0.,1.);}`,
  `#version 300 es
precision mediump float;in vec2 vU;in vec4 vC;out vec4 o;uniform sampler2D uX;void main(){o=vec4(texture(uX,vU).a*vC.r);}`],
  blur: [`#version 300 es
layout(location=0) in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0.,1.);}`,
  `#version 300 es
precision mediump float;in vec2 v;out vec4 o;uniform sampler2D uX;uniform vec2 uD;uniform float uTh;void main(){vec3 c=vec3(0.);
 if(uTh>0.){for(int i=0;i<4;i++){vec3 t=texture(uX,v+uD*(vec2(float(i&1),float(i>>1))-.5)*2.).rgb;float l=max(t.r,max(t.g,t.b));c+=t*smoothstep(uTh,uTh+.35,l)*.25;}}
 else{c=texture(uX,v).rgb*.227;c+=(texture(uX,v+uD*1.385).rgb+texture(uX,v-uD*1.385).rgb)*.316;c+=(texture(uX,v+uD*3.231).rgb+texture(uX,v-uD*3.231).rgb)*.0703;}
 o=vec4(c,1.);}`],
  post: [`#version 300 es
layout(location=0) in vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a*2.-1.,0.,1.);}`,
  `#version 300 es
precision highp float;in vec2 v;out vec4 o;uniform sampler2D uX,uB;${NOISE}uniform float uAb,uT,uBl,uVg,uSat,uRage,uHurt;uniform vec3 uLift,uGain;uniform vec2 uRes;
void main(){vec2 d=v-.5;float r=dot(d,d);vec2 ab=d*(uAb+.0012)*(.3+r*3.);
 vec3 c;c.r=texture(uX,v+ab).r;c.g=texture(uX,v).g;c.b=texture(uX,v-ab).b;
 vec3 b=texture(uB,v).rgb;c+=b*uBl;
 float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,uSat);c=c*uGain+uLift*(1.-c);
 c=clamp(c,0.,1.);float yl=clamp(min(c.r,c.g)-c.b,0.,1.)*smoothstep(.45,.95,c.g);c.g=mix(c.g,min(c.g,c.r),step(.001,yl))-yl*.3;c.b+=yl*.12*step(.0,yl);
 c=mix(c,c*c*(3.-2.*c),.35);
 c*=1.-smoothstep(.16,.62,r)*uVg;
 float ed=smoothstep(.12,.5,r);c=mix(c,vec3(l*1.3,.0,.0),ed*(uHurt*.75+uRage*(.4+.12*sin(uT*9.))));
 c+=(fract(sin(dot(v*uRes+uT*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.035;
 o=vec4(c,1.);}`]
};

function prog(n) {
  const mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(n + ': ' + gl.getShaderInfoLog(h)); return h; };
  const p = gl.createProgram(); gl.attachShader(p, mk(gl.VERTEX_SHADER, SRC[n][0])); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, SRC[n][1])); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(n + ': ' + gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0, c = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < c; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
  P[n] = { p, u };
}
export function mkTex(src, o = {}) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!o.pre);
  if (src) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, o.w, o.h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  const wr = o.wrap || gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, o.wrapT || wr);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  if (o.mip) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  return { t, w: src ? src.width : o.w, h: src ? src.height : o.h };
}
export function dropTex(t) { if (t) gl.deleteTexture(t.t); }
function mkFbo(w, h) { const t = mkTex(null, { w, h }); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.t, 0); return { ...t, f }; }

let fbo, b1, b2, decal, quad, grid, gridN, batB, batA, batV;
const MAXQ = 3000, bd = new Float32Array(MAXQ * 6 * 8); let bn = 0, bt = null, bScr = 0;
export let DW = 2700;

export function init(canvas) {
  cv = canvas; gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
  if (!gl) return false;
  for (const n in SRC) prog(n);
  quad = gl.createVertexArray(); gl.bindVertexArray(quad); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const g = [], X = 5, Y = 12; for (let y = 0; y < Y; y++) for (let x = 0; x < X; x++) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) g.push((x + i) / X, (y + j) / Y);
  gridN = g.length / 2; grid = gl.createVertexArray(); gl.bindVertexArray(grid); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  batV = gl.createVertexArray(); gl.bindVertexArray(batV); batB = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, batB); gl.bufferData(gl.ARRAY_BUFFER, bd.byteLength, gl.DYNAMIC_DRAW);
  for (const [i, n, o] of [[0, 2, 0], [1, 2, 8], [2, 4, 16]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, o); }
  // tiling value noise
  const N = 256, c = new Uint8Array(N * N * 4), rnd = []; for (let i = 0; i < 65536; i++) rnd.push(Math.random());
  const vn = (x, y, f) => { const X = x * f / N, Y = y * f / N, i = X | 0, j = Y | 0, u = X - i, v = Y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), r = (p, q) => rnd[((q % f) * 251 + (p % f) + f * 977) & 65535]; return (r(i, j) * (1 - a) + r(i + 1, j) * a) * (1 - b) + (r(i, j + 1) * (1 - a) + r(i + 1, j + 1) * a) * b; };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let v = vn(x, y, 4) * .45 + vn(x, y, 8) * .28 + vn(x, y, 16) * .16 + vn(x, y, 32) * .11; v = Math.max(0, Math.min(1, (v - .5) * 1.75 + .5)); const k = (y * N + x) * 4; c[k] = c[k + 1] = c[k + 2] = v * 255; c[k + 3] = 255; }
  tex.noise = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex.noise); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  decal = mkFbo(4096 <= gl.getParameter(gl.MAX_TEXTURE_SIZE) ? 4096 : 2048, 512); clearDecals();
  gl.enable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, tex.noise); gl.activeTexture(gl.TEXTURE0);
  for (const n in P) if (P[n].u.uNoise) { gl.useProgram(P[n].p); gl.uniform1i(P[n].u.uNoise, 7); }
  return true;
}
export function setQuality(q) { quality = q; resize(); }
export function resize() {
  const cw = Math.max(1, cv.clientWidth), ch = Math.max(1, cv.clientHeight), dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  V.W = Math.round(Math.max(960, Math.min(1640, VH * cw / ch)));
  const maxH = [600, 860, 1080][quality]; RH = Math.min(maxH, Math.round(ch * dpr)); RW = Math.round(RH * cw / ch);
  cv.width = RW; cv.height = RH;
  for (const f of [fbo, b1, b2]) if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); }
  fbo = mkFbo(RW, RH); b1 = mkFbo(RW >> 2, RH >> 2); b2 = mkFbo(RW >> 2, RH >> 2);
}
export function clearDecals() { gl.bindFramebuffer(gl.FRAMEBUFFER, decal.f); gl.viewport(0, 0, decal.w, decal.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); }
export function setDecalLen(w) { DW = w / 2; }

export const sAt = (z, hz) => S0 + (S1 - S0) * Math.max(0, (z - hz) / (VH - hz));
function camU(u) { gl.uniform4f(u.uCam, V.fx, V.fy, V.zoom, V.roll); gl.uniform4f(u.uSh, V.sx, V.sy, 0, 0); gl.uniform2f(u.uView, V.W, VH); }
let cur = null;
function use(n) { if (cur !== n) { gl.useProgram(P[n].p); cur = n; camDirty[n] = 0; } if (!camDirty[n]) { if (P[n].u.uCam) camU(P[n].u); camDirty[n] = 1; } return P[n].u; }
const camDirty = {};
const bind = (i, t) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); };

export function begin() { for (const k in camDirty) camDirty[k] = 0; cur = null; gl.bindFramebuffer(gl.FRAMEBUFFER, fbo.f); gl.viewport(0, 0, RW, RH); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }
export function drawBg(st, T, dim, flash) {
  const u = use('bg'); bind(1, st.tA.t); bind(2, st.tB.t); bind(3, st.tF.t); bind(4, decal.t);
  gl.uniform1i(u.uA, 1); gl.uniform1i(u.uB, 2); gl.uniform1i(u.uF, 3); gl.uniform1i(u.uD, 4);
  gl.uniform4f(u.uS, st.w, st.hz, st.sh, st.fw); gl.uniform4f(u.uG, st.fy, V.cam, DW, st.fogA); gl.uniform1f(u.uT, T); gl.uniform1f(u.uDim, dim); gl.uniform1f(u.uFlash, flash); gl.uniform1f(u.uKind, st.n);
  gl.uniform3fv(u.uFog, st.fog); gl.uniform3fv(u.uSky, st.sky); gl.uniform3f(u.uHaze, 0, 0, 0); const A = V.look ? st.air || Z4 : Z4; gl.uniform3f(u.uAir, A[0], A[1], A[2]);
  gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 6);
}
const Z4 = [0, 0, 0, 0], ONE = [1, 1, 1, 1];
// o: {sh:sheet, i:frame, x,y, dir, rot, sc, sq:[sx,sy], shear, bend, pv:[px,py], pvc, planes:[[nx,ny,d,meat]], soak, tint, flash, rim, rd, mode, freeze, char, diss, ember, xray, seed}
export function sprite(o) {
  flush(); const s = o.sh, f = s.f[o.i]; if (!f || !s.tex) return; const u = use('spr'); bind(0, s.tex.t); gl.uniform1i(u.uX, 0);
  gl.uniform4f(u.uR, f[0], f[1], f[2], f[3]); gl.uniform2f(u.uTs, s.W, s.H); gl.uniform4f(u.uAn, f[4], f[5], s.s, o.dir);
  gl.uniform4f(u.uXf, o.x, o.y, o.rot || 0, o.sc || 1); gl.uniform4f(u.uDf, o.sq ? o.sq[0] : 1, o.sq ? o.sq[1] : 1, o.shear || 0, o.bend || 0);
  const pv = o.pv; gl.uniform4f(u.uPv, pv ? pv[0] : f[4], pv ? pv[1] : f[3] + f[5], o.mode === 1 ? 2 : o.mode === 2 ? 1 : 0, o.pvc ? 1 : 0);
  const pl = o.planes, a = new Float32Array(12), m = [0, 0, 0, 0]; if (pl) for (let i = 0; i < pl.length && i < 4; i++) { a[i * 3] = pl[i][0]; a[i * 3 + 1] = pl[i][1]; a[i * 3 + 2] = pl[i][2]; m[i] = pl[i][3] ? 2 : 1; }
  gl.uniform3fv(u.uPl, a); gl.uniform4fv(u.uPm, m); gl.uniform1f(u.uSoak, o.soak || 0); gl.uniform4fv(u.uTint, o.tint || ONE); gl.uniform4fv(u.uFlash, o.flash || Z4); gl.uniform4fv(u.uRim, o.rim || Z4);
  gl.uniform4f(u.uFx, o.xray || 0, 0, 0, 0); gl.uniform4f(u.uGr, o.freeze || 0, o.char || 0, o.diss || 0, o.ember === undefined ? 1 : o.ember); gl.uniform1f(u.uMode, o.mode || 0); gl.uniform1f(u.uSeed, o.seed || 0); gl.uniform1f(u.uT, 0);
  const K = o.key || Z4; gl.uniform3f(u.uKey, K[0], K[1], K[2]); gl.uniform2f(u.uShd, V.shd[0], V.shd[1]);
  const r = o.rot || 0, d = o.rd || [-.6, -.8]; const c = Math.cos(-r), n = Math.sin(-r); gl.uniform2f(u.uRd, (d[0] * c - d[1] * n) * o.dir, d[0] * n + d[1] * c);
  gl.bindVertexArray(grid); gl.drawArrays(gl.TRIANGLES, 0, gridN);
}
export function flush() {
  if (!bn) return; const u = use('bat'); bind(0, bt.t); gl.uniform1i(u.uX, 0); gl.uniform1f(u.uScr, bScr); gl.bindVertexArray(batV); gl.bindBuffer(gl.ARRAY_BUFFER, batB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, bd, 0, bn * 8); gl.drawArrays(gl.TRIANGLES, 0, bn); bn = 0;
}
function vtx(x, y, u, v, r, g, b, a) { const k = bn++ * 8; bd[k] = x; bd[k + 1] = y; bd[k + 2] = u; bd[k + 3] = v; bd[k + 4] = r; bd[k + 5] = g; bd[k + 6] = b; bd[k + 7] = a; }
export function tri(t, vs, scr = 0) { if (bt !== t || bScr !== scr || bn + 6 > MAXQ * 6) { flush(); bt = t; bScr = scr; } for (const v of vs) vtx(...v); }
// textured quad centred at x,y; r=[u px,v px,w,h] in texture t; col premultiplied rgba, add=1 makes it additive
export function quadT(t, r, x, y, w, h, rot, R, G, B, A, add = 0, scr = 0, flip = 1) {
  if (bt !== t || bScr !== scr || bn + 6 > MAXQ * 6) { flush(); bt = t; bScr = scr; }
  const c = Math.cos(rot) * .5, s = Math.sin(rot) * .5, ax = c * w * flip, ay = s * w * flip, bx = -s * h, by = c * h, u0 = r[0] / t.w, v0 = r[1] / t.h, u1 = (r[0] + r[2]) / t.w, v1 = (r[1] + r[3]) / t.h; R *= A; G *= A; B *= A; if (add) A = 0;
  vtx(x - ax - bx, y - ay - by, u0, v0, R, G, B, A); vtx(x + ax - bx, y + ay - by, u1, v0, R, G, B, A); vtx(x - ax + bx, y - ay + by, u0, v1, R, G, B, A);
  vtx(x - ax + bx, y - ay + by, u0, v1, R, G, B, A); vtx(x + ax - bx, y + ay - by, u1, v0, R, G, B, A); vtx(x + ax + bx, y + ay + by, u1, v1, R, G, B, A);
}
export function drawDecals(list, t) { // list of [wx,z,w,h,rot,amount,rect]
  if (!list.length) return; flush(); gl.bindFramebuffer(gl.FRAMEBUFFER, decal.f); gl.viewport(0, 0, decal.w, decal.h); gl.useProgram(P.dec.p); cur = null; bind(0, t.t); gl.uniform1i(P.dec.u.uX, 0); gl.blendFunc(gl.ONE, gl.ONE);
  bn = 0; for (const d of list) for (let r = 0; r < 2; r++) {
    const x = (d[0] - r * DW) / DW; if (x < -.05 || x > 1.05) continue; if (bn > MAXQ * 6 - 12) break; const c = Math.cos(d[4]) * .5, s = Math.sin(d[4]) * .5, q = d[6], u0 = q[0] / t.w, v0 = q[1] / t.h, u1 = (q[0] + q[2]) / t.w, v1 = (q[1] + q[3]) / t.h, y = (d[1] - 400) / 320;
    const pt = (i, j, u, v) => { const X = c * d[2] * i - s * d[3] * j, Y = (s * d[2] * i + c * d[3] * j) * (d[7] || .42); vtx(x + X / DW, (r + Math.max(.0, Math.min(1, y + Y / 320))) * .5, u, v, d[5], 0, 0, 0); };
    pt(-1, -1, u0, v0); pt(1, -1, u1, v0); pt(-1, 1, u0, v1); pt(-1, 1, u0, v1); pt(1, -1, u1, v0); pt(1, 1, u1, v1);
  }
  gl.bindVertexArray(batV); gl.bindBuffer(gl.ARRAY_BUFFER, batB); gl.bufferSubData(gl.ARRAY_BUFFER, 0, bd, 0, bn * 8); gl.drawArrays(gl.TRIANGLES, 0, bn); bn = 0; bt = null;
}
export function end(T, g) { // g: {lift,gain,sat,bloom,ab,vig,rage,hurt}
  flush(); gl.disable(gl.BLEND); gl.bindVertexArray(quad); let u = P.blur.u; gl.useProgram(P.blur.p); gl.uniform1i(u.uX, 0); gl.viewport(0, 0, b1.w, b1.h);
  const pass = (src, dst, x, y, th) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst.f); bind(0, src.t); gl.uniform2f(u.uD, x, y); gl.uniform1f(u.uTh, th); gl.drawArrays(gl.TRIANGLES, 0, 6); };
  pass(fbo, b1, 1.5 / RW, 1.5 / RH, .66); for (let i = 0; i < 2; i++) { const k = i ? 2.2 : 1; pass(b1, b2, k / b1.w, 0, 0); pass(b2, b1, 0, k / b1.h, 0); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, RW, RH); gl.useProgram(P.post.p); u = P.post.u; bind(0, fbo.t); bind(1, b1.t); gl.uniform1i(u.uX, 0); gl.uniform1i(u.uB, 1);
  gl.uniform1f(u.uAb, g.ab); gl.uniform1f(u.uT, T % 100); gl.uniform1f(u.uBl, g.bloom); gl.uniform1f(u.uVg, g.vig); gl.uniform1f(u.uSat, g.sat); gl.uniform1f(u.uRage, g.rage); gl.uniform1f(u.uHurt, g.hurt); gl.uniform3fv(u.uLift, g.lift); gl.uniform3fv(u.uGain, g.gain); gl.uniform2f(u.uRes, RW, RH);
  gl.drawArrays(gl.TRIANGLES, 0, 6); gl.enable(gl.BLEND); cur = null;
}
