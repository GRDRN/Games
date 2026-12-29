// Renderer, air, light and the finishing passes. Every material goes through atm(), which gives it the same mist,
// lit from inside by the campfire and by flares.
import * as THREE from '../lib/three.min.js';
export { THREE };
export const PHONE = window.__touch ?? matchMedia('(pointer:coarse)').matches;
export const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('ln-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('ln-' + k, JSON.stringify(v)); } catch { } }, del(k) { try { localStorage.removeItem('ln-' + k); } catch { } } };
export const opt = Object.assign({ look: 1, bright: 1, music: .8, sfx: 1, flash: true, shake: true }, store.get('opt', {}));
export const Q = PHONE ? { px: 1.25, msaa: 2, sun: 1024, cube: 256, near: 15, reach: 62, brush: 20, ao: 6, aniso: 2, tex: '-m', leaves: 900, fireEvery: 3 } : { px: 1.5, msaa: 4, sun: 2048, cube: 512, near: 23, reach: 80, brush: 32, ao: 10, aniso: 6, tex: '', leaves: 2600, fireEvery: 2 };

export const canvas = document.getElementById('c');
export const R = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false });
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;  R.toneMapping = THREE.NoToneMapping; R.outputColorSpace = THREE.LinearSRGBColorSpace; R.info.autoReset = false;
export const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(68, 1, .05, 320);
const C = (r, g, b) => new THREE.Color(r, g, b), V = THREE.Vector3;
export const U = { uTime: { value: 0 }, uWind: { value: new THREE.Vector2(.5, .2) }, uFog: { value: C(.4, .45, .46) }, uSunFog: { value: C(0, 0, 0) }, uDens: { value: .02 }, uSun: { value: new V(0, .5, -1) }, uFire: { value: new THREE.Vector4(0, 1, 0, 0) }, uFireC: { value: C(1, .64, .37) }, uFlare: { value: new THREE.Vector4(0, -50, 0, 0) }, uFlareC: { value: C(1, .13, .08) }, uSunC: { value: C(1, 1, 1) } };
export const AIR = `uniform vec3 uFog,uSunFog,uSun,uFireC,uFlareC;uniform vec4 uFire,uFlare;uniform float uDens;
float glow(vec3 d,float L,vec3 c){vec3 q=cameraPosition-c;float b=dot(d,q),s=1./sqrt(max(dot(q,q)-b*b,0.)+.35);return s*(atan((L+b)*s)-atan(b*s));}
vec3 air(vec3 col,vec3 d,float L){float low=1.+.9*exp(-max(cameraPosition.y+d.y*min(L,30.)*.5-1.,0.)*.35);float f=1.-exp(-pow(L*uDens*low,1.6));float g=max(dot(d,uSun),0.);col=mix(col,uFog+uSunFog*(pow(g,6.)*.7+pow(g,40.)),f);
 float D=min(L,60.);return col+uFireC*uFire.w*glow(d,D,uFire.xyz)+uFlareC*uFlare.w*glow(d,D,uFlare.xyz);}`;
// o: v vertex code, vh vertex head, fh fragment head, f colour, fr roughness, fn normal, fl after lights
export function atm(m, o = {}) {
  m.fog = false; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.u || {}); let v = s.vertexShader, f = s.fragmentShader; const rep = (a, b) => { f = f.replace(a, a + '\n' + b); };
    v = v.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uTime;uniform vec2 uWind;\n' + (o.vh || '')); if (o.v) v = v.replace('#include <begin_vertex>', '#include <begin_vertex>\n' + o.v);
    v = v.replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 w=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nw=instanceMatrix*w;\n#endif\nvW=(modelMatrix*w).xyz;}');
    f = f.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uTime;uniform vec3 uSunC;float gSun=1.;\n' + AIR + (o.fh || '')); if (o.f) f = f.replace('#include <map_fragment>', o.f); if (o.fr) rep('#include <roughnessmap_fragment>', o.fr); if (o.nm) f = f.replace('#include <normal_fragment_maps>', o.nm); if (o.fn) rep('#include <normal_fragment_maps>', o.fn); if (o.fl) rep('#include <lights_fragment_end>', o.fl); if (o.fe) rep('#include <emissivemap_fragment>', o.fe);
    f = f.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n{vec3 d=vW-cameraPosition;float L=length(d);gl_FragColor.rgb=air(min(max(gl_FragColor.rgb,0.),vec3(60.)),d/L,L);}'); s.vertexShader = v; s.fragmentShader = f;
  }; m.customProgramCacheKey = () => 'atm' + (o.key || ''); return m;
}
const TL = new THREE.TextureLoader(), waits = [];
export const loaded = () => Promise.all(waits);
export function tex(f, o = {}) { let ok; waits.push(new Promise((r, j) => ok = [r, j])); const t = TL.load('a/' + f, () => ok[0](), undefined, () => ok[1](new Error('Could not load ' + f))); if (!o.lin) t.colorSpace = THREE.SRGBColorSpace; if (o.rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = Q.aniso; return t; }
export const NOISE = 'float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}';

// how much sun reaches a spot is kept in gSun, for light coming through leaves
{ const K = 'lights_fragment_begin', c = THREE.ShaderChunk[K], i = c.indexOf('getShadow( directionalShadowMap[ i ]'), e = c.indexOf('#endif', i); THREE.ShaderChunk[K] = c.slice(0, e) + 'gSun=dot(directLight.color,vec3(.333))/max(dot(uSunC,vec3(.333))/PI*3.1416,.001);\n' + c.slice(e); }
// ---------------------------------------------------------------- lights
export const sun = new THREE.DirectionalLight(0xffffff, 1), hemi = new THREE.HemisphereLight(0xffffff, 0x443322, 1), fire = new THREE.PointLight(0xffc095, 0, 46, 1.42), flare = new THREE.PointLight(0xff3a22, 0, 26, 1.4), tor = [0, 1].map(() => new THREE.PointLight(0xff8f45, 0, 11, 1.5));
const SR = PHONE ? 21 : 28; sun.castShadow = true; sun.shadow.mapSize.set(Q.sun, Q.sun); Object.assign(sun.shadow.camera, { left: -SR, right: SR, top: SR, bottom: -SR, near: 1, far: 130 }); sun.shadow.bias = -.0009; sun.shadow.normalBias = .05; sun.shadow.radius = 2; sun.shadow.autoUpdate = false;
fire.castShadow = true; fire.shadow.mapSize.set(Q.cube, Q.cube); fire.shadow.camera.near = .35; fire.shadow.camera.far = 40; fire.shadow.bias = -.006; fire.shadow.normalBias = .04; fire.shadow.radius = 3; fire.shadow.autoUpdate = false; fire.position.set(0, .95, 0); scene.add(sun, sun.target, hemi, fire, flare, ...tor);
// each hour: sun height and heading, light colours, mist colour and thickness, brightness of the sky
const L = (el, yaw, sc, si, sky, gnd, hi, fog, sf, dens, top, stars, expo) => ({ el, yaw, sc: C(...sc), si, sky: C(...sky), gnd: C(...gnd), hi, fog: C(...fog), sf: C(...sf), dens, top: C(...top), stars, expo });
export const LOOK = {
  morn: L(.30, 1.9, [1, .82, .62], 2.8, [.62, .72, .80], [.26, .22, .16], 1.5, [.40, .43, .43], [.42, .30, .17], .018, [.34, .42, .50], 0, 1),
  noon: L(.62, 2.7, [1, .93, .82], 3.1, [.66, .76, .82], [.27, .24, .18], 1.6, [.42, .47, .48], [.20, .17, .12], .0135, [.36, .45, .54], 0, 1),
  late: L(.24, 4.0, [1, .64, .34], 3.0, [.50, .52, .58], [.24, .18, .12], 1.25, [.36, .29, .23], [.60, .31, .11], .021, [.26, .30, .40], 0, 1.02),
  dusk: L(.07, 4.4, [.9, .32, .16], 1.0, [.20, .22, .33], [.07, .055, .05], .95, [.085, .068, .085], [.22, .07, .03], .026, [.05, .065, .12], .4, 1.12),
  night: L(.66, .75, [.42, .60, 1], .62, [.10, .16, .28], [.022, .024, .03], .85, [.0085, .0145, .025], [.012, .02, .034], .030, [.006, .011, .022], 1, 1.25),
  dawn: L(.10, 1.6, [1, .55, .36], 1.7, [.44, .46, .56], [.16, .13, .11], 1.15, [.28, .24, .25], [.55, .28, .16], .024, [.20, .25, .36], .1, 1.05),
};
const now = L(.3, 1.9, [1, 1, 1], 1, [1, 1, 1], [1, 1, 1], 1, [1, 1, 1], [0, 0, 0], .02, [0, 0, 0], 0, 1);
export function look(a, b, t, gloom = 0) {
  const A = LOOK[a], B = LOOK[b], m = (x, y) => x + (y - x) * t; for (const k of ['sc', 'sky', 'gnd', 'fog', 'sf', 'top']) now[k].copy(A[k]).lerp(B[k], t); for (const k of ['el', 'yaw', 'si', 'hi', 'dens', 'stars', 'expo']) now[k] = m(A[k], B[k]); if (Math.abs(A.yaw - B.yaw) > 2) { now.yaw = t < .5 ? A.yaw : B.yaw; now.el = t < .5 ? A.el * (1 - t * 2) : B.el * (t * 2 - 1); now.si *= Math.abs(t * 2 - 1); }
  const s = U.uSun.value.set(Math.sin(now.yaw) * Math.cos(now.el), Math.sin(now.el), Math.cos(now.yaw) * Math.cos(now.el)); const g = gloom * .35; for (const k of ['sc', 'sky', 'fog', 'sf', 'top']) { const c = now[k], l = (c.r + c.g + c.b) / 3; c.r += (l - c.r) * g; c.g += (l - c.g) * g; c.b += (l - c.b) * g; }
  sun.color.copy(now.sc); sun.intensity = now.si * (1 - g * .6); U.uSunC.value.copy(now.sc).multiplyScalar(sun.intensity); hemi.color.copy(now.sky); hemi.groundColor.copy(now.gnd); hemi.intensity = now.hi; U.uFog.value.copy(now.fog); U.uSunFog.value.copy(now.sf); U.uDens.value = now.dens * (1 + g * .5); mSky.uniforms.top.value.copy(now.top); mSky.uniforms.stars.value = now.stars; final.uniforms.expo.value = now.expo * 1.5; return s;
}
const shAt = new V(1e9, 0, 0), shSun = new V(); export function sunShadow(p, force) { const s = U.uSun.value; if (!force && shAt.distanceToSquared(p) < 6 && shSun.distanceToSquared(s) < .0004) return false; shAt.copy(p); shSun.copy(s); const t = 2 * SR / Q.sun * 8; sun.target.position.set(Math.round(p.x / t) * t, 0, Math.round(p.z / t) * t); sun.position.copy(sun.target.position).addScaledVector(s, 70); sun.target.updateMatrixWorld(); return true; }

// ---------------------------------------------------------------- sky
const mSky = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...U, top: { value: C(0, 0, 0) }, stars: { value: 0 } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
  fragmentShader: `varying vec3 d;uniform vec3 top,uSunC;uniform float stars,uTime;${AIR}${NOISE}
  void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(uFog*1.15,top,smoothstep(0.,.55,h));vec2 q=v.xz/(h+.22);float cl=n2(q*1.7+uTime*.006)*.55+n2(q*4.1-uTime*.004)*.3+n2(q*9.3)*.15;cl=smoothstep(.42,.78,cl);
   float s=max(dot(v,uSun),0.);vec3 lit=uFog*1.5+uSunFog*(pow(s,4.)*1.2)+uSunC*.010;c=mix(c,lit,cl*.75*smoothstep(0.,.12,h));vec2 g=vec2(atan(v.x,v.z)*90.,v.y*150.);vec2 id=floor(g);float r=h2(id);float st=step(.988,r)*smoothstep(.5,.0,length(fract(g)-.5))*(.6+.4*sin(uTime*3.+r*900.));c+=vec3(.7,.8,1.)*st*stars*(1.-cl)*smoothstep(.08,.4,h)*.6;
   float disc=smoothstep(.99935,.9996,s);c+=mix(vec3(9.)*uSunC*.25,vec3(1.3,1.45,1.6)*(.75+.35*n2(v.xy*90.)),stars)*disc*(1.-cl*.8)+uSunC*(pow(s,220.)*.10+pow(s,30.)*.012)*(1.-cl*.4);
   gl_FragColor=vec4(air(c,v,h>.02?min(300.,14./h):300.)*1.,1.);}` });
export const dome = new THREE.Mesh(new THREE.SphereGeometry(200, 32, 16), mSky); dome.frustumCulled = false; dome.renderOrder = -9; scene.add(dome);

// ---------------------------------------------------------------- finishing passes
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const fs = new THREE.Mesh(tri), fsS = new THREE.Scene(), fsC = new THREE.Camera(); fs.frustumCulled = false; fsS.add(fs);
const vs = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}', S = (fragmentShader, uniforms, defines = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, vertexShader: vs, fragmentShader, uniforms, defines }), tv = () => ({ value: null }), v2 = () => ({ value: new THREE.Vector2() }), nf = v2(), pj = v2(), LIN = 'uniform vec2 nf;float lin(float d){return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}';
const ao = S(`varying vec2 v;uniform sampler2D z;uniform vec2 pj,px;${LIN}vec3 P(vec2 u){u=(floor(u/px)+.5)*px;float d=lin(textureLod(z,u,0.).r);return vec3((u*2.-1.)*pj*d,-d);}
 void main(){/* half size: start from the middle of one full-size dot, or rounding draws dark lines across flat ground */vec2 e=(floor(v/px+.25)+.5)*px;vec3 p=P(e);float D=-p.z;if(D>40.||D<.75){gl_FragColor=vec4(1.,D,0.,1.);return;}vec3 a=P(e+vec2(px.x,0.))-p,b=p-P(e-vec2(px.x,0.)),c=P(e+vec2(0.,px.y))-p,d=p-P(e-vec2(0.,px.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
 float R=.6,j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832,o=0.;vec2 s=R/(pj*D)*.5;s*=min(1.,.09/max(s.y,1e-4));for(int i=0;i<TAPS;i++){float f=(float(i)+.5)/float(TAPS),t=j+float(i)*2.39996;vec3 q=P(e+vec2(cos(t),sin(t))*s*(.12+.88*f))-p;float l=length(q);o+=max(0.,dot(q,n)/max(l,.001)-.14)*smoothstep(R*1.6,R*.3,l);}gl_FragColor=vec4(clamp(1.-o/float(TAPS)*2.5,0.,1.),D,0.,1.);}`, { z: tv(), pj, px: v2(), nf }, { TAPS: Q.ao });
const aob = S('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec2 c=texture2D(t,v).rg;float s=c.r*1.5,w=1.5;for(int i=-3;i<4;i++){if(i==0)continue;vec2 q=texture2D(t,v+d*float(i)).rg;float k=exp(-abs(q.g-c.g)/(c.g*.03+.02))*(1.-abs(float(i))*.16);s+=q.r*k;w+=k;}gl_FragColor=vec4(s/w,c.g,0.,1.);}', { t: tv(), d: v2() });
const bright = S('varying vec2 v;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.)*px;vec3 s=min(texture2D(t,v+o).rgb,vec3(7.));c+=s*smoothstep(.55,1.8,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}', { t: tv(), px: v2() });
const blur = S('varying vec2 v;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.2;for(int i=1;i<6;i++){float f=float(i),w=.16*exp(-f*f*.09);c+=(texture2D(t,v+d*f).rgb+texture2D(t,v-d*f).rgb)*w;}gl_FragColor=vec4(c,1.);}', { t: tv(), d: v2() });
export const FX = { fear: 0, hurt: 0, fade: 1, cold: 0, chroma: 0 };
const final = S(`varying vec2 v;uniform sampler2D t,b,ao,z;uniform vec2 res;uniform float expo,time,fear,hurt,fade,cold,chroma;${LIN}${NOISE}
 vec3 aces(vec3 x){x*=.62;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
 void main(){vec2 c0=v-.5;float r=dot(c0,c0);float ca=(chroma+fear*.35+hurt*.5)*.010*r*4.;vec3 c=vec3(texture2D(t,v+c0*ca).r,texture2D(t,v).g,texture2D(t,v-c0*ca).b);float d=lin(texture2D(z,v).r),a=0.,bw=0.;vec2 p=2./res;for(int i=0;i<4;i++){vec2 q=texture2D(ao,v+vec2(i<2?-.5:.5,(i==0||i==2)?-.5:.5)*p).rg;float k=1./(.02+abs(q.g-d)/d);a+=q.r*k;bw+=k;}a/=bw;float l0=dot(c,vec3(.3,.59,.11));c*=mix(a,1.,smoothstep(.35,1.8,l0));
 c+=texture2D(b,v).rgb*.16;c=aces(c*expo);float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,1.02-.55*fear-.5*cold);c=mix(c,c*c*(3.-2.*c),.22);c*=mix(vec3(.88,.98,1.10),vec3(1.05,1.,.93),smoothstep(.02,.45,l));c*=mix(vec3(1.),vec3(.72,.92,1.12),cold*.7);
 c*=1.-(.42+.45*fear)*smoothstep(.10,.55,r);c=mix(c,vec3(.32,.012,.006)*(.4+l),hurt*smoothstep(.06,.42,r));c=pow(max(c,0.),vec3(1./2.2));c+=(h2(v*vec2(711.,533.)+fract(time)*vec2(37.,91.))-.5)*.034*(1.15-l);gl_FragColor=vec4(c*(1.-fade),1.);}`, { t: tv(), b: tv(), ao: tv(), z: tv(), res: v2(), expo: { value: 1.5 }, time: { value: 0 }, fear: { value: 0 }, hurt: { value: 0 }, fade: { value: 1 }, cold: { value: 0 }, chroma: { value: 0 }, nf });
let rt, a1, a2, b1, b2, W = 2, H = 2, qual = store.get('qual', 1), slow = 0;
export function resize() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, Q.px) * qual * Math.min(1, (PHONE ? 1280 : 1920) / Math.max(w, h) / Math.min(devicePixelRatio || 1, Q.px)); W = Math.max(4, Math.round(w * d)); H = Math.max(4, Math.round(h * d)); R.setPixelRatio(1); R.setSize(W, H, false);
  rt?.depthTexture?.dispose(); for (const x of [rt, a1, a2, b1, b2]) x?.dispose(); rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: Q.msaa, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }); const T = k => new THREE.WebGLRenderTarget(Math.max(2, W / k | 0), Math.max(2, H / k | 0), { type: THREE.HalfFloatType, depthBuffer: false }); a1 = T(2); a2 = T(2); b1 = T(4); b2 = T(4);
  cam.aspect = w / h; cam.fov = w > h ? 64 : 78; cam.updateProjectionMatrix(); final.uniforms.res.value.set(W, H);
}
addEventListener('resize', resize); resize();
const pass = (m, to) => { fs.material = m; R.setRenderTarget(to); R.render(fsS, fsC); };
export const info = { calls: 0, tris: 0 };
export function draw() {
  R.info.reset(); R.setRenderTarget(rt); R.render(scene, cam); info.calls = R.info.render.calls; info.tris = R.info.render.triangles; const z = rt.depthTexture, ty = Math.tan(cam.fov * Math.PI / 360); nf.value.set(cam.near, cam.far); pj.value.set(ty * cam.aspect, ty);
  ao.uniforms.z.value = z; ao.uniforms.px.value.set(1 / W, 1 / H); pass(ao, a1); aob.uniforms.t.value = a1.texture; aob.uniforms.d.value.set(1 / a1.width, 0); pass(aob, a2); aob.uniforms.t.value = a2.texture; aob.uniforms.d.value.set(0, 1 / a1.height); pass(aob, a1);
  bright.uniforms.t.value = rt.texture; bright.uniforms.px.value.set(1 / W, 1 / H); pass(bright, b1); for (let i = 0; i < 2; i++) { const k = 1 + i * 2.2; blur.uniforms.t.value = b1.texture; blur.uniforms.d.value.set(k / b1.width, 0); pass(blur, b2); blur.uniforms.t.value = b2.texture; blur.uniforms.d.value.set(0, k / b1.height); pass(blur, b1); }
  const F = final.uniforms; F.t.value = rt.texture; F.z.value = z; F.ao.value = a1.texture; F.b.value = b1.texture; F.time.value = U.uTime.value % 9; for (const k in FX) F[k].value = FX[k]; const e = F.expo.value; F.expo.value = e * opt.bright; pass(final, null); F.expo.value = e;
}
export function pace(dt) { if (document.hidden || dt > .2) return; slow += (dt - slow) * .02; if (slow > .031 && qual > .55) { qual -= .1; slow = .02; store.set('qual', qual); resize(); } }
