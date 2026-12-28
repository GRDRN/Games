// What Worcester homes look like. The state records say which style each house is; colours and fronts are typical for that style, not a record of the real house.
'use strict';
// style | wall | wall colour | trim | shutters | door | layout | porch     (letters explained in homes.js)
window.WHOUSES = `
col|s|e9e8e2|f4f3ee|24282c|7a2420|w w d w w/w w w w w|s
col|s|d9d3bf|f2efe4|2b3a30|2b3a30|w w d w w/w w w w w|g
col|s|8fa0ac|f1f1ec|2a2d33|f1f1ec|w w d w w/w w w w w|g
col|s|b9bfc0|f3f3ee|3a2126|3a2126|W d W/w w w|s
col|s|c9b98f|f1ecdc|2f3a2f|5a2420|W d W/w w w|-
col|s|6f7d78|efeee6|-|a8392c|T d w/w w w|r 45 100 w
cape|s|eceae3|f5f4ef|2a3138|8a2a24|w w d w w|-
cape|s|b7c0c4|f2f2ee|-|2f4456|W d W|-
cape|s|d8cfa9|f3efe0|2f4030|2f4030|w w d w w|s
cape|s|8a6f58|eee8da|-|e8e2d2|W d W|g
cape|s|a9b59f|f1f0e6|3a2a26|3a2a26|w w d w w|-
ranch|s|dcd8cc|f2f0e8|2c3036|7a2a22|T w d W w|r 40 75 v
ranch|b|9a5a46|efe9da|e8e4d8|f0ece0|w T d w W|s
ranch|s|a8a596|efece0|-|3d4a40|W d T w|-
ranch|s|c6b48e|f0eada|5a3326|5a3326|P d w w|r 30 70 w
bung|s|a99c7e|efe9d6|-|5a3a28|W d W|r 0 100 b
bung|s|6d7f6c|ece8d8|-|7a3524|W d w|r 0 100 b
bung|s|d9d6cd|f2f1ea|-|38424a|w d W|r 0 100 w
bung|k|a29a8c|e9e4d6|-|4a3a2e|W d W|r 0 100 p
old|s|e5e1d3|f3f1e8|-|6a2a24|W d/w w|r 0 100 w
old|s|c7bfa2|efeada|-|3a4a3e|T d/w W|r 0 100 n
old|s|9fb0b5|f0f1ec|-|2c3c48|d W/w w|r 0 100 w
old|s|b58f6c|efe6d2|-|4a2a20|W d/W w|r 40 100 n
old|s|d6d9d6|f2f2ee|-|8c9094|W d w/w w w|r 0 100 v
old|s|8c8f86|ecebe2|-|b9b8ae|w d W/w w w|r 0 100 w
old|s|dcc98f|f2ecd6|-|5a4432|T d/w w|r 0 100 w
vic|s|7f8f78|ece4c8|-|7c2c22|T d W/W w W|r 30 100 n
vic|s|a65f4c|ecdcc0|-|3a2a24|W d T/w w W|r 0 100 n
vic|s|c9b27c|f0e8d0|-|4d2f28|T d w/W w w|r 0 100 n
vic|s|8898a8|eeeade|-|5c2430|w d T/w w W|r 0 70 n
split|s|d2ccba|efece2|-|6a3a2a|W d T/_ _ W|s
split|b|8f5748|eae2d2|-|e8e0d0|W d T/w w W|-
raised|s|d5d9d6|f1f2ee|34404a|8a3228|W d W/W w W|-
raised|s|bfae8a|efe8d6|5a3326|efe8d6|W d W/T w W|-
raised|s|7d8d99|eef0ee|-|e9ecea|T d w/T w W|-
tud|t|d8cfb8|4a3428|-|4a2f22|W d T/w w W|a
tud|b|8c5240|4a3428|-|3a2a22|W d W/w w w|a
town|b|96604c|ece6d8|2a2d33|2a3a4a|W d/w w|s
town|s|bdb8a8|f0eee6|-|8a3a2e|d W/w w|s
dup|s|d9d4c4|f1efe6|3a4a40|7a3326|W d d W/w w w w|-
dup|s|a8b4b2|f0f1ec|-|e9e9e2|W d d W/w w w w|r 25 75 w
mod|s|6b6156|3a3632|-|b0532c|P T d/W W w|-`;
const HSTY = { 1: 'ranch', 2: 'col', 3: 'cape', 4: 'old', 5: 'bung', 6: 'raised', 7: 'old', 8: 'old', 9: 'dup', 10: 'split', 11: 'tud', 12: 'town', 13: 'old', 14: 'mod', 15: 'vic', 16: 'ranch', 18: 'vic' };
// Vinyl and clapboard as it is sold and seen here: mostly pale, now and then a strong old colour
const VINYL = 'eceae2 e6e2d2 ded7bf d8d9d4 cfc7ac c2c8c8 b8c2c6 aab4b0 c9ba94 a5ac98 dcc88e e3dfd4 9fadb8 bfae90 8d989c 76858e 7b4a3c a3563f 5f6b5e b59a78 e8e4da d2d6d2 e0dccd 8f8672 6c7f93 c98f6a'.split(' ');
const isHome = (i, area) => { const s = D.hs[i], k = D.bk[i]; if (k > 1 && k !== 10) return false; if (LK.m[i] === 3 && (s === 13 || s === 18) && D.bh[i] / 4 > 7) return false; if (s >= 1 && s <= 16) return s !== 13 || area < 420; if (s === 18) return area < 420; return !s && (k === 0 || k === 1); };
function wHomeSpec(i, L) {
  const R = seeded(i * 5147 + 91), s = HSTY[D.hs[i]] || (D.yb[i] && D.yb[i] < 112 ? 'old' : 'ranch'), T = HTPL.filter(h => h.g === s), S = T.length ? T : HTPL; let lay = S[0], b = 1e9; for (const h of S) { let n = 0; for (const q of h.lay[0]) n += HCELL[q[0]][0]; const v = Math.abs(L / n - 2.6) + R() * .9; if (v < b) { b = v; lay = h; } }
  const col = S[R() * S.length | 0], vin = col.m === 's' && R() < .72, w = vin ? VINYL[Math.min(VINYL.length - 1, Math.pow(R(), 1.25) * VINYL.length | 0)] : col.w; return LK.home(i, L, { m: col.m, w, t: vin ? (R() < .85 ? 'f1f0ea' : 'd9d2c0') : col.t, x: s === 'old' || s === 'vic' || s === 'bung' ? '' : R() < .6 ? pick2(R, ['24282c', '2b3a30', '5a2028', '2f4258', col.x || '24282c']) : '', d: vin ? pick2(R, ['7a2420', '2b3a30', 'e9e8e0', '2c3c50', '4a3226', 'e9e8e0']) : col.d, lay: lay.lay, po: lay.po.slice() }, s);
}
// ---------------------------------------------------------------- three-deckers: three flats, three porches
const DECKN = (i, H) => { const s = D.hs[i]; return s === 7 ? 3 : (s === 8 || s === 9) && H > 5.4 ? 2 : (s === 13 || s === 4 || s === 18) && H > 8.2 ? 3 : 0; };
function deckPlan(i, H) {
  let n = DECKN(i, H); if (!n) return null; if (LK.f[i] && (LK.f[i] & 128 || seeded(i * 77 + 3)() < (LK.f[i] & 32 ? .4 : .75))) return null;      // most have a small front stoop and keep their stacked porches at the back
  n = LK.s[i] > 5 && H / (LK.s[i] >> 1) > 2.4 ? Math.min(4, LK.s[i] >> 1) : clamp(Math.round(H / 3), 2, n === 2 ? 2 : 4); const N = BO[i + 1] - BO[i], pool = []; { const f = frontOf(i); pool.push(f); }
  for (const k of pool) { const m = wallMid(i, k); if (m.l < 5.2 || m.l > 24) continue; const R = seeded(i * 331 + 5), tx = m.nz, tz = -m.nx, nb = [(k + 1) % N, (k + N - 1) % N].map((q, s) => { const w = wallMid(i, q); return (w.nx * tx + w.nz * tz) * (s ? 1 : -1) > .8 && w.l > 3.2 ? q : -1; });
    const inn = x => inBld(i, m.x1 + tx * x - m.nx * 2.9, m.z1 + tz * x - m.nz * 2.9), full = m.l < 7.2 && R() < .75 || R() < .3; let a = 0, b = m.l, sides = [nb[0] >= 0, nb[1] >= 0]; const w = m.l > 13 ? 4.4 : m.l * (.44 + R() * .1);
    if (!(full && sides[0] && sides[1])) { let s = R() < .5 ? 0 : 1; if (nb[s] < 0) s = 1 - s; if (nb[s] < 0) { sides = [false, false]; a = m.l * .5 - w / 2; b = a + w; } else { sides = [s === 0, s === 1]; if (s) a = m.l - w; else b = w; } }
    const d = inn((a + b) / 2) && inn(a + .6) && inn(b - .6) ? 2 : 0, cut = new Map(); if (d) { if (sides[0]) cut.set(nb[0], [d, 0]); if (sides[1]) cut.set(nb[1], [0, d]); } const h = wHomeSpec(i, m.l); if (h.m === 't') h.m = 's'; h.x = ''; const dw = R() < .5 ? a + (b - a) * .26 : a + (b - a) * .74; if (!d) sides = [false, false];
    const c = { a: dw - .5, b: dw + .5, k: 'd' }, W = { m, k, rec: [[a, b, d || .01, 'v', sides[0], sides[1]]], lo: [c], up: [] }; return { deck: { n, a, b, d, sides, dw, bay: R() < .8, old: R() < .55, rail: R() < .7 && (LK.f[i] & 6) !== 4, flat: D.bt[i] !== 1 && !PR2(i) }, h, walls: new Map([[k, W]]), cut, door: [m.x1 + tx * dw, m.z1 + tz * dw, c, W], car: null, two: false, n: 1, H }; }
  return null;
}
function deckFront(G, SG, i, ref, y0, H, rc, P) {
  const { n, a, b, d, sides, dw, bay, old, rail, flat } = P.deck, h = P.h, W = [...P.walls.values()][0], m = W.m, L = m.l, F = new Front(G, SG, m.x1, m.z1, m.nz, -m.nx, ref), c = fcol('sidep', h.w), tc = fcol('trim', h.t), bot = y0 - ref, fh = H / n, T = flat ? H + (Math.abs(ringArea(VV.subarray(BO[i] * 2, BO[i + 1] * 2))) > 90 ? .7 : .3) : H, u = { w: 1, m: h.m === 'b' ? 'br' : 'sd', c: h.w, t: h.t, gab: 1, par: 0 }, U = [[0, 0], [1, 0], [1, 1], [0, 1]], sk = WUV.sidep, dk = fcol('trim', old ? '8a8578' : 'a9a498');
  const win = (s0, w, x, ww, f, g) => `w ${hq((x - ww / 2 - s0) / w * 100)} ${hq((x + ww / 2 - s0) / w * 100)} ${hq((f * fh + .78) / T * 100)} ${hq((f * fh + Math.min(2.34, fh - .3)) / T * 100)} g${g || '1x2'} i=${h.t} h=${h.t} f=${h.t};`;
  // the plain wall beside the porches, with its bay
  for (const [x0, x1] of [[0, a], [b, L]]) { const w = x1 - x0; if (w < .1) continue; let o = ''; const mid = (x0 + x1) / 2, big = bay && w > 3.4; for (let f = 0; f < n; f++) if (!big) { if (w > 3.2) o += win(x0, w, x0 + w * .3, .95, f) + win(x0, w, x0 + w * .7, .95, f); else if (w > 1.5) o += win(x0, w, mid, .95, f); } if (big && w > 6.4) for (let f = 0; f < n; f++) o += win(x0, w, x0 + .95, .9, f) + win(x0, w, x1 - .95, .9, f);
    realFront(F, x0, w, { ...u, o }, T, .05, bot); if (d) for (const [e, s] of [[x0, -1], [x1, 1]]) if (e > .1 && e < L - .1) G.sidep.face([F.P(e, bot, -d), F.P(e, bot, .05), F.P(e, T, .05), F.P(e, T, -d)], [[0, bot * sk[1]], [d * sk[0], bot * sk[1]], [d * sk[0], T * sk[1]], [0, T * sk[1]]], c, F.tx * s, 0, F.tz * s);
    if (big) { const bw = Math.min(3, w - .8), dp = .8, fw = bw - dp * 1.5, lo = .55, hi = flat ? H - .1 : H - .25, q = Math.SQRT1_2; let of = ''; const Tb = hi; const wn = (w2, x, ww, f) => `w ${hq((x - ww / 2) / w2 * 100)} ${hq((x + ww / 2) / w2 * 100)} ${hq((f * fh + .78) / Tb * 100)} ${hq((f * fh + Math.min(2.34, fh - .3)) / Tb * 100)} g1x2 i=${h.t} h=${h.t} f=${h.t};`; let os = ''; const sl = hyp(dp, dp * .75); for (let f = 0; f < n; f++) { of += fw > 1.9 ? wn(fw, fw * .28, .72, f) + wn(fw, fw * .72, .72, f) : wn(fw, fw / 2, Math.min(1.05, fw - .3), f); os += wn(sl, sl / 2, .62, f); }
      const l0 = mid - bw / 2, l1 = mid - fw / 2, r1 = mid + fw / 2, r0 = mid + bw / 2, sub = (s0, o0, s1, o1) => { const p = F.P(s0, 0, o0), r = F.P(s1, 0, o1), l = hyp(r[0] - p[0], r[2] - p[2]); return [new Front(G, SG, p[0], p[2], (r[0] - p[0]) / l, (r[2] - p[2]) / l, ref), l]; }; const ub = { ...u }; let [f0, w0] = sub(l0, .05, l1, dp), [f1, w1] = sub(l1, dp, r1, dp), [f2, w2] = sub(r1, dp, r0, .05); realFront(f0, 0, w0, { ...ub, o: os }, Tb, 0, lo); realFront(f1, 0, w1, { ...ub, o: of }, Tb, 0, lo); realFront(f2, 0, w2, { ...ub, o: os }, Tb, 0, lo);
      const cap = (y, k, dn, col) => G.trim.face([F.P(l0 - k, y, 0), F.P(l1 - k * .6, y, dp + k), F.P(r1 + k * .6, y, dp + k), F.P(r0 + k, y, 0)], U, col, 0, dn ? -1 : 1, 0); cap(lo, 0, 1, tc); cap(hi + .16, .14, 0, tc); cap(hi, .14, 1, tc); for (const [ff, ww] of [[f0, w0], [f1, w1], [f2, w2]]) { ff.b('trim', -.02, ww + .02, hi - .02, hi + .16, 0, .14, tc); ff.b('trim', 0, ww, lo - .02, lo + .16, 0, .05, tc); for (let f = 1; f < n; f++) ff.b('trim', 0, ww, f * fh - .06, f * fh + .06, 0, .035, tc); for (const e of [0, ww - .07]) ff.b('trim', e, e + .07, lo, hi, 0, .03, tc); } } }
  // back wall of the porches: a door and a window on every floor
  { const w = b - a; let o = ''; const wx = dw < (a + b) / 2 ? b - w * .27 : a + w * .27; for (let f = 0; f < n; f++) { const y0_ = f ? hq((f * fh + .05) / T * 100) : '0', col = f ? 'e6e4dc' : h.d; o += `d ${hq((dw - .46 - a) / w * 100)} ${hq((dw + .46 - a) / w * 100)} ${y0_} ${hq((f * fh + 2.12) / T * 100)} hf c=${col} f=${h.t} h=${h.t};`; o += win(a, w, wx, Math.min(1.05, w * .3), f); } realFront(F, a, w, { ...u, o }, T, d ? -d : .05, bot); }
  const o1 = d ? .1 : 1.75, o0 = d ? -d : .05, np = Math.max(1, Math.round((b - a) / 2.6)), xs = []; for (let k = 0; k <= np; k++) xs.push(lerp(a + .1, b - .1, k / np)); const sw = old ? .085 : .075;
  for (let f = 0; f <= n; f++) { const y = f * fh, top = f === n; if (top && !d && !flat) continue; const yy = top ? H : y;
    if (f) { F.b('trim', a, b, yy - .3, yy + (top ? .02 : .03), o1 - .13, o1, tc, 1); G.trim.face([F.P(a, yy - .16, o0), F.P(b, yy - .16, o0), F.P(b, yy - .16, o1), F.P(a, yy - .16, o1)], U, tc.map(v => v * .72), 0, -1, 0); if (!d) for (const e of [a, b - .12]) F.b('trim', e, e + .12, yy - .3, yy + .03, o0, o1, tc, 1); if (top && !d) G.flat.face([F.P(a - .1, yy + .03, o0), F.P(b + .1, yy + .03, o0), F.P(b + .1, yy + .03, o1 + .1), F.P(a - .1, yy + .03, o1 + .1)], U, rc, 0, 1, 0); }
    if (top) break; if (f) G.trim.face([F.P(a, y + .03, o0), F.P(b, y + .03, o0), F.P(b, y + .03, o1), F.P(a, y + .03, o1)], U, dk, 0, 1, 0); else { F.b('trim', a, b, -.16, .04, o0, o1 + .04, dk); F.b('brickp', a + .1, b - .1, bot, -.16, o0, o1 - .1, fcol('brickp', '7d4b3e')); }
    for (const x of xs) { F.b('trim', x - sw, x + sw, y + .03, y + fh - .28, o1 - .05 - sw * 2, o1 - .05, tc, 1); if (old) { F.b('trim', x - sw - .05, x + sw + .05, y + fh - .44, y + fh - .3, o1 - .1 - sw * 2, o1, tc, 1); } }
    const R = (x0, x1) => { F.b('trim', x0, x1, y + .92, y + .99, o1 - .16, o1 - .06, tc, 1); F.b('trim', x0, x1, y + .12, y + .17, o1 - .14, o1 - .08, tc, 1); const st = LITE ? .3 : .15; if (rail) for (let x = x0 + st / 2; x < x1; x += st) F.fine('q', 'trim', x - .02, x + .02, y + .15, y + .93, o1 - .11, tc); else { F.b('sidep', x0, x1, y + .04, y + .92, o1 - .13, o1 - .09, c, 1); } };
    for (let k = 0; k + 1 < xs.length; k++) if (f || !(dw > xs[k] && dw < xs[k + 1])) R(xs[k], xs[k + 1]); else { const g = .62; if (dw - g - xs[k] > .35) { R(xs[k], dw - g); F.b('trim', dw - g - .05, dw - g + .05, .04, 1.05, o1 - .16, o1 - .06, tc, 1); } if (xs[k + 1] - dw - g > .35) { R(dw + g, xs[k + 1]); F.b('trim', dw + g - .05, dw + g + .05, .04, 1.05, o1 - .16, o1 - .06, tc, 1); } }
    for (const [e, s] of [[a + .1, 0], [b - .1, 1]]) if (d ? sides[s] : true) { const z0 = o0 + .02, z1 = o1 - .1, bx = (p, q, y1, y2, z2, z3) => F.b('trim', p, q, y1, y2, z2, z3, tc, 1); bx(e - .05, e + .05, y + .92, y + .99, z0, z1); bx(e - .03, e + .03, y + .12, y + .17, z0, z1); if (!rail) F.b('sidep', e - .02, e + .02, y + .04, y + .92, z0, z1, c, 1); else for (let z = z0 + .1; z < z1; z += LITE ? .32 : .16) { const p = [F.P(e, y + .15, z - .02), F.P(e, y + .15, z + .02), F.P(e, y + .93, z + .02), F.P(e, y + .93, z - .02)]; (G.fine || G).trim.face(p, U, tc, F.tx * (s ? 1 : -1), 0, F.tz * (s ? 1 : -1)); } if (d) F.b('trim', e - .06, e + .06, y + fh - .3, y + fh, z0, z1, tc, 1); } }
  // floor bands and the wide cornice of the flat-roofed ones
  for (let f = 1; f < n; f++) for (const [x0, x1] of [[0, a], [b, L]]) if (x1 - x0 > .4) F.b('trim', x0, x1, f * fh - .07, f * fh + .07, .05, .085, tc); for (const e of [0, L - .14]) if (!d || (e ? b < L - .2 : a > .2)) F.b('trim', e, e + .14, bot + .6, H, .05, .085, tc);
  if (flat) { F.b('trim', -.12, L + .12, H + .02, T + .1, -.3, .42, tc, 1); F.b('trim', -.04, L + .04, H - .34, H + .02, 0, .14, tc); if (old) for (let x = .2; x < L; x += .62) F.b('trim', x, x + .13, H - .22, H + .02, .14, .36, tc); } else F.b('trim', 0, L, H - .24, H - .02, .05, .1, tc);
  // steps down from the first porch
  const gx = terra(...(p => [p[0], p[2]])(F.P(dw, 0, o1 + 1.4))) - ref, ns = clamp(Math.ceil((.02 - gx) / .18), 1, 14); for (let k = 0; k < ns; k++) { const y = .04 - (k + 1) * .18; F.b(old ? 'trim' : 'conc', dw - .66, dw + .66, Math.min(y, gx) - .25, y, o1 + k * .27, o1 + (k + 1) * .27 + .02, old ? dk : fcol('conc', '9d978c')); }
  if (ns > 2) for (const s of [-1, 1]) { const A = F.P(dw + s * .7, .95, o1), B = F.P(dw + s * .7, .95 - ns * .18, o1 + ns * .27), up = .06, sd = [F.tx * s, 0, F.tz * s]; G.trim.face([A, B, [B[0], B[1] + up, B[2]], [A[0], A[1] + up, A[2]]], U, tc, ...sd); G.trim.face([A, B, [B[0], B[1] + up, B[2]], [A[0], A[1] + up, A[2]]], U, tc, -sd[0], 0, -sd[2]); F.b('trim', dw + s * .7 - .04, dw + s * .7 + .04, gx - .1, .98 - ns * .18, o1 + ns * .27 - .08, o1 + ns * .27, tc, 1); }
}
// ---------------------------------------------------------------- which buildings get shop fronts even outside downtown
const WNOFRONT = new Set(), SHOPT = new Set([17, 30, 38, 41, 46]);
const shopRow = (i, x, z) => { if (WMN.has(i)) return true; if (LK.m[i] === 6 || (window.WSTYLE[i] || '')[0] === 'glass') return false; if (D.bt[i] !== 2 && !(D.hs[i] === 17)) return false; const a = (BB[i * 4 + 2] - BB[i * 4]) * (BB[i * 4 + 3] - BB[i * 4 + 1]), h = D.pph[PO[i] * 2 + 1] / 5; if (a > 4200 || h > 26 || D.bk[i] === 8 || D.bk[i] === 5) return false; if (DT(x, z)) return D.bk[i] === 2 || D.bk[i] === 3 || D.bk[i] === 6 || D.bk[i] === 10 && a > 260 && D.yb[i] < 120; return (SHOPT.has(D.hs[i]) || D.bs[i]) && (D.bk[i] === 2 || D.bk[i] === 3) && a < 1300; };

// ---------------------------------------------------------------- pitched roofs the scan smoothed into flat steps: the shape on record, over the largest rectangle of the outline
const PR2C = new Map(), PR2 = i => {
  let q = PR2C.get(i); if (q !== undefined) return q; q = null;
  if (D.bt[i] === 2 && LK.r[i] && !(LK.f[i] & 128) && !STYLE[i] && !CUSTOM[i] && isHome(i, 200)) { const S = navePlan(ringOf(i)); if (S && S.area > 34) { const R = S.R, W = hyp(R[2][0] - R[1][0], R[2][1] - R[1][1]), h0 = D.pph[PO[i] * 2 + 1] / 5; let hi = h0; for (let p = PO[i] + 1; p < PO[i + 1]; p++) hi = Math.max(hi, D.pph[p * 2 + 1] / 5); const step = hi - h0 > 1.2, rise = step ? clamp(hi - h0 + .5, W * .26, W * .5) : W * .32; q = { R, W, rise, k: LK.r[i], e: step ? Math.max(h0, hi + .5 - rise) : Math.max(2.5, h0 - rise * .5) }; } }
  PR2C.set(i, q); return q;
};
function pitchRoof(G, i, wm, wc, rc, ref) {
  const q = PR2(i), R = q.R, W = q.W, L = hyp(R[1][0] - R[0][0], R[1][1] - R[0][1]), ux = (R[1][0] - R[0][0]) / L, uz = (R[1][1] - R[0][1]) / L, vx = (R[2][0] - R[1][0]) / W, vz = (R[2][1] - R[1][1]) / W, cx = (R[0][0] + R[2][0]) / 2, cz = (R[0][1] + R[2][1]) / 2, e = ref + q.e, o = .42, h = q.rise, pt = (a, b, y) => [cx + ux * a + vx * b, y, cz + uz * a + vz * b], l = L / 2, w = W / 2, t = [.78, .76, .72], U = [[0, 0], [1, 0], [1, 1], [0, 1]];
  // the slope from the eave to the ridge: [distance from the middle, height]
  const pr = q.k === 3 ? [[w + o, -.2], [w * .62, h * .66], [0, h]] : [[w + o, -h / w * o], [0, h]], hip = q.k === 2 ? Math.min(w, l * .8) : 0, oo = o;
  for (const s of [-1, 1]) for (let k = 0; k + 1 < pr.length; k++) { const [d0, y0] = pr[k], [d1, y1] = pr[k + 1], a0 = l + (hip ? o - 0 : oo), a1 = hip ? l - hip * (1 - d1 / w) : l + oo, sl = hyp(d0 - d1, y1 - y0) * .29; G.roof.face([pt(-a0, d0 * s, e + y0), pt(a0, d0 * s, e + y0), pt(a1, d1 * s, e + y1), pt(-a1, d1 * s, e + y1)], [[0, 0], [a0 * .58, 0], [(a0 + a1) * .29, sl], [(a0 - a1) * .29, sl]], rc, vx * s, 1, vz * s); }
  if (hip) for (const s of [-1, 1]) { const y0 = pr[0][1]; G.roof.face([pt((l + o) * s, -w - o, e + y0), pt((l + o) * s, w + o, e + y0), pt((l - hip) * s, 0, e + h)], [[0, 0], [(w + o) * .58, 0], [(w + o) * .29, hyp(hip, h) * .29]], rc, ux * s, 1, uz * s); }
  const fas = (a, b, nx, nz) => G.trim.face([[a[0], a[1] - .22, a[2]], [b[0], b[1] - .22, b[2]], b, a], U, t, nx, 0, nz), y0 = pr[0][1];
  for (const s of [-1, 1]) { fas(pt(-l - o, (w + o) * s, e + y0), pt(l + o, (w + o) * s, e + y0), vx * s, vz * s); G.dark.face([pt(-l - o, w * s, e - .02), pt(l + o, w * s, e - .02), pt(l + o, (w + o) * s, e + y0 - .2), pt(-l - o, (w + o) * s, e + y0 - .2)], U, t, 0, -1, 0);
    if (hip) { fas(pt((l + o) * s, -w - o, e + y0), pt((l + o) * s, w + o, e + y0), ux * s, uz * s); G.dark.face([pt(l * s, -w, e - .02), pt(l * s, w, e - .02), pt((l + o) * s, w + o, e + y0 - .2), pt((l + o) * s, -w - o, e + y0 - .2)], U, t, 0, -1, 0); continue; }
    const gb = wm === 'siding' ? G.sidep : wm === 'stucco' ? G.stuccoP : G.brickp, gk = wm === 'siding' ? WUV.sidep : [.07, .18], poly = [pt(l * s, -w, e - .04), pt(l * s, w, e - .04), ...(q.k === 3 ? [pt(l * s, w * .62, e + h * .66 - .04), pt(l * s, 0, e + h - .04), pt(l * s, -w * .62, e + h * .66 - .04)] : [pt(l * s, 0, e + h - .04)])], uv = p => [((p[0] - cx) * vx + (p[2] - cz) * vz) * gk[0], (p[1] - ref) * gk[1]];
    for (let k = 1; k + 1 < poly.length; k++) { const f = [poly[0], poly[k], poly[k + 1]]; gb.face(f, f.map(uv), wc, ux * s, 0, uz * s); }
    for (const z of [-1, 1]) for (let k = 0; k + 1 < pr.length; k++) fas(pt((l + oo) * s, pr[k][0] * z, e + pr[k][1]), pt((l + oo) * s, pr[k + 1][0] * z, e + pr[k + 1][1]), ux * s, uz * s);
    // a small window in the gable
    if (h > 1.9 && W > 5) { const wy = e + h * .16, wh = Math.min(1.25, h * .4), ww = .42, c = lin('#f1f0ea'), bx = (a, b, y1, y2, d, col, g) => g.face([pt((l + d) * s, a, y1), pt((l + d) * s, b, y1), pt((l + d) * s, b, y2), pt((l + d) * s, a, y2)], U, col, ux * s, 0, uz * s); bx(-ww - .1, ww + .1, wy - .1, wy + wh + .1, .03, c, G.trim); bx(-ww, ww, wy, wy + wh, .045, lin('#20262c'), G.gloss); bx(-ww, ww, wy + wh * .48, wy + wh * .54, .06, c, G.trim); bx(-.03, .03, wy, wy + wh, .06, c, G.trim); } }
  return e + h;
}
const DORM = new Map(Object.entries({ d2: '11885 12184 13178 13185 13294 13723 15312 15414 16028 16129 16287 16964 18120 18314 18322 18644 19416 20693 20773 20892 20903 21295 21887 22080 23054 25884 26291 26825 28772 29162 29252 29314 29438 32255 33696 33938 34356 35830 36440 36449 39271 39406 40508 41775 41959 45824 45830 48526 48694 50234 51955 53529 6440 6456 6550 7003 7004 7151 7380 7399 7496 7584 7682 8089 8246 8648 9618 9765 10313 11585 12434 15735 17501 17892 19827 20103 24045 26734 34010 49204 49528 52186 53023 54510 56369 497 1243 1335 1806 1889 2523 2656 2725 2983 2998 3310 3565 3747 3863 3886 3933 4144 4148 4189 5024 5902 17110 17421 19504 19703', d3: '16078 16083 23392 27289 46080 51956 6542 6629 6636 9906', d1: '13172 15060 15156 18326 18462 21330 24524 28209 29661 32370 34528 37213 40630 42165 48499 6284 6413 2076 6245 17488', w: '10653 10736 10925 10992 11960 13193 13315 13606 13826 13832 13905 14521 14651 18009 20439 20927 22810 23266 23364 23756 24138 24223 24282 24364 24463 24512 24649 24652 24673 26251 26367 26548 27517 28801 29164 29870 29895 29947 31709 31773 32423 32528 33845 33853 33934 34292 34419 36141 36246 36352 36513 36566 42372 42389 42803 42884 45247 45648 45773 48487 48544 53046 53376 53380 53545 55230 5584 5640 7063 7066 7354 7442 8321 8691 8736 8851 8908 8952 9108 9143 9567 10166 10567 10865 11314 11378 12288 12291 15888 19903 19912 19921 21985 40356 43225 46630 46652 46899 48820 49120 49145 49148 49199 49431 49558 50738 50838 51436 51439 52410 52825 52860 52942 52994 54626 54920 56561 56642 141 380 762 910 1911 1947 1963 2054 2117 2118 2241 2669 2721 2742 2912 3789 3818 3822 3884 3925 3944 3958 3980 4026 4128 4142 4723 5652 5671 5685 5734 5753 5846 14030 14050 15628 17084 17228 54459' }).flatMap(([k, v]) => v.split(' ').map(i => [+i, k])));
// Pairs of dormers on the street side of the one-and-a-half storey houses whose photo shows them (map-build/dorm.py)
function dormers(G, i, ref, wm, wc, rc) {
  if (LK.s[i] !== 3 || LK.f[i] & 192 || !(DORM.has(i) || window.DORMALL)) return 0; const kd = DORM.get(i) || 'd2';
  let k = -1, best = 0; for (let j = RO[i]; j < RO[i + 1]; j++) { const t = D.rct[j], A = (D.rcv[j * 4 + 2] - D.rcv[j * 4]) * (D.rcv[j * 4 + 3] - D.rcv[j * 4 + 1]); if ((t === 1 || t === 2) && A > best) { best = A; k = j; } } if (k < 0) return 0;
  const c = Math.cos(D.ba[i] / 1e4), s = Math.sin(D.ba[i] / 1e4), o = BO[i] * 2, mx = VV[o] - X0, mz = VV[o + 1] - Z0, ou = mx * c + mz * s, ov = -mx * s + mz * c, one = D.rct[k] === 1, u = [0, 1, 2, 3].map(q => (q & 1 ? ov : ou) + D.rcv[k * 4 + q] / 10), sl = D.rcs[k] / 100, a0 = one ? u[0] : u[1], a1 = one ? u[2] : u[3], b0 = one ? u[1] : u[0], b1 = one ? u[3] : u[2], w = (b1 - b0) / 2, bm = (b0 + b1) / 2, L = a1 - a0, h = w * sl, yt = ref + D.rce[k] / 10 + h, fw = frontOf(i); if (fw < 0 || L < 7 || h < 2 || sl < .5 || sl > 1.5) return 0;
  const m = wallMid(i, fw), bx = one ? -s : c, bz = one ? c : s, ax = one ? c : -s, az = one ? s : c, dt = m.nx * bx + m.nz * bz; if (Math.abs(dt) < .8) return 0; const S = Math.sign(dt), nx = bx * S, nz = bz * S;
  const P = (a, d, y) => [a * ax + (bm + d * S) * bx + X0, y, a * az + (bm + d * S) * bz + Z0], f = w - .5, yb = yt - sl * f, H = Math.min(1.45, (yt - yb) * .62), ye = yb + H, yr = Math.min(ye + (kd === 'w' ? .8 : .55), yt - .12), de = (yt - ye) / sl, dr = (yt - yr) / sl, hw = kd === 'w' ? Math.min(1.9, L * .2) : .82, U = [[0, 0], [1, 0], [1, 1], [0, 1]], tc = lin('#f1f0ea'), gb = wm === 'siding' ? G.sidep : wm === 'stucco' ? G.stuccoP : G.brickp, gk = wm === 'siding' ? WUV.sidep : [.07, .18];
  for (const q of kd === 'd3' ? [.2, .5, .8] : kd === 'd2' ? [.26, .74] : [.5]) {
    const a = a0 + L * q, F = [P(a - hw, f, yb - .1), P(a + hw, f, yb - .1), P(a + hw, f, ye), P(a, f, yr), P(a - hw, f, ye)], X = [-hw, hw, hw, 0, -hw]; for (const t of [[0, 1, 2], [0, 2, 4], [4, 2, 3]]) gb.face(t.map(v => F[v]), t.map(v => [X[v] * gk[0], (F[v][1] - ref) * gk[1]]), wc, nx, 0, nz);
    for (const g of [-1, 1]) { const T = [[f, yb - .1], [f, ye], [de, ye]]; gb.face(T.map(v => P(a + hw * g, v[0], v[1])), T.map(v => [v[0] * gk[0], (v[1] - ref) * gk[1]]), wc, ax * g, 0, az * g); const R = [P(a + (hw + .16) * g, f + .16, ye - .09), P(a, f + .16, yr + .05), P(a, dr, yr + .05), P(a + (hw + .16) * g, de + .14, ye - .09)]; G.roof.face(R, [[0, 0], [0, .3], [(f - dr) * .29, .3], [(f - de) * .29, 0]], rc, ax * g * .5, 1, az * g * .5); G.trim.face([[R[0][0], R[0][1] - .13, R[0][2]], [R[1][0], R[1][1] - .13, R[1][2]], R[1], R[0]], U, tc, nx, 0, nz); }
    const wy = yb + .16, wt = ye - .1, box = (x0, x1, y0, y1, d, col, g) => g.face([P(a + x0, f + d, y0), P(a + x1, f + d, y0), P(a + x1, f + d, y1), P(a + x0, f + d, y1)], U, col, nx, 0, nz); for (const g of kd === 'w' ? [-hw * .48, hw * .48] : [0]) { box(g - .52, g + .52, wy - .1, wt + .08, .03, tc, G.trim); box(g - .42, g + .42, wy, wt, .045, lin('#20262c'), G.gloss); box(g - .42, g + .42, (wy + wt) / 2 - .03, (wy + wt) / 2 + .03, .06, tc, G.trim); box(g - .02, g + .02, wy, wt, .06, tc, G.trim); }
  }
  return 1;
}
