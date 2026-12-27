// The whole game with no drawing in it: movement, ball, shots, dunks, shoves, gags, clock and computer players. Units are feet and seconds.
// x runs along the court (hoops at +-39), z runs from the near sideline (0) to the far one (30), y is up.
import { CH, DIFF, MATE } from './data.js';
export const OUT = 49.2, HX = 39, HZ = 15, HY = 12, ARC = 22, G = 52;
const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, hyp = Math.hypot;
export const TUNE = { turboUse: .4, turboGain: .3, shoveCost: .2, clock: 18, hotAt: 3, gagTime: .012 };

export class Sim {
  constructor(o) {
    this.o = o; this.s = (o.seed || 1) >>> 0; this.diff = DIFF[o.diff ?? 1]; this.qlen = o.qlen || 60; this.mods = o.mods || {};
    this.score = [0, 0]; this.gag = [0, 0]; this.q = 1; this.clock = this.qlen; this.shot = TUNE.clock; this.ev = []; this.drops = []; this.t = 0; this.broken = [0, 0]; this.stats = [];
    this.pl = []; for (let t = 0; t < 2; t++) for (let i = 0; i < 2; i++) { const id = o.teams[t].p[i], c = CH[id]; this.pl.push({ i: t * 2 + i, team: t, slot: i, id, c, s: c.st, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, face: t ? -1 : 1, st: 'move', t: 0, dur: 0, turbo: 1, streak: 0, hot: 0, big: 1, giant: 0, stamp: 0, cd: 0, ai: { n: 0, spot: 0, sn: 0 }, pts: 0, dunks: 0, threes: 0, blk: 0, stl: 0, shv: 0 }); }
    this.ball = { st: 'loose', x: 0, y: 6, z: HZ, vx: 0, vy: 0, vz: 0, h: null, t: 0 };
    this.hum = (o.humans || []).map(h => ({ ...h, cur: h.team * 2 + (h.slot || 0) })); this.tip();
  }
  rnd() { this.s = (this.s + 0x6D2B79F5) | 0; let t = Math.imul(this.s ^ this.s >>> 15, 1 | this.s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  emit(type, o = {}) { this.ev.push({ type, ...o }); }
  hx(team) { return team ? -HX : HX; } // the hoop this team shoots at
  dist(p, team = p.team) { return hyp(p.x - this.hx(team), p.z - HZ); }
  mate(p) { return this.pl[p.i ^ 1]; }
  foes(p) { return p.team ? [this.pl[0], this.pl[1]] : [this.pl[2], this.pl[3]]; }
  hasHuman(t) { return this.hum.some(h => h.team === t); }
  isHuman(p) { return this.hum.some(h => h.cur === p.i); }
  set(p, st, dur = 0) { p.st = st; p.t = 0; p.dur = dur; p.rel = 0; p.did = 0; }
  tip() { this.inb = null; this.phase = 'tip'; this.pt = 0; this.ball = { st: 'wait', x: 0, y: 5, z: HZ, vx: 0, vy: 0, vz: 0, h: null, t: 0 }; this.pl.forEach(p => { this.set(p, 'move'); p.y = 0; p.vx = p.vz = p.vy = 0; const s = p.team ? 1 : -1; p.x = s * (p.slot === 0 ? 3.4 : 16); p.z = p.slot === 0 ? HZ : HZ + s * 7; p.face = -s; p.giant = p.stamp = 0; }); this.drops = []; this.shot = TUNE.clock; }
  give(p) { // hand the ball to a player
    for (const k of this.pl) delete this.ball['i' + k.i]; const b = this.ball, was = this.poss; b.st = 'held'; b.h = p; b.only = null; b.shooter = null; p.hold = 0; this.poss = p.team; if (was !== p.team || this.newShot) { this.shot = TUNE.clock; this.newShot = 0; }
    for (const h of this.hum) if (h.team === p.team && !h.lock) h.cur = p.i; else if (h.team !== p.team && !h.lock && was !== p.team) h.cur = this.near(h.team, p.x, p.z).i;
  }
  near(team, x, z, f) { let b = null, d = 1e9; for (const p of this.pl) if (p.team === team && (!f || f(p))) { const q = hyp(p.x - x, p.z - z) + (p.st === 'down' || p.st === 'squash' ? 12 : 0); if (q < d) { d = q; b = p; } } return b || this.pl[team * 2]; }
  loose(vx, vy, vz) { const b = this.ball; if (b.h) { const p = b.h; b.x = p.x + p.face * 1.5; b.y = p.y + 4; b.z = p.z; } b.st = 'loose'; b.h = null; b.vx = vx; b.vy = vy; b.vz = vz; b.t = 0; }
  knock(p, vx, vz, dur, how, by) {
    if (p.st === 'down' || p.st === 'squash' || (this.inb && this.inb.p === p)) return; if (this.ball.h === p) { this.loose(vx * .5 + (this.rnd() - .5) * 14, 15, vz * .5 + (this.rnd() - .5) * 14); this.newShot = 1; }
    this.set(p, how, dur); p.vx = vx; p.vz = vz; if (how === 'down' && p.y < .2) p.vy = 9; p.dk = null; p.stamp = 0; this.gag[p.team] = clamp(this.gag[p.team] + .07); this.emit(how === 'down' ? 'knock' : 'squash', { p, by });
  }
  addGag(t, v) { const o = this.gag[t]; this.gag[t] = clamp(o + v); if (o < 1 && this.gag[t] >= 1) this.emit('full', { team: t }); }
  canDunk(p, turbo) { const d = this.dist(p), s = p.s.dunk, r = 6.6 + s * .3 + (turbo && p.turbo > .05 ? 3.5 + s * .5 : 0) + (p.hot ? 4 : 0) + (p.giant ? 8 : 0) + (this.isHuman(p) ? 2.5 : 0), tx = this.hx(p.team) - p.x, tz = HZ - p.z, v = (p.vx * tx + p.vz * tz) / (d || 1); return Math.abs(tx) > 1 && d < r && (v > 3 || d < (this.isHuman(p) ? 11 : 7.5)) && tx * (p.team ? -1 : 1) > -1; }
  startDunk(p, o = {}) {
    const d = this.dist(p), w = 3 + p.s.dunk * .6 + (o.turbo ? 3 : 0) + (p.hot ? 4 : 0) + (p.giant ? 2 : 0), r = this.rnd(), s = p.team ? -1 : 1; this.set(p, 'dunk'); p.face = s; this.ball.st = 'dunk';
    p.dk = { x: p.x, y: p.y, z: p.z, T: .52 + d * .021, h: 1.6 + w * .42 + this.rnd() * 2, d: Math.floor(this.rnd() * 3), spin: 0, flip: 0, tried: {}, ...o }; if (d > 9 && w > 8) { if (r < .3) p.dk.spin = 1 + (this.rnd() < .3); else if (r < .55) p.dk.flip = 1; p.dk.T += .1; p.dk.h += 1.5; }
    p.dk.x1 = this.hx(p.team) - s * 2.1; p.dk.y1 = Math.max(.6, 12.4 - p.c.ht * p.big * 1.06); this.emit('takeoff', { p });
  }
  score2(p, pts, kind) {
    const t = p.team, b = this.ball; this.score[t] += pts; p.pts += pts; if (kind === 'dunk') p.dunks++; if (pts === 3) p.threes++; p.streak++; const mate = this.mate(p); mate.streak = 0;
    for (const f of this.foes(p)) { f.streak = 0; if (f.hot) { f.hot = 0; this.emit('cool', { p: f }); } } this.addGag(t, kind === 'dunk' ? .2 : pts === 3 ? .2 : .14);
    const late = this.clock <= 0; let fire = 0; if (p.streak === TUNE.hotAt && !p.hot) { p.hot = 1; fire = 2; p.hotN = 0; } else if (p.streak === TUNE.hotAt - 1 && !p.hot) fire = 1; else if (p.hot && ++p.hotN >= 5) { p.hot = 0; p.streak = 0; this.emit('cool', { p }); }
    let glass = 0; const side = t ? 0 : 1; if (kind === 'dunk' && !this.broken[side] && (p.hot || p.giant || p.s.dunk > 7) && this.rnd() < (p.giant ? .5 : p.hot ? .3 : .1)) { this.broken[side] = 1; glass = 1; }
    this.emit('score', { p, pts, kind, fire, glass, side, late, dk: p.dk }); b.st = 'net'; b.h = null; b.x = this.hx(t); b.z = HZ; b.y = HY; b.t = 0; b.only = 1 - t; this.phase = 'dead'; this.pt = 0; this.poss = 1 - t; this.newShot = 1;
    const q = this.near(1 - t, b.x, HZ); if (!this.free) this.inb = { p: q, side: Math.sign(b.x), t: 0, set: 0, want: 0 }; for (const h of this.hum) if (!h.lock && h.team !== t) h.cur = q.i;
  }
  shootBall(p, q) {
    const b = this.ball, d = this.dist(p), s = p.s, three = d >= ARC, face = p.team ? -1 : 1; p.face = face; p.rel = 1; let ch = three ? .27 + s.three * .036 : d < 8 ? .72 : .47 + s.three * .024; ch += (q - .55) * .42; if (this.isHuman(p)) ch += this.diff.aim; if (d > 27) ch -= (d - 27) * .022;
    let c = 9; for (const f of this.foes(p)) { if (f.st === 'down' || f.st === 'squash') continue; const e = hyp(f.x - p.x, f.z - p.z) - (f.st === 'block' ? 1.5 : 0); if (e < c) c = e; } ch -= clamp((7 - c) / 5) * (this.isHuman(p) && q > .85 ? .1 : .24); if (p.hot) ch += .3; if (!this.isHuman(p) && !p.bot) ch += this.hum.some(h => h.team === p.team) ? 0 : this.diff.acc; if (p.bot) ch += p.bot.acc || 0;
    const made = this.rnd() < clamp(ch, .04, .97), side = this.hx(p.team), T = .62 + d * .0165; b.st = 'shot'; b.h = null; b.shooter = p; b.t = 0; b.T = T; b.made = made; b.pts = three ? 3 : 2; b.x = p.x + face * 1.6; b.y = p.y + p.c.ht * p.big * 1.12; b.z = p.z; b.g = 40; const off = made ? 0 : (this.rnd() < .5 ? -1 : 1) * (.9 + this.rnd() * .5), oz = made ? 0 : (this.rnd() - .5) * 2; b.vx = (side + off - b.x) / T; b.vz = (HZ + oz - b.z) / T; b.vy = (HY + .3 - b.y + .5 * b.g * T * T) / T; b.late = this.clock <= .02; b.ch = ch; p.shots = (p.shots || 0) + 1; this.emit('shoot', { p, three, q });
  }
  pass(p, turbo) {
    const m = this.mate(p), b = this.ball; if (['down', 'squash'].includes(m.st) || Math.abs(m.x) > 43.5) return; const d = this.dist(m), fd = hyp(m.x - p.x, m.z - p.z), dir = p.team ? -1 : 1; if (m.x !== p.x) p.face = Math.sign(m.x - p.x) || p.face;
    if (turbo && d < 24 && m.st === 'move' && m.y <= 0 && dir * m.x < HX - 1 && dir * m.x > 6) { // lob: the teammate jumps now and meets the ball at the rim
      this.set(m, 'dunk'); m.face = dir; m.dk = { x: m.x, y: 0, z: m.z, T: .74 + d * .012, h: 3.4 + m.s.dunk * .3, d: this.rnd() < .5 ? 0 : 2, spin: 0, flip: 0, tried: {}, oop: 1, x1: this.hx(p.team) - dir * 2.1, y1: Math.max(.6, 12.4 - m.c.ht * m.big * 1.06) };
      const T = m.dk.T * .7, u = .7, tx = m.dk.x + (m.dk.x1 - m.dk.x) * u, tz = m.z + (HZ - m.z) * u, ty = m.dk.y1 * u + m.dk.h * 4 * u * (1 - u) + m.c.ht * 1.05; b.g = 34; b.T = T; b.x = p.x + p.face * 1.5; b.y = p.y + p.c.ht * .8; b.z = p.z; b.vx = (tx - b.x) / T; b.vz = (tz - b.z) / T; b.vy = (ty - b.y + .5 * b.g * T * T) / T; b.oop = 1; this.emit('lob', { p, m });
    } else { b.T = Math.max(.16, fd / 56); b.g = 0; b.x = b.x0 = p.x + p.face * 1.6; b.y = b.y0 = p.y + p.c.ht * .62; b.z = b.z0 = p.z; b.vx = (m.x - b.x) / b.T; b.vz = (m.z - b.z) / b.T; b.vy = 0; b.oop = 0; this.emit('pass', { p, m }); }
    b.st = 'pass'; b.h = null; b.t = 0; b.to = m; b.from = p; this.set(p, 'pass'); p.stamp = p.stamp; for (const h of this.hum) if (h.team === p.team && !h.lock) h.cur = m.i;
  }
  useGag(p) {
    const k = p.c.gag, b = this.ball, has = b.h === p; if (this.gag[p.team] < 1 || p.st !== 'move' || this.phase !== 'live') return false;
    if (k === 'reach') { if (has && Math.abs(this.hx(p.team) - p.x) > 46) return false; if (!has && !(['held', 'loose', 'pass', 'shot'].includes(b.st)) || (b.h && b.h.team === p.team && !has)) return false; this.set(p, 'reach'); p.rk = { has, x: b.x, y: b.y, z: b.z, three: this.dist(p) >= ARC }; if (has) { b.st = 'reach'; p.face = p.team ? -1 : 1; } }
    else if (k === 'rocket') { if (has) { this.startDunk(p, { jet: 1, turbo: 1 }); p.dk.T = .8 + this.dist(p) * .012; p.dk.h = 9; p.dk.spin = 2; p.dk.flip = 0; } else { if (b.h && b.h.team === p.team) return false; this.set(p, 'rocket'); } }
    else if (k === 'stampede') { p.stamp = 2.6; } else if (k === 'giant') { p.giant = 8; this.set(p, 'cast'); }
    else { this.set(p, 'cast'); for (const f of this.foes(p)) this.drops.push({ f, x: f.x, z: f.z, t: 0, kind: p.id === 'eggatha' ? 'egg' : 'anvil', by: p }); }
    this.gag[p.team] = 0; this.emit('gag', { p, kind: k }); return true;
  }
  steal(p) { const b = this.ball; for (const f of this.foes(p)) if (b.h === f && f.y < .6 && ['move', 'shoot', 'hold', 'pass'].includes(f.st)) { const d = hyp(f.x - p.x, f.z - p.z); if (d < 4.6 && !f.giant && !f.stamp) { const pr = .3 + .032 * (p.s.def - 5) - .014 * (f.s.spd - 5) - (f.run ? .06 : 0) + (p.giant ? .4 : 0); if (this.rnd() < pr) { p.stl++; this.addGag(p.team, .14); if (this.rnd() < .7) this.give(p); else this.loose((p.x - f.x) * 3, 9, (p.z - f.z) * 3); this.newShot = 1; this.shot = TUNE.clock; this.emit('steal', { p, f }); return; } } } this.emit('swipe', { p }); }
  shoveHit(p) { let hit = 0; for (const f of this.foes(p)) { const dx = f.x - p.x, dz = f.z - p.z, d = hyp(dx, dz); if (d < 5 * (p.giant ? 1.5 : 1) && dx * p.face > -1.2 && f.y < 1.5 && !f.giant && !f.stamp && f.st !== 'down' && f.st !== 'squash' && f.st !== 'dunk') { hit = 1; const pr = p.giant ? 1 : clamp(.6 + .025 * (p.s.pow - f.s.pow), .3, .9), ux = dx / (d || 1), uz = dz / (d || 1); if (this.rnd() < pr) { p.shv++; this.addGag(p.team, .05); this.knock(f, ux * 21, uz * 14, 1.45, 'down', p); this.emit('shove', { p, f }); } else { f.vx += ux * 15; f.vz += uz * 10; this.emit('bump', { p, f }); } } } if (!hit) this.emit('swipe', { p }); }

  act(p, a, dt) { // one player follows one set of buttons
    const b = this.ball, has = b.h === p, live = this.phase === 'live' || this.phase === 'tip'; p.t += dt; p.cd = Math.max(0, p.cd - dt); p.big += ((p.giant > 0 ? 1.7 : 1) - p.big) * Math.min(1, dt * 7); if (p.giant > 0) { p.giant -= dt; if (p.giant <= 0) this.emit('shrink', { p }); } if (p.stamp > 0) p.stamp -= dt;
    const run = !!(a.turbo && (p.turbo > .02 || p.hot) && hyp(a.mx, a.mz) > .2); p.run = run || p.stamp > 0; if (run && p.st === 'move' && !p.hot && !p.stamp) p.turbo = Math.max(0, p.turbo - TUNE.turboUse * dt); else p.turbo = Math.min(1, p.turbo + TUNE.turboGain * dt * (run ? 0 : 1)); if (p.hot) p.turbo = 1;
    let ctl = 0; if (p.st === 'move') ctl = 1; else if (p.st === 'steal' || p.st === 'shove' || p.st === 'pass') ctl = .55; else if (p.st === 'block' || p.st === 'shoot') ctl = .3;
    if (ctl) {
      const m = Math.min(1, hyp(a.mx, a.mz)), n = hyp(a.mx, a.mz) || 1; let v = (13.2 + p.s.spd * .58) * (run ? 1.42 : 1) * (has ? .95 : 1) * (p.stamp > 0 ? 1.75 : 1) * (this.hum.some(h => h.team === p.team) || p.bot ? 1 : this.diff.spd); const tx = a.mx / n * m * v, tz = a.mz / n * m * v * .82, k = 1 - Math.exp(-(ctl === 1 ? 11 : 4 * ctl) * dt); if (p.st !== 'shoot') { p.vx += (tx - p.vx) * k; p.vz += (tz - p.vz) * k; } else { p.vx *= 1 - 2.5 * dt; p.vz *= 1 - 2.5 * dt; }
      if (p.st === 'move' && Math.abs(p.vx) > 2.5 && Math.abs(a.mx) > .1) p.face = Math.sign(p.vx); else if (p.st === 'move' && !has && b.h && m < .2) p.face = Math.sign(b.x - p.x) || p.face;
    } else if (p.st === 'down') { p.vx *= 1 - 3.2 * dt; p.vz *= 1 - 3.2 * dt; } else if (p.st !== 'dunk' && p.st !== 'rocket') { p.vx *= 1 - 8 * dt; p.vz *= 1 - 8 * dt; }

    if (p.st === 'move' && live) {
      if (a.gagP && this.useGag(p)) return;
      if (has) { p.hold = (p.hold || 0) + dt; if (a.shootP) { if (this.canDunk(p, a.turbo)) this.startDunk(p, { turbo: a.turbo }); else { this.set(p, 'shoot'); p.tap = 0; p.q = a.q; p.face = p.team ? -1 : 1; p.stamp = 0; } } else if (a.passP && this.phase === 'live') this.pass(p, a.turbo); }
      else { if (a.shootP && p.cd <= 0) { this.set(p, 'block'); p.vy = 20.5 + p.s.def * .2 + (a.turbo && p.turbo > .1 ? 3 : 0); p.cd = .25; this.emit('jump', { p }); } else if (a.passP && b.h !== this.mate(p) && p.cd <= 0) { if (a.turbo && (p.turbo > TUNE.shoveCost || p.hot)) { this.set(p, 'shove'); p.turbo -= TUNE.shoveCost; } else this.set(p, 'steal'); p.cd = .5; const f = this.near(1 - p.team, p.x, p.z); if (hyp(f.x - p.x, f.z - p.z) < 8) p.face = Math.sign(f.x - p.x) || p.face; } else if (a.passP && b.h === this.mate(p) && b.h.st === 'move' && !this.isHuman(b.h)) this.pass(b.h, a.turbo); }
    }
    if (p.st === 'shoot' && !p.rel && a.passP && has && this.phase === 'live') this.pass(p, 0); // change of mind in the air
    if (p.st === 'shoot') { if (!p.rel) { if (p.t > .06 && !p.did) { p.did = 1; p.vy = 19.3; this.emit('jump', { p }); } let q = null; if (p.q !== undefined) { if (p.t >= .38) q = p.q; } else if (!a.shoot && p.t < .2) p.tap = 1; if (p.q === undefined) { if (p.tap) { if (p.t >= .36) q = .55; } else if (!a.shoot || p.t > .62) { q = p.t > .62 ? .5 : clamp(1.12 - Math.abs(p.t - .4) * 3.2, .4, 1); if (q > .85) this.emit('perfect', { p }); } } if (q !== null && b.h === p) this.shootBall(p, q); } else if (p.y <= 0 && p.t > .5) this.set(p, 'move'); if (!p.rel && b.h !== p) this.set(p, 'move'); }
    if (p.st === 'block' && p.t > .15 && p.y <= 0) this.set(p, 'move');
    if (p.st === 'steal') { if (!p.did && p.t > .1) { p.did = 1; if (live) this.steal(p); } if (p.t > .32) this.set(p, 'move'); }
    if (p.st === 'shove') { if (!p.did && p.t > .12) { p.did = 1; if (live) this.shoveHit(p); } if (p.t > .38) this.set(p, 'move'); }
    if (p.st === 'pass' && p.t > .24) this.set(p, 'move'); if ((p.st === 'down' || p.st === 'squash') && p.t > p.dur) this.set(p, 'move'); if (p.st === 'cast' && p.t > .55) this.set(p, 'move'); if (p.st === 'hang' && p.t > .5) { this.set(p, 'move'); p.vy = 0; }
    if (p.st === 'reach') { const r = p.rk, u = p.t / .8; p.vx = p.vz = 0; if (!r.has && !p.did) { r.x = b.x; r.y = b.y; r.z = b.z; p.face = Math.sign(b.x - p.x) || p.face; if (u > .5) { p.did = 1; const h = b.h; if (!this.inb && (!h || (h.team !== p.team && h.st !== 'dunk')) && ['held', 'loose', 'pass', 'shot'].includes(b.st) && !(b.only !== null && b.only !== undefined && b.only !== p.team)) { p.stl++; r.got = 1; this.newShot = 1; this.shot = TUNE.clock; this.give(p); this.emit('steal', { p, f: h, gag: 1 }); } } } if (r.has && !p.did && u >= .72) { p.did = 1; this.score2(p, r.three ? 3 : 2, 'dunk'); } if (u >= 1) this.set(p, 'move'); }
    if (p.st === 'rocket') { const tx = b.h ? b.h.x : b.x, tz = b.h ? b.h.z : b.z, d = hyp(tx - p.x, tz - p.z) || 1; p.vx = (tx - p.x) / d * 62; p.vz = (tz - p.z) / d * 62; p.face = Math.sign(p.vx) || p.face; p.y = Math.min(2.5, p.t * 14); p.vy = 0; if (d < 3.5) { const h = b.h; if (h && h.team !== p.team && h.st !== 'dunk') this.knock(h, p.vx * .4, p.vz * .4, 1.7, 'down', p); if (!this.inb && b.st === 'loose' && b.y < 14 && (b.only == null || b.only === p.team)) { this.newShot = 1; this.give(p); p.stl++; this.emit('steal', { p, f: h, gag: 1 }); } this.set(p, 'move'); p.vx *= .3; p.vz *= .3; } else if (p.t > 1.5) this.set(p, 'move'); }
    if (p.st === 'dunk') {
      const k = p.dk, u = clamp(p.t / k.T); p.x = k.x + (k.x1 - k.x) * u; p.z = k.z + (HZ - k.z) * u; p.y = k.y + (k.y1 - k.y) * u + k.h * 4 * u * (1 - u); p.vx = (k.x1 - k.x) / k.T; p.vz = 0; p.vy = 0;
      if (b.h === p && u > .15 && u < .93 && !k.jet) for (const f of this.foes(p)) if (f.st === 'block' && !k.tried[f.i] && hyp(f.x - p.x, f.z - p.z) < 4.2 * f.big && f.y > .8) { k.tried[f.i] = 1; const pr = clamp(.42 + .03 * (f.s.def - p.s.dunk) - (k.h - 4) * .025 - (p.hot ? .2 : 0) - (p.giant ? .4 : 0) + (f.giant ? .6 : 0), .04, .9); if (this.rnd() < pr) { f.blk++; this.addGag(f.team, .18); p.streak = 0; this.knock(p, -p.face * 12, (this.rnd() - .5) * 10, 1.5, 'down', f); this.emit('block', { p: f, f: p, dunk: 1 }); return; } else if (this.rnd() < .45) { this.knock(f, p.face * 15, (this.rnd() - .5) * 16, 1.5, 'down', p); this.emit('poster', { p, f }); } }
      if (u >= 1) { if (b.h === p) { this.score2(p, 2, 'dunk'); this.set(p, 'hang'); } else this.set(p, 'move'); p.vx = p.vz = 0; p.vy = 0; }
    }
    if (p.stamp > 0) for (const f of this.foes(p)) if (!(this.inb && this.inb.p === f) && hyp(f.x - p.x, f.z - p.z) < 3.8 && f.y < 2 && f.st !== 'down' && f.st !== 'squash' && !f.giant) { const had = b.h === f; this.knock(f, p.vx * .7, (f.z - p.z) * 6, 1.7, 'down', p); this.emit('shove', { p, f }); if (had) { this.newShot = 1; this.give(p); } }
    if (p.giant > 0 && p.st === 'move') for (const f of this.foes(p)) if (!(this.inb && this.inb.p === f) && hyp(f.x - p.x, f.z - p.z) < 3.6 && f.y < 1 && f.st === 'move' && !f.giant) { this.knock(f, (f.x - p.x) * 6, (f.z - p.z) * 5, 1.4, 'down', p); this.emit('shove', { p, f }); }
    if (p.st !== 'dunk') { if (p.st !== 'hang' && p.st !== 'rocket') { p.y += p.vy * dt; p.vy -= G * (this.mods.moon ? .55 : 1) * dt; if (p.y <= 0) { if (p.vy < -14) this.emit('land', { p }); p.y = 0; p.vy = Math.max(0, p.vy); } } p.x += p.vx * dt; p.z += p.vz * dt; }
    const over = Math.abs(p.x) - 43.5; if (over > 0) p.x = this.inb && this.inb.p === p ? clamp(p.x, -OUT, OUT) : Math.sign(p.x) * (43.5 + Math.max(0, Math.min(over, OUT - 43.5) - 9 * dt)); // only the inbounder may stand out of bounds; afterwards he comes back in
    p.z = clamp(p.z, .8, 29.2);
  }

  ballStep(dt) {
    const b = this.ball; b.t += dt; const h = b.h;
    if (h) { b.x = h.x + h.face * 1.8; b.z = h.z; b.y = h.y + (h.st === 'move' ? 3 : h.c.ht); if (b.st === 'reach') { const u = clamp(h.t / .58); b.x = h.x + (this.hx(h.team) - h.x) * u; b.z = h.z + (HZ - h.z) * u; b.y = h.c.ht * .8 + (HY + 1 - h.c.ht * .8) * u + 5 * 4 * u * (1 - u); } return; }
    if (b.st === 'wait') return;
    if (b.st === 'net') { b.y -= (6 + b.t * 34) * dt; if (b.y < 7) { b.st = 'loose'; if (this.inb) { b.vx = this.inb.side * 7; b.vz = 6; } else { b.vx = (this.rnd() - .5) * 4 - Math.sign(b.x) * 2; b.vz = (this.rnd() - .5) * 5; } b.vy = -9; } return; }
    const g = b.st === 'loose' ? 44 : b.g, oy = b.y; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt - .5 * g * dt * dt; b.vy -= g * dt;
    if (b.st === 'shot') {
      for (const p of this.pl) if (p.team !== b.shooter.team && p.st === 'block' && p.y > .5) { const hy = p.y + p.c.ht * p.big * 1.16, dx = b.x - p.x, dz = b.z - p.z; if (hyp(dx, dz) < 2.5 * p.big && b.y < hy + 1.4 && b.y > hy - 4.5 * p.big) { const hd = hyp(b.x - this.hx(b.shooter.team), b.z - HZ); if (b.vy < 0 && hd < 7 && b.y > 10.5) { if (!p.hot && !p.giant) { this.emit('goaltend', { p }); this.score2(b.shooter, b.pts, 'goal'); return; } } p.blk++; this.addGag(p.team, .18); b.shooter.streak = 0; this.newShot = 1; const s = b.shooter.team ? 1 : -1; this.emit('block', { p, f: b.shooter }); this.loose(s * (10 + this.rnd() * 14), 8 + this.rnd() * 6, (this.rnd() - .5) * 22); return; } }
      if (b.t >= b.T) { const p = b.shooter; if (b.made) this.score2(p, b.pts, b.pts === 3 ? 'three' : 'two'); else { if (p.hot && this.rnd() < .0) p.hot = 0; p.streak = 0; if (p.hot) { p.hot = 0; this.emit('cool', { p }); } const s = p.team ? 1 : -1; this.emit('miss', { p, x: b.x, y: b.y }); this.newShot = 1; this.loose(s * (3 + this.rnd() * 13), 11 + this.rnd() * 8, (this.rnd() - .5) * 20); b.y = HY + .8; } } return;
    }
    if (b.st === 'pass') {
      const m = b.to; if (b.oop) { if (m.st !== 'dunk') { this.loose(b.vx * .4, 2, b.vz * .4); return; } if (b.t >= b.T) { b.st = 'dunk'; b.h = m; m.hold = 0; this.poss = m.team; this.emit('oopcatch', { p: m }); for (const h2 of this.hum) if (h2.team === m.team && !h2.lock) h2.cur = m.i; } return; }
      // a plain pass always flies to where the teammate is now, however the player steers while it is in the air. Only a defender standing in the way can take it
      const drop = () => { for (const k of this.pl) delete b['i' + k.i]; }, u = clamp(b.t / b.T), ty = m.y + m.c.ht * m.big * .55; if (['down', 'squash'].includes(m.st)) { drop(); this.loose(b.vx * .3, 4, b.vz * .3); return; }
      b.x = b.x0 + (m.x - b.x0) * u; b.z = b.z0 + (m.z - b.z0) * u; b.y = b.y0 + (ty - b.y0) * u + 4 * u * (1 - u) * Math.min(3, b.T * 5);
      if (u > .15 && u < .85) for (const f of this.foes(m)) if (f.st === 'move' && hyp(f.x - b.x, f.z - b.z) < 1.8 && !b['i' + f.i]) { b['i' + f.i] = 1; if (this.rnd() < (this.hasHuman(m.team) ? this.diff.pick : .1 + f.s.def * .015)) { f.stl++; drop(); this.addGag(f.team, .12); this.newShot = 1; this.give(f); this.emit('steal', { p: f, pass: 1 }); return; } }
      if (u >= 1) { drop(); if (m.st !== 'move' && m.st !== 'dunk') this.set(m, 'move'); this.give(m); this.emit('catch', { p: m }); } return;
    }
    // loose ball
    if (b.y < .6) { b.y = .6; if (b.vy < -4) { b.vy *= -.66; b.vx *= .8; b.vz *= .8; this.emit('bounce', { v: -b.vy }); } else { b.vy = 0; b.vx *= 1 - 2 * dt; b.vz *= 1 - 2 * dt; } } if (Math.abs(b.x) > 43) { b.x = 43 * Math.sign(b.x); b.vx *= -.6; } if (b.z < 1 || b.z > 29) { b.z = clamp(b.z, 1, 29); b.vz *= -.6; }
    if (this.phase === 'dead' && this.pt < .35) return; if (b.t < .12) return; let best = null, bd = 9; for (const p of this.pl) { if ((this.inb && this.inb.p !== p) || ['down', 'squash', 'dunk', 'hang', 'reach', 'cast'].includes(p.st) || (b.only != null && b.only !== p.team)) continue; const d = hyp(p.x - b.x, p.z - b.z), top = p.y + p.c.ht * p.big * (p.st === 'block' ? 1.3 : .98); if (d < 3 * p.big && b.y < top && b.y > p.y - 1 && d < bd) { bd = d; best = p; } }
    if (best) { const reb = this.lastMiss; this.give(best); this.lastMiss = 0; if (best.st === 'block') { this.set(best, 'move'); } this.emit('grab', { p: best }); if (!this.inb && (this.phase === 'dead' || this.phase === 'tip')) { this.phase = 'live'; this.shot = TUNE.clock; } } else if (b.only != null && this.phase === 'dead' && this.pt > 2.6) { const p = this.inb ? this.inb.p : this.near(b.only, b.x, b.z); b.only = null; this.give(p); if (!this.inb) { this.phase = 'live'; this.shot = TUNE.clock; } }
  }

  // ---- after a score: one player of the other team fetches the ball, steps over the baseline and passes it in ----
  inbound(p, a, dt) { // replaces that player's buttons; only PASS still counts
    const n = this.inb, b = this.ball, m = this.mate(p), has = b.h === p, tx = has ? n.side * OUT : b.x, tz = has ? HZ + 6 : b.z, dx = tx - p.x, dz = tz - p.z, d = hyp(dx, dz), o = { mx: 0, mz: 0 }; if (a.passP) n.want = 1;
    if (d > .6 && !n.set) { const f = Math.min(1, d / 2); o.mx = dx / d * f; o.mz = dz / d * f; return o; } if (!has) return o;
    if (!n.set) { n.set = 1; this.emit('inbound', { p }); } n.t += dt; p.vx *= .8; p.vz *= .8; p.face = -n.side;
    if (m.st === 'move' && p.st === 'move' && n.t > .3 && (n.want || n.t > (this.isHuman(p) ? 2.6 : .5))) { this.inb = null; this.phase = 'live'; this.shot = TUNE.clock; this.pass(p, 0); } return o;
  }

  // ---- computer players ----
  think(p, dt) {
    const a = { mx: 0, mz: 0, turbo: 0, shoot: 0, shootP: 0, passP: 0, gagP: 0, q: undefined }, b = this.ball, A = p.ai, cpu = !this.hum.some(h => h.team === p.team), D = p.bot ? p.bot : cpu ? this.diff : MATE, m = this.mate(p), foes = this.foes(p), dir = p.team ? -1 : 1, go = (x, z, t, stop = 1) => { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); if (d > stop) { const f = Math.min(1, d / 3); a.mx = dx / d * f; a.mz = dz / d * f; } if (t) a.turbo = 1; return d; }, chance = r => this.rnd() < r * dt;
    if (this.phase === 'over' || this.phase === 'qend') return a; A.n -= dt; const mine = b.h && b.h.team === p.team, full = this.gag[p.team] >= 1 && cpu;
    if (this.inb) { const s = this.inb.side; if (p === this.mate(this.inb.p)) go(s * 29, HZ - 3, 0); else if (p !== this.inb.p) go(s * (8 + p.slot * 12), HZ + (p.slot ? 5 : -5), 0); return a; } // get open for the pass in, or fall back on defence
    if (b.h === p) {
      const hx = this.hx(p.team), d = this.dist(p); let nf = null, nd = 99; for (const f of foes) { const e = hyp(f.x - p.x, f.z - p.z) + (f.st === 'down' || f.st === 'squash' ? 15 : 0); if (e < nd) { nd = e; nf = f; } } const open = nd > 6, blocked = nf && (nf.x - p.x) * dir > 0 && Math.abs(nf.z - p.z) < 4.5 && (nf.x - p.x) * dir < 9;
      if (full && (p.c.gag === 'reach' ? d < 34 : p.c.gag === 'rocket' ? d < 40 : 1) && chance(.9)) { a.gagP = 1; return a; } if (p.st !== 'move') return a;
      if (this.canDunk(p, 1) && p.hold > .15 && (!blocked || this.rnd() < .02) && (d < 9 + p.s.dunk * .8 || this.rnd() < .05)) { a.turbo = p.turbo > .1; if (this.canDunk(p, a.turbo)) { a.shootP = 1; go(hx, HZ, a.turbo); return a; } }
      if (A.n <= 0) {
        A.n = .16 + D.react * .5 + this.rnd() * .2; const md = Math.min(...foes.map(f => hyp(f.x - m.x, f.z - m.z) + (f.st === 'down' ? 12 : 0))), q = clamp(.62 + (this.rnd() - .5) * .5); A.side = this.rnd() < .5 ? -1 : 1; const urg = this.shot < 3.5 || this.clock < 1.2; A.act = 0;
        if (urg && d < 40) A.act = 's'; else if (d >= ARC && d < 27 && nd > 6 - p.s.three * .2 && this.rnd() < p.s.three * .09) A.act = 's'; else if (d < ARC && d > 8 && nd > 4.5 && this.rnd() < .3 + p.s.three * .03 - p.s.dunk * .015) A.act = 's'; else if (this.dist(m) < 17 && md > 5 && m.st === 'move' && d < 34 && m.s.dunk > 4 && this.rnd() < .22) A.act = 'o'; else if (this.dist(m) >= ARC && this.dist(m) < 27 && md > 5.5 && this.rnd() < m.s.three * .05) A.act = 'p'; else if (nd < 5 && md > 6 && this.rnd() < .3) A.act = 'p'; else if (md > 9 && this.dist(m) < d - 6 && this.rnd() < .18) A.act = 'p'; else if (nd < 5 && d < 24 && this.rnd() < .08) A.act = 's';
        if (A.act === 's') { a.shootP = 1; a.q = q; } else if (A.act === 'p') a.passP = 1; else if (A.act === 'o') { a.passP = 1; a.turbo = 1; } if (a.shootP || a.passP) { A.act = 0; return a; }
      }
      let tz = HZ; if (blocked) { const s = nf.z > p.z ? -1 : 1; tz = clamp(p.z + (p.z < 5 ? 1 : p.z > 25 ? -1 : s) * 9, 2, 28); } else if (d > 26) tz = p.z + (HZ - p.z) * .3; const shooter = p.s.three >= 8 && d < 27 && d > ARC && open; if (shooter) { a.mx = 0; a.mz = 0; } else go(blocked ? p.x + dir * 7 : hx, tz, p.turbo > .25 && (d < 24 || nd < 7) && this.rnd() < D.turbo * 1.2); return a;
    }
    if (b.st === 'loose' || b.st === 'net' || b.st === 'shot' || b.st === 'wait') { // rebounds and scrambles
      const allowed = b.only == null || b.only === p.team; if (this.phase === 'tip' && p.slot) return a; if (b.st === 'wait') return a;
      let tx = b.x + b.vx * .25, tz = b.z + b.vz * .25; if (b.st === 'shot') { const s = this.hx(b.shooter.team); tx = s - Math.sign(s) * (5 + p.slot * 4); tz = HZ + (p.slot ? 5 : -4); } const meNear = this.near(p.team, tx, tz) === p;
      if (allowed && (meNear || b.st === 'shot')) { const d = go(tx, tz, p.turbo > .2 && b.st === 'loose', .4); if (b.st === 'loose' && b.y > p.c.ht && b.y < p.c.ht * 1.3 + 5 && d < 3.2 && b.vy < 6 && p.cd <= 0 && this.rnd() < 7 * dt * (cpu ? D.block : 1)) a.shootP = 1; if (this.phase === 'tip' && b.y < 15 && b.vy < 0 && this.rnd() < 5 * dt * (cpu ? D.block : 1)) a.shootP = 1;
        if (b.st === 'loose' && p.turbo > .5) for (const f of foes) if (hyp(f.x - p.x, f.z - p.z) < 3.5 && f.st === 'move' && chance(.5 * D.shove)) { a.passP = 1; a.turbo = 1; } return a; }
      if (b.only != null && b.only !== p.team) { const s = -dir; go(s * (14 + p.slot * 10), HZ + (p.slot ? 5 : -5), 0); return a; } if (b.only === p.team) { go(dir * -8, p.z < HZ ? 7 : 23, 0); return a; }
      go(tx - dir * 9, tz < HZ ? 22 : 8, 0); return a;
    }
    if (mine || (b.st === 'pass' && b.from.team === p.team)) { // off the ball on offence
      A.sn -= dt; const h = b.h || b.to; if (h === p) { go(p.x, p.z, 0); return a; } if (A.sn <= 0 || A.hz === undefined) { A.sn = 1.3 + this.rnd() * 1.6; const r = this.rnd(), cut = .25 + p.s.dunk * .035; A.spot = r < cut ? 0 : r < cut + .35 ? 1 : 2; A.hz = h.z > HZ ? -1 : 1; }
      const hx = this.hx(p.team), ahead = (h.x * dir) < 2; let x, z; if (ahead) { x = Math.max(h.x * dir + 14, 8) * dir; z = HZ + A.hz * 9; } else if (A.spot === 0) { x = hx - dir * 7; z = HZ + A.hz * 4; } else if (A.spot === 1) { x = hx - dir * 20; z = HZ + A.hz * 12; } else { x = hx - dir * 22.5; z = HZ + A.hz * 7; } go(x, z, (ahead || A.spot === 0) && p.turbo > .5, 1.6);
      for (const f of foes) if (cpu && p.turbo > .6 && hyp(f.x - p.x, f.z - p.z) < 3.8 && f.st === 'move' && chance(.35 * D.shove)) { a.passP = 0; } return a;
    }
    // defence: stay between your man and the hoop
    const h = b.h || b.to || foes[0]; let man = foes[p.slot]; { const c0 = hyp(p.x - foes[0].x, p.z - foes[0].z) + hyp(m.x - foes[1].x, m.z - foes[1].z), c1 = hyp(p.x - foes[1].x, p.z - foes[1].z) + hyp(m.x - foes[0].x, m.z - foes[0].z); if (this.isHuman(m) && b.h && hyp(m.x - b.h.x, m.z - b.h.z) < 9) man = foes[b.h === foes[0] ? 1 : 0]; else man = c0 <= c1 ? foes[0] : foes[1]; if (h.st !== 'down' && p === this.near(p.team, h.x, h.z) && this.dist(h) < 20) man = h; }
    const gx = this.hx(1 - p.team), ux = gx - man.x, uz = HZ - man.z, ud = hyp(ux, uz) || 1, gap = man === h ? 3.6 : 5 + ud * .12, lead = D.react * .25; A.tx = man.x + ux / ud * Math.min(gap, ud * .5) - man.vx * lead; A.tz = man.z + uz / ud * Math.min(gap, ud * .5) - man.vz * lead; if (man !== h && b.h && this.dist(h) < 21 && this.dist(p, 1 - p.team) < 24) { A.tx = gx - Math.sign(gx) * 5; A.tz = HZ + (h.z - HZ) * .3 + (man.z - HZ) * .15; } const beat = (p.x - man.x) * Math.sign(gx) < -1; go(A.tx, A.tz, p.turbo > .15 && (beat || hyp(A.tx - p.x, A.tz - p.z) > 9) && this.rnd() < D.turbo * 1.3, .7);
    const d = hyp(h.x - p.x, h.z - p.z); if (full && chance(p.c.gag === 'reach' || p.c.gag === 'rocket' ? .5 : d < 14 ? .8 : .15) && b.h) { a.gagP = 1; return a; }
    if (b.h && d < 5.4 && p.cd <= 0) { const o = b.h; if (o.st === 'move') { if (p.turbo > .45 && chance(.42 * D.shove)) { a.passP = 1; a.turbo = 1; } else if (chance(.95 * D.steal)) { a.passP = 1; a.turbo = 0; } } if (o.st === 'shoot' && !o.rel && o.t > D.react * .6 && chance(9 * D.block)) a.shootP = 1; }
    if (b.h && b.h.st === 'dunk' && p.cd <= 0) { const k = b.h, e = hyp(k.x - p.x, k.z - p.z); go(k.dk.x1, HZ, 1); if (e < 7 && k.t > D.react * .5 && chance(7 * D.block)) a.shootP = 1; } return a;
  }

  step(dt, inputs = []) {
    this.t += dt; this.pt += dt; const b = this.ball;
    if (this.phase === 'tip' && b.st === 'wait' && this.pt > (this.q === 1 && this.t < 5 ? 2.2 : 1.2)) { b.st = 'loose'; b.y = 6; b.vy = 34 + this.rnd() * 3; b.vx = 0; b.vz = 0; b.t = 0; this.emit('tip'); }
    if (this.phase === 'live') { if (this.clock > 0) { const c0 = this.clock; this.clock = Math.max(0, this.clock - dt); if (c0 > 10 && this.clock <= 10) this.emit('ten'); if (this.clock <= 0) this.emit('buzzer'); if (b.h || b.st === 'pass') { const s0 = this.shot; this.shot -= dt; if (s0 > 0 && this.shot <= 0 && !['shoot', 'dunk', 'reach'].includes(b.h && b.h.st)) { const t = this.poss; this.emit('violation', { team: t }); b.h = null; b.st = 'loose'; b.vx = b.vz = 0; b.vy = 4; b.only = 1 - t; this.phase = 'dead'; this.pt = 0; this.newShot = 1; } } }
      if (this.clock <= 0 && !(b.st === 'shot' || b.st === 'dunk' || b.st === 'reach' || (b.st === 'pass' && b.oop) || (b.h && b.h.st === 'shoot' && b.h.t < .7))) this.endQ(); }
    if (this.phase === 'dead') { if (this.clock <= 0 && this.pt > 1) this.endQ(); }
    if (this.phase === 'qend' && this.pt > 3.2) { if (this.over) { this.phase = 'over'; this.emit('over'); } else { this.q++; this.clock = this.q > 4 ? Math.min(30, this.qlen) : this.qlen; this.tip(); this.emit('quarter', { q: this.q }); } }
    this.gag[0] = clamp(this.gag[0]); for (let t = 0; t < 2; t++) if (this.phase === 'live') this.addGag(t, TUNE.gagTime * dt * (this.mods.gags ? 5 : 1));
    for (const p of this.pl) { let a = null; this.hum.forEach((h, i) => { if (h.cur === p.i && inputs[i]) a = inputs[i]; }); if (!a || this.phase === 'qend' || this.phase === 'over') a = this.think(p, dt); if (this.inb && this.inb.p === p) a = this.inbound(p, a, dt); if (this.phase === 'qend' || this.phase === 'over') { a = { mx: 0, mz: 0 }; if (p.st === 'move' && p.y <= 0 && p.t > .3) { const w = this.over ? this.win === p.team : this.score[p.team] >= this.score[1 - p.team]; this.set(p, w ? 'cheer' : 'sad'); } } else if (p.st === 'cheer' || p.st === 'sad') this.set(p, 'move'); this.act(p, a, dt); }
    for (const p of this.pl) for (const q of this.pl) if (q.i > p.i && p.y < 1 && q.y < 1 && p.st !== 'down' && q.st !== 'down') { const dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz), r = (p.c.w * p.big + q.c.w * q.big) * .5; if (d < r && d > .01) { const k = (r - d) * .5 / d, w = q.s.pow / (p.s.pow + q.s.pow); p.x -= dx * k * 2 * w; p.z -= dz * k * 2 * w; q.x += dx * k * 2 * (1 - w); q.z += dz * k * 2 * (1 - w); } }
    for (const d of this.drops) { d.t += dt; if (d.t < .72) { d.x = d.f.x + d.f.vx * .2; d.z = d.f.z + d.f.vz * .2; } if (d.t > 1 && !d.hit) { d.hit = 1; this.emit('dropland', { d }); for (const f of this.foes(d.by)) if (hyp(f.x - d.x, f.z - d.z) < 4.6 && f.y < 6 && f.st !== 'squash') { if (f.st === 'dunk') f.vy = 0; if (f.st === 'down') f.st = 'move'; this.knock(f, 0, 0, 2.2, 'squash', d.by); } } } this.drops = this.drops.filter(d => d.t < 2.4);
    this.ballStep(dt); if (this.phase === 'tip' && b.h) { this.phase = 'live'; }
  }
  endQ() { this.inb = null; this.phase = 'qend'; this.pt = 0; const tie = this.score[0] === this.score[1]; if (this.q >= 4 && !tie) { this.over = 1; this.win = this.score[0] > this.score[1] ? 0 : 1; } this.ball.h = null; if (this.ball.st !== 'loose') { this.ball.st = 'loose'; this.ball.vx = this.ball.vz = 0; } this.ball.only = 9; this.emit('endq', { q: this.q, over: this.over, tie }); }
  takeEvents() { const e = this.ev; this.ev = []; return e; }
  swap(i) { const h = this.hum[i]; if (h && !h.lock && !(this.ball.h && this.ball.h.i === h.cur)) h.cur ^= 1; }
}
