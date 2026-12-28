// the map as data. Terrain, streets, footprints and the questions the game asks of them.
'use strict';
const T3 = THREE, META = WMAP.meta, CH = 400;
const D = {};
for (const k in META.idx) { const [t, o, n] = META.idx[k]; D[k] = new ({ uint8: Uint8Array, uint16: Uint16Array, int16: Int16Array, int8: Int8Array })[t](WMAP.buf, o, n); }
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
  constructor() { this.c = new Array(GW * GH); }
  add(x0, z0, x1, z1, v) {
    const a = clamp((x0 - X0) / GC | 0, 0, GW - 1), b = clamp((x1 - X0) / GC | 0, 0, GW - 1), c = clamp((z0 - Z0) / GC | 0, 0, GH - 1), d = clamp((z1 - Z0) / GC | 0, 0, GH - 1);
    for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) (this.c[i + j * GW] ||= []).push(v);
  }
  at(x, z) { return this.c[cell(x, z)] || EMPTY; }
}
const EMPTY = [];

// ---------------------------------------------------------------- terrain: measured ground heights every 8 m
const TS = META.st, TW = META.gx, TH_ = META.gy, TY = new Float32Array(TW * TH_);
for (let j = 0, i = 0, up = null, row = null; j < TH_; j++) {   // undo the packing: zigzag, then differences along both axes
  row = new Int32Array(TW); for (let x = 0; x < TW; x++, i++) { const z = D.tlo[i] | D.thi[i] << 8, v = z & 1 ? -(z + 1) / 2 : z / 2; row[x] = v + (j && x ? up[x] : 0); }
  TY[j * TW] = (j ? TY[(j - 1) * TW] : META.h00) + row[0]; for (let x = 1; x < TW; x++) TY[j * TW + x] = TY[j * TW + x - 1] + row[x]; up = row;
}
for (let i = 0; i < TY.length; i++) TY[i] *= META.hq;
function terra(x, z) {                   // height of the drawn ground (two triangles per cell)
  const u = clamp((x - X0) / TS, 0, TW - 1.001), v = clamp((z - Z0) / TS, 0, TH_ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * TW + i;
  return a + b < 1 ? TY[k] + (TY[k + 1] - TY[k]) * a + (TY[k + TW] - TY[k]) * b : TY[k + TW + 1] + (TY[k + TW] - TY[k + TW + 1]) * (1 - a) + (TY[k + 1] - TY[k + TW + 1]) * (1 - b);
}

// ---------------------------------------------------------------- roads
const HWID = window.HWID_ = [5.6, 6.4, 6.6, 5.6, 4.4, 3.7, 2.6, 1.8], SPD = [29, 22, 18, 16, 13, 11, 6, 5];
const NN = D.nx.length, NX = new Float32Array(NN), NZ = new Float32Array(NN), NH = new Float32Array(NN), NW = new Float32Array(NN), NJ = new Uint8Array(NN), ADJ = [];
for (let i = 0; i < NN; i++) { NX[i] = WX(D.nx[i]); NZ[i] = WZ(D.ny[i]); NH[i] = D.nh[i] * META.hq; ADJ.push([]); }
// A thin rod laid past measured values: l = gaps between points, v = values, w = how firmly each point holds, b = stiffness at each point (0 at a corner), L = metres over which wobbles are evened out.
function rod(l, v, w, b, L) {
  const n = v.length, A = new Float64Array(n), B = new Float64Array(n), C = new Float64Array(n), r = new Float64Array(n), L4 = L * L * L * L;
  for (let k = 0; k < n; k++) { const m = ((k ? l[k] : 0) + (k < n - 1 ? l[k + 1] : 0)) / 2 * w[k]; A[k] = m; r[k] = m * v[k]; }
  for (let k = 1; k < n - 1; k++) { const p = l[k], q = l[k + 1], s = p + q, f = L4 * b[k] * s / 2, a = 2 / (p * s), c = 2 / (q * s), d = -a - c; A[k - 1] += f * a * a; A[k] += f * d * d; A[k + 1] += f * c * c; B[k - 1] += f * a * d; B[k] += f * d * c; C[k - 1] += f * a * c; }
  for (let k = 0; k < n; k++) { const x = B[k] / A[k], y = C[k] / A[k]; if (k + 1 < n) { A[k + 1] -= x * B[k]; if (k + 2 < n) B[k + 1] -= x * C[k]; r[k + 1] -= x * r[k]; } if (k + 2 < n) { A[k + 2] -= y * C[k]; r[k + 2] -= y * r[k]; } B[k] = x; C[k] = y; }
  for (let k = n - 1; k >= 0; k--) r[k] = r[k] / A[k] - (k + 1 < n ? B[k] * r[k + 1] : 0) - (k + 2 < n ? C[k] * r[k + 2] : 0);
  return r;
}
const DT = (x, z) => x > -330 && x < 800 && z > -1040 && z < 560 && !(x > 420 && z < -420) && !(x < -200 && z < -420);      // downtown: wide sidewalks, old lamp posts
const ON = new Int32Array(D.ea.length * 2).fill(-1), WAYS = [];   // per street end (edge * 2, + 1 for its far end): the end it runs on into; and whole streets as lists of ends to enter by
const EDGES = [], eGrid = new Grid(), rGrid = new Grid();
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
  for (let n = 0; n < NN; n++) {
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
    for (const h of c) { const i = h >> 1, p = raw[i], m = p.length / 2, r = h & 1; for (let k = X.length ? 1 : 0; k < m; k++) { const g = r ? m - 1 - k : k, n = g === 0 ? D.ea[i] : g === m - 1 ? D.eb[i] : -1, x = n < 0 ? p[g * 2] : NX[n], z = n < 0 ? p[g * 2 + 1] : NZ[n]; X.push(x); Z.push(z); nd.push(n); W.push(n >= 0 && fixed[n] ? 1e5 : 1); } }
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
  for (let i = 0; i < D.ea.length; i++) {
    const a = D.ea[i], b = D.eb[i], c = D.ec[i], f = D.ef[i], p = curve(i), n = p.length / 2 - 2;
    const cum = new Float32Array(n + 2);
    for (let k = 1; k < n + 2; k++) cum[k] = cum[k - 1] + hyp(p[k * 2] - p[k * 2 - 2], p[k * 2 + 1] - p[k * 2 - 1]);
    const e = { i, a, b, c, ow: f & 1, link: f >> 1 & 1, br: f >> 2 & 1, urb: f >> 3 & 1, under: f >> 4 & 1, name: META.names[D.en[i]], p, cum, len: cum[n + 1] || .01, w: f & 2 ? 3.4 : HWID[c], five: 0, up: !!(f >> 2 & 1) };
    {                                      // measured by the state: width kerb to kerb, lanes, and which sides have a sidewalk
      const W = D.ew[i] / 10, L = e.lanes = D.el[i] || (e.link || e.ow && c > 2 ? 1 : c <= 2 && !e.ow ? 4 : 2); if (W > 1.5 && c < 6) e.w = clamp(W, e.ow || e.link ? 2.6 : 2.9, 15); if (c < 6) e.w = clamp(e.w, L * (e.ow ? 1.55 : 1.45), e.ow ? L * 2.9 + 2.2 : L > 2 ? L * 2.3 : 6.8); e.w = Math.round(e.w * 10) / 10;
      e.ty = c >= 6 ? 0 : e.ow || e.link ? (L > 1 && e.w > 4 ? 10 + Math.min(5, L) : c >= 4 && e.ow ? 0 : 5) : L >= 5 && e.w > 7.4 ? 4 : L >= 4 && e.w > 5.4 ? 2 : L === 3 && e.w > 5 ? 7 : c <= 4 ? 1 : 0; e.five = e.ty === 4 ? 5 : e.ty === 7 ? 3 : 0; e.two = !e.ow && !e.link && L < 3;
      const s = c > 1 && c < 6 && !e.link && !e.up && !e.under ? D.es[i] : 0, dt = c <= 5 && !e.link && DT((p[0] + p[p.length - 2]) / 2, (p[1] + p[p.length - 1]) / 2); e.sl = dt && c > 1 ? 3.4 : s & 1 ? 1.75 : 0; e.sr = dt && c > 1 ? 3.4 : s & 2 ? 1.75 : 0; e.sw = Math.max(e.sl, e.sr); e.dt = dt; }
    EDGES.push(e); ADJ[a].push(e); if (b !== a) ADJ[b].push(e);
    for (let k = 0; k < n + 1; k++) {
      const m = e.w + 1, ax = p[k * 2], az = p[k * 2 + 1], bx = p[k * 2 + 2], bz = p[k * 2 + 3], v = [e, k];
      eGrid.add(Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m, v);
      if (e.up) rGrid.add(Math.min(ax, bx) - m, Math.min(az, bz) - m, Math.max(ax, bx) + m, Math.max(az, bz) + m, v);
    }
  }
  for (let i = 0; i < NN; i++) {
    let k = 0, w = 0; for (const e of ADJ[i]) { if (e.c <= 5) k++; w = Math.max(w, e.w); }
    NW[i] = w; NJ[i] = k >= 3 ? 1 : 0;
  }
}
// Road beds: the laser scan is bumpy at 8 m steps, so the ground under a street and its verge follows an evened-out line along the street, level from side to side, and fades back into the scan.
{
  const t0 = performance.now(), HW = new Float32Array(TW * TH_), SW = new Float32Array(TW * TH_), FW = new Uint8Array(TW * TH_), L = [], out = () => true;
  const ok = e => !e.up && !e.under && e.c <= 6, ST = 5, q = {}, nh = new Float32Array(NN), nw = new Float32Array(NN), PR = new Map(), FULL = 6.5, FADE = 15;
  for (const e of EDGES) { if (!ok(e)) continue; const n = Math.max(2, Math.ceil(e.len / ST)), h = new Float32Array(n + 1); for (let k = 0; k <= n; k++) { edgeAt(e, e.len * k / n, 0, q, 1); h[k] = terra(q.x, q.z); } PR.set(e, h);
  }
  // Whole streets at once, so the slope runs on through junctions. Bigger streets first; the others meet them at the height they set.
  for (let i = 0; i < NN; i++) if (ADJ[i].some(e => e.up)) { nh[i] = terra(NX[i], NZ[i]); nw[i] = 1; }
  for (const c of WAYS) { for (let i = 0; i < c.length;) {
    if (!PR.has(EDGES[c[i] >> 1])) { i++; continue; } let j = i; const v = [], l = [0], w = [], nd = [];
    for (; j < c.length && PR.has(EDGES[c[j] >> 1]); j++) { const e = EDGES[c[j] >> 1], h = PR.get(e), n = h.length - 1, r = c[j] & 1; for (let k = v.length ? 1 : 0; k <= n; k++) { const N = k === 0 ? (r ? e.b : e.a) : k === n ? (r ? e.a : e.b) : -1, f = N >= 0 && nw[N]; v.push(f ? nh[N] : h[r ? n - k : k]); w.push(f ? 1e5 : 1); nd.push(N); if (v.length > 1) l.push(Math.max(.5, e.len / n)); } }
    const st = v.map(() => 1), LL = c.rank <= 4 ? 26 : 16; let y = rod(l, v, w, st, LL), o = 0; for (let t = 0, dip = 1; t < 3 && dip; t++) { dip = 0; for (let k = 0; k < v.length; k++) if (w[k] < 9 && y[k] - v[k] > 1) { w[k] *= .2; dip = 1; } if (dip) y = rod(l, v, w, st, LL); }   // a sudden dip is a creek under a culvert the map leaves out: the road goes across
    nd.forEach((N, k) => { if (N >= 0 && !nw[N]) { nh[N] = y[k]; nw[N] = 1; } });
    for (; i < j; i++) { const h = PR.get(EDGES[c[i] >> 1]), n = h.length - 1; for (let k = 0; k <= n; k++) h[c[i] & 1 ? n - k : k] = y[o + k]; o += n; }
  } }
  for (const [e, h] of PR) { const p = e.p, n = h.length - 1, m = e.w + FADE, big_ = [90, 90, 60, 40, 25, 4, 1][e.c] * (e.link ? .2 : 1), near = e.c <= 4 ? 7 : 0; for (let k = 0; k < p.length - 2; k += 2) {   // big_: where streets overlap, the bigger one keeps its line; v: a piece counts for little past its own ends, or a slope turns into steps
    const ax = p[k], az = p[k + 1], dx = p[k + 2] - ax, dz = p[k + 3] - az, l2 = dx * dx + dz * dz || 1e-6, c0 = e.cum[k / 2], l = Math.sqrt(l2), j0 = Math.max(0, Math.ceil((Math.min(az, az + dz) - m - Z0) / TS)), j1 = Math.min(TH_ - 1, (Math.max(az, az + dz) + m - Z0) / TS), i0 = Math.max(0, Math.ceil((Math.min(ax, ax + dx) - m - X0) / TS)), i1 = Math.min(TW - 1, (Math.max(ax, ax + dx) + m - X0) / TS);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = X0 + i * TS - ax, z = Z0 + j * TS - az, t0 = (x * dx + z * dz) / l2, t = t0 < 0 ? 0 : t0 > 1 ? 1 : t0, ex = x - dx * t, ez = z - dz * t, d = Math.sqrt(ex * ex + ez * ez) - e.w; if (d > FADE) continue; const o = j * TW + i, f = clamp((FADE - d) / (FADE - FULL), 0, 1), r = Math.max(0, d - near) + 1, v = t0 < 0 ? -t0 * l : t0 > 1 ? (t0 - 1) * l : 0, w = big_ / (r * r * r * (1 + v * v) * (1 + v * v)), u = (c0 + l * t) / e.len * n, k0 = Math.min(n - 1, u | 0); if (!SW[o]) L.push(o); SW[o] += w; HW[o] += w * (h[k0] + (h[k0 + 1] - h[k0]) * (u - k0)); const F = f * f * (3 - 2 * f) * 250; if (F > FW[o]) FW[o] = F; } } }
  for (const e of EDGES) if (e.up) for (const n of [e.a, e.b]) { const i = Math.round((NX[n] - X0) / TS), j = Math.round((NZ[n] - Z0) / TS); for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const o = (j + b) * TW + i + a; if (o >= 0 && o < FW.length) FW[o] *= clamp((Math.max(Math.abs(a), Math.abs(b)) - 1) / 3, 0, 1); } }
  let big = 0; for (const o of L) { const v = HW[o] / SW[o] - TY[o]; if (!out(X0 + o % TW * TS, Z0 + (o / TW | 0) * TS)) continue; if (Math.abs(v) > 1.5) big++; TY[o] += clamp(v, -7, 7) * FW[o] / 250; }
  window.__bed = [L.length, big, performance.now() - t0 | 0];
}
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
      for (const [e, k] of eGrid.c[i + j * GW] || EMPTY) if (e.c <= maxC && (!ok || ok(e))) { const q = segProj(e, k, x, z); if (!best || q.d < best.d) best = q; }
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
const BN = D.bx.length, BO = new Uint32Array(BN + 1), BV = [], BB = new Float32Array(BN * 4), bGrid = new Grid();
const KIND = { house: 0, shed: 1, shop: 2, bigbox: 3, metal: 4, church: 5, office: 6, school: 7, canopy: 8, apart: 10 };
const bChunk = new Map(), CKW = Math.ceil(META.w / CH), ck = (x, z) => ((x - X0) / CH | 0) + ((z - Z0) / CH | 0) * 100;
{
  let v = 0, o = 0; const tot = D.bv.length / 2 + BN, a = new Float32Array(tot * 2);
  for (let i = 0; i < BN; i++) {
    let x = D.bx[i], z = D.by[i], n = D.bn[i], x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; BO[i] = o;
    for (let k = 0; k < n; k++) {
      if (k) { x += D.bv[v++]; z += D.bv[v++]; }
      const wx = WX(x), wz = WZ(z); a[o * 2] = wx; a[o * 2 + 1] = wz; o++;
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
const WATER = polys(D.wn, D.wv), POOLS = polys(D.pln, D.plv), PARK = polys(D.pkn, D.pkv), GREEN = polys(D.grn, D.grv), STREAM = polys(D.sn, D.sv), RAIL = polys(D.rn, D.rv), RUNWAY = polys(D.rwn, D.rwv), CITY = polys(D.cn, D.cv);
function inPoly(p, x, z) { let r = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) if ((p[a + 1] > z) !== (p[b + 1] > z) && x < (p[b] - p[a]) * (z - p[a + 1]) / (p[b + 1] - p[a + 1]) + p[a]) r = !r; return r; }
const pbox = p => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.length; i += 2) { a = Math.min(a, p[i]); c = Math.max(c, p[i]); b = Math.min(b, p[i + 1]); d = Math.max(d, p[i + 1]); } return [a, b, c, d]; };
const wGrid = new Grid(), pkGrid = new Grid();
for (const p of WATER) wGrid.add(...pbox(p), p); for (const p of PARK) pkGrid.add(...pbox(p), p);
WATER.forEach((p, i) => p.lv = D.wl[i] * META.hq);
const waterAt = (x, z) => { for (const p of wGrid.at(x, z)) if (inPoly(p, x, z)) return p.lv; return -9; }, inWater = (x, z) => waterAt(x, z) > terra(x, z);
const inCity = (x, z) => CITY.some(p => inPoly(p, x, z));

