// The rules: walking, hiding, throwing, and what the animals notice. Runs without a picture, so test players can use it.
import { getArea, along, atPath, clamp, lerp, hyp, smooth, seeded } from './areas.js';
export const TUNE = {
  walk: 2.15, run: 4.7, sneak: 1.25, slide: 6.2, slideT: .78, wade: .62, hp: 3, heal: 13, inv: 2.6,
  see: 17, cone: .95, seeSneak: 10, seeHid: 2.3, notice: 1.4, forget: .32, hearRun: 10, hearWalk: 3.8, hearSneak: 1.1, hearStone: 19,
  prowl: 1.25, look: 2.6, chase: 5.15, tire: 9, strike: 2.0, wind: .52, hit: 2.35, back: 4.2,
  flare: 6.5, flareR: 13, stones: 5, stiltStep: 2.7, stiltLook: 3.3, stiltGo: 4.6, stiltSee: 27, still: .22, grace: .55,
  harrow: 5.15, harrowFar: 7.4, harrowNear: 4.2, bite: 3.1, lead: 15,
};
const T = TUNE, turn = (a, b, k) => { let d = (b - a) % 6.28319; if (d > 3.14159) d -= 6.28319; if (d < -3.14159) d += 6.28319; return a + d * clamp(k); }, angle = (a, b) => { const d = (b - a) % 6.28319; return Math.abs(d > 3.14159 ? d - 6.28319 : d < -3.14159 ? d + 6.28319 : d); };
export { turn, angle };

export class Sim {
  constructor(id, save) {
    const A = this.A = getArea(id); this.ev = []; this.f = {}; this.got = {}; this.t = 0; this.step = 0; this.R = seeded(5 + (save?.tries || 0)); this.stones = 0; this.flares = 0; this.burn = 0; this.shots = []; this.hold = null; this.dead = 0; this.tries = 0; this.offs = {}; this.shutG = {};
    this.cells = new Map(); for (const b of A.solids) { const e = (b.r ?? hyp(b.hx, b.hz)) + .9; for (let i = Math.floor((b.x - e) / 4); i <= Math.floor((b.x + e) / 4); i++) for (let j = Math.floor((b.z - e) / 4); j <= Math.floor((b.z + e) / 4); j++) { const k = i * 1000 + j; let L = this.cells.get(k); if (!L) this.cells.set(k, L = []); L.push(b); } }
    for (const g of A.gate || []) this.shutG[g.id] = true; for (const i of A.items) if (i.off) this.offs[i.id] = true;
    this.p = { x: A.start?.x || 0, z: A.start?.z || 0, y: 0, yaw: A.start?.yaw || 0, vx: 0, vz: 0, sp: 0, low: false, slide: 0, hid: false, hp: T.hp, hurt: 0, inv: 0, calm: 0, act: 0, wet: 0 };
    this.foes = A.foes.map(f => this.caller(f)); this.st = A.stilt ? { on: false, x: A.stilt.way[0][0], z: A.stilt.way[0][1], yaw: 0, i: 1, m: 'walk', t: 2.5, sp: 0, seen: 0, aim: 0, ph: 0 } : null; this.h = null;
    if (save) { Object.assign(this, { step: save.step, stones: save.stones, flares: save.flares, tries: save.tries || 0 }); Object.assign(this.f, save.f); Object.assign(this.got, save.got); this.offs = { ...save.offs }; this.shutG = { ...save.shutG }; this.put(save.x, save.z, save.yaw); if (this.st) this.st.on = !!save.st; for (const f of this.foes) f.on = !!save.on?.includes(f.id); if (save.h) this.hunt(); if (this.f.rush !== undefined && this.f.rush < 9) this.f.rush = 2.6; }
    this.p.y = A.ground(this.p.x, this.p.z); this.cp = save || this.mark(); this.busy = false;
  }
  mark() { const p = this.p; return this.cp = { area: this.A.id, step: this.step, x: p.x, z: p.z, yaw: p.yaw, stones: this.stones, flares: this.flares, f: { ...this.f }, got: { ...this.got }, offs: { ...this.offs }, shutG: { ...this.shutG }, st: this.st?.on, on: this.foes.filter(f => f.on).map(f => f.id), h: !!this.h, tries: this.tries }; }
  caller(f) { const w = f.way[0]; return { ...f, on: false, x: w[0], z: w[1], yaw: 0, sp: 0, i: 0, st: 'prowl', t: 0, see: 0, wind: 0, home: w, voice: 3 + this.R() * 6, seed: this.R() * 10, tired: 0 }; }
  // what the places' own steps may call
  near(x, z, r) { return hyp(this.p.x - x, this.p.z - z) < r; } say(...a) { this.ev.push(['say', a]); } open(id) { this.shutG[id] = false; this.ev.push(['open', id]); } shut(id) { this.shutG[id] = true; this.ev.push(['shut', id]); } on(...a) { for (const i of a) this.offs[i] = false; } put(x, z, yaw) { const p = this.p; p.x = x; p.z = z; p.yaw = yaw; p.vx = p.vz = 0; this.ev.push(['put']); }
  wake(id) { for (const f of this.foes) if (id ? f.id === id : !f.late) { f.on = true; } } sleep() { for (const f of this.foes) f.on = false; }
  hunt() { const s = Math.max(4, this.A.along(this.p.x, this.p.z).s - T.lead - 2), q = atPath(this.A.path, s); this.h = { s, x: q.x, z: q.z, yaw: q.yaw, sp: 0, t: 0, ph: 0, bite: 0 }; }
  noise(x, z, r) { for (const f of this.foes) { if (!f.on || f.st === 'flee' || f.st === 'back') continue; const d = hyp(f.x - x, f.z - z); if (d < r && f.st !== 'chase') { f.st = 'check'; f.tx = x; f.tz = z; f.t = 5.5; f.see = Math.max(f.see, .2); f.turn = .35; this.ev.push(['heard', f]); } } const s = this.st; if (s?.on && hyp(s.x - x, s.z - z) < 30) { s.ox = x; s.oz = z; s.odd = 4; } }

  // solid things push you out; low ones let you by when you crouch
  push(o, r, low) {
    const A = this.A; for (const b of this.around(o.x, o.z)) {
      if (b.low && low) continue; if (b.id && this.shutG[b.id] === false) continue; if (b.ghost && o !== this.p) continue; if (b.slip && o.boat) continue; const dx = o.x - b.x, dz = o.z - b.z;
      if (b.r !== undefined) { const m = b.r + r, d2 = dx * dx + dz * dz; if (d2 < m * m && d2 > 1e-9) { const d = Math.sqrt(d2); o.x = b.x + dx / d * m; o.z = b.z + dz / d * m; } continue; }
      if (dx * dx + dz * dz > (b.hx + b.hz + r) ** 2) continue; const c = Math.cos(b.a), s = Math.sin(b.a), u = dx * c - dz * s, v = dx * s + dz * c, ex = b.hx + r - Math.abs(u), ez = b.hz + r - Math.abs(v); if (ex <= 0 || ez <= 0) continue; let nu = u, nv = v; if (ex < ez) nu = Math.sign(u || 1) * (b.hx + r); else nv = Math.sign(v || 1) * (b.hz + r); o.x = b.x + nu * c + nv * s; o.z = b.z - nu * s + nv * c;
    }
    if (A.path) { const q = A.along(o.x, o.z), m = q.w + .5; if (q.d > m) { let b = null, bd = 1e9; const P = A.path; for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], ux = bx - ax, uz = bz - az, t = clamp(((o.x - ax) * ux + (o.z - az) * uz) / (ux * ux + uz * uz)), cx = ax + ux * t, cz = az + uz * t, d = hyp(o.x - cx, o.z - cz); if (d < bd) { bd = d; b = [cx, cz]; } } const k = m / bd; o.x = b[0] + (o.x - b[0]) * k; o.z = b[1] + (o.z - b[1]) * k; } }
  }
  // can one point see another? h is how high the seen thing stands
  clear(ax, az, bx, bz, h) { const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz; for (const b of this.A.solids) { if (b.ghost || b.low || b.slip || b.h < h || b.id && this.shutG[b.id] === false) continue; if (b.r !== undefined) { const t = clamp(((b.x - ax) * dx + (b.z - az) * dz) / L); if (hyp(ax + dx * t - b.x, az + dz * t - b.z) < b.r * .85) return false; continue; } const c = Math.cos(b.a), s = Math.sin(b.a), q = (x, z) => [(x - b.x) * c - (z - b.z) * s, (x - b.x) * s + (z - b.z) * c], [u0, v0] = q(ax, az), [u1, v1] = q(bx, bz); let t0 = 0, t1 = 1; for (const [a, d, m] of [[u0, u1 - u0, b.hx], [v0, v1 - v0, b.hz]]) { if (Math.abs(d) < 1e-6) { if (Math.abs(a) > m) t0 = 2; continue; } let x = (-m - a) / d, y = (m - a) / d; if (x > y) [x, y] = [y, x]; t0 = Math.max(t0, x); t1 = Math.min(t1, y); } if (t0 < t1) return false; } return true; }
  around(x, z) { return this.cells.get(Math.floor(x / 4) * 1000 + Math.floor(z / 4)) || []; }
  open_(x, z, r) { for (const b of this.around(x, z)) { if (b.ghost || b.id && this.shutG[b.id] === false) continue; if (b.r !== undefined ? hyp(b.x - x, b.z - z) < b.r + r : (() => { const c = Math.cos(b.a), s = Math.sin(b.a), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c - dz * s) < b.hx + r && Math.abs(dx * s + dz * c) < b.hz + r; })()) return false; } if (this.A.path) { const q = this.A.along(x, z); if (q.d > q.w + .4) return false; } return true; }
  // the straightest way that isn't blocked
  steer(e, tx, tz, r = .5) { const a = Math.atan2(tx - e.x, tz - e.z), D = Math.min(2.2, hyp(tx - e.x, tz - e.z)); for (let k = 0; k < 7; k++) for (const s of k ? (e.hand ??= this.R() < .5 ? 1 : -1, [e.hand, -e.hand]) : [1]) { const q = a + k * .42 * s; let ok = true; for (const d of [.7, 1.4, 2.2]) if (d <= D + .3 && !this.open_(e.x + Math.sin(q) * d, e.z + Math.cos(q) * d, r)) { ok = false; break; } if (ok) { if (k) e.hand = s; return q; } } e.hand = -(e.hand || 1); return a; }

  item() { if (this.busy) return null; let b = null, bd = 9; for (const i of this.A.items) { if (this.got[i.id] || this.offs[i.id]) continue; if (i.kind === 'stone' && this.stones >= T.stones) continue; if (i.id === 'box' && this.f.box) continue; const d = hyp(i.x - this.p.x, i.z - this.p.z); if (d < i.r && d < bd) { bd = d; b = i; } } return b; }
  use() { const i = this.item(); if (!i) return null; this.p.act = .5; this.p.tyaw = Math.atan2(i.x - this.p.x, i.z - this.p.z); if (i.kind === 'stone') { this.stones = T.stones; this.ev.push(['take', i]); return i; } this.got[i.id] = true; if (i.kind === 'flare') this.flares += i.n; if (i.kind === 'use') this.f[i.id] = true; this.ev.push([i.kind === 'note' ? 'note' : 'take', i]); return i; }
  throwAt(x, z) { if (!this.stones) return false; this.stones--; const p = this.p, d = clamp(hyp(x - p.x, z - p.z), 3, 20), a = Math.atan2(x - p.x, z - p.z); p.yaw = a; p.act = .6; p.thr = .55; const T_ = .42 + d * .045, y0 = p.y + 1.55, X = p.x + Math.sin(a) * d, Z = p.z + Math.cos(a) * d, y1 = this.A.ground(X, Z); this.shots.push({ x: p.x, y: y0, z: p.z, vx: (X - p.x) / T_, vz: (Z - p.z) / T_, vy: (y1 - y0) / T_ + 4.9 * T_, t: 0, T: T_ }); this.ev.push(['throw']); return true; }
  light() { if (!this.flares || this.burn > 0) return false; this.flares--; this.burn = T.flare; this.ev.push(['flare']); return true; }
  low() { const p = this.p; if (p.low) { if (this.under()) return; p.low = false; } else { p.low = true; if (p.sp > 3.4 && p.wet < .2) { p.slide = T.slideT; this.ev.push(['slide']); } } }
  under() { const d = this.A.duck, p = this.p; if (!d) return false; const c = Math.cos(d.a), s = Math.sin(d.a), dx = p.x - d.x, dz = p.z - d.z; return Math.abs(dx * c - dz * s) < d.hx + .35 && Math.abs(dx * s + dz * c) < d.hz + .35; }
  hurt(why, from) { const p = this.p; if (p.inv > 0 || this.dead) return; p.hp -= 1; p.inv = T.inv; p.calm = 0; p.hurt = .55; if (from) { const d = hyp(p.x - from.x, p.z - from.z) || 1; p.vx = (p.x - from.x) / d * 4.5; p.vz = (p.z - from.z) / d * 4.5; } this.ev.push(['hurt', why]); if (p.hp <= 0) this.die(why); }
  die(why) { if (this.dead) return; this.dead = .01; this.why = why; this.ev.push(['dead', why]); }
  // the film part or the words for this step are over
  go() { const s = this.A.steps[this.step]; this.busy = false; s.on?.(this); this.step++; if (s.cp) { this.p.hp = T.hp; this.mark(); this.ev.push(['save']); } this.ev.push(['step', this.A.steps[this.step]]); }

  tick(dt, I) {
    if (this.busy) return; this.t += dt; const p = this.p, A = this.A; if (this.dead) { this.dead += dt; this.beasts(dt); return; }
    // ---- you
    for (const k of ['slide', 'hurt', 'inv', 'act', 'thr']) p[k] = Math.max(0, (p[k] || 0) - dt); p.calm += dt; if (p.hp < T.hp && p.calm > T.heal) { p.hp++; p.calm = T.heal * .5; } this.burn = Math.max(0, this.burn - dt);
    const mag = clamp(hyp(I.mx, I.mz)), ca = Math.sin(I.yaw), cb = Math.cos(I.yaw); let wx = 0, wz = 0, run = I.run && !p.low && p.hurt <= 0; if (run && p.low) run = false; p.wet = A.water && !A.water.sea ? clamp((A.water.y - A.ground(p.x, p.z)) / .5) : A.id === 'beach' ? clamp((.05 - A.ground(p.x, p.z)) / .6) : 0;
    const top = (p.low ? T.sneak : run ? T.run : T.walk) * (1 - T.wade * p.wet * (run ? .75 : .6)); if (mag > .12 && p.act <= .12) { const x = I.mx / hyp(I.mx, I.mz), z = -I.mz / hyp(I.mx, I.mz), k = top * (run ? 1 : Math.max(.45, mag)); wx = (ca * z - cb * x) * k; wz = (cb * z + ca * x) * k; }
    if (p.slide > 0) { const v = T.slide * (.45 + .55 * p.slide / T.slideT); p.vx = Math.sin(p.yaw) * v; p.vz = Math.cos(p.yaw) * v; } else if (p.hurt > 0) { p.vx *= 1 - 4 * dt; p.vz *= 1 - 4 * dt; } else { const k = 1 - Math.exp(-dt * (mag > .1 ? 9 : 12)); p.vx += (wx - p.vx) * k; p.vz += (wz - p.vz) * k; }
    const ox = p.x, oz = p.z; p.x += p.vx * dt; p.z += p.vz * dt; this.push(p, .32, p.low); const rx = (p.x - ox) / dt, rz = (p.z - oz) / dt; p.sp = lerp(p.sp, hyp(rx, rz), clamp(dt * 14)); if (hyp(wx, wz) > .3 && p.slide <= 0) p.yaw = turn(p.yaw, Math.atan2(wx, wz), dt * (run ? 9 : 11)); else if (p.act > 0 && p.tyaw !== undefined) p.yaw = turn(p.yaw, p.tyaw, dt * 9); if (p.act <= 0) p.tyaw = undefined;
    p.run = run && p.sp > 2.9; p.y = lerp(p.y, A.ground(p.x, p.z), clamp(dt * 14)); p.hid = p.low && A.cover.some(c => hyp(c.x - p.x, c.z - p.z) < c.r); if (this.f.flock === undefined && A.flock && this.near(A.flock.x, A.flock.z, 3.4) && p.run) { this.f.flock = true; this.ev.push(['flock']); }
    // ---- stones in the air
    for (let i = this.shots.length - 1; i >= 0; i--) { const s = this.shots[i]; s.t += dt; s.x += s.vx * dt; s.z += s.vz * dt; s.vy -= 9.8 * dt; s.y += s.vy * dt; if (s.t >= s.T) { this.shots.splice(i, 1); this.ev.push(['land', s]); this.noise(s.x, s.z, T.hearStone); if (A.flock && !this.f.flock && hyp(s.x - A.flock.x, s.z - A.flock.z) < A.flock.r + 3) { this.f.flock = true; this.ev.push(['flock']); } } }
    this.beasts(dt);
    if (this.f.rush !== undefined && this.f.rush > 0 && this.f.rush < 9) { this.f.rush -= dt; if (this.f.rush <= 0) { this.f.rush = 99; this.ev.push(['crash']); this.foes.forEach((f, i) => { f.on = true; f.x = (i - 1) * .9; f.z = 13.5 - i * 2.4; f.st = 'chase'; f.see = 1; f.tired = 0; f.free = 1.2; }); } }
    // ---- the story's next step
    const s = A.steps[this.step]; if (s && !this.dead && s.done(this)) { if (s.end) { this.busy = true; this.ev.push(['end', A.id]); } else { if (s.say) this.say(...s.say); if (s.cut) { this.busy = true; this.ev.push(['cut', s.cut]); } else this.go(); } }
  }
  loud() { const p = this.p; return p.slide > 0 ? T.hearRun * .8 : p.sp < .4 ? 0 : p.run ? T.hearRun : p.low ? T.hearSneak : T.hearWalk; }
  beasts(dt) { const A = this.A, p = this.p; for (const f of this.foes) if (f.on) this.hunter(f, dt); if (this.st?.on) this.stilt(dt); if (this.h) this.harrow(dt); for (let i = 0; i < this.foes.length; i++) for (let j = i + 1; j < this.foes.length; j++) { const a = this.foes[i], b = this.foes[j]; if (!a.on || !b.on) continue; const d = hyp(a.x - b.x, a.z - b.z); if (d < 1.5 && d > .01) { const k = (1.5 - d) * .5 / d; a.x += (a.x - b.x) * k; a.z += (a.z - b.z) * k; b.x -= (a.x - b.x) * k; b.z -= (a.z - b.z) * k; } } this.danger = Math.max(0, ...this.foes.map(f => f.on ? f.see : 0), this.st?.on ? this.st.seen : 0); }

  hunter(f, dt) {
    const p = this.p, dx = p.x - f.x, dz = p.z - f.z, d = hyp(dx, dz), a = Math.atan2(dx, dz); f.d = d; f.t -= dt; f.voice -= dt; f.free = Math.max(0, (f.free || 0) - dt); let want = 0, go = null;
    // seeing and hearing
    const range = this.dead ? 0 : p.hid ? T.seeHid : p.low ? T.seeSneak : T.see, cone = angle(f.yaw, a); let sees = d < range && (cone < T.cone || d < 2) && this.clear(f.x, f.z, p.x, p.z, p.low ? .85 : 1.6); if (f.st === 'chase' && !p.hid && d < 20 && this.clear(f.x, f.z, p.x, p.z, p.low ? 1 : 1.6)) sees = true; const loud = this.loud(); if (!sees && !this.dead && loud && d < loud && f.st !== 'chase' && f.st !== 'flee' && f.st !== 'back') { f.see = Math.min(.8, f.see + dt * 1.1 * (1 - d / loud * .6)); if (f.see > .4 && f.st !== 'check') { f.st = 'check'; f.tx = p.x; f.tz = p.z; f.t = 5; f.turn = .3; this.ev.push(['heard', f]); } }
    if (sees) { f.lx = p.x; f.lz = p.z; f.lost = 0; if (f.st !== 'chase') f.see += dt * T.notice * (1.9 - 1.35 * d / T.see) * (p.low ? .65 : 1) * (cone > .5 ? .7 : 1); } else { f.lost = (f.lost || 0) + dt; if (f.st !== 'chase') f.see = Math.max(0, f.see - dt * T.forget); }
    if (this.burn > 0 && d < T.flareR && f.st !== 'flee') { f.st = 'flee'; f.t = 5.5; f.see = 0; f.wind = 0; this.ev.push(['flee', f]); }
    if (f.see >= 1 && !['chase', 'flee', 'back'].includes(f.st)) { f.st = 'chase'; f.tired = 0; f.see = 1; this.ev.push(['spot', f]); }
    if (f.see > .38 && f.st === 'prowl' && sees) { f.st = 'check'; f.tx = p.x; f.tz = p.z; f.t = 4.5; f.turn = .3; this.ev.push(['heard', f]); }
    if (f.st === 'prowl') { const w = f.way[f.i]; if (f.t > 0) { want = 0; f.scan = Math.sin(this.t * 1.1 + f.seed) * .7; } else if (hyp(w[0] - f.x, w[1] - f.z) < 1) { f.i = (f.i + 1) % f.way.length; f.t = 1.4 + this.R() * T.look; } else { go = w; want = T.prowl; } }
    else if (f.st === 'check') { f.turn -= dt; if (f.turn > 0) { f.yaw = turn(f.yaw, Math.atan2(f.tx - f.x, f.tz - f.z), dt * 5); } else if (hyp(f.tx - f.x, f.tz - f.z) > 1.4 && f.t > 0) { go = [f.tx, f.tz]; want = 2.1; } else if (f.t > 0) { f.t = Math.min(f.t, 2.6); f.scan = Math.sin(this.t * 2 + f.seed) * 1.1; } else { f.st = 'prowl'; f.t = .5; } }
    else if (f.st === 'chase') { f.tired += dt; if (f.wind > 0) { f.wind -= dt; f.yaw = turn(f.yaw, a, dt * 4); if (f.wind <= 0) { this.ev.push(['snap', f]); if (d < T.hit && !this.dead) { this.hurt('caller', f); } f.st = 'back'; f.t = T.back; f.see = .3; } } else if (d < T.strike && sees && !this.dead) { f.wind = T.wind; this.ev.push(['wind', f]); } else { go = [f.lx, f.lz]; want = T.chase * (f.tired > T.tire ? .82 : 1); if (f.lost > 2.4 || hyp(f.lx - f.x, f.lz - f.z) < .8 && !sees) { f.st = 'check'; f.tx = f.lx; f.tz = f.lz; f.t = 5; f.turn = 0; f.see = .45; this.ev.push(['lost', f]); } } }
    else if (f.st === 'back') { const far = 6.5; if (f.t > 0) { if (d < far) { go = [f.x - dx / (d || 1) * 4, f.z - dz / (d || 1) * 4]; want = 2.6; } else f.yaw = turn(f.yaw, a, dt * 4); } else { f.st = 'check'; f.tx = p.x; f.tz = p.z; f.t = 4; f.turn = .2; f.see = .5; } }
    else if (f.st === 'flee') { if (f.t > 0) { go = [f.x - dx / (d || 1) * 6, f.z - dz / (d || 1) * 6]; want = 5.4; } else { f.st = 'prowl'; f.t = 2; } }
    if (go) { f.stuck = f.real < want * .3 && f.sp > want * .4 ? (f.stuck || 0) + dt : 0; if (f.stuck > .5) { f.side = 1.1; f.stuck = 0; f.hand = -(f.hand || 1); } f.side = Math.max(0, (f.side || 0) - dt); const q = f.free > 0 ? Math.atan2(go[0] - f.x, go[1] - f.z) : this.steer(f, go[0], go[1]) + (f.side > 0 ? f.hand * 1.2 : 0); f.yaw = turn(f.yaw, q, dt * (want > 3 ? 7 : 4)); f.sp = lerp(f.sp, want * (angle(f.yaw, q) > 1 ? .35 : 1), clamp(dt * 5)); f.scan = 0; } else f.sp = lerp(f.sp, 0, clamp(dt * 8));
    const fx = f.x, fz = f.z; f.x += Math.sin(f.yaw) * f.sp * dt; f.z += Math.cos(f.yaw) * f.sp * dt; if (!(f.free > 0)) this.push(f, .45, false); f.real = lerp(f.real || 0, hyp(f.x - fx, f.z - fz) / dt, .2);
    if (f.voice <= 0) { f.voice = 7 + this.R() * 9; if (f.st === 'prowl' || f.st === 'check') this.ev.push(['call', f]); }
  }
  // the tall one hunts what moves: it walks, then stops and lowers its head to watch
  stilt(dt) {
    const s = this.st, p = this.p, W = this.A.stilt.way; s.t -= dt; s.odd = Math.max(0, (s.odd || 0) - dt); const dx = p.x - s.x, dz = p.z - s.z, d = hyp(dx, dz), a = Math.atan2(dx, dz), out = p.z < 7 || p.z > 97; let want = 0;
    const moving = p.sp > T.still || p.slide > 0; s.aim = turn(s.aim, s.m === 'look' && d < 34 ? a : s.odd > 0 ? Math.atan2(s.ox - s.x, s.oz - s.z) : s.yaw, dt * 1.8);
    if (s.m === 'walk') { const w = W[s.i], q = Math.atan2(w[0] - s.x, w[1] - s.z); s.yaw = turn(s.yaw, q, dt * .8); want = 1.7; if (hyp(w[0] - s.x, w[1] - s.z) < 3) s.i = (s.i + 1) % W.length; s.seen = Math.max(0, s.seen - dt * .5); if (s.t <= 0 && d < T.stiltSee + 6) { s.m = 'turn'; s.t = .85; this.ev.push(['stiltstop']); } }
    else if (s.m === 'turn') { if (s.t <= 0) { s.m = 'look'; s.t = T.stiltLook; s.g = T.grace; } }
    else if (s.m === 'look') { s.g -= dt; if (moving && s.g <= 0 && !out && !this.dead && d < T.stiltSee && s.odd <= 0) { s.seen += dt * (p.low ? .9 : p.run ? 3.4 : 1.9) * (1.35 - d / T.stiltSee); if (s.seen >= 1) { s.m = 'strike'; s.t = 1.15; s.sx = p.x; s.sz = p.z; this.ev.push(['stiltsee']); } } else if (!moving) s.seen = Math.max(0, s.seen - dt * .12); if (s.t <= 0 && s.m === 'look') { s.m = 'walk'; s.t = T.stiltGo * (.8 + this.R() * .5); this.ev.push(['stiltgo']); } }
    else if (s.m === 'strike') { s.yaw = turn(s.yaw, a, dt * 3); if (s.t > .35) { s.sx = lerp(s.sx, p.x, dt * 2.5); s.sz = lerp(s.sz, p.z, dt * 2.5); } want = d > 5.2 ? 9 : 0; if (s.t <= 0) { this.ev.push(['stab', s.sx, s.sz]); if (hyp(p.x - s.sx, p.z - s.sz) < 1.5) this.hurt('stilt', s); s.m = 'pull'; s.t = 1.5; s.seen = .25; } }
    else if (s.m === 'pull') { if (s.t <= 0) { s.m = 'walk'; s.t = 3.2; } }
    s.sp = lerp(s.sp, want, clamp(dt * 3)); s.x += Math.sin(s.yaw) * s.sp * dt; s.z += Math.cos(s.yaw) * s.sp * dt;
  }
  // Old Harrow keeps to the way and never quite stops
  harrow(dt) {
    const h = this.h, p = this.p, P = this.A.path, me = this.A.along(p.x, p.z).s, gap = me - h.s; h.t += dt; if (h.bite > 0) { h.bite -= dt; h.sp = lerp(h.sp, 0, dt * 6); h.s += h.sp * dt; } else { let v = gap > 22 ? T.harrowFar : gap > 9 ? lerp(T.harrow, T.harrowFar, smooth(14, 22, gap)) : lerp(T.harrowNear, T.harrow, smooth(4, 9, gap)); if (h.t < 1) v = 0; const u = this.A.duck, us = this.A.along(u.x, u.z).s; if (h.s > us - 7 && h.s < us - 1 && !h.burst) { v = 0; h.stop = (h.stop || 0) + dt; if (h.stop > 1.7) { h.burst = 1; this.ev.push(['burst']); } } h.sp = lerp(h.sp, v, clamp(dt * 2.2)); h.s += h.sp * dt; if (gap < T.bite && !this.dead) { h.bite = 2; this.die('harrow'); } }
    const q = atPath(P, h.s), n = atPath(P, h.s + 5); h.x = lerp(h.x, q.x, dt * 5); h.z = lerp(h.z, q.z, dt * 8); h.yaw = turn(h.yaw, Math.atan2(n.x - q.x, n.z - q.z), dt * 3); h.gap = gap; this.danger = 1;
  }
}
