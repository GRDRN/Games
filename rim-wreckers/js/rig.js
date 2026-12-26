// The puppet rig: painted heads, bodies, hands and shoes joined by rubber-hose limbs that are drawn in code, so every move runs at full frame rate.
import { CH } from './data.js';
const R = Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const hex = h => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255];
const ease = t => t * t * (3 - 2 * t);

// shared drawn-in-code textures: limb profile, joint, shadow, soft glow, ring, white
export function makeFx() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d');
  // limb profile, across y 0..64
  const prof = (y0, h, ink) => { for (let i = 0; i < h; i++) { const v = (i + .5) / h; let l; const e = ink; if (v < e || v > 1 - e) l = 18; else { const q = (v - e) / (1 - 2 * e); l = q < .16 ? 214 : q < .34 ? 255 : q < .68 ? 214 : 150; } x.fillStyle = `rgb(${l},${l},${l})`; x.fillRect(2, y0 + i, 28, 1); } };
  prof(4, 56, .13);
  const disc = (cx, cy, r) => { x.fillStyle = 'rgb(18,18,18)'; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.save(); x.beginPath(); x.arc(cx, cy, r * .74, 0, 7); x.clip(); x.fillStyle = 'rgb(214,214,214)'; x.fillRect(cx - r, cy - r, 2 * r, 2 * r); x.fillStyle = 'rgb(150,150,150)'; x.fillRect(cx - r, cy + r * .28, 2 * r, r); x.restore(); };
  disc(64, 32, 28);
  let g = x.createRadialGradient(160, 64, 0, 160, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(.55, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(98, 2, 124, 124);
  g = x.createRadialGradient(290, 64, 0, 290, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(228, 2, 124, 124);
  x.lineWidth = 9; x.strokeStyle = '#fff'; x.beginPath(); x.arc(420, 64, 52, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(420, 64, 40, 0, 7); x.stroke();
  x.fillStyle = '#fff'; x.fillRect(4, 100, 24, 24);
  x.beginPath(); x.moveTo(40, 80); x.lineTo(88, 80); x.lineTo(64, 122); x.closePath(); x.fillStyle = '#120a1c'; x.fill(); x.beginPath(); x.moveTo(48, 85); x.lineTo(80, 85); x.lineTo(64, 113); x.closePath(); x.fillStyle = '#fff'; x.fill();
  // speed line
  g = x.createLinearGradient(0, 0, 256, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 150); x.lineTo(256, 140); x.lineTo(256, 160); x.fill();
  return c;
}
const F = { limb: [8 / 512, 4 / 256, 24 / 512, 60 / 256], joint: [36 / 512, 4 / 256, 92 / 512, 60 / 256], shadow: [98 / 512, 2 / 256, 222 / 512, 126 / 256], glow: [228 / 512, 2 / 256, 352 / 512, 126 / 256], ring: [362 / 512, 6 / 256, 478 / 512, 122 / 256], white: [10 / 512, 106 / 256, 22 / 512, 118 / 256], arrow: [38 / 512, 78 / 256, 90 / 512, 124 / 256], streak: [0, 139 / 256, 256 / 512, 161 / 256] };
export { F as FX };

// 2D affine helpers, [a b c d e f]
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const ap = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
const rot = (a, x = 0, y = 0) => { const c = Math.cos(a), s = Math.sin(a); return [c, s, -s, c, x, y]; };

export class Rig {
  constructor(id, atlas, tex, fx) {
    this.id = id; const C0 = CH[id], hh0 = atlas[id].p.grin[3] * C0.hs; this.c = { ...C0, leg: C0.leg * 1.16, aw: C0.aw * 1.16, lw: C0.lw * 1.08, arm: Math.max(C0.arm * 1.3, (C0.food ? C0.shN[1] * hh0 + 40 : hh0 * .8 + 30)) }; this.p = atlas[id].p; this.aw = atlas[id].w; this.ah = atlas[id].h; this.tex = tex; this.fx = fx;
    const c = this.c, b = this.p.body, s = this.p.shoe; this.col = hex(c.col); this.lcol = hex(c.legCol || c.col); this.ank = s[3] * c.ss * .86;
    this.hipY = c.leg * .94 + this.ank; this.bh = b[3] * c.ts; this.bw = b[2] * c.ts;
    // height of the shoulders and of the whole figure, in rig pixels
    const h = this.p.grin; this.hh = h[3] * c.hs; this.hw = h[2] * c.hs;
    this.neckY = this.hipY + this.bh * ((c.food ? .6 : .92) - c.neck[1]);
    this.shY = c.food ? this.neckY + this.hh * (c.head[1] - c.shN[1]) : this.hipY + this.bh * (.92 - c.shN[1]);
    this.top = this.neckY + this.hh * c.head[1]; this.k = c.ht / this.top; // feet per rig pixel
    this.reach = c.arm; this.cur = null; this.ph = 0; this.bp = 0; this.t = Math.random() * 9;
  }
  // foot path for a running step: planted foot travels straight back, swinging foot lifts and comes forward
  step(ph, S, lift) {
    ph = ((ph % 1) + 1) % 1; if (ph < .5) { const s = ph * 2; return [S * (1 - 2 * s), s > .8 ? (s - .8) * lift * .8 : 0, s > .7 ? (s - .7) * 95 : -10 * (1 - s)]; }
    const s = (ph - .5) * 2, e = ease(s); return [S * (-1 + 2 * e), Math.sin(s * Math.PI) * lift + (1 - s) * lift * .16, lerp(30, -18, e) + Math.sin(s * Math.PI) * 22];
  }
  // what the body should be doing right now. o: {st, t, speed (ft/s), ball, vy, air, ...}
  pose(o) {
    const c = this.c, H = this.hipY, S = this.shY, A = c.arm, T = this.t, br = Math.sin(T * 3.1), q = { hx: 0, hy: H - 4 + br * 2, lean: 2, head: 0, nx: -A * .55, ny: S - A * .78 + br * 3, nr: 80, no: 0, fx: A * .62, fy: S - A * .74 + br * 3, fr: 80, fo: 0, ax: -this.bw * .2, ay: 0, ar: 0, bx: this.bw * .22, by: 0, br: 0, sx: 1, sy: 1 + br * .008, rot: 0, tw: 1, ex: 'grin', r: 20 };
    const foot = (a, b) => { q.ax = a[0]; q.ay = a[1]; q.ar = a[2]; q.bx = b[0]; q.by = b[1]; q.br = b[2]; }, sp = o.speed || 0, st = o.st, t = o.t || 0;
    const hand = (w, x, y, r, open) => { q[w + 'x'] = x; q[w + 'y'] = y; q[w + 'r'] = r; q[w + 'o'] = open; };
    const running = (st === 'move' || st === 'stampede') && sp > 1.5;
    if (running) {
      const fast = clamp((sp - 10) / 16), stride = lerp(74, 128, fast) * (.7 + .3 * clamp(sp / 9)), lift = lerp(34, 78, fast), u = this.ph, a = this.step(u, stride, lift), b = this.step(u + .5, stride, lift);
      foot(a, b); q.hy = H - 9 - fast * 10 + Math.abs(Math.sin(u * 2 * Math.PI)) * (9 + fast * 9); q.lean = lerp(7, 21, fast) * (o.back ? -.6 : 1); q.head = -q.lean * .55; q.r = 60;
      const sw = Math.cos(u * 2 * Math.PI) * lerp(.55, .95, fast);
      hand('n', A * (-.1 - sw * .85), S - A * (.72 - Math.abs(sw) * .22), 60 - sw * 55, 0); hand('f', A * (.16 + sw * .85), S - A * (.72 - Math.abs(sw) * .22), 60 + sw * 55, 0); q.ex = fast > .5 ? 'mad' : 'grin';
    }
    if (o.guard && !o.ball && st === 'move') { hand('n', A * .5, S - A * .1 + br * 6, 12, 1); hand('f', A * .95, S + A * .28 - br * 6, -22, 1); q.hy -= 10; q.ex = 'mad'; if (!running) { q.ax -= 26; q.bx += 26; } }
    if (o.ball && st === 'move') { // dribble: the near hand rides the ball
      const d = this.bp % 1, hh = S - A * .86, k = Math.pow(Math.abs(2 * d - 1), 1.25); this.bally = lerp(c.hd * 38, hh - 26, k); this.ballx = A * (running ? .92 : .72); q.nx = this.ballx - 26; q.ny = lerp(hh - 34, hh + 6, k); q.nr = lerp(35, 6, k); q.no = 1; hand('f', A * .62, S - A * .5, 10, 1); q.r = 60;
    }
    if (o.ball && st === 'hold') { hand('n', A * .55, S - A * .42, -20, 1); hand('f', A * .86, S - A * .4, -10, 1); }
    if (st === 'shoot') {
      const u = clamp(t / .16), rel = o.rel || 0; q.ex = 'mad'; q.r = 34;
      if (!rel) { hand('n', lerp(A * .5, A * .32, u), lerp(S - A * .2, S + A * .92, u), -64, 1); hand('f', lerp(A * .7, A * .58, u), lerp(S - A * .2, S + A * .9, u), -70, 1); q.lean = -4; q.head = -14; q.hy = H + (u < .5 ? -22 : 2); }
      else { hand('n', A * .74, S + A * .95, 34, 1); hand('f', A * .35, S + A * .7, -50, 1); q.lean = 4; q.head = -16; q.hy = H + 6; q.ex = 'grin'; }
      if (o.air > .05) { q.ax = -this.bw * .22; q.ay = -10; q.ar = 38; q.bx = this.bw * .12; q.by = 6; q.br = 30; q.sy = 1.05; q.sx = .97; } else { q.sy = .9; q.sx = 1.06; }
    }
    if (st === 'pass') { const u = clamp(t / .1); hand('n', A * lerp(.4, 1.12, u), S - A * .12, 0, 1); hand('f', A * lerp(.5, 1.18, u), S - A * .1, 0, 1); q.lean = 12; q.bx = this.bw * .4; q.ax = -this.bw * .35; q.r = 40; q.ex = 'grin'; }
    if (st === 'block') { hand('n', A * .3, S + A * 1.06, -72, 1); hand('f', A * .72, S + A * 1.02, -62, 1); q.ex = 'yell'; q.ax = -this.bw * .3; q.ay = 24; q.ar = 50; q.bx = this.bw * .1; q.by = -4; q.br = 30; q.head = -18; q.sy = 1.09; q.sx = .94; q.r = 34; if (o.air < .05) { q.sy = .86; q.sx = 1.1; } }
    if (st === 'steal') { const u = Math.sin(clamp(t / .3) * Math.PI); hand('n', A * lerp(.2, 1.35, u), S - A * .55, 10, 1); hand('f', A * .5, S - A * .1, -10, 1); q.lean = 10 + 16 * u; q.bx = this.bw * .55; q.ax = -this.bw * .5; q.r = 40; q.hy = H - 26; q.ex = 'mad'; }
    if (st === 'shove') { const u = Math.sin(clamp(t / .34) * Math.PI); hand('n', A * lerp(.1, 1.3, u), S - A * .05, 0, 1); hand('f', A * lerp(.2, 1.36, u), S + A * .04, 0, 1); q.lean = 8 + 20 * u; q.bx = this.bw * .6; q.ax = -this.bw * .5; q.r = 46; q.hy = H - 18; q.ex = 'yell'; }
    if (st === 'dunk' || st === 'oop') {
      const u = clamp(o.u || 0), d = o.dk || 0; q.r = 30; q.ex = 'yell'; q.lean = 10; q.head = -14; q.ax = -this.bw * .5; q.ay = 46; q.ar = 60; q.bx = this.bw * .28; q.by = 74; q.br = 8; q.sy = 1.04;
      if (st === 'oop') { hand('n', A * .5, S + A * .98, -60, 1); hand('f', A * .85, S + A * .92, -50, 1); }
      else if (d === 1) { const a = lerp(-250, 40, ease(clamp((u - .1) / .85))) * R; hand('n', Math.cos(a) * A * 1.05, S - Math.sin(a) * A * 1.05, a / R, 1); hand('f', A * .9, S + A * .1, 0, 1); }
      else if (d === 2) { hand('n', -A * .2, S + A * 1.02, -110, 1); hand('f', A * .3, S + A * 1.0, -80, 1); if (u > .8) { hand('n', A * .8, S + A * .7, -10, 1); hand('f', A * .9, S + A * .6, 0, 1); } }
      else if (u < .72) { hand('n', -A * .55, S + A * .86, -130, 1); hand('f', A * .95, S + A * .15, -10, 1); }
      else { hand('n', A * .9, S + A * .55, 10, 1); hand('f', A * .7, S - A * .3, 30, 1); }
      if (o.spin) q.tw = Math.cos(u * Math.PI * 2 * o.spin); if (o.flip) q.rot = -360 * o.flip * ease(clamp(u * 1.08));
      if (o.reach) { q.ex = 'yell'; q.rot = 0; }
      q.ballh = 1;
    }
    if (st === 'hang') { hand('n', A * .5, S + A * 1.05, -70, 0); hand('f', A * .72, S + A * 1.02, -70, 0); const w = Math.sin(t * 13) * 16; q.lean = w * .5; q.ax = -20 - w * 2; q.ay = 34; q.ar = 40; q.bx = 40 - w * 2; q.by = 46; q.br = 30; q.ex = 'yell'; q.sy = 1.1; q.sx = .94; }
    if (st === 'down') {
      const inair = clamp(t / .28), up = clamp((t - (o.dur - .32)) / .32); q.r = 26; q.ex = 'dizzy'; q.rot = -96 * ease(inair) * (1 - ease(up)); hand('n', -A * .7, S + A * .6, -120, 1); hand('f', A * .7, S + A * .5, -60, 1);
      if (inair >= 1 && !up) { hand('n', -A * .8, S + A * .2, 190, 1); hand('f', A * .3, S + A * .9, -80, 1); q.ax = -30; q.ay = 24; q.ar = -20; q.bx = 60; q.by = 40; q.br = -30; } else if (inair < 1) { q.ax = -50; q.ay = 40; q.ar = 50; q.bx = 90; q.by = 60; q.br = -40; }
      q.flat = ease(inair) * (1 - ease(up));
    }
    if (st === 'squash') { const u = clamp((t - (o.dur - .4)) / .4); q.ex = 'dizzy'; q.sy = lerp(.2, 1, ease(u)) + Math.sin(u * 16) * .14 * (1 - u) * (u > 0); q.sx = lerp(1.7, 1, ease(u)); q.r = 60; hand('n', -A * .9, S - A * .3, 160, 1); hand('f', A * .95, S - A * .3, 20, 1); }
    if (st === 'cheer') { const w = Math.sin(t * 11), j = Math.abs(w); q.hy = H + j * 20; q.ay = q.by = j * 22; hand('n', -A * .5, S + A * (.7 + .25 * w), -110, 0); hand('f', A * .6, S + A * (.7 - .25 * w), -70, 0); q.ex = 'yell'; q.sy = .96 + j * .09; q.r = 34; if (o.dance) { q.lean = w * 14; hand('n', -A * .7 * w, S + A * .2, -40, 1); hand('f', A * .7 * w + 20, S - A * .3, 20, 1); } }
    if (st === 'sad') { q.lean = 12; q.head = 16; hand('n', -4, S - A * .98, 90, 1); hand('f', 40, S - A * .98, 90, 1); q.ex = 'dizzy'; q.sy = .94; }
    if (st === 'stampede') { q.lean = 40; q.head = -14; hand('n', A * .4, S - A * .8, 40, 0); hand('f', A * .7, S - A * .7, 40, 0); q.ex = 'yell'; }
    if (st === 'cast') { const u = clamp(t / .5); hand('n', A * .4, S + A * (.2 + .8 * u), -80, 0); hand('f', A * .8, S + A * (.2 + .8 * u), -60, 0); q.ex = 'yell'; q.sy = 1 + .1 * u; }
    if (st === 'reach') { hand('n', A * 1.1, S + A * .2, -14, 1); hand('f', A * .3, S - A * .6, 30, 0); q.lean = 16; q.ex = 'yell'; q.bx = this.bw * .55; q.ax = -this.bw * .5; }
    if (o.hot && (q.ex === 'grin')) q.ex = 'mad';
    return q;
  }
  update(dt, o) {
    this.t += dt; const sp = o.speed || 0, fast = clamp((sp - 10) / 16), stride = lerp(74, 128, fast) * (.7 + .3 * clamp(sp / 9));
    this.ph += (o.back ? -1 : 1) * sp * dt / (this.k * (o.big || 1) * stride * 4) * .86; const p0 = this.bp % 1; if (o.ball && o.st === 'move') { this.bp += dt * (sp > 1.5 ? 2.3 : 1.7); const a = this.bp % 1; this.bounced = p0 < .5 && a >= .5; } else { this.bp = 0; this.bounced = false; }
    const q = this.pose(o), c = this.cur; if (!c || o.snap) { this.cur = q; return; }
    const k = 1 - Math.exp(-q.r * dt); for (const n in q) { if (typeof q[n] === 'number' && n !== 'r') { const v = c[n] === undefined ? q[n] : c[n]; c[n] = v + (q[n] - v) * (n === 'tw' ? 1 : k); } else c[n] = q[n]; } if (q.flat === undefined) c.flat = 0; if (!q.ballh) c.ballh = 0;
  }
  part(g, m, n, pu, pv, s, sx = 1) { const p = this.p[n], w = p[2] * s * sx, h = p[3] * s, x0 = -pu * w, y0 = -pv * h, a = ap(m, x0, y0), b = ap(m, x0 + w, y0), c = ap(m, x0 + w, y0 + h), d = ap(m, x0, y0 + h); g.use(this.tex); g.quad(a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], p[0] / this.aw, p[1] / this.ah, (p[0] + p[2]) / this.aw, (p[1] + p[3]) / this.ah); }
  hose(g, m, x0, y0, x1, y1, len, w, bend, col, sh, cap) {
    // rubber hose from joint to joint: spare length becomes a smooth bow; pulled past its length it thins out
    const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || 1, sl = Math.max(0, len - d), bow = Math.sqrt(sl * (len + d)) * .56 * bend, nx = -dy / d, ny = dx / d, th = w * (d > len ? Math.max(.45, Math.sqrt(len / d)) : 1), N = 12;
    const cx = x0 + dx * .5 + nx * bow * 1.3, cy = y0 + dy * .5 + ny * bow * 1.3; g.use(this.fx); g.tint(Math.min(1.19, col[0] * 1.19) * sh, Math.min(1.19, col[1] * 1.19) * sh, Math.min(1.19, col[2] * 1.19) * sh, this.al);
    const f = F.limb, u = (f[0] + f[2]) / 2; let px, py, qx, qy;
    if (cap) { const j = F.joint, r = th * .5, a = ap(m, x0 - r, y0 - r), b = ap(m, x0 + r, y0 - r), c = ap(m, x0 + r, y0 + r), e = ap(m, x0 - r, y0 + r); g.quad(a[0], a[1], b[0], b[1], c[0], c[1], e[0], e[1], j[0], j[1], j[2], j[3]); }
    for (let i = 0; i <= N; i++) {
      const t = i / N, s = 1 - t, X = s * s * x0 + 2 * s * t * cx + t * t * x1, Y = s * s * y0 + 2 * s * t * cy + t * t * y1; let tx = 2 * s * (cx - x0) + 2 * t * (x1 - cx), ty = 2 * s * (cy - y0) + 2 * t * (y1 - cy); const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      let ox = -ty * th / 2, oy = tx * th / 2; if (oy > 0 || (Math.abs(oy) < .001 && ox < 0)) { ox = -ox; oy = -oy; } if (i && ((ox - this.lox) ** 2 + (oy - this.loy) ** 2) > th * th * .5) { ox = -ox; oy = -oy; } this.lox = ox; this.loy = oy;
      const a = ap(m, X + ox, Y + oy), b = ap(m, X - ox, Y - oy); if (i) g.quad(px, py, a[0], a[1], b[0], b[1], qx, qy, u, f[1], u + .001, f[3]); px = a[0]; py = a[1]; qx = b[0]; qy = b[1];
    }
  }
  // x,y = feet on screen, k = screen pixels per foot, face = 1 or -1. up = -1 draws the floor reflection
  draw(g, x, y, k, face, o = {}) {
    const q = this.cur, c = this.c, s = k * this.k * (o.big || 1), al = o.alpha ?? 1; if (!q) return; this.al = al; const up = o.up || 1, gl = o.glow; g.glow(...(gl || [0, 0, 0, 0]));
    const tw = Math.abs(q.tw) < .16 ? .16 * Math.sign(q.tw || 1) : q.tw; let G = [face * s * tw * q.sx, 0, 0, s * q.sy * up, x, y];
    if (q.rot) { const cy = -lerp(this.top * .5, (c.food ? this.hw * .42 : this.bw * .5), q.flat || 0); G = mul(G, mul([1, 0, 0, 1, 0, cy], mul(rot(q.rot * R), [1, 0, 0, 1, 0, -cy]))); }
    const full = (n = 1) => g.tint(n, n, n, al), B = mul(G, rot(q.lean * R, q.hx, -q.hy)), bt = (u, v) => [(u - .5) * this.bw, (v - .92) * this.bh], inB = (x, y) => { const cs = Math.cos(q.lean * R), sn = Math.sin(q.lean * R); return [q.hx + x * cs - y * sn, -q.hy + x * sn + y * cs]; };
    // neck and shoulders follow the lean
    const nk = bt(c.neck[0], c.neck[1] + (c.food ? .32 : 0)), headA = (q.lean * (c.food ? 1 : .35) + q.head * (c.food ? .3 : 1)) * R, np = inB(nk[0], nk[1]), Hm = mul(G, rot(headA, np[0], np[1]));
    const hs = (u, v) => { const X = (u - c.head[0]) * this.hw, Y = (v - c.head[1]) * this.hh, cs = Math.cos(headA), sn = Math.sin(headA); return [np[0] + X * cs - Y * sn, np[1] + X * sn + Y * cs]; };
    const sN = c.food ? hs(...c.shN) : inB(...bt(...c.shN)), sF = c.food ? hs(...c.shF) : inB(...bt(...c.shF));
    const hN = inB(...bt(...c.hpN)), hF = inB(...bt(...c.hpF)); let nH = [q.nx, -q.ny], fH = [q.fx, -q.fy];
    if (o.reachTo) { const i = o.reachTo; nH = [(i[0] - x) / (face * s * tw), (i[1] - y) / (s * up)]; }
    const arm = (sh, h, r, open, dim, bend, far) => { if (far) { r = Math.atan2(h[1] - sh[1], h[0] - sh[0]) / R; this.hose(g, G, sh[0], sh[1], h[0], h[1], 1e4, c.aw * 1.7, 0, hex(c.strip), 1, 1); } else this.hose(g, G, sh[0], sh[1], h[0], h[1], c.arm, c.aw, bend, this.col, dim, 1); full(dim); this.part(g, mul(G, rot(r * R, h[0], h[1])), open > .5 ? 'open' : 'fist', .16, .5, (far ? 1.7 : 1) * c.hd * (this.p.open[2] > 320 ? .9 : 1)); };
    const leg = (hp, fx, fy, r, dim) => { const an = [fx, -fy - this.ank]; this.hose(g, G, hp[0], hp[1] - 12, an[0], an[1] + 8, c.leg * 1.04, c.lw, -1, this.lcol, dim); full(dim); this.part(g, mul(G, rot(r * R, an[0], an[1])), 'shoe', .24, .14, c.ss); };
    arm(sF, fH, q.fr, q.fo, .8, -1);
    if (c.tail) { const t = c.tail, p = inB(...bt(t[0], t[1])); full(this.id === 'skeeter' ? 1 : .92); const wg = this.id === 'skeeter' ? Math.sin(this.t * 60) * .3 : Math.sin(this.t * 5 + this.ph * 6) * .16; this.part(g, mul(G, rot(wg + q.lean * R * .5, p[0], p[1])), 'extra', t[2], t[3], t[4]); }
    if (this.id === 'eggatha' || this.id === 'puff') { const p = this.id === 'puff' ? hs(.1, .7) : inB(...bt(.1, .62)); full(.95); this.part(g, mul(G, rot(Math.sin(this.t * 6) * .12, p[0], p[1])), 'extra', .92, this.id === 'puff' ? .5 : .75, .5); }
    if (o.jet) { const p = inB(...bt(.12, .35)); full(); this.part(g, mul(G, rot(q.lean * R, p[0], p[1])), 'extra', .5, .4, .7); }
    leg(hF, q.bx, q.by, q.br, .8); leg(hN, q.ax, q.ay, q.ar, 1); full(); this.part(g, B, 'body', .5, .92, c.ts);
    const hd = this.p[q.ex], gr = this.p.grin; full(); // line each face up on the neck using where it sat on its sheet
    this.part(g, Hm, q.ex, c.head[0], c.head[1], c.hs * (o.bigHead || 1) * (gr[3] / Math.max(gr[3], hd[3] * .92)) ** 0);
    const mouth = ap(Hm, (.62 - c.head[0]) * this.hw, (.6 - c.head[1]) * this.hh); if (o.tongue) o.tongue(mouth);
    arm(sN, nH, q.nr, q.no, 1, 1, o.reachTo && Math.hypot(nH[0] - sN[0], nH[1] - sN[1]) > c.arm * 1.3); g.glow();
    const hp = (h, r, d) => ap(mul(G, rot(r * R, h[0], h[1])), d, 0), bd = 62 * c.hd / .46; let ball;
    if (o.ball) { if (o.st === 'move') ball = ap(G, this.ballx, -this.bally); else if (o.st === 'hold' || (o.st === 'dunk' && o.dk === 2)) { const a = hp(nH, q.nr, bd), b = hp(fH, q.fr, bd); ball = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; } else ball = hp(nH, q.nr, bd * 1.05); }
    return { ball, mouth, top: ap(G, 20, -this.top - 16), hand: hp(nH, q.nr, 40), chest: ap(G, 0, -this.shY) };
  }
}
