// The camera and the lights. The attic is a photograph of a miniature set, shot once per lamp and with its
// shape (which way each surface faces, how deep it sits), so lamps can flicker and a carried candle can light it.
const VS = `#version 300 es
in vec2 p; uniform vec4 uR; out vec2 q; out vec2 w; uniform vec4 uV; // uR: rect in lane units, uV: view (cx,cz,half w,half h)
void main(){ q=p; w=mix(uR.xy,uR.zw,p); gl_Position=vec4((w-uV.xy)/uV.zw,0.,1.); }`;
const LIB = `#version 300 es
precision highp float; in vec2 q,w; out vec4 o;
const vec3 CAM=vec3(6.3,-13.,3.6); const float D=13.55; const vec2 LO=vec2(0.,-.5), SZ=vec2(12.6,3.8);
vec2 ruv(vec2 s){ return vec2((s.x-LO.x)/SZ.x,1.-(s.y-LO.y)/SZ.y); }
vec3 world(vec2 s,float y){ float k=(13.+y)/D; return vec3(CAM.x+(s.x-CAM.x)*k,y,CAM.z+(s.y-CAM.z)*k); }
vec2 lane(vec3 P){ float k=D/(13.+P.y); return vec2(CAM.x+(P.x-CAM.x)*k,CAM.z+(P.z-CAM.z)*k); }
const vec4 MIR=vec4(9.381,1.856,.166,.242); vec2 mrot(vec2 s){ vec2 d=s-MIR.xy; d=vec2(d.x*.996+d.y*.087,d.y*.996-d.x*.087); return d/MIR.zw; } // where the mirror hangs, leaning a little
vec3 lin(vec3 c){ return c*c*(c*.305306+.682171)+c*.012523; }
`;
const ROOM = LIB + `
uniform sampler2D tMoon,tFire,tAlb,tN,tL1,tL2,tVM,tVF,tSprA; uniform vec4 cL; // moon, fire, door, kiln
uniform vec4 uVar; uniform vec4 uC; uniform vec3 uCc; uniform vec4 uSr,uSu; uniform float uSy,uHi; uniform vec3 uFeet[2]; uniform vec2 uPar; uniform float uT,uFill; uniform vec3 uFl;
float shad(vec3 P,vec3 L){ // Nib's own shadow, thrown huge on the wall
  if(P.y<uSy+.12) return 1.; vec3 S=L; S.y=uSy-.62; float t=(uSy-S.y)/(P.y-S.y); vec3 h=S+(P-S)*t; vec2 s=lane(vec3(h.x,uSy,h.z)); vec2 c=(s-uSr.xy)/(uSr.zw-uSr.xy); if(c.x<0.||c.x>1.||c.y<0.||c.y>1.) return 1.;
  float a=0.; vec2 e=vec2(.011,.008)*(P.y-uSy)*1.5; for(int i=0;i<5;i++){ vec2 d=vec2(float(i==1)-float(i==2),float(i==3)-float(i==4))*e; vec2 v=clamp(c+d,0.,1.); a+=texture(tSprA,vec2(mix(uSu.x,uSu.z,v.x),mix(uSu.w,uSu.y,v.y))).a; } return 1.-.86*a/5.; }
void main(){
  vec2 s=w; vec2 uv=ruv(s); if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){ o=vec4(0,0,0,1); return; }
  // small parallax from the set's real depth, so a pan feels like a camera on rails
  // the depth is averaged over a small patch, or the edges of near things tear
  { vec2 u0=uv; float y=0.; for(int i=0;i<8;i++){ float a=float(i)*2.4,r=(float(i)+.5)*.0011; y+=texture(tN,u0+vec2(cos(a),sin(a)*3.3)*r).b; } uv=ruv(s+uPar*.6*(y/8.*3.4-.816-.55)); }
  vec3 n=texture(tN,uv).xyz; float y=n.b*3.4-.816; vec3 P=world(s,y);
  vec3 m=lin(texture(tMoon,uv).rgb),f=lin(texture(tFire,uv).rgb);
  if(uVar.x<uVar.y&&uv.x>uVar.x+.0005&&uv.x<uVar.y-.0005){ vec2 v=vec2((uv.x-uVar.x)/(uVar.y-uVar.x),uv.y); m=lin(texture(tVM,v).rgb); f=lin(texture(tVF,v).rgb); }
  f=mix(vec3(dot(f,vec3(.3,.6,.1))),f,.80); m*=1.+uFill*smoothstep(3.2,4.8,s.x)*(1.-smoothstep(7.6,9.,s.x)); // moonlight bounced to the far side until the candle is lit
  vec2 mq=mrot(s+uPar*.6*1.575); float mr=dot(mq,mq); vec3 c=m*cL.x*vec3(.92,1.,1.12)+f*cL.y;
  if(cL.z>0.) c+=lin(texture(tL1,uv).rgb)*cL.z; if(cL.w>0.) c+=lin(texture(tL2,uv).rgb)*cL.w;
  if(uC.w>0.){ vec3 N=vec3(n.x*2.-1.,0.,n.y*2.-1.); N.y=-sqrt(max(0.,1.-dot(N.xz,N.xz))); vec3 L=uC.xyz-P; float d2=dot(L,L); L/=sqrt(d2); float dif=max(0.,dot(N,L))*.85+.15;
    float sh=1.; if(uHi>.5){ for(int i=1;i<9;i++){ float t=(float(i)-.5+fract(sin(dot(s,vec2(91.7,37.3))+uT)*4375.))/9.; vec3 R=mix(P,uC.xyz,t); float yy=texture(tN,ruv(lane(R))).b*3.4-.816; float g=R.y-yy; if(g>.14&&g<.6) sh-=.24; } sh=max(sh,.12); }
    vec3 a=lin(texture(tAlb,uv).rgb); vec3 H=normalize(L+vec3(0.,-1.,.1)); float sp=pow(max(0.,dot(N,H)),26.)*.10;
    c+=(a*dif+sp)*uCc*uC.w*sh*shad(P,uC.xyz)/(.22+d2*.62); }
  if(mr<1.1){ // the old mirror: the dark half of the attic, the fire from below and the candle where it would show
    float dirt=fract(sin(dot(floor(s*260.),vec2(12.9,78.2)))*43758.)*.10+.95; vec3 g=mix(vec3(.010,.017,.027),vec3(.030,.046,.070),smoothstep(-1.,1.,mq.y+mq.x*.4)); g+=vec3(.10,.035,.010)*cL.y*smoothstep(.3,-1.2,mq.y); g+=vec3(.55,.80,1.2)*.055*smoothstep(.13,.05,abs(mq.x*.8+mq.y*.45-.35));
    vec2 e=s-uFl.xy; g+=vec3(.42,.20,.07)*uFl.z*exp(-dot(e,e)*16.); g*=dirt*(1.-.55*smoothstep(.45,1.,mr)); c=mix(c,g,smoothstep(1.04,.96,mr)); }
  for(int i=0;i<2;i++){ vec3 F=uFeet[i]; if(F.z>0.&&y<2.3){ vec2 d=(P.xy-F.xy)/vec2(F.z,F.z*.62); float k=exp(-dot(d,d)*1.7)*smoothstep(.25,.0,P.z); c*=1.-.72*k; } }
  o=vec4(sqrt(c),1.); }`;
const SPR = LIB + `
uniform sampler2D tA,tB; uniform vec4 uU; uniform vec3 cA,c1,c2,c3; uniform float uFlip,uAl; uniform vec4 uK; uniform vec3 uKc; uniform float uKs,uMir; uniform vec2 uPar;
void main(){ float mk=1.; if(uMir>0.){ vec2 mq=mrot(w+uPar*.6*1.575); mk=smoothstep(1.,.9,dot(mq,mq)); if(mk<=0.) discard; } vec2 c=vec2(uFlip>.5?1.-q.x:q.x,1.-q.y); vec2 uv=mix(uU.xy,uU.zw,c); vec4 a=texture(tA,uv); if(a.a<.01) discard; vec3 b=texture(tB,uv).rgb; b=b*b*3.; vec3 d=lin(a.rgb/a.a);
  vec3 L=cA+(uFlip>.5?b.g:b.r)*c1+(uFlip>.5?b.r:b.g)*c2+b.b*c3; if(uK.w>0.){ vec2 e=w-uK.xy; float dd=dot(e,e); float g=uK.w/(.10+dd*1.5+dd*dd*2.2); float s=smoothstep(-.5,.5,uK.z); float bl=uFlip>.5?b.g:b.r, br=uFlip>.5?b.r:b.g; L+=uKc*g*(mix(bl,br,s)*.62+b.b*.34); } // thin cool edge light from the window side, so dark puppets lift off dark walls as on a film set
  vec2 px=1./vec2(textureSize(tA,0)),dir=vec2(uFlip>.5?1.:-1.,-.9)*px; float e1=a.a-texture(tA,uv+dir*2.5).a,e2=a.a-texture(tA,uv+dir*5.).a; L+=vec3(.42,.62,1.)*.75*clamp(e1*.6+e2*.4,0.,1.); if(uMir>0.) L*=uMir; float al=a.a*uAl*mk; o=vec4(sqrt(d*L)*al,al); }`;
const FLM = LIB + `uniform float uT,uK; uniform vec3 uFc;
void main(){ vec2 p=(q-vec2(.5,.16))*vec2(2.,2.6); float s=floor(uT*12.); float r1=fract(sin(s*12.98)*43758.),r2=fract(sin(s*78.2)*9631.); p.x+=(r1-.5)*.12*max(p.y,0.)*2.; float h=.62+.10*r2; float t=clamp(p.y/h,-.2,1.2);
  float wd=.155*pow(max(0.,sin(3.14159*pow(clamp((p.y+.09)/(h+.09),0.,1.),.62))),1.1); float body=smoothstep(.035,-.02,abs(p.x)-wd)*step(-.09,p.y)*step(p.y,h);
  vec3 c=mix(vec3(1.,.42,.06),vec3(1.,.86,.45),smoothstep(1.,.25,t))*mix(vec3(.35,.4,1.),vec3(1.),smoothstep(-.12,.16,p.y)); c*=mix(.62,1.,smoothstep(wd,wd*.2,abs(p.x)));
  o=vec4(c*body*uK,body*uK); }`;
const GLO = LIB + `uniform vec3 uG; void main(){ vec2 p=q*2.-1.; float d=dot(p,p); float g=max(0.,1.-d); o=vec4(uG*g*g*g,0.); }`;
const BEAM = LIB + `uniform float uT,uK; float h(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
void main(){ float x=q.x-(.72-.55*(1.-q.y)); float b=smoothstep(.20,.0,abs(x))*(.35+.65*q.y)*smoothstep(0.,.12,q.y)*smoothstep(1.,.9,q.y); b*=.8+.2*sin(q.x*40.+q.y*9.); float s=floor(uT*12.)/12.; float m=0.;
  for(int i=0;i<16;i++){ float k=float(i); vec2 c=fract(vec2(h(vec2(k,1.))+s*.010*(h(vec2(k,2.))-.4),h(vec2(k,3.))-s*.014*h(vec2(k,4.)))); m+=smoothstep(.005,.0,length((q-c)*vec2(1.,1.35)))*(.4+.6*h(vec2(k,5.))); }
  o=vec4(vec3(.42,.62,1.)*(b*.15+m*b*1.5)*uK,0.); }`;
const FG = LIB + `uniform sampler2D tF; uniform vec3 uTint; void main(){ vec4 a=texture(tF,vec2(q.x,1.-q.y)); o=vec4(sqrt(lin(a.a>0.?a.rgb/a.a:a.rgb)*uTint)*a.a,a.a); }`;
const BLUR = LIB + `uniform sampler2D tS; uniform vec2 uD; void main(){ vec2 u=q; vec3 c=vec3(0.); float W=0.; for(int i=-5;i<=5;i++){ float k=exp(-float(i*i)*.09); vec3 s=texture(tS,u+uD*float(i)).rgb; if(uD.y==0.) { s*=s; s=max(vec3(0.),s-.42)*1.35; } c+=s*k; W+=k; } o=vec4(c/W,1.); }`;
const POST = LIB + `uniform sampler2D tS,tG; uniform float uT,uFade,uFear; uniform vec2 uPx; float h(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }
void main(){ float s=floor(uT*12.); vec2 u=q+vec2(h(vec2(s,1.))-.5,h(vec2(s,7.))-.5)*uPx*1.1; vec2 e=q-.5; float r=dot(e,e); float bl=smoothstep(.10,.42,r)+smoothstep(.30,.5,abs(e.y))*.5;
  vec3 c=texture(tS,u).rgb; if(bl>.02){ vec3 b=c; for(int i=0;i<8;i++){ float a=float(i)*.785+.3; b+=texture(tS,u+vec2(cos(a),sin(a))*uPx*3.4*bl*(i%2==0?1.:.55)).rgb; } c=b/9.; }
  c*=c; c+=texture(tG,q).rgb*.62; c*=1.-r*(1.05+uFear*1.4); float l=dot(c,vec3(.21,.72,.07)); c=mix(vec3(l),c,1.05-uFear*.35); c=c*1.12; c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14)*1.02; c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*vec3(1.02,1.,.96)+vec3(.0,.006,.014),.8);
  c+=(h(q*vec2(913.,701.)+s*.13)-.5)*.035; c*=(1.-.018*h(vec2(s,3.)))*uFade; o=vec4(c,1.); }`;

const MY = 2.125; // how deep the mirror hangs
export class Film {
  constructor(cv, hi) {
    const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.__manual }); if (!gl) throw new Error('This game needs WebGL 2.');
    this.cv = cv; this.hi = hi; this.P = {}; this.T = {}; this.J = {};
    for (const [k, f] of Object.entries({ ROOM, SPR, FLM, GLO, BEAM, FG, BLUR, POST })) this.P[k] = this.prog(f);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.black = this.tex(null);
  }
  prog(fs) {
    const gl = this.gl, p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
    gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i), nm = a.name.replace('[0]', ''); u[nm] = gl.getUniformLocation(p, a.name); } return { p, u };
  }
  tex(img, pre) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pre); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    if (img) gl.texImage2D(gl.TEXTURE_2D, 0, pre ? gl.RGBA : gl.RGB, pre ? gl.RGBA : gl.RGB, gl.UNSIGNED_BYTE, img); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return t;
  }
  async load(base, step) {
    const max = this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE), small = max < 4096 || !this.hi && (navigator.deviceMemory || 8) <= 3;
    const one = async (n, pre, shrink) => { const r = await fetch(base + n + '.webp?v=2'); if (!r.ok) throw Error(n); const i = new Image(), url = URL.createObjectURL(await r.blob()); i.src = url; await i.decode(); URL.revokeObjectURL(url); let s = i; if (shrink && small) { s = document.createElement('canvas'); s.width = i.width >> 1; s.height = i.height >> 1; s.getContext('2d').drawImage(i, 0, 0, s.width, s.height); } this.T[n] = this.tex(s, pre); if (s !== i) s.width = 0; step(); };
    const J = async n => { this.J[n] = await (await fetch(base + n + '.json')).json(); step(); };
    const L = [...['base_moon', 'base_fire', 'base_alb', 'base_n'].map(n => () => one(n, 0, 1)), ...['door', 'kiln', 'ward'].flatMap(v => [() => one(v + '_moon', 0, 1), () => one(v + '_fire', 0, 1)]), () => one('light_door'), () => one('light_kiln'), () => one('fg', 1), ...['nib', 'miss'].flatMap(v => [() => J(v), () => one(v + '_a', 1), () => one(v + '_b')])];
    this.count = L.length; let i = 0; await Promise.all([0, 1, 2].map(async () => { while (i < L.length) await L[i++](); }));
  }
  size(w, h) {
    const gl = this.gl; if (this.W === w && this.H === h) return; this.W = w; this.H = h; this.cv.width = w; this.cv.height = h; const mk = (w, h) => { const t = this.tex(null); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h }; };
    for (const k of ['A', 'B', 'C']) if (this[k]) { gl.deleteTexture(this[k].t); gl.deleteFramebuffer(this[k].f); } this.A = mk(w, h); this.B = mk(w >> 2, h >> 2); this.C = mk(w >> 2, h >> 2);
  }
  use(k, rect, tex, uni) {
    const gl = this.gl, { p, u } = this.P[k]; gl.useProgram(p); gl.uniform4f(u.uR, ...rect); gl.uniform4f(u.uV, ...(this.full ? [.5, .5, .5, .5] : this.view));
    let i = 0; for (const n in tex) { if (u[n] === undefined) continue; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[n] || this.black); gl.uniform1i(u[n], i++); }
    for (const n in uni) { if (u[n] === undefined) continue; const v = uni[n]; if (typeof v === 'number') gl.uniform1f(u[n], v); else if (n === 'uFeet') gl.uniform3fv(u[n], v); else gl['uniform' + v.length + 'fv'](u[n], v); } gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  // where a frame of a puppet lands, in lane units
  rect(who, frame, x, y, dir) {
    const A = this.J[who], f = A.f[frame] || A.f[Object.keys(A.f)[0]], k = 13.55 / (13 + y), [ux, uy, uw, uh] = f.u, [W, H] = A.size; const gx = 6.3 + (x - 6.3) * k, w = uw / A.den * k, h = uh / A.den * k, gz = z => 3.6 + (z - 3.6) * k; const x0 = dir > 0 ? gx + f.x * k : gx - f.x * k - w, z1 = gz(f.z);
    return { r: [x0, z1 - h, x0 + w, z1], u: [ux / W, uy / H, (ux + uw) / W, (uy + uh) / H], f, wick: f.w && [gx + dir * f.w[0] * k, gz(f.w[1])] };
  }
  // a point beside Nib, seen in the mirror
  inMirror([x, z, k], n) { const a = 13.55 / (13 + n.y), b = 13.55 / (13 + MY * 2 - n.y), q = b / a; return [6.3 + (x - 6.3) * q, 3.6 + (z - 3.6) * q, k]; }
  draw(S) {
    const gl = this.gl, T = this.T; this.view = S.view; this.full = false; gl.bindFramebuffer(gl.FRAMEBUFFER, this.A.f); gl.viewport(0, 0, this.W, this.H); gl.disable(gl.BLEND);
    const nb = S.nib && this.rect('nib', S.nib.f, S.nib.x, S.nib.y, S.nib.dir), v = S.variant, br = { door: [.30, .43], kiln: [.80, 1], ward: [.42, .56] }[v] || [1, 0]; const flip = nb && S.nib.dir < 0;
    this.use('ROOM', [0, -.5, 12.6, 3.3], { tMoon: T.base_moon, tFire: T.base_fire, tAlb: T.base_alb, tN: T.base_n, tL1: T.light_door, tL2: T.light_kiln, tVM: T[v + '_moon'], tVF: T[v + '_fire'], tSprA: T.nib_a },
      { cL: S.lights, uVar: [...br, 0, 0], uC: S.candle, uCc: S.candleCol.map(v => v * 1.35), uSr: nb ? nb.r : [99, 99, 100, 100], uSu: nb ? (flip ? [nb.u[2], nb.u[1], nb.u[0], nb.u[3]] : nb.u) : [0, 0, 1, 1], uSy: S.nib ? S.nib.y : 0, uHi: this.hi ? 1 : 0, uFeet: [S.nib ? S.nib.x : 0, S.nib ? S.nib.y : 0, S.nib ? .30 : 0, S.miss ? S.miss.x : 0, S.miss ? S.miss.y : 0, S.miss ? .62 : 0], uPar: S.par, uT: S.t, uFill: S.fill || 0, uFl: S.flame ? this.inMirror(S.flame, S.nib) : [0, 0, 0] });
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const lit = s => ({ cA: s.amb, c1: s.L, c2: s.R, c3: s.F, uK: s.k || [0, 0, 0, 0], uKc: [1, .60, .31] });
    if (S.nib) { const n = S.nib, b = this.rect('nib', n.f, n.x, MY * 2 - n.y, n.dir); if (b.r[2] > 9.2 && b.r[0] < 9.56) this.use('SPR', b.r, { tA: T.nib_a, tB: T.nib_b }, { uU: b.u, uFlip: n.dir < 0 ? 1 : 0, uAl: 1, uMir: .62, uPar: S.par, ...lit(n), uK: [0, 0, 0, 0], c3: n.k && n.k[3] > .01 ? n.F.map((v, i) => v + [.34, .19, .09][i]) : n.F }); }
    for (const [x, z, a, h, i] of S.fire || []) this.use('FLM', [x - a, z - h * .17, x + a, z + h * .83], {}, { uT: S.t + i * 3.7, uK: .8 });
    for (const [w, s] of [['miss', S.miss], ['nib', S.nib]]) if (s) { const b = this.rect(w, s.f, s.x, s.y, s.dir); this.use('SPR', b.r, { tA: T[w + '_a'], tB: T[w + '_b'] }, { uU: b.u, uFlip: s.dir < 0 ? 1 : 0, uAl: s.a ?? 1, uMir: 0, ...lit(s) }); }
    if (S.flame) { const [x, z, k] = S.flame; this.use('FLM', [x - .085, z - .045, x + .085, z + .215], {}, { uT: S.t, uK: k }); }
    gl.blendFunc(gl.ONE, gl.ONE);
    if (S.flame) { const [x, z, k] = S.flame, r = 1.15; this.use('GLO', [x - r, z - r, x + r, z + r], {}, { uG: [.17 * k, .09 * k, .035 * k] }); }
    for (const g of S.glows || []) this.use('GLO', [g[0] - g[2], g[1] - g[2], g[0] + g[2], g[1] + g[2]], {}, { uG: g[3] });
    this.use('BEAM', [1.9, -.35, 4.5, 2.5], {}, { uT: S.t, uK: S.beam ?? 1 });
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    if (S.fg !== 0 && this.view[2] > this.view[3] * 1.4) { const pw = 14.6 * 1.12, ph = pw * 620 / 2200, x0 = 6.3 - pw / 2 - (this.view[0] - 6.3) * .42, c = this.view[1]; this.use('FG', [x0, c - ph * .5, x0 + pw, c + ph * .5], { tF: T.fg }, { uTint: S.fgTint }); }
    gl.disable(gl.BLEND); this.full = true;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.B.f); gl.viewport(0, 0, this.B.w, this.B.h); this.use('BLUR', [0, 0, 1, 1], { tS: this.A.t }, { uD: [1.6 / this.B.w, 0] });
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.C.f); this.use('BLUR', [0, 0, 1, 1], { tS: this.B.t }, { uD: [1e-9, 1.6 / this.B.h] });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.W, this.H); this.use('POST', [0, 0, 1, 1], { tS: this.A.t, tG: this.C.t }, { uT: S.t, uFade: S.fade, uFear: S.fear, uPx: [1 / this.W * this.H / 720, 1 / 720] });
  }
}
