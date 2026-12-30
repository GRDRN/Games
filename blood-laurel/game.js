// The fight: hero, foes, bosses, waves, camera, drawing.
import * as G from './gl.js';
import { V, VH, sAt } from './gl.js';
import * as F from './fx.js';
import { R, pick, clamp, lerp, TAU, C, W, P, blood, sx } from './fx.js';
import { HEROES, FOES, STAGES, NECK, CHEST } from './data.js';
import * as FINS from './fin.js';
import { play } from './audio.js';

import { nextHint, closer, offPage } from './nexthint.js';
export const S = { on: 0, t: 0, ts: 1, hero: null, foes: [], shots: [], items: [], fgs: [], stage: 0, st: null, wave: -1, queue: [], lock: null, go: 0, score: 0, combo: 0, comboT: 0, best: 0, kills: 0, fins: 0, meter: 0, rage: 0, diff: 1, fin: null, script: null, dim: 1, dimT: 1, xray: null, xcd: 6, shake: 0, hstop: 0, slow: 0, zoomT: 1, cine: null, ui: {}, sheets: {}, flash: 0, bolt: 4, bossE: null, hurt: 0, taken: 0, fast: 0 };
export const I = { x: 0, y: 0, P: 0, K: 0, J: 0, B: 0, S: 0, q: [] };
export const press = k => { I.q.push([k, S.t]); if (I.q.length > 4) I.q.shift(); };
const taken = k => { for (let i = 0; i < I.q.length; i++) if (I.q[i][0] === k) { if (S.t - I.q[i][1] < .22) { I.q.splice(i, 1); return true; } I.q.splice(i--, 1); } return false; };
const pan = x => (sx(x, 580) / V.W - .5) * 1.2;
export const snd = (n, v, r, x) => play(n, v, r, x === undefined ? 0 : pan(x));
W.snd = (n, v) => play(n, v); W.shake = v => { S.shake = Math.max(S.shake, v); };
export const shake = v => { S.shake = Math.max(S.shake, v); };
export const hstop = t => { S.hstop = Math.max(S.hstop, t); };
const zmin = () => Math.max(W.hz + 34, 505), zmax = () => 662;
const DM = () => [.5, .8, 1.3][S.diff];

export const M = {
  p1: { f: [[2, .05], [8, .15]], r: [-10, 150], d: 7, k: 'hit', next: 'p2', imp: 'punch' }, p2: { f: [[3, .06], [9, .16]], r: [-10, 190], d: 9, k: 'hit', next: 'p3', arc: 1 }, p3: { f: [[9, .05], [4, .16]], r: [-10, 190], d: 9, k: 'gut', next: 'p4', arc: -1 }, p4: { f: [[10, .12], [11, .27]], r: [-10, 185], d: 18, k: 'kd', heavy: 1, arc: 2 },
  k1: { f: [[2, .05], [13, .2]], r: [-10, 180], d: 11, k: 'hit', push: 260, imp: 'punch', nk: 'k2' }, k2: { f: [[5, .05], [14, .24]], r: [-10, 185], d: 11, k: 'trip', imp: 'punch' },
  up: { f: [[5, .07], [12, .32]], r: [-20, 150], d: 20, k: 'launch', heavy: 1, arc: 3 }, sw: { f: [[5, .05], [14, .26]], r: [-20, 185], d: 10, k: 'trip', imp: 'punch' }, hv: { f: [[10, .06], [11, .36]], r: [-20, 200], d: 30, k: 'kd', heavy: 2, arc: 2 },
  rp: { f: [[3, .05], [9, .3]], r: [-10, 200], d: 16, k: 'kd', heavy: 1, arc: 1, run: 1 }, jk: { f: [[7, .5]], r: [-20, 165], d: 14, k: 'kd', air: 1, imp: 'punch' }, jp: { f: [[7, .5]], r: [-20, 165], d: 13, k: 'kd', air: 1 }
};

const BA = { h: 0, vx: 0, vh: 0, vz: 0, t: 0, soak: 0, rot: 0, bend: 0, shear: 0, flash: 0, pf: -1, pt: 0, wk: 0 };
export function setF(e, i) { if (e.i !== i) { e.pf = e.i; e.pt = .07; e.i = i; e.pop = 1; } }
const st = (e, s) => { e.st = s; e.t = 0; };
// Walk and run cycles advance by ground covered, so a planted foot stays where it landed. wk is the phase of one full cycle, 0 to 1.
export function stride(e, dt, vx = e.vx, vz = e.vz) { const [at, n, len] = e.run && e.sh.rn || e.sh.wk, back = vx * e.dir < -20 ? -1 : 1; e.wk = (e.wk + back * Math.hypot(vx, vz * 1.4) * dt / (len * (e.sc || 1)) + 1) % 1; e.i = at + Math.min(n - 1, e.wk * n | 0); e.pf = -1; }
export function newHero(k) { const d = HEROES[k]; const h = { ...BA, hero: 1, k, d, sh: S.sheets[k], i: 0, x: 0, z: 580, dir: 1, hp: d.hp, mhp: d.hp, seed: 3.7, dhp: d.hp }; st(h, 'idle'); return h; }
export function spawn(k, side, o = {}) {
  const d = FOES[k], hm = [.8, 1, 1.25][S.diff] * (1 + S.stage * .09); const e = { ...BA, k, d, sh: S.sheets[k], i: 0, x: V.cam + side * (V.W / 2 / .95 + 100), z: R(zmin() + 10, zmax() - 10), dir: -side, hp: d.hp * hm, mhp: d.hp * hm, cd: R(.5, 1.4), side, seed: R(0, 9), oz: R(-24, 24), poise: 0, open: 0, tint: [1, 1, 1, 1], ...o };
  if (!d.boss && !d.mini) { const v = R(.86, 1.08); e.tint = k === 'red' && Math.random() < .3 ? [.62, .78, 1.05, 1] : [v, v * R(.94, 1.03), v * R(.9, 1.03), 1]; e.sc = R(.96, 1.05); }
  if (S.st.frost && !d.boss) { e.freeze = S.st.frost; } if (d.fly) e.h = 90; st(e, 'walk'); S.foes.push(e); return e;
}
export const at = (e, fx, fy) => { const f = e.sh.f[e.i], s = e.sh.s * (e.sc || 1); return { x: e.x + (fx * f[2] - f[4]) * s * e.dir, h: (e.h || 0) + (f[3] * (1 - fy) + f[5]) * s, z: e.z }; };
export const chest = e => { const c = CHEST[e.k] || [.5, .3, .45]; return at(e, c[0], c[1]); };
export function neck(e, i = e.i) { const n = (NECK[e.k] || {})[i]; if (!n) return null; const f = e.sh.f[i], px = n[0] * f[2], py = n[1] * f[3], l = Math.hypot(n[2], n[3]), nx = n[2] / l, ny = n[3] / l, d = nx * px + ny * py; return { head: [nx, ny, d, 1], body: [-nx, -ny, -d, 1], px, py, nx, ny }; }

// ---------- damage ----------
const imp = (m, h) => m.imp || h.d.imp;
export function meterAdd(v) { if (!S.rage) S.meter = clamp(S.meter + v, 0, 100); }
function hitFoe(f, m, h) {
  const im = m.shot ? 'slash' : imp(m, h), dir = m.dir || h.dir, c = chest(f), y = m.k === 'launch' ? c.h + 40 : m.k === 'trip' ? 40 : c.h + R(-14, 24), X = lerp(c.x, h.x, .22);
  let dmg = m.d * h.d.pow * (S.rage ? 1.7 : 1) * R(.92, 1.08) * (m.chg ? 1 + m.chg * .6 : 1); const arm = f.d.armor && !f.open && f.st !== 'dazed';
  S.combo++; S.comboT = 2; S.best = Math.max(S.best, S.combo); meterAdd(m.sp ? 1.2 : 3.4 + dmg * .12); S.score += Math.round(dmg * 5 * (1 + S.combo * .05));
  if (arm) { dmg *= f.d.armor; F.sparks(X, f.z + 6, y, dir, 10, f.k === 'chen' ? [.6, .9, 1] : undefined); snd('clang', .7, 1, f.x); for (let i = 0; i < 4; i++) P({ k: 'o', c: f.k === 'chen' ? 'shard' : 'rock', x: X, z: f.z + 6, h: y, vx: dir * R(-60, 260), vh: R(60, 380), vr: R(-9, 9), s: R(8, 20), life: 1 }); f.flash = .5; hstop(.035); }
  else {
    const big = m.heavy || dmg > 22; blood(X, f.z + 6, y, dir * .9, big ? 34 : im === 'slash' ? 20 : 12, { up: m.k === 'launch' ? 620 : 240, sp: big ? 560 : 420 }); if (big || S.rage) F.gibs(X, f.z, y, big ? 3 : 1, { dir }); if (im === 'punch' && Math.random() < .3) for (let i = 0; i < 2; i++) P({ k: 'o', c: 'rock', x: X, z: f.z + 5, h: y + 40, vx: dir * R(100, 400), vh: R(150, 400), vr: 9, s: 6, col: [1.6, 1.6, 1.5], life: 1.5 });
    snd(im, .9, 1, f.x); if (big) { snd('crack', .7, 1, f.x); shake(9); } else shake(3); F.flash(X, f.z, y, big ? 170 : 90, [1, .5, .35], .1, 'star'); f.soak = Math.min(1, f.soak + dmg * .011); f.flash = .75; hstop(big ? .1 : .045); if (f.open && f.d.boss) dmg *= 1.35;
  }
  h.soak = Math.min(1, h.soak + (m.heavy ? .035 : .014)); f.hp -= dmg; f.lastHit = S.t; if (f.drop && f.hp < f.mhp * f.drop) { f.drop = f.drop > .4 ? .33 : 0; S.items.push({ k: 'sprig', x: h.x - h.dir * 90, z: h.z, h: 240, vh: 200, t: 0 }); } if (Math.random() < .4) snd(f.d.snd + (f.d.snd === 'trap' || f.d.snd === 'shed' ? 'grunt' : 'hurt'), .55, 1, f.x);
  if (f.hp <= 0) return kill(f, { m, im, dir, y });
  if (f.d.heavy) { f.poise += dmg; if (f.st !== 'dazed' && f.poise > (f.d.still ? 1e9 : f.mhp * .16) && !f.d.still) { f.poise = 0; f.vx = dir * 120; st(f, 'hurt'); setF(f, f.d.hit); } else if (f.open && f.st !== 'dazed') { setF(f, f.d.hit); f.hf = .16; } return; }
  f.face = -dir; f.dir = -dir; const k = m.k; if (S.rage && Math.random() < .3) f.hp = Math.min(f.hp, 6);
  if (f.st === 'air') { f.vh = Math.max(f.vh, 260); f.vx = dir * 160; return; }
  if (k === 'kd' || k === 'launch' || k === 'trip') { f.vx = dir * (k === 'kd' ? 330 : k === 'launch' ? 90 : 130) * (m.chg ? 1.5 : 1); f.vh = k === 'kd' ? 340 : k === 'launch' ? 720 : 240; st(f, 'air'); setF(f, f.d.air); }
  else { f.vx = dir * (m.push || 110); st(f, 'hurt'); setF(f, k === 'gut' ? f.d.gut : f.d.hit); }
  if (m.heavy && f.sh.name !== 'bear' && S.xcd <= 0 && !S.fin && f.hp < f.mhp * .75) { S.xcd = 16; S.xray = { f, t: 0, k: m.k === 'launch' ? 'skull' : 'ribs', dir }; setF(f, 11); f.rot = 0; snd('whoosh', 1, .5); }
}
const last = f => !S.foes.some(e => e !== f && !e.dead) && !S.queue.length;
export function remove(f) { f.dead = 1; const i = S.foes.indexOf(f); if (i >= 0) S.foes.splice(i, 1); S.kills++; S.score += f.d.pts; }
function kill(f, c) {
  if (f.dead) return; f.hp = 0; if (S.fin && S.fin.f === f) return;
  if (f.d.boss || (last(f) && f.k !== 'bearx' && (S.wave < 4))) return toFinish(f);
  snd(f.d.snd === 'shed' ? 'sheddie' : 'trapdie', .8, 1, f.x); if (f.k === 'bear') { return toFinish(f); }
  meterAdd(5); slowmo(.1, .35); death(f, c); if (S.combo > 5 && Math.random() < .3) S.ui.voice(pick(['savage', 'brutal', 'carnage', 'slaughter']));
}
export const slowmo = (d, ts) => { if (S.slow <= 0 || ts < S.sts) { S.slow = d; S.sts = ts; } };
export function standFrame(f) { f.i = f.d.daze; f.rot = 0; f.bend = f.shear = 0; f.sq = null; if (!f.d.fly) f.h = 0; }
// gory ordinary deaths
export function death(f, c) {
  const { m, im, dir } = c, k = m.k, sl = im === 'slash'; F.pool(f.x, f.z, 80); shake(10); f.soak = Math.max(f.soak, .7);
  if (Math.random() < .22) S.items.push({ k: 'sprig', x: f.x, z: f.z, h: 60, vh: 300, t: 0 });
  if (k === 'launch') { if (f.st === 'air') f.h = 0; standFrame(f); f.dir = -dir; decap(f, dir, { up: 900 }); S.ui.voice && Math.random() < .5 && S.ui.voice('savage'); return remove(f); }
  if (m.heavy === 2 || (S.rage && Math.random() < .6)) { if (f.st !== 'air') standFrame(f); snd('burst', 1, 1, f.x); F.shatter(f, 9, { dir }); innards(f, dir); blood(f.x, f.z, 150, 0, 110, { sp: 560, up: 620, spr: 3 }); shake(18); return remove(f); }
  if (sl || (m.heavy && Math.random() < .7)) { if (f.st !== 'air') standFrame(f); f.dir = -dir; bisect(f, dir, pick([0, .35, -.4, 1.0])); return remove(f); }
  if (Math.random() < .3 && f.st !== 'air') { standFrame(f); f.dir = -dir; decap(f, dir, { up: 480 }); return remove(f); }
  // thrown corpse
  f.vx = dir * R(360, 520); f.vh = R(380, 520); f.st = 'corpse'; f.i = f.d.air; blood(f.x, f.z, 190, dir, 40); const e = f; remove(f); throwCorpse(e, dir);
}
export function throwCorpse(f, dir) { f.dir = -dir; const p = { x: f.x, h: f.h, vx: f.vx, vh: f.vh, b: 0 }; F.show((t, dt) => { p.vh -= 1500 * dt; p.x += p.vx * dt; p.h += p.vh * dt; f.x = p.x; f.h = Math.max(0, p.h); f.rot = dir * -.1 * Math.sin(t * 5); blood(f.x, f.z, f.h + 60, 0, Math.random() < .5 ? 2 : 0, { sp: 100, up: 80 }); if (p.h <= 0) { snd('thud', .9, 1, f.x); shake(6); F.dust(f.x, f.z, 5); blood(f.x, f.z, 12, 0, 16, { sp: 300, up: 160 }); lay(f); return false; } }, 3); S.extra.push(f); }
export function lay(f, planes = []) { const i = S.extra.indexOf(f); if (i >= 0) S.extra.splice(i, 1); f.i = f.d.lie; f.h = 0; f.rot = 0; f.bend = f.shear = 0; const p = F.piece(f, planes, { st: 'rest', bl: 0 }); F.pool(f.x - f.dir * 40, f.z, 95); return p; }
export function innards(f, dir, k = 1) { const c = chest(f), o = { s: .8 }; for (const n of ['heart', 'liver', 'ribs', 'guts', 'spine', 'femur']) if (Math.random() < .8 * k) F.gib(n, c.x, f.z + R(-10, 10), c.h, { ...o, vx: dir * R(0, 300) + R(-200, 200) }); F.gib('skull', c.x, f.z, c.h + 70, { s: .62, vh: R(500, 800), vx: dir * R(40, 260) }); F.gibs(c.x, f.z, c.h, 10); }
// cut the head off; the body stands, pumps, then drops
export function decap(f, dir, o = {}) {
  const n = neck(f); snd('slash', 1, .9, f.x); snd('spurt', .8, 1, f.x); if (!n) return bisect(f, dir, 0);
  const hd = F.piece(f, [n.head], { vx: dir * R(60, 260), vh: o.up || 600, vr: dir * R(5, 11), bl: 1.4, st: o.st || 'fly', ...(o.p || {}) }); if (hd && o.spine) hd.att = { n: 'spine', s: .5 };
  const b = F.piece(f, [n.body], { st: 'topple', ta: .02, bl: 2, foot: 1, hold: o.hold === undefined ? R(.5, 1.1) : o.hold }); if (!b) return hd; b.x0 = f.x; const base = { x: f.x, z: f.z };
  b.st = 'stand'; b.dirF = f.dir; F.show((t, dt) => { if (b.dead) return false; const q = stumpPos(b, n); const pu = Math.max(0, 1 - t / 3.2) * (.45 + .55 * Math.abs(Math.sin(t * 8))); if (Math.random() < dt * 60) blood(q.x, f.z + 3, q.h, R(-.35, .35) - Math.sin(b.rot) * 1.2, 1 + 7 * pu, { up: 640 * pu * Math.cos(b.rot), sp: 130, s: 1.1 }); b.soak = Math.min(1, b.soak + dt * .4); if (t > b.hold && b.st === 'stand') { b.st = 'topple'; b.ta = .04; } }, 3.4);
  b.onDown = () => { snd('thud', 1, 1, f.x); F.dust(f.x, f.z, 6); shake(5); const ln = neck(f, f.d.lie); f.soak = b.soak; if (o.vic) o.vic(); lay({ ...f, x: base.x }, ln ? [ln.body] : []); for (let i = 0; i < 4; i++) F.decal(base.x - f.dir * 120 + R(-20, 20), f.z, 90, .4); }; b.neck = n; return hd;
}
export function stumpPos(b, n) { const f = b.sh.f[b.i], s = b.sh.s * b.sc, lx = (n.px - f[4]) * b.dir * s, lh = (f[3] - n.py) * s, c = Math.cos(b.rot), q = Math.sin(b.rot); return { x: b.x0 + lx * c + lh * q, h: lx * -q + lh * c }; }
export function bisect(f, dir, ang, o = {}) {
  const fr = f.sh.f[f.i], q = F.shape(f.sh, f.i, []); const cx = q.cx, cy = lerp(q.y0, q.y1, ang > .8 ? .4 : .46), nx = Math.sin(ang), ny = -Math.cos(ang), d = nx * cx + ny * cy; const A = F.piece(f, [[nx, ny, d, 1]], { vx: dir * R(120, 280), vh: R(260, 420), vr: dir * R(2, 5), bl: 1.4, ...(o.a || {}) }), B = F.piece(f, [[-nx, -ny, -d, 1]], { vx: -dir * R(10, 60), vh: R(20, 90), vr: -dir * R(.3, 1.1), bl: 1.4, ...(o.b || {}) });
  const h = f.h + (fr[3] - cy) * f.sh.s; blood(f.x, f.z + 4, h, dir, 60, { up: 420, spr: 2 }); snd('slash', 1, .8, f.x); snd('splat', .9, 1, f.x); snd('rip', .6, 1.2, f.x); if (A && B) { F.rope(() => A.dead ? null : ({ ...F.lp(A, cx, cy), z: A.z + 2 }), () => B.dead ? null : F.lp(B, cx, cy), 13, 15, 17, { z: f.z + 2, snap: 1, life: 30 }); F.gib('guts', f.x, f.z + 3, h, { s: .75, vh: 180, vx: dir * R(0, 120) }); F.gib(pick(['liver', 'heart', 'spine']), f.x, f.z + 3, h, { s: .7, vh: 260 }); F.gibs(f.x, f.z, h, 4, { dir }); } return [A, B];
}
export function hurtHero(d, k, dir, src) {
  const h = S.hero; if (h.inv > 0 || h.st === 'dead' || h.st === 'fin' || S.script || S.fin) return false; d *= DM();
  if (h.st === 'block' && k !== 'daze' && (dir === -h.dir || src === 'quake')) { h.vx = dir * 150; h.hp -= d * .12; h.flash = .3; snd('block', 1, 1, h.x); F.sparks(h.x + h.dir * 40, h.z, 180, -h.dir, 7, [1, .85, .6]); hstop(.05); shake(4); meterAdd(4); if (h.hp > 0) return true; }
  if (k === 'daze') { if (h.st === 'block' || h.dir !== -dir) { F.flash(h.x, h.z, 190, 200, [.8, .4, 1]); return true; } st(h, 'dazed'); setF(h, 25); h.hp -= d * .5; S.ui.msg && S.ui.msg('Dazed by the crystal'); return true; }
  const c = at(h, .5, .3); blood(c.x, h.z + 5, c.h, dir, 18); snd(k === 'kd' ? 'club' : 'punch', .9, 1, h.x); snd(h.d.hurt, .8, 1, h.x); h.hp -= S.rage ? d * .6 : d; S.taken += d; h.flash = .8; h.soak = Math.min(1, h.soak + .07); S.hurt = 1; shake(k === 'kd' ? 12 : 6); hstop(.07); S.combo = 0; meterAdd(6); h.chg = 0;
  if (h.hp <= 0) { h.hp = 0; st(h, 'dead'); h.vx = dir * 260; h.vh = 420; setF(h, 27); h.dir = -dir; slowmo(1.2, .3); S.rage = 0; blood(c.x, h.z, c.h, dir, 70, { up: 480 }); snd('finish', .8); return true; }
  if (k === 'kd' && !(h.k === 'ohk' && h.st === 'atk' && d < 22)) { h.vx = dir * 340; h.vh = 340; st(h, 'air'); setF(h, 27); h.dir = -dir; } else if (h.st !== 'jump' && h.st !== 'air') { h.vx = dir * 150; st(h, 'hurt'); setF(h, Math.random() < .5 ? 25 : 26); } return true;
}
function toFinish(f) {
  f.hp = 1; st(f, 'dazed'); f.i = f.d.daze; f.rot = 0; f.vx = 0; f.open = 99; if (!f.d.fly) f.h = 0; S.fin = { f, t: f.d.boss ? 9 : 5.5 }; S.shots = []; S.foes = S.foes.filter(e => e === f || (F.shatter(e, 5), blood(e.x, e.z, 140, 0, 40), S.kills++, false)); S.queue = []; S.dimT = .5; S.hero.chg = 0; I.q.length = 0; snd('finish', 1); slowmo(.5, .3); S.ui.voice('end', 350); S.ui.finish(true, S.hero.k, f);
}

// ---------- hero ----------
function startMove(h, id, o) { h.mv = { ...M[id], id, ...o }; h.step = 0; h.stT = 0; h.hits = new Set(); st(h, 'atk'); setF(h, h.mv.f[0][0]); if (h.mv.f.length === 1) onActive(h); }
const HC = { nash: [1, .55, .3], tsu: [.75, .85, 1], ohk: [1, .7, .35] };
function onActive(h) {
  const m = h.mv; h.act = 1; if (m.run) h.vx = h.dir * 430; else if (!m.air) h.vx = h.dir * (h.k === 'tsu' ? 130 : 90); snd(m.heavy ? 'bigwhoosh' : 'whoosh', .5, 1, h.x); if (Math.random() < (m.heavy ? .8 : .3)) snd(h.d.atk, .6, 1, h.x);
  if (m.arc) { const a = m.arc, r = [0, 0, .9, -.9][Math.abs(a)] || (a < 0 ? .3 : -.1); P({ k: 'arc', c: 'arc', x: h.x + h.dir * 60, z: h.z + 3, h: a === 3 ? 230 : a === 2 ? 170 : 185, g: 0, s: 250, s1: 330, r, dir: h.dir, sq: a === 3 || a === 2 ? 1 : .55, life: .16, col: S.rage ? [1, .15, .1] : HC[h.k], add: 1, a: .8 }); }
}
function heroUpd(h, dt) {
  const d = h.d, mv = Math.hypot(I.x, I.y) > .25, rage = S.rage > 0; h.t += dt; h.inv = Math.max(0, (h.inv || 0) - dt); h.dhp += (h.hp - h.dhp) * Math.min(1, dt * 3);
  const spd = d.spd * (rage ? 1.2 : 1); let ix = I.x, iz = I.y;
  const dbl = () => { const s = I.x > .5 ? 1 : I.x < -.5 ? -1 : 0; if (s !== h.ls) { if (s) { if (h.lt && S.t - h.lt < .28 && h.ld === s) h.run = 1; h.lt = S.t; h.ld = s; } else if (h.run && !mv) h.run = 0; h.ls = s; } }; dbl(); if (!mv) h.run = 0; if (Math.abs(I.x) > .97 && mv && h.fl === (I.x > 0)) { h.ft = (h.ft || 0) + dt; if (h.ft > 1.1) h.run = 1; } else { h.ft = 0; h.fl = I.x > 0; }
  const atk = () => {
    if (h.run && taken('P')) { startMove(h, 'rp'); return 1; } if (h.run && taken('K')) { h.vh = 520; h.vx = h.dir * 520; startMove(h, 'jk'); h.air = 1; return 1; }
    if (I.B) { if (taken('P')) { startMove(h, 'up'); return 1; } if (taken('K')) { startMove(h, 'sw'); return 1; } }
    if (taken('S')) { if (S.meter >= 100) { startRage(h); return 1; } if (S.meter >= 30 || rage) { if (!rage) S.meter -= 30; st(h, 'special'); setF(h, 21); h.did = 0; snd(d.atk, .9); return 1; } S.ui.msg && S.ui.msg('Fill the blood meter first'); }
    if (taken('P')) { face(h); startMove(h, 'p1'); return 1; } if (taken('K')) { face(h); startMove(h, 'k1'); return 1; } if (taken('J')) { st(h, 'jump'); h.vh = 660; h.vx = ix * spd * 1.25; h.vz = iz * spd * .4; setF(h, 6); snd('jump', .7); return 1; }
  };
  switch (h.st) {
    case 'idle': case 'walk': case 'block': {
      if (atk()) break; if (I.B) { if (h.st !== 'block') st(h, 'block'); h.vx *= .7; h.vz = 0; setF(h, 1); if (Math.abs(I.x) > .4) h.dir = Math.sign(I.x); break; }
      if (mv) { const r = h.run ? 1.95 : 1.22; h.vx = ix * spd * r; h.vz = iz * spd * .74; if (Math.abs(ix) > .2) h.dir = Math.sign(ix); if (h.st !== 'walk') st(h, 'walk'); stride(h, dt); if (h.run) { if (Math.random() < dt * 12) F.dust(h.x - h.dir * 30, h.z, 1); } } else { h.vx = h.vz = 0; if (h.st !== 'idle') st(h, 'idle'); setF(h, 0); } break;
    }
    case 'atk': {
      const m = h.mv; h.stT += dt * (rage ? 1.25 : 1) * ({ nash: 1, tsu: 1.2, ohk: .86 })[h.k]; if (!m.air) h.vz = 0; h.vx *= Math.max(0, 1 - (m.run ? 3 : 7) * (m.air ? 0 : 1) * dt);
      if (h.stT > m.f[h.step][1]) { h.stT = 0; h.step++; if (h.step >= m.f.length) { h.act = 0; if (m.air) { h.mv = null; st(h, 'jump'); break; } if (m.next && taken('P')) { h.vx = 0; startMove(h, m.next); break; } if ((m.nk || m.next) && taken('K')) { startMove(h, m.nk || 'k1'); break; } if (I.P && m.id === 'p1') { st(h, 'charge'); h.chg = 0; setF(h, 10); break; } st(h, 'idle'); setF(h, 0); break; } setF(h, m.f[h.step][0]); if (h.step === m.f.length - 1) onActive(h); }
      if (h.act && (h.step === m.f.length - 1)) hitScan(h, m); break;
    }
    case 'charge': { h.vx = 0; h.vz = 0; h.chg = Math.min(1, h.chg + dt * 1.6); if (Math.random() < dt * 30) P({ k: 's', c: 'glow', x: h.x + R(-50, 50), z: h.z, h: R(20, 280), g: -200, s: 16, s1: 2, life: .4, col: [1, .2, .1], add: 1 }); if (!I.P) { startMove(h, 'hv', { chg: h.chg }); h.chg = 0; } break; }
    case 'jump': { if (h.vh > -400 && (taken('P') || taken('K'))) { startMove(h, 'jk'); h.vx += h.dir * 120; } break; }
    case 'special': { h.vx = h.vz = 0; if (h.t > .22 && !h.did) { h.did = 1; setF(h, 22); special(h); } if (h.t > .62) { st(h, 'idle'); setF(h, 0); } break; }
    case 'hurt': h.vx *= Math.max(0, 1 - 6 * dt); h.vz = 0; if (h.t > .3) st(h, 'idle'); break;
    case 'dazed': h.vx = h.vz = 0; h.rot = Math.sin(h.t * 7) * .04; if (h.t > 1.5) { h.rot = 0; h.inv = .6; st(h, 'idle'); } break;
    case 'air': case 'dead': h.vz = 0; if (h.h <= 0 && h.vh <= 0) { if (h.t > .1 && h.i !== 28) { setF(h, 28); h.vx *= .3; snd('thud', .8, 1, h.x); F.dust(h.x, h.z, 5); h.t = .2; h.dn = 0; if (h.st === 'dead') F.pool(h.x, h.z, 130); } h.vx *= Math.max(0, 1 - 8 * dt); h.dn = (h.dn || 0) + dt; if (h.st === 'dead') { if (h.dn > 1.5 && !h.told) { h.told = 1; const b = S.bossE; S.wound = b ? [b.k, Math.max(.4, b.hp / b.mhp)] : null; S.ui.dead(); } } else if (h.dn > .45) { st(h, 'rise'); setF(h, 29); h.inv = 1.1; h.dn = 0; } } break;
    case 'rise': h.vx = h.vz = 0; if (h.t > .28) st(h, 'idle'); break;
    case 'rage': h.vx = h.vz = 0; if (h.t > .8) st(h, 'idle'); break;
    case 'fin': return;
  }
  phys(h, dt);
  const half = V.W / 2 / sAt(h.z, W.hz) - 55, lo = V.cam - half, hi = V.cam + half - (S.lock !== null ? S.pad || 0 : 0); h.x = clamp(h.x, lo, hi); h.z = clamp(h.z, zmin(), zmax());
  if ((h.st === 'jump' || (h.st === 'atk' && h.mv.air)) && h.h <= 0 && h.vh <= 0) { st(h, 'idle'); setF(h, 0); F.dust(h.x, h.z, 3); }
  for (const f of S.foes) if (!f.d.fly && f.h < 60 && h.h < 60 && Math.abs(f.z - h.z) < 26 && f.st !== 'lie' && f.st !== 'air') { const w = f.d.hb * .8 + 22, dx = h.x - f.x; if (Math.abs(dx) < w) { const pu = (w - Math.abs(dx)) * (dx < 0 ? -1 : 1); if (f.d.heavy) h.x += pu * .5; else { h.x += pu * .15; f.x -= pu * .2; } } }
}
function face(h) { let b = null, bd = 230; for (const f of S.foes) { const d = Math.abs(f.x - h.x) - f.d.hb; if (d < bd && Math.abs(f.z - h.z) < 60) { bd = d; b = f; } } if (b && Math.abs(I.x) < .4) h.dir = b.x > h.x ? 1 : -1; if (b) { h.z += clamp(b.z - h.z, -16, 16); } }
function phys(e, dt) { e.x += e.vx * dt; e.z += e.vz * dt; if (e.h > 0 || e.vh > 0) { e.vh -= 1750 * dt; e.h += e.vh * dt; if (e.h <= 0) { e.h = 0; e.vh = Math.min(0, e.vh); e.vh = 0; } } }
function hitScan(h, m) {
  for (const f of [...S.foes]) { if (h.hits.has(f) || f.st === 'lie' || f.st === 'rise' || f.inv > 0) continue; if (S.fin) continue; const dx = (f.x - h.x) * h.dir, hb = f.d.hb; if (dx > m.r[0] - hb * .6 && dx < m.r[1] * h.d.rch + hb && Math.abs(f.z - h.z) < (f.d.boss ? 62 : 44) && Math.abs(f.h - h.h) < (f.d.fly ? 260 : 210)) { h.hits.add(f); hitFoe(f, m, h); } }
  for (const it of S.items) if ((it.k === 'basket' || it.k === 'ember') && !h.hits.has(it) && Math.abs(it.z - h.z) < 50) { const dx = (it.x - h.x) * h.dir; if (dx > -40 && dx < 200) { h.hits.add(it); if (it.k === 'ember') { it.k = 'x'; S.shots.push({ k: 'ember', x: it.x, z: h.z, h: 70, vx: h.dir * 780, vh: 260, mine: 1, t: 0 }); snd('club', .8); } else { it.k = 'x'; snd('break', .9, 1, it.x); F.dust(it.x, it.z, 7); for (let i = 0; i < 12; i++) P({ k: 'o', c: 'rock', x: it.x, z: it.z, h: 50, vx: R(-300, 300), vh: R(100, 460), vr: 8, s: R(8, 22), col: [1, .6, .4], life: 1 }); S.items.push({ k: 'sprig', x: it.x, z: it.z, h: 50, vh: 320, t: 0 }); } } }
}
export function startRage(h) { S.rage = 8.5; S.meter = 100; st(h, 'rage'); setF(h, 24); h.inv = 1.2; snd('meter', 1); snd(h.d.yell, 1); S.ui.voice('rage', 300); F.ringFx(h.x, h.z, 900, [1, .1, .05], .6); shake(14); for (const f of S.foes) if (!f.d.heavy && Math.abs(f.x - h.x) < 380) { f.vx = Math.sign(f.x - h.x) * 420; f.vh = 300; st(f, 'air'); setF(f, f.d.air); } for (let i = 0; i < 40; i++) P({ k: 'b', c: 'drop', x: h.x + R(-60, 60), z: h.z, h: R(0, 260), vx: R(-500, 500), vh: R(100, 700), s: R(3, 9), life: 3 }); }
function special(h) {
  if (h.k === 'tsu') { snd('throwaxe', .8); for (const a of [-1, 0, 1]) S.shots.push({ k: 'knife', x: h.x + h.dir * 60, z: h.z + a * 12, h: 175, vx: h.dir * 1150, vz: a * 120, mine: 1, t: 0, hits: new Set() }); return; }
  snd('boom', 1); shake(20); const X = h.x + (h.k === 'nash' ? h.dir * 150 : 0); F.crackFx(X, h.z, h.k === 'nash' ? 420 : 620); F.ringFx(X, h.z, h.k === 'nash' ? 620 : 1000, HC[h.k], .45); F.dust(X, h.z, 16, undefined, 1.8); if (h.k === 'nash') for (let i = 0; i < 3; i++) P({ k: 'arc', c: 'arc', x: h.x + h.dir * (90 + i * 80), z: h.z + 3, h: 150, g: 0, vx: h.dir * 500, s: 260, s1: 460, r: 0, dir: h.dir, sq: .8, life: .3, col: [1, .5, .25], add: 1, a: .7 }); for (let i = 0; i < 16; i++) P({ k: 'o', c: 'rock', x: X + R(-160, 160), z: h.z + R(-20, 30), h: 4, vx: R(-100, 100), vh: R(200, 700), vr: 7, s: R(8, 28), life: 1.2 });
  for (const f of [...S.foes]) { const dx = (f.x - h.x) * h.dir; if (h.k === 'nash' ? dx > -30 && dx < 370 + f.d.hb && Math.abs(f.z - h.z) < 80 : Math.abs(dx) < 330 + f.d.hb) hitFoe(f, { d: h.k === 'nash' ? 24 : 27, k: h.k === 'nash' ? 'kd' : 'launch', heavy: 1, sp: 1, dir: Math.sign(f.x - h.x) || h.dir }, h); }
}

// ---------- foes ----------
const busy = () => S.foes.filter(f => f.st === 'wind' || f.st === 'act').length;
function foeUpd(f, dt) {
  const d = f.d, h = S.hero; f.t += dt; f.cd -= dt * [.7, 1, 1.35][S.diff]; f.inv = Math.max(0, (f.inv || 0) - dt); if (f.open > 0 && f.st !== 'dazed') { f.open -= dt; if (f.open <= 0) { f.open = 0; f.poise = 0; } } if (f.hf > 0) { f.hf -= dt; if (f.hf <= 0 && f.open) setF(f, d.daze); } if (d.glow && Math.random() < dt * 5) P({ k: 's', c: 'glow', x: chest(f).x, z: f.z + 2, h: chest(f).h, vx: R(-20, 20), vh: R(-10, 40), g: 0, s: 26, s1: 4, life: .8, col: d.glow, add: 1, a: .5 });
  if (f.d.fly && f.st !== 'dazed' && f.st !== 'act') f.h += ((f.th === undefined ? 92 + Math.sin(S.t * 2.1) * 16 : f.th) - f.h) * Math.min(1, dt * 3);
  const dx = h.x - f.x, dz = h.z - f.z, ad = Math.abs(dx);
  switch (f.st) {
    case 'walk': {
      if (d.still) { setF(f, Math.sin(S.t * 1.7 + f.seed) > .7 ? 1 : 0); f.dir = -1; f.z += clamp(dz, -1, 1) * 34 * dt; if (f.cd <= 0 && h.st !== 'dead') choose(f, ad); break; }
      f.dir = dx > 0 ? 1 : -1; const on = Math.abs(sx(f.x, f.z) - V.W / 2) < V.W / 2 - 40; let want = d.boss ? 150 + d.hb : 105 + d.hb; const free = busy() < [1, 2, 3][S.diff] || d.boss; if (d.mv.some(m => m.shot) && f.seed > 4.5 && !d.boss) want = 430; if (!free || f.cd > .5) want += 90 + f.seed * 14;
      const tx = clamp(h.x - f.dir * want, V.cam - V.W / 2 + 90, V.cam + V.W / 2 - 90 - (d.still ? 0 : S.pad || 0)), tz = clamp(h.z + (free && f.cd < .6 ? f.oz * .4 : f.oz * 2.4), zmin(), zmax()); let vx = clamp((tx - f.x) / 40, -1, 1), vz = clamp((tz - f.z) / 24, -1, 1); if (h.st === 'dead') vx = vz = 0;
      for (const o of S.foes) if (o !== f && Math.abs(o.x - f.x) < 70 && Math.abs(o.z - f.z) < 24) { vz += o.z > f.z || (o.z === f.z && o.seed > f.seed) ? -.6 : .6; vx += (o.x > f.x ? -.35 : .35); }
      f.vx = vx * d.spd * (S.diff === 2 ? 1.12 : 1); f.vz = vz * d.spd * .5; const mv = Math.abs(vx) + Math.abs(vz) > .25; if (mv) { if (f.sh.wk) stride(f, dt); else { f.wk += dt * d.spd / 17 * .8; setF(f, d.walk[f.wk % 4 | 0]); } } else setF(f, d.fly ? 1 : 0);
      if (f.cd <= 0 && on && free && h.st !== 'dead' && h.st !== 'air' && h.st !== 'rise' && !S.fin) choose(f, ad); break;
    }
    case 'wind': { f.vx *= .8; f.vz = 0; const m = f.mv; if (m.lane && f.t < m.w * .55) f.z += clamp(dz, -3, 3) * 40 * dt; if (!d.still) f.dir = f.t < m.w * .5 && !m.leap ? (dx > 0 ? 1 : -1) : f.dir; if (m.inhale) { P({ k: 's', c: 'smoke', x: f.x + f.dir * R(200, 520), z: f.z + R(-20, 20), h: f.h + R(20, 280), vx: -f.dir * 700, g: 0, s: 40, s1: 14, life: .4, col: [.7, .4, .3], a: .35 }); } if (m.crystal) { const c = at(f, .93, .17); F.flash(c.x, f.z, c.h, 60 + f.t * 150, [1, .3, .35], .08); } if (f.t > m.w * [1.25, 1, .85][S.diff]) { st(f, 'act'); setF(f, m.fr[1]); f.did = 0; act(f, m); } break; }
    case 'act': { const m = f.mv; if (m.dash) { f.vx *= Math.max(0, 1 - 2.2 * dt); if (d.fly) f.h += (40 - f.h) * dt * 8; } else if (!m.leap && !m.crash) f.vx = 0;
      if (m.crash) { f.h = Math.max(0, f.h - 900 * dt); if (f.h <= 0 && !f.lnd) { f.lnd = 1; quake(f, m.quake, m.dmg); } }
      else if (m.beam) { beam(f, m, dt); } else if (!f.did && m.dmg && !m.shot && !m.quake && !m.crystal && !m.shards) { const r = m.lane || m.rg[1] + 20, px = (h.x - f.x) * f.dir; if (px > -d.hb && px < r && (m.sweep ? h.h < 50 && Math.abs(dz) < 130 : Math.abs(dz) < (m.lane ? 46 : 38)) && h.h < (m.lane ? 130 : 170)) { f.did = 1; hurtHero(m.dmg, m.k, f.dir); } }
      if (m.leap && f.h <= 0 && f.t > .1) f.vx = 0; if (f.t > m.a && !(m.crash && !f.lnd)) { st(f, 'rec'); if (m.open) { f.open = m.open; setF(f, d.daze); opened(f); } else if (m.stuck && !f.did) { f.open = m.stuck; setF(f, 6); f.stk = 1; opened(f); snd('clang', .9, .8, f.x); shake(6); } } break; }
    case 'rec': { f.vx *= .8; const m = f.mv; if (!f.open && f.t > .12 && !m.crash) setF(f, 0); if (f.stk && f.t > .35) { f.stk = 0; setF(f, d.daze); } if (f.t > m.r && !f.open) { f.cd = (d.boss ? R(.85, 1.6) : R(.8, 2)) * (f.hp < f.mhp * .4 && d.boss ? .7 : 1); f.lnd = 0; st(f, 'walk'); } break; }
    case 'hurt': f.vx *= Math.max(0, 1 - 7 * dt); f.vz = 0; if (f.t > (d.heavy ? .4 : .34)) { st(f, 'walk'); f.cd = Math.max(f.cd, R(.15, .6)); } break;
    case 'air': f.vz = 0; f.rot = d.heavy ? 0 : f.vh / 2600 * f.dir; if (f.h <= 0 && f.t > .06) { f.rot = 0; f.vx = 0; st(f, 'lie'); setF(f, d.lie); snd('thud', .7, 1, f.x); F.dust(f.x, f.z, 5); blood(f.x, f.z, 12, 0, 8, { sp: 200, up: 120 }); } break;
    case 'lie': f.vx = 0; if (f.t > .75) { st(f, 'rise'); setF(f, d.rise); } break;
    case 'rise': if (f.t > .32) { st(f, 'walk'); f.cd = R(.2, .9); } break;
    case 'dazed': f.vx = f.vz = 0; setF(f, d.daze); f.rot = Math.sin(f.t * 3.1) * .035; if (d.fly) f.h += (24 - f.h) * dt * 4; if (Math.random() < dt * 8) { const c = chest(f); blood(c.x, f.z, c.h, 0, 2, { sp: 60, up: 60 }); } break;
    case 'gone': f.vx = f.vz = 0; if (f.t > .7) { f.dir = -h.dir * -1; f.x = clamp(h.x - h.dir * 170, V.cam - 560, V.cam + 560); f.z = h.z; f.dir = h.x > f.x ? 1 : -1; st(f, 'walk'); f.cd = .28; f.dis = 0; for (let i = 0; i < 12; i++) P({ k: 's', c: 'smoke', x: f.x + R(-40, 40), z: f.z + 3, h: R(0, 300), vh: R(20, 80), g: 0, s: 60, s1: 140, life: .6, col: [.02, .05, .05], a: .7 }); snd('nalucall', .7, 1, f.x); } break;
  }
  if (!d.fly) phys(f, dt); else { f.x += f.vx * dt; f.z += f.vz * dt; } if (!d.still) f.z = clamp(f.z, zmin(), zmax()); if (f.st !== 'walk' || d.boss) { const hf = V.W / 2 / .95 - 20; f.x = clamp(f.x, V.cam - hf, V.cam + hf + (d.still ? 200 : 0)); }
}
function opened(f) { if (f.k === 'spear') { S.bird = { t: 0, f }; S.ui.msg && S.ui.msg('Her heart is open'); } else if (f.k === 'ukt') S.ui.msg && S.ui.msg('The seventh ring is bare'); else if (f.k === 'chen') S.ui.msg && S.ui.msg('The ice heart shows'); snd('ui', .5); }
function choose(f, ad) {
  const L = f.d.mv.filter(m => ad >= m.rg[0] && ad <= m.rg[1] + f.d.hb * .5 && (m.id !== f.lm || f.d.mv.length < 3 || Math.random() < .25)); if (!L.length) { if (f.d.boss) f.cd = .1; return; } if (!f.d.still && Math.abs(S.hero.z - f.z) > (f.d.boss ? 60 : 34) && !L.some(m => m.shot || m.warp || m.call || m.shards)) return;
  const m = pick(L); if (m.shot === 'ball' || m.shot === 'axe') { if (Math.abs(S.hero.z - f.z) > 30) return; } if (m.call && S.foes.length > 2) { f.cd = .2; return; } f.lm = m.id; f.mv = m; st(f, 'wind'); setF(f, m.fr[0]); f.dir = f.d.still ? -1 : S.hero.x > f.x ? 1 : -1; if (f.d.boss || f.d.mini) snd(f.d.snd === 'hag' ? 'hagscream' : f.d.snd === 'nalu' ? 'nalucall' : f.d.snd + 'roar', m.inhale || m.w > .8 ? .9 : .45, 1, f.x); if (m.crystal) snd('crystal', 1); if (m.lane) f.lz = S.hero.z;
}
function act(f, m) {
  const h = S.hero; snd(f.d.boss ? 'bigwhoosh' : 'whoosh', .6, 1, f.x); if (!f.d.boss && Math.random() < .5) snd(f.d.snd === 'shed' ? 'shedgrunt' : 'zatk', .5, 1, f.x); if (m.dash) f.vx = f.dir * m.dash; if (m.leap) { f.vh = 560; f.vx = f.dir * clamp(Math.abs(h.x - f.x) / .62, 200, 620); } if (m.quake && !m.crash) quake(f, m.quake, m.dmg, f.dir * 130); if (m.lane) { shake(12); F.dust(f.x - 500, f.z, 8); }
  if (m.warp) { st(f, 'gone'); for (let i = 0; i < 16; i++) P({ k: 's', c: 'smoke', x: f.x + R(-40, 40), z: f.z + 3, h: R(0, 300), vh: R(20, 90), g: 0, s: 60, s1: 150, life: .8, col: [.02, .05, .05], a: .8 }); }
  if (m.call) { snd('nalucall', 1); for (const s of [-1, 1]) spawn('shed', s, { hp: 24, mhp: 24 }); }
  if (m.crystal) { snd('fire', .8, 1.6); S.flash = 1; F.flash(f.x - 200, f.z, 420, 900, [1, .5, .6], .35); hurtHero(m.dmg, 'daze', -1); }
  if (m.shards) { snd('chenroar', 1); shake(16); S.flash = .6; for (let i = 0; i < 6; i++) S.shots.push({ k: 'icicle', x: i < 3 ? h.x + R(-160, 160) : V.cam + R(-540, 540), z: i < 3 ? h.z + R(-20, 20) : R(zmin(), zmax()), h: 900 + i * 260, vx: 0, vh: -200, t: 0, dmg: 12 }); }
  const o = { t: 0, dmg: m.dmg, z: f.z, x: f.x + f.dir * 80 };
  if (m.shot === 'axe') { S.shots.push({ k: 'axe', ...o, h: 180, vx: f.dir * 560 }); snd('throwaxe', .8, 1, f.x); }
  if (m.shot === 'ball') { const c = at(f, .97, .42); snd('gunshot', .9, 1, f.x); F.sparks(c.x, f.z, c.h, f.dir, 12); P({ k: 's', c: 'smoke', x: c.x, z: f.z, h: c.h, vx: f.dir * 200, g: -30, s: 50, s1: 200, life: .9, col: [.7, .7, .7], a: .6, drag: 3 }); S.shots.push({ k: 'ball', ...o, x: c.x, h: c.h, vx: f.dir * 1500 }); }
  if (m.shot === 'thorn') for (const a of [-1, 0, 1]) S.shots.push({ k: 'thorn', ...o, h: 200, vx: f.dir * 640, vz: a * 60 + (h.z - f.z) * .5, vh: 0 });
  if (m.shot === 'boulder') { const T = .95, tx = h.x; S.shots.push({ k: 'boulder', ...o, h: 330, vx: (tx - f.x - f.dir * 80) / T, vz: (h.z - f.z) / T, vh: (0 - 330 + .5 * 1300 * T * T) / T, g: 1300, tx, tz: h.z }); }
}
function quake(f, r, dmg, off = 0) { snd('boom', 1, 1, f.x); shake(18); const X = f.x + off; F.ringFx(X, f.z, r * 2.3, [1, .7, .5], .4); F.crackFx(X, f.z, r * 1.5); F.dust(X, f.z, 12, undefined, 1.6); for (let i = 0; i < 12; i++) P({ k: 'o', c: S.st.n === 4 ? 'shard' : 'rock', x: X + R(-r, r) * .6, z: f.z + R(-20, 30), h: 4, vx: R(-120, 120), vh: R(160, 560), vr: 7, s: R(8, 26), life: 1.1 }); const h = S.hero; if (Math.abs(h.x - X) < r && Math.abs(h.z - f.z) < 90 && h.h < 40) hurtHero(dmg, 'kd', Math.sign(h.x - X) || 1, 'quake'); }
function beam(f, m, dt) {
  const h = S.hero, red = f.k === 'ukt', c = at(f, red ? .53 : .9, red ? .27 : .6); if (!f.bs) { f.bs = 1; snd('fire', 1, 1, f.x); } for (let i = 0; i < (red ? 5 : 3); i++) P({ k: 's', c: Math.random() < .5 ? 'flame' : 'smoke', x: c.x + f.dir * R(0, 60), z: f.z + R(-14, 14), h: c.h - R(0, 40), vx: f.dir * (red ? R(560, 1080) : R(500, 950)), vh: red ? R(-900, -640) : R(-160, 30), g: red ? 0 : -60, r: f.dir * (red ? 2.3 : 1.57) + R(-.3, .3), s: 60, s1: R(150, 260), life: R(.35, .6), col: red ? [1, .22, .3] : [1, .5, .15], add: 1, a: .55 }); if (red) for (let i = 0; i < 2; i++) P({ k: 's', c: 'flame', x: f.x + f.dir * R(120, m.beam + 60), z: f.z + R(-24, 24), h: R(0, 30), vx: f.dir * 60, vh: R(120, 320), g: 0, s: 90, s1: 20, life: .4, col: [1, .2, .28], add: 1, a: .6 }); shake(4);
  f.bt = (f.bt || 0) + dt; const px = (h.x - f.x) * f.dir; if (f.bt > .28 && px > 0 && px < m.beam + f.d.hb && Math.abs(h.z - f.z) < 52 && h.h < 170) { f.bt = 0; hurtHero(m.dmg, 'hit', f.dir); h.char = Math.min(.5, (h.char || 0) + .12); } if (f.t > m.a - .05) f.bs = 0;
}
function choke(f) { f.open = 3.6; f.hp -= 45; f.soak += .2; st(f, 'rec'); f.mv = { r: 3.6 }; setF(f, 9); f.stk = 0; f.chokeT = 1; snd('headhurt', 1); snd('fire', 1, .7); shake(16); F.flash(f.x, f.z, f.h + 160, 500, [1, .5, .1], .4); S.ui.msg && S.ui.msg('It swallowed the coals'); if (f.hp <= 0) toFinish(f); }

function shots(dt) {
  const h = S.hero; for (let i = S.shots.length; i--;) {
    const s = S.shots[i]; if (!s) break; s.t += dt; s.x += s.vx * dt; s.z += (s.vz || 0) * dt; if (s.vh !== undefined) { s.vh -= (s.g || (s.k === 'icicle' ? 900 : s.k === 'ember' ? 700 : 0)) * dt; s.h += s.vh * dt; } let dead = s.t > 4 || Math.abs(s.x - V.cam) > V.W;
    if (s.mine) { for (const f of [...S.foes]) if (!(s.hits && s.hits.has(f)) && f.st !== 'lie' && Math.abs(f.x - s.x) < f.d.hb + 30 && Math.abs(f.z - s.z) < 60) { if (s.k === 'ember') { dead = 1; if (f.k === 'head') { if (f.mv && f.mv.inhale && (f.st === 'wind' || f.st === 'act')) { choke(f); } else hitFoe(f, { d: 14, k: 'hit', shot: 1, dir: 1 }, h); } else hitFoe(f, { d: 24, k: 'kd', heavy: 1, dir: Math.sign(s.vx) }, h); F.sparks(s.x, s.z, s.h, 0, 20); } else { s.hits.add(f); hitFoe(f, { d: 15, k: 'gut', shot: 1, sp: 1, dir: Math.sign(s.vx) }, h); if (s.hits.size > 1) dead = 1; } } if (s.h < 0 && s.k === 'ember') dead = 1; if (s.k === 'ember') P({ k: 's', c: 'glow', x: s.x, z: s.z, h: s.h, g: -80, s: 50, s1: 8, life: .3, col: [1, .4, .1], add: 1 }); }
    else if (s.k === 'boulder' || s.k === 'icicle') { if (s.h <= 20) { dead = 1; snd(s.k === 'icicle' ? 'ice' : 'boom', .8, 1, s.x); shake(9); F.dust(s.x, s.z, 6); F.crackFx(s.x, s.z, 200); for (let k = 0; k < 10; k++) P({ k: 'o', c: s.k === 'icicle' ? 'shard' : 'rock', x: s.x, z: s.z, h: 20, vx: R(-320, 320), vh: R(140, 520), vr: 8, s: R(12, 34), life: 1 }); if (Math.abs(h.x - s.x) < 95 && Math.abs(h.z - s.z) < 48 && h.h < 90) hurtHero(s.dmg, 'kd', Math.sign(h.x - s.x) || 1, 'quake'); } }
    else if (Math.abs(h.x - s.x) < 40 && Math.abs(h.z - s.z) < 30 && h.h < s.h + 10 && h.st !== 'air' && h.st !== 'dead') { if (hurtHero(s.dmg, s.k === 'axe' ? 'kd' : 'hit', Math.sign(s.vx))) dead = 1; }
    if (dead) S.shots.splice(i, 1);
  }
  for (let i = S.items.length; i--;) { const t = S.items[i]; t.t += dt; if (t.vh !== undefined) { t.vh -= 1300 * dt; t.h += t.vh * dt; if (t.h < 0) { t.h = 0; t.vh = Math.abs(t.vh) > 100 ? -t.vh * .35 : 0; } } if (t.k === 'sprig' && t.t > .35 && Math.abs(t.x - h.x) < 60 && Math.abs(t.z - h.z) < 42 && h.st !== 'dead') { h.hp = Math.min(h.mhp, h.hp + 28); snd('heal', .8); F.flash(h.x, h.z, 150, 260, [1, .25, .2], .4); t.k = 'x'; } if (t.k === 'x' || (t.k === 'sprig' && t.t > 22)) S.items.splice(i, 1); }
}

// ---------- stage flow ----------
export const cMin = () => V.W / 2 / .8, cMax = () => (S.st.w - V.W / 2) / .8;
const lockAt = i => cMin() + (cMax() - cMin()) * [.1, .36, .6, .83, 1][i];
export function startStage(n, wave = 0, keep) {
  S.stage = n; const D = STAGES[n]; S.st = D; D.n = n + 1; W.hz = D.hz; W.st = D; W.gib = S.gibT; G.setDecalLen(D.w / .8 + 40); if (!keep) { G.clearDecals(); F.clearFx(); } S.extra = []; S.foes = []; S.shots = []; S.items = []; S.queue = []; S.fin = S.script = S.xray = S.cine = S.bird = null; S.bossE = null; S.wave = wave - 1; S.lock = null; S.dim = S.dimT = 1; S.zoomT = 1; V.zoom = 1; V.sx = V.sy = V.roll = 0; S.rage = 0; S.ts = 1; S.slow = 0; S.hstop = 0; S.go = 1; S.goT = 0;
  const h = S.hero, k = wave ? lockAt(wave - 1) : cMin(); V.cam = clamp(k, cMin(), cMax()); Object.assign(h, { x: V.cam - (wave ? 100 : 300), z: 590, h: 0, vh: 0, vx: 0, rot: 0, dir: 1, told: 0, inv: 1, hp: Math.max(h.hp, h.mhp * (keep ? 1 : .75)), char: 0 }); if (keep) h.hp = h.mhp; else h.soak *= .4; st(h, 'idle'); h.i = 0;
  S.fgs = []; const L = D.w / .8; for (let x = 300, i = 0; x < L * 1.4; x += R(700, 1500), i++) S.fgs.push({ c: D.props[i % D.props.length], x, s: R(.85, 1.15), f: Math.random() < .5 ? -1 : 1 });
  for (const q of [.22, .5, .74]) S.items.push({ k: 'basket', x: cMin() + (cMax() - cMin()) * q + R(-100, 250), z: R(zmin(), zmin() + 40), h: 0, t: 0 }); S.on = 1;
}
function waves(dt) {
  if (S.lock === null) { const n = S.wave + 1; if (V.cam >= lockAt(n) - 4 && n < 5) { S.wave = n; S.lock = lockAt(n); S.go = 0; if (n < 4) { S.queue = [...S.st.waves[n]]; if (S.diff === 2) S.queue.push(pick(S.queue)); S.qt = 0; if (n === 0) S.ui.voice('fight'); } else bossIn(); S.ui.wave && S.ui.wave(n); } return; }
  if (S.queue.length) { S.qt -= dt; const mx = [3, 4, 5][S.diff]; if (S.qt <= 0 && S.foes.length < mx) { const k = S.queue.shift(); spawn(k, S.queue.length % 2 ? 1 : (Math.random() < .3 ? -1 : 1)); if (k === 'bear') { S.ui.voice('bb', 200); snd('bearroar', 1); } S.qt = R(.35, .9); } }
  else if (!S.foes.length && !S.fin && !S.script) { if (S.wave >= 4) { if (!S.done) { S.done = 1; S.ui.clear(); } } else { S.lock = null; S.go = 1; S.goT = 0; if (S.stageSave) S.stageSave(S.stage, S.wave + 1); } }
  const b = S.bossE; if (b && b.k === 'head' && !b.dead) { S.emb = (S.emb || 0) - dt; if (S.emb <= 0 && S.items.filter(i => i.k === 'ember').length < 2) { S.emb = 5; S.items.push({ k: 'ember', x: V.cam + R(-380, 380), z: R(zmin() + 20, zmax() - 20), h: 0, t: 0 }); } }
}
function bossIn() { const k = S.st.boss; S.ui.music('mb'); S.done = 0; const f = spawn(k, 1); S.bossE = f; f.cd = 2; f.drop = .66; if (S.wound && S.wound[0] === k) { f.hp = f.mhp * S.wound[1]; f.soak = .4; f.drop = S.wound[1] - .2; S.ui.msg('It still carries your wounds'); } S.wound = null; f.z = 580; if (f.d.still) { f.x = V.cam + V.W / 2 - 130; f.dir = -1; f.z = 600; } S.ui.boss(f); snd({ spear: 'hagscream', nalu: 'nalucall', head: 'headroar', chen: 'chenroar', ukt: 'uktroar' }[k], 1); }

// ---------- frame ----------
// ten seconds without landing a blow or getting on: point to a foe who is out of view, or point along the trail
const nh = nextHint({ z: 2 }), nhc = closer(120);
function nextUp(dt) { const h = S.hero, f = S.foes.filter(e => !e.dead && !e.hide && e.st !== 'gone'); let hp = 0, b = null, bd = 1e9; for (const e of f) { hp += e.hp; const d = Math.hypot(e.x - h.x, (e.z - h.z) * 1.6); if (d < bd) { bd = d; b = e; } }
  const go = S.lock === null && !f.length, key = go ? nhc('go' + S.stage + S.wave, 1e5 - h.x) : S.stage + '|' + S.wave + '|' + f.length + '|' + S.queue.length + '|' + Math.round(hp);
  nh.tick(dt, { key, pause: S.done || S.fin || S.script || h.hp <= 0 || !go && !b, target: () => { const c = document.getElementById('c').getBoundingClientRect(); if (go) return { x: innerWidth + 200, y: c.top + c.height * .45 }; const k = sAt(b.z, W.hz); return offPage({ x: c.left + (V.W / 2 + (b.x - V.cam) * k) / V.W * c.width, y: c.top + (b.z - (b.h + 110) * k) / 720 * c.height }); } }); }
export function step(dt0) { nextUp(dt0);
  S.real = dt0; let dt = dt0; S.hurt = Math.max(0, S.hurt - dt0 * 2.4); if (S.hstop > 0) { S.hstop -= dt0; dt *= .02; } if (S.slow > 0) { S.slow -= dt0; dt *= S.sts; } if (S.xray) { xrayUpd(dt0); dt *= .03; }
  S.t += dt; S.xcd -= dt; if (S.comboT > 0) { S.comboT -= dt; if (S.comboT <= 0) { if (S.combo > 14) S.ui.voice(pick(['savage', 'brutal', 'carnage', 'slaughter'])); S.combo = 0; } } if (S.rage > 0) { S.rage -= dt; S.meter = Math.max(0, S.rage / 8.5 * 100); if (S.rage <= 0) { S.rage = 0; S.meter = 0; } }
  const h = S.hero;
  if (S.fin && !S.script) { const f = S.fin.f; S.fin.t -= dt; const b = taken('P') ? 0 : taken('K') ? 1 : taken('S') ? 2 : -1; if (b >= 0 && h.st !== 'air' && h.st !== 'dead') { S.ui.finish(false); S.script = FINS.start(h, f, b); S.script.next(); h.st = 'fin'; h.vx = h.vz = 0; } else if (S.fin.t <= 0) { S.ui.finish(false); S.fin = null; S.dimT = 1; standFrame(f); f.i = f.d.daze; if (f.d.boss) F.shatter(f, 8); else decap(f, h.x < f.x ? 1 : -1, { up: 300 }); blood(f.x, f.z, 150, 0, 60, { spr: 3 }); remove(f); } }
  if (S.script) { const r = S.script.next(dt); if (r.done) { S.script = null; S.fin = null; S.dimT = 1; S.zoomT = 1; S.cine = null; st(h, 'idle'); h.h = 0; h.rot = 0; h.i = 0; h.inv = .5; h.x = clamp(h.x, V.cam - V.W / 2 + 60, V.cam + V.W / 2 - 60); } }
  if (h.st !== 'fin') heroUpd(h, dt); for (const f of [...S.foes]) if (!S.script) foeUpd(f, dt); if (!S.script) { shots(dt); waves(dt); }
  for (const e of [h, ...S.foes, ...S.extra]) { e.flash = Math.max(0, e.flash - dt0 * 7); e.pt -= dt; e.pop = Math.max(0, (e.pop || 0) - dt * 9); if (e.char > 0 && e.hero) e.char -= dt * .1; }
  F.step(dt); weather(dt); if (S.bird) { S.bird.t += dt; if (S.bird.t > 4 || S.bird.f.dead) S.bird = null; }
  // camera
  if (!S.script) { const lo = S.wave >= 0 && S.lock === null ? Math.max(cMin(), lockAt(S.wave) - 200) : cMin(), hi = S.lock !== null ? S.lock : cMax(); let t = clamp(h.x + h.dir * 70, lo, hi); if (S.lock !== null) t = S.lock; const nx = S.wave + 1; if (S.lock === null && nx < 5) t = Math.min(t, lockAt(nx)); V.cam += (t - V.cam) * Math.min(1, dt * 3.4); }
  S.dim += (S.dimT - S.dim) * Math.min(1, dt0 * 5); const z = S.xray ? 2 : S.zoomT; V.zoom += (z - V.zoom) * Math.min(1, dt0 * (S.xray ? 11 : 5)); if (S.cine || S.xray) { const c = S.xray ? chest(S.xray.f) : S.cine; const tx = sx(c.x, c.z || 580), ty = (c.z || 580) - c.h; V.fx += (clamp(tx, 60, V.W - 60) - V.fx) * Math.min(1, dt0 * 8); V.fy += (ty - V.fy) * Math.min(1, dt0 * 8); const k = V.zoom; V.ox = (V.W / 2 - V.fx) * clamp((k - 1) * 1.6, 0, 1); V.oy = (400 - V.fy) * clamp((k - 1) * 1.2, 0, 1); } else { V.ox = (V.ox || 0) * .86; V.oy = (V.oy || 0) * .86; if (V.zoom < 1.01) { V.fx = V.W / 2; V.fy = 420; } }
  // keep the frame filled while zoomed
  const k = V.zoom; V.ox = clamp(V.ox || 0, -(V.W - V.fx) * (k - 1), V.fx * (k - 1)); V.oy = clamp(V.oy || 0, -(VH - V.fy) * (k - 1), V.fy * (k - 1));
  S.shake = Math.max(0, S.shake - dt0 * 34); const s = Math.min(22, S.shake); V.sx = V.ox + R(-s, s) * .7; V.sy = V.oy + R(-s, s) * .55; V.roll = R(-s, s) * .0006;
  if (S.go) S.goT += dt; S.flash = Math.max(0, S.flash - dt0 * 2.6); if (S.st.n === 5) { S.bolt -= dt; if (S.bolt < 0) { S.bolt = R(4, 10); S.flash = 1; } }
}
function xrayUpd(dt) { const x = S.xray; x.t += dt; if (x.t > .3 && !x.c) { x.c = 1; snd('crack', 1.2, .8); snd('crack', 1, .6); shake(20); const c = chest(x.f); F.sparks(c.x, x.f.z + 9, c.h, x.dir, 14, [.6, .9, 1]); S.ui.voice('brutal', 500); x.f.hp = Math.max(1, x.f.hp - 14); } if (x.t > .95) { S.xray = null; const f = x.f; f.vx = x.dir * 300; f.vh = x.k === 'skull' ? 620 : 360; st(f, 'air'); setF(f, f.d.air); blood(chest(f).x, f.z, chest(f).h, x.dir, 40); } }
let wt = 0; function weather(dt) {
  const k = S.st.wea; wt -= dt; if (wt > 0) return; const o = { wea: 1, z: R(W.hz + 30, 700), x: V.cam + R(-.65, .65) * V.W, r: R(0, 6) };
  if (k === 'leaf') { wt = .16; P({ ...o, k: 'o', c: pick(['leaf', 'leaf2']), h: R(250, 560), vx: R(30, 130), vh: -60, g: 14, vr: R(-3, 3), s: R(9, 22), life: 6 }); }
  else if (k === 'snow') { wt = .028; P({ ...o, k: 's', h: R(300, 640), vx: R(-190, -70), vh: R(-150, -70), g: 0, s: R(4, 12), life: 5, col: [.9, .95, 1], a: .75 }); }
  else if (k === 'ember') { wt = .07; P({ ...o, k: 's', h: R(0, 160), vx: R(-20, 90), vh: R(60, 190), g: -30, s: R(4, 11), life: R(1.5, 4), col: [1, .45, .1], add: 1, a: 1 }); }
  else if (k === 'fly') { wt = .4; P({ ...o, k: 's', h: R(30, 260), vx: R(-25, 25), vh: R(-14, 20), g: 0, s: R(10, 24), life: 5, col: [.2, .85, .9], add: 1, a: .5 }); }
  else if (k === 'rain') { wt = .012; P({ ...o, k: 'l', c: 'spark', h: R(400, 700), vx: -160, vh: -1250, g: 0, s: R(30, 60), life: .5, col: [.35, .33, .45], a: .4 }); }
}

// ---------- drawing ----------
// The stage's light on a fighter. It flickers by the fire and jumps with lightning.
function lit(o, k = 1) { const s = S.st; if (!V.look || !s.key) return; const T = S.t, f = s.wea === 'ember' ? .86 + .1 * Math.sin(T * 11) + .08 * Math.sin(T * 17.3 + 1) : 1; o.key = s.key; o.rim = [...s.edge, k * f * (1 + S.flash * 1.6)]; }
// Where a frame touches the ground: runs of solid cells in its two lowest rows, from the sheet's coarse mask.
const FT = {}; function feet(sh, i) {
  const c = FT[sh.name] = FT[sh.name] || []; if (c[i]) return c[i]; const f = sh.f[i], b = atob(sh.m[i]), w = Math.ceil(f[2] / 16), h = Math.ceil(f[3] / 16), on = (x, y) => { const n = y * w + x; return b.charCodeAt(n >> 3) >> (7 - (n & 7)) & 1; }, r = [];
  for (let x = 0, a = -1; x <= w; x++) { const v = x < w && (on(x, h - 1) || on(x, h - 2)); if (v && a < 0) a = x; if (!v && a >= 0) { r.push([((a + x) * 8 - f[4]) * sh.s, (x - a) * 16 * sh.s]); a = -1; } } return c[i] = r;
}
function contact(e) { const s = sAt(e.z, W.hz), a = .95 * clamp(1 - e.h / 70, 0, 1); if (a > .02 && !e.rot && !e.planes) for (const [x, w] of feet(e.sh, e.i)) G.quadT(C._t, C.glow, sx(e.x, e.z) + x * e.dir * s * (e.sc || 1), e.z - 1, (w + 46) * s, 30 * s, 0, 0, 0, 0, a); }
function look(e) {
  const s = S.st, d = e.d || {}, T = S.t, o = { sh: e.sh, i: e.i, x: 0, y: 0, dir: e.dir, rot: e.rot || 0, soak: e.soak, seed: e.seed, rim: s.rim, rd: s.rd, freeze: e.freeze || 0, char: e.char || 0, sc: 1 }; const sc = sAt(e.z, W.hz); o.sc = sc * (e.sc || 1); o.x = sx(e.x, e.z); o.y = e.z - e.h * sc; const br = Math.sin(T * 2.6 + (e.seed || 0)) * .009; o.sq = [1 - br, 1 + br]; if (e.pop) { o.sq[0] *= 1 + e.pop * .05; o.sq[1] *= 1 - e.pop * .035; }
  if (e.st === 'walk' && !e.sh.wk) { o.y -= Math.abs(Math.sin((e.wk || 0) * Math.PI / 2)) * 5 * sc; o.bend = Math.sin((e.wk || 0) * 1.57) * .012; } if (e.st === 'atk') o.shear = .03 * e.dir * (e.pop || 0); if (e.bend) o.bend = e.bend; if (e.shear) o.shear = e.shear; if (e.sq) o.sq = e.sq;
  lit(o, e.hero ? 1.2 : 1);
  const t = e.tint || [1, 1, 1, 1]; let q = 1; if (S.dim < .98 && !(S.fin && (e === S.fin.f || e === S.hero)) && !S.cine) q = lerp(.5, 1, S.dim); o.tint = [t[0] * s.tint[0] * q, t[1] * s.tint[1] * q, t[2] * s.tint[2] * q, 1]; if (e.a !== undefined) o.tint[3] = e.a;
  if (e.flash > 0) o.flash = [1, .82, .75, e.flash * .42]; if (e.st === 'wind') { const p = clamp(e.t / e.mv.w, 0, 1); o.rim = [1, .25 + .5 * p, .12, .8 + 1.2 * p * (.6 + .4 * Math.sin(T * 34))]; } if (e.hero && S.rage) o.rim = [1.3, .08, .05, 1.6 + .5 * Math.sin(T * 14)]; if (e.st === 'charge') o.rim = [1.2, .3, .1, .6 + e.chg * 2]; if (e.inv > 0 && e.hero && e.st !== 'fin' && e.st !== 'rage') o.tint[3] = Math.sin(S.t * 46) > 0 ? .55 : 1; if (e.dis) o.diss = e.dis; if (e.ember !== undefined) o.ember = e.ember; if (e.planes) o.planes = e.planes; if (e.pv) o.pv = e.pv;
  if (S.xray) { if (S.xray.f === e) { const k = clamp(S.xray.t * 8, 0, 1); o.xray = k; } else { o.tint = [o.tint[0] * .25, o.tint[1] * .25, o.tint[2] * .3, o.tint[3]]; } } return o;
}
function drawEnt(e) { if (e.hide || e.st === 'gone') return; const o = look(e); if (e.pt > 0 && e.pf >= 0 && (e.st === 'atk' || e.st === 'act' || e.st === 'fin')) { const q = { ...o, i: e.pf, tint: [...o.tint.slice(0, 3), .32 * o.tint[3]] }; G.sprite(q); } G.sprite(o); if (S.xray && S.xray.f === e) bones(e); }
function pieceO(p) { const s = sAt(p.z, W.hz), t = p.tint || [1, 1, 1, 1], g = S.st.tint; const o = { sh: p.sh, i: p.i, dir: p.dir, rot: p.rot, sc: s * p.sc, planes: p.planes, soak: p.soak, seed: p.seed, rim: S.st.rim, rd: S.st.rd, freeze: p.freeze, char: p.char, tint: [t[0] * g[0], t[1] * g[1], t[2] * g[2], 1] }; lit(o);
  if (p.st === 'stand' || p.st === 'topple') { if (p.x0 === undefined) { const f = p.sh.f[p.i]; p.x0 = p.x - (p.px - f[4]) * p.dir * p.sh.s * p.sc; } p.rot = p.st === 'topple' ? -p.dir * (p.ta || 0) : Math.sin(p.t * 5) * .025; o.rot = p.rot; o.x = sx(p.x0, p.z); o.y = p.z; return o; }
  o.pv = [p.px, p.py]; o.pvc = 1; o.x = sx(p.x, p.z); o.y = p.z - p.h * s; if (p.st === 'cam') { const k = p.k || 0; if (p.sx0 === undefined) { p.sx0 = o.x; p.sy0 = o.y; p.cx = V.W * (.5 + p.dir * -.3); p.cy = 230; } o.x = lerp(p.sx0, p.cx, k); o.y = lerp(p.sy0, p.cy, k) - Math.sin(k * 3.14) * 120; o.sc = s * p.sc * (1 + k * k * 5.2); } return o; }
function bones(e) {
  const x = S.xray, k = clamp(x.t * 9, 0, 1) * clamp((.95 - x.t) * 6, 0, 1), s = sAt(e.z, W.hz) * (e.sc || 1), t = S.gibT, g = (n, fx, fy, w, rot = 0, fl = 1, c = [.55, .95, 1.25]) => { const r = W.gibR[n], a = at(e, fx, fy); G.quadT(t, r, sx(a.x, e.z), e.z - a.h * s, w * s, w * s * r[3] / r[2], rot, c[0], c[1], c[2], k * .95, 0, 0, fl); };
  const bk = x.c, j = bk ? R(-3, 3) : 0; g('spine', .44, .37, 26); g('ribs', .46, .27, 74 + j, bk && x.k === 'ribs' ? .1 * e.dir : 0); g('femur', .34, .62, 60, 1.05); g('femur', .6, .62, 60, .95); g('femur', .33, .83, 52, 1); g('femur', .62, .83, 52, 1); if (bk && x.k === 'skull') { g('shard1', .3, .02, 34, x.t * 4); g('shard2', .55, .03, 30, -x.t * 5); g('skull', .38, .08, 44, -.3 * e.dir, e.dir, [1.4, .5, .4]); } else g('skull', .38, .075, 46, 0, e.dir); if (bk && x.k === 'ribs') { g('shard1', .3, .25, 40, x.t * 5, 1, [1.4, .5, .4]); g('shard2', .7, .3, 36, -x.t * 6, 1, [1.4, .5, .4]); }
}
function shadow(e, i, x, h, z, a, o = {}) { const s = sAt(z, W.hz); G.sprite({ sh: e.sh, i, dir: e.dir, x: sx(x, z) + h * .3, y: z + 2, sc: s * (e.sc || 1), tint: [0, 0, 0, a * clamp(1 - h / 900, .3, 1)], mode: 1, ...o }); }
export function draw(T) {
  const s = S.st; V.shd = V.look ? [-s.rd[0] * .7, -.3] : [.55, .26]; F.flushDecals(); G.begin(); G.drawBg(s, T, S.dim * (S.xray ? .25 : 1), S.flash); const ents = [...S.foes, ...S.extra, S.hero].filter(e => e && !e.hide && e.st !== 'gone');
  if (S.dim > .3 && !S.xray) for (const e of ents) { if (s.refl && e.h < 200) { const o = look(e); o.y = e.z + e.h * .9; o.mode = 2; o.tint = [o.tint[0], o.tint[1], o.tint[2], s.refl]; o.rot = -o.rot; G.sprite(o); } shadow(e, e.i, e.x, e.h, e.z, V.look ? .58 : .5, e.planes ? { planes: e.planes } : {}); if (V.look) contact(e); }
  for (const p of F.pieces) if (p.st === 'fly') { const S1 = sAt(p.z, W.hz); G.quadT(C._t, C.glow, sx(p.x, p.z), p.z + 3, p.w2 * 2.6 * S1, 26 * S1, 0, 0, 0, 0, .45); }
  for (const f of S.foes) if (f.st === 'wind') { const m = f.mv, k = clamp(f.t / m.w, 0, 1); if (m.lane || m.sweep || (m.beam && f.d.boss)) { const w = m.sweep ? 420 : (m.lane || m.beam) + 60, z = f.z, x0 = sx(f.x + f.dir * (f.d.still ? 60 : 40), z); G.quadT(C._t, C.glow, x0 + f.dir * w * .5, z, w * 1.25, m.sweep ? 230 : 78, 0, 1, .1, .05, .25 + .45 * k * (.6 + .4 * Math.sin(S.t * 30)), 1); } }
  for (const q of S.shots) if (q.k === 'boulder' || q.k === 'icicle') G.quadT(C._t, C.ring, sx(q.tx || q.x, q.tz || q.z), q.tz || q.z, 190, 56, 0, 1, .2, .1, .75, 1);
  const L = []; for (const e of ents) L.push([e.z + (e.zo || 0), 0, e]); for (const p of F.pieces) if (p.st !== 'cam') L.push([p.z - (p.st === 'rest' ? 14 : 0), 1, p]); for (const p of F.parts) if (p.k !== 'f' || 1) L.push([p.k === 'f' ? 0 : p.st ? p.z - 12 : p.z, 2, p]); for (const r of F.ropes) L.push([r.rest ? r.z - 13 : r.z, 3, r]); for (const i of S.items) L.push([i.z, 4, i]); for (const q of S.shots) L.push([q.z, 5, q]); L.sort((a, b) => a[0] - b[0]);
  for (const [, k, o] of L) {
    if (k === 0) drawEnt(o); else if (k === 1) { const q = pieceO(o); if (o.att) { const r = W.gibR[o.att.n], a = o.rot + o.dir * .1, l = r[3] * o.att.s; G.quadT(S.gibT, r, q.x - Math.sin(a) * l * .55, q.y + Math.cos(a) * l * .62, r[2] * o.att.s, l, a, 1, 1, 1, 1); } G.sprite(q); }
    else if (k === 2) { if (o.k === 'arc') { const t = o.t / o.life, sc = sAt(o.z, W.hz), z = lerp(o.s, o.s1, t); G.quadT(C._t, C.arc, sx(o.x, o.z), o.z - o.h * sc, z, z * o.sq, o.r * o.dir, ...o.col, o.a * (1 - t), 1, 0, o.dir); } else F.drawPart(o); } else if (k === 3) F.drawRope(o); else if (k === 4) item(o, T); else shot(o);
  }
  for (const p of F.pieces) if (p.st === 'cam') G.sprite(pieceO(p));
  if (S.bird) { const b = S.bird, c = at(b.f, .85, .54), t = b.t, k = clamp(t / .8, 0, 1), z = b.f.z, X = lerp(c.x + 380, c.x, k), H = lerp(c.h + 330, c.h + 26, k) + Math.sin(t * 9) * 6; G.quadT(C._t, C['bird' + (t * 14 % 2 | 0)], sx(X, z), z - H, 44, 40, 0, 1, 1, 1, clamp((4 - t) * 2, 0, 1), 0, 0, -1); }
  if (!S.cine && !S.xray) for (const f of S.fgs) { const r = S.fgR[f.c], x = (f.x - V.cam * 1.42) * 1 + V.W / 2; const w = r[2] * 1.05 * f.s, h = r[3] * 1.05 * f.s; const X = x + (V.W / 2 - V.W / 2); if (X < -w || X > V.W + w) continue; const hx = Math.abs(X - sx(S.hero.x, S.hero.z)) < w * .5 + 50; f.a = (f.a === undefined ? 1 : f.a) + ((hx ? .3 : .96) - (f.a === undefined ? 1 : f.a)) * .1; const hang = f.c === 'spruce'; G.quadT(S.fgT, r, X, hang ? h * .12 : VH + h * .5 - 150 * f.s, w, h, 0, 1.15 * s.tint[0], 1.15 * s.tint[1], 1.2 * s.tint[2], f.a * S.dim, 0, 0, f.f); }
  F.drawLens(); const z = S.fin || S.script; G.end(T, { lift: s.lift, gain: s.gain, sat: s.sat * (S.hero.st === 'dead' ? .35 : z ? 1.1 : 1), bloom: .5, ab: S.shake * .00055 + (S.xray ? .008 : 0) + S.hurt * .004, vig: z ? .95 : .62, rage: S.rage ? 1 : 0, hurt: S.hurt * .7 + (S.hero.hp / S.hero.mhp < .25 ? .28 + .12 * Math.sin(T * 5) : 0) });
}
function item(i, T) { const s = sAt(i.z, W.hz), x = sx(i.x, i.z); if (i.k === 'sprig') { G.quadT(C._t, C.glow, x, i.z - i.h - 34, 130, 130, 0, 1, .15, .1, .5 + .2 * Math.sin(T * 5), 1); G.quadT(C._t, C.sprig, x, i.z - i.h - 36 - Math.sin(T * 3) * 4, 62 * s, 62 * s, Math.sin(T * 2) * .1, 1.2, 1.2, 1.2, 1); } else { const r = S.fgR.basket, w = 130 * s, h = w * r[3] / r[2], e = i.k === 'ember'; G.quadT(C._t, C.glow, x, i.z - 2, w * 1.2, 24, 0, 0, 0, 0, .5); G.quadT(S.fgT, r, x, i.z - h / 2 + 6, w, h, 0, e ? 2.4 : 1.9, e ? 1.5 : 1.8, e ? 1.1 : 1.7, 1); if (e) { G.quadT(C._t, C.flame, x - 20 * s, i.z - h - 14, 70 * s, (80 + 14 * Math.sin(T * 17)) * s, Math.sin(T * 9) * .08, 1, .7, .4, .9, 1); G.quadT(C._t, C.glow, x, i.z - h * .7, 240, 240, 0, 1, .4, .1, .45, 1); } } }
function shot(q) { const s = sAt(q.z, W.hz), x = sx(q.x, q.z), y = q.z - q.h * s, d = Math.sign(q.vx) || 1, t = C._t; G.quadT(t, C.glow, x, q.z + 2, 70, 18, 0, 0, 0, 0, .4); if (q.k === 'axe') G.quadT(t, C.axe, x, y, 92, 53, q.t * 15 * d, 1, 1, 1, 1, 0, 0, d); else if (q.k === 'ball') { G.quadT(t, C.spark, x - d * 50, y, 170, 9, d > 0 ? 0 : Math.PI, 1, .8, .5, 1, 1); } else if (q.k === 'knife') { G.quadT(t, C.spark, x - d * 60, y, 170, 14, d > 0 ? 0 : Math.PI, .6, .75, 1, .8, 1); G.quadT(t, C.knife, x, y, 96, 24, 0, 1, 1, 1, 1, 0, 0, d); } else if (q.k === 'thorn') G.quadT(t, C.thorn, x, y, 92, 22, 0, 1, 1, 1, 1, 0, 0, d); else if (q.k === 'boulder') G.quadT(t, C.boulder, x, y, 130, 122, q.t * 5 * d, .8, .8, .8, 1); else if (q.k === 'icicle') { G.quadT(t, C.shard, x, y, 70, 190, 0, 1, 1, 1, 1); } else if (q.k === 'ember') { G.quadT(t, C.glow, x, y, 190, 190, 0, 1, .45, .12, 1, 1); G.quadT(t, C.flame, x - d * 30, y, 90, 130, -d * 1.57, 1, .8, .5, 1, 1); } }
