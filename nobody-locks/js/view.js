// The picture: a painted-by-light room all around you, a living face in it, and a real cork board you can walk up to.
import * as T from '../lib/three.module.js';
export { T };
const R = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
export const LOC = {
  studio: { plate: 'studio.webp', yaw: 0, pitch: 7, box: [-1.95, 2.1, 0, 2.42, -1.6, 1.9], desk: .745, glow: [[31.5, -4.5, 7, .05], [-31.5, 40, 9, 0]], win: [1.35, 1.97, 1.12, 2.02, -1.63, 0], dust: .35 },
  ferry: { plate: 'ferry.webp', face: 'ferry', glow: [[-37, -21, 6, .22]], win: null, steam: [-.36, .84, -.86], dust: .5, person: [-1, -14] },
  shop: { plate: 'shop.webp', face: 'shop', glow: [[36, -19, 7, .20]], win: [.85, 1.95, 1.05, 2.05, -3.36, 1], steam: [-.40, .88, -.92], dust: .3, person: [3, -14] },
  kitchen: { plate: 'kitchen.webp', face: 'kitchen', glow: [], win: null, steam: [-.38, .83, -.80], dust: 1, person: [2, -14] },
};
export const LOOKS = ['calm', 'blink', 'ta', 'tb', 'tc', 'hard', 'hta', 'sad', 'sta', 'warm', 'away'];
const EYE = new T.Vector3(0, 1.22, 0);
const FILM = `uniform vec2 uRes;uniform float uT,uFade,uGrain;float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 film(vec3 c){vec2 q=gl_FragCoord.xy/uRes-.5;float v=1.-dot(q,q)*.62;float g=h1(floor(gl_FragCoord.xy/1.5)+fract(uT*7.)*91.)-.5;c+=g*.045*uGrain*(1.-c.g*.6);return c*v*uFade;}`;
export class View {
  constructor(canvas, lite) {
    this.c = canvas; this.lite = lite; this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); this.r.outputColorSpace = T.LinearSRGBColorSpace; this.r.setClearColor(0);
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(50, 1, .02, 60); this.scene.add(this.cam); this.u = { uRes: { value: new T.Vector2(1, 1) }, uT: { value: 0 }, uFade: { value: 0 }, uGrain: { value: 1 } };
    this.yaw = 0; this.pitch = 0; this.vy = 0; this.vp = 0; this.fov = 50; this.tfov = 50; this.pos = EYE.clone(); this.tpos = EYE.clone(); this.tyaw = null; this.tpitch = null; this.board = 0; this.tb = 0; this.bx = 0; this.by = 0; this.bd = 1.3; this.tex = new T.TextureLoader(); this.loc = null; this.face = { a: 'calm', b: 'calm', k: 1, speed: 11 }; this.scale = 1; this.breath = 0;
    this.room = null; this.load1 = {};
  }
  img(f) { return this.load1[f] ||= new Promise((ok, no) => this.tex.load('a/' + f, t => { t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = 4; ok(t); }, undefined, () => { delete this.load1[f]; no(new Error('missing ' + f)); })); }
  async open(name) {
    const L = LOC[name], tx = {}; const get = async (k, f) => { tx[k] = await this.img(f); };
    await Promise.all([get('plate', L.plate), ...(L.face ? LOOKS.map(k => get(k, `${L.face}_${k}.webp`)) : []), ...(name === 'ferry' ? [get('nobook', 'ferry_nobook.webp')] : []), ...(name === 'studio' ? [get('onair', 'studio_onair.webp')] : [])]);
    this.close(); this.loc = name; this.L = L; this.tx = tx;
    const g = this.room = new T.Group(); this.scene.add(g);
    // the room is thrown back onto its own walls, so stepping closer moves things properly
    const nu = 88, nv = 46, P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const lo = (-66 + 132 * i / nu) * R, la = (-34 + (L.box ? 86 : 68) * j / nv) * R, d = [Math.sin(lo) * Math.cos(la), Math.sin(la), -Math.cos(lo) * Math.cos(la)]; let t = 9;
      if (L.box) { const b = L.box; t = Math.min(d[0] > 0 ? b[1] / d[0] : b[0] / Math.min(-1e-6, d[0]), d[1] > 0 ? (b[3] + 1.2 - EYE.y) / d[1] : (b[2] - EYE.y) / Math.min(-1e-6, d[1]), b[4] / d[2]); if (d[1] < 0) { const q = (L.desk - EYE.y) / Math.min(-1e-6, d[1]); if (d[2] * q < -.86 && Math.abs(d[0] * q) < 1.55) t = Math.min(t, q); } } P.push(d[0] * t, EYE.y + d[1] * t, d[2] * t); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; I.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); }
    const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setIndex(I);
    const bx = FACEBOX[name] || [0, 1, 0, 1], gl = [...(L.glow || []), [0, 0, 1, 0], [0, 0, 1, 0]].slice(0, 2);
    this.m = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...this.u, tP: { value: tx.plate }, tA: { value: tx.calm || tx.plate }, tB: { value: tx.calm || tx.plate }, uK: { value: 1 }, uFace: { value: L.face ? 1 : 0 }, uBox: { value: new T.Vector4(bx[0], bx[1], bx[2], bx[3]) }, uG0: { value: new T.Vector4(...gl[0]) }, uG1: { value: new T.Vector4(...gl[1]) }, uFl: { value: new T.Vector2(0, 0) }, uLamp: { value: 1 }, uBr: { value: 0 }, uPer: { value: new T.Vector2(...(L.person || [0, -90])) }, tX: { value: tx.nobook || tx.onair || tx.plate }, uX: { value: 0 }, uXB: { value: new T.Vector4(...(name === 'ferry' ? [2, 52, -34, -12] : [-66, 66, -34, 34])) }, uWarm: { value: 0 } },
      vertexShader: 'varying vec3 vP;void main(){vP=position-vec3(0.,1.22,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `precision highp float;varying vec3 vP;uniform sampler2D tP,tA,tB,tX;uniform float uK,uFace,uLamp,uBr,uX,uWarm;uniform vec4 uBox,uG0,uG1,uXB;uniform vec2 uFl,uPer;${FILM}
      vec2 inb(vec2 a,vec4 b){return vec2((a.x-b.x)/(b.y-b.x),(a.y-b.z)/(b.w-b.z));}float edge(vec2 q,float w){vec2 e=min(q,1.-q);return smoothstep(0.,w,e.x)*smoothstep(0.,w,e.y);}
      void main(){vec3 d=normalize(vP);vec2 a=vec2(atan(d.x,-d.z),asin(d.y))*57.29578;a.y=min(a.y,33.6);
       // breathing: the shoulders rise, the head follows a little
       vec2 q=(a-uPer)/vec2(13.,15.);float w=exp(-dot(q,q)*1.6)*step(.5,uFace);a.y-=uBr*.10*w;a.x-=sin(uT*.37)*.05*w*smoothstep(-16.,0.,a.y);
       vec2 uv=vec2((a.x+66.)/132.,(a.y+34.)/68.);vec3 c=texture2D(tP,uv).rgb;
       if(uX>0.){vec2 x=inb(a,uXB);if(x.x>0.&&x.x<1.&&x.y>0.&&x.y<1.)c=mix(c,texture2D(tX,x).rgb,uX*(uXB.x<-60.?1.:smoothstep(0.,.06,x.x)*smoothstep(0.,.06,1.-x.x)*smoothstep(0.,.08,1.-x.y)));}
       if(uFace>.5){vec2 x=inb(a,uBox);if(x.x>0.&&x.x<1.&&x.y>0.&&x.y<1.){vec3 f=mix(texture2D(tA,x).rgb,texture2D(tB,x).rgb,uK);c=mix(c,f,edge(x,.10));}}
       float l=dot(c,vec3(.3,.55,.15));c*=mix(1.,uLamp,smoothstep(.05,.75,l));
       vec2 g=(a-uG0.xy)/uG0.z;c+=c*vec3(1.4,.62,.22)*exp(-dot(g,g))*uFl.x*6.+vec3(1.,.42,.12)*exp(-dot(g,g)*1.4)*uFl.x*.35;g=(a-uG1.xy)/uG1.z;c+=c*vec3(1.4,.62,.22)*exp(-dot(g,g))*uFl.y*6.;
       c=mix(c,c*vec3(1.06,.90,.86),uWarm);gl_FragColor=vec4(film(c),1.);}` });
    const mesh = new T.Mesh(G, this.m); mesh.frustumCulled = false; mesh.renderOrder = -10; g.add(mesh);
    if (L.win) { const [x0, x1, y0, y1, z, snow] = L.win, w = new T.Mesh(new T.PlaneGeometry(x1 - x0, y1 - y0), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { ...this.u, uFlash: { value: 0 } }, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 v;uniform float uFlash;${FILM}
       float bar(vec2 p){float a=smoothstep(.035,.05,min(min(p.x,1.-p.x),abs(p.x-.5)+.012))*smoothstep(.03,.045,min(min(p.y,1.-p.y),abs(p.y-.5)));return a;}
       void main(){float o=0.;${snow ? `for(int i=0;i<3;i++){float f=float(i),s=7.+f*5.;vec2 p=v*vec2(s,s)+vec2(sin(uT*.4+f*2.+v.y*3.)*.35,uT*(.55-.1*f));vec2 k=floor(p),q=fract(p)-.5;float r=h1(k+f*17.);q+=vec2(r-.5,h1(k+3.)-.5)*.6;o+=smoothstep(.11,.02,length(q))*step(.45,r)*(.55-.12*f);}` : `for(int i=0;i<3;i++){float f=float(i);vec2 p=vec2(v.x*(16.+f*11.),v.y*2.2+f*.37);float k=floor(p.x),r=h1(vec2(k,f));float y=fract(p.y+uT*(.10+.45*r*r)+r*7.);float x=fract(p.x)-.5+.10*sin(p.y*9.+r*20.);o+=smoothstep(.16,.02,abs(x))*(smoothstep(.0,.03,y)*smoothstep(.5,.03,y)*.18+smoothstep(.035,.0,abs(y-.03))*.55)*step(.35,r);}o+=uFlash*.35;`}
       gl_FragColor=vec4(film(vec3(.55,.66,.85)*o*bar(v)),1.);}` })); w.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); w.renderOrder = -9; g.add(w); this.winm = w.material; }
    if (L.steam) { const s = new T.Mesh(new T.PlaneGeometry(.12, .24), new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: this.u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;varying vec2 v;${FILM}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
       void main(){float x=v.x-.5+(n(vec2(v.y*3.-uT*.5,1.))-.5)*.55*v.y;float a=n(vec2(v.x*5.,v.y*4.-uT*.7))*n(vec2(v.x*9.+3.,v.y*7.-uT*1.1));a*=smoothstep(.24,.0,abs(x))*smoothstep(0.,.12,v.y)*smoothstep(1.,.25,v.y);gl_FragColor=vec4(film(vec3(.9,.93,1.)*a*.55),1.);}` })); s.position.set(L.steam[0], L.steam[1] + .10, L.steam[2]); s.lookAt(EYE); s.renderOrder = -8; g.add(s); }
    { const n = this.lite ? 60 : 130, a = new Float32Array(n * 3), k = new Float32Array(n); for (let i = 0; i < n; i++) { a.set([(Math.random() - .5) * 2.6, .5 + Math.random() * 1.6, -.5 - Math.random() * .9], i * 3); k[i] = Math.random(); } const q = new T.BufferGeometry(); q.setAttribute('position', new T.BufferAttribute(a, 3)); q.setAttribute('k', new T.BufferAttribute(k, 1)); const p = new T.Points(q, new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, uniforms: { ...this.u, uA: { value: L.dust } }, vertexShader: 'attribute float k;uniform float uT;uniform vec2 uRes;varying float vA;void main(){vec3 p=position;p.x+=sin(uT*.11+k*40.)*.12;p.y+=sin(uT*.07+k*90.)*.10;p.z+=sin(uT*.05+k*20.)*.08;vec4 m=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(uRes.y*.0026*(.5+k)/-m.z,1.,9.);vA=(.35+.65*sin(uT*(.3+k)+k*60.))*k;}', fragmentShader: `precision highp float;varying float vA;uniform float uA;${FILM}void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(film(vec3(1.,.92,.78)*smoothstep(.5,.05,d)*max(vA,0.)*uA*.34),1.);}` })); p.frustumCulled = false; p.renderOrder = -7; g.add(p); }
    this.yaw = L.yaw ?? this.faceAng()[0]; this.pitch = L.pitch ?? 0; this.board = this.tb = 0; this.pos.copy(EYE); this.setFace('calm', 99); this.frame(); this.fov = this.tfov; this.r.compile(this.scene, this.cam);
  }
  close() { if (!this.room) return; this.room.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); this.scene.remove(this.room); this.room = null; this.winm = null; for (const [f, p] of Object.entries(this.load1)) if (!KEEP.test(f)) { p.then(t => t.dispose()); delete this.load1[f]; } }
  faceAng() { const b = FACEBOX[this.loc]; return b ? [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2 + .6] : [0, 0]; }
  setFace(n, sp = 11) { const f = this.face; if (f.b === n && f.k >= 1) return; if (!this.tx?.[n]) n = 'calm'; f.a = f.b; f.b = n; f.k = 0; f.speed = sp; }
  resize(w, h, dpr) { this.w = w; this.h = h; this.r.setPixelRatio(dpr * this.scale); this.r.setSize(w, h, false); this.u.uRes.value.set(w * dpr * this.scale, h * dpr * this.scale); this.cam.aspect = w / h; this.frame(); }
  frame() { // how wide the view is, for this screen and this moment
    const a = this.w / this.h; if (!this.loc) return; if (LOC[this.loc].face) this.tfov = this.talk ? (a > 1.3 ? 33 : a > .8 ? 36 : 40) : (a > 1.3 ? 46 : 54); else this.tfov = a > 1.3 ? 50 : 56; }
  limits(fov) { const v = fov / 2, h = Math.atan(Math.tan(v * R) * this.cam.aspect) / R; return [Math.max(2, 65 - h * 1.02), Math.max(1.5, 33.5 - v * 1.06)]; }
  look(dx, dy) { const k = this.fov / this.h; this.vy = -dx * k; this.vp = dy * k; this.yaw += this.vy; this.pitch += this.vp; this.tyaw = null; this.held = 1; }
  aim(y, p) { this.tyaw = y; this.tpitch = p; }
  aimFace(sheet = 0) { const [y, p] = this.faceAng(); const a = this.w / this.h; this.aim(a > 1.3 ? y - this.fovNow() * this.cam.aspect * .16 * (sheet ? 1 : 0) : y, p - (a > 1.3 ? 1.5 : this.fovNow() * .13)); }
  fovNow() { return this.tfov; }
  tick(dt, t) {
    this.u.uT.value = t; const e = k => 1 - Math.exp(-dt * k);
    if (!this.room) return;
    this.fov += (this.tfov - this.fov) * e(3.2); if (this.tyaw != null) { this.yaw += (this.tyaw - this.yaw) * e(3.4); this.pitch += (this.tpitch - this.pitch) * e(3.4); } else if (!this.held) { this.yaw += this.vy; this.pitch += this.vp; this.vy *= Math.exp(-dt * 6); this.vp *= Math.exp(-dt * 6); } this.held = 0;
    const [ly, lp] = this.limits(this.fov); this.yaw = clamp(this.yaw, -ly, ly); this.pitch = clamp(this.pitch, -lp, lp);
    this.board += (this.tb - this.board) * e(3.6); if (Math.abs(this.tb - this.board) < .0015) this.board = this.tb;
    const b = ss(0, 1, this.board), sway = this.still ? 0 : 1, sx = Math.sin(t * .43) * .22 * sway, sy = Math.sin(t * .31 + 1) * .16 * sway;
    this.pos.set(this.bx * b, EYE.y + (1.64 + this.by - EYE.y) * b, (-1.6 + this.bd) * b); this.cam.position.copy(this.pos); this.cam.position.x += Math.sin(t * .5) * .004 * b; this.cam.rotation.set((this.pitch * (1 - b) + sy * (1 - b * .8)) * R, -(this.yaw * (1 - b) + sx * (1 - b * .8)) * R, 0, 'YXZ'); this.cam.fov = this.fov + (50 - this.fov) * b; this.cam.updateProjectionMatrix();
    const f = this.face; f.k = Math.min(1, f.k + dt * f.speed); const u = this.m.uniforms; if (this.L.face) { u.tA.value = this.tx[f.a]; u.tB.value = this.tx[f.b]; u.uK.value = f.k * f.k * (3 - 2 * f.k); } u.uBr.value = Math.sin(t * 1.15) * .5 + .5;
    const fl = .55 + .25 * Math.sin(t * 9.1) + .3 * Math.sin(t * 5.3 + 2) + .2 * Math.sin(t * 23); u.uFl.value.set((this.L.glow[0]?.[3] || 0) * .16 * Math.max(0, fl), 0); u.uLamp.value = (this.lampK ?? 1) * (this.loc === 'studio' ? 1 + .012 * Math.sin(t * 31) * Math.sin(t * 2.3) : 1);
  }
  project(p) { this._v ||= new T.Vector3(); const v = this._v.set(p[0], p[1], p[2]).project(this.cam); return v.z > 1 ? null : [(v.x + 1) / 2 * this.w, (1 - v.y) / 2 * this.h]; }
  draw() { this.r.render(this.scene, this.cam); }
}
const KEEP = /studio|board|it_/;
export const FACEBOX = {};
