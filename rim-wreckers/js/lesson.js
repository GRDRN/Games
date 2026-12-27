// The first minute: one pass, one shot and one dunk on a real court, with no clock and nobody defending.
// Practice is the game with a script on top; Coach is the card, the arrow and the glowing button that go with it.
import { Sim, HX, HZ } from './sim.js';
import { DIFF } from './data.js';
export const PASS = 0, SHOT = 1, DUNK = 2, DONE = 3;
const GREEN = .85, KIND_AFTER = 4, SLOW_AFTER = 2; // misses before any shot counts, and before the shot runs in slow motion

export class Practice extends Sim {
  constructor(o) {
    super({ ...o, humans: [{ team: 0, slot: 0, lock: 1 }] }); // locked: the script decides who the player is
    this.free = 1; this.diff = { ...DIFF[0], pick: 0 }; this.n = PASS; this.tries = 0; this.why = ''; this.fetch = 0; this.phase = 'live';
    const at = (i, x, z, face) => Object.assign(this.pl[i], { x, z, face }); at(0, -3, 14, 1); at(1, 19, 20, -1); at(2, 5, 17, -1); at(3, -17, 24, 1); this.give(this.pl[0]);
  }
  get me() { return this.pl[this.hum[0].cur]; }
  step(dt, [a = {}] = []) {
    const me = this.me, has = this.ball.h === me, b = this.ball; a = { ...a, gagP: 0 };
    if (a.passP && this.n !== PASS) { a.passP = 0; if (has) this.emit('nudge'); }
    if (this.n === PASS) { a.turbo = 0; if (a.shootP) this.emit('nudge'); a.shootP = a.shoot = 0; }
    if (this.n === DUNK && a.shootP && has && !this.canDunk(me, a.turbo)) { a.shootP = 0; this.why = super.canDunk(me, 1) ? 'turbo' : 'far'; this.emit('nudge'); }
    if (this.n === DONE) a.shootP = a.passP = 0;
    if (['loose', 'net'].includes(b.st)) b.only = 0; // the other team only watches
    this.clock = this.qlen; this.shot = 18; this.gag[0] = this.gag[1] = 0; for (const p of this.pl) { p.turbo = 1; p.streak = 0; }
    super.step(dt, [a]);
  }
  canDunk(p, turbo) { return this.n === DUNK && super.canDunk(p, turbo); }
  think(p) {
    const a = { mx: 0, mz: 0 }, b = this.ball, go = (x, z) => { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); if (d > 1) { const f = Math.min(1, d / 3) / d; a.mx = dx * f; a.mz = dz * f; } };
    if (p.team) { if (this.n === DUNK && p.slot === 0) go(35, 19); return a; }
    if (this.n === PASS) return a; // open, waiting for the ball
    if (b.h === p) { this.fetch += 1 / 60; if (this.fetch > .3 && p.st === 'move' && this.n < DONE) this.pass(p, 0); }
    else { this.fetch = 0; if (b.st === 'loose' || b.st === 'net') go(b.x, b.z); else go(29, 27); }
    return a;
  }
  pass(p) { if (p === this.me && this.n !== PASS) return; super.pass(p, 0); }
  shootBall(p, q) { // in the green always drops, so the lesson is about timing and not luck
    const good = q > GREEN || this.tries >= KIND_AFTER, t = p.t; this.why = good ? '' : p.tap ? 'tap' : t > .4 ? 'late' : 'early';
    this.rnd = () => good ? 0 : .99; try { super.shootBall(p, q); } finally { delete this.rnd; }
  }
  emit(type, o = {}) {
    super.emit(type, o); if (type === 'miss') this.tries++;
    const next = n => { this.n = n; this.why = ''; super.emit('lesson', { n }); };
    if (type === 'catch' && this.n === PASS) { this.hum[0].cur = o.p.i; next(SHOT); }
    else if (type === 'score' && this.n === SHOT) next(DUNK);
    else if (type === 'score' && this.n === DUNK) { next(DONE); const f = this.pl[2]; if (Math.hypot(f.x - o.p.x, f.z - o.p.z) < 11) this.knock(f, 14, 6, 1.6, 'down', o.p); }
  }
}

const $ = s => document.querySelector(s);
export class Coach {
  // device() is 'touch', 'pad' or 'key'; done() runs once, after the dunk or a skip
  constructor(sim, view, { device, done }) { Object.assign(this, { sim, view, device, done }); this.praise = ''; this.until = 0; this.t = 0; this.last = {}; $('#hud').classList.add('les'); $('#les').hidden = $('#skip').hidden = false; $('#skip').textContent = 'Skip practice'; }
  close() { $('#hud').classList.remove('les'); $('#les').hidden = $('#skip').hidden = $('#mark').hidden = true; for (const e of document.querySelectorAll('#pad .go')) e.classList.remove('go'); }
  event(e) {
    if (e.type === 'lesson') { const s = this.sim; this.praise = [, ['Caught it!', `You're ${s.me.c.name} now. You follow the ball.`], ['That\'s the shot!', 'Green goes in far more often.'], ['You\'re ready!', 'Everything else is in How to Play.']][e.n]; this.until = this.t + (e.n === SHOT ? 1.9 : 1.6); if (e.n === DONE) { this.end = this.t + 3.8; $('#skip').textContent = 'Play now'; } }
    if (e.type === 'nudge') { const c = $('#les'); c.classList.remove('no'); void c.offsetWidth; c.classList.add('no'); }
  }
  words(near, turbo) {
    const s = this.sim, d = this.device(), k = (touch, pad, key) => `<b>${{ touch, pad, key }[d]}</b>`, shoot = k('SHOOT', 'A', 'J'), has = s.ball.h === s.me;
    if (s.n === PASS) return [`${d === 'touch' ? 'Tap' : 'Press'} ${k('PASS', 'X', 'K')}${d === 'touch' ? '' : ' to pass'}`, 'Your teammate is wide open.'];
    if (s.n === SHOT) return [`Hold ${shoot}, let go on green`, { tap: 'That was a quick tap. Keep holding, then let go.', early: 'A little too early. Hold it a bit longer.', late: 'A little too late. Let go sooner.' }[s.why] || 'Watch the marker climb the bar beside you.'];
    if (!has) return ['Now the big one', 'Your teammate is getting the ball for you.'];
    if (!near) return ['Run at the rim', { touch: 'Left thumb steers.', pad: 'The left stick steers.', key: 'Arrows or W A S D.' }[d]];
    if (d === 'key') return [`Hold <b>Shift</b>, press ${shoot} to dunk`, 'Turbo dunks from much farther out.'];
    if (d === 'pad') return [`Hold ${k('', 'RT')}, press ${shoot} to dunk`, 'Turbo dunks from much farther out.'];
    return turbo ? ['Now <b>DUNK</b>!', 'Same button as SHOOT.'] : ['Tap <b>TURBO</b>, then <b>DUNK</b>', s.why === 'turbo' ? 'TURBO first, then DUNK right after it.' : 'One right after the other.'];
  }
  // called every frame; returns true while the shot should run in slow motion
  frame(dt, turbo) {
    this.t += dt; const s = this.sim, me = s.me, has = s.ball.h === me, near = has && s.canDunk(me, 1), cheer = this.t < this.until || s.n === DONE;
    if (this.end && this.t > this.end) { this.end = 0; this.done(); return false; }
    const [h, p] = cheer ? this.praise : this.words(near, turbo), L = this.last;
    if (L.h !== h) { L.h = h; $('#les strong').innerHTML = h; } if (L.p !== p) { L.p = p; $('#les p').textContent = p; }
    if (L.n !== s.n) { L.n = s.n; [...document.querySelectorAll('#les li')].forEach((e, i) => { e.className = i < s.n ? 'ok' : i === s.n ? 'now' : ''; e.textContent = ['Pass', 'Shot', 'Dunk'][i]; }); }
    $('#les').classList.toggle('yay', cheer); $('#les').classList.toggle('away', s.n >= DUNK && (me.st === 'dunk' || (s.n === DONE && this.end > this.t + 1.9))); // the card gets out of the way of the dunk
    const lit = s.n === PASS ? 'bP' : !has || s.n === DONE || me.st === 'dunk' ? '' : s.n === SHOT ? 'bS' : !near ? 'base' : turbo ? 'bS' : 'bT'; if (L.lit !== lit) { L.lit = lit; for (const id of ['bP', 'bS', 'bT', 'base']) $('#' + id).classList.toggle('go', id === lit); }
    const m = s.pl[1], to = s.n === PASS && has ? [m.x, m.c.ht + 1.6, m.z, 'OPEN!'] : s.n === DUNK && has && me.st === 'move' ? [HX, 17.6, HZ, 'DUNK HERE'] : null, e = $('#mark'); e.hidden = !to;
    if (to) { const q = this.view.P(to[0], to[1], to[2]); if (L.m !== to[3]) { L.m = to[3]; e.firstElementChild.textContent = to[3]; } e.style.transform = `translate(${Math.min(this.view.W * .93, q[0])}px,${Math.max(this.view.H * .3, q[1])}px)`; }
    return s.n === SHOT && s.tries >= SLOW_AFTER && me.st === 'shoot' && !me.rel;
  }
}
