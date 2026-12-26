// Small WebGL2 sprite batcher. Everything on the court is textured triangles with a tint, an added glow colour and an optional depth (w) for true perspective.
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec2 u; layout(location=2) in vec4 m; layout(location=3) in vec4 a;
uniform vec2 r; out vec2 v; out vec4 cm; out vec4 ca;
void main(){ v=u; cm=m; ca=a; vec2 q=vec2(p.x/r.x*2.-1., 1.-p.y/r.y*2.); gl_Position=vec4(q*p.z,0.,p.z); }`;
const FS = `#version 300 es
precision mediump float; in vec2 v; in vec4 cm; in vec4 ca; uniform sampler2D t; out vec4 o;
void main(){ vec4 c=texture(t,v); c.rgb*=cm.rgb; c*=cm.a; c.rgb=mix(c.rgb, ca.rgb*c.a, ca.a); o=c; }`;
const MAX = 12000, STR = 28;

export class GL {
  constructor(cv) {
    this.cv = cv;
    const g = this.g = cv.getContext('webgl2', { alpha: false, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
    if (!g) throw new Error('This browser has no WebGL2.');
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(x)); return x; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); g.useProgram(p);
    this.ur = g.getUniformLocation(p, 'r');
    this.buf = new ArrayBuffer(MAX * STR); this.f = new Float32Array(this.buf); this.b = new Uint8Array(this.buf); this.n = 0;
    this.vb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.vb); g.bufferData(g.ARRAY_BUFFER, MAX * STR, g.DYNAMIC_DRAW);
    [[0, 3, g.FLOAT, false, 0], [1, 2, g.FLOAT, false, 12], [2, 4, g.UNSIGNED_BYTE, true, 20], [3, 4, g.UNSIGNED_BYTE, true, 24]].forEach(([i, c, t, n, o]) => { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, c, t, n, STR, o); });
    g.enable(g.BLEND); this.blend(0);
    this.tex = null; this.m = [255, 255, 255, 255]; this.a = [0, 0, 0, 0]; this.draws = 0;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    cv.addEventListener('webglcontextrestored', () => location.reload());
  }
  texture(src, o = {}) {
    const g = this.g, t = g.createTexture(); this.flush(); this.tex = null; g.bindTexture(g.TEXTURE_2D, t);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    const w = o.mirror ? g.MIRRORED_REPEAT : g.CLAMP_TO_EDGE; g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, w); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    const an = g.getExtension('EXT_texture_filter_anisotropic'); if (an && o.aniso) g.texParameterf(g.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return { t, w: src.width, h: src.height };
  }
  free(t) { if (t) { this.flush(); this.g.deleteTexture(t.t); if (this.tex === t) this.tex = null; } }
  begin(w, h) { const g = this.g; g.viewport(0, 0, this.cv.width, this.cv.height); g.uniform2f(this.ur, w, h); g.clearColor(.05, .03, .09, 1); g.clear(g.COLOR_BUFFER_BIT); this.draws = 0; }
  blend(add) { if (this.bl === add) return; this.flush(); this.bl = add; const g = this.g; g.blendFunc(g.ONE, add ? g.ONE : g.ONE_MINUS_SRC_ALPHA); }
  use(t) { if (this.tex !== t) { this.flush(); this.tex = t; this.g.bindTexture(this.g.TEXTURE_2D, t.t); } }
  tint(r = 1, g = 1, b = 1, a = 1) { const m = this.m; m[0] = Math.min(255, r * 255); m[1] = Math.min(255, g * 255); m[2] = Math.min(255, b * 255); m[3] = Math.max(0, Math.min(255, a * 255)); }
  glow(r = 0, g = 0, b = 0, k = 0) { const a = this.a; a[0] = r * 255; a[1] = g * 255; a[2] = b * 255; a[3] = Math.max(0, Math.min(255, k * 255)); }
  v(x, y, u, v, w = 1) {
    const i = this.n * 7, j = this.n * STR; this.f[i] = x; this.f[i + 1] = y; this.f[i + 2] = w; this.f[i + 3] = u; this.f[i + 4] = v;
    const b = this.b, m = this.m, a = this.a; b[j + 20] = m[0]; b[j + 21] = m[1]; b[j + 22] = m[2]; b[j + 23] = m[3]; b[j + 24] = a[0]; b[j + 25] = a[1]; b[j + 26] = a[2]; b[j + 27] = a[3]; this.n++;
  }
  room(n) { if (this.n + n > MAX) this.flush(); }
  // corners in order: top-left, top-right, bottom-right, bottom-left
  quad(ax, ay, bx, by, cx, cy, dx, dy, u0, v0, u1, v1) {
    this.room(6); this.v(ax, ay, u0, v0); this.v(bx, by, u1, v0); this.v(cx, cy, u1, v1); this.v(ax, ay, u0, v0); this.v(cx, cy, u1, v1); this.v(dx, dy, u0, v1);
  }
  rect(x, y, w, h, u0 = 0, v0 = 0, u1 = 1, v1 = 1) { this.quad(x, y, x + w, y, x + w, y + h, x, y + h, u0, v0, u1, v1); }
  flush() {
    if (!this.n) return; const g = this.g; g.bufferSubData(g.ARRAY_BUFFER, 0, this.b.subarray(0, this.n * STR)); g.drawArrays(g.TRIANGLES, 0, this.n); this.n = 0; this.draws++;
  }
}
