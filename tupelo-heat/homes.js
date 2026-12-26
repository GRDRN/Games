// Tupelo Heat: house fronts. The table comes from looking at photographs in the Mississippi Historic Resources Inventory, one house at a time;
// no photograph is used in the game. Houses nobody photographed borrow the colours of one of these and the front of another of about the same width.
'use strict';
const HOUSES = `
4683|s|d8d2c4|eeeae0|-|5a4a40|G P w w|r 45 85 w
8743|s|a9b1b8|e8e8e4|-|d8dadb|W d W|r 32 72 w
8752|s|e6e5de|f0efe8|-|e6e6e2|w w d w|r 0 100 b
8755|s|e2ddd0|ece8dc|-|d8d4c8|w w d|r 40 100 w
8753|s|93d0c0|dfe8e2|-|cfe0da|w d d w|r 0 100 w
5390|s|7fa5c4|f0f0ec|a5332c|a5332c|w d wx|r 0 62 w
8766|s|8d9a98|eeece4|-|5a5048|w w d w|g
8756|s|b5b7b0|f0efe8|-|3a3a38|W d W|r 0 55 b
8772|s|b3ab90|ece6d2|-|2f4a38|w d W|r 0 55 v
8768|s|dcd8c8|efece2|7a3a2c|d8d4c8|wx w wx Px|-
8770|s|b9a584|e2d8c2|-|3a3a3a|W d W|s
8636|s|e4e4de|f2f1ea|8a938c|e8e6de|Wx d w|r 45 100 w
8637|s|e9e9e4|f2f1ea|2a2e30|2e3430|wx wx d wx|g
8771|s|e9e7e0|f2f1ea|3a4038|4a3a30|W d Wx|r 0 50 w
8638|s|bdb6a6|efece2|-|d8d4c8|w d w|r 0 100 pw
8641|s|dfe0dc|efece2|4a5a50|d8d4c8|W Px d wx|r 0 20 w
8642|s|e8e2bf|efece2|3a4448|e8e2c8|Wx wx d wx|-
8640|s|8f9a80|efece2|-|eeece4|P d W|-
9034|s|7f9dc0|ece4d0|-|4a3028|w d d w/w d d w|r 0 100 w
9033|s|b9a76c|c9853a|-|4a3a30|w d w/w w|r 0 100 v
9035|s|d9a24c|f0eee6|6f8f80|5a3a2c|w d Wx|r 0 48 v
9036|s|a9b2cc|f0efea|-|4a2a22|w d W|r 0 58 w
9040|s|e4e4e2|eeeeea|8c8f98|2a2a2a|wx wx d wx wx|g
9039|s|cfbd94|ece4cc|-|7a5030|W d W|r 25 50 w
9023|b|7a5a4c|5a3a30|-|3a2c26|w W d d/W w|-
11039|p|dcdcd6|dcdcd6|-|2a2a2a|P d P|-
8659|s|e2e2dc|efece2|-|b98a4a|w d W|r 0 60 w
8658|s|ddd8c0|efece2|2c2c30|4a3a34|wx d P|g
8657|s|d9d8c8|e8e6da|4a6a60|3a3a3a|wx d W|r 40 100 w
8681|s|dedbcc|ece8da|2f3438|3f5a78|w d Px|g
8684|s|e6e6e2|efece2|2a3030|3a3a3a|wx d Px|r 0 35 w
8685|b|96604c|ece4d4|e2dcc8|2f2a28|wx d wx|a
8686|t|d9ac98|6f8f80|-|3a4a40|w d w|r 45 80 w
8691|s|ecebd2|f2f0e0|2f3a34|2f4a3c|d Px wx|s
8692|s|e6e5e0|efece2|-|3a3430|w d w w|g
8693|s|c9505a|ead9a0|ead9a0|2a3a34|wx d P|-
10019|s|e4e8ec|f2f2ee|4a5054|e6e2d8|wx d w/wx wx wx|r 40 100 w
10012|s|e6e8ea|f2f2ee|-|4a3428|w D w|r 25 62 p
10011|t|d9d3c0|efeadb|-|a56a50|w D w|r 0 100 w
10010|s|8fa3ac|eef0ee|-|9a5a38|w w D w w|r 0 100 w
10008|s|e9ebee|f4f4f0|3f4a4a|efefe8|wx wx d wx wx/wx wx w wx wx|g
11070|s|eae8d8|f2f0e4|2f4468|2f4a78|wx d wx/wx wx|g
11072|t|8f97ac|5a6478|-|4a3a34|T d T|-
11055|s|e6e6e2|f0efe8|-|4a3a34|W d w w|r 35 100 w
11056|s|a9a498|eeeae0|2f3034|e8e6e0|wx d wx W|g
11089|b|8f4d3c|ece8dc|-|e8e4d8|w w w d|r 65 100 i
12064|s|3f4a3c|d8d6c4|-|4a3a30|W d W|r 0 50 b
12073|b|8d4a34|e0d8c0|-|4a3028|W d W|r 25 75 p
9953|s|c9cacc|f4f4f2|3a4448|5a4a40|w wx d w|r 0 100 v
5460|s|e6e8e4|f0efe8|2f4438|e6e6e0|wx w d wx wx|-
5477|s|e9e9e4|f2f1ea|2c2e34|2f3a38|C Wx d Wx|g
5459|b|a2583f|f0efe8|-|e8e6de|w w d w w/w w d w w|c
4736|b|7a5a50|e6e2d6|2c3034|6a2f28|wx d wx C|-
4746|s|e8e6e0|f0eee6|8a2f28|5a2a24|wx d wx wx C|g
4743|s|e2e6ea|f0f0ee|3f78a8|e8e8e4|wx wx d wx C|r 10 65 w
4734|b|a5785c|dcd4c2|2c3034|3a3a38|wx wx d wx|r 25 75 w
4742|b|8a4f42|e2dccd|3a3030|e4e2da|d P w P|-
4700|b|95503f|e2dccd|2f4438|3a2f2a|d Px C|-
4699|s|d6d0bf|e8e4d6|2f3034|8a5a34|wx d Px|-
4698|b|b09064|e6e0d0|2f3438|4a3a30|wx wx d wx D|-
4194|s|cda984|e2d2b8|7a4a34|6a4a38|Wx d wx|r 0 100 n
4187|s|d8d2bc|ece8da|3f86a0|3f86a0|Px d wx|-
4193|s|e0dfd6|efece2|3f7f9c|e6e4dc|wx d w wx|r 20 60 w
4190|s|e6e8ea|f0f0ec|-|6a6a6a|w T d w|-
4152|s|e0e8ea|f0f0ec|3f5a70|2a3a34|wx P d w|-
4191|s|e8e6e0|e2c48c|26282c|b52a30|wx d wx|r 0 100 w
4151|s|b5ada2|ece8dc|-|5a4a40|W d w|-
4174|s|e2ded0|f0eee6|2c2e30|c9b06a|C wx d wx|r 30 75 w
4127|s|b5aea2|e9e6dc|-|4a4a4a|w W d w w|r 18 72 w
4132|b|b59a78|e2dccd|-|5a4a40|w d w|-
4131|s|8a7a6c|dcd4c4|3a3430|4a3a34|Wx d wx|-
4135|s|dbe4e2|f0f2ee|-|a9b4b0|w W d W w|r 15 85 w
4705|b|8a4038|dcd8cc|-|3a3230|w w d w w|-
8930|b|5a5a40|e6e2d4|-|3a2f28|w W d W w|r 20 80 p
8927|p|e8e8e6|f4f4f2|-|3a4448|w w D w w/w w d w w|c
10003|s|6f8898|e6e6e0|4a4448|4a3a34|w d w/w w|g
10002|b|8a5a4c|e2d8bc|-|5a2f28|T w d T/T w T|-
9984|s|d8d8cc|eceade|-|3a302a|W D T|r 25 58 w
8958|s|8f8494|e8e6e4|-|7a4a30|w w D w w|r 0 100 b
8948|t|b5aa90|cfc6ae|-|e8e6e0|d _ P|-
8935|p|4f5862|e8e8e4|-|6a3a28|w D W|r 45 100 w
7850|b|a55a40|e6e2d6|2f3034|e2ded2|wx wx d wx wx wx|r 35 65 w
7812|s|e4e0dc|f0eeea|3a4a40|4a3a34|w wx d wx w|r 15 100 w
7799|b|a5604c|ece6d6|2a2e34|2a2a2e|wx wx d wx wx/wx wx wx wx wx|s
7789|b|9a5038|ece8dc|-|3a302a|P d W|g
7794|k|a08a70|e2d6ac|-|8a2f28|w d D w|r 50 100 p
7793|b|7a4434|4a3a30|-|3a2a24|W P d|r 70 100 p
7877|t|e4e6e2|f0f0ec|2a2a2a|b99a6a|w d W W|-
7878|s|e6e2da|f0ede4|3a3a3a|3a3a3a|C wx wx d W|g
10063|s|d2ccc0|ece6da|-|4a3830|w w d w/w w d w|r 30 100 w
9998|b|6f4a42|e8e2d4|-|5a6a60|W d d d W/W W W|a
10000|b|7a7060|e2dcc8|-|3a3a34|C T w w|r 60 100 p
10013|b|7f5a52|e6e2d8|-|6a6a62|W d W/W W W|r 0 100 p
10025|b|9a5444|e6e4da|-|4a3a34|W W W/W W W|-
9908|b|7a4f42|ecebe6|-|e6e6e0|W D W|r 0 100 w
9913|s|dcd8d4|ecebe6|2f3a34|3a302a|w W d w/wx W wx|r 0 70 w
5425|s|e4dfca|efebda|6a2f30|e8e6de|w wx d Px w|g
5424|s|e2e4e4|efefec|2f3a3c|dfe0dc|wx Wx d w|r 60 100 i
5423|s|dcdad2|ecebe4|8a8d8c|dcdad2|d Wx wx|r 0 20 w
5418|s|b0a48a|e6e0cc|5a6068|7a5a34|wx d wx|r 0 50 w
5417|s|c2bba8|e6e2d4|33383a|e6e4dc|Wx d Wx|r 0 50 w
5410|s|e8e2c2|f0ecd8|3a5a50|3a3230|w D w wx|r 0 40 w
5411|s|e6e6e2|f0f0ec|26282a|5a5a5a|Px d w _ C|r 28 45 w
5412|s|e2e6ea|eeeeec|-|4a3a34|w d T w|-
4726|s|e2e4e6|eeeeec|-|e6e6e2|w d w C|-
4725|b|a5604c|e2dccd|-|3a302a|w w P d C|-
4722|s|3f5a50|e8ebe6|-|e8ebe6|D T d w|-
4724|s|6f93b8|eef0f0|e8ecee|e2e6e8|wx wx wx d w|r 50 100 w
4723|s|b9b9bc|ecebe8|3a4048|4a4a4c|C w W d w|-
4718|p|dcdad2|ecebe4|2f3236|2f3236|C Px d wx wx|r 0 70 w
4720|t|e2d3b4|b5604a|-|8a3f28|w W d w|r 45 65 w
4719|b|b58a70|efefec|2a2c30|dfe0dc|Wx d Wx C/wx P wx|r 0 60 w
4673|b|9a7a6c|dcd6ca|5a6a78|3a302a|w w D w w w|r 35 60 w
4715|t|b08e72|e6dcc8|7a3f28|e2e4e2|wx d Tx|g
4717|s|c99a5c|e6e6e2|-|7a2f3a|w w d w|r 25 75 w
4688|b|8a4a3a|eeece6|c9b98a|6f93b8|w wx d w w|r 25 75 w
4687|b|8a4f42|e8e4d8|33363a|3a302a|wx d wx w d|r 25 45 w
4686|b|7a5a48|dcd6ca|c9b98a|3a302a|w d wx w w|-
4657|b|6a4a3e|5a4638|-|3a2a24|_ d P w|r 25 60 p
5496|s|e6e6e6|f0f0ee|-|3a4048|w w d w w|r 30 70 w
5379|s|e4dcb0|ecead0|a5a56a|a5a55a|wx d wx w|g
5405|s|e8e8e4|f0f0ec|26282c|2a2a2e|C wx d w|r 40 80 w
5408|s|c2b49a|ece8dc|2a3034|6a4a38|C w d wx|r 0 75 w
5407|s|8f9ca4|e8ebec|-|4a2f28|G w d w w|g
5409|s|e2dcc4|eeead8|2f5a48|3a6a58|wx w d w P _|-
5389|s|b0a9a0|eae8e0|-|a52a30|w w d w w w|g
5388|s|d4d2cc|eceae4|-|7a828a|w w d W|g
5387|s|dcd8cc|eceade|8a8d80|dcd8cc|d Wx w wx|r 0 20 w
5422|s|ecd98c|f2ecd0|6a3034|4a3430|C wx d wx|r 25 62 w
5421|s|cfcfca|ecebe6|6a7a8a|ecebe6|wx d wx|r 0 45 w
5420|s|b09a7c|e2d6bc|9ab0b8|dfe4e4|wx d wx w|r 0 50 w
5419|s|e2dec2|eeead4|3a4a58|3f4a44|w d d wx|r 0 62 w
9920|b|8f4a40|e2dcd0|-|5a7088|d d w w|a
9919|t|c2a07c|e2d4b8|-|3a2f28|W W D W W/W W W W|-
9914|b|6f4038|d2c4a0|-|3a2a24|w D W|r 25 70 w
9917|s|c9cccf|eeeeea|5a6068|c98a3a|Wx d Wx|r 0 100 w
9916|s|d9cb8c|efece0|-|6a3428|W d W|g
9912|s|e2e2de|efeee8|3a5a4c|4a2f28|P T d wx|r 40 62 w
7826|t|e2ddcf|e8e4d8|-|5a3a30|C P w d W|a
7838|t|e6dcc0|5a3a30|-|5a3a30|T w W T|-
7843|s|e2e4e6|f0f0ee|2a2c30|2a2c30|wx wx d wx wx|c
7841|b|8f5a44|d8cbb0|-|4a3a34|w P d T|a
6586|p|a5a49c|e6e4da|3a3c3c|5a4a40|wx Px d wx|g
11052|b|7a4a3e|e6e0d2|-|4a5a50|W W d d d W W/W W W W W W W|a
11062|s|dcd4cc|ece6de|5a3a38|5a3a34|wx d wx|r 0 100 w
11061|b|8f4a38|b5bdb8|-|3a3a3a|_ W d P|-
11057|s|d9b98a|ece4d0|3a4a40|4a4038|w d w w w d w|r 0 100 w
11060|s|dfe4ec|eef0f2|3a4048|4a3a34|w d w/wx w wx|r 0 100 w
11059|b|a0583f|dcd6ca|-|4a4a4a|w D P D/w w w|-
11066|b|7f4a44|d2d0cc|-|c9ccd0|w w d/w w w|s
11068|b|b0694a|f0ede2|-|e8e6da|G d W W|a
11065|s|e4e4e2|efefec|3a5a44|e6e6e2|w d Px|-
11024|s|e4e0dc|efece6|8a3a24|3a3a3a|Wx d wx|r 0 100 w
11023|s|e8e6e2|f0eeea|-|3a3034|W d w|r 0 100 p
11020|s|e6e2da|efece4|-|3f5a78|w d w w|r 0 62 w
11021|s|e6e4e0|efeeea|-|e2ded6|w w d W|r 0 62 w
11050|p|dedad0|efece4|-|c98a4a|_ W D _|r 30 65 w
10144|b|a07458|c9c2b2|-|e6e6e2|P P d|-
10024|b|7a4a48|e6e8ea|-|e6e6e2|T D W C|r 30 65 p
5434|s|c2bdb0|e8e6da|-|5a4a40|w w d W|-
6389|s|a3b098|eceee4|-|3a3a38|w d W|r 45 100 w
5428|b|7a4a3c|dcd8cc|-|3a302a|C w W d w|-
6616|b|9a5a46|f0ede2|2f3a3c|3a3a3a|wx wx d wx wx/wx wx d wx wx|g
6607|b|9a5a46|f2f0ea|33404a|f0efe8|wx wx d wx wx|r 0 100 w
7585|s|dedcd2|f0efe8|-|5a3024|w w d w|r 0 70 b
7586|s|8f9484|e8e6da|-|e2ded0|w w d w|s
7584|s|4a5648|d8dad2|-|2a2e30|w wx d wx wx|-
7592|s|eed98a|f2eed8|5a3a34|4a3430|Wx d wx|r 45 100 p
7583|b|8a4a3a|e8e4da|-|3a302a|w d w w|-
7588|s|e4e6e4|f0f0ee|33383c|5a3428|wx w d wx wx|r 35 100 b
7582|s|e2dfd2|eeece2|4a7a70|5a3028|wx d wx|g
7587|p|7f7a74|d8d6d0|-|a5202a|w d W|a
7580|s|8f8c88|eeeeea|-|e2e2de|W d w|r 50 100 b
`;
// Row: building | wall (s siding, b brick, p painted brick, t stucco, k stone) | wall, trim, shutter and door colours | the front from left to right, upper floor after a slash | porch.
//   w window · W pair · T three · P picture window · x shutters · d door · D double door · G garage · C carport · _ blank wall
//   porch: r from to post (under the main roof, in hundredths of the width) · g small gabled porch · s hood · a arched entry · c tall columns
//   posts: w square · v thin with a rail · b on brick piers · p brick · i iron · n square with a rail
const HSE = new Map(), HTPL = [], HD = new Map(), HMAT = { s: ['siding', 'sd'], b: ['ranch', 'br'], p: ['stucco', 'pb'], t: ['stucco', 'st'], k: ['stone', 'sn'] };
for (const l of HOUSES.trim().split('\n')) { const [i, m, w, t, x, d, lay, po] = l.split('|'); const h = { m, w, t, x: x === '-' ? '' : x, d, lay: lay.split('/').map(s => s.trim().split(/\s+/)), po: po.split(' ') }; HTPL.push(h); HSE.set(+i, h); }
// The pictures are 10 to 18 years old. Where the scan shows a tall or flat-roofed building now, or a business the map names, the photographed house is gone and the row only serves as a pattern.
for (const i of [...HSE.keys()]) { const flat = D.bt[i] === 2; if (D.bnm[i] || D.bk[i] === 4 || D.bk[i] === 5 || flat && (D.pph[PO[i] * 2 + 1] / 5 > 7 || ![11039,7877,11061,11059,10144,10002,9998,8984,8948].includes(i) && HSE.get(i).m !== 't')) HSE.delete(i); }
const HCELL = { w: [1, .95], W: [1.4, 1.85], T: [1.9, 2.7], P: [1.6, 2.1], d: [1.05, 1], D: [1.4, 1.65], G: [1.9, 2.75], C: [2.1, 3.4], _: [1, 0] };
const HGLASS = ['1x2', '1x2', '2x4', '3x4', '2x2'];
// Which look a house gets: its own when it was photographed, otherwise colours and front picked from the table.
function homeSpec(i, L) {
  const own = HSE.get(i); if (own) return own; const R = seeded(i * 5147 + 91), old = hyp(BB[i * 4] + 200, BB[i * 4 + 1]) < 2600, brick = R() < (old ? .24 : .6), pick = f => { let b = null, bs = 1e9; for (let t = 0; t < 14; t++) { const h = HTPL[R() * HTPL.length | 0], s = f(h) + R() * .6; if (s < bs) { bs = s; b = h; } } return b; };
  const col = pick(h => (h.m === 'b') === brick ? h.m === 'k' ? 2 : 0 : 5), lay = pick(h => { const c = h.lay[0]; let n = 0; for (const q of c) n += HCELL[q[0]][0]; return Math.abs(L / n - 2.7) + (h.po[0] === 'c' ? 4 : 0) + (h.lay[0].filter(q => q[0] === 'd' || q[0] === 'D').length > 1 ? 1.2 : 0); });
  const po = lay.po.slice(); if (col.m === 'b' && po[3] === 'b' && R() < .5) po[3] = 'p'; return { m: col.m, w: col.w, t: col.t, x: col.x || (brick && R() < .4 ? '2f3438' : ''), d: col.d, lay: lay.lay, po };
}
// Lay the front out over every wall that faces the street. Gives back which walls are drawn here and which side walls stop short at a porch.
function homePlan(i, H) {
  if (HD.has(i)) return HD.get(i); const fw = frontOf(i), m0 = wallMid(i, fw), n = BO[i + 1] - BO[i], tx = m0.nz, tz = -m0.nx, S = []; let lo = 1e9, hi = -1e9;
  for (let k = 0; k < n; k++) { const m = wallMid(i, k); if (m.l < 1.3 || m.nx * m0.nx + m.nz * m0.nz < .9) continue; const d = (m.x - m0.x) * m0.nx + (m.z - m0.z) * m0.nz; if (d < -6.5 || d > 9) continue; const a = (m.x1 - m0.x) * tx + (m.z1 - m0.z) * tz; if (S.some(q => a < q.a + q.m.l - .4 && a + m.l > q.a + .4 && q.d > d)) continue; S.push({ k, m, a, d }); lo = Math.min(lo, a); hi = Math.max(hi, a + m.l); }
  const L = hi - lo, h = homeSpec(i, L), two = H > 4.7, cells = [], P = { h, walls: new Map(), cut: new Map(), door: null, car: null, two, H };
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
const hq = v => v.toFixed(1);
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
  const h = P.h, R = (i * 7 + 3) % HGLASS.length, mm = HMAT[h.m][1], gm = FMAT[mm], c = fcol(gm, h.w), tc = fcol('trim', h.t), bot = y0 - ref, HP = P.two ? Math.min(H - 2.3, H * .5) : H, U = [[0, 0], [1, 0], [1, 1], [0, 1]], arch = h.po[0] === 'a' || h.po[4] === 'a';
  for (const W of P.walls.values()) {
    const m = W.m, F = new Front(G, SG, m.x1, m.z1, m.nz, -m.nx, ref), u = { w: 1, m: mm, c: h.w, t: h.t, gab: 1, par: 0 }, run = (a, b, o) => { if (b - a > .05) realFront(F, a, b - a, { ...u, o: homeOpen(h, W.lo.filter(q => { const x = (q.a + q.b) / 2; return x > a && x < b; }), a, b - a, HP, HP, 0, R, arch && o > 0) }, HP, o, bot); };
    let p = 0; for (const r of W.rec) { run(p, r[0], .05); run(r[0], r[1], -r[2]); p = r[1]; } run(p, m.l, .05);
    if (P.two) realFront(F, 0, m.l, { ...u, o: homeOpen(h, W.up, 0, m.l, H - HP, H, HP, R) }, H, .05, HP);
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
      if ((t === 'v' || t === 'n' || t === 'b' && i % 2) && !car) { const e = [a + .05, ...xs, b - .05]; for (let j = 0; j + 1 < e.length; j++) { const x0 = e[j], x1 = e[j + 1]; if (x1 - x0 < .5 || dx > x0 && dx < x1) continue; F.b('trim', x0, x1, .82, .88, -.13, -.07, tc, 1); F.b('trim', x0, x1, .14, .19, -.12, -.08, tc, 1); for (let x = x0 + .1; x < x1; x += LITE ? .3 : .16) { F.q('trim', x, x + .035, .16, .84, -.09, tc); } } }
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
