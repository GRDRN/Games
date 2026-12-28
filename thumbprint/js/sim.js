// Rules of the attic. No drawing in here, so bots can play it in Node.
export const TUNE = {
  walk: 1.42, accel: 9, minX: 1.15, maxX: 11.55,
  reach: .5,               // how close Nib has to stand to use something
  warn1: 11, warn2: 10.5,  // seconds from the first squeak to the door opening
  glide: 1.15, chase: 1.9, sight: 5.2,
  cover: 5.2, coverRest: 1.5, // seconds she can cup the flame, and how fast her hand cools
  tell: 1.15, gaze: 2.3, grace: .22,
  dig: 2.6,                // seconds elbow-deep in the clay
};
export const SPOTS = [
  { id: 'bed', x: 1.72, label: 'Look' }, { id: 'house', x: 3.25, label: 'Look' }, { id: 'door', x: 4.82, label: 'Listen' },
  { id: 'ward', x: 6.16, label: 'Hide' }, { id: 'wheel', x: 7.35, label: 'Look' }, { id: 'shelf', x: 8.0, label: 'Look closer' },
  { id: 'jar', x: 8.62, label: 'Look' }, { id: 'fire', x: 9.45, label: 'Look' }, { id: 'kiln', x: 10.95, label: 'Open' },
];
const DOOR = 4.82, WARD = 6.16;

export class Sim {
  constructor(o = {}) { this.on = o.on || (() => {}); this.easy = o.easy ? 1 : 0; this.reset(); }
  reset() {
    this.t = 0; this.nib = { x: 2.15, v: 0, dir: 1, act: 'sit', at: 0, dist: 0, hidden: false, lit: false, covered: false };
    this.miss = null; this.beat = 'wake'; this.goal = null; this.key = false; this.shelf = 0; this.hand = 1; this.dig = 0; this.warn = 0; this.doorOpen = 0; this.kiln = false; this.lock = 0; this.seen = {}; this.visit = 0; this.over = null; this.save = null; this.exposed = 0;
  }
  // Checkpoints: just before each visit.
  mark() { this.save = { beat: this.beat, key: this.key, shelf: this.shelf, x: this.nib.x, visit: this.visit, goal: this.goal, seen: { ...this.seen } }; }
  retry() {
    const s = this.save, on = this.on; if (!s) { this.reset(); this.start(); return; }
    this.reset(); Object.assign(this, { beat: s.beat, key: s.key, shelf: s.shelf, visit: s.visit, goal: s.goal, seen: s.seen, save: s }); this.nib.x = s.x; this.nib.lit = true; this.nib.act = 'idle';
    if (s.beat === 'warn1' || s.beat === 'warn2') { this.warn = this.beat === 'warn1' ? TUNE.warn1 : TUNE.warn2; on('squeak', 1); }
    on('goal', this.goal);
  }
  start() { this.nib.act = 'sit'; this.nib.at = 0; this.lock = 1.5; }
  setGoal(g) { if (this.goal !== g) { this.goal = g; this.on('goal', g); } }
  act(a, lock = 0) { this.nib.act = a; this.nib.at = 0; if (lock) this.lock = lock; }
  danger() { return !!this.miss || ['warn1', 'visit1', 'warn2', 'visit2'].includes(this.beat); }
  spot() {
    if (this.nib.hidden || this.lock > 0 || this.over) return null;
    let b = null, d = TUNE.reach; for (const s of SPOTS) { const q = Math.abs(s.x - this.nib.x); if (q < d) { d = q; b = s; } }
    return b;
  }
  label() {
    if (this.nib.hidden) return !this.danger() ? 'Climb out' : this.nib.lit ? 'Cover the flame' : 'Wait';
    if (this.dig > 0) return 'Keep reaching';
    const s = this.spot(); if (!s) return null;
    if (s.id === 'fire' && !this.nib.lit) return 'Light the candle';
    if (s.id === 'jar' && this.beat === 'key') return 'Hold to reach in';
    if (s.id === 'ward' && !['warn1', 'visit1', 'warn2', 'visit2'].includes(this.beat)) return 'Look';
    if (s.id === 'kiln') return this.key ? 'Unlock' : 'Try the door';
    if (s.id === 'fire' && this.seen.fire) return 'Look in the mirror';
    return s.label;
  }
  say(id) { this.on('say', id); }
  press() { // the one action button goes down
    const s = this.spot(), n = this.nib, danger = this.danger(); if (n.hidden && !danger) return this.unhide(); if (!s) return; n.v = 0;
    switch (s.id) {
      case 'fire':
        if (!n.lit) { this.act('reach', 1.5); n.dir = 1; this.later(.75, () => { n.lit = true; this.on('light'); this.setGoal('j2'); this.beat = 'shelf'; }); }
        else { this.say(this.seen.fire ? 'n10' : 'n7'); this.seen.fire = 1; this.act('look', 1); } break;
      case 'shelf':
        if (!n.lit) { this.say('n5'); this.act('look', 1.2); }
        else if (this.beat === 'shelf') {
          this.act('look', 6.6); this.beat = 'child'; this.on('push', 1); this.say('n6');
          this.later(3.2, () => this.say('c1')); this.later(6.6, () => { this.on('push', 0); this.beat = 'warn1'; this.warn = TUNE.warn1; this.setGoal('j3'); this.mark(); this.on('squeak', 1); this.act('fright', .9); });
        } else { this.say('n6'); this.act('look', 1); } break;
      case 'ward':
        if (danger) this.hide(); else { this.say('n3'); this.act('look', .8); } break;
      case 'jar': if (this.beat === 'key') { this.act('dig'); this.dig = .001; this.on('dig', 1); if (!this.seen.jar) { this.seen.jar = 1; this.say('n8'); } } else { this.say(this.key ? 'n4' : 'n8'); this.act('look', .8); } break;
      case 'kiln':
        if (this.key && this.miss) { this.act('fright', .4); break; }
        if (this.key) { this.act('reach', 9); n.dir = 1; this.on('unlock'); this.later(1.1, () => { this.kiln = true; this.beat = 'open'; this.setGoal(null); this.warn = 0; this.on('kiln'); }); this.later(2.4, () => this.say('d1')); this.later(7.4, () => this.say('d2')); this.later(11.4, () => { this.over = 'win'; this.on('win'); }); this.lock = 13; }
        else { this.act('reach', .9); this.on('rattle'); this.say('n9'); } break;
      default: this.say({ bed: 'n1', house: 'n2', wheel: 'n4', door: 'n9' }[s.id]); this.act('look', .8);
    }
  }
  release() { if (this.dig > 0) { this.dig = 0; this.act('idle'); this.on('dig', 0); } }
  hide() { const n = this.nib; n.x = WARD; n.hidden = true; n.act = 'idle'; this.lock = .35; this.on('hide', 1); }
  unhide() { const n = this.nib; if (!n.hidden) return; n.hidden = false; n.covered = false; this.lock = .25; this.on('hide', 0); }
  later(s, f) { (this.q ||= []).push([this.t + s, f]); }

  tick(dt, inp) { // inp: { x: -1..1, hold: bool }
    if (this.over) { this.t += dt; return; }
    this.t += dt; const n = this.nib, T = TUNE; n.at += dt; this.lock = Math.max(0, this.lock - dt);
    if (this.q) { const d = this.q.filter(e => e[0] <= this.t); if (d.length) { this.q = this.q.filter(e => e[0] > this.t); d.forEach(e => e[1]()); } }
    if (this.over) return;
    // walking
    let want = this.lock > 0 || n.hidden || this.dig > 0 ? 0 : Math.abs(inp.x) > .15 ? Math.sign(inp.x) * Math.min(1, .45 + Math.abs(inp.x) * .6) : 0;
    n.v += Math.max(-T.accel * dt, Math.min(T.accel * dt, want * T.walk - n.v)); if (!want && Math.abs(n.v) < .05) n.v = 0;
    if (want) n.dir = Math.sign(want);
    const ox = n.x; n.x = Math.max(T.minX, Math.min(T.maxX, n.x + n.v * dt)); const moved = Math.abs(n.x - ox); n.dist += moved;
    if (moved > 1e-4) { if (n.act !== 'walk') this.act('walk'); } else if (n.act === 'walk' || (this.lock <= 0 && !['idle', 'dig'].includes(n.act))) this.act('idle');
    // the wardrobe: pushing the stick climbs out
    n.covered = n.hidden && inp.hold && this.hand > 0 && !this.burnt;
    if (n.hidden) {
      if (n.covered) { this.hand -= dt / T.cover; if (this.hand <= 0) { this.hand = 0; this.burnt = true; this.on('burn'); } } else this.hand = Math.min(1, this.hand + dt / (T.cover / T.coverRest));
      if (this.burnt && !inp.hold && this.hand > .22) this.burnt = false;
      if (Math.abs(inp.x) > .6 && this.lock <= 0) { this.unhide(); n.dir = Math.sign(inp.x); }
    } else { this.hand = Math.min(1, this.hand + dt / 2); this.burnt = false; }
    // the jar
    if (this.dig > 0) {
      if (!inp.hold) this.release(); else { this.dig += dt; if (this.dig >= T.dig) { this.dig = 0; this.key = true; this.on('dig', 0); this.on('key'); this.beat = 'warn2'; this.warn = T.warn2; this.mark(); this.act('fright', .8); this.later(.9, () => this.on('squeak', 2)); this.setGoal('j3'); } }
    }
    this.missTick(dt, inp);
  }

  missTick(dt) {
    const T = TUNE, n = this.nib;
    if (this.warn > 0 && (this.beat === 'warn1' || this.beat === 'warn2')) {
      const w = this.warn; this.warn -= dt; for (const m of [7.4, 4.4, 1.6]) if (w > m && this.warn <= m) this.on('squeak', m < 3 ? 3 : 2);
      if (this.beat === 'warn1' && w > 5.6 && this.warn <= 5.6) this.say('m1');
      if (this.warn <= 0) {
        this.visit++; this.beat = 'visit' + this.visit; this.doorOpen = 1; this.on('door', 1);
        this.miss = { x: DOOR, y: 2.0, dir: 1, act: 'glide', at: 0, plan: this.visit === 1
          ? [['in'], ['say', 'm2'], ['wait', 1.4], ['go', 3.2], ['look', 1.8], ['go', WARD - .82], ['say', 'm3'], ['lean', 1], ['wait', 1.0], ['go', 7.9], ['look', 1.4], ['say', 'm4'], ['out']]
          : [['in'], ['say', 'm5'], ['wait', 1.1], ['go', WARD - .82], ['lean', .8], ['go', 7.5], ['say', 'm6'], ['look', 2.4], ['back', WARD + .82], ['lean', 0], ['wait', .5], ['say', 'm7'], ['lean', 1.25], ['say', 'm8'], ['wait', 1.2], ['out']], i: 0 };
      }
      return;
    }
    const m = this.miss; if (!m) return; m.at += dt;
    const set = a => { if (m.act !== a) { m.act = a; m.at = 0; } }, next = () => { m.i++; m.at = 0; m.sub = 0; };
    // does she see Nib?
    if (m.mode !== 'hunt' && !n.hidden && m.y < 1.9) {
      const d = n.x - m.x, facing = Math.sign(d) === m.dir || Math.abs(d) < .9; const see = facing && Math.abs(d) < T.sight + (n.lit ? 3 : 0);
      this.exposed = see ? this.exposed + dt : Math.max(0, this.exposed - dt); if (this.exposed > .45) { m.mode = 'hunt'; this.say('m9'); this.on('spotted'); }
    }
    if (m.mode === 'hunt') {
      if (n.hidden) this.unhideForced = 1;
      const d = n.x - m.x; m.y = Math.max(.85, m.y - dt * 1.5);
      if (m.act !== 'grab') { m.dir = Math.sign(d) || 1; if (Math.abs(d) > .95) { set('glide'); m.x += m.dir * T.chase * dt; } else { set('grab'); m.at = 0; this.say('m10'); this.on('grab'); n.hidden && this.unhide(); n.dir = -m.dir; this.act('fright', 9); } }
      else if (m.at > 1.35) { this.over = 'caught'; this.on('caught'); }
      return;
    }
    const s = m.plan[m.i]; if (!s) return;
    switch (s[0]) {
      case 'in': set('glide'); m.y -= dt * 1.0; if (m.y <= .85) { m.y = .85; next(); } break;
      case 'say': this.say(s[1]); next(); break;
      case 'wait': set('stand'); if (m.at > s[1]) next(); break;
      case 'go': case 'back': { const d = s[1] - m.x; m.dir = Math.sign(d) || m.dir; set('glide'); m.x += m.dir * T.glide * dt; if (Math.abs(d) < .04) { m.x = s[1]; next(); } break; }
      case 'look': set('look'); if (m.at > s[1]) next(); break;
      case 'lean': { // she bends to the crack in the wardrobe: a tell, then a long look. 0 = a feint
        m.dir = Math.sign(WARD - m.x); if (!m.sub) { m.sub = 1; m.at = 0; m.act = 'lean'; this.on('lean'); }
        const g = T.gaze * s[1]; m.gaze = m.at > T.tell && m.at < T.tell + g;
        if (m.gaze) { if (n.hidden && n.lit && !n.covered) { m.leak = (m.leak || 0) + dt; if (m.leak > T.grace + this.easy * .5) { m.gaze = false; m.mode = 'hunt'; this.on('spotted'); } } else m.leak = 0; }
        if (m.at > T.tell + g + .25) { m.gaze = false; m.leak = 0; next(); } break;
      }
      case 'out': { const d = DOOR - m.x; if (Math.abs(d) > .05 && m.y < 1) { m.dir = Math.sign(d); set('glide'); m.x += m.dir * T.glide * dt; } else { m.x = DOOR; set('glide'); m.y += dt * .9; if (m.y > 2.1) { this.miss = null; this.doorOpen = 0; this.exposed = 0; this.on('door', 0); this.beat = this.visit === 1 ? 'key' : 'kiln'; this.setGoal(this.visit === 1 ? 'j4' : 'j5'); if (this.visit === 1) this.save = { ...this.save, beat: 'key', goal: 'j4', visit: 1, x: WARD, seen: { ...this.seen } }; else this.save = { ...this.save, beat: 'kiln', goal: 'j5', visit: 2, x: WARD }; } } break; }
    }
  }
}
