// Effects: hand-drawn particle atlas, blood, severed pieces, gut ropes, weather.
import * as G from './gl.js';
import { V, VH, sAt } from './gl.js';
export const R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0], clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
export const C = {}; // atlas cells
let T, K = 1280;
export const W = { hz: 480, gib: null, gibR: {}, st: null, snd: () => { } };

export function buildAtlas() {
  const c = document.createElement('canvas'); c.width = c.height = K; const g = c.getContext('2d'); let cx = 0, cy = 0, rowH = 0;
  const cell = (n, w, h, f) => { if (cx + w > K) { cx = 0; cy += rowH + 2; rowH = 0; } C[n] = [cx + 1, cy + 1, w - 2, h - 2]; g.save(); g.beginPath(); g.rect(cx, cy, w, h); g.clip(); g.translate(cx + w / 2, cy + h / 2); f(g, w / 2, h / 2); g.restore(); cx += w + 2; rowH = Math.max(rowH, h); if (cy + h > K) console.error('atlas full', n); };
  const rad = (r, st) => { const q = g.createRadialGradient(0, 0, 0, 0, 0, r); st.forEach(([a, b]) => q.addColorStop(a, b)); return q; };
  let sd = 7; const rn = (a, b) => { sd = (sd * 16807) % 2147483647; return a + (sd / 2147483647) * (b - a); };
  cell('glow', 128, 128, (g, r) => { g.fillStyle = rad(r, [[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.55)'], [.6, 'rgba(255,255,255,.14)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-r, -r, 2 * r, 2 * r); });
  const blob = (path, dark = '#260002', mid = '#6e0107', hi = '#a30a10') => { const q = g.createLinearGradient(0, -50, 10, 50); q.addColorStop(0, hi); q.addColorStop(.45, mid); q.addColorStop(1, dark); g.fillStyle = q; path(); g.fill(); };
  cell('drop', 64, 64, () => { blob(() => { g.beginPath(); g.arc(0, 0, 26, 0, TAU); }); g.fillStyle = 'rgba(255,215,205,.85)'; g.beginPath(); g.ellipse(-8, -11, 7, 4, -.6, 0, TAU); g.fill(); });
  cell('tear', 128, 48, () => { blob(() => { g.beginPath(); g.moveTo(-60, 0); g.quadraticCurveTo(10, -16, 42, -15); g.arc(42, 0, 15, -Math.PI / 2, Math.PI / 2); g.quadraticCurveTo(10, 16, -60, 0); }); g.fillStyle = 'rgba(255,215,205,.8)'; g.beginPath(); g.ellipse(40, -6, 9, 3, 0, 0, TAU); g.fill(); });
  for (let k = 0; k < 4; k++) cell('splat' + k, 200, 200, () => {
    const pts = []; const n = 22; for (let i = 0; i < n; i++) pts.push(rn(34, 44) + (rn(0, 1) > .8 ? rn(14, 40) : 0));
    const q = pts.map((r, i) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r]); const path = () => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = q[i % n], b = q[(i + 1) % n], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (!i) g.moveTo(m[0], m[1]); else g.quadraticCurveTo(a[0], a[1], m[0], m[1]); } g.closePath(); };
    blob(path); for (let i = 0; i < 26; i++) { const a = rn(0, TAU), d = rn(50, 94), r = rn(1.5, 8) * (1.3 - d / 110); blob(() => { g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * 1.8, r, a, 0, TAU); }); }
    g.save(); path(); g.clip(); g.strokeStyle = 'rgba(255,190,180,.35)'; g.lineWidth = 3; g.translate(3, 4); path(); g.stroke(); g.restore();
    g.fillStyle = 'rgba(255,205,195,.34)'; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(rn(-22, 16), rn(-26, 8), rn(3, 9), rn(1.5, 4), -.5, 0, TAU); g.fill(); }
  });
  // blood on the camera glass: a thin film, dark at the rim, with runs
  for (let k = 0; k < 4; k++) cell('lens' + k, 220, 260, () => {
    const B = []; for (let i = 0; i < 9; i++) { const a = rn(0, TAU), d = rn(0, 30); B.push([Math.cos(a) * d, Math.sin(a) * d - 22, rn(14, 34)]); } for (let i = 0; i < 30; i++) { const a = rn(0, TAU), d = 40 + 62 * rn(0, 1) * rn(.3, 1); B.push([Math.cos(a) * d, Math.sin(a) * d - 22, rn(1.5, 8) * (1.35 - d / 110)]); }
    const runs = [0, 1, 2].slice(0, 1 + k % 3).map(i => [rn(-34, 34), rn(50, 104), rn(3, 6)]);
    const shape = (o) => { g.beginPath(); for (const [x, y, r] of B) if (r > o) { g.moveTo(x + r - o, y); g.arc(x, y, r - o, 0, TAU); } for (const [x, l, w] of runs) if (w > o) { g.moveTo(x - w + o, -20); g.lineTo(x - (w - o) * .55, l); g.arc(x, l, w - o * .7, Math.PI * .9, Math.PI * .1, true); g.lineTo(x + w - o, -20); } };
    g.fillStyle = 'rgba(52,0,3,.95)'; shape(0); g.fill(); g.globalCompositeOperation = 'source-atop'; g.filter = 'blur(3px)'; g.fillStyle = 'rgba(122,6,10,.9)'; shape(4); g.fill(); g.fillStyle = 'rgba(158,16,18,.55)'; shape(11); g.fill(); g.filter = 'none'; g.globalCompositeOperation = 'source-over';
  });
  for (let k = 0; k < 4; k++) cell('pool' + k, 128, 128, () => { // amount maps for the liquid floor
    if (!k) { g.fillStyle = rad(62, [[0, 'rgba(255,255,255,1)'], [.45, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-64, -64, 128, 128); return; }
    for (let i = 0; i < 26; i++) { const a = rn(0, TAU), d = i < 6 ? rn(0, 16) : rn(14, 54), r = i < 6 ? rn(18, 28) : rn(3, 12) * (1.25 - d / 70); g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(a); g.scale(1.7, 1); g.fillStyle = rad(r, [[0, 'rgba(255,255,255,.95)'], [.6, 'rgba(255,255,255,.6)'], [1, 'rgba(255,255,255,0)']]); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill(); g.restore(); }
  });
  cell('smoke', 128, 128, () => { for (let i = 0; i < 18; i++) { g.save(); g.translate(rn(-28, 28), rn(-28, 28)); g.fillStyle = rad(34, [[0, 'rgba(255,255,255,.16)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-36, -36, 72, 72); g.restore(); } });
  cell('ring', 128, 128, () => { g.fillStyle = rad(62, [[0, 'rgba(255,255,255,0)'], [.7, 'rgba(255,255,255,0)'], [.88, 'rgba(255,255,255,1)'], [1, 'rgba(255,255,255,0)']]); g.fillRect(-64, -64, 128, 128); });
  cell('spark', 128, 16, () => { const q = g.createLinearGradient(-62, 0, 62, 0); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.85, '#fff'); q.addColorStop(1, 'rgba(255,255,255,.2)'); g.fillStyle = q; g.beginPath(); g.moveTo(-62, 0); g.lineTo(50, -4); g.lineTo(62, 0); g.lineTo(50, 4); g.fill(); });
  cell('star', 128, 128, () => { g.fillStyle = rad(60, [[0, '#fff'], [.3, 'rgba(255,255,255,.7)'], [1, 'rgba(255,255,255,0)']]); g.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, r = i % 2 ? 11 : rn(34, 62); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); });
  cell('arc', 256, 256, () => { for (let i = 0; i < 26; i++) { const t = i / 26; g.strokeStyle = `rgba(255,255,255,${(.05 + t * t * .32).toFixed(3)})`; g.lineWidth = 2.2; g.beginPath(); g.arc(-34 + t * 34, 0, 82 + t * 40, -1.25 + (1 - t) * .5, 1.25 - (1 - t) * .5); g.stroke(); } });
  const leaf = (n, a, b) => cell(n, 48, 48, () => { g.fillStyle = a; g.beginPath(); g.moveTo(-21, 3); g.quadraticCurveTo(-4, -17, 21, -2); g.quadraticCurveTo(-2, 16, -21, 3); g.fill(); g.strokeStyle = b; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-21, 3); g.lineTo(18, -1); g.stroke(); });
  leaf('leaf', '#b32a14', '#5e1008'); leaf('leaf2', '#d2691a', '#7a3008');
  cell('shard', 64, 64, () => { const q = g.createLinearGradient(-20, -20, 20, 20); q.addColorStop(0, '#f4fdff'); q.addColorStop(.5, '#8fc8ec'); q.addColorStop(1, '#3a78ac'); g.fillStyle = q; g.beginPath(); g.moveTo(-4, -30); g.lineTo(14, -6); g.lineTo(5, 29); g.lineTo(-13, 4); g.fill(); g.strokeStyle = 'rgba(255,255,255,.8)'; g.stroke(); });
  cell('rock', 64, 64, () => { g.fillStyle = '#6b6259'; g.beginPath(); g.moveTo(-22, -8); g.lineTo(-4, -24); g.lineTo(20, -12); g.lineTo(23, 12); g.lineTo(2, 24); g.lineTo(-20, 14); g.fill(); g.fillStyle = '#95897c'; g.beginPath(); g.moveTo(-22, -8); g.lineTo(-4, -24); g.lineTo(20, -12); g.lineTo(-2, -2); g.fill(); });
  cell('crackd', 256, 96, () => { g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 11; i++) { let x = 0, y = 0, a = i / 11 * TAU + rn(-.2, .2); g.lineWidth = 5; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(x, y); a += rn(-.45, .45); x += Math.cos(a) * 19; y += Math.sin(a) * 7; g.lineTo(x, y); g.stroke(); g.lineWidth *= .72; } } });
  cell('thorn', 96, 24, () => { const q = g.createLinearGradient(-44, 0, 44, 0); q.addColorStop(0, '#141a0c'); q.addColorStop(1, '#8d9a68'); g.fillStyle = q; g.beginPath(); g.moveTo(-44, -5); g.lineTo(45, 0); g.lineTo(-44, 6); g.fill(); });
  cell('knife', 112, 28, () => { const q = g.createLinearGradient(0, -8, 0, 8); q.addColorStop(0, '#f7fbff'); q.addColorStop(.5, '#8b97a3'); q.addColorStop(1, '#3d444c'); g.fillStyle = q; g.beginPath(); g.moveTo(-12, -7); g.lineTo(34, -7); g.lineTo(53, 0); g.lineTo(34, 6); g.lineTo(-12, 6); g.fill(); g.fillStyle = '#2c1a10'; g.fillRect(-50, -5, 38, 9); g.fillStyle = '#9b1c1c'; g.fillRect(-16, -9, 5, 17); });
  cell('axe', 112, 64, () => { g.fillStyle = '#4a2f1b'; g.fillRect(-52, -4, 96, 8); const q = g.createLinearGradient(0, -8, 0, 30); q.addColorStop(0, '#5d5a55'); q.addColorStop(1, '#d9dde0'); g.fillStyle = q; g.beginPath(); g.moveTo(24, -9); g.lineTo(44, -9); g.lineTo(50, 28); g.quadraticCurveTo(34, 33, 16, 27); g.fill(); });
  cell('boulder', 160, 150, () => { g.fillStyle = rad(75, [[0, '#8d857b'], [1, '#3a332e']]); g.beginPath(); for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, r = rn(56, 72); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(${rn(0, 1) > .5 ? '200,190,175' : '20,16,12'},.16)`; g.beginPath(); g.ellipse(rn(-45, 45), rn(-45, 45), rn(4, 18), rn(2, 8), rn(0, 3), 0, TAU); g.fill(); } });
  for (let k = 0; k < 2; k++) cell('bird' + k, 80, 72, () => { g.fillStyle = '#b9b3a6'; g.beginPath(); g.ellipse(0, 6, 21, 13, -.25, 0, TAU); g.fill(); g.fillStyle = '#eee9dc'; g.beginPath(); g.ellipse(5, 10, 13, 8, -.2, 0, TAU); g.fill(); g.fillStyle = '#eee'; g.beginPath(); g.arc(19, -3, 9, 0, TAU); g.fill(); g.fillStyle = '#17171a'; g.beginPath(); g.arc(19, -5, 9.5, Math.PI * .98, TAU * 1.02); g.fill(); g.beginPath(); g.arc(20, 3, 5, 0, Math.PI); g.fill(); g.beginPath(); g.moveTo(27, -3); g.lineTo(34, 0); g.lineTo(27, 1); g.fill(); g.fillStyle = '#6d6a68'; g.beginPath(); if (k) { g.moveTo(-10, 2); g.quadraticCurveTo(-22, -34, 6, -30); g.lineTo(10, 0); } else { g.moveTo(-10, 4); g.quadraticCurveTo(-20, 32, 4, 32); g.lineTo(10, 6); } g.fill(); g.fillRect(-36, 4, 20, 6); });
  cell('sprig', 128, 128, () => { g.strokeStyle = '#7a1414'; g.lineWidth = 4; g.beginPath(); g.moveTo(-6, 56); g.quadraticCurveTo(6, 10, 0, -44); g.stroke(); for (let i = 0; i < 7; i++) { const y = 40 - i * 14, s = i % 2 ? 1 : -1; g.save(); g.translate(1, y); g.rotate(s * .9 - Math.PI / 2 + (s > 0 ? .2 : -.2)); const q = g.createLinearGradient(0, 0, 44, 0); q.addColorStop(0, '#5a0a10'); q.addColorStop(1, '#ff4a3a'); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(22, -15, 48, 0); g.quadraticCurveTo(22, 15, 0, 0); g.fill(); g.restore(); } g.fillStyle = '#ffb3a0'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(Math.cos(i * 1.26) * 9, -48 + Math.sin(i * 1.26) * 8, 5, 0, TAU); g.fill(); } });
  cell('flame', 96, 128, () => { for (let i = 0; i < 14; i++) { const t = i / 14; g.save(); g.translate(0, 30 - t * 6); g.scale(1 - t * .6, 1 - t * .45); g.fillStyle = `rgba(255,${60 + t * 170 | 0},${t * 90 | 0},.2)`; g.beginPath(); g.moveTo(0, -92); g.bezierCurveTo(10, -50, 40, -20, 30, 12); g.quadraticCurveTo(0, 40, -30, 12); g.bezierCurveTo(-38, -22, -8, -40, 0, -92); g.fill(); g.restore(); } });
  T = G.mkTex(c, { pre: true }); C._t = T; return T;
}

// ---------- particles ----------
export const parts = [], decals = [], lens = [], pieces = [], ropes = [], pools = [], shows = []; const MAXP = 950;
// kinds: b blood, g gib, s soft/additive, o ordinary sprite
export const sx = (wx, z) => V.W / 2 + (wx - V.cam) * sAt(z, W.hz);
export function P(o) { if (parts.length >= MAXP) { if (o.k === 'b' || Math.random() < .5) return; parts.shift(); } parts.push(Object.assign({ x: 0, z: 550, h: 0, vx: 0, vz: 0, vh: 0, g: 1500, r: 0, vr: 0, s: 10, s1: null, life: 2, t: 0, c: 'glow', col: [1, 1, 1], a: 1, add: 0, drag: 0 }, o)); }
export function decal(x, z, size, amt, c, rot, asp) { decals.push([x, z, size, size * (asp || 1), rot === undefined ? R(0, TAU) : rot, amt, C[c || 'pool' + (1 + Math.random() * 3 | 0)]]); }
export const GORE = { k: 1 };
// directional blood: dir -1..1, up speed, amount
export function blood(x, z, h, dir, n, o = {}) {
  n = n * 1.5 * GORE.k | 0; const sp = o.sp || 420, up = o.up === undefined ? 260 : o.up;
  for (let i = 0; i < n; i++) { const q = Math.random(), v = sp * (.15 + q * q * 1.25); P({ k: 'b', c: 'drop', x: x + R(-8, 8), z: z + R(-9, 9), h: h + R(-10, 10), vx: dir * v + R(-90, 90) * (o.spr || 1), vh: up * R(.1, 1.35) + R(-60, 90), vz: R(-50, 50) * (o.spr || 1), s: (Math.random() < .16 ? R(9, 15) : R(3.5, 9)) * (1.6 - q) * (o.s || 1), life: 3 }); }
  if (n > 8) for (let i = 0; i < 2 + n / 14; i++) P({ k: 's', c: 'smoke', x: x + dir * R(0, 30), z: z + 2, h: h + R(-14, 14), vx: dir * R(60, 260), vh: R(0, 90), g: 160, s: R(36, 70), s1: R(110, 190), life: R(.2, .42), col: [.3, .004, .008], a: .5, drag: 3 });
  if (n > 16 && Math.random() < .5 * GORE.k) lensBlood(1, o.lens || .5);
}
export function lensBlood(n, s = 1) { for (let i = 0; i < n; i++) { if (lens.length > 16) lens.shift(); lens.push({ x: Math.random() < .5 ? R(0, V.W * .26) : R(V.W * .74, V.W), y: R(30, 600), s: R(50, 190) * s, r: R(-.35, .35), c: 'lens' + (Math.random() * 4 | 0), t: 0, life: R(1.6, 3.4), vy: R(2, 16) }); } }
export function gib(name, x, z, h, o = {}) { const r = W.gibR[name]; if (!r) return; const s = o.s || 1; const b = { k: 'g', c: name, x, z, h, vx: R(-260, 260), vh: R(220, 620), vz: R(-70, 70), vr: R(-11, 11), r: R(0, TAU), s: s * .62, life: 60, t: 0, g: 1500, bl: R(.2, .8), n: 0, ...o }; b.s = s * .62; parts.push(b); return b; }
export function gibs(x, z, h, n, o = {}) { const L = ['chunk1', 'chunk2', 'chunk3', 'clot', 'shard1', 'shard2', 'chunk1', 'chunk3']; for (let i = 0; i < n * GORE.k; i++) gib(pick(L), x + R(-20, 20), z + R(-12, 12), h + R(-30, 30), { s: R(.45, 1.05), ...(o.dir ? { vx: o.dir * R(40, 460) + R(-120, 120) } : {}) }); }
export function dust(x, z, n = 6, col = [.45, .33, .26], sc = 1) { for (let i = 0; i < n; i++) P({ k: 's', c: 'smoke', x: x + R(-26, 26) * sc, z: z + 4, h: R(0, 12), vx: R(-130, 130) * sc, vh: R(10, 90), g: 30, s: R(24, 50) * sc, s1: R(90, 160) * sc, life: R(.35, .75), col, a: .5, drag: 3 }); }
export function sparks(x, z, h, dir, n, col = [1, .75, .35]) { for (let i = 0; i < n; i++) P({ k: 'l', c: 'spark', x, z: z + 5, h, vx: dir * R(60, 640) + R(-160, 160), vh: R(-120, 460), s: R(30, 80), life: R(.16, .5), col, add: 1, g: 1100 }); P({ k: 's', c: 'star', x, z: z + 5, h, g: 0, s: 130, s1: 40, life: .11, col, add: 1, r: R(0, 6) }); }
export function flash(x, z, h, s, col, life = .14, c = 'glow') { P({ k: 's', c, x, z: z + 6, h, g: 0, s, s1: s * 1.5, life, col, add: 1, r: R(0, 6) }); }
export function ringFx(x, z, s, col, life = .4) { P({ k: 'f', c: 'ring', x, z, h: 1, g: 0, s: s * .2, s1: s, life, col, add: 1 }); }
export function crackFx(x, z, s, col = [0, 0, 0], life = 5) { P({ k: 'f', c: 'crackd', x, z, h: 1, g: 0, s, s1: s, life, col, a: .8, hold: 1 }); }

// ---------- severed pieces of a sprite ----------
const occ = new Map();
function grid(sh, i) { const k = sh.name + i; let g = occ.get(k); if (g) return g; const f = sh.f[i], w = Math.ceil(f[2] / 16), h = Math.ceil(f[3] / 16), b = atob(sh.m[i]); g = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = y * w + x; if (b.charCodeAt(n >> 3) & (128 >> (n & 7))) g.push([x * 16 + 8, y * 16 + 8]); } occ.set(k, g); return g; }
export function shape(sh, i, planes) { const g = grid(sh, i).filter(p => planes.every(q => q[0] * p[0] + q[1] * p[1] > q[2])); if (!g.length) return null; let x = 0, y = 0, a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of g) { x += p[0]; y += p[1]; a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return { n: g.length, cx: x / g.length, cy: y / g.length, x0: a - 8, x1: b + 8, y0: c - 8, y1: d + 8, g }; }
// e: {sh,i,x,z,h,dir,soak,...look}; make one flying piece
export function piece(e, planes, o = {}) {
  const f = e.sh.f[e.i], s = e.sh.s * (e.sc || 1), q = shape(e.sh, e.i, planes); if (!q || q.n < 3) return null;
  const lx = (q.cx - f[4]) * e.dir * s, lh = (f[3] + f[5] - q.cy) * s;
  const p = { sh: e.sh, i: e.i, dir: e.dir, planes, px: q.cx, py: q.cy, x: e.x + lx, z: e.z, h: (e.h || 0) + lh, w2: (q.x1 - q.x0) / 2 * s, h2: (q.y1 - q.y0) / 2 * s, rot: 0, vx: 0, vh: 0, vz: 0, vr: 0, t: 0, soak: Math.max(.35, e.soak || 0), seed: e.seed || 0, tint: e.tint, freeze: e.freeze || 0, char: e.char || 0, n: q.n, bl: 1, sc: e.sc || 1, st: 'fly', delay: 0, drip: 0, ...o };
  pieces.push(p); let live = 0; for (const a of pieces) live++; if (live > 46) { const k = pieces.findIndex(a => a.st === 'rest'); if (k >= 0) pieces.splice(k, 1); } return p;
}
export function lp(p, x, y) { const s = p.sh.s * p.sc, a = (x - p.px) * p.dir * s, b = (y - p.py) * s, c = Math.cos(p.rot), n = Math.sin(p.rot); return { x: p.x + a * c - b * n, h: p.h - (a * n + b * c) }; }
// recursive random cuts
export function shatter(e, n, o = {}) {
  const base = e.planes || []; let L = [{ pl: base, q: shape(e.sh, e.i, base) }]; let guard = 0;
  while (L.length < n && guard++ < 60) { L.sort((a, b) => b.q.n - a.q.n); const c = L.find(q => q.pl.length < 4); if (!c) break; const a = R(0, TAU), nx = Math.cos(a), ny = Math.sin(a), d = nx * c.q.cx + ny * c.q.cy + R(-14, 14), A = [...c.pl, [nx, ny, d, 1]], B = [...c.pl, [-nx, -ny, -d, 1]], qa = shape(e.sh, e.i, A), qb = shape(e.sh, e.i, B); if (!qa || !qb || qa.n < 3 || qb.n < 3) continue; L.splice(L.indexOf(c), 1, { pl: A, q: qa }, { pl: B, q: qb }); }
  const mid = shape(e.sh, e.i, base), out = []; for (const c of L) { const dx = (c.q.cx - mid.cx) * e.dir * e.sh.s, dy = (mid.cy - c.q.cy) * e.sh.s, k = o.k || 1; out.push(piece(e, c.pl, { vx: dx * R(2.2, 4.6) * k + (o.dir || 0) * R(80, 330), vh: dy * R(1.5, 3.4) * k + R(160, 460) * k, vz: R(-60, 60), vr: R(-9, 9), ...(o.p || {}) })); } return out;
}
export function rope(a, b, n, seg, w = 17, o = {}) { const r = { pts: [], a, b, seg, w, t: 0, z: o.z || 560, life: o.life || 60, ...o }; const A = a(), B = b ? b() : A; for (let i = 0; i < n; i++) { const t = i / (n - 1); r.pts.push({ x: lerp(A.x, B.x, t) + R(-3, 3), h: lerp(A.h, B.h, t) + R(-3, 3), px: 0, ph: 0 }); } for (const p of r.pts) { p.px = p.x; p.ph = p.h; } ropes.push(r); if (ropes.length > 9) ropes.shift(); return r; }

export function pool(x, z, size, rate = 1) { pools.push({ x, z, size, r: 0, t: 0, rate }); }
export function show(fn, dur) { shows.push({ fn, t: 0, dur }); } // emitter called with (t,dt)

export function clearFx() { for (const a of [parts, decals, lens, pieces, ropes, pools, shows]) a.length = 0; }

const soft = n => W.snd(n, .5);
export function step(dt) {
  for (let i = shows.length; i--;) { const s = shows[i]; s.t += dt; if (s.fn(s.t, dt) === false || s.t > s.dur) shows.splice(i, 1); }
  for (let i = pools.length; i--;) { const p = pools[i]; p.t += dt; p.a = (p.a || 0) + dt; if (p.a > .07) { p.a = 0; p.r += 8.5 * p.rate; const r = Math.min(p.r, p.size); decal(p.x + R(-r, r) * .55, p.z + R(-r, r) * .2, R(.6, 1.05) * r + 18, .15, 'pool0'); } if (p.t > 3.2 / p.rate) pools.splice(i, 1); }
  for (let i = parts.length; i--;) {
    const p = parts[i]; p.t += dt; if (p.t > p.life) { parts.splice(i, 1); continue; }
    if (p.st) { continue; }
    p.vh -= p.g * dt; if (p.k === 'g' && p.g === undefined) p.g = 1500; if (p.drag) { const d = Math.max(0, 1 - p.drag * dt); p.vx *= d; p.vh *= d; }
    p.x += p.vx * dt; p.h += p.vh * dt; p.z += p.vz * dt; p.r += (p.vr || 0) * dt;
    if (p.k === 'b' && p.h <= 0) { if (Math.random() < .85) decal(p.x, p.z, p.s * R(3, 6.4), R(.3, .7), undefined, Math.atan2(p.vh * .1, p.vx), Math.abs(p.vx) > 200 ? .5 : 1); if (p.s > 7 && Math.random() < .3) P({ k: 'b', c: 'drop', x: p.x, z: p.z, h: 2, vx: p.vx * .3 + R(-50, 50), vh: R(60, 150), s: p.s * .4, life: 1 }); parts.splice(i, 1); continue; }
    if (p.k === 'g') {
      if (p.bl > 0 && Math.random() < dt * 34 * p.bl) P({ k: 'b', c: 'drop', x: p.x, z: p.z, h: p.h, vx: p.vx * .3, vh: p.vh * .3, s: R(3, 6), life: 2 });
      const q = W.gibR[p.c], r = Math.min(q[2], q[3]) * p.s * .42; if (p.h < r && p.vh < 0) { p.h = r; decal(p.x, p.z, q[2] * p.s * R(.8, 1.4), .5); if (p.n++ < 3 && p.vh < -150) { p.vh *= -.28; p.vx *= .55; p.vr *= .5; p.vz *= .4; if (p.n === 1) soft('splat'); } else { p.st = 1; p.t = 0; p.life = 40; const a = q[2] >= q[3] ? 0 : Math.PI / 2; p.r = Math.round((p.r - a) / Math.PI) * Math.PI + a + R(-.2, .2); decal(p.x, p.z, q[2] * p.s * 1.8, .4, 'pool0'); } }
    }
    if (p.wea && p.h < 0) parts.splice(i, 1);
  }
  for (const p of pieces) {
    p.t += dt; if (p.delay > 0) { p.delay -= dt; continue; } if (p.st === 'held' || p.st === 'stand') continue;
    if (p.st === 'cam') { p.k = (p.k || 0) + dt / .62; p.rot += p.vr * dt; if (p.k >= 1) { p.dead = 1; lensBlood(7, 1.5); W.snd('splat', 1); W.shake && W.shake(16); lens.push({ x: p.cx, y: p.cy, s: 330, r: .1, c: 'lens2', t: 0, life: 2.4, vy: 30 }); } continue; }
    if (p.st === 'topple') { p.ta = (p.ta || .12) + dt * (p.ta || .1) * 5.2 + dt * .25; if (p.ta >= 1.12) { p.dead = 1; p.onDown && p.onDown(); } continue; }
    if (p.st === 'rest') { continue; }
    if (p.st === 'slide') { p.x += p.vx * dt; p.h += p.vh * dt; if (p.t > p.until) p.st = 'fly'; continue; }
    p.vh -= 1500 * dt; p.x += p.vx * dt; p.h += p.vh * dt; p.z = clamp(p.z + p.vz * dt, W.hz + 26, 690); p.rot += p.vr * dt;
    if (p.bl > 0) { p.bl -= dt * .35; if (Math.random() < dt * 60 * p.bl) { const c = p.planes.length && pick(p.planes); P({ k: 'b', c: 'drop', x: p.x + R(-12, 12), z: p.z + 2, h: p.h + R(-12, 12), vx: p.vx * .4 + R(-60, 60), vh: p.vh * .3 + R(0, 120), s: R(3, 8), life: 2 }); } }
    const c = Math.abs(Math.cos(p.rot)), s = Math.abs(Math.sin(p.rot)), ext = (p.h2 * c + p.w2 * s) * .62;
    if (p.h < ext) {
      p.h = ext; const tall = p.h2 > p.w2 * 1.15, a = tall ? Math.PI / 2 : 0, tg = Math.round((p.rot - a) / Math.PI) * Math.PI + a;
      if (p.vh < -170) { decal(p.x, p.z, p.w2 * R(1.4, 2.2) + 20, .55); if (p.vh < -320) { W.snd(p.n > 90 ? 'thud' : 'splat', .6); blood(p.x, p.z, 8, 0, 5, { sp: 200, up: 160 }); } p.vh *= -.24; p.vx *= .55; p.vz *= .4; p.vr *= .4; }
      else { p.vh = 0; p.vx *= Math.max(0, 1 - 7 * dt); p.vz = 0; p.vr = 0; p.rot += (tg - p.rot) * Math.min(1, 9 * dt); if (Math.abs(p.vx) > 40 && Math.random() < .4) decal(p.x, p.z, 26, .3); if (Math.abs(tg - p.rot) < .03 && Math.abs(p.vx) < 8) { p.st = 'rest'; p.h = Math.max(6, (tall ? p.w2 : p.h2) * .55); if (!p.freeze) pool(p.x, p.z, clamp(p.w2 * 1.3, 24, 110), 1); } }
    }
  }
  for (let i = pieces.length; i--;) if (pieces[i].dead) pieces.splice(i, 1);
  for (let i = ropes.length; i--;) {
    const r = ropes[i]; r.t += dt; if (r.t > r.life || r.dead) { ropes.splice(i, 1); continue; } if (r.rest) continue; const P0 = r.pts, d2 = dt * dt; let mv = 0;
    for (const p of P0) { const vx = (p.x - p.px) * .985, vh = (p.h - p.ph) * .985; p.px = p.x; p.ph = p.h; p.x += vx; p.h += vh - 1400 * d2; if (p.h < 6) { p.h = 6; p.px = p.x - vx * .4; } mv += Math.abs(vx) + Math.abs(vh); }
    for (let k = 0; k < 9; k++) { for (let j = 1; j < P0.length; j++) { const a = P0[j - 1], b = P0[j], dx = b.x - a.x, dh = b.h - a.h, d = Math.hypot(dx, dh) || 1, f = (d - r.seg) / d * .5; a.x += dx * f; a.h += dh * f; b.x -= dx * f; b.h -= dh * f; } if (r.a) { const A = r.a(); if (A) { P0[0].x = A.x; P0[0].h = Math.max(6, A.h); if (A.z) r.z = A.z; } else r.a = null; } if (r.b) { const B = r.b(); if (B) { const q = P0[P0.length - 1]; q.x = B.x; q.h = Math.max(6, B.h); } else r.b = null; } }
    if (r.b && r.snap) { const n = P0.length - 1, d = Math.hypot(P0[0].x - P0[n].x, P0[0].h - P0[n].h); if (d > r.seg * n * 1.5) { r.b = null; blood(P0[n].x, r.z, P0[n].h, 0, 10); } }
    if (Math.random() < dt * 20) { const q = pick(P0); P({ k: 'b', c: 'drop', x: q.x, z: r.z, h: q.h, vh: 0, s: R(3, 6), life: 2 }); }
    if (r.t > 4 && mv < P0.length * .06) { r.rest = 1; r.a = r.b = null; for (const q of P0) decal(q.x, r.z, 34, .3); }
  }
  for (let i = lens.length; i--;) { const l = lens[i]; l.t += dt; l.y += l.vy * dt; if (l.t > l.life) lens.splice(i, 1); }
}

export function flushDecals() { if (decals.length) { G.drawDecals(decals, T); decals.length = 0; } }
export function drawPart(p) {
  const s = sAt(p.z, W.hz), x = sx(p.x, p.z), y = p.z - p.h * s; if (x < -200 || x > V.W + 200) return; const t = p.t / p.life;
  if (p.k === 'b') { const v = Math.hypot(p.vx, p.vh), l = clamp(v / 150, 1, 7); if (l > 1.5) G.quadT(T, C.tear, x, y, p.s * l * s * 1.5, p.s * s * 1.15, Math.atan2(-p.vh, p.vx), .82, .8, .8, 1); else G.quadT(T, C.drop, x, y, p.s * s * 1.2, p.s * s * 1.2, 0, .82, .8, .8, 1); return; }
  if (p.k === 'g') { const q = W.gibR[p.c]; const a = p.st ? clamp((p.life - p.t) / 2, 0, 1) : 1; const pu = p.pulse ? 1 + Math.sin(p.t * 9) * .07 : 1; if (p.gl) G.quadT(T, C.glow, x, y, 150 * p.s, 150 * p.s, 0, ...p.gl, .8, 1); const c = p.col || [.8, .68, .68]; G.quadT(W.gib, q, x, y, q[2] * p.s * s * pu, q[3] * p.s * s * pu, p.r, c[0], c[1], c[2], a); return; }
  const S = p.s1 === null || p.s1 === undefined ? p.s : lerp(p.s, p.s1, 1 - (1 - t) * (1 - t)), a = p.a * (p.hold ? clamp((1 - t) * 4, 0, 1) : p.wea ? clamp(p.t * 3, 0, 1) * clamp((p.life - p.t) * 2, 0, 1) : 1 - t * t), q = C[p.c];
  if (p.k === 'f') { G.quadT(T, q, x, p.z, S * s, S * s * q[3] / q[2] * (p.c === 'ring' ? .3 : 1), 0, ...p.col, a, p.add); return; }
  if (p.k === 'l') { G.quadT(T, q, x, y, S * s * (1 - t * .6), 7 * s, Math.atan2(-p.vh, p.vx), ...p.col, a, 1); return; }
  G.quadT(T, q, x, y, S * s, S * s * q[3] / q[2], p.r, ...p.col, a, p.add);
}
export function drawRope(r) {
  const s = sAt(r.z, W.hz), q = W.gibR.gutseg, t = W.gib, P0 = r.pts, w = r.w * s; let u = 0; const c = r.col || [.88, .74, .74]; let pv = null;
  for (let i = 0; i < P0.length; i++) {
    const a = P0[Math.max(0, i - 1)], b = P0[Math.min(P0.length - 1, i + 1)], x = sx(P0[i].x, r.z), y = r.z - P0[i].h * s; let dx = sx(b.x, r.z) - sx(a.x, r.z), dy = -(b.h - a.h) * s; const l = Math.hypot(dx, dy) || 1; const bul = 1 + .22 * Math.sin(i * 2.4), nx = -dy / l * w * .5 * bul, ny = dx / l * w * .5 * bul; const cur = [x, y, nx, ny];
    if (pv) { const u0 = (q[0] + 6 + (i % 5) / 5 * (q[2] - 60)) / t.w, u1 = u0 + 42 / t.w, v0 = (q[1] + 1) / t.h, v1 = (q[1] + q[3] - 1) / t.h, k = [...c, 1]; G.tri(t, [[pv[0] - pv[2], pv[1] - pv[3], u0, v0, ...k], [x - nx, y - ny, u1, v0, ...k], [pv[0] + pv[2], pv[1] + pv[3], u0, v1, ...k], [pv[0] + pv[2], pv[1] + pv[3], u0, v1, ...k], [x - nx, y - ny, u1, v0, ...k], [x + nx, y + ny, u1, v1, ...k]]); }
    pv = cur;
  }
}
export function drawLens() { for (const l of lens) { const a = clamp((l.life - l.t) / 1.1, 0, 1) * .93, k = Math.min(1, l.t * 14); G.quadT(T, C[l.c], l.x, l.y, l.s * (.6 + .4 * k), l.s * 1.18 * (.6 + .4 * k) * (1 + l.t * .06), l.r, .58, .6, .6, a, 0, 1); } }
