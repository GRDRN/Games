// Tupelo Heat: the real sun over Tupelo on October 12, street lamps after dark, rain and wet streets.
'use strict';
const SKYT = { lat: 34.258 * PI / 180, dec: -7.6 * PI / 180, noon: 12 + 40.5 / 60, hold: 0 };   // clock noon is late: daylight time, and Tupelo sits west of its time zone's middle
const LDIR = new T3.Vector3(0, 1, 0), SWP = { d: new T3.Vector3(), q: [], n: 0 };
// Where the sun stands at a clock hour. +x is east, +z is south.
function sunAt(h, o) { const H = (h - SKYT.noon) * PI / 12, { lat, dec } = SKYT, y = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H); return o.set(-Math.cos(dec) * Math.sin(H), y, -(Math.sin(dec) * Math.cos(lat) - Math.cos(dec) * Math.sin(lat) * Math.cos(H))).normalize(); }
//             hour   sky from above      sky towards the sun  light off the ground
const AMBK = [[0, .12, .15, .26, .20, .165, .17, .075, .06, .05], [6.3, .12, .15, .27, .22, .175, .19, .075, .06, .05], [7.1, .40, .46, .70, 1.0, .58, .42, .22, .16, .12], [8, .80, .96, 1.34, 1.75, 1.28, .92, .95, .72, .50], [10.5, 1.0, 1.22, 1.62, 1.55, 1.52, 1.5, 1.1, .94, .74], [13, 1.06, 1.30, 1.70, 1.5, 1.6, 1.7, 1.2, 1.04, .84], [15.2, 1.02, 1.2, 1.58, 1.75, 1.52, 1.22, 1.25, .97, .68], [16.6, .98, 1.14, 1.5, 2.0, 1.42, .95, 1.35, .92, .56], [17.7, .74, .84, 1.12, 1.8, 1.10, .70, .85, .52, .32], [18.5, .30, .35, .60, .95, .45, .32, .14, .1, .09], [19.3, .12, .15, .26, .20, .165, .17, .075, .06, .05], [24, .12, .15, .26, .20, .165, .17, .075, .06, .05]];
const NLP = LITE ? 5 : 9, SKW = { cloud: 0, rain: 0, wet: 0, want: 0, t: 150, lampsT: 0 };
const RMU = { uR0: { value: new T3.Vector3(1e6, 0, 0) }, uR1: { value: new T3.Vector3(1e6, 0, 0) }, uRc: { value: new T3.Color() } };   // light inside the room you are in
Object.assign(LMU, RMU, { uWet: { value: 0 }, uRn: { value: 0 }, cNt: { value: 0 }, uBk: { value: 1 }, uSq: { value: 0 }, uTm: { value: 0 }, lmp: { value: Array.from({ length: NLP }, () => new T3.Vector4()) }, lmC: { value: new T3.Color(1, .60, .28) }, hdP: { value: new T3.Vector4() }, hdD: { value: new T3.Vector3(0, 0, 1) }, uPV: { value: new T3.Matrix4() }, tPv: { value: null }, uAm: { value: new T3.Color(1, 1, 1) } });
{
  const C = T3.ShaderChunk;
  C.lights_physical_pars_fragment = C.lights_physical_pars_fragment.replace('#ifndef OWNLIGHT\nuniform sampler2D tLM; uniform float lmS; uniform vec3 cSky,cHor,cBnc,cSun;', `
uniform sampler2D tLM,tPv; uniform float lmS,uWet,uRn,cNt,uBk,uSq,uTm; uniform vec3 cSky,cHor,cBnc,cSun,lmC,hdD,uAm; uniform vec4 lmp[${NLP}],hdP; uniform mat4 uPV; uniform vec3 uR0,uR1,uRc; float wGr=0.,wPd=0.;
float wxHs(vec2 p){ p=fract(p*vec2(.1031,.1127)); p+=dot(p,p.yx+33.3); return fract((p.x+p.y)*p.x*7.13); } float wxNs(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(wxHs(i),wxHs(i+vec2(1,0)),f.x),mix(wxHs(i+vec2(0,1)),wxHs(i+1.),f.x),f.y); }
#ifndef OWNLIGHT`);
  const cut = 'getDirectionalDirectLightIrradiance( directionalLights[ 0 ], geometry, directLight ); float cSh=1.;';
  C.lights_fragment_begin = C.lights_fragment_begin.replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )', `
#ifdef STANDARD
  vec3 cP=cameraPosition-vViewPosition*mat3(viewMatrix), cN=inverseTransformDirection(normal,viewMatrix);
  #if !defined( CABIN ) && !defined( SOFTLIGHT )
  if(uWet>.004){ float up=smoothstep(.55,.95,cN.y), g=1.-smoothstep(.3,.7,abs(cP.y-texture2D(tLM,cP.xz*lmS).a)), k=.6*wxNs(cP.xz*.31)+.4*wxNs(cP.xz*.93+7.); wGr=up*g*smoothstep(0.,.35,uWet); wPd=up*g*smoothstep(.80-.32*uWet,.90-.32*uWet,k);
    float df=max(material.diffuseColor.r,max(material.diffuseColor.g,material.diffuseColor.b)), vg=smoothstep(.22,.42,1.-material.diffuseColor.b/max(df,.001))*smoothstep(.78,.92,material.diffuseColor.g/max(material.diffuseColor.r,.001)); wGr*=1.-.9*vg; wPd*=1.-.85*vg; material.diffuseColor*=mix(1.,mix(.52,.74,smoothstep(.1,.6,df)),uWet*(.3+.7*up)*smoothstep(.2,.6,material.specularRoughness)); material.diffuseColor*=1.-.35*wPd;
    material.specularRoughness=mix(material.specularRoughness,mix(.34,.07,wPd),uWet*mix(.45*up+.2,1.,wGr));
    vec3 wN=vec3(0.,1.,0.); if(uRn>.02&&wPd>.02){ float d=length(vViewPosition); if(d<22.){ for(int i=0;i<2;i++){ vec2 q=cP.xz*(i==0?3.1:4.7)+float(i)*13.7, c=floor(q), f=fract(q)-.5; float r=wxHs(c+3.7), t=fract(uTm*1.5+r*9.); f+=(vec2(wxHs(c+1.3),wxHs(c+8.1))-.5)*.4; float l=length(f), w=sin((l-t*.55)*42.)*smoothstep(.12,0.,abs(l-t*.55))*(1.-t)*uRn; wN.xz+=f/max(l,.01)*w*.28*(1.-d/22.); } } }
    geometry.normal=normalize(mix(normal,(viewMatrix*vec4(normalize(wN),0.)).xyz,max(wPd,wGr*.55))); }
  #endif
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )`).replace(cut + '\n  #ifndef OWNLIGHT\n    vec3 cP=cameraPosition-vViewPosition*mat3(viewMatrix), cN=inverseTransformDirection(normal,viewMatrix);', cut + '\n  #ifndef OWNLIGHT')
    .replace('directLight.color *= cSh;\n  RE_Direct( directLight, geometry, material, reflectedLight );\n#endif', `directLight.color *= cSh;
  RE_Direct( directLight, geometry, material, reflectedLight );
  if(cNt>.01){ for(int i=0;i<${NLP};i++){ vec3 L=lmp[i].xyz-cP; float d2=dot(L,L); if(lmp[i].w>.01&&d2<1400.){ float d=sqrt(d2); directLight.direction=(viewMatrix*vec4(L/d,0.)).xyz; directLight.color=lmC*(lmp[i].w*cNt/(d2+9.)*(1.-smoothstep(500.,1400.,d2))*smoothstep(-.12,.35,L.y/d)
    #ifdef CABIN
      *.25
    #endif
    ); RE_Direct( directLight, geometry, material, reflectedLight ); } }
    #ifndef CABIN
    if(hdP.w>.01){ vec3 L=hdP.xyz-cP; float d=length(L); if(d<75.){ L/=d; float c=dot(-L,hdD); directLight.direction=(viewMatrix*vec4(normalize(L+vec3(0.,.13,0.)),0.)).xyz; directLight.color=vec3(1.,.90,.74)*(hdP.w*smoothstep(.80,.985,c)/(d*d*.024+7.)*(1.-smoothstep(45.,75.,d))); RE_Direct( directLight, geometry, material, reflectedLight ); } }
    #endif
  }
#endif`);
  C.lights_fragment_maps += `
#if defined( STANDARD )
  if(uR0.x<9e5&&all(greaterThan(cP,uR0))&&all(lessThan(cP,uR1))) reflectedLight.indirectDiffuse+=uRc*(.75+.35*cN.y)*material.diffuseColor*(1.-.0*wGr);
#endif
#if defined( STANDARD ) && defined( USE_ENVMAP ) && defined( RE_IndirectSpecular ) && !defined( CABIN ) && !defined( SOFTLIGHT )
  if(wGr>.01){ vec3 rw=inverseTransformDirection(reflect(-geometry.viewDir,geometry.normal),viewMatrix); rw.y=abs(rw.y)+.004; vec3 ac=vec3(0.); float ws=0.; for(int i=0;i<${LITE ? 3 : 5};i++){ float K=${LITE ? 'i==0?5.:i==1?17.:52.' : 'i==0?3.:i==1?7.5:i==2?17.:i==3?38.:85.'}; vec4 q=uPV*vec4(cP+rw*K,1.); if(q.w>.1){ vec2 s=q.xy/q.w*.5+.5, e=smoothstep(vec2(0.),vec2(.06),s)*smoothstep(vec2(0.),vec2(.06),1.-s); float w=e.x*e.y; if(w>0.){ vec3 c=min(texture2D(tPv,s).rgb,vec3(9.)); ac+=(uSq>.5?c*c:c)*w; ws+=w; } } }
    if(ws>0.) radiance=mix(radiance,ac/ws,min(1.,ws*.8)*wGr*.92); }
#endif`;
}
const wxMix = (T, h, k, o) => { let i = 0; while (T[i + 1][0] <= h) i++; const a = T[i], b = T[i + 1], t = (h - a[0]) / (b[0] - a[0]); return o.setRGB(lerp(a[k], b[k], t), lerp(a[k + 1], b[k + 1], t), lerp(a[k + 2], b[k + 2], t)); };
const _wc = new T3.Color(), _wd = new T3.Vector3(), grey = (c, k, m) => { const l = (c.r * .3 + c.g * .55 + c.b * .15) * m; return c.setRGB(lerp(c.r, l * .95, k), lerp(c.g, l, k), lerp(c.b, l * 1.08, k)); };
const GOLD = [.6 * .98 + .4 * 2, .6 * 1.14 + .4 * 1.42, .6 * 1.5 + .4 * .95];
// Everything that follows the clock and the clouds, after sky.js has set its own colours.
function skyTick(h) {
  const k = SKW.cloud, n = ENV.night, alt = Math.asin(clamp(sunAt(h, _wd).y, -1, 1)) * 180 / PI, up = clamp((alt + .8) / 5, 0, 1), dn = clamp((-3.5 - alt) / 4, 0, 1);
  skyU.dir.value.copy(_wd); if (alt < -3.5) LDIR.set(.35, .8, .5).normalize(); else LDIR.copy(_wd).setY(Math.max(.045, _wd.y)).normalize();
  sun.intensity *= Math.max(up, dn) * (1 - k * .93); beams.material.opacity = LMU.cNt.value * .10; if (dn) sun.color.setRGB(.42, .56, .95); wxMix(AMBK, h, 1, LMU.cSky.value); wxMix(AMBK, h, 4, LMU.cHor.value); wxMix(AMBK, h, 7, LMU.cBnc.value); LMU.cBnc.value.multiplyScalar(1 - k * .45);
  grey(LMU.cSky.value, k * .9, .98); LMU.cHor.value.lerp(_wc.copy(LMU.cSky.value).multiplyScalar(1.05), k * .95); const A = LMU.cSky.value, B = LMU.cHor.value; LMU.uAm.value.setRGB((.6 * A.r + .4 * B.r) / GOLD[0], (.6 * A.g + .4 * B.g) / GOLD[1], (.6 * A.b + .4 * B.b) / GOLD[2]);
  if (k > 0) { grey(skyU.hor.value, k * .92, .60); skyU.top.value.lerp(_wc.copy(skyU.hor.value).multiplyScalar(.72), k * .92); skyU.sunC.value.multiplyScalar(1 - k * .96); scene.fog.color.copy(skyU.hor.value).multiplyScalar(.92); } skyU.cov.value = k;
  const lampOn = clamp((3 - alt) / 5, 0, 1); LMU.cNt.value = Math.max(lampOn, k * .25 * (alt < 14 ? 1 : 0)); const g = sunAt(16.6, SWP.g ||= new T3.Vector3()).dot(LDIR); LMU.uBk.value = clamp((g - .9925) / .005, 0, 1) * (1 - k); ENV.wet = LMU.uWet.value = SKW.wet; LMU.uRn.value = SKW.rain; ENV.lamp = LMU.cNt.value;
  if (LDIR.angleTo(SWP.d) > .025) { SWP.d.copy(LDIR); SWP.q = [...chunks.keys()]; SH.t = 0; }
}
// Shadows across the city follow the sun a tile at a time.
function sweepTick(r) { if (++SWP.n % 3 || !SWP.q.length) return; const g = chunks.get(SWP.q.shift()); if (g && g.userData.lh) lightPut(g.userData.cx, g.userData.cz, r, g.userData.lh); }
// Showers come and go; the streets stay wet for a while after.
function weatherTick(dt) {
  if (!SKYT.hold) { SKW.t -= dt; if (SKW.t < 0) { SKW.want = SKW.want ? 0 : 1; SKW.t = SKW.want ? rnd(110, 190) : rnd(420, 800); if (SKW.want) toast('Rain is moving in. Brakes take longer on wet streets.', 3); } } else if (SKYT.hold === 1) SKW.want = 0; else SKW.want = 1;
  const f = (a, b, up, down) => a + clamp(b - a, -dt / down, dt / up); SKW.cloud = f(SKW.cloud, SKW.want, 14, 26); SKW.rain = f(SKW.rain, SKW.want && SKW.cloud > .75 ? 1 : 0, 7, 9); SKW.wet = f(SKW.wet, SKW.rain > .1 ? 1 : 0, 22, 150);
}
function lampTick(dt) {                       // the nearest street lamps light walls, cars and people; the car you drive throws its own beam
  const L = LMU.lmp.value, c = camera.position; if (LMU.cNt.value < .01) { LMU.hdP.value.w = 0; return; } SKW.lampsT -= dt; if (SKW.lampsT < 0) { SKW.lampsT = .22; const a = [], fx = c.x - Math.sin(G.camY) * -14, fz = c.z + Math.cos(G.camY) * 14, add = (x, y, z, p) => { const d = hyp(x - fx, z - fz); if (d < 78) a.push([d, x, y, z, p]); };
    for (const g of chunks.values()) { const q = g.userData.lamps; if (!q || hyp(g.userData.sph.center.x - fx, g.userData.sph.center.z - fz) > 380) continue; for (let i = 0; i < q.length; i += 3) add(q[i], q[i + 1], q[i + 2], q[i + 1] - terra(q[i], q[i + 2]) < 5 ? 17 : 48); } for (const l of COURT.lamps) add(l[0], l[1], l[2], 15); if (BLK.on) for (const l of BLK.lamps) add(l[0], l[1] + 3.6, l[2], 20);
    a.sort((p, q) => p[0] - q[0]); SKW.near = a.slice(0, NLP); const far = a.length > NLP ? a[NLP][0] : 78; SKW.near.forEach(p => { p[4] *= clamp((far - p[0]) / 12, 0, 1); }); }
  const N_ = SKW.near || []; for (const v of L) v.used = 0; for (const p of N_) { let s = L.find(v => v.x === p[1] && v.z === p[3]); if (!s) { s = L.find(v => v.w < .02 && !v.used); if (!s) continue; s.set(p[1], p[2], p[3], .021); } s.used = 1; s.goal = p[4]; } for (const v of L) { const g = v.used ? v.goal : 0; v.w += (g - v.w) * Math.min(1, dt * 9); if (!v.used && v.w < .02) v.w = 0; }
  const v = P.car; if (v && !v.dead && v.engine !== 0) { const s = Math.sin(v.h), q = Math.cos(v.h), z = v.s.L * .5; LMU.hdP.value.set(v.x + s * z, v.y + .72, v.z + q * z, 24); LMU.hdD.value.set(s, -.055 - Math.sin(v.pitch || 0) + (v.dive || 0) * -.6, q).normalize(); } else LMU.hdP.value.w = 0;
}
// ---------------------------------------------------------------- falling rain: one draw, drops wrap round the camera
const RAIN = (() => {
  const n = LITE ? 1500 : 3600, p = new Float32Array(n * 12), u = new Float32Array(n * 8), ix = []; for (let i = 0; i < n; i++) { const a = Math.random(), b = Math.random(), c = Math.random(); for (let k = 0; k < 4; k++) { p.set([a, b, c], (i * 4 + k) * 3); u.set([k & 1, k >> 1], (i * 4 + k) * 2); } ix.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2); }
  const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(p, 3)); g.setAttribute('uv', new T3.BufferAttribute(u, 2)); g.setIndex(ix); const U = { t: LMU.uTm, r: LMU.uRn, c: { value: new T3.Color() }, v: { value: new T3.Vector3() }, i: { value: 0 }, off: { value: new T3.Vector3() } };
  const m = new T3.Mesh(g, new T3.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: T3.AdditiveBlending, side: T3.DoubleSide, vertexShader: `uniform float t,r,i; uniform vec3 v,off; varying float a; varying vec2 q; void main(){ vec3 B=vec3(26.,16.,26.); float sp=11.+position.x*3.; vec3 w=position*B; w.y-=t*sp; w.x+=t*1.1; w=mod(w-off,B)-B*.5; vec3 c=w+cameraPosition, d=normalize(vec3(1.1,-sp,0.)-v*.55), e=c-cameraPosition; float l=length(e); vec3 s=normalize(cross(d,e)); vec3 P=c+d*(uv.y-.5)*(.34+l*.028)+s*(uv.x-.5)*(.0022+l*.0009); a=r*step(position.z*.999,r)*smoothstep(mix(.5,2.6,i),mix(1.6,4.5,i),l)*(1.-smoothstep(8.,13.,l)); q=uv; gl_Position=projectionMatrix*viewMatrix*vec4(P,1.); }`, fragmentShader: 'uniform vec3 c; varying float a; varying vec2 q; void main(){ gl_FragColor=vec4(c,a*.42*max(0.,1.-pow(abs(q.x*2.-1.),2.))*smoothstep(0.,.25,q.y)*smoothstep(1.,.7,q.y)); }' })); m.frustumCulled = false; m.renderOrder = 40; m.visible = false; scene.add(m);
  return { tick() { m.visible = SKW.rain > .02 && !ENV.inside; if (!m.visible) return; U.off.value.copy(camera.position); U.i.value = P.car && FP.on ? 1 : 0; const o = P.car || P; U.v.value.set(o.vx || 0, 0, o.vz || 0); U.c.value.copy(skyU.hor.value).multiplyScalar(1.1).addScalar(.05 + LMU.cNt.value * .10); } };
})();
const SKYN = ['Sky: day passes, some rain', 'Sky: hold at golden hour', 'Sky: rain until I change it'];
