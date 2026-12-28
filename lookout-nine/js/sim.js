// Lookout Nine: all the rules, with nothing drawn. Runs the same in the page and in Node, so bots can play it.
// North is -z. The fire is at 0,0. Things are built on a grid of 2 m squares: walls on the edges, the rest inside a square.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, hyp = Math.hypot;
export const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

export const TUNE = {
  day: [210, 150, 145, 140, 140, 140, 140], dusk: 26, night: 125, dawn: 9,
  walk: 3.0, run: 5.2, hungerRate: .16, starve: 1.1, heal: 1.7,
  burnDay: .06, burnNight: .50, burnMore: .035, burnLast: 1.05, log: 7, coals: 20,
  swing: .58, hitAt: .2, reach: 2.5, axe: 34, steel: 58,
  foes: [2, 4, 5, 6, 7, 7, 8], alive: 4, foeHp: 60, foeHpMore: 4, foeHit: 9, foeWall: 12, foeSpeed: 2.4,
  cap: 30, capShed: 90, treeHits: 4, treeWood: 6, eat: 24,
};
export const PIECES = {
  wall: { name: 'Log wall', wood: 4, hp: 110, edge: 1, tip: 'Blocks the way in' },
  stone: { name: 'Stone wall', wood: 2, stone: 5, hp: 280, edge: 1, tip: 'Stands far longer' },
  gate: { name: 'Gate', wood: 4, scrap: 1, hp: 120, edge: 1, tip: 'Opens for you, not for them' },
  spikes: { name: 'Spikes', wood: 3, hp: 5, tip: 'Hurts what walks in' },
  torch: { name: 'Torch', wood: 2, scrap: 1, hp: 60, tip: 'A small light they avoid' },
  snare: { name: 'Bell snare', wood: 1, scrap: 2, hp: 1, tip: 'Rings and holds one' },
  shed: { name: 'Woodshed', wood: 10, scrap: 2, hp: 160, solid: .8, tip: 'Carry up to 90 wood' },
  bench: { name: 'Workbench', wood: 6, stone: 4, hp: 160, solid: .75, tip: 'Make flares and a better axe' },
};
export const CRAFT = {
  flare: { name: 'Flare', wood: 1, scrap: 2, tip: 'Throw it. Everything runs.' },
  steel: { name: 'Sharpened axe', stone: 6, scrap: 5, tip: 'Hits much harder', once: 1 },
  coat: { name: 'Padded coat', scrap: 6, wood: 2, tip: 'Their hands do a third less', once: 1 },
};
export const CELL = 2, GN = 7, EDGE = 62;
export const ground = (x, z) => {
  const d = hyp(x, z), k = clamp((d - 11) / 16); const w = k * k * (3 - 2 * k);
  return w * (Math.sin(x * .071 + 1.3) * 1.15 + Math.cos(z * .083 - .4) * 1.05 + Math.sin((x + z) * .047) * 1.5 + Math.sin(x * .23) * Math.cos(z * .19) * .28 + Math.max(0, d - 52) * .11) + Math.sin(x * .6) * Math.cos(z * .53) * .035;
};
export const SITES = [
  { id: 'truck', x: 31, z: -9, r: 2.6, yaw: .5, name: 'Search the truck' }, { id: 'tent', x: -27, z: 15, r: 1.6, yaw: 2.75, name: 'Search the tent' },
  { id: 'tower', x: 7, z: -21, r: 0, yaw: .2, name: 'Search the ashes' }, { id: 'stand', x: -21, z: -27, r: .9, yaw: 1.2, name: 'Search the deer stand' },
  { id: 'crates', x: 19, z: 27, r: 1.1, yaw: 2.1, name: 'Search the crates' }, { id: 'well', x: -40, z: -4, r: 1.2, yaw: 0, name: 'Search the old well' },
  { id: 'grave', x: 41, z: 17, r: .6, yaw: -1.2, name: 'Look at the graves' },
];
export const PAGE_AT = ['tower', 'tent', 'truck', 'stand', 'well', 'grave', 'crates'];
export const RADIO = { x: -3.1, z: 2.3 };

function plant() { // where everything in the woods stands: the same woods every time
  const R = seeded(907), trees = [], near = (x, z, d) => trees.some(t => hyp(t.x - x, t.z - z) < d), free = (x, z, m) => SITES.every(s => hyp(s.x - x, s.z - z) > s.r + m);
  for (let k = 0; k < 9000 && trees.length < 620; k++) {
    const a = R() * 6.2832, d = 15.5 + Math.sqrt(R()) * 72, x = Math.sin(a) * d, z = Math.cos(a) * d; if (d > 87) continue;
    const big = R() < .62; if (near(x, z, big ? 3.05 : 2.1) || !free(x, z, 1.9)) continue;
    const q = R(), kind = big ? (q < .74 ? 'pine' : q < .88 ? 'whiteoak' : 'redoak') : (q < .3 ? 'cedar' : q < .55 ? 'holly' : q < .8 ? 'beech' : 'maple');
    const s = big ? .72 + R() * .38 : .6 + R() * .5;
    trees.push({ i: trees.length, x, z, k: kind, v: R() * 2 | 0, s, yaw: R() * 6.28, r: big ? (kind === 'pine' ? .24 : .33) * s : .11, big, hp: big ? TUNE.treeHits : 2, up: true });
  }
  const rocks = [], bushes = []; let k = 0;
  while (rocks.length < 26 && k++ < 3000) { const a = R() * 6.28, d = 14 + R() * 42, x = Math.sin(a) * d, z = Math.cos(a) * d; if (near(x, z, 1.5) || !free(x, z, 1.8) || rocks.some(r => hyp(r.x - x, r.z - z) < 4)) continue; rocks.push({ i: rocks.length, x, z, s: .7 + R() * .55, yaw: R() * 6.28, v: R() * 3 | 0, hp: 9 }); }
  k = 0; while (bushes.length < 22 && k++ < 3000) { const a = R() * 6.28, d = 14 + R() * 40, x = Math.sin(a) * d, z = Math.cos(a) * d; if (near(x, z, 1.1) || !free(x, z, 1.4) || bushes.some(r => hyp(r.x - x, r.z - z) < 5)) continue; bushes.push({ i: bushes.length, x, z, s: .8 + R() * .4, yaw: R() * 6.28, n: 2 }); }
  return { trees, rocks, bushes };
}
export const ekey = (d, i, j) => d + i + ',' + j, ckey = (i, j) => 'c' + i + ',' + j;
// where a wall lies: d 'h' runs along x on the north side of square i,j; 'v' runs along z on its west side
export const edgePos = (d, i, j) => d === 'h' ? { x: i * CELL, z: (j - .5) * CELL, yaw: 0 } : { x: (i - .5) * CELL, z: j * CELL, yaw: Math.PI / 2 };

export class Sim {
  constructor(save, seed = Date.now()) {
    this.R = seeded(seed | 0); Object.assign(this, plant()); this.ev = []; this.foes = []; this.flares = []; this.falls = []; this.drops = []; this.rot = 0; this.flipped = 0; this.auto = '';
    this.p = { x: 1.6, z: 3.4, yaw: .45, pitch: 0, vx: 0, vz: 0, hp: 100, food: 78, stam: 1, swing: 0, hit: 0, sp: 0, hurt: 0 };
    this.inv = { wood: 6, stone: 0, scrap: 0, food: 1, flare: 1 }; this.has = {}; this.b = new Map();
    this.day = 1; this.ph = 'day'; this.t = 0; this.fuel = 46; this.time = 0; this.pages = []; this.searched = {}; this.left = 0; this.next = 0; this.breath = 0; this.gust = 0; this.radio = true; this.low4 = false; this.taught = 0; this.stats = { trees: 0, kills: 0, built: 0 };
    this.tall = { a: 2.4, d: 60, x: 0, z: 60, want: 60, near: 0, on: false, scared: 0, reach: 0 }; this.watch = null; this.over = null; this.flow = new Float32Array((2 * GN + 1) ** 2); this.flowT = 0;
    if (save) this.load(save);
  }
  say(t, o) { this.ev.push({ t, ...o }); }
  get len() { return this.ph === 'day' ? TUNE.day[this.day - 1] : TUNE[this.ph]; }
  get dark() { return this.ph === 'night'; }
  get cap() { return [...this.b.values()].some(b => b.k === 'shed') ? TUNE.capShed : TUNE.cap; }
  get lightR() { return this.fuel <= 0 ? 0 : 3 + 7.5 * Math.pow(this.fuel / 100, .7); }
  add(k, n) { const m = k === 'wood' ? this.cap : k === 'food' ? 9 : k === 'flare' ? 6 : 60, was = this.inv[k]; this.inv[k] = Math.min(m, was + n); const got = this.inv[k] - was; this.say('got', { k, n: got, full: got < n }); return got; }
  pay(c, dry) { for (const k of ['wood', 'stone', 'scrap']) if ((c[k] || 0) > this.inv[k]) return false; if (!dry) for (const k of ['wood', 'stone', 'scrap']) this.inv[k] -= c[k] || 0; return true; }

  save() {
    return { v: 1, day: this.day, ph: this.ph, t: this.t, fuel: this.fuel, inv: this.inv, has: this.has, p: { x: this.p.x, z: this.p.z, yaw: this.p.yaw, hp: this.p.hp, food: this.p.food }, b: [...this.b.values()].map(b => [b.k, b.d || 0, b.i, b.j, b.hp, b.f]), cut: this.trees.filter(t => !t.up).map(t => t.i), rocks: this.rocks.map(r => r.hp), bush: this.bushes.map(b => b.n), pages: this.pages, searched: this.searched, taught: this.taught, low4: this.low4, stats: this.stats, logs: this.drops.map(o => [+o.x.toFixed(2), +o.z.toFixed(2), +o.yaw.toFixed(2), +o.r.toFixed(3)]).concat(this.falls.filter(f => !f.brk).flatMap(f => this.along(f).map(o => [+o.x.toFixed(2), +o.z.toFixed(2), +o.yaw.toFixed(2), +o.r.toFixed(3)]))), help: this.help || 0 };
  }
  load(s) {
    Object.assign(this, { day: s.day, ph: s.ph, t: s.t, fuel: s.fuel, has: { ...s.has }, pages: [...s.pages], searched: { ...s.searched }, taught: s.taught, low4: s.low4, help: s.help || 0, stats: { ...s.stats } }); Object.assign(this.inv, s.inv); Object.assign(this.p, s.p);
    for (const i of s.cut) if (this.trees[i]) this.trees[i].up = false; s.rocks.forEach((h, i) => { if (this.rocks[i]) this.rocks[i].hp = h; }); s.bush.forEach((n, i) => { if (this.bushes[i]) this.bushes[i].n = n; });
    this.drops = (s.logs || []).map(([x, z, yaw, r]) => ({ x, z, yaw, r, y: ground(x, z) + r, roll: 0, down: 1, t: 9 }));
    for (const [k, d, i, j, hp, f] of s.b) if (PIECES[k]) this.set(k, d, i, j, hp, f);
  }

  // ---------------------------------------------------------------- building
  set(k, d, i, j, hp, f) { const P = PIECES[k], key = P.edge ? ekey(d, i, j) : ckey(i, j), at = P.edge ? edgePos(d, i, j) : { x: i * CELL, z: j * CELL, yaw: 0 }, b = { k, d, i, j, key, hp: hp ?? P.hp, max: P.hp, lit: true, armed: true, open: 0, shake: 0, f: f ?? this.inward(k, d, i, j), ...at }; this.b.set(key, b); return b; }
  // which way a piece faces when nobody has turned it: rails and doors toward the fire, so a row always matches
  inward(k, d, i, j) { if (PIECES[k].edge) return d === 'h' ? (j > .5 ? 1 : 0) : (i > .5 ? 1 : 0); return Math.abs(i) > Math.abs(j) ? 1 : 0; }
  // the piece next to this one in the same row, if there is one
  row(d, i, j) { for (const q of [-1, 1]) { const b = this.b.get(d === 'h' ? ekey(d, i + q, j) : ekey(d, i, j + q)); if (b) return b; } return null; }
  // Turn: a quarter turn. Flip: front to back. They work on the piece you are about to place, or on a built one you point at
  turn(k) {
    const q = this.spot(k), b = q.old; if (!b) { this.rot = (this.rot + 1) % 4; return; } if (!PIECES[b.k].edge) { b.f = (b.f + 1) % 4; this.say('turned', { b }); return; }
    const p = this.p, x = p.x - Math.sin(p.yaw) * 2.3, z = p.z - Math.cos(p.yaw) * 2.3, { i, j } = b, L = (b.d === 'h' ? [['v', i, j - 1], ['v', i, j], ['v', i + 1, j - 1], ['v', i + 1, j]] : [['h', i - 1, j], ['h', i, j], ['h', i - 1, j + 1], ['h', i, j + 1]]).filter(([d, a, c]) => !this.b.has(ekey(d, a, c)) && Math.max(Math.abs(a), Math.abs(c)) <= GN - 1).map(e => ({ e, at: edgePos(...e) })).filter(o => hyp(o.at.x, o.at.z) <= 13.6 && hyp(o.at.x, o.at.z) >= .9).sort((a, c) => hyp(a.at.x - x, a.at.z - z) - hyp(c.at.x - x, c.at.z - z));
    if (!L.length) return this.say('no', { why: 'No room to turn it' }); this.b.delete(b.key); const [d, a, c] = L[0].e, n = this.set(b.k, d, a, c, b.hp, this.row(d, a, c)?.f); n.open = 0; this.flowT = 0; this.say('turned', { b: n });
  }
  flip(k) { const b = this.spot(k).old; if (!b) { this.flipped ^= 1; return; } b.f = PIECES[b.k].edge ? b.f ^ 1 : (b.f + 2) % 4; this.say('turned', { b }); }
  // the spot in front of the player that a piece would take
  spot(k) {
    const p = this.p, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), P = PIECES[k], x = p.x + fx * 2.3, z = p.z + fz * 2.3; let q;
    if (P.edge) { let d = Math.abs(fz) > Math.abs(fx) ? 'h' : 'v'; const cell = d => d === 'h' ? [d, Math.round(x / CELL), Math.round(z / CELL + .5)] : [d, Math.round(x / CELL + .5), Math.round(z / CELL)];
      if (Math.abs(Math.abs(fz) - Math.abs(fx)) < .32) { const o = d === 'h' ? 'v' : 'h'; if (!this.row(...cell(d)) && this.row(...cell(o))) d = o; } // half way between two directions, carry on the row that is there
      if (this.auto !== d) { this.auto = d; this.rot = 0; } if (this.rot & 1) d = d === 'h' ? 'v' : 'h'; q = d === 'h' ? { d, i: Math.round(x / CELL), j: Math.round(z / CELL + .5) } : { d, i: Math.round(x / CELL + .5), j: Math.round(z / CELL) }; Object.assign(q, edgePos(d, q.i, q.j)); q.key = ekey(d, q.i, q.j); q.f = (this.row(d, q.i, q.j)?.f ?? this.inward(k, d, q.i, q.j)) ^ this.flipped ^ (this.rot >> 1); }
    else { q = { d: 0, i: Math.round(x / CELL), j: Math.round(z / CELL) }; q.x = q.i * CELL; q.z = q.j * CELL; q.yaw = 0; q.key = ckey(q.i, q.j); q.f = (this.inward(k, 0, q.i, q.j) + this.rot + this.flipped * 2) % 4; }
    const old = this.b.get(q.key); q.why = ''; q.old = old && !(k === 'stone' && old.k === 'wall') ? old : null;
    if (Math.max(Math.abs(q.i), Math.abs(q.j)) > GN - 1 || hyp(q.x, q.z) > 13.6) q.why = 'Too far from the fire';
    else if (old && !(k === 'stone' && old.k === 'wall')) q.why = 'Already built here. Turn or Flip changes it.';
    else if (!P.edge && q.i === 0 && q.j === 0 || hyp(q.x, q.z) < .9) q.why = 'The fire is there';
    else if (!P.edge && hyp(q.x - RADIO.x, q.z - RADIO.z) < 1.3) q.why = 'The radio is there';
    else if (P.solid && hyp(q.x - p.x, q.z - p.z) < P.solid + .35) q.why = 'Step back a little';
    else if (!this.pay(P, true)) q.why = 'Not enough ' + ['wood', 'stone', 'scrap'].filter(m => (P[m] || 0) > this.inv[m]).join(' or ');
    return q;
  }
  build(k) { const q = this.spot(k); if (q.why) { this.say('no', { why: q.why }); return false; } this.pay(PIECES[k]); const b = this.set(k, q.d, q.i, q.j, undefined, q.f); this.flipped = 0; this.stats.built++; this.flowT = 0; this.say('built', { b }); if (this.taught === 2 && PIECES[k].edge) this.teach(3); return true; }
  remove(b) { this.b.delete(b.key); this.flowT = 0; }
  // take down whatever you face: half the wood back, all of it on the last night
  take() { const b = this.facing(); if (!b) { this.say('no', { why: 'Face something you built' }); return; } const P = PIECES[b.k]; this.remove(b); this.say('taken', { b }); this.add('wood', this.day === 7 ? P.wood : Math.ceil(P.wood / 2)); if (P.scrap) this.add('scrap', 1); }
  facing(r = 2.9) { const p = this.p, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); let best = null, bs = .55; for (const b of this.b.values()) { const dx = b.x - p.x, dz = b.z - p.z, d = hyp(dx, dz); if (d > r) continue; const s = (dx * fx + dz * fz) / Math.max(d, .3) - d * .08; if (s > bs) { bs = s; best = b; } } return best; }
  craft(k) { const c = CRAFT[k]; if (c.once && this.has[k]) return; if (!this.pay(c, true)) return this.say('no', { why: 'Not enough yet' }); this.pay(c); if (c.once) this.has[k] = 1; else this.add(k, 1); this.say('craft', { k }); }

  // ---------------------------------------------------------------- what the Use button would do now
  use() {
    const p = this.p, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), L = [], put = (o, r, a, label, go, bias = 0) => { const dx = o.x - p.x, dz = o.z - p.z, d = hyp(dx, dz); if (d > r) return; const f = (dx * fx + dz * fz) / Math.max(d, .2); if (d > 1.1 && f < a) return; L.push({ s: f - d * .3 + bias, label, go, x: o.x, z: o.z }); };
    if (this.inv.radio) put({ x: 0, z: 0 }, 3.2, .3, 'Burn the radio', () => this.burnRadio(), 2);
    else put({ x: 0, z: 0 }, 3, .4, this.inv.wood ? this.fuel > 96 ? 'The fire is high' : 'Feed the fire' : 'No wood', () => this.feed(), .25);
    if (this.last && this.radio) put(RADIO, 2.4, .3, 'Take the radio', () => { this.radio = false; this.inv.radio = 1; this.say('tookradio'); }, 1);
    for (const s of SITES) { const page = this.pageDay() === s.id; if (this.searched[s.id] >= this.day && !page) continue; put(s, s.r + 1.9, .1, s.name, () => this.search(s), .3); }
    for (const b of this.bushes) if (b.n > 0) put(b, 2, .3, 'Pick berries', () => { b.n--; this.add('food', 1); this.say('pick', { b }); });
    for (const b of this.b.values()) {
      if (b.k === 'torch' && !b.lit) put(b, 2.4, .3, 'Light the torch', () => { b.lit = true; this.say('light', { b }); }, .2);
      if (b.k === 'bench') put(b, 2.4, .3, 'Workbench', () => this.say('bench'), .1);
      if (PIECES[b.k].hp > 50 && b.hp < b.max * .75 && this.inv.wood > 0) put(b, 2.4, .5, 'Mend it', () => { this.inv.wood--; b.hp = Math.min(b.max, b.hp + 45); this.say('mend', { b }); }, .05);
    }
    if (this.ph === 'day' && this.taught >= 4 && this.inv.wood === 0) put({ x: 0, z: 0 }, 3, .4, 'Wait for dark', () => this.skip(), .1);
    L.sort((a, b) => b.s - a.s); return L[0] || null;
  }
  skip() { if (this.ph === 'day') { this.t = Math.max(this.t, this.len - 1); this.say('skip'); } }
  feed() { if (this.inv.wood < 1) return this.say('no', { why: 'No wood' }); if (this.fuel > 96) return this.say('no', { why: 'The fire is high' }); this.inv.wood--; const was = this.fuel; this.fuel = Math.min(100, Math.max(this.fuel, 4) + TUNE.log); this.say('feed', { was }); if (this.taught === 1) this.teach(2); }
  burnRadio() { this.inv.radio = 0; this.fuel = 100; this.burned = true; this.tall.scared = 99; this.t = Math.max(this.t, this.len - 7); for (const f of this.foes) f.st = 'flee', f.wait = 20; this.say('burnradio'); }
  eat() { if (this.inv.food < 1) return this.say('no', { why: 'Nothing to eat' }); if (this.p.food > 92) return this.say('no', { why: "You're not hungry" }); this.inv.food--; this.p.food = Math.min(100, this.p.food + TUNE.eat); this.p.hp = Math.min(100, this.p.hp + 5); this.say('eat'); }
  pageDay() { return this.pages.length < this.day && this.day <= 7 ? PAGE_AT[this.pages.length] : null; }
  search(s) {
    if (this.pageDay() === s.id) { this.pages.push(this.pages.length + 1); this.say('page', { n: this.pages.length }); if (this.taught === 3) this.teach(4); }
    if (!(this.searched[s.id] >= this.day)) { this.searched[s.id] = this.day; this.add('scrap', 2 + (this.R() * 2 | 0)); if (this.R() < .55) this.add('food', 1); if (this.R() < .22) this.add('flare', 1); this.say('search', { s }); }
  }
  teach(n) { this.taught = n; this.say('teach', { n }); }
  throwFlare() { if (this.inv.flare < 1) return this.say('no', { why: 'No flares' }); this.inv.flare--; const p = this.p, s = Math.sin(p.yaw), c = Math.cos(p.yaw), f = { x: p.x - s * .5, z: p.z - c * .5, y: 1.5, vx: -s * 9.5, vz: -c * 9.5, vy: 3 + Math.sin(p.pitch) * 6, t: 11, down: 0 }; this.flares.push(f); this.say('flare', { f }); }

  // ---------------------------------------------------------------- one step. I: {mx,mz,run,hit}
  tick(dt, I) {
    if (this.over) return; this.time += dt; this.t += dt; const p = this.p; this.last = this.day === 7 && this.dark && this.t > this.len - 34;
    this.phase(); if (this.over) return; this.walk(dt, I); this.axe(dt, I); this.fire(dt);
    for (const f of this.falls) { f.t += dt; if (f.t > 1.55 && !f.brk) this.burst(f); if (f.t > 1.55 && !f.hit) { f.hit = 1; this.say('ground', { f }); for (const e of this.foes) { const dx = e.x - f.x, dz = e.z - f.z, u = dx * f.dx + dz * f.dz; if (u > 0 && u < 15 && Math.abs(dx * f.dz - dz * f.dx) < 1.3) this.wound(e, 999); } } } this.falls = this.falls.filter(f => f.t < 9);
    this.logs(dt);
    for (const f of this.flares) { f.t -= dt; if (!f.down) { f.vy -= 11 * dt; f.x += f.vx * dt; f.z += f.vz * dt; f.y += f.vy * dt; const g = ground(f.x, f.z) + .05; if (f.y < g) { f.y = g; f.down = 1; this.say('flaredown', { f }); } } } this.flares = this.flares.filter(f => f.t > 0);
    if (this.dark) this.spawn(dt); this.flowT -= dt; if (this.foes.length && this.flowT <= 0) { this.field(); this.flowT = .33; }
    for (const e of this.foes) this.foe(e, dt); this.foes = this.foes.filter(e => e.st !== 'gone'); this.giant(dt); this.sight(dt);
    p.food = Math.max(0, p.food - TUNE.hungerRate * dt); p.hurt = Math.max(0, p.hurt - dt); if (p.food <= 0) { p.hp -= TUNE.starve * dt; if (p.hp <= 0) this.end('hunger'); } else if (p.food > 25 && p.hurt <= 0 && p.hp < 100) p.hp = Math.min(100, p.hp + TUNE.heal * dt);
  }
  // a tree that hits the ground breaks into logs, and each log lies there until somebody walks over it
  along(f) { const n = f.tr.big ? TUNE.treeWood : 2, L = []; for (let i = 0; i < n; i++) { const u = 1.1 + i * 1.05; let x = f.x + f.dx * u, z = f.z + f.dz * u; const d = hyp(x, z); if (d > EDGE - 3) { x *= (EDGE - 3) / d; z *= (EDGE - 3) / d; } for (const q of SITES) if (q.r) { const l = hyp(x - q.x, z - q.z), m = q.r + .7; if (l < m) { x = q.x + (x - q.x) / (l || 1) * m; z = q.z + (z - q.z) / (l || 1) * m; } } L.push({ x, z, yaw: Math.atan2(f.dx, f.dz), r: Math.max(.09, Math.min(.21, (f.tr.r || .3) * .62)) * (1 - i * .055), y: ground(x, z) + .32, roll: 0, down: 0, t: 0 }); } return L; }
  burst(f) { f.brk = 1; const R = this.R, L = this.along(f); L.forEach((o, i) => { const s = R() < .5 ? -1 : 1, v = .5 + R() * 1.1; o.vx = f.dz * s * v + f.dx * R() * .7; o.vz = -f.dx * s * v + f.dz * R() * .7; o.vy = 1.5 + R() * 1.9; o.w = s * v / o.r * .5; o.wy = (R() - .5) * 2.6; o.id = this.nid = (this.nid || 0) + 1; this.drops.push(o); }); if (this.drops.length > 110) this.drops.splice(0, this.drops.length - 110); this.say('burst', { f, L }); }
  logs(dt) {
    const p = this.p; let full = 0; for (const o of this.drops) { o.t += dt; if (!o.down) { o.vy -= 11 * dt; o.x += o.vx * dt; o.z += o.vz * dt; o.y += o.vy * dt; o.yaw += o.wy * dt; o.roll += o.w * dt; const g = ground(o.x, o.z) + o.r * .92; if (o.y < g) { o.y = g; if (o.vy < -1.4) { this.say('logdown', { o, v: -o.vy }); o.vy *= -.3; o.vx *= .55; o.vz *= .55; o.wy *= .4; o.w *= .55; } else { o.down = 1; o.x = +o.x; } } }
      if (o.t > .45 && hyp(o.x - p.x, o.z - p.z) < 1.5) { if (this.inv.wood >= this.cap) { full = 1; continue; } o.got = 1; this.say('log', { o }); this.add('wood', 1); if (this.taught === 0) this.teach(1); } }
    if (full && !this.fullT) this.say('got', { k: 'wood', n: 0, full: true }); this.fullT = full; if (this.drops.some(o => o.got)) this.drops = this.drops.filter(o => !o.got);
  }
  phase() {
    if (this.t < this.len) return; this.t = 0;
    if (this.ph === 'day') { this.ph = 'dusk'; for (const b of this.b.values()) if (b.k === 'torch') b.lit = true; this.say('dusk', { n: this.day }); }
    else if (this.ph === 'dusk') { this.ph = 'night'; this.left = Math.max(2, TUNE.foes[this.day - 1] - Math.min(3, this.help || 0)); this.next = 5; this.low = 0; this.breath = this.day === 1 ? 70 : 38; this.tall.on = this.day > 1; this.tall.d = 60; this.tall.a = this.R() * 6.28; this.say('night', { n: this.day }); }
    else if (this.ph === 'night') {
      if (this.day === 7) return this.end(this.burned ? 'dawn' : 'deep'); this.ph = 'dawn'; this.gust = 0; this.warn = 0; this.tall.on = false; for (const e of this.foes) if (e.st !== 'dead') { e.st = 'flee'; e.wait = 30; } this.say('dawn', { n: this.day });
    } else { this.ph = 'day'; this.day++; this.foes = []; for (const b of this.bushes) if (b.n < 2 && this.R() < .6) b.n++; for (const b of this.b.values()) if (b.k === 'snare') b.armed = true; this.say('day', { n: this.day }); }
  }
  end(how) { if (this.over) return; this.over = how; this.say('over', { how }); }

  walk(dt, I) {
    const p = this.p; let { mx, mz } = I, l = hyp(mx, mz); if (l > 1) { mx /= l; mz /= l; l = 1; } const run = I.run && l > .6 && p.stam > .02 && !p.tired; p.stam = clamp(p.stam + dt * (run ? -.15 : .14)); if (p.stam <= .02) p.tired = 1; if (p.stam > .3) p.tired = 0;
    const v = (run ? TUNE.run : TUNE.walk) * (p.swing > 0 ? .7 : 1), s = Math.sin(p.yaw), c = Math.cos(p.yaw), k = 1 - Math.exp(-11 * dt); p.vx += ((mx * c + mz * s) * v - p.vx) * k; p.vz += ((-mx * s + mz * c) * v - p.vz) * k;
    const ox = p.x, oz = p.z; p.x += p.vx * dt; p.z += p.vz * dt; this.solid(p, .3, ox, oz, true); const d = hyp(p.x, p.z); if (d > EDGE - 2) { p.x *= (EDGE - 2) / d; p.z *= (EDGE - 2) / d; this.say('edge'); } p.run = run; p.sp = hyp(p.x - ox, p.z - oz) / Math.max(dt, 1e-4);
    for (const b of this.b.values()) if (b.k === 'gate') { const near = hyp(b.x - p.x, b.z - p.z) < 1.7; if (near && !b.want) this.say('gate', { b }); b.want = near; b.open = clamp(b.open + (near ? dt * 4 : -dt * 3)); }
  }
  // push a round body out of trunks, rocks and what was built
  solid(o, r, ox, oz, me) {
    const out = (x, z, m) => { const dx = o.x - x, dz = o.z - z, d = hyp(dx, dz); if (d < m && d > 1e-5) { o.x = x + dx / d * m; o.z = z + dz / d * m; } };
    for (const t of this.near(o.x, o.z)) if (t.up) out(t.x, t.z, r + t.r); for (const q of this.rocks) if (q.hp > 0) out(q.x, q.z, r + q.s * .8); for (const s of SITES) if (s.r) out(s.x, s.z, r * .8 + s.r * .8);
    out(0, 0, r + .72); if (this.radio) out(RADIO.x, RADIO.z, r + .45);
    for (const b of this.b.values()) { const P = PIECES[b.k]; if (P.solid) out(b.x, b.z, r + P.solid); else if (P.edge && me && b.k !== 'gate') { const hx = b.d === 'h' ? 1.05 : .14, hz = b.d === 'h' ? .14 : 1.05, cx = clamp(o.x, b.x - hx, b.x + hx), cz = clamp(o.z, b.z - hz, b.z + hz), dx = o.x - cx, dz = o.z - cz, d = hyp(dx, dz); if (d < r) { if (d > 1e-4) { o.x = cx + dx / d * r; o.z = cz + dz / d * r; } else { o.x = ox; o.z = oz; } } } }
  }
  near(x, z) { if (!this.gridT) { this.gridT = new Map(); for (const t of this.trees) { const k = (t.x / 6 | 0) * 1000 + (t.z / 6 | 0); (this.gridT.get(k) || this.gridT.set(k, []).get(k)).push(t); } } const L = [], a = x / 6 | 0, b = z / 6 | 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) L.push(...this.gridT.get((a + i) * 1000 + b + j) || []); return L; }

  axe(dt, I) {
    const p = this.p; if (p.swing > 0) { const was = p.swing; p.swing -= dt; const at = TUNE.swing - TUNE.hitAt; if (was > at && p.swing <= at) this.land(); return; } if (I.hit) { p.swing = TUNE.swing; this.say('swing'); }
  }
  // what the axe meets: a body first, then a tree or a rock
  aim() {
    const p = this.p, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw), see = (o, r, a) => { const dx = o.x - p.x, dz = o.z - p.z, d = hyp(dx, dz) - (o.r || 0); return d < r && (dx * fx + dz * fz) / (d + (o.r || 0) + .01) > (d < .9 ? .25 : a) ? d : 1e9; }, best = (L, r, a) => { let b = null, m = 1e8; for (const o of L) { const d = see(o, r, a); if (d < m) { m = d; b = o; } } return b; };
    const e = best(this.foes.filter(e => e.st !== 'dead'), TUNE.reach, .6); if (e) return { e }; const t = best(this.near(p.x, p.z).filter(t => t.up), 1.9, .8); if (t) return { t }; const r = best(this.rocks.filter(r => r.hp > 0), 2.4, .7); if (r) return { r }; return null;
  }
  land() {
    const a = this.aim(), p = this.p; if (!a) return this.say('miss'); if (a.e) return this.wound(a.e, this.has.steel ? TUNE.steel : TUNE.axe);
    if (a.t) { const t = a.t; t.hp--; this.say('chop', { o: t }); if (t.hp <= 0) { t.up = false; let dx = t.x - p.x, dz = t.z - p.z; const d = hyp(dx, dz) || 1; dx /= d; dz /= d; if (hyp(t.x + dx * 12, t.z + dz * 12) < 12) { const s = t.x * -dz + t.z * dx > 0 ? 1 : -1; [dx, dz] = [-dz * s, dx * s]; } const f = { tr: t, x: t.x, z: t.z, dx, dz, t: 0, hit: t.big ? 0 : 1 }; this.falls.push(f); this.stats.trees++; this.say('fell', { f }); } return; }
    a.r.hp--; this.say('stone', { o: a.r }); if (a.r.hp % 3 === 0) { this.add('stone', 3); if (a.r.hp <= 0) this.say('rockgone', { o: a.r }); }
  }

  fire(dt) {
    const n = this.dark ? (this.day === 7 ? TUNE.burnLast : TUNE.burnNight + TUNE.burnMore * this.day) : TUNE.burnDay; this.fuel = Math.max(this.ph === 'day' ? Math.min(this.fuel, 8) : 0, this.fuel - n * dt);
    if (this.last && !this.burned) { if (!this.lastSaid) { this.lastSaid = 1; this.say('last'); } this.fuel = Math.min(this.fuel, Math.max(5, 100 * (this.len - 14 - this.t) / 20)); }
    if (!this.dark || this.last) return; // the big breath out of the woods: a warning, then the fire sinks and the torches die
    if (this.day === 7 && !this.wood7 && this.t > 40) { this.wood7 = 1; this.say('burnit'); }
    this.breath -= dt; if (this.breath < 4.2 && !this.warn) { this.warn = 1; this.say('breath'); } if (this.breath <= 0) { this.warn = 0; this.breath = 46 - this.day * 1.5 + this.R() * 12; this.gust = 2.6; this.fuel *= this.day === 1 ? .75 : .6; for (const b of this.b.values()) if (b.k === 'torch') b.lit = false; this.say('gust'); } this.gust = Math.max(0, this.gust - dt);
  }

  // ---------------------------------------------------------------- the Hollowed
  spawn(dt) {
    this.next -= dt; const alive = this.foes.filter(e => e.st !== 'dead').length; if (this.next > 0 || !this.left || alive >= TUNE.alive) return; const n = this.day; this.left--; this.next = Math.max(3.5, 62 / TUNE.foes[n - 1]) * (.7 + this.R() * .6);
    let a = this.R() * 6.283; if (n === 3) a = Math.PI + (this.R() - .5) * 1.1; const d = 27 + this.R() * 5, q = this.R(), kind = n >= 4 && q < .22 ? 'blind' : n >= 5 && q > .75 ? 'quick' : 'man', hp = (TUNE.foeHp + TUNE.foeHpMore * n) * (kind === 'blind' ? 1.6 : kind === 'quick' ? .65 : 1);
    const e = { id: this.idn = (this.idn || 0) + 1, x: Math.sin(a) * d, z: Math.cos(a) * d, y: 0, yaw: a + Math.PI, kind, hp, max: hp, st: 'stalk', nerve: this.R() * .3, wait: 0, sp: 0, cd: 1, stun: 0, side: this.R() < .5 ? -1 : 1, burn: 0, seed: this.R() * 99, wind: 0, r: .3 }; this.foes.push(e); this.say('spawn', { e });
  }
  bright(x, z) { let k = this.lightR > 0 ? 1 - hyp(x, z) / this.lightR : -1; for (const b of this.b.values()) if (b.k === 'torch' && b.lit) k = Math.max(k, (1 - hyp(x - b.x, z - b.z) / 4.2) * .55); return k; }
  field() { // how far each square is from the player, where breaking through a wall counts as a detour
    const N = 2 * GN + 1, F = this.flow.fill(1e9), p = this.p, gi = clamp(Math.round(p.x / CELL), -GN, GN) + GN, gj = clamp(Math.round(p.z / CELL), -GN, GN) + GN, Q = [gj * N + gi]; F[Q[0]] = 0; const seen = new Uint8Array(N * N);
    while (Q.length) { let m = 0; for (let k = 1; k < Q.length; k++) if (F[Q[k]] < F[Q[m]]) m = k; const c = Q[m]; Q[m] = Q[Q.length - 1]; Q.pop(); if (seen[c]) continue; seen[c] = 1; const i = c % N, j = c / N | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + b; if (I < 0 || J < 0 || I >= N || J >= N || seen[J * N + I]) continue; const w = this.between(i - GN, j - GN, I - GN, J - GN), s = this.b.get(ckey(I - GN, J - GN)), v = F[c] + 1 + (w ? 2.5 + w.hp / 45 : 0) + (s && PIECES[s.k].solid ? 4 : 0) + (I === GN && J === GN ? 5 : 0); if (v < F[J * N + I]) { F[J * N + I] = v; Q.push(J * N + I); } } }
  }
  between(i, j, I, J) { return I !== i ? this.b.get(ekey('v', Math.max(i, I), j)) : this.b.get(ekey('h', i, Math.max(j, J))); }
  foe(e, dt) {
    const p = this.p; e.t = (e.t || 0) + dt; if (e.st === 'dead') { e.wait -= dt; if (e.wait <= 0) e.st = 'gone'; return; } if (e.stun > 0) { e.stun -= dt; e.sp = 0; if (e.held > 0) e.held -= dt; return; }
    const d0 = hyp(e.x, e.z), dp = hyp(p.x - e.x, p.z - e.z), lit = this.bright(e.x, e.z), night = this.day; e.cd -= dt; let tx = p.x, tz = p.z, v = TUNE.foeSpeed * (e.kind === 'quick' ? 1.65 : e.kind === 'blind' ? .8 : 1) * (1 + night * .035), go = true;
    for (const f of this.flares) if (hyp(f.x - e.x, f.z - e.z) < 7.5) { e.st = 'flee'; e.wait = 5; e.fx = f.x; e.fz = f.z; }
    if (e.st === 'flee') { e.wait -= dt; const ax = e.x - (e.fx || 0), az = e.z - (e.fz || 0), l = hyp(ax, az) || 1; tx = e.x + ax / l * 9; tz = e.z + az / l * 9; v *= 1.35; e.wind = 0; if (this.ph !== 'night' && d0 > 30) { e.st = 'gone'; return; } if (e.wait <= 0) { e.st = 'stalk'; e.nerve = 0; e.fx = e.fz = 0; } }
    else if (e.st === 'stalk') { // keep to the edge of the light, going round, until it dares
      const weak = clamp((45 - this.fuel) / 40), out = hyp(p.x, p.z) > this.lightR + 1.5; e.nerve += dt * (.050 + night * .008 + weak * .16 + (out ? .3 : 0) + (e.kind === 'blind' ? .15 : 0)); const R = Math.max(this.lightR + 1.6, 6.5) + (e.id % 3) * .9, a = Math.atan2(e.x, e.z) + e.side * .28; tx = Math.sin(a) * R; tz = Math.cos(a) * R; if (d0 > R + 5) { const q = Math.atan2(e.x, e.z) + e.side * .05; tx = Math.sin(q) * R; tz = Math.cos(q) * R; } else v *= .42; if (e.nerve >= 1) { e.st = 'rush'; e.wait = 9 + this.R() * 4; this.say('rush', { e }); }
      if (dp < 3.2) { e.st = 'rush'; e.wait = 7; } }
    else { // come for you; strong light drives it off again after a while
      e.wait -= dt * (e.kind === 'blind' ? .35 : lit > .35 ? 1.9 : .75); if (e.wait <= 0) { e.st = 'flee'; e.wait = 3.5; e.fx = e.fz = 0; this.say('flee', { e }); return; }
      const i = Math.round(e.x / CELL), j = Math.round(e.z / CELL), N = 2 * GN + 1; let hitB = null;
      if (Math.abs(i) <= GN && Math.abs(j) <= GN) { let b = this.flow[(j + GN) * N + i + GN], q = null; for (const [a, c] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const I = i + a, J = j + c; if (Math.abs(I) > GN || Math.abs(J) > GN) continue; const w = this.between(i, j, I, J), f = this.flow[(J + GN) * N + I + GN] + (w ? 2.5 + w.hp / 45 : 0); if (f < b + (w ? 2.5 + w.hp / 45 : 0) && f < (q ? q.f : 1e9)) q = { f, I, J, w }; } if (q && !(dp < 2.4 && this.clear(e.x, e.z, p.x, p.z))) { tx = q.I * CELL; tz = q.J * CELL; if (Math.abs(q.I) + Math.abs(q.J) === 0) { tx += .9; tz += .9; } if (q.w) { hitB = q.w; const wx = q.w.x, wz = q.w.z, dw = q.w.d === 'h' ? Math.abs(e.z - wz) : Math.abs(e.x - wx); if (dw < .75) go = false; } } }
      const range = 1.45; if (!hitB && dp < range + .1 && this.clear(e.x, e.z, p.x, p.z)) { go = false; tx = p.x; tz = p.z; if (e.cd <= 0 && !e.wind) { e.wind = .55; this.say('wind', { e }); } } else if (hitB && !go && e.cd <= 0 && !e.wind) e.wind = .5;
      if (e.wind) { e.wind -= dt; go = false; if (e.wind <= 0) { e.wind = 0; e.cd = e.kind === 'quick' ? .9 : 1.25; if (hitB) this.batter(hitB, TUNE.foeWall * (e.kind === 'blind' ? 1.7 : 1), e); else if (dp < range + .45) { const n = TUNE.foeHit * (e.kind === 'blind' ? 1.35 : 1) * (.8 + night * .06) * (this.has.coat ? .67 : 1); p.hp -= n; p.hurt = 6; const l = dp || 1; p.vx += (p.x - e.x) / l * 5; p.vz += (p.z - e.z) / l * 5; this.say('hurt', { e, n }); if (p.hp <= 0) this.end('hollowed'); } } }
    }
    let dx = tx - e.x, dz = tz - e.z; const l = hyp(dx, dz); let want = Math.atan2(dx, dz), da = (want - e.yaw) % 6.2832; if (da > Math.PI) da -= 6.2832; if (da < -Math.PI) da += 6.2832; e.yaw += da * Math.min(1, dt * 7);
    const sp = go && l > .12 ? v : 0; e.sp += (sp - e.sp) * Math.min(1, dt * 8); if (l > .05) { const ox = e.x, oz = e.z; e.x += dx / l * Math.min(e.sp * dt, l); e.z += dz / l * Math.min(e.sp * dt, l); for (const o of this.foes) if (o !== e && o.st !== 'dead') { const ax = e.x - o.x, az = e.z - o.z, q = hyp(ax, az); if (q < .75 && q > .01) { e.x += ax / q * (.75 - q) * .3; e.z += az / q * (.75 - q) * .3; } } this.solid(e, .28, ox, oz); if (e.st !== 'rush' || !this.clear(ox, oz, e.x, e.z)) if (!this.clear(ox, oz, e.x, e.z)) { e.x = ox; e.z = oz; } }
    const c = this.b.get(ckey(Math.round(e.x / CELL), Math.round(e.z / CELL))); if (c && c !== e.on) { e.on = c; if (c.k === 'spikes') { c.hp--; this.say('spiked', { e, b: c }); this.wound(e, 34, true); if (c.hp <= 0) { this.remove(c); this.say('broke', { b: c }); } } else if (c.k === 'snare' && c.armed) { c.armed = false; e.stun = e.held = 6.5; this.say('snare', { e, b: c }); } } else if (!c) e.on = null;
    if (lit > .15 && e.kind !== 'blind') e.burn = Math.min(1, e.burn + dt * lit); else e.burn = Math.max(0, e.burn - dt * .4);
  }
  // nothing built lies between two points
  clear(ax, az, bx, bz) { for (const b of this.b.values()) { if (!PIECES[b.k].edge) continue; if (b.d === 'h') { if ((az - b.z) * (bz - b.z) > 0) continue; const x = ax + (bx - ax) * (az - b.z) / ((az - bz) || 1e-9); if (Math.abs(x - b.x) < 1.02) return false; } else { if ((ax - b.x) * (bx - b.x) > 0) continue; const z = az + (bz - az) * (ax - b.x) / ((ax - bx) || 1e-9); if (Math.abs(z - b.z) < 1.02) return false; } } return true; }
  batter(b, n, e) { if (!this.b.has(b.key)) return; b.hp -= n; b.shake = 1; this.say('batter', { b, e }); if (b.hp <= 0) { this.remove(b); this.say('broke', { b }); } }
  wound(e, n, trap) { e.hp -= n; const p = this.p, l = hyp(e.x - p.x, e.z - p.z) || 1; if (!trap && n < 900) { e.x += (e.x - p.x) / l * .35; e.z += (e.z - p.z) / l * .35; } e.wind = 0; e.cd = Math.max(e.cd, .5); if (e.st === 'stalk') { e.st = 'rush'; e.wait = 7; } if (e.hp <= 0) { e.st = 'dead'; e.wait = 4; e.dt = this.time; this.stats.kills++; this.say('kill', { e }); if (n < 900 && this.inv.wood < this.cap) this.add('wood', 1); } else { e.stun = Math.max(e.stun, e.kind === 'blind' ? .22 : .42); this.say('wound', { e, trap }); } }

  // ---------------------------------------------------------------- the tall one
  giant(dt) {
    const g = this.tall, p = this.p; if (!g.on) { g.d = 70; return; } g.scared = Math.max(0, g.scared - dt); const far = hyp(p.x, p.z), low = clamp((TUNE.coals + 12 - this.fuel) / (TUNE.coals + 8)); for (const f of this.flares) if (hyp(f.x - g.x, f.z - g.z) < 16) { if (!g.scared) this.say('tallback'); g.scared = 14; g.reach = 0; }
    const hunt = far > 24 && !g.scared, final = this.day === 7 && this.t > 60 && !this.burned; g.want = g.scared ? 62 : hunt ? 0 : final ? Math.min(30, lerp(30, 9, low)) : lerp(41, 8.5, low); if (low > .55) { if (this.day === 4) this.low4 = true; if (!this.lowSaid) { this.lowSaid = 1; this.say('low'); } } else if (low < .2) this.lowSaid = 0;
    const ox = g.x, oz = g.z; if (hunt) { const dx = p.x - g.x, dz = p.z - g.z, l = hyp(dx, dz) || 1; g.x += dx / l * 4.3 * dt; g.z += dz / l * 4.3 * dt; g.d = hyp(g.x, g.z); g.a = Math.atan2(g.x, g.z); if (!g.hunted) { g.hunted = 1; this.say('hunt'); } if (l < 3.4) this.end('deep'); }
    else { g.hunted = 0; g.a += dt * (final ? .0 : .055) * (1 - low * .8); g.d += clamp(g.want - g.d, -3.4 * dt, 5 * dt); g.x = Math.sin(g.a) * g.d; g.z = Math.cos(g.a) * g.d; if (final && low < .3) { g.a = lerp(g.a, Math.PI * .55, .02); } }
    if (final && far > 17 && hyp(p.x - g.x, p.z - g.z) < 9) this.end('lights'); g.sp = hyp(g.x - ox, g.z - oz) / Math.max(dt, 1e-4); g.step = (g.step || 0) + g.sp * dt; if (g.step > 3.6) { g.step = 0; this.say('step', { x: g.x, z: g.z, d: hyp(p.x - g.x, p.z - g.z) }); }
    if (this.fuel < 7 && g.d < 11 && !g.scared) { g.reach += dt; if (g.reach > 5.5) this.end('deep'); } else g.reach = Math.max(0, g.reach - dt * 2);
  }
  // by day, one of them may stand among the trees and be gone when you come close
  sight(dt) {
    if (this.ph !== 'day' || this.day < 2) { this.watch = null; return; } const p = this.p; if (this.watch) { this.watch.t -= dt; const d = hyp(this.watch.x - p.x, this.watch.z - p.z); this.watch.yaw = Math.atan2(p.x - this.watch.x, p.z - this.watch.z); if (d < 13 || this.watch.t < 0 || d > 60) { this.say('watchgone', { x: this.watch.x, z: this.watch.z }); this.watch = null; this.watchT = 25 + this.R() * 30; } return; }
    this.watchT = (this.watchT ?? 20) - dt; if (this.watchT > 0) return; const a = p.yaw + Math.PI + (this.R() - .5) * 2.4, d = 21 + this.R() * 5, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; this.watchT = 3; if (hyp(x, z) > 58 || hyp(x, z) < 17 || this.near(x, z).some(t => hyp(t.x - x, t.z - z) < .8)) return; this.watch = { x, z, yaw: 0, t: 40 };
  }
}
