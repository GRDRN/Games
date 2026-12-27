// Tupelo Heat: how things look. Shadow and haze shaders, painted textures, materials and the mesh builder.
'use strict';
// City light: every material reads one sheet that follows you, holding for each spot of ground how high the evening shadow reaches (buildings, then
// trees), how much sky it sees, and its own height. A sharp shadow map takes over within 50 m. Patched into three.js once for every material.
const LMU = { tLM: { value: null }, lmS: { value: 1 / 1600 }, cSky: { value: new T3.Color(.98, 1.14, 1.50) }, cHor: { value: new T3.Color(2.0, 1.42, .95) }, cBnc: { value: new T3.Color(1.35, .92, .56) }, cSun: { value: new T3.Vector3(0, 1, 0) } };
{
  const P = T3.MeshStandardMaterial.prototype;
  Object.defineProperty(P, 'onBeforeCompile', { configurable: true, get() { const f = this._obc, d = this.defines; return s => { Object.assign(s.uniforms, LMU); if (f) f(s); }; }, set(f) { this._obc = f; } });
  P.customProgramCacheKey = function () { return this._obc ? this._obc.toString() : ''; };
  const C = T3.ShaderChunk, a = C.lights_fragment_begin.indexOf('#if ( NUM_DIR_LIGHTS > 0 )'), b = C.lights_fragment_begin.indexOf('#if ( NUM_RECT_AREA_LIGHTS');
  C.lights_physical_pars_fragment += `
#ifndef OWNLIGHT
uniform sampler2D tLM; uniform float lmS; uniform vec3 cSky,cHor,cBnc,cSun;
float cVis=1.,cLit=1.;
float cityShade(vec3 p){ vec4 L=texture2D(tLM,p.xz*lmS); float a=smoothstep(-.35,.45,p.y-L.r), t=smoothstep(-1.6,1.2,p.y-L.g); return a*mix(.16,1.,t); }
float cityVis(vec3 p){ vec4 L=texture2D(tLM,p.xz*lmS); return max(.33,1.-(1.-L.b)*exp(-max(0.,p.y-L.a)*.2)); }
vec3 cityAmb(vec3 n,float v,float lit){ float u=.5+.5*n.y, w=.5+.5*dot(normalize(n.xz+1e-4),normalize(cSun.xz))*min(1.,length(n.xz)*1.4); vec3 s=mix(cSky,cHor,(1.-u*.72)*w*.9); return s*v*(.16+.84*u)+cBnc*(1.-u)*(.10+lit*.62)*(.35+.65*v); }
#endif
`;
  C.lights_fragment_begin = C.lights_fragment_begin.slice(0, a) + `
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
  getDirectionalDirectLightIrradiance( directionalLights[ 0 ], geometry, directLight ); float cSh=1.;
  #ifndef OWNLIGHT
    vec3 cP=cameraPosition-vViewPosition*mat3(viewMatrix), cN=inverseTransformDirection(normal,viewMatrix);
    #ifdef SOFTLIGHT
      cSh=cityShade(cP+cSun*5.+vec3(0.,1.5,0.)); cLit=cSh; cVis=cityVis(cP+vec3(0.,1.,0.));
    #else
      cSh=cityShade(cP+vec3(cN.x*1.3,.22,cN.z*1.3)); cLit=abs(cN.y)>.7?cSh:cityShade(vec3(cP.x+cN.x*4.,texture2D(tLM,(cP.xz+cN.xz*4.)*lmS).a+.3,cP.z+cN.z*4.)); cVis=cityVis(cP+vec3(cN.x*2.6,0.,cN.z*2.6));
    #endif
  #endif
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
  if ( receiveShadow ) {
    vec2 sc = abs( vDirectionalShadowCoord[ 0 ].xy - .5 ); float sk = smoothstep( .40, .49, max( sc.x, sc.y ) ); DirectionalLightShadow s0 = directionalLightShadows[ 0 ];
    if ( sk < 1. ) cSh = mix( getShadow( directionalShadowMap[ 0 ], s0.shadowMapSize, s0.shadowBias, s0.shadowRadius, vDirectionalShadowCoord[ 0 ] ), cSh, sk );
  }
  #endif
  #ifdef CABIN
  cSh *= cabin( cP ); cVis = cVis * .62 + .16; cLit *= .45;
  #endif
  directLight.color *= cSh;
  RE_Direct( directLight, geometry, material, reflectedLight );
#endif
` + C.lights_fragment_begin.slice(b);
  C.lights_fragment_maps += `
#ifndef OWNLIGHT
  #if defined( RE_IndirectDiffuse )
    irradiance=cityAmb(inverseTransformDirection(normal,viewMatrix),cVis,cLit);
    #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
      iblIrradiance=irradiance*.12; { float ry=reflect(-geometry.viewDir,normal).y; vec3 rw=inverseTransformDirection(reflect(-geometry.viewDir,normal),viewMatrix); radiance*=mix(.10,1.,smoothstep(.02,.32,rw.y+cVis*.18))*mix(.35,1.,cVis); }
    #endif
  #endif
#endif`;
  C.fog_fragment = `
#ifdef USE_FOG
  float fogFactor = 1. - exp( - max( 0., fogDepth - fogNear ) / fogFar ); vec3 fogC = fogColor;
  #if defined( STANDARD ) && NUM_DIR_LIGHTS > 0
    fogC += directionalLights[ 0 ].color * .07 * pow( max( dot( normalize( - vViewPosition ), directionalLights[ 0 ].direction ), 0. ), 7. );
  #endif
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogC, fogFactor );
#endif`;
}

// ---------------------------------------------------------------- textures, all painted here
const canv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const half = c => { const h = canv(c.width >> 1, c.height >> 1, g => g.drawImage(c, 0, 0, c.width >> 1, c.height >> 1)); drop(c); return h; };
const tex = (c, rep = true, srgb = true) => { const t = new T3.CanvasTexture(c); if (LITE) t.onUpdate = () => { if (t.image !== blankC) drop(t.image); }; if (rep) t.wrapS = t.wrapT = T3.RepeatWrapping; if (srgb) t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
const lum = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const noise = (g, w, h, n, a, dark = 0, light = 255, s = 2) => { for (let i = 0; i < n; i++) { const v = Math.random() < .5 ? dark : light; g.fillStyle = `rgba(${v},${v},${v},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, Math.random() * s + 1, Math.random() * s + 1); } };
const blotch = (g, w, h, n, r0, r1, cols, a) => { for (let i = 0; i < n; i++) { const x = rnd(w), y = rnd(h), r = rnd(r0, r1), c = pick(cols); for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) { if (x + ox + r < 0 || x + ox - r > w || y + oy + r < 0 || y + oy - r > h) continue; const k = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); k.addColorStop(0, `rgba(${c},${a})`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x + ox - r, y + oy - r, 2 * r, 2 * r); } } };
// Surface bumps: a painted height map (grey) turned into a normal map.
function normalOf(c, k = 2) {
  const w = c.width, h = c.height, s = c.getContext('2d').getImageData(0, 0, w, h).data, o = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const f = (i, j) => s[(((j + h) % h) * w + (i + w) % w) * 4], dx = (f(x - 1, y) - f(x + 1, y)) / 255 * k, dy = (f(x, y + 1) - f(x, y - 1)) / 255 * k, l = 1 / Math.sqrt(dx * dx + dy * dy + 1), i = (y * w + x) * 4; o[i] = (dx * l * .5 + .5) * 255; o[i + 1] = (dy * l * .5 + .5) * 255; o[i + 2] = (l * .5 + .5) * 255; o[i + 3] = 255; }
  const n = canv(w, h, g => g.putImageData(new ImageData(o, w, h), 0, 0)); return tex(LITE && w > 600 ? half(n) : n, true, false);
}
const TEX = {};
// ---------------------------------------------------------------- facades: colour, bumps, shine and lit windows for a tile of 4 bays by 2 floors
const std = o => new T3.MeshStandardMaterial(Object.assign({ roughness: .9, metalness: 0 }, o));
const NIGHT = { value: 0 };
const facMats = [];
const TILE = { siding: [3.6, 2.8], ranch: [3.6, 2.8], brick: [3.8, 3.5], brickp: [3.6, 2.8], stone: [3.2, 3.4], stucco: [5, 5], metal: [6, 5], metalp: [6, 5], office: [3.4, 3.5], glass: [6, 3.7], front: [3.8, 3.6] }; TILE.sidingF = TILE.siding; TILE.ranchF = TILE.ranch;
const MAT = {};
MAT.lit = std({ vertexColors: true, roughness: .5, emissive: 0xffffff, emissiveIntensity: .25 }); MAT.lit.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance*=vColor;'); };
const SPAL = [['#b3261e', '#fff3d6'], ['#f4ead2', '#7a1f16'], ['#1f4a63', '#ffe9b8'], ['#f2b632', '#2a1a10'], ['#23563c', '#fff6dc'], ['#262230', '#ffb14a'], ['#ece9e2', '#1e3350'], ['#5a2333', '#ffe6cf']];
const signRow = (g, t, x, y, w, h, i, sf) => { const [a, b] = SPAL[i % SPAL.length]; lum(g, x, y, w, h, a); g.strokeStyle = b; g.lineWidth = 2; g.strokeRect(x + 4, y + 4, w - 8, h - 8); g.fillStyle = b; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${sf ? '700' : '400'} ${h * .62}px ${sf ? '"Barlow Condensed","Arial Narrow",sans-serif' : '"Alfa Slab One",Rockwell,serif'}`; g.fillText(t, x + w / 2, y + h * .54, w - 26); };

const flat = o => std(Object.assign({ depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, roughness: .95 }, o));
MAT.water = std({ color: 0x0d1c1c, roughness: .07, metalness: 0, envMapIntensity: 1.25 });
MAT.creek = flat({ color: 0x1a241d, roughness: .12 }); MAT.pool = flat({ color: 0x2a9fc0, roughness: .06 });
MAT.rail = flat({ map: tex(canv(128, 128, (g, w, h) => { lum(g, 0, 0, w, h, '#77706a'); noise(g, w, h, 3000, .4); for (let y = 6; y < h; y += 32) lum(g, 18, y, 92, 13, '#4b3a2d'); for (const x of [34, 88]) { lum(g, x, 0, 6, h, '#6d5a4c'); lum(g, x + 2, 0, 2.5, h, '#d9dade'); } })), roughness: .8 });
const WT = { value: 0 };
MAT.water.onBeforeCompile = s => { s.uniforms.wt = WT; s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWP=(modelMatrix*vec4(position,1.)).xyz;'); s.fragmentShader = 'varying vec3 vWP; uniform float wt;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', 'vec2 q=vWP.xz; float wd=length(cameraPosition-vWP), wk=1./(1.+wd*.012); q+=vec2(sin(q.y*.13+q.x*.05+wt*.2),sin(q.x*.11-q.y*.07-wt*.17))*3.1+vec2(sin(q.y*.031),sin(q.x*.027))*9.; vec2 dn=vec2(sin(q.x*1.3+wt*1.1)+sin(q.x*.7+q.y*1.9-wt*.8)+sin(q.y*3.1+q.x*2.3+wt*1.7)*.6, sin(q.y*1.1-wt)+sin(q.y*.8-q.x*1.7+wt*.9)+sin(q.x*3.7-q.y*1.9-wt*1.5)*.6)*.016*wk; dn+=vec2(sin(vWP.x*.021+vWP.z*.013+wt*.05),sin(vWP.z*.019-vWP.x*.016))*.0035; normal=normalize((viewMatrix*vec4(dn.x,1.,dn.y,0.)).xyz);'); };
// ---------------------------------------------------------------- geometry builder
class GB {
  constructor(extra) { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.x = extra ? { aR: [], aT: [] } : null; }
  v(x, y, z, nx, ny, nz, u, v, c) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); this.c.push(c[0], c[1], c[2]); return this.p.length / 3 - 1; }
  t(a, b, c) { this.i.push(a, b, c); }
  tri(a, b, c, col, us = .25) {         // three points, faces outwards by winding
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = hyp(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const f = q => Math.abs(ny) > .3 ? [(Math.abs(nx) > Math.abs(nz) ? q[2] : q[0]) * us, (Math.abs(nx) > Math.abs(nz) ? q[0] : q[2]) * us] : [(q[0] + q[2]) * us, q[1] * us];
    const k = [a, b, c].map(q => this.v(...q, nx, ny, nz, ...f(q), col)); this.t(...k);
  }
  quad(a, b, c, d, col, us) { this.tri(a, b, c, col, us); this.tri(a, c, d, col, us); }
  // A flat face of 3 or 4 points with its own texture coordinates, turned to face the hint direction.
  face(P, U, col, hx, hy, hz) {
    const [a, b, c] = P, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; let nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const l = hyp(nx, ny, nz); if (l < 1e-6) return; const s = nx * hx + ny * hy + nz * hz < 0 ? -1 : 1; nx *= s / l; ny *= s / l; nz *= s / l;
    const k = P.map((q, i) => this.v(q[0], q[1], q[2], nx, ny, nz, U[i][0], U[i][1], col)); for (let i = 2; i < k.length; i++) s > 0 ? this.t(k[0], k[i - 1], k[i]) : this.t(k[0], k[i], k[i - 1]);
  }
  box(cx, cy, cz, sx, sy, sz, col, rot = 0, us) {
    const co = Math.cos(rot), si = Math.sin(rot), P = (x, y, z) => [cx + x * co + z * si, cy + y, cz - x * si + z * co], a = sx / 2, b = sy / 2, c = sz / 2;
    this.quad(P(-a, -b, c), P(a, -b, c), P(a, b, c), P(-a, b, c), col, us); this.quad(P(a, -b, -c), P(-a, -b, -c), P(-a, b, -c), P(a, b, -c), col, us);
    this.quad(P(a, -b, c), P(a, -b, -c), P(a, b, -c), P(a, b, c), col, us); this.quad(P(-a, -b, -c), P(-a, -b, c), P(-a, b, c), P(-a, b, -c), col, us); this.quad(P(-a, b, c), P(a, b, c), P(a, b, -c), P(-a, b, -c), col, us);
  }
  // Turned shape: [radius, height] profile around a vertical axis (columns, domes, tanks)
  turn(cx, cy, cz, pr, seg, col, smooth = true) {
    for (let j = 0; j < pr.length - 1; j++) { const [r0, y0] = pr[j], [r1, y1] = pr[j + 1], sl = hyp(r1 - r0, y1 - y0) || 1, ny = (r0 - r1) / sl, nr = (y1 - y0) / sl, b = this.p.length / 3; for (let k = 0; k <= seg; k++) { const a = k / seg * 2 * PI, c = Math.cos(a), s = Math.sin(a); this.v(cx + c * r0, cy + y0, cz + s * r0, c * nr, ny, s * nr, k / seg * 4, y0 * .25, col); this.v(cx + c * r1, cy + y1, cz + s * r1, c * nr, ny, s * nr, k / seg * 4, y1 * .25, col); if (k) { const o = b + k * 2; this.t(o - 2, o - 1, o); this.t(o, o - 1, o + 1); } } }
  }
  geo() {
    if (!this.i.length) return null;
    const g = new T3.BufferGeometry(), F = a => new T3.Float32BufferAttribute(a, 3);
    g.setAttribute('position', F(this.p)); g.setAttribute('normal', F(this.n)); g.setAttribute('uv', new T3.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', F(this.c));
    if (this.x) { g.setAttribute('aR', new T3.Float32BufferAttribute(this.x.aR, 4)); g.setAttribute('aT', new T3.Float32BufferAttribute(this.x.aT, 3)); }
    g.setIndex(this.i); g.computeBoundingSphere(); this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; if (this.x) this.x = { aR: [], aT: [] }; return g;   // the lists would otherwise stay in memory with every block
  }
}
const WHITE = [1, 1, 1], _lc = {}, lin = h => { if (_lc[h]) return _lc[h]; const c = new T3.Color(h).convertSRGBToLinear(); return _lc[h] = [c.r, c.g, c.b]; };
const PAL = {
  siding: ['#f4f1ea', '#f2efe8', '#e8dcc4', '#c9d3cf', '#b8c4cc', '#d8c7ae', '#a9b59b', '#e6e2da', '#cdb99a', '#8d9aa0'].map(lin),
  brick: ['#a87866', '#976656', '#bf9f8b', '#855548', '#b3937f', '#7b4f45', '#cbb7a2', '#97715f'].map(lin), stucco: ['#e9dfca', '#d9c8a8', '#c9b9a0', '#dcd6c8', '#bfa88c'].map(lin),
  metal: ['#cfd6d9', '#b9c6c4', '#d8d2c0', '#9fb0ba', '#c2b7a2'].map(lin), office: ['#d6cbb8', '#c9b8a2', '#bfc3c4', '#b58a72'].map(lin)
};
