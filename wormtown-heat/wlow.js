// Sheds, garages and houses under trees. The laser scan often hit the treetop above a small building, which drew it as a tall column.
// Runs before the roof tables are indexed: those buildings get a height that fits their size or recorded storeys, and a plain gable roof.
'use strict';
const LOWN = { shed: 0, house: 0 }; {
  const area = i => { let s = 0; for (let a = BO[i], b = BO[i + 1] - 1; a < BO[i + 1]; b = a++) s += VV[b * 2] * VV[a * 2 + 1] - VV[a * 2] * VV[b * 2 + 1]; return Math.abs(s) / 2; };
  const span = (R, k) => [R[k * 4 + 2] - R[k * 4], R[k * 4 + 3] - R[k * 4 + 1]].map(v => v / 10);
  const rise = (t, sl, [u, v]) => t === 1 ? v / 2 * sl : t === 2 ? u / 2 * sl : t === 3 ? Math.min(u, v) / 2 * sl : t === 4 ? Math.max(0, u * sl) : t === 5 ? Math.max(0, v * sl) : 0;
  // a small part built against something bigger and about as tall is a stair tower or a wing, not a shed
  const joined = (i, A, top) => { for (let a = BO[i]; a < BO[i + 1]; a++) for (const [dx, dz] of [[.8, 0], [-.8, 0], [0, .8], [0, -.8]]) { const x = VV[a * 2] + dx, z = VV[a * 2 + 1] + dz; for (const j of bGrid.at(x, z)) if (j !== i && D.bk[j] !== 1 && D.bh[j] / 4 > top * (D.bk[j] ? .75 : .97) && inBld(j, x, z) && area(j) > A * 1.5) return true; } return false; };
  const spire = new Set(); for (let q = 0; q < D.sp.length; q += 4) spire.add(D.sp[q]);
  const cv = [], ct = [], ce = [], cs = [], cn = new Uint8Array(BN); let r0 = 0, p0 = 0;
  for (let i = 0; i < BN; i++) {
    const n = D.rcn[i], m = D.pn[i], k = D.bk[i], A = k === 4 || k === 6 || k === 8 ? 0 : area(i), odd = k > 1 && A > 0 && A < 45 && !spire.has(i), out = k === 1 || k === 0 && D.hs[i] === 16, st = LK.s[i] / 2; let top = 0, eave = 1e9;
    if (D.bt[i] === 1) for (let q = r0; q < r0 + n; q++) { const e = D.rce[q] / 10; top = Math.max(top, e + rise(D.rct[q], D.rcs[q] / 100, span(D.rcv, q))); eave = Math.min(eave, e); }
    else { for (let p = p0; p < p0 + m; p++) top = Math.max(top, D.pph[p * 2 + 1] / 5); eave = D.pph[p0 * 2 + 1] / 5; }
    const small = out || k === 0 && !st && A < 60, lim = odd ? 7 : A < 30 ? 4.2 : A < 45 ? 4.8 : A < 75 ? 5.8 : 7.2, hand = (window.WSTYLE || {})[i] || (window.WFR || {})[i];
    let e = 0, sl = 0; const R = seeded(i * 31 + 9);
    if ((k < 2 && small || odd) && !hand && A < 260 && top > lim && !joined(i, A, top)) { e = A < 16 ? 1.95 + R() * .25 : A < 75 ? 2.3 + R() * .35 : 2.7 + R() * .4; sl = .4 + R() * .3; LOWN.shed++; }
    else if (k === 0 && !hand && !small && (st ? eave > st * 3.3 + 3.6 : eave > 10.5 && A < 260) && A < 420) { e = st ? Math.max(1, st) * 2.9 + .4 : 5.8; LOWN.house++; }
    if (e && (sl || D.bt[i] === 1 && n)) {
      if (sl) {        // one gable over the whole outline, ridge along the longer side
        const c = Math.cos(D.ba[i] / 1e4), s = Math.sin(D.ba[i] / 1e4), a0 = BO[i]; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9;
        for (let a = a0; a < BO[i + 1]; a++) { const x = VV[a * 2] - VV[a0 * 2], z = VV[a * 2 + 1] - VV[a0 * 2 + 1], u = x * c + z * s, v = -x * s + z * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
        const w = Math.min(u1 - u0, v1 - v0), t = u1 - u0 >= v1 - v0 ? 1 : 2; sl = Math.min(sl, 2.6 / (w / 2)); cv.push(...[u0, v0, u1, v1].map(q => Math.round(q * 10))); ct.push(t); ce.push(Math.round(e * 10)); cs.push(Math.round(sl * 100)); cn[i] = 1; D.bt[i] = 1; top = e + w / 2 * sl;
      } else { top = 0; for (let q = r0; q < r0 + n; q++) { const s = clamp(D.rcs[q], -90, 90), h = Math.min(D.rce[q] / 10 - eave + e, e + 1.5); for (let j = 0; j < 4; j++) cv.push(D.rcv[q * 4 + j]); ct.push(D.rct[q]); ce.push(Math.round(h * 10)); cs.push(s); top = Math.max(top, h + rise(D.rct[q], s / 100, span(D.rcv, q))); } cn[i] = n; }
      D.bh[i] = Math.round(top * 4); for (let p = p0; p < p0 + m; p++) D.pph[p * 2 + 1] = Math.round(e * 5);
    } else {
      for (let q = r0; q < r0 + n; q++) { for (let j = 0; j < 4; j++) cv.push(D.rcv[q * 4 + j]); ct.push(D.rct[q]); ce.push(D.rce[q]); cs.push(D.rcs[q]); } cn[i] = n;
      if (e) { for (let p = p0; p < p0 + m; p++) { const j = p * 2 + 1; D.pph[j] = Math.round(Math.min(D.pph[j] / 5 - eave + e, e + 2.4) * 5); D.pph[j - 1] = Math.min(D.pph[j - 1], D.pph[j]); } let t = 0; for (let p = p0; p < p0 + m; p++) t = Math.max(t, D.pph[p * 2 + 1] / 5); D.bh[i] = Math.round(t * 4); }
    }
    r0 += n; p0 += m;
  }
  D.rcn = cn; D.rcv = Int16Array.from(cv); D.rct = Uint8Array.from(ct); D.rce = Uint8Array.from(ce); D.rcs = Int8Array.from(cs);
}
// Doors for sheds and garages, on the wall that is open and faces the street if it can: two braced leaves on a small one, roll-up doors on a garage.
function shedDoors(G, i, ref, eave, wc) {
  if (WMN.has(i) || CUSTOM[i] || STYLE[i]) return; const n = BO[i + 1] - BO[i], cx = (BB[i * 4] + BB[i * 4 + 2]) / 2, cz = (BB[i * 4 + 1] + BB[i * 4 + 3]) / 2, A = Math.abs(ringArea(ringOf(i).flat())), R = seeded(i * 733 + 3), car = A > 21, e = nearEdge(cx, cz, 4, 60); let b = null, bs = -1e9;
  let ex = 0, ez = 0; if (e) { const q = edgeAt(e.e, e.s, 0, {}), l = hyp(q.x - cx, q.z - cz) || 1; ex = (q.x - cx) / l; ez = (q.z - cz) / l; }
  for (let k = 0; k < n; k++) { const m = wallMid(i, k); if (m.l < (car ? 3 : 1.7)) continue; let s = (m.nx * ex + m.nz * ez) * 3 + (m.l < Math.sqrt(A) ? .8 : 0); for (const d of [.5, 1.6, 3]) for (const j of bGrid.at(m.x + m.nx * d, m.z + m.nz * d)) if (inBld(j, m.x + m.nx * d, m.z + m.nz * d)) s -= 6; if (s > bs) { bs = s; b = m; } }
  if (!b || bs < -5) return; const tx = -b.nz, tz = b.nx, rot = Math.atan2(-tz, tx), g = Math.max(terra(b.x + b.nx * .4, b.z + b.nz * .4), ref - .3), top = ref + eave, H = Math.min(car ? 2.15 : 1.9, top - g - .16); if (H < 1.35) return;
  const bx = (s, y, o, w, h, d, c, M = G.trim) => M.box(b.x + tx * s + b.nx * o, g + y, b.z + tz * s + b.nz * o, w, h, d, c, rot, .3), wt = lin('#e4e1d8'), L = wc[0] * .3 + wc[1] * .6 + wc[2] * .1;
  if (car) {
    const N = b.l > 5.7 && A > 33 ? 2 : 1, W = Math.min(2.6, b.l - .7), c = R() < .72 ? lin('#dedbd1') : lin(pick2(R, ['#8d8272', '#5a4a3c', '#7b8790', '#6d3f33'])), lit = R() < .55;
    for (let q = 0; q < N; q++) { const s = N === 1 ? 0 : (q - .5) * Math.min(b.l / 2, 3.1), h = H / 4; for (let r = 0; r < 4; r++) bx(s, h * (r + .5), .05, W, h - .035, .07, c, G.stuccoP); bx(s, H / 2, .02, W, H, .04, [.03, .03, .03], G.dark);
      if (lit) for (let v = 0; v < 4; v++) bx(s + (v - 1.5) * W * .23, H - h / 2, .09, W * .17, h * .5, .02, [.03, .04, .05], G.gloss);
      for (const x of [-1, 1]) bx(s + x * (W / 2 + .06), H / 2 + .05, .06, .12, H + .1, .1, wt); bx(s, H + .06, .06, W + .24, .13, .11, wt); }
  } else {
    const W = Math.min(1.7, b.l - .5), c = R() < .5 ? wt : wc.map(v => Math.min(1, v * (L > .3 ? .7 : 1.5))), f = R() < .5 ? wt : c.map(v => v * .6);
    for (const x of W > 1.15 ? [-1, 1] : [0]) { const w = x ? W / 2 - .015 : W, s = x * W / 4; bx(s, H / 2, .03, w, H, .06, c); for (const y of [.09, H * .52, H - .09]) bx(s, y, .075, w, .11, .03, f); for (const z of [-1, 1]) bx(s + z * (w / 2 - .05), H / 2, .072, .09, H, .03, f); bx(s - (x || 1) * (w / 2 - .12), H * .56, .11, .05, .16, .04, [.04, .04, .04]); }
    for (const x of [-1, 1]) bx(x * (W / 2 + .05), H / 2 + .04, .04, .09, H + .08, .08, wt); bx(0, H + .05, .04, W + .2, .1, .09, wt);
  }
}
