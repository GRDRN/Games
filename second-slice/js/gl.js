// The painted room around you: one full-turn picture per spot, layers laid on top of it, and the way one page melts into the next.
const VS = `#version 300 es
in vec2 p; out vec2 q; void main(){ q=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 q; out vec4 O;
uniform sampler2D A,B,P; uniform vec2 R; uniform vec4 V; uniform float yaw,T,mixr,edge,boil,snapz,glow; uniform vec3 paper;
float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
float fb(vec2 p){ return n(p)*.5+n(p*2.1+7.)*.27+n(p*4.3+3.)*.15+n(p*9.+1.)*.08; }
const float PI=3.14159265;
vec3 pano(vec2 px){ // px from the middle, y up; V = yaw, pitch, focal length, 0
  float c=cos(V.y),s=sin(V.y); float y=V.z*c-px.y*s, z=V.z*s+px.y*c;
  float a=atan(px.x,y)+V.x-yaw, e=atan(z,length(vec2(px.x,y))); float u=fract(a/(2.*PI)+.5); float v=((.5-e/PI)-.13)/.74;
  vec2 w=(vec2(n(vec2(u*900.,v*330.)+floor(T*3.)*17.),n(vec2(u*900.,v*330.)+floor(T*3.)*17.+50.))-.5)*boil; u=fract(u+w.x/6144.); v=clamp(v+w.y/2273.,.0008,.9992);
  float l=u*2.; vec3 k=l<1.?texture(A,vec2(clamp(l,.00018,.99982),v)).rgb:texture(B,vec2(clamp(l-1.,.00018,.99982),v)).rgb; return k; }
void main(){
  vec2 px=(q-.5)*R; vec3 c=pano(px);
  if(mixr<1.){ // watercolor bloom from the old page to the new one
    vec2 sq=(q-.5)/snapz+.5; vec3 o=texture(P,sq).rgb; float asp=R.x/R.y; vec2 m=vec2(q.x*asp,q.y);
    float d=fb(m*3.2)*.75+length((q-.5)*vec2(min(asp,1.4),1.))*.42; float t=mixr*1.28-.14; float k=smoothstep(t+.03,t-.03,d); float r=smoothstep(.06,.0,abs(d-t-.02)); c=mix(o,c,k); c=mix(c,c*vec3(.80,.74,.80),r*.55); }
  float mn=min(R.x,R.y); vec2 f=px/mn; 
  c+=glow*vec3(1.,.72,.36)*pow(max(0.,1.-length((q-vec2(.5,.45))*1.1)),2.)*.10;
  vec2 e2=(R*.5-abs(px)); float ed=min(e2.x,e2.y); float ns=(fb(px*.018)-.5)*edge*1.1+(n(px*.16)-.5)*edge*.22; float k=smoothstep(edge*.52,edge*.72,ed+ns);
  float g=(n(px*.55)-.5)*.022+(n(px*.13)-.5)*.016; c*=1.+g*1.2; float dk=smoothstep(edge*.5,edge*.75,ed+ns)*smoothstep(edge*2.0,edge*.8,ed+ns); c*=1.-dk*.10;
  float vg=smoothstep(.45,.98,length((q-.5)*vec2(1.05,1.05))); c*=1.-vg*.12;
  c=mix(paper*(1.+g),c,k); O=vec4(c,1.); }`;
export function stage(cv, small) {
  const gl = cv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance', preserveDrawingBuffer: false }); if (!gl) return null;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  const U = {}; for (const k of ['A', 'B', 'P', 'R', 'V', 'yaw', 'T', 'mixr', 'edge', 'boil', 'snapz', 'glow', 'paper']) U[k] = gl.getUniformLocation(pr, k);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const lp = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([250, 240, 220, 255])); return t; };
  const TA = tex(), TB = tex(), TP = tex(); gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1); gl.uniform1i(U.P, 2);
  const work = document.createElement('canvas'), wx = work.getContext('2d', { alpha: false });
  const S = { gl, cv, yaw: 0, pitch: 0, node: null, mix: 1, z: 0, T: 0, boil: 1.5, glow: 0, w: 0, h: 0, dpr: 1, ready: false, dur: 1.1 };
  S.size = (w, h, dpr) => { S.w = w; S.h = h; S.dpr = dpr; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); };
  S.f = () => { const m = Math.max(S.w, S.h), a = m / Math.min(S.w, S.h), d = (72 + Math.min(1, (a - 1) / .8) * 14) * Math.PI / 180; return m / 2 / Math.tan(d / 2); };
  S.maxPitch = () => Math.max(.05, (66.2 * Math.PI / 180) - Math.atan(S.h / 2 / S.f()));
  S.project = d => { const s = Math.sin(S.yaw), c = Math.cos(S.yaw), x = d[0] * c - d[1] * s, y = d[0] * s + d[1] * c, cp = Math.cos(S.pitch), sp = Math.sin(S.pitch), f = y * cp + d[2] * sp, u = -y * sp + d[2] * cp; if (f < .05) return null; const k = S.f() / f; return [S.w / 2 + x * k, S.h / 2 - u * k, f]; };
  S.turn = (dx, dy) => { const f = S.f(); S.yaw += dx / f; S.pitch -= dy / f; }; // drag right looks right, drag up looks up
  S.draw = () => {
    gl.viewport(0, 0, cv.width, cv.height); gl.useProgram(pr); [TA, TB, TP].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); });
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform4f(U.V, S.yaw, S.pitch, S.f() * S.dpr, 0); gl.uniform1f(U.yaw, S.node ? S.node.yaw * Math.PI / 180 : 0); gl.uniform1f(U.T, S.T); gl.uniform1f(U.mixr, S.mix); gl.uniform1f(U.edge, Math.min(18, 9 + Math.min(S.w, S.h) * .012) * S.dpr); gl.uniform1f(U.boil, S.boil); gl.uniform1f(U.snapz, 1 + S.z * Math.min(1, S.mix) * .5); gl.uniform1f(U.glow, S.glow); gl.uniform3f(U.paper, .984, .949, .878);
    gl.drawArrays(gl.TRIANGLES, 0, 3); };
  S.snap = z => { S.mix = 1; S.draw(); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, TP); gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, cv.width, cv.height, 0); S.mix = 0; S.z = z || 0; };
  S.lay = (base, list) => { // base picture, then the layers for right now, painted into two halves
    const W = base.naturalWidth, H = base.naturalHeight, hw = W / 2; work.width = hw; work.height = H; let up = 0;
    for (const [i, t] of [[0, TA], [1, TB]]) { wx.setTransform(1, 0, 0, 1, 0, 0); wx.drawImage(base, -i * hw, 0); for (const [im, x, y] of list) { const k = W / 6144; for (const o of [0, -W, W]) wx.drawImage(im, x * k - i * hw + o, y * k, im.naturalWidth * k, im.naturalHeight * k); } gl.activeTexture(gl.TEXTURE0 + up++); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, work); }
    work.width = work.height = 1; S.ready = true; };
  S.grab = () => { S.draw(); return cv; };
  return S;
}
