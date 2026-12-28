// House fronts. The table of patterns is in whomes.js.
'use strict';
const HOUSES = window.WHOUSES;
// Row: building | wall (s siding, b brick, p painted brick, t stucco, k stone) | wall, trim, shutter and door colours | the front from left to right, upper floor after a slash | porch.
//   w window · W pair · T three · P picture window · x shutters · d door · D double door · G garage · C carport · _ blank wall
//   porch: r from to post (under the main roof, in hundredths of the width) · g small gabled porch · s hood · a arched entry · c tall columns
//   posts: w square · v thin with a rail · b on brick piers · p brick · i iron · n square with a rail
const HSE = new Map(), HTPL = [], HD = new Map(), HMAT = { s: ['siding', 'sd'], b: ['ranch', 'br'], p: ['stucco', 'pb'], t: ['stucco', 'st'], k: ['stone', 'sn'] };
for (const l of HOUSES.trim().split('\n')) { const [i, m, w, t, x, d, lay, po] = l.split('|'); HTPL.push({ g: i, m, w, t, x: x === '-' ? '' : x, d, lay: lay.split('/').map(s => s.trim().split(/\s+/)), po: po.split(' ') }); }
const HCELL = { w: [1, .95], W: [1.4, 1.85], T: [1.9, 2.7], P: [1.6, 2.1], d: [1.05, 1], D: [1.4, 1.65], G: [1.9, 2.75], C: [2.1, 3.4], _: [1, 0] };
const HGLASS = ['1x2', '1x2', '2x4', '3x4', '2x2'];
// Which look a house gets: its own when it was photographed, otherwise colours and front picked from the table.
const homeSpec = (i, L) => wHomeSpec(i, L);
// Lay the front out over every wall that faces the street. Gives back which walls are drawn here and which side walls stop short at a porch.
function homePlan(i, H) {
  if (HD.has(i)) return HD.get(i); { const d = deckPlan(i, H); if (d) { HD.set(i, d); return d; } } const fw = frontOf(i), m0 = wallMid(i, fw), n = BO[i + 1] - BO[i], tx = m0.nz, tz = -m0.nx, S = []; let lo = 1e9, hi = -1e9;
  for (let k = 0; k < n; k++) { const m = wallMid(i, k); if (m.l < 1.3 || m.nx * m0.nx + m.nz * m0.nz < .9) continue; const d = (m.x - m0.x) * m0.nx + (m.z - m0.z) * m0.nz; if (d < -6.5 || d > 9) continue; const a = (m.x1 - m0.x) * tx + (m.z1 - m0.z) * tz; if (S.some(q => a < q.a + q.m.l - .4 && a + m.l > q.a + .4 && q.d > d)) continue; S.push({ k, m, a, d }); lo = Math.min(lo, a); hi = Math.max(hi, a + m.l); }
  const L = hi - lo, h = homeSpec(i, L), two = rowsOf(i, H) > 1, cells = [], P = { h, walls: new Map(), cut: new Map(), door: null, car: null, two, n: rowsOf(i, H), H, man: LK.f[i] & 128 && H > 6.4 };
  const row = (c, up) => { let t = 0; for (const q of c) t += HCELL[q[0]][0]; let a = 0; return c.map(q => { const w = HCELL[q[0]][0], r = { k: q[0], x: q[1] === 'x', a: a / t * L, b: (a + w) / t * L, up }; a += w; return r; }); };
  const c0 = row(h.lay[0], 0); cells.push(c0); if (two) cells.push(row(h.lay[1] || h.lay[0].map(q => q[0] === 'd' || q[0] === 'D' || q[0] === 'P' || q[0] === '_' ? 'w' : q[0] === 'G' || q[0] === 'C' ? 'W' : q), 1));
  // porch edges move to the nearest gap between windows
  let pr = null; const snap = v => { let b = 0, bd = 9; for (const e of [0, ...c0.map(c => c.b)]) if (Math.abs(e - v) < bd * 9 && Math.abs(e - v) < Math.abs(b - v)) b = e; return b; }; if (h.po[0] === 'r') { const a = snap(+h.po[1] / 100 * L), b = snap(+h.po[2] / 100 * L); if (b - a > 1.4) pr = [a, b, h.po[3] || 'w']; }
  for (const q of S) {
    const a = q.a - lo, b = a + q.m.l, W = { m: q.m, k: q.k, rec: [], lo: [], up: [] }; P.walls.set(q.k, W); const mine = c => { const x = (c.a + c.b) / 2; return x >= a && x < b; };
    const inn = d => { const x = q.m.x - q.m.nx * (d + .4), z = q.m.z - q.m.nz * (d + .4), t = q.m.l * .3; return inBld(i, x, z) && inBld(i, x + tx * t, z + tz * t) && inBld(i, x - tx * t, z - tz * t); };
    const add = (x0, x1, d, t) => { x0 = Math.max(0, x0 - a); x1 = Math.min(q.m.l, x1 - a); if (x0 < .5) x0 = 0; if (q.m.l - x1 < .5) x1 = q.m.l; if (x1 - x0 < 1.3) return; for (const r of W.rec) if (x0 < r[1] && x1 > r[0]) return; while (d > 1.05 && !inn(d)) d -= .5; if (d < 1.05) return; W.rec.push([x0, x1, d, t]); };
    for (const c of c0) if (c.k === 'C') add(c.a, c.b, 5, 'car'); if (pr) add(pr[0], pr[1], 2, pr[2]);
    W.rec.sort((p, r) => p[0] - r[0]); for (const c of c0) if (mine(c)) W.lo.push({ ...c, a: Math.max(0, c.a - a), b: Math.min(q.m.l, c.b - a) }); if (two) for (const c of cells[1]) if (mine(c)) W.up.push({ ...c, a: Math.max(0, c.a - a), b: Math.min(q.m.l, c.b - a) });
    for (const r of W.rec) for (const [on, kk, side] of [[r[0] === 0, (q.k + 1) % n, -1], [r[1] === q.m.l, (q.k + n - 1) % n, 1]]) { if (!on) continue; const m = wallMid(i, kk); if (m.l < r[2] + .6 || (m.nx * tx + m.nz * tz) * side < .8) continue; const c = P.cut.get(kk) || [0, 0]; c[side < 0 ? 0 : 1] = r[2]; P.cut.set(kk, c); r[side < 0 ? 4 : 5] = 1; }
    for (const c of W.lo) { const x = (c.a + c.b) / 2, w = [q.m.x1 + tx * x, q.m.z1 + tz * x]; if ((c.k === 'd' || c.k === 'D') && !P.door) P.door = [...w, c, W]; if ((c.k === 'G' || c.k === 'C') && !P.car) P.car = w; }
  }
  HD.set(i, P); return P;
}
const rgbHex = c => c.map(v => Math.round(255 * Math.min(1, Math.pow(Math.max(.03, v * .4), 1 / 2.2))).toString(16).padStart(2, '0')).join('');
const hq = v => v.toFixed(1);
// how many rows of windows: from the storeys on record where they fit the measured height
const rowsOf = (i, H) => { const s = LK.s[i] / 2; if (!s) return H > 8.3 ? 3 : H > 4.7 ? 2 : 1; const f = Math.floor(s), n = f + (s > f && H > (f + .75) * 2.75 ? 1 : 0); return clamp(n, Math.ceil(H / 5.6), Math.max(1, Math.floor(H / 2.45))); };
const rowH = (H, n) => n > 2 ? H / n : n < 2 ? H : Math.min(H - 2.3, H * .5);
// Windows and doors of one stretch of wall, as the short list realFront understands.
function homeOpen(h, L, s0, w, H, T, base, R, arch) {
  let o = ''; const dk = ['so', 'hf', 'so', '', 'hf'][(parseInt(h.d, 16) + R) % 5], g = HGLASS[R], sh = h.x, Y = v => hq(v / T * 100), X = v => hq((v - s0) / w * 100);
  for (const c of L) {
    const m = clamp((c.a + c.b) / 2, s0, s0 + w), room = Math.min(c.b - c.a, (m - s0) * 2, (s0 + w - m) * 2) - .12, W = Math.min(HCELL[c.k][1], (c.x && sh ? room - .75 : room)); if (W < .5 || c.k === '_' || c.k === 'C') continue;
    const top = base + Math.min(2.15, H - .28), sill = base + (c.k === 'P' ? .5 : .72), a = m - W / 2, b = m + W / 2, t = `i=${h.t} h=${h.t} f=${h.t}`;
    if (c.k === 'd' && !base) o += arch ? `v ${X(m - Math.min(.75, room / 2))} ${X(m + Math.min(.75, room / 2))} 0 ${Y(Math.min(2.35, H - .1))} a=.9 r=1.05 b=${h.d};` : `d ${X(a)} ${X(b)} 0 ${Y(Math.min(2.12, H - .16))} ${dk} c=${h.d} f=${h.t} h=${h.t};`;
    else if (c.k === 'D' && !base) o += `d ${X(a)} ${X(b)} 0 ${Y(Math.min(2.12, H - .16))} 2 hf c=${h.d} f=${h.t} h=${h.t};`;
    else if (c.k === 'G') o += `g ${X(a)} ${X(b)} 0 ${Y(Math.min(2.2, H - .16))} c=e4e2da h=${h.t};`;
    else if (c.k === 'P') o += `w ${X(a)} ${X(b)} ${Y(sill)} ${Y(top)} g3x1 ${t}${c.x && sh ? ' x=' + sh : ''};`;
    else { const n = c.k === 'W' ? 2 : c.k === 'T' ? 3 : 1, u = (W - (n - 1) * .1) / n; for (let j = 0; j < n; j++) o += `w ${X(a + j * (u + .1))} ${X(a + j * (u + .1) + u)} ${Y(sill)} ${Y(top)} g${g} ${t}${n === 1 && c.x && sh ? ' x=' + sh : ''};`; if (n > 1 && c.x && sh) o += `l ${X(a - .5)} ${X(a - .1)} ${Y(sill)} ${Y(top)} c=${sh} r=-.03;l ${X(b + .1)} ${X(b + .5)} ${Y(sill)} ${Y(top)} c=${sh} r=-.03;`; }
  }
  return o;
}
function homeFront(G, SG, i, ref, y0, H, rc, P) {
  if (P.deck) return deckFront(G, SG, i, ref, y0, H, rc, P);
  const h = P.h, R = (i * 7 + 3) % HGLASS.length, mm = HMAT[h.m][1], gm = FMAT[mm], c = fcol(gm, h.w), tc = fcol('trim', h.t), bot = y0 - ref, HP = P.two ? rowH(H, P.n) : H, U = [[0, 0], [1, 0], [1, 1], [0, 1]], arch = h.po[0] === 'a' || h.po[4] === 'a';
  for (const W of P.walls.values()) {
    const m = W.m, F = new Front(G, SG, m.x1, m.z1, m.nz, -m.nx, ref), u = { w: 1, m: mm, c: h.w, t: h.t, gab: 1, par: 0 }, run = (a, b, o) => { if (b - a > .05) realFront(F, a, b - a, { ...u, o: homeOpen(h, W.lo.filter(q => { const x = (q.a + q.b) / 2; return x > a && x < b; }), a, b - a, HP, HP, 0, R, arch && o > 0) }, HP, o, bot); };
    let p = 0; for (const r of W.rec) { run(p, r[0], .05); run(r[0], r[1], -r[2]); p = r[1]; } run(p, m.l, .05);
    if (P.two) for (let f = 1, n = Math.round(H / HP); f < n; f++) { const a = f * HP, b = f === n - 1 ? H : a + HP; realFront(F, 0, m.l, { ...u, o: homeOpen(h, W.up, 0, m.l, b - a, b, a, R), ...(P.man && f === n - 1 ? { m: 'ro', c: rgbHex(rc) } : {}) }, b, .05, a); if (P.man && f === n - 1) F.b('trim', -.15, m.l + .15, a - .22, a + .06, .05, .38, tc, 1); }
    F.b('trim', 0, m.l, H - .2, H - .02, .05, .09, tc); if (h.m === 's' && W.rec.length === 0) F.b('conc', 0, m.l, bot, -.02, .05, .08, fcol('conc', '8f877c'));
    for (const [a, b, d, t, ol, or] of W.rec) {
      const car = t === 'car', k = FUV[gm] || WUV[gm], fl = fcol('conc', car ? 'a39c90' : t === 'n' ? 'd8d2c6' : '9a9287'), fy = car ? .02 : .05, bm = .26;
      F.b('conc', a, b, bot, fy, -d, car ? .05 : .16, fl); for (const [s, on, x] of [[1, ol, a], [-1, or, b]]) if (!on) G[gm].face([F.P(x, bot, 0), F.P(x, bot, -d), F.P(x, HP, -d), F.P(x, HP, 0)], [[0, bot * k[1]], [d * k[0], bot * k[1]], [d * k[0], HP * k[1]], [0, HP * k[1]]], c, F.tx * s, 0, F.tz * s); else F.b('trim', s > 0 ? x : x - .14, s > 0 ? x + .14 : x, HP - bm, HP, -d, 0, tc);
      G.trim.face([F.P(a, HP - .04, -d), F.P(b, HP - .04, -d), F.P(b, HP - .04, .05), F.P(a, HP - .04, .05)], U, tc.map(v => v * .82), 0, -1, 0); F.b('trim', a, b, HP - bm, HP, -.14, .06, tc); F.b('trim', a, b, HP - bm - .001, HP - bm, -.14, .06, tc);
      const n = Math.max(1, Math.round((b - a) / (car ? 4.2 : 2.7))), dx = P.door && P.door[3] === W ? (P.door[2].a + P.door[2].b) / 2 : -9, xs = []; for (let j = ol ? 0 : 1; j <= (or ? n : n - 1); j++) { let x = lerp(a + .16, b - .16, j / n); if (Math.abs(x - dx) < .75 && j && j < n) x = dx + (x < dx ? -.85 : .85); xs.push(x); } if (!xs.length && b - a > 2.6) xs.push(dx > a && dx < b ? (dx - a > b - dx ? a + .2 : b - .2) : a + .2);
      const top = HP - bm, br = fcol('brickp', h.m === 'b' ? h.w : '8a4f3e'); for (const x of xs) {
        if (t === 'p') F.b('brickp', x - .2, x + .2, fy, top, -.32, .04, br, 1); else if (t === 'b') { F.b('brickp', x - .22, x + .22, fy, .82, -.36, .06, br, 1); F.b('trim', x - .26, x + .26, .82, .9, -.4, .1, tc, 1); F.b('trim', x - .13, x + .13, .9, top, -.27, -.02, tc, 1); }
        else if (t === 'i') { const ic = h.m === 'b' ? [.5, .5, .48] : tc; for (const e of [-.14, .1]) F.b('trim', x + e, x + e + .035, fy, top, -.14, -.1, ic, 1); for (let y = fy + .15; y < top - .1; y += LITE ? .5 : .26) F.b('trim', x - .13, x + .12, y, y + .03, -.135, -.11, ic, 1); }
        else { const w = t === 'v' ? .06 : .1; F.b('trim', x - w, x + w, fy, top, -.1 - w, -.1 + w, tc, 1); if (t !== 'v') { F.b('trim', x - w - .04, x + w + .04, fy, fy + .14, -.14 - w, -.06 + w, tc, 1); F.b('trim', x - w - .04, x + w + .04, top - .12, top, -.14 - w, -.06 + w, tc, 1); } }
      }
      if ((t === 'v' || t === 'n' || t === 'b' && i % 2) && !car) { const e = [a + .05, ...xs, b - .05]; for (let j = 0; j + 1 < e.length; j++) { const x0 = e[j], x1 = e[j + 1]; if (x1 - x0 < .5 || dx > x0 && dx < x1) continue; F.b('trim', x0, x1, .82, .88, -.13, -.07, tc, 1); F.b('trim', x0, x1, .14, .19, -.12, -.08, tc, 1); for (let x = x0 + .1; x < x1; x += LITE ? .3 : .16) { F.fine('q', 'trim', x, x + .035, .16, .84, -.09, tc); } } }
    }
  }
  // what stands out in front of the door
  const D0 = P.door; if (!D0) return; const [, , q, W] = D0, m = W.m, F = new Front(G, SG, m.x1, m.z1, m.nz, -m.nx, ref), x = (q.a + q.b) / 2, rec = W.rec.find(r => x > r[0] && x < r[1]), k = rec ? '' : h.po[0], hr = Math.min(2.42, HP - .02), gx = terra(D0[0] + m.nx * 1.6, D0[1] + m.nz * 1.6) - ref;
  const st = o => { for (let j = 0; j < 3; j++) { const y = -.02 - j * .17; if (y < gx + .04) break; F.b('conc', x - .95, x + .95, gx - .3, y, o, o + .28 * (j + 1), fcol('conc', '9a9287')); } };
  if (k === 'g' || k === 'r') {
    const w = 1.25, d = 1.45, rh = .72; F.b('conc', x - w, x + w, bot, .04, 0, d, fcol('conc', '9a9287')); for (const s of [-1, 1]) F.b('trim', x + s * (w - .14) - .07, x + s * (w - .14) + .07, .04, hr, d - .24, d - .1, tc, 1); F.b('trim', x - w, x + w, hr, hr + .2, 0, d, tc); F.tri(gm === 'brickp' ? 'sidep' : gm, x - w, x + w, hr + .2, hr + .2 + rh, d, gm === 'brickp' ? fcol('sidep', h.t) : c); G.dark.face([F.P(x - w, hr, 0), F.P(x + w, hr, 0), F.P(x + w, hr, d), F.P(x - w, hr, d)], U, tc, 0, -1, 0);
    for (const s of [-1, 1]) { const e = [F.P(x + s * (w + .18), hr + .1, -.3), F.P(x + s * (w + .18), hr + .1, d + .15), F.P(x, hr + .24 + rh, d + .15), F.P(x, hr + .24 + rh, -.3)]; G.roof.face(e, [[0, 0], [.5, 0], [.5, .45], [0, .45]], rc, s * F.tx * .5, 1, s * F.tz * .5); G.trim.face([F.P(x + s * (w + .18), hr, d + .15), F.P(x + s * (w + .18), hr + .12, d + .15), F.P(x, hr + .26 + rh, d + .15), F.P(x, hr + .1 + rh, d + .15)], U, tc, F.nx, 0, F.nz); G.dark.face(e.map(v => [v[0], v[1] - .06, v[2]]), U, tc, 0, -1, 0); } st(d);
  } else if (k === 's') { const w = .95, d = .75; for (const s of [-1, 1]) { G.roof.face([F.P(x + s * w, hr - .05, 0), F.P(x + s * w, hr - .05, d), F.P(x, hr + .4, d), F.P(x, hr + .4, 0)], [[0, 0], [.3, 0], [.3, .3], [0, .3]], rc, s * F.tx * .5, 1, s * F.tz * .5); F.b('trim', x + s * (w - .1) - .04, x + s * (w - .1) + .04, hr - .6, hr - .08, 0, .1, tc); } F.tri('trim', x - w, x + w, hr - .08, hr + .36, d, tc); F.b('trim', x - w, x + w, hr - .16, hr - .06, 0, d, tc); F.b('conc', x - .85, x + .85, bot, .03, 0, .9, fcol('conc', '9a9287')); st(.9); }
  else if (k === 'c') { const w = clamp(m.l * .22, 2, 3.4), d = 2.2; F.b('conc', x - w - .3, x + w + .3, bot, .04, 0, d + .3, fcol('conc', '9a9287')); for (let j = 0; j < 4; j++) F.col(lerp(x - w + .1, x + w - .1, j / 3), .04, H - .1, .17, d - .2, tc); F.pediment(x - w, x + w, H - .1, w * .42, -.5, d, tc, gm === 'brickp' ? 'trim' : gm); st(d + .3); }
  else if (k === 'a') { F.b('trim', x - .5, x + .5, 0, Math.min(2.02, HP - .3), -.99, -.94, fcol('trim', h.d)); st(.05); F.b('conc', x - .9, x + .9, bot, .03, -.9, .55, fcol('conc', '9a9287')); }
  else st(rec ? .16 : .05);
}
