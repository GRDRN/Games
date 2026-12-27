// Tupelo Heat: the map as data. Terrain, streets, footprints and the questions the game asks of them.
'use strict';
const T3 = THREE, META = TUPELO.meta, CH = 400;
const D = {};
for (const k in META.idx) { const [t, o, n] = META.idx[k]; D[k] = new ({ uint8: Uint8Array, uint16: Uint16Array, int16: Int16Array, int8: Int8Array })[t](TUPELO.buf, o, n); }
// The surveyed city sits inside a much bigger region: all of Lee and Itawamba counties (county-map.js). Everything is counted from the region's north-west corner.
const CM = COUNTY.meta, CD = {}; for (const k in CM.idx) { const [t, o, n] = CM.idx[k]; CD[k] = new ({ uint8: Uint8Array, uint16: Uint16Array, int16: Int16Array, int8: Int8Array, int32: Int32Array })[t](COUNTY.buf, o, n); }
const CX0 = META.x0, CZ0 = META.y0, CITYW = META.w, CITYH = META.h, LT = CM.T, KW = 1000, CCX = CM.ox * LT / CH, CCZ = CM.oz * LT / CH, CTX = CCX / 3, CTZ = CCZ / 3;   // CCX, CCZ: the city's first chunk; CTX, CTZ: its first photo sheet
META.x0 -= CM.ox * LT; META.y0 -= CM.oz * LT; META.w = CM.nx * LT; META.h = CM.nz * LT;
{ const sx = CM.ox * LT / META.q, sz = CM.oz * LT / META.q, one = (k, d) => { D[k] = Int32Array.from(D[k], v => v + d); }; for (const k of ['nx', 'bx', 'cx']) one(k, sx); for (const k of ['ny', 'by', 'cz']) one(k, sz); for (const k of ['wv', 'plv', 'pkv', 'grv', 'sv', 'rv', 'rwv', 'cv', 'ts', 'wt', 'pt', 'mt']) D[k] = Int32Array.from(D[k], (v, i) => v + (i % 2 ? sz : sx)); D.sp = Int32Array.from(D.sp, (v, i) => i % 4 === 1 ? v + sx : i % 4 === 2 ? v + sz : v); }
const inBox = (x, z, m = 0) => x > CX0 + m && z > CZ0 + m && x < CX0 + CITYW - m && z < CZ0 + CITYH - m;   // inside the surveyed city
const X0 = META.x0, Z0 = META.y0, Q = META.q, WX = v => v * Q + X0, WZ = v => v * Q + Z0;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const hyp = Math.hypot, PI = Math.PI, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const angd = (a, b) => { let d = (b - a) % (2 * PI); return d > PI ? d - 2 * PI : d < -PI ? d + 2 * PI : d; };
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// Phones: Safari closes a page that holds too much memory, so touch devices drop each picture and mesh from memory once the graphics chip has its copy.
const LITE = matchMedia('(pointer:coarse)').matches, IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1);
const drop = c => { if (c) c.width = c.height = 0; };
const Q_ = { view: 760, trees: 1, shadows: true, bloom: true };   // quality, set by play.js

// ---------------------------------------------------------------- spatial grids (40 m cells)
const GC = 40, GW = Math.ceil(META.w / GC) + 1, GH = Math.ceil(META.h / GC) + 1;
const cell = (x, z) => clamp((x - X0) / GC | 0, 0, GW - 1) + clamp((z - Z0) / GC | 0, 0, GH - 1) * GW;
class Grid {
  constructor() { this.c = new Map(); }
  add(x0, z0, x1, z1, v) {
    const a = clamp((x0 - X0) / GC | 0, 0, GW - 1), b = clamp((x1 - X0) / GC | 0, 0, GW - 1), c = clamp((z0 - Z0) / GC | 0, 0, GH - 1), d = clamp((z1 - Z0) / GC | 0, 0, GH - 1);
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const k = i + j * GW, l = this.c.get(k); l ? l.push(v) : this.c.set(k, [v]); }
  }
  at(x, z) { return this.c.get(cell(x, z)) || EMPTY; }
  of(k) { return this.c.get(k) || EMPTY; }
}
// The same table for things spread over the whole region: they are filed by 400 m block, and a block's cells are worked out the first time someone asks. Only recent blocks are kept, which spares phones about 100 MB.
class LazyGrid {
  constructor(parts) { this.b = new Map(); this.open = new Map(); this.parts = parts; }   // parts(v, put): every box of v, as put(x0, z0, x1, z1, entry)
  span(x0, z0, x1, z1) { return [clamp((x0 - X0) / GC | 0, 0, GW - 1), clamp((x1 - X0) / GC | 0, 0, GW - 1), clamp((z0 - Z0) / GC | 0, 0, GH - 1), clamp((z1 - Z0) / GC | 0, 0, GH - 1)]; }
  add(x0, z0, x1, z1, v) { const [a, b, c, d] = this.span(x0, z0, x1, z1); for (let j = c / 10 | 0; j <= (d / 10 | 0); j++) for (let i = a / 10 | 0; i <= (b / 10 | 0); i++) { const q = i + j * GW, l = this.b.get(q); l ? l.push(v) : this.b.set(q, [v]); } }
  unpack(q) {
    const m = new Map(), l = this.b.get(q), qi = q % GW * 10, qj = (q / GW | 0) * 10; if (l) for (const v of l) this.parts(v, (x0, z0, x1, z1, e) => { const [a, b, c, d] = this.span(x0, z0, x1, z1); for (let j = Math.max(c, qj); j <= Math.min(d, qj + 9); j++) for (let i = Math.max(a, qi); i <= Math.min(b, qi + 9); i++) { const k = i + j * GW, o = m.get(k); o ? o.push(e) : m.set(k, [e]); } });
    if (this.open.size > 300) this.open.delete(this.open.keys().next().value); this.open.set(q, m); return m;
  }
  of(k) { const q = (k % GW / 10 | 0) + (k / GW / 10 | 0) * GW; return (this.open.get(q) || this.unpack(q)).get(k) || EMPTY; }
  at(x, z) { return this.of(cell(x, z)); }
}
const EMPTY = [];

// ---------------------------------------------------------------- terrain: measured ground heights every 8 m
const TS = META.st, TW = META.gx, TH_ = META.gy, TY = new Float32Array(TW * TH_);
for (let j = 0, i = 0, up = null, row = null; j < TH_; j++) {   // undo the packing: zigzag, then differences along both axes
  row = new Int32Array(TW); for (let x = 0; x < TW; x++, i++) { const z = D.tlo[i] | D.thi[i] << 8, v = z & 1 ? -(z + 1) / 2 : z / 2; row[x] = v + (j && x ? up[x] : 0); }
  TY[j * TW] = (j ? TY[(j - 1) * TW] : META.h00) + row[0]; for (let x = 1; x < TW; x++) TY[j * TW + x] = TY[j * TW + x - 1] + row[x]; up = row;
}
for (let i = 0; i < TY.length; i++) TY[i] *= META.hq;
// Around the city: ground every 32 m for the whole region, and squares of 4.8 km with ground and tree cover every 8 m that load as you travel.
const LX = CM.ox * LT / TS, LZ = CM.oz * LT / TS, LN = LT / TS, LNX = CM.nx, CGW = CM.cw, CGH = CM.ch, CG = new Float32Array(CGW * CGH), LAND = { t: new Array(CM.nx * CM.nz), has: new Set(CM.tiles), n: 0, busy: 0 };
function undelta(lo, hi, w, h, h0, k, out) { let up = null; for (let j = 0, i = 0; j < h; j++) { const row = new Int32Array(w); for (let x = 0; x < w; x++, i++) { const z = lo[i] | hi[i] << 8, v = z & 1 ? -(z + 1) / 2 : z / 2; row[x] = v + (j && x ? up[x] : 0); } let a = j ? out.r0 + row[0] : h0; out.r0 = a; out[j * w] = a * k; for (let x = 1; x < w; x++) { a += row[x]; out[j * w + x] = a * k; } up = row; } return out; }
undelta(CD.clo, CD.chi, CGW, CGH, CM.c0, .25, CG); CD.clo = CD.chi = null;
const unzip64 = async g => { const s = atob(g), b = new Uint8Array(s.length); for (let i = 0; i < b.length; i++) b[i] = s.charCodeAt(i); if (window.DecompressionStream) return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); const n = b.length, o = new Uint8Array(b[n - 4] | b[n - 3] << 8 | b[n - 2] << 16 | b[n - 1] << 24); inflateRaw(b.subarray(10, n - 8), o); return o.buffer; };
LAND.load = k => {                       // one square; a square that will not load falls back to the coarse ground
  const q = LAND.t[k] = { k, st: 0, used: performance.now(), tries: 0 }; LAND.busy++; LAND.n++;
  const go = async () => { try { const J = await (await fetch(`k/${k % LNX}_${k / LNX | 0}.json`)).json(), b = new Uint8Array(await unzip64(J.gz)), n = LN + 1, m = n * n; q.h = undelta(b.subarray(0, m), b.subarray(m, m * 2), n, n, J.h0, .05, new Float32Array(m)); q.c = b.slice(m * 2); q.st = 1; LAND.busy--; } catch (e) { if (++q.tries < 4) setTimeout(go, 700 * q.tries); else { q.st = 2; LAND.busy--; } } }; go(); };
LAND.near = (x, z, r) => {               // ask for every square within r metres and say whether all of them are here
  let ok = true; const a = Math.max(0, Math.floor((x - r - X0) / LT)), b = Math.min(LNX - 1, Math.floor((x + r - X0) / LT)), c = Math.max(0, Math.floor((z - r - Z0) / LT)), d = Math.min(CM.nz - 1, Math.floor((z + r - Z0) / LT)), now = performance.now();
  for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) { const k = i + j * LNX; if (!LAND.has.has(k)) continue; const x0 = X0 + i * LT, z0 = Z0 + j * LT, u0 = Math.max(x0, x - r), v0 = Math.max(z0, z - r), u1 = Math.min(x0 + LT, x + r), v1 = Math.min(z0 + LT, z + r); if (inBox(u0, v0, 9) && inBox(u1, v1, 9)) continue; const q = LAND.t[k]; if (!q) { ok = false; if (LAND.busy < 3) LAND.load(k); } else { q.used = now; if (!q.st) ok = false; } }
  if (LAND.n > (LITE ? 9 : 24)) { let o = null; for (const q of LAND.t) if (q && q.st && now - q.used > 9000 && (!o || q.used < o.used)) o = q; if (o) { LAND.t[o.k] = undefined; LAND.n--; } }
  return ok; };
const coarse = (i, j) => { const u = Math.min(CGW - 1.001, Math.max(0, i / 4)), v = Math.min(CGH - 1.001, Math.max(0, j / 4)), a = u | 0, b = v | 0, f = u - a, g = v - b, k = b * CGW + a; return (CG[k] * (1 - f) + CG[k + 1] * f) * (1 - g) + (CG[k + CGW] * (1 - f) + CG[k + CGW + 1] * f) * g; };
function HT(i, j) {                      // ground height at a corner of the 8 m grid, counted from the region's corner
  const a = i - LX, b = j - LZ; if (a >= 0 && b >= 0 && a < TW && b < TH_) return TY[b * TW + a]; if (i < 0 || j < 0) return coarse(i, j);
  const p = Math.min(LNX - 1, i / LN | 0), q = Math.min(CM.nz - 1, j / LN | 0), t = LAND.t[p + q * LNX]; return t && t.h ? t.h[(j - q * LN) * (LN + 1) + i - p * LN] ?? coarse(i, j) : coarse(i, j);
}
function canopyAt(i, j) { const p = i / LN | 0, q = j / LN | 0, t = LAND.t[p + q * LNX]; return t && t.c ? t.c[(j - q * LN) * LN + i - p * LN] : 0; }   // tree height over one 8 m cell, 0 for open ground
function terra(x, z) {                   // height of the drawn ground (two triangles per cell)
  let u = (x - CX0) / TS, v = (z - CZ0) / TS, H = TY, W = TW;
  if (!(u >= 0 && v >= 0 && u < TW - 1 && v < TH_ - 1)) {
    u = clamp((x - X0) / TS, 0, LNX * LN - .001); v = clamp((z - Z0) / TS, 0, CM.nz * LN - .001); const p = u / LN | 0, q = v / LN | 0, t = LAND.t[p + q * LNX];
    if (!t || !t.h) { const i = u | 0, j = v | 0, a = u - i, b = v - j, h = coarse; return a + b < 1 ? h(i, j) + (h(i + 1, j) - h(i, j)) * a + (h(i, j + 1) - h(i, j)) * b : h(i + 1, j + 1) + (h(i, j + 1) - h(i + 1, j + 1)) * (1 - a) + (h(i + 1, j) - h(i + 1, j + 1)) * (1 - b); }
    H = t.h; W = LN + 1; u -= p * LN; v -= q * LN;
  }
  const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * W + i;
  return a + b < 1 ? H[k] + (H[k + 1] - H[k]) * a + (H[k + W] - H[k]) * b : H[k + W + 1] + (H[k + W] - H[k + W + 1]) * (1 - a) + (H[k + 1] - H[k + W + 1]) * (1 - b);
}

// ---------------------------------------------------------------- roads
const HWID = [5.6, 6.4, 6.6, 5.6, 4.4, 3.7, 2.6, 1.8], SPD = [29, 22, 18, 16, 13, 11, 6, 5];
const NC = D.nx.length, NN = NC + CD.nx.length, NX = new Float32Array(NN), NZ = new Float32Array(NN), NH = new Float32Array(NN), NW = new Float32Array(NN), NJ = new Uint8Array(NN), ADJ = [];
for (let i = NC; i < NN; i++) { const k = i - NC; NX[i] = X0 + CD.nx[k] / 20; NZ[i] = Z0 + CD.nz[k] / 20; NH[i] = CD.nh[k] * META.hq; } for (let i = 0; i < NN; i++) ADJ.push([]);
for (let i = 0; i < NC; i++) { NX[i] = WX(D.nx[i]); NZ[i] = WZ(D.ny[i]); NH[i] = D.nh[i] * META.hq; }
// Streets that have two lanes each way and a centre turn lane, as measured on the aerial photographs (downtown keeps its own width).
const FIVE = new Set(['North Gloster Street', 'South Gloster Street', 'West Main Street', 'East Main Street', 'Cliff Gookin Boulevard', 'West Barnes Crossing Road', 'South Eason Boulevard', 'West Eason Boulevard', 'McCullough Boulevard']), THREE_ = new Set(['South Thomas Street', 'West Jackson Street', 'North Veterans Boulevard']);   // the second list: one lane each way and the turn lane
// A thin rod laid past measured values: l = gaps between points, v = values, w = how firmly each point holds, b = stiffness at each point (0 at a corner), L = metres over which wobbles are evened out.
function rod(l, v, w, b, L) {
  const n = v.length, A = new Float64Array(n), B = new Float64Array(n), C = new Float64Array(n), r = new Float64Array(n), L4 = L * L * L * L;
  for (let k = 0; k < n; k++) { const m = ((k ? l[k] : 0) + (k < n - 1 ? l[k + 1] : 0)) / 2 * w[k]; A[k] = m; r[k] = m * v[k]; }
  for (let k = 1; k < n - 1; k++) { const p = l[k], q = l[k + 1], s = p + q, f = L4 * b[k] * s / 2, a = 2 / (p * s), c = 2 / (q * s), d = -a - c; A[k - 1] += f * a * a; A[k] += f * d * d; A[k + 1] += f * c * c; B[k - 1] += f * a * d; B[k] += f * d * c; C[k - 1] += f * a * c; }
  for (let k = 0; k < n; k++) { const x = B[k] / A[k], y = C[k] / A[k]; if (k + 1 < n) { A[k + 1] -= x * B[k]; if (k + 2 < n) B[k + 1] -= x * C[k]; r[k + 1] -= x * r[k]; } if (k + 2 < n) { A[k + 2] -= y * C[k]; r[k + 2] -= y * r[k]; } B[k] = x; C[k] = y; }
  for (let k = n - 1; k >= 0; k--) r[k] = r[k] / A[k] - (k + 1 < n ? B[k] * r[k + 1] : 0) - (k + 2 < n ? C[k] * r[k + 2] : 0);
  return r;
}
const ON = new Int32Array(D.ea.length * 2).fill(-1), WAYS = [];   // per street end (edge * 2, + 1 for its far end): the end it runs on into; and whole streets as lists of ends to enter by
const EDGES = [], eGrid = new LazyGrid((e, put) => { const p = e.p, m = e.gm; for (let k = 0; k < p.length / 2 - 1; k++) { const ax = p[k * 2], az = p[k * 2 + 1], bx = p[k * 2 + 2], bz = p[k * 2 + 3]; put(Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m, [e, k]); } }), rGrid = new Grid();
function addEdge(i, a, b, c, f, name, p) {
    const n = p.length / 2 - 2;
    const cum = new Float32Array(n + 2);
    for (let k = 1; k < n + 2; k++) cum[k] = cum[k - 1] + hyp(p[k * 2] - p[k * 2 - 2], p[k * 2 + 1] - p[k * 2 - 1]);
    const e = { i, a, b, c, ow: f & 1, link: f >> 1 & 1, br: f >> 2 & 1, urb: f >> 3 & 1, under: f >> 4 & 1, name, p, cum, len: cum[n + 1] || .01, w: f & 2 ? 3.4 : HWID[c], five: 0, up: !!(f >> 2 & 1) };
    { const x = (p[0] + p[p.length - 2]) / 2, z = (p[1] + p[p.length - 1]) / 2; if (e.name === 'Natchez Trace Parkway' && !e.ow && !e.link) { e.two = 1; e.w = 4; } else if ((FIVE.has(e.name) || THREE_.has(e.name)) && !e.ow && !e.link && e.c <= 4 && !(x > -640 && x < 470 && z > -430 && z < 300)) { e.five = FIVE.has(e.name) ? 5 : 3; e.w = e.five > 3 ? 8.9 : 5.9; } }
    e.gm = e.w + 1; { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); } eGrid.add(x0 - e.gm, z0 - e.gm, x1 + e.gm, z1 + e.gm, e); }
    EDGES.push(e); ADJ[a].push(e); if (b !== a) ADJ[b].push(e);
    if (e.up) for (let k = 0; k < n + 1; k++) {
      const m = e.w + 1, ax = p[k * 2], az = p[k * 2 + 1], bx = p[k * 2 + 2], bz = p[k * 2 + 3], v = [e, k];
      rGrid.add(Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m, v);
    }
}
{
  let o = 0;
  const raw = [];
  for (let i = 0; i < D.ea.length; i++) {
    const a = D.ea[i], b = D.eb[i], n = D.ek[i], p = new Float32Array((n + 2) * 2);
    let x = D.nx[a], z = D.ny[a]; p[0] = NX[a]; p[1] = NZ[a];
    for (let k = 1; k <= n; k++) { x += D.ev[o++]; z += D.ev[o++]; p[k * 2] = WX(x); p[k * 2 + 1] = WZ(z); }
    p[n * 2 + 2] = NX[b]; p[n * 2 + 3] = NZ[b]; raw.push(p);
  }
  // Which piece carries straight on through each junction. The map cuts a street at every side street, so whole streets are put back together here.
  const at = Array.from({ length: NN }, () => []), aim = (p, end) => { const m = p.length / 2, g = k => end ? m - 1 - k : k, x0 = p[g(0) * 2], z0 = p[g(0) * 2 + 1]; let dx = 0, dz = 0, l = 0; for (let k = 1; k < m; k++) { dx = p[g(k) * 2] - x0; dz = p[g(k) * 2 + 1] - z0; l = hyp(dx, dz); if (l > 15) break; } return l ? [dx / l, dz / l] : [0, 0]; };
  raw.forEach((p, i) => { if (D.ea[i] !== D.eb[i]) { at[D.ea[i]].push(i * 2); at[D.eb[i]].push(i * 2 + 1); } });
  for (let n = 0; n < NC; n++) {
    const L = at[n], d = L.map(h => aim(raw[h >> 1], h & 1)), c = [];
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const s = -(d[i][0] * d[j][0] + d[i][1] * d[j][1]), a = L[i] >> 1, b = L[j] >> 1; if (a !== b && s > .85) c.push([s * 2 + (D.en[a] && D.en[a] === D.en[b] ? .5 : 0) - Math.abs(D.ec[a] - D.ec[b]) * .1 - ((D.ef[a] ^ D.ef[b]) & 3 ? .3 : 0), L[i], L[j]]); }
    c.sort((a, b) => b[0] - a[0]); for (const [, a, b] of c) if (ON[a] < 0 && ON[b] < 0) { ON[a] = b; ON[b] = a; }
  }
  const seen = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) {
    if (seen[i]) continue; let h = i * 2, g = 0; while (ON[h] >= 0 && (ON[h] >> 1) !== i && g++ < 9999) h = ON[h] ^ 1;   // back to where the street starts
    const c = []; for (let k = h; k >= 0 && !seen[k >> 1]; k = ON[k ^ 1]) { seen[k >> 1] = 1; c.push(k); } c.rank = Math.min(...c.map(k => D.ec[k >> 1])); WAYS.push(c);
  }
  WAYS.sort((a, b) => a.rank - b.rank || b.length - a.length);
  // The points sit on a 25 cm grid, enough to make a straight street weave. Each street is bent like a thin rod past its points; a real corner stays a corner. Bigger streets go first and the others meet them.
  const fixed = new Uint8Array(NN);
  for (const c of WAYS) {
    const X = [], Z = [], W = [], nd = [];
    for (const h of c) { const i = h >> 1, p = raw[i], m = p.length / 2, r = h & 1; for (let k = X.length ? 1 : 0; k < m; k++) { const g = r ? m - 1 - k : k, n = g === 0 ? D.ea[i] : g === m - 1 ? D.eb[i] : -1, x = n < 0 ? p[g * 2] : NX[n], z = n < 0 ? p[g * 2 + 1] : NZ[n]; X.push(x); Z.push(z); nd.push(n); W.push(n >= 0 && fixed[n] || x > -140 && x < 48 && z > -66 && z < 128 ? 1e5 : 1); } }
    const N = X.length; if (N > 2) {
      const l = new Float64Array(N), B = new Float64Array(N), L = c.rank <= 4 ? 34 : 13; for (let k = 1; k < N; k++) l[k] = Math.max(.5, hyp(X[k] - X[k - 1], Z[k] - Z[k - 1]));
      for (let k = 1; k < N - 1; k++) { const ux = X[k] - X[k - 1], uz = Z[k] - Z[k - 1], vx = X[k + 1] - X[k], vz = Z[k + 1] - Z[k], an = Math.abs(Math.atan2(ux * vz - uz * vx, ux * vx + uz * vz)), q = Math.max(0, an - .5 * (1 / l[k] + 1 / l[k + 1])) / .06; B[k] = 1 / (1 + q * q * q * q); }
      let x = rod(l, X, W, B, L), z = rod(l, Z, W, B, L), far = 0;
      for (let t = 0; t < 2; t++) { far = 0; for (let k = 0; k < N; k++) { const d = hyp(x[k] - X[k], z[k] - Z[k]); if (d > .9) { far = 1; for (let j = Math.max(0, k - 2); j <= Math.min(N - 1, k + 2); j++) W[j] *= 1 + d * 2; } } if (!far) break; x = rod(l, X, W, B, L); z = rod(l, Z, W, B, L); }
      for (let k = 0; k < N; k++) { const n = nd[k]; if (n >= 0 && !fixed[n]) { NX[n] = x[k]; NZ[n] = z[k]; } }
      let k = 0; for (const h of c) { const p = raw[h >> 1], m = p.length / 2; for (let j = 0; j < m; j++) { const g = h & 1 ? m - 1 - j : j; p[g * 2] = x[k + j]; p[g * 2 + 1] = z[k + j]; } k += m - 1; }
    }
    for (const n of nd) if (n >= 0) fixed[n] = 1;
  }
  raw.forEach((p, i) => { const m = p.length, a = D.ea[i], b = D.eb[i]; p[0] = NX[a]; p[1] = NZ[a]; p[m - 2] = NX[b]; p[m - 1] = NZ[b]; });
  // Then a curve is passed through the points, running on through junctions.
  const unit = (x0, z0, x1, z1) => { const l = hyp(x1 - x0, z1 - z0) || 1; return [(x1 - x0) / l, (z1 - z0) / l, l]; };
  const curve = i => {
    const p = raw[i], m = p.length / 2, S = [], T = [], out = [p[0], p[1]]; for (let k = 0; k < m - 1; k++) S.push(unit(p[k * 2], p[k * 2 + 1], p[k * 2 + 2], p[k * 2 + 3]));
    const mid = (u, v) => { const w = [u[0] * v[2] + v[0] * u[2], u[1] * v[2] + v[1] * u[2]], l = hyp(w[0], w[1]); return u[0] * v[0] + u[1] * v[1] < .5 || l < 1e-3 ? null : [w[0] / l, w[1] / l]; };
    const next = (h, s) => { const o = ON[h]; if (o < 0) return s; const q = raw[o >> 1], n = q.length, v = o & 1 ? unit(q[n - 2], q[n - 1], q[n - 4], q[n - 3]) : unit(q[0], q[1], q[2], q[3]); return h & 1 ? mid(s, v) : mid([-v[0], -v[1], v[2]], s); };
    for (let k = 0; k < m; k++) T.push(!k ? next(i * 2, S[0]) : k === m - 1 ? next(i * 2 + 1, S[m - 2]) : mid(S[k - 1], S[k]));
    for (let k = 0; k < m - 1; k++) {
      const s = S[k], t0 = T[k] || s, t1 = T[k + 1] || s, x0 = p[k * 2], z0 = p[k * 2 + 1], x1 = p[k * 2 + 2], z1 = p[k * 2 + 3], an = Math.acos(clamp(t0[0] * s[0] + t0[1] * s[1], -1, 1)) + Math.acos(clamp(t1[0] * s[0] + t1[1] * s[1], -1, 1)), q = Math.min(20, Math.ceil(an / (D.ec[i] <= 4 ? .025 : .045)), Math.floor(s[2] / 2.5));
      if (an > .03) for (let j = 1; j < q; j++) { const t = j / q, r = 1 - t, h0 = r * r * (1 + 2 * t), h1 = t * t * (3 - 2 * t), g0 = t * r * r * s[2], g1 = -t * t * r * s[2]; out.push(x0 * h0 + x1 * h1 + t0[0] * g0 + t1[0] * g1, z0 * h0 + z1 * h1 + t0[1] * g0 + t1[1] * g1); }
      out.push(x1, z1);
    }
    return Float32Array.from(out);
  };
  for (let i = 0; i < D.ea.length; i++) addEdge(i, D.ea[i], D.eb[i], D.ec[i], D.ef[i], META.names[D.en[i]], curve(i));
}
// Road beds: the laser scan is bumpy at 8 m steps, so the ground under a street and its verge follows an evened-out line along the street, level from side to side, and fades back into the scan.
{
  const t0 = performance.now(), HW = new Float32Array(TW * TH_), SW = new Float32Array(TW * TH_), FW = new Uint8Array(TW * TH_), L = [], out = (x, z) => x < -118 || x > 26 || z < -44 || z > 106;   // the rebuilt block keeps its own ground
  const ok = e => !e.up && !e.under && e.c <= 6, ST = 5, q = {}, nh = new Float32Array(NN), nw = new Float32Array(NN), PR = new Map(), FULL = 6.5, FADE = 15;
  for (const e of EDGES) { if (!ok(e)) continue; const n = Math.max(2, Math.ceil(e.len / ST)), h = new Float32Array(n + 1); for (let k = 0; k <= n; k++) { edgeAt(e, e.len * k / n, 0, q, 1); h[k] = terra(q.x, q.z); } PR.set(e, h);
  }
  // Whole streets at once, so the slope runs on through junctions. Bigger streets first; the others meet them at the height they set.
  for (let i = 0; i < NC; i++) if (ADJ[i].some(e => e.up)) { nh[i] = terra(NX[i], NZ[i]); nw[i] = 1; }
  for (const c of WAYS) { for (let i = 0; i < c.length;) {
    if (!PR.has(EDGES[c[i] >> 1])) { i++; continue; } let j = i; const v = [], l = [0], w = [], nd = [];
    for (; j < c.length && PR.has(EDGES[c[j] >> 1]); j++) { const e = EDGES[c[j] >> 1], h = PR.get(e), n = h.length - 1, r = c[j] & 1; for (let k = v.length ? 1 : 0; k <= n; k++) { const N = k === 0 ? (r ? e.b : e.a) : k === n ? (r ? e.a : e.b) : -1, f = N >= 0 && nw[N]; v.push(f ? nh[N] : h[r ? n - k : k]); w.push(f ? 1e5 : 1); nd.push(N); if (v.length > 1) l.push(Math.max(.5, e.len / n)); } }
    const st = v.map(() => 1), LL = c.rank <= 4 ? 26 : 16; let y = rod(l, v, w, st, LL), o = 0; for (let t = 0, dip = 1; t < 3 && dip; t++) { dip = 0; for (let k = 0; k < v.length; k++) if (w[k] < 9 && y[k] - v[k] > 1) { w[k] *= .2; dip = 1; } if (dip) y = rod(l, v, w, st, LL); }   // a sudden dip is a creek under a culvert the map leaves out: the road goes across
    nd.forEach((N, k) => { if (N >= 0 && !nw[N]) { nh[N] = y[k]; nw[N] = 1; } });
    for (; i < j; i++) { const h = PR.get(EDGES[c[i] >> 1]), n = h.length - 1; for (let k = 0; k <= n; k++) h[c[i] & 1 ? n - k : k] = y[o + k]; o += n; }
  } }
  for (const [e, h] of PR) { const p = e.p, n = h.length - 1, m = e.w + FADE, big_ = [90, 90, 60, 40, 25, 4, 1][e.c] * (e.link ? .2 : 1), near = e.c <= 4 ? 7 : 0; for (let k = 0; k < p.length - 2; k += 2) {   // big_: where streets overlap, the bigger one keeps its line; v: a piece counts for little past its own ends, or a slope turns into steps
    const ax = p[k], az = p[k + 1], dx = p[k + 2] - ax, dz = p[k + 3] - az, l2 = dx * dx + dz * dz || 1e-6, c0 = e.cum[k / 2], l = Math.sqrt(l2), j0 = Math.max(0, Math.ceil((Math.min(az, az + dz) - m - CZ0) / TS)), j1 = Math.min(TH_ - 1, (Math.max(az, az + dz) + m - CZ0) / TS), i0 = Math.max(0, Math.ceil((Math.min(ax, ax + dx) - m - CX0) / TS)), i1 = Math.min(TW - 1, (Math.max(ax, ax + dx) + m - CX0) / TS);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = CX0 + i * TS - ax, z = CZ0 + j * TS - az, t0 = (x * dx + z * dz) / l2, t = t0 < 0 ? 0 : t0 > 1 ? 1 : t0, ex = x - dx * t, ez = z - dz * t, d = Math.sqrt(ex * ex + ez * ez) - e.w; if (d > FADE) continue; const o = j * TW + i, f = clamp((FADE - d) / (FADE - FULL), 0, 1), r = Math.max(0, d - near) + 1, v = t0 < 0 ? -t0 * l : t0 > 1 ? (t0 - 1) * l : 0, w = big_ / (r * r * r * (1 + v * v) * (1 + v * v)), u = (c0 + l * t) / e.len * n, k0 = Math.min(n - 1, u | 0); if (!SW[o]) L.push(o); SW[o] += w; HW[o] += w * (h[k0] + (h[k0 + 1] - h[k0]) * (u - k0)); const F = f * f * (3 - 2 * f) * 250; if (F > FW[o]) FW[o] = F; } } }
  for (const e of EDGES) if (e.up) for (const n of [e.a, e.b]) { const i = Math.round((NX[n] - CX0) / TS), j = Math.round((NZ[n] - CZ0) / TS); for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const o = (j + b) * TW + i + a; if (o >= 0 && o < FW.length) FW[o] *= clamp((Math.max(Math.abs(a), Math.abs(b)) - 1) / 3, 0, 1); } }
  let big = 0; for (const o of L) { const v = HW[o] / SW[o] - TY[o]; if (!out(CX0 + o % TW * TS, CZ0 + (o / TW | 0) * TS)) continue; if (Math.abs(v) > 1.5) big++; TY[o] += clamp(v, -7, 7) * FW[o] / 250; }
  window.__bed = [L.length, big, performance.now() - t0 | 0];
}
// The streets of the two counties: curves and road beds were worked out beforehand, so they only need unpacking.
{
  const at = i => CD.nl[i] >= 0 ? CD.nl[i] : NC + i, n0 = EDGES.length; let o = 0;
  for (let i = 0; i < CD.ea.length; i++) { const a = at(CD.ea[i]), b = at(CD.eb[i]), n = CD.ek[i], p = new Float32Array((n + 2) * 2); let x = CD.nx[CD.ea[i]], z = CD.nz[CD.ea[i]]; p[0] = NX[a]; p[1] = NZ[a]; for (let k = 1; k <= n; k++) { x += CD.ev[o++]; z += CD.ev[o++]; p[k * 2] = X0 + x / 20; p[k * 2 + 1] = Z0 + z / 20; } p[n * 2 + 2] = NX[b]; p[n * 2 + 3] = NZ[b]; addEdge(n0 + i, a, b, CD.ec[i], CD.ef[i], CM.names[CD.en[i]], p); }
  for (let i = 0; i < NN; i++) {
    let k = 0, w = 0; for (const e of ADJ[i]) { if (e.c <= 5) k++; w = Math.max(w, e.w); }
    NW[i] = w; NJ[i] = k >= 3 ? 1 : 0;
  }
  const nm = new Uint8Array(NN); nm.set(D.nm); nm.set(CD.nm, NC); D.nm = nm;
}
for (const e of EDGES) if (e.up && (e.a < NC) !== (e.b < NC)) { const c = e.a < NC ? e.a : e.b, o = e.a < NC ? e.b : e.a; NH[c] = Math.min(NH[c], NH[o] + .03 * e.len); }   // a bridge that crosses the city line meets the other side level
const _o = {}, dH = (e, s) => NH[e.a] + (NH[e.b] - NH[e.a]) * clamp(s / e.len, 0, 1);   // bridge deck height
const eH = (e, s) => { if (e.up) return dH(e, s); edgeAt(e, s, 0, _o, 1); return terra(_o.x, _o.z); };
const other = (e, n) => e.a === n ? e.b : e.a;
function segProj(e, k, x, z) {           // closest point of one road segment
  const p = e.p, ax = p[k * 2], az = p[k * 2 + 1], dx = p[k * 2 + 2] - ax, dz = p[k * 2 + 3] - az, l2 = dx * dx + dz * dz || 1e-6;
  const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1), px = ax + dx * t, pz = az + dz * t;
  return { e, x: px, z: pz, d: hyp(x - px, z - pz), s: e.cum[k] + t * Math.sqrt(l2) };
}
function nearEdge(x, z, maxC = 6, rad = 1, ok) {
  let best = null, ci = (x - X0) / GC | 0, cj = (z - Z0) / GC | 0;
  for (let r = 0; r <= rad; r++) {
    for (let j = cj - r; j <= cj + r; j++) for (let i = ci - r; i <= ci + r; i++) {
      if (Math.max(Math.abs(i - ci), Math.abs(j - cj)) !== r || i < 0 || j < 0 || i >= GW || j >= GH) continue;
      for (const [e, k] of eGrid.of(i + j * GW)) if (e.c <= maxC && (!ok || ok(e))) { const q = segProj(e, k, x, z); if (!best || q.d < best.d) best = q; }
    }
    if (best && best.d < r * GC) break;
  }
  return best;
}
function projEdge(e, x, z) { let b = null; for (let k = 0; k < e.cum.length - 1; k++) { const q = segProj(e, k, x, z); if (!b || q.d < b.d) b = q; } return b; }
function edgeAt(e, s, off = 0, out = {}, flat = 0) {   // point at distance s, offset to the right of travel a->b
  s = clamp(s, 0, e.len); let k = 0; while (k < e.cum.length - 2 && e.cum[k + 1] < s) k++;
  const p = e.p, dx = p[k * 2 + 2] - p[k * 2], dz = p[k * 2 + 3] - p[k * 2 + 1], l = hyp(dx, dz) || 1, t = (s - e.cum[k]) / l;
  out.dx = dx / l; out.dz = dz / l; out.x = p[k * 2] + dx * t - out.dz * off; out.z = p[k * 2 + 1] + dz * t + out.dx * off; if (!flat) out.y = e.up ? dH(e, s) : terra(out.x, out.z); return out;
}
// Surface height at a point, given the height you are already at: the ground, or a bridge deck you are on.
const GR = { h: 0, wall: false, deck: false };
const ROOMS = [], RMI = new Map();         // buildings you can walk into (rooms.js)
function ground(x, z, y) {
  let h = terra(x, z); GR.wall = GR.deck = false;
  for (const [e, k] of rGrid.at(x, z)) { const q = segProj(e, k, x, z); if (q.d > e.w + .7) continue; const d = dH(e, q.s); if (d <= y + 1.3 && d > h - .6) { h = Math.max(h, d); GR.deck = true; } }
  if (!GR.deck) h += walkLift(x, z);
  if (y > h + 2.4 && y < 900) for (const i of bGrid.at(x, z)) { const t = bH(i); if (t > h && y > t - 1.2 && D.bk[i] !== 8 && inBld(i, x, z)) h = t; }   // standing or landing on a roof
  for (const r of ROOMS) { const f = r.floor(x, z, y); if (f) { if (f.in) h = f.h; else if (f.h > h) h = f.h; GR.room = r; } }
  return GR.h = h;
}
function onRoad(x, z) { for (const [e, k] of eGrid.at(x, z)) if (segProj(e, k, x, z).d < e.w + 1) return true; for (const p of pkGrid.at(x, z)) if (inPoly(p, x, z)) return true; return false; }

// Distance-to-target over the street graph. Used by the police and by the GPS line.
class Field {
  constructor() { this.d = new Float32Array(NN).fill(1e9); this.touched = []; }
  run(src, max = 1e9, oneway = 1) {
    for (const i of this.touched) this.d[i] = 1e9; this.touched.length = 0;
    const d = this.d, H = [], push = (v, n) => { let i = H.length; H.push([v, n]); while (i) { const p = i - 1 >> 1; if (H[p][0] <= v) break; H[i] = H[p]; i = p; } H[i] = [v, n]; };
    const pop = () => { const r = H[0], l = H.pop(); if (H.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= l[0]) break; H[i] = H[c]; i = c; } H[i] = l; } return r; };
    for (const [n, v0] of src) { const v = Math.fround(v0); if (v < d[n]) { if (d[n] === 1e9) this.touched.push(n); d[n] = v; push(v, n); } }
    while (H.length) {
      const [v, n] = pop(); if (v > d[n] || v > max) continue;
      for (const e of ADJ[n]) {
        const m = other(e, n), w = Math.fround(v + e.len * (e.c > 5 ? 2.2 : e.c < 3 ? .75 : 1) * (e.ow && e.a !== m ? oneway : 1));   // fround: d[] is 32-bit
        if (w < d[m]) { if (d[m] === 1e9) this.touched.push(m); d[m] = w; push(w, m); }
      }
    }
    return this;
  }
  next(n, not) { let b = null, bv = 1e9; for (const e of ADJ[n]) { const m = other(e, n), v = this.d[m] + e.len; if (e !== not && v < bv) { bv = v; b = e; } } return bv < 1e8 ? b : null; }
}

// ---------------------------------------------------------------- buildings
const BC = D.bx.length, BD = CD.bx.length;   // the city's own buildings come first and keep their numbers
{ const j2 = (k, T, f = v => v) => { const a = D[k], b = CD[k], o = new T(a.length + b.length); o.set(a); for (let i = 0; i < b.length; i++) o[a.length + i] = f(b[i]); D[k] = o; }; for (const k of ['bk', 'bs', 'be', 'bt', 'bh', 'rcn', 'rct', 'rce', 'pn', 'pph', 'bc']) j2(k, Uint8Array); for (const k of ['ba', 'rcv']) j2(k, Int16Array); j2('rcs', Int8Array); j2('bg', Int32Array); const nb = META.bnames.length; j2('bnm', Uint16Array, v => v ? v + nb : 0); META.bnames = META.bnames.concat(CM.bnames); CD.ppk = new Uint8Array(CD.pph.length / 2); j2('ppk', Uint8Array); }
const BN = BC + BD, BO = new Uint32Array(BN + 1), BV = [], BB = new Float32Array(BN * 4), bGrid = new LazyGrid((i, put) => put(BB[i * 4] - 3, BB[i * 4 + 1] - 3, BB[i * 4 + 2] + 3, BB[i * 4 + 3] + 3, i));
const KIND = { house: 0, shed: 1, shop: 2, bigbox: 3, metal: 4, church: 5, office: 6, school: 7, canopy: 8, apart: 10 };
const bChunk = new Map(), CKW = Math.ceil(META.w / CH), ck = (x, z) => ((x - X0) / CH | 0) + ((z - Z0) / CH | 0) * KW;
{
  let v = 0, o = 0; const tot = D.bv.length / 2 + CD.bv.length / 2 + BN, a = new Float32Array(tot * 2);
  for (let i = 0; i < BN; i++) {
    const cy = i >= BC, ii = i - BC, dv = cy ? CD.bv : D.bv; if (ii === 0) v = 0; let x = cy ? CD.bx[ii] : D.bx[i], z = cy ? CD.by[ii] : D.by[i], n = cy ? CD.bn[ii] : D.bn[i], x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; BO[i] = o;
    for (let k = 0; k < n; k++) {
      if (k) { x += dv[v++]; z += dv[v++]; }
      const wx = cy ? X0 + x / 10 : WX(x), wz = cy ? Z0 + z / 10 : WZ(z); a[o * 2] = wx; a[o * 2 + 1] = wz; o++;
      x0 = Math.min(x0, wx); x1 = Math.max(x1, wx); z0 = Math.min(z0, wz); z1 = Math.max(z1, wz);
    }
    BB.set([x0, z0, x1, z1], i * 4); bGrid.add(x0 - 3, z0 - 3, x1 + 3, z1 + 3, i);
    const c = ck((x0 + x1) / 2, (z0 + z1) / 2); if (!bChunk.has(c)) bChunk.set(c, []); bChunk.get(c).push(i);
  }
  BO[BN] = o; BV.push(a);
}
const VV = BV[0], BG = i => D.bg[i] * META.hq, bH = i => BG(i) + D.bh[i] / 4;   // building ground level and top, absolute
function inBld(i, x, z) {
  if (x < BB[i * 4] || x > BB[i * 4 + 2] || z < BB[i * 4 + 1] || z > BB[i * 4 + 3]) return false;
  let r = false; for (let a = BO[i], b = BO[i + 1] - 1; a < BO[i + 1]; b = a++) { const az = VV[a * 2 + 1], bz = VV[b * 2 + 1]; if ((az > z) !== (bz > z) && x < (VV[b * 2] - VV[a * 2]) * (z - az) / (bz - az) + VV[a * 2]) r = !r; }
  return r;
}
const HIT = { nx: 0, nz: 0, hit: false };
function pushOut(p, r) {                 // keep a circle {x,y,z} out of every building
  HIT.hit = false; const py = p.y ?? terra(p.x, p.z) + .5;
  for (const i of bGrid.at(p.x, p.z)) {
    if (D.bk[i] === 8 || py > bH(i) || py < BG(i) - 6 || p.x < BB[i * 4] - r || p.x > BB[i * 4 + 2] + r || p.z < BB[i * 4 + 1] - r || p.z > BB[i * 4 + 3] + r) continue;
    const rm = RMI.get(i); if (rm && rm.owns(p)) continue;
    let bd = 1e9, bx = 0, bz = 0, ex = 0, ez = 0;
    for (let a = BO[i], b = BO[i + 1] - 1; a < BO[i + 1]; b = a++) {
      const ax = VV[b * 2], az = VV[b * 2 + 1], dx = VV[a * 2] - ax, dz = VV[a * 2 + 1] - az, l2 = dx * dx + dz * dz || 1e-6, t = clamp(((p.x - ax) * dx + (p.z - az) * dz) / l2, 0, 1), qx = ax + dx * t, qz = az + dz * t, d = hyp(p.x - qx, p.z - qz);
      if (d < bd) { bd = d; bx = qx; bz = qz; ex = dz; ez = -dx; }
    }
    const ins = inBld(i, p.x, p.z);
    if (!ins && bd >= r) continue;
    let nx, nz;
    if (ins || bd < 1e-3) { const l = hyp(ex, ez) || 1; nx = ex / l; nz = ez / l; } else { nx = (p.x - bx) / bd; nz = (p.z - bz) / bd; }
    p.x = bx + nx * r; p.z = bz + nz * r; HIT.hit = true; HIT.nx = nx; HIT.nz = nz;
  }
  for (const rm of ROOMS) if (rm.owns(p)) rm.push(p, r);
  return HIT.hit;
}
function rayBld(ax, ay, az, bx, by, bz, hill = true) {  // first building hit, as a 0..1 fraction (1 = clear)
  const L = hyp(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 16)); let best = 1; const seen = new Set();
  for (let s = 0; s <= n; s++) {
    const t = s / n; if (t > best + 1 / n) break;
    for (const i of bGrid.at(lerp(ax, bx, t), lerp(az, bz, t))) {
      if (seen.has(i) || D.bk[i] === 8) continue; seen.add(i); const rm = RMI.get(i); if (rm) { best = rm.ray(ax, ay, az, bx, by, bz, best); continue; }
      const h = bH(i); if (Math.min(ay, by) > h) continue;
      for (let a = BO[i], b = BO[i + 1] - 1; a < BO[i + 1]; b = a++) {
        const cx = VV[b * 2], cz = VV[b * 2 + 1], ex = VV[a * 2] - cx, ez = VV[a * 2 + 1] - cz, rx = bx - ax, rz = bz - az, den = rx * ez - rz * ex; if (Math.abs(den) < 1e-9) continue;
        const u = ((cx - ax) * ez - (cz - az) * ex) / den, w = ((cx - ax) * rz - (cz - az) * rx) / den;
        if (u > 0 && u < best && w >= 0 && w <= 1 && lerp(ay, by, u) < h) best = u;
      }
    }
  }
  if (hill) { const m = Math.ceil(L / 7); let py = ay - terra(ax, az); for (let s = 1; s <= m; s++) { const t = Math.min(best, s / m), d = lerp(ay, by, t) - terra(lerp(ax, bx, t), lerp(az, bz, t)); if (d < 0 && py > 0) { best = lerp((s - 1) / m, t, py / (py - d)); break; } if (t >= best) break; py = d; } }
  return best;
}

// ---------------------------------------------------------------- polygons: water, parking, parks
const polys = (n, v) => { const r = []; let o = 0; for (const k of n) { const p = new Float32Array(k * 2); for (let i = 0; i < k; i++) { p[i * 2] = WX(v[o++]); p[i * 2 + 1] = WZ(v[o++]); } r.push(p); } return r; };
for (const [n, v] of [['wn', 'wv'], ['pln', 'plv'], ['pkn', 'pkv'], ['grn', 'grv'], ['sn', 'sv'], ['rn', 'rv'], ['rwn', 'rwv']]) { const a = D[n], c = new Uint16Array(a.length + CD[n].length); c.set(a); c.set(CD[n], a.length); D[n] = c; const e = D[v], f = new Int32Array(e.length + CD[v].length); f.set(e); f.set(CD[v], e.length); D[v] = f; }
for (const k of ['ts', 'wt', 'pt', 'mt']) { const e = D[k], f = new Int32Array(e.length + CD[k].length); f.set(e); f.set(CD[k], e.length); D[k] = f; } { const e = D.wl, f = new Int32Array(e.length + CD.wl.length); f.set(e); f.set(CD.wl, e.length); D.wl = f; }
const WATER = polys(D.wn, D.wv), POOLS = polys(D.pln, D.plv), PARK = polys(D.pkn, D.pkv), GREEN = polys(D.grn, D.grv), STREAM = polys(D.sn, D.sv), RAIL = polys(D.rn, D.rv), RUNWAY = polys(D.rwn, D.rwv), CITY = polys(D.cn, D.cv);
function inPoly(p, x, z) { let r = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) if ((p[a + 1] > z) !== (p[b + 1] > z) && x < (p[b] - p[a]) * (z - p[a + 1]) / (p[b + 1] - p[a + 1]) + p[a]) r = !r; return r; }
const pbox = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); } return [a, b, c, d]; };
const wGrid = new Grid(), pkGrid = new Grid();
for (const p of WATER) wGrid.add(...pbox(p), p); for (const p of PARK) pkGrid.add(...pbox(p), p);
WATER.forEach((p, i) => p.lv = D.wl[i] * META.hq);
const waterAt = (x, z) => { for (const p of wGrid.at(x, z)) if (inPoly(p, x, z)) return p.lv; return -9; }, inWater = (x, z) => waterAt(x, z) > terra(x, z);
const inCity = (x, z) => CITY.some(p => inPoly(p, x, z));

