import { Sim, TUNE, SPOTS } from './sim.js'; import { nextHint, hintButton } from './nexthint.js';
import { Film } from './gl.js?v=2';
import { Sound } from './sound.js';
const $ = i => document.getElementById(i), touch = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window && navigator.maxTouchPoints > 0, FPS = 12;
document.body.classList.toggle('touch', touch);
let opt = { music: .7, fx: .85, easy: false }; try { Object.assign(opt, JSON.parse(localStorage.getItem('thumbprint-opt') || '{}')); } catch { }
const keep = () => { try { localStorage.setItem('thumbprint-opt', JSON.stringify(opt)); } catch { } };
const snd = new Sound(opt), hi = !touch; let film, words = {}, mode = 'load', cv = $('c');
const inp = { x: 0, hold: false }, keys = {};
const ease = (a, b, r, dt) => a + (b - a) * (1 - Math.exp(-r * dt)), cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ---------- captions ----------
let capQ = 0; function say(id) { const w = words[id]; if (!w) return; const el = $('cap'); el.textContent = w.text; el.className = 'on ' + (id[0] === 'm' ? 'her' : id === 'c1' ? 'child' : ''); capQ = 2.0 + w.text.length * .062; }
let goalT = 0; function goal(g) { const el = $('goal'); if (!g) { el.classList.remove('on'); return; } el.classList.remove('on'); setTimeout(() => { el.textContent = words[g].text; el.classList.add('on'); }, 350); }

const fx = { door: 0, kiln: 0, push: 0, shake: 0, fear: 0, fade: 0, fadeTo: 1, flame: 0 };
const sim = new Sim({ easy: opt.easy, on(e, a) {
  if (e === 'say') say(a); else if (e === 'goal') goal(a);
  else if (e === 'squeak') snd.squeak(a); else if (e === 'light') { snd.match(); } else if (e === 'door') snd.creak(!a);
  else if (e === 'hide') { snd.clunk(); } else if (e === 'dig') snd.squelch(); else if (e === 'key') snd.clink(); else if (e === 'rattle') snd.clunk();
  else if (e === 'unlock') { snd.clink(); setTimeout(() => snd.clunk(), 500); } else if (e === 'kiln') { snd.creak(); }
  else if (e === 'spotted') { snd.sting(); fx.shake = .5; } else if (e === 'grab') snd.squeak(3); else if (e === 'lean') snd.squeak(1); else if (e === 'burn') snd.squelch(); else if (e === 'push') fx.push = a;
  else if (e === 'caught') ending(false); else if (e === 'win') ending(true);
} });

// ---------- the photographed pose: only changes twelve times a second ----------
let snap = null, poseT = 0, lastFoot = -1;
function pose() {
  const n = sim.nib, m = sim.miss, tk = Math.floor(sim.t * FPS); let f = 'idle' + (Math.floor(tk / 5) % 4);
  if (n.act === 'walk') { const i = Math.floor(n.dist / .0625) % 12; f = 'walk' + String(i).padStart(2, '0'); const s = Math.floor(n.dist / .375); if (s !== lastFoot) { lastFoot = s; snd.foot(); } }
  else if (n.act === 'sit') f = n.at < .55 ? 'sit0' : n.at < .95 ? 'sit1' : 'sit2';
  else if (n.act === 'reach') { const t = n.at; f = t < .17 ? 'reach0' : t < .34 ? 'reach1' : sim.lock < .17 ? 'reach0' : 'reach2'; }
  else if (n.act === 'look') f = Math.floor(n.at * 1.6) % 2 ? 'look1' : 'look0'; else if (n.act === 'dig') f = Math.floor(sim.dig * 3) % 3 === 1 ? 'crouch0' : 'crouch1'; else if (n.act === 'fright') f = n.at < .1 ? 'fright0' : 'fright1';
  else if (n.act === 'idle') { const q = n.at % 7; if (q > 3.1 && q < 3.25) f = 'blink'; else if (q > 5 && q < 6.2 && !m) f = q > 5.6 ? 'back1' : 'back0'; else if (sim.warn > 0 && q > 1.2 && q < 2.6) f = q > 1.9 ? 'back1' : 'back0'; }
  let mf = null; if (m) { const t = Math.floor(m.at * 8), pp = [0, 1, 2, 3, 3, 3, 2, 1]; mf = m.act === 'glide' ? 'glide' + (Math.floor(sim.t * 7) % 8) : m.act === 'look' || m.act === 'stand' ? 'look' + pp[Math.floor(m.at * 4.4) % 8] : m.act === 'lean' ? 'lean' + Math.min(m.at > .7 ? 2 + (t % 4 > 1 ? 1 : 0) : m.at > .35 ? 1 : 0, 3) : 'reach' + Math.min(Math.floor(m.at * 5), 2 + (t % 3 === 0 ? 1 : 0)); }
  snap = { t: sim.t, nib: n.hidden ? null : { f, x: n.x, y: n.act === 'sit' ? [1.08, .8, .5][+f[3]] : .35, dir: n.dir }, miss: m && { f: mf, x: m.x, y: m.y, dir: m.dir } };
}

// ---------- the look ----------
const cam = { x: 2.6, z: 1.15, h: 2.9, vx: 0 };
function lightsAt(x, fk, ck, candle, dir) { // colour and strength from each side for a puppet standing at x
  const L = [0, 0, 0], R = [0, 0, 0], F = [0, 0, 0], add = (T, c, k) => { for (let i = 0; i < 3; i++) T[i] += c[i] * k; };
  const moon = [.30, .44, .72], fire = [1, .47, .20], hall = [.62, .80, .46], kil = [1, .42, .12];
  const side = (sx, c, k, w) => { const d = sx - x, g = k / (1 + d * d / (w * w)), s = cl(d / 1.2, -1, 1); add(R, c, g * (.5 + .5 * s)); add(L, c, g * (.5 - .5 * s)); add(F, c, g * .25); };
  side(3.0, moon, .55, 2.6); side(9.42, fire, 1.15 * fk, 1.7); if (fx.door > .02) side(4.82, hall, 1.5 * fx.door, 1.6); if (fx.kiln > .02) side(11, kil, 1.25 * fx.kiln, 1.8);
  const k = candle ? [candle[0], candle[1], candle[0] - x, ck * .17] : null;
  return { L, R, F, k, amb: [.056, .075, .104] };
}
function frame(dt, t) {
  const n = sim.nib, m = sim.miss, stage = $('stage'), asp = stage.clientWidth / stage.clientHeight, danger = !!m || sim.warn > 0;
  fx.door = ease(fx.door, sim.doorOpen, sim.doorOpen ? 5 : 9, dt); fx.kiln = ease(fx.kiln, sim.kiln ? 1 : 0, 2.2, dt); fx.flame = ease(fx.flame, n.lit ? 1 : 0, 8, dt); fx.fade = ease(fx.fade, fx.fadeTo, 3, dt); fx.shake = Math.max(0, fx.shake - dt);
  fx.fear = ease(fx.fear, m && (m.mode === 'hunt' || m.gaze) ? 1 : m && m.act === 'lean' ? .7 : m ? .35 : sim.warn > 0 ? .2 : 0, 4, dt);
  let h = 2.75, x = n.x + n.dir * .35, z = 1.02; if (m) { h = 3.35; x = n.hidden ? (n.x + m.x) / 2 : n.x * .6 + m.x * .4; z = 1.32; if (m.act === 'lean' || m.act === 'grab') { h = 2.75; z = 1.25; } } else if (n.hidden) { h = 2.6; x = n.x - .35; z = 1.15; }
  if (fx.push) { h = 1.75; x = 7.95; z = 1.72; } if (sim.kiln) { h = 2.35; x = 10.7; z = .95; }
  h = Math.min(h, 3.75, 12.2 / asp); if (asp < 1.2) h = Math.min(3.7, Math.max(h, 2.9 / asp));
  cam.h = ease(cam.h, h, 1.8, dt); cam.x = ease(cam.x, x, 2.4, dt); cam.z = ease(cam.z, z, 2, dt); const hh = cam.h / 2, hw = hh * asp; cam.x = cl(cam.x, hw + .02, 12.58 - hw); const cz = cl(cam.z, hh - .49, 3.29 - hh);
  const sh = fx.shake * .03, sx = Math.sin(t * 71) * sh; const p12 = Math.floor(t * FPS), fl = i => { const q = Math.sin(i * 127.1) * 43758.5; return q - Math.floor(q); };
  const fk = .82 + .30 * fl(p12) * .7 + .12 * Math.sin(p12 * .7), ck = (.86 + .2 * fl(p12 + 99)) * fx.flame;
  let candle = null, flame = null, glows = []; const s = snap || {};
  if (s.nib && n.lit) { const w = film.rect('nib', s.nib.f, s.nib.x, s.nib.y, s.nib.dir).wick; if (w) { candle = [w[0], w[1] + .05]; flame = [w[0], w[1], fx.flame]; } }
  let cw = [0, 0, 0, 0]; if (candle) cw = [candle[0], .12, candle[1], ck * .92];
  if (n.hidden && n.lit) { const k = n.covered ? .10 : .75; glows.push([6.19, 1.12, .55, [.75 * k * ck, .30 * k * ck, .07 * k * ck]]); cw = [6.22, 1.45, 1.05, ck * k * .32]; }
  if (fx.push && !n.hidden) glows.push([7.95, 1.7, 1.2, [.05, .025, .01]]);
  glows.push([9.40, .30, .8, [.13 * fk, .055 * fk, .015 * fk]]);
  const fire = [[9.355, .50, .15, .28, 1], [9.54, .50, .14, .25, 2], [9.445, .50, .24, .52, 3], [9.395, .49, .18, .38, 4], [9.50, .49, .17, .35, 5]].map(([x, z, a, h, i]) => [x + (fl(p12 + i * 9) - .5) * .012, z, a, h * (.8 + .4 * fl(p12 + i * 31)), i]);
  for (let i = 0; i < 4; i++) { const c = p12 / 26 + i * .27, u = c - Math.floor(c), q = Math.floor(c) * 7 + i; if (u < .8) glows.push([9.45 + (fl(q) - .5) * .2 + Math.sin(u * 9 + q) * .03, .56 + u * .42, .017, [1.1 * (1 - u), .42 * (1 - u), .08]]); }
  const fill = 1.15 * (1 - fx.flame) * (m ? 0 : 1);
  const L = s.nib && lightsAt(s.nib.x, fk, ck, candle, s.nib.dir), M = s.miss && lightsAt(s.miss.x, fk, ck * .8, candle || (n.hidden && !n.covered && n.lit ? [6.2, 1.1] : null), s.miss.dir);
  film.draw({ t, view: [cam.x + sx, cz, hw, hh], par: [(cam.x - 6.3) * -.012 + sx, 0], lights: [1.15, 1.0 * fk, 1.5 * fx.door, 1.7 * fx.kiln * (.85 + .2 * fl(p12 + 7))], variant: sim.kiln ? 'kiln' : sim.doorOpen || fx.door > .05 ? 'door' : n.hidden ? 'ward' : '',
    candle: cw, candleCol: [1.35, .82, .42], nib: s.nib && { ...s.nib, ...L }, miss: s.miss && { ...s.miss, ...M }, flame, glows, fire, fill, fgTint: [.5, .55, .62], fade: fx.fade, fear: fx.fear, beam: 1 });
  // button and gauges
  const lab = sim.label(), b = $('act'), hot = m && n.hidden && n.lit && m.act === 'lean' && !n.covered; b.classList.toggle('on', !!lab); b.classList.toggle('now', !!hot); if ($('actl').textContent !== (lab || '')) $('actl').textContent = lab || '';
  const arc = n.hidden && n.lit ? sim.hand : sim.dig > 0 ? sim.dig / TUNE.dig : 0; $('arc').style.strokeDasharray = arc.toFixed(3) + ' 1'; $('arc').style.stroke = n.hidden && (sim.hand < .3 || sim.burnt) ? '#ff5a3a' : '#ffd48a';
}

// ---------- running ----------
let last = 0, now = 0, heartT = 0, glideT = 0;
// ten seconds on the same job: point at the place in the attic it needs (the wardrobe at once, she gives no ten seconds)
const nh = nextHint({ root: $('hud'), z: 0 }), HIGH = { shelf: 1.75, jar: 1.1, fire: 1.05, kiln: .95, ward: 1.3 };
$('easy').closest('label').after(Object.assign(document.createElement('label'), { textContent: 'Point the way ' })); $('easy').closest('label').nextElementSibling.append(hintButton());
function nextAt() {
  if (sim.over || sim.lock > 0 || sim.dig > 0 || sim.nib.hidden || sim.nib.act === 'reach') return null;
  const id = sim.danger() ? 'ward' : !sim.nib.lit ? 'fire' : { shelf: 'shelf', key: 'jar', kiln: 'kiln' }[sim.beat]; if (!id) return null;
  const s = SPOTS.find(s => s.id === id), r = $('stage').getBoundingClientRect(), hh = cam.h / 2, hw = hh * r.width / r.height, cz = cl(cam.z, hh - .49, 3.29 - hh), x = r.left + ((s.x - cam.x) / hw + 1) / 2 * r.width; return { x, y: r.top + (1 - (HIGH[id] - cz) / hh) / 2 * r.height };
}
function tick(dt) {
  if (mode !== 'play') return; if (sim.danger() && nh.key === sim.beat && nh.t > 2) nh.now(); nh.tick(dt, { key: sim.beat, target: nextAt }); sim.tick(dt, inp); if (capQ > 0 && (capQ -= dt) <= 0) $('cap').classList.remove('on');
  if ((poseT += dt) >= 1 / FPS) { poseT %= 1 / FPS; pose(); } const m = sim.miss;
  if (m && (heartT -= dt) <= 0) { heartT = m.gaze || m.mode === 'hunt' ? .55 : m.act === 'lean' ? .75 : 1.15; snd.heart(); } if (m && m.act === 'glide' && (glideT -= dt) <= 0) { glideT = .55; snd.glide(); }
  snd.music(!!m || sim.warn > 0);
}
// let the camera and lamps catch up without drawing (tests)
function settle(dt) { const d = film.draw; film.draw = () => { }; now += dt; frame(dt, now); film.draw = d; }
function draw(dt = 1 / 60) { now += dt; frame(dt, now); }
let slow = 0, scale = touch ? 1 : 1; try { scale = +localStorage.getItem('thumbprint-res') || 1; } catch { }
function fit() { const tall = innerWidth / innerHeight < 1.05; document.body.classList.toggle('tall', tall); const s = $('stage'), px = Math.min(devicePixelRatio || 1, 2) * scale, lim = (touch ? 1.5e6 : 2.4e6) * scale; let w = s.clientWidth * px, h = s.clientHeight * px; const k = Math.min(1, Math.sqrt(lim / (w * h))); film?.size(Math.round(w * k), Math.round(h * k)); }
addEventListener('resize', fit);
function loop(ts) { const dt = Math.min(.05, (ts - last) / 1000 || .016); const raw = ts - last; last = ts; if (mode === 'play') { tick(dt); draw(dt); if (raw > 40 && raw < 400) { if (++slow > 90 && scale > .55) { scale *= .8; slow = 0; try { localStorage.setItem('thumbprint-res', scale); } catch { } fit(); } } else slow = Math.max(0, slow - .5); } requestAnimationFrame(loop); }

// ---------- screens ----------
const LINES = ['s_open1', 's_open2', 's_open3', 's_open4']; let li = -1, lt = 0;
function opening() { mode = 'open'; $('title').hidden = true; $('black').hidden = false; li = -1; nextLine(); }
function nextLine() { clearTimeout(lt); li++; const t = $('blackt'); if (li >= LINES.length) return begin(); t.classList.remove('on'); $('blackimg').classList.toggle('on', li === 1); lt = setTimeout(() => { t.textContent = words[LINES[li]].text; t.classList.toggle('low', li === 1); t.classList.add('on'); if (li === 2) snd.squeak(1); lt = setTimeout(nextLine, li === 1 ? 4600 : 3000); }, li ? 520 : 250); }
$('black').addEventListener('pointerdown', e => { if (e.target.id !== 'skip' && $('blackt').classList.contains('on')) nextLine(); }); $('skip').addEventListener('click', begin);
function begin() { clearTimeout(lt); $('black').hidden = true; $('title').hidden = true; $('end').hidden = true; $('hud').hidden = false; mode = 'play'; sim.easy = opt.easy ? 1 : 0; sim.reset(); sim.start(); $('cap').className = ''; fx.fade = 0; fx.fadeTo = 1; fx.door = fx.kiln = fx.push = 0; cam.x = 2.4; cam.h = 2.2; pose(); sim.later(1.6, () => { sim.setGoal('j1'); }); }
function ending(win) {
  mode = 'end'; inp.x = 0; inp.hold = false; $('hud').hidden = true; const e = $('end'); e.className = win ? 'win' : ''; $('endimg').src = win ? 'art/cheek.webp' : 'art/blank.webp'; $('et').textContent = win ? 'Down the kiln stairs' : words.x1.text; $('ep').textContent = win ? 'The mark is still on Nib’s cheek. The workshop is next, and it isn’t built yet.' : words.x2.text; $('eb').textContent = win ? 'Play again' : 'Try again'; e.hidden = false; $('cap').className = ''; $('goal').classList.remove('on');
}
$('eb').addEventListener('click', () => { snd.start(); if (sim.over === 'win') begin(); else { $('end').hidden = true; $('hud').hidden = false; fx.fade = 0; fx.push = 0; sim.retry(); pose(); cam.x = sim.nib.x; mode = 'play'; } });
$('play').addEventListener('click', () => { snd.start(); if (touch) document.documentElement.requestFullscreen?.().then(() => screen.orientation?.lock?.('landscape')).catch(() => { }); opening(); });
let from = 'title'; const menu = f => { from = f; $('mt').textContent = f === 'title' ? 'Settings' : 'Paused'; $('resume').textContent = f === 'title' ? 'Done' : 'Back to the attic'; $('again').hidden = f === 'title'; $('menu').hidden = false; if (f !== 'title') { mode = 'pause'; inp.x = 0; inp.hold = false; snd.hush(true); } };
$('opts').addEventListener('click', () => menu('title')); $('pause').addEventListener('click', () => menu('play')); $('resume').addEventListener('click', () => { $('menu').hidden = true; if (from !== 'title') { mode = 'play'; snd.hush(false); } }); $('again').addEventListener('click', () => { $('menu').hidden = true; snd.hush(false); begin(); });
for (const [i, k] of [['vm', 'music'], ['vf', 'fx']]) { $(i).value = opt[k]; $(i).addEventListener('input', () => { opt[k] = +$(i).value; snd.vol(opt); keep(); }); } $('easy').checked = opt.easy; $('easy').addEventListener('change', () => { opt.easy = $('easy').checked; sim.easy = opt.easy ? 1 : 0; keep(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') menu('play'); });

// ---------- hands ----------
const press = () => { if (mode !== 'play') return; inp.hold = true; if (sim.dig <= 0) sim.press(); }, lift = () => { inp.hold = false; };
const K = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1 }, keyx = () => { inp.x = Math.sign(Object.entries(keys).reduce((a, [k, v]) => a + (v ? K[k] || 0 : 0), 0)); };
addEventListener('keydown', e => { if (e.code in K) { keys[e.code] = true; keyx(); e.preventDefault(); } if (['Space', 'KeyE', 'Enter'].includes(e.code) && mode === 'play') { e.preventDefault(); if (!e.repeat) press(); } if (e.code === 'Escape') { if (mode === 'play') menu('play'); else if (mode === 'pause') $('resume').click(); } if (mode === 'open' && ['Space', 'Enter'].includes(e.code)) { e.preventDefault(); nextLine(); } });
addEventListener('keyup', e => { if (e.code in K) { keys[e.code] = false; keyx(); } if (['Space', 'KeyE', 'Enter'].includes(e.code)) lift(); }); addEventListener('blur', () => { for (const k in keys) keys[k] = false; inp.x = 0; lift(); });
{ const a = $('act'); let id = null; a.addEventListener('pointerdown', e => { e.preventDefault(); id = e.pointerId; try { a.setPointerCapture(id); } catch { } press(); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) a.addEventListener(n, e => { if (e.pointerId === id) { id = null; lift(); } });
  const p = $('pad'), k = $('knob'); let pid = null; const mv = e => { const r = p.getBoundingClientRect(), d = cl((e.clientX - r.left - r.width / 2) / 44, -1, 1); inp.x = Math.abs(d) < .18 ? 0 : d; k.style.transform = `translateX(${d * 34}px)`; }, up = () => { pid = null; inp.x = 0; k.style.transform = ''; };
  p.addEventListener('pointerdown', e => { e.preventDefault(); pid = e.pointerId; try { p.setPointerCapture(pid); } catch { } mv(e); }); p.addEventListener('pointermove', e => { if (e.pointerId === pid) mv(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) p.addEventListener(n, e => { if (e.pointerId === pid) up(); }); }
addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); mode = 'lost'; $('hud').hidden = true; $('title').hidden = false; $('go').hidden = true; $('load').hidden = false; $('load').textContent = 'The lights went out. Reload the page to carry on.'; });

// ---------- start ----------
(async () => {
  try {
    words = await (await fetch('data/story.json')).json(); film = new Film(cv, hi); let k = 0; await film.load('art/', () => { k++; $('load').textContent = `Setting the stage, ${Math.round(k / (film.count || 20) * 100)}%`; });
    fit(); mode = 'title'; $('load').hidden = true; $('go').hidden = false; if (!window.__manual) requestAnimationFrame(loop);
  } catch (e) { console.error(e); $('load').textContent = 'This device could not set the stage: ' + e.message; }
})();
window.__tp = { sim, film: () => film, tick, draw, settle, inp, press, lift, begin, fx, cam, pose, mode: () => mode, snd };
