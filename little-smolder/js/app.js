import * as T from '../lib/three.module.js';
import * as M from './sim.js';
import { idleHint, firstOf } from './nexthint.js';
import { L } from './toon.js';
import { Dragon, HIDES } from './dragon.js';
import { Den } from './den.js';
import { SNACKS, WEAR, DECOR, COLORS, makeWear, makeSnack } from './goods.js';
import { icon, flame, PICK } from './icons.js';
import { play, wake, setSound } from './sound.js';
import * as Store from './store.js';

const $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), cl = (x, a, b) => Math.min(b, Math.max(a, x)), pick = a => a[Math.random() * a.length | 0];
const time = () => Date.now() + (window.__shift || 0), today = () => M.dayKey(time()), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let S = Store.load() || M.fresh(time()), tab = 'today', shop = 'snacks', trial = null, draft = null, d, den, day = today();
const save = () => Store.save(S);

// ---------- what the dragon says: cheeky, never guilty ----------
const SAY = {
  morning: ['Morning. I dreamed I was enormous.', 'You are up! I was up first. By a lot.', 'New day. Fresh candles. Let us go.'],
  idle: ['I counted the stones. There are stones.', 'Scratch behind the horns, please.', 'One small thing. Then I do a trick.', 'I am very fierce. Ask anybody.', 'Pick the easy one. It still counts.'],
  back: ['There you are! I kept the coals warm.', 'You came back. I was only a little smoky.', 'Fresh start. I have already forgotten yesterday.'],
  tick: ['Ha! Felt that one in my belly.', 'That is how legends start.', 'Look at you go.', 'Yes. More of that.', 'My tail did a thing. Did you see?', 'Hot stuff.'],
  half: ['Halfway. My fire just jumped!', 'Second candle lit. Fancy.'], all: ['All of it?! Stand back!', 'Every candle lit. I am unbearable now.', 'Full list. Full fire. Watch this.'],
  pet: ['Hrrrrm.', 'Lower. No, lower. There.', 'I allow this.', 'Do not tell the other dragons.'], sleep: ['Zzz... five more centuries...', 'Mrrf. Bed. You too.'],
  poor: ['Not enough embers yet. Go be good to yourself.', 'We are a bit short. One more habit?'], worn: ['I have never looked better.', 'Do I look taller?', 'This is my whole personality now.'], den: ['Ooh. Put it there. Perfect.', 'Now it is a proper lair.'], color: ['New me!', 'I feel different. Shinier.'],
  timer: ['I will keep watch. Off you go.', 'Go on. I have got the clock.'], timeup: ['Time! That was all yours.', 'Done already? Good time, that.'], undo: ['Unticked. No harm done.'],
};
let sayT = 0; function say(k, ms = 3600) { const e = $('#say'); e.textContent = SAY[k] ? pick(SAY[k]) : k; e.classList.add('on'); sayT = ms / 1000; }

// ---------- the stage ----------
const cv = $('#c'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'low-power' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor('#3d2e55');
const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 40), egg = { g: new T.Group(), n: 0, rock: 0 }; let W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), slow = 0;
function size() { const r = $('#stage').getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return; R.setPixelRatio(dpr); R.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); if (d) d.fire.mat.uniforms.uH.value = H * dpr / 2; }
new ResizeObserver(size).observe($('#stage'));
const eye = { r: 6.4, y: 1.7, ty: 1.2, x: 0 };
function camera(dt) {
  const g = S.hatched ? d.grow : 0, hat = d.slots.hat.children.length ? .22 : 0, tall = 2.25 + g * 1.05 + hat + (S.hatched ? 0 : -.35); // fit the dragon, its hat and a little air under the top bar
  const need = Math.max(tall / .72 / (2 * Math.tan(cam.fov * Math.PI / 360)), 2.35 / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect)) + .5, ty = tall * .5 + .13, k = 1 - Math.exp(-dt * 3);
  eye.r += (need - eye.r) * k; eye.ty += (ty - eye.ty) * k; cam.position.set(eye.x + d.look.x * .10, eye.ty + .5, eye.r); cam.lookAt(.12, eye.ty, 0);
}
let last = 0, idle = 6, lookIdle = 0, food = null, acc = 0;
function step(dt) {
  L.uTime.value += dt; if (sayT > 0 && (sayT -= dt) <= 0) $('#say').classList.remove('on');
  if (S.hatched) { idle -= dt; if (idle < 0 && !d.busy) { idle = 9 + Math.random() * 9; idleTrick(); } }
  else { egg.rock = Math.max(0, egg.rock - dt * 1.2); const w = egg.rock * Math.sin(L.uTime.value * 22) * .16 + Math.sin(L.uTime.value * 1.7) * .025; egg.g.rotation.z = w; egg.g.position.y = Math.abs(w) * .1; d.mats.egg.uniforms.uHeat.value += (egg.n / 3 - d.mats.egg.uniforms.uHeat.value) * dt * 4; d.fire.update(dt, new T.Vector3(0, .8, .5), new T.Vector3(0, 0, 1), 0, 1, 1); }
  if (lookIdle > 0) lookIdle -= dt; else d.lookT.set(Math.sin(L.uTime.value * .31) * .45, Math.sin(L.uTime.value * .23) * .2);
  if (S.hatched) d.update(dt); den.update(dt); camera(dt);
  if (food) { food.t += dt; const u = cl(food.t / .42, 0, 1), m = d.mouth.getWorldPosition(new T.Vector3()); food.g.position.lerpVectors(food.from, m, u * u * (3 - 2 * u)); food.g.position.y += Math.sin(u * Math.PI) * .5; food.g.rotation.y += dt * 9; food.g.scale.setScalar(u > .85 ? (1 - u) / .15 + .01 : 1); if (u >= 1) { scene.remove(food.g); food = null; } }
}
const draw = () => R.render(scene, cam);
function loop(t) { requestAnimationFrame(loop); if (window.__manual || document.hidden) { last = t; return; } const dt = Math.min(.06, (t - last) / 1000); if (dt < .015) return; last = t; step(dt); draw(); if (dt > .045) { if (++slow > 50 && dpr > 1) { dpr = Math.max(1, dpr - .5); slow = 0; size(); } } else slow = Math.max(0, slow - .3); acc += dt; if (acc > 1) { acc = 0; second(); } }
document.addEventListener('visibilitychange', () => { if (!document.hidden) second(); });

function mood() {
  const h = new Date(time()).getHours(), s = M.share(S, today(), today()), night = h >= 22 || h < 5; if (night && (s === 1 || s === null || h < 5 || h >= 23) && !awake) return 'sleep';
  if (s === 1) return 'proud'; if (s >= .5) return 'happy'; if (s > 0) return 'ok'; return h < 9 ? 'sleepy' : coldNow() ? 'cold' : 'ok';
}
const coldNow = () => { const y = M.addDays(today(), -1); return y >= S.born && M.share(S, y, today()) === 0; };
let awake = 0;
function idleTrick() { if (d.mood == 'sleep') return; const m = d.mood; const a = m == 'sleepy' ? 'yawn' : m == 'cold' ? 'shiver' : pick(m == 'proud' || m == 'happy' ? ['hop', 'wink', 'wave', 'nod'] : ['wave', 'nod', 'wink', 'yawn']); d.do(a); play({ yawn: 'yawn', shiver: 'brr', hop: 'happy' }[a] || 'chirp'); if (Math.random() < .4) say('idle'); }
function refresh() {   // put the saved state on the stage
  const f = M.fire(S, time()), st = M.stage(S), s = M.share(S, today(), today()), look = trial && tab == 'shop' ? trial : null;
  d.setFire(f); d.setGrow(st.grow); d.mood = mood(); d.hide(look?.kind == 'color' ? look.id : S.hide); den.candles(s == null ? 3 : s >= 1 ? 3 : s >= .5 ? 2 : s > 0 ? 1 : 0); den.show([...S.den, ...(look?.kind == 'den' ? [look.id] : [])]);
  const wear = { ...S.wear }; if (look?.kind == 'wear') wear[WEAR.find(w => w.id == look.id).slot] = look.id; for (const k in d.slots) { const g = d.slots[k]; if (g.userData.id != wear[k]) { g.clear(); g.userData.id = wear[k]; if (wear[k]) g.add(makeWear(wear[k])); } }
  $('#nm').textContent = S.name; $('#stg').textContent = st.name; $('#emb').innerHTML = `${flame()}<span>${M.embers(S, time())}</span>`; $('#emb').setAttribute('aria-label', M.embers(S, time()) + ' embers, open the shop'); $('#snd').innerHTML = icon(S.sound ? 'on' : 'off'); $('#snd').setAttribute('aria-label', S.sound ? 'Turn sound off' : 'Turn sound on'); $('#breathe').innerHTML = `${flame()}<span>Breathe<small>Fire ${Math.floor(f * 2) / 2} of 10</small></span>`; $('#breathe').hidden = false; document.body.classList.toggle('first', !S.hatched);
}
function second() {
  if (!d) return; const n = new Date(time()); den.setHour(n.getHours() + n.getMinutes() / 60); if (awake > 0) awake--; if (!S.hatched) return;
  if (day != today()) { day = today(); refresh(); view(); say('morning'); } const m = mood(); if (m != d.mood) d.mood = m;
  if (S.timer) { const left = S.timer.end - time(), e = document.querySelector(`[data-tm="${S.timer.id}"]`); if (left <= 0) { const id = S.timer.id, same = M.dayKey(S.timer.end) == today(), h = S.habits.find(x => x.id == id); S.timer = null; if (h && same && !M.isDone(S, today(), id)) { play('bell'); doTick(id, 'timeup'); } else { save(); view(); } } else if (e) e.innerHTML = icon('x') + clock(left); }
}
const clock = ms => { const s = Math.ceil(ms / 1000); return `${s / 60 | 0}:${String(s % 60).padStart(2, '0')}`; };
function breathe(lv, hue = 0, line) { if (d.act?.name == 'fire') return; awake = 25; if (d.mood == 'sleep') d.mood = 'ok'; d.fire.hue = hue; d.do('fire', () => { d.fire.hue = 0; }); d.act.lv = lv; play('inhale'); setTimeout(() => play('fire', lv), 800); line && say(line); idle = 9; }
function trick(n, s) { d.do(n); play(s || 'chirp'); idle = 9; }

// ---------- touch: look at the finger, stroke the head ----------
const ray = new T.Raycaster(); let rub = 0, downAt = 0;
const aim = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = -((e.clientY - r.top) / r.height * 2 - 1); d.lookT.set(cl(x * 1.2, -1, 1), cl(y, -1, 1)); lookIdle = 2.5; return new T.Vector2(x, y); };
const onHead = v => { const p = new T.Vector3(0, .45, 0); d.head.localToWorld(p); ray.setFromCamera(v, cam); return ray.ray.distanceToPoint(p) < .75 * d.size; }, onBody = v => { ray.setFromCamera(v, cam); return ray.ray.distanceToPoint(new T.Vector3(0, .6 * d.size, 0)) < .7 * d.size; };
cv.addEventListener('pointerdown', e => { wake(); if (!d) return; const v = aim(e); downAt = time(); rub = 0; if (!S.hatched) return tapEgg(); if (d.mood == 'sleep') { say('sleep'); play('purr'); awake = 20; return; } if (onHead(v)) { trick('pet', 'purr'); if (Math.random() < .5) say('pet'); } else if (onBody(v)) trick('hop', 'happy'); });
cv.addEventListener('pointermove', e => { if (!d || !S.hatched) return; const v = aim(e); if (e.pressure > 0 || e.buttons) { rub += Math.abs(e.movementX || 1); if (rub > 90 && onHead(v) && (!d.act || d.act.name != 'pet' || d.act.t > 1)) { rub = 0; d.do('pet'); play('purr'); } } });

// ---------- hatching ----------
function tapEgg() { if (egg.n >= 3 || egg.busy) return; egg.n++; egg.rock = 1; play('crack'); d.fire.sparks(new T.Vector3(0, .9, .4), 10, 1.2, .4); if (egg.n < 3) say(['Something moved. Tap again.', 'One more. It is nearly out.'][egg.n - 1], 9000); else { egg.busy = 1; setTimeout(hatch, window.__fast ? 0 : 650); } }
function hatch() { S.hatched = time(); S.born = today(); egg.g.visible = false; d.root.visible = true; const c = new T.Vector3(0, .9, .3); d.fire.puff(c, 16, 1.1); d.fire.sparks(c, 40, 2.4, .5); play('stage'); d.setFire(1); d.setGrow(0); d.mood = 'happy'; d.do('hop'); $('#say').classList.remove('on'); setTimeout(nameIt, window.__fast ? 0 : 1900); }
function nameIt() { over(`<div class="pan"><h2>It hatched!</h2><p class="note" style="margin:8px 0 14px">A baby Smolder-Wyrm. It will be huge one day. For now it needs a name.</p><input type="text" id="name" maxlength="16" aria-label="Name your dragon" autocomplete="off" value="${esc(draft?.name ?? 'Smolder')}"><button class="btn red wide" data-a="named">That is the one</button></div>`); }
function choose() { draft = { pick: M.IDEAS.map(h => h.first) }; drawChoose(); }
function drawChoose() { const n = draft.pick.filter(Boolean).length; over(`<div class="pan"><h2>What will you two do?</h2><p class="note" style="margin:8px 0 14px">Looking after yourself is what feeds ${esc(S.name)}. Keep it short to start. You can change it any time.</p><div class="rows">${M.IDEAS.map((h, i) => `<button class="pickrow" data-a="pk" data-i="${i}" aria-pressed="${draft.pick[i]}">${icon(h.icon)}<span>${esc(h.name)}</span><i class="box">${icon('check')}</i></button>`).join('')}</div><button class="btn red wide" data-a="begin" ${n ? '' : 'disabled'}>Start with ${n}</button></div>`, true); }

// ---------- the pages ----------
function view(keep = true) {
  if (!S.hatched) return; const v = $('#view'), y = v.scrollTop; v.innerHTML = { today: vToday, shop: vShop, log: vLog }[tab](); v.scrollTop = keep ? y : 0;
  $('#tabs').innerHTML = [['today', 'list', 'Today'], ['shop', 'bag', 'Shop'], ['log', 'cal', 'Progress']].map(([k, i, n]) => `<button data-a="tab" data-k="${k}" ${tab == k ? 'aria-current="page"' : ''}>${icon(i)}${n}</button>`).join('');
}
const emb = n => `${flame()}${n}`;
function vToday() {
  const k = today(), due = M.dueOn(S, k), n = due.filter(h => M.isDone(S, k, h.id)).length, other = S.habits.length - due.length;
  return `<div class="head"><div><h2>Today</h2><p>${due.length ? n == due.length ? 'All done. Go enjoy your day.' : `${n} of ${due.length} done` : S.habits.length ? 'A rest day. Nothing on the list.' : 'Your list is empty.'}</p></div><button class="btn pale" data-a="edit">${icon('gear')}Edit</button></div>
  ${due.length ? `<div class="prog"><i style="width:${n / due.length * 100}%"></i></div>` : ''}<ul class="rows">${due.map(h => { const on = M.isDone(S, k, h.id), run = S.timer?.id == h.id; return `<li class="row ${on ? 'done' : ''}" data-r="${h.id}"><button class="main" data-a="tick" data-i="${h.id}" role="checkbox" aria-checked="${on}"><i class="box">${icon('check')}</i><span class="tx">${esc(h.name)}<small>${emb(M.TUNE.sizes[h.size])}</small></span>${h.mins && !on ? '' : icon(h.icon)}</button>${h.mins && !on ? `<button class="tm ${run ? 'run' : ''}" data-a="timer" data-i="${h.id}" data-tm="${h.id}" aria-label="${run ? 'Stop' : 'Start'} the ${h.mins} minute timer">${run ? icon('x') + clock(S.timer.end - time()) : icon('clock') + h.mins + ' min'}</button>` : ''}</li>`; }).join('')}</ul>
  ${due.length ? `<p class="note">Finish the whole list for ${M.TUNE.bonus} extra embers and one full step of fire. Half the list is half a step.${other ? ` ${other} more on other days.` : ''}</p>` : `<button class="btn red wide" data-a="edit">Add something</button>`}`;
}
const thumbs = {};
function vShop() {
  const lists = { snacks: SNACKS.map(x => ({ ...x, kind: 'snack' })), wear: WEAR.map(x => ({ ...x, kind: 'wear' })), den: DECOR.map(x => ({ ...x, kind: 'den' })), color: COLORS.map(x => ({ ...x, name: HIDES[x.id].name, kind: 'color' })) }, L2 = lists[shop], t = trial, has = M.embers(S, time());
  const own = x => x.kind != 'snack' && M.owns(S, x.kind == 'color' ? 'c-' + x.id : x.id), using = x => x.kind == 'wear' ? Object.values(S.wear).includes(x.id) : x.kind == 'den' ? S.den.includes(x.id) : x.kind == 'color' && S.hide == x.id;
  const sel = t && L2.find(x => x.id == t.id && x.kind == t.kind);
  return `<div class="head"><div><h2>Shop</h2><p>Tap something to try it.</p></div></div><div class="seg" role="group" aria-label="Shop sections">${[['snacks', 'Snacks'], ['wear', 'Wear'], ['den', 'Den'], ['color', 'Color']].map(([k, n]) => `<button data-a="seg" data-k="${k}" aria-pressed="${shop == k}">${n}</button>`).join('')}</div>
  <div class="shop">${L2.map(x => `<button class="it ${own(x) ? 'own' : ''} ${sel?.id == x.id ? 'sel' : ''}" data-a="try" data-k="${x.kind}" data-i="${x.id}">${x.kind == 'color' ? `<i class="sw" style="background:linear-gradient(135deg,${HIDES[x.id].a} 52%,${HIDES[x.id].belly} 53%)"></i>` : `<img alt="" src="${thumbs[x.kind + x.id] || 'data:image/gif;base64,R0lGODlhAQABAAAAACw='}">`}<b>${esc(x.name)}</b><span>${own(x) ? using(x) ? 'In use' : 'Yours' : emb(x.price)}</span></button>`).join('')}</div>
  ${sel ? `<div class="buy"><div>${esc(sel.name)}<small>${own(sel) ? 'Yours to keep' : has >= sel.price ? `You have ${has} embers` : `${sel.price - has} more embers to go`}</small></div>${own(sel) ? `<button class="btn ${using(sel) ? 'pale' : ''}" data-a="use" ${sel.kind == 'color' && using(sel) ? 'disabled' : ''}>${using(sel) ? sel.kind == 'den' ? 'Put away' : sel.kind == 'color' ? 'In use' : 'Take off' : sel.kind == 'den' ? 'Put out' : 'Use it'}</button>` : `<button class="btn red" data-a="buy" ${has >= sel.price ? '' : 'disabled'}>${sel.kind == 'snack' ? 'Feed' : 'Buy'} ${emb(sel.price)}</button>`}</div>` : ''}`;
}
function vLog() {
  const k = today(), st = M.stage(S), now = M.noon(k), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1).getDay(), len = new Date(y, m + 1, 0).getDate(), p = n => String(n).padStart(2, '0'), cells = [];
  for (let i = 0; i < first; i++) cells.push('<span></span>'); for (let i = 1; i <= len; i++) { const q = `${y}-${p(m + 1)}-${p(i)}`, s = q <= k && q >= S.born ? M.share(S, q, k) : null, c = s == null ? '' : s >= 1 ? 'c' : s >= .5 ? 'b' : s > 0 ? 'a' : ''; cells.push(`<div class="${c} ${q == k ? 't' : ''} ${q > k || q < S.born ? 'no' : ''}">${i}</div>`); }
  const wk = Array.from({ length: 7 }, (_, i) => M.addDays(k, i - 6));
  return `<div class="head"><div><h2>${esc(S.name)} and you</h2><p>${st.next ? `${st.left} more ${st.left == 1 ? 'tick' : 'ticks'} until ${st.next}` : 'Fully grown. Grandma is proud.'}</p></div></div><div class="prog"><i style="width:${st.u * 100}%"></i></div>
  <div class="stats"><div><b>${st.n}</b>things done</div><div><b>${M.daysKept(S)}</b>${M.daysKept(S) == 1 ? 'day' : 'days'} you showed up</div><div><b>${M.streak(S, time())}</b>in a row now</div></div>
  <h3>${now.toLocaleDateString(undefined, { month: 'long' })}</h3><div class="cal">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(x => `<span>${x}</span>`).join('')}${cells.join('')}</div><div class="key"><span><i style="background:#ffdf9a"></i>Some</span><span><i style="background:#ffb04a"></i>Half or more</span><span><i style="background:#e2503c"></i>Everything</span></div>
  ${S.habits.length ? `<h3>Last seven days</h3><div class="hb">${S.habits.map(h => `<div>${icon(h.icon)}<span>${esc(h.name)}</span><u>${wk.map(q => `<i class="${M.isDone(S, q, h.id) ? 'y' : h.days.includes(M.weekday(q)) && q >= S.born ? '' : 'n'}"></i>`).join('')}</u></div>`).join('')}</div>` : ''}
  <p class="note">A missed day cools the fire by one step. It never goes out, and you never lose embers or growth.</p><p class="note">${Store.status.cloud ? 'Saved to your Claude account, so it follows you to your other devices.' : Store.status.local ? 'Saved on this device only.' : 'This browser is not letting the page save. Your dragon will be gone when you close it.'}</p>
  <p><button class="btn pale" data-a="point">Point the way: ${window.__hint.on ? 'on' : 'off'}</button></p><div class="two"><button class="btn pale" data-a="rename">Rename</button><button class="btn pale" data-a="wipe">Start over</button></div><p style="margin-top:14px"><a class="btn pale" style="text-decoration:none" href="../">All games</a></p>`;
}

// ---------- editing the list ----------
function over(h, keep) { const o = $('#over'), y = o.querySelector('.pan')?.scrollTop || 0; o.innerHTML = h; o.hidden = false; if (keep) o.querySelector('.pan').scrollTop = y; }
const shut = () => { $('#over').hidden = true; $('#over').innerHTML = ''; draft = null; };
const DN = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], DL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], daysText = a => a.length == 7 ? 'Every day' : a.length == 5 && !a.includes(0) && !a.includes(6) ? 'Weekdays' : a.map(i => DL[i].slice(0, 3)).join(', ');
function vEdit(keep) { const have = new Set(S.habits.map(h => h.name)), more = M.IDEAS.filter(h => !have.has(h.name)); over(`<div class="pan"><div class="head"><h2>Your list</h2><button class="ib" data-a="shut" aria-label="Close">${icon('x')}</button></div><div class="rows">${S.habits.map((h, i) => `<div class="ed"><button class="nm" data-a="open" data-i="${h.id}">${icon(h.icon)}<span>${esc(h.name)}<small>${daysText(h.days)}${h.mins ? `, ${h.mins} min` : ''}</small></span></button><button class="ib" data-a="mv" data-i="${i}" data-k="-1" aria-label="Move up" ${i ? '' : 'disabled'}>${icon('up')}</button><button class="ib" data-a="mv" data-i="${i}" data-k="1" aria-label="Move down" ${i < S.habits.length - 1 ? '' : 'disabled'}>${icon('down')}</button></div>`).join('')}</div><button class="btn red wide" data-a="open">${icon('plus')}Add my own</button>${more.length ? `<h3>Ideas</h3><div class="rows">${more.map(h => `<button class="pickrow" data-a="add" data-k="${esc(h.name)}">${icon(h.icon)}<span>${esc(h.name)}</span>${icon('plus')}</button>`).join('')}</div>` : ''}</div>`, keep); }
function vHabit(keep) { const h = draft; over(`<div class="pan"><div class="head"><h2>${h.id ? 'Change it' : 'Something new'}</h2><button class="ib" data-a="edit" aria-label="Back">${icon('x')}</button></div><label class="f" for="hn">What is it?</label><input type="text" id="hn" maxlength="60" autocomplete="off" placeholder="Call my sister" value="${esc(h.name)}">
  <p class="f">How big a deal is it?</p><div class="chips d">${[[1, 'Small'], [2, 'Medium'], [3, 'Big']].map(([n, t]) => `<button data-a="hs" data-k="size" data-i="${n}" aria-pressed="${h.size == n}">${t}, ${M.TUNE.sizes[n]}</button>`).join('')}</div>
  <p class="f">Which days?</p><div class="chips d">${DN.map((x, i) => `<button data-a="hd" data-i="${i}" aria-label="${DL[i]}" aria-pressed="${h.days.includes(i)}">${x}</button>`).join('')}</div>
  <p class="f">Timer</p><div class="chips d">${[0, 5, 10, 20, 30, 60].map(n => `<button data-a="hs" data-k="mins" data-i="${n}" aria-pressed="${h.mins == n}">${n || 'None'}</button>`).join('')}</div>
  <p class="f">Picture</p><div class="chips">${PICK.map(n => `<button data-a="hi" data-i="${n}" aria-label="${n}" aria-pressed="${h.icon == n}">${icon(n)}</button>`).join('')}</div>
  <div class="two">${h.id ? '<button class="btn pale" data-a="del">Remove</button>' : ''}<button class="btn red" data-a="keep">Save</button></div></div>`, keep); }
const grab = () => { const e = $('#hn'); if (e && draft) draft.name = e.value; };
const listChanged = () => { M.touchDue(S, time()); if (S.timer && !S.habits.some(h => h.id == S.timer.id)) S.timer = null; save(); refresh(); view(); };

// ---------- doing things ----------
function doTick(id, line) {
  const was = M.stage(S), r = M.tick(S, id, time()); if (!r.ok) { say('Those embers are already spent, so this one stays ticked.'); play('nope'); d.do('no'); return; } save();
  const n = M.doneIds(S, today()).length, el = document.querySelector(`[data-r="${id}"] .box`), at = el?.getBoundingClientRect(); awake = 25; refresh(); view();
  if (!r.on) { play('untick'); say('undo'); return; } document.querySelector(`[data-r="${id}"]`)?.classList.add('pop'); play('tick', n - 1); if (at) flyTo(at, Math.min(8, r.got / 5 | 0)); navigator.vibrate?.(12);
  const st = M.stage(S), f = M.fire(S, time()); if (st.i > was.i) return grown(st); if (r.all) { say('all'); setTimeout(() => { play('all'); breathe(f); }, 420); } else { say(line || (r.half ? 'half' : 'tick')); r.half ? breathe(f) : trick(pick(['hop', 'hop', 'nod', 'wink']), 'happy'); }
}
function grown(st) { play('stage'); d.fire.sparks(new T.Vector3(0, 1.2, .5), 50, 2.6, .5); d.do('hop'); setTimeout(() => breathe(Math.max(5, M.fire(S, time()))), 1100); say(`I grew! I am a ${st.name} now!`, 6000); }
function flyTo(a, n) { if (calm || !a.width) return; const b = $('#emb').getBoundingClientRect(); for (let i = 0; i < n; i++) { const e = document.createElement('div'); e.className = 'fly'; e.innerHTML = flame(); document.body.append(e); const x = a.left + 10, y = a.top + 8, X = b.left + 14, Y = b.top + 11, k = (Math.random() - .5) * 120; e.animate([{ transform: `translate(${x}px,${y}px) scale(.5)` }, { transform: `translate(${(x + X) / 2 + k}px,${(y + Y) / 2 - 30}px) scale(1.4)`, offset: .5 }, { transform: `translate(${X}px,${Y}px) scale(.9)` }], { duration: 620 + i * 60, delay: i * 45, easing: 'ease-in-out', fill: 'both' }).onfinish = () => { e.remove(); if (i % 2 == 0) play('ember'); }; } }
// ten seconds without a tap while getting started: ring the egg, the next button, or the first thing on a new list
idleHint(() => { if (!S || !$('#load.off')) return null; if (!$('#over').hidden) return firstOf('#over .btn.red', '#over .pickrow[aria-pressed=false]', '#over input'); if (!S.hatched) { const v = new T.Vector3(0, .7, 0).project(cam), r = cv.getBoundingClientRect(); return egg.busy ? null : { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; } return S.habits.length && !M.daysKept(S) && tab == 'today' ? firstOf('#view .row:not(.done) .main') : null; });
const ACT = {
  point() { window.__hint.on = !window.__hint.on; play('tap'); view(); },
  tab(b) { tab = b.dataset.k; trial = null; play('tap'); refresh(); view(false); if (tab == 'shop') makeThumbs(); }, seg(b) { shop = b.dataset.k; trial = null; play('tap'); refresh(); view(false); },
  tick(b) { doTick(b.dataset.i); }, edit() { play('tap'); vEdit(); }, shut() { shut(); },
  timer(b) { const id = b.dataset.i, h = S.habits.find(x => x.id == id); if (S.timer?.id == id) S.timer = null; else { S.timer = { id, end: time() + h.mins * 6e4 }; say('timer'); d.do('nod'); play('huh'); } save(); view(); },
  try(b) { const k = b.dataset.k, i = b.dataset.i; trial = trial?.id == i && trial.kind == k ? null : { kind: k, id: i }; play('tap'); refresh(); view(); if (trial && k != 'snack' && !d.busy) d.do(k == 'den' ? 'nod' : 'wink'); },
  use() { const { kind, id } = trial; if (kind == 'wear') { const s = WEAR.find(w => w.id == id).slot; S.wear[s] = S.wear[s] == id ? undefined : id; if (S.wear[s]) say('worn'); } if (kind == 'den') { S.den = S.den.includes(id) ? S.den.filter(x => x != id) : [...S.den, id]; if (S.den.includes(id)) say('den'); } if (kind == 'color') { S.hide = id; say('color'); } trial = null; play('chirp'); save(); refresh(); view(); },
  buy() { const { kind, id } = trial; if (!M.buy(S, kind == 'color' ? 'c-' + id : id, time())) { play('nope'); say('poor'); return; } awake = 25; if (kind == 'snack') { feed(id); save(); refresh(); view(); return; } play('buy'); d.fire.sparks(new T.Vector3(0, 1.3, .5), 26, 2, .4); ACT.use(); d.do('hop'); },
  named() { const v = $('#name').value.trim().slice(0, 16); S.name = v || 'Smolder'; const fresh = !S.habits.length; shut(); play('happy'); save(); refresh(); if (fresh) { choose(); } else view(); },
  pk(b) { const i = +b.dataset.i; draft.pick[i] = !draft.pick[i]; play('tap'); drawChoose(); }, begin() { S.habits = M.IDEAS.filter((_, i) => draft.pick[i]).map(h => M.makeHabit(h, time())); shut(); S.den = []; save(); refresh(); view(); say('Done one already today? Tick it and light my first candle.', 9000); trick('wave'); },
  add(b) { const h = M.IDEAS.find(x => x.name == b.dataset.k); S.habits.push(M.makeHabit(h, time())); play('tap'); listChanged(); vEdit(true); }, mv(b) { const i = +b.dataset.i, j = i + +b.dataset.k; [S.habits[i], S.habits[j]] = [S.habits[j], S.habits[i]]; listChanged(); vEdit(true); },
  open(b) { const h = S.habits.find(x => x.id == b.dataset.i); draft = h ? structuredClone(h) : { name: '', icon: 'star', size: 1, mins: 0, days: [0, 1, 2, 3, 4, 5, 6] }; vHabit(); },
  hs(b) { grab(); draft[b.dataset.k] = +b.dataset.i; vHabit(true); }, hi(b) { grab(); draft.icon = b.dataset.i; vHabit(true); }, hd(b) { grab(); const i = +b.dataset.i; draft.days = draft.days.includes(i) ? draft.days.filter(x => x != i) : [...draft.days, i].sort(); vHabit(true); },
  keep() { grab(); const n = draft.name.trim(); if (!n) { $('#hn').focus(); return; } if (!draft.days.length) draft.days = [0, 1, 2, 3, 4, 5, 6]; if (draft.id) Object.assign(S.habits.find(h => h.id == draft.id), { ...draft, name: n }); else S.habits.push(M.makeHabit({ ...draft, name: n }, time())); draft = null; play('chirp'); listChanged(); vEdit(); }, del() { S.habits = S.habits.filter(h => h.id != draft.id); draft = null; listChanged(); vEdit(); },
  rename() { draft = { name: S.name }; nameIt(); $('#over h2').textContent = 'A new name'; $('#over .note').textContent = 'It will still pretend not to hear you.'; }, wipe() { over(`<div class="pan"><h2>Start over?</h2><p class="note" style="margin:10px 0">${esc(S.name)}, your list, your embers and everything you bought will be gone for good. You will get a new egg.</p><div class="two"><button class="btn pale" data-a="shut">Keep ${esc(S.name)}</button><button class="btn red" data-a="wiped">Start over</button></div></div>`); }, wiped() { const f = M.fresh(time()); f.old = [...(S.old || []), S.egg]; f.rev = S.rev; S = f; shut(); trial = null; tab = 'today'; save(); start(); },
};
function feed(id) { const s = SNACKS.find(x => x.id == id), f = M.fire(S, time()); if (d.mood == 'sleep') d.mood = 'ok'; if (food) scene.remove(food.g); food = { g: makeSnack(id), t: 0, from: new T.Vector3(.9, .5, 2.2) }; scene.add(food.g); d.do('eat', () => { if (s.lv) breathe(Math.max(s.lv, f), s.hue); else d.do('pet'); say(s.say); }); play('munch'); idle = 12; }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); wake(); if (b) return ACT[b.dataset.a]?.(b); if (e.target.id == 'over' && S.habits.length) shut(); });
$('#over').addEventListener('keydown', e => { if (e.key == 'Enter' && e.target.id == 'name') ACT.named(); if (e.key == 'Enter' && e.target.id == 'hn') ACT.keep(); if (e.key == 'Escape' && S.habits.length) shut(); });
$('#breathe').addEventListener('click', () => { wake(); breathe(M.fire(S, time())); }); $('#emb').addEventListener('click', () => ACT.tab({ dataset: { k: 'shop' } })); $('#who').addEventListener('click', () => ACT.tab({ dataset: { k: 'log' } })); $('#snd').addEventListener('click', () => { S.sound = S.sound ? 0 : 1; setSound(S.sound); save(); refresh(); play('chirp'); });

// ---------- shop pictures, drawn from the real models ----------
let thumbing = false;
function makeThumbs() {
  if (thumbing) return; thumbing = true; const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputColorSpace = T.LinearSRGBColorSpace; r.setSize(168, 168); const s = new T.Scene(), c = new T.PerspectiveCamera(24, 1, .1, 60);
  const jobs = [...SNACKS.map(x => ['snack', x.id, () => makeSnack(x.id)]), ...WEAR.map(x => ['wear', x.id, () => { const g = makeWear(x.id); g.position.set(0, 0, 0); return g; }]), ...DECOR.map(x => ['den', x.id, () => { const g = den.items[x.id].clone(); g.visible = true; g.position.set(0, 0, 0); return g; }])];
  const next = () => { const j = jobs.shift(); if (!j) { r.dispose(); r.forceContextLoss(); return; } const g = j[2](); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), m = b.getCenter(new T.Vector3()), q = b.getSize(new T.Vector3()).length(); s.add(g); const back = j[1] == 'cape' ? -1 : 1, up = j[1] == 'rug' ? .9 : .32; c.position.set(m.x + q * .55 * back, m.y + q * up, m.z + q * 2.1 * back); c.lookAt(m); const gl = [L.uFireGlow.value]; L.uFireGlow.value = 0; r.render(s, c); L.uFireGlow.value = gl[0]; thumbs[j[0] + j[1]] = r.domElement.toDataURL('image/png'); s.remove(g); const im = document.querySelector(`.it[data-k="${j[0]}"][data-i="${j[1]}"] img`); if (im) im.src = thumbs[j[0] + j[1]]; window.__fast ? next() : setTimeout(next, 12); }; next();
}

// ---------- start ----------
function start() { $('#say').classList.remove('on'); egg.n = 0; egg.busy = 0; egg.g.visible = !S.hatched; d.root.visible = !!S.hatched; d.mats.egg.uniforms.uHeat.value = 0; refresh(); size(); if (!S.hatched) say('Tap the egg.', 1e6); else if (!S.name) nameIt(); else if (!S.habits.length && !Object.keys(S.log).length) choose(); view(false); }
async function grabJson(u, from, to) { const r = await fetch(u); if (!r.ok) throw Error(u); const n = +r.headers.get('content-length') || 2.6e6, rd = r.body.getReader(), parts = []; let got = 0; for (; ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; $('#bar').style.width = from + (to - from) * Math.min(1, got / n) + '%'; } return JSON.parse(await new Blob(parts).text()); }
async function boot() {
  try {
    const [a, b, art] = await Promise.all([grabJson('data/dragon.json?v=1', 4, 70), grabJson('data/den.json?v=1', 4, 90).catch(e => { throw e; }), new T.TextureLoader().loadAsync('data/grandma.webp').catch(() => null)]);
    d = new Dragon(a); den = new Den(b, art); scene.add(d.root, d.fire.mesh, den.g, egg.g); const e = new T.Mesh(d.g.egg, d.mats.egg); egg.g.add(e); const { ink } = await import('./toon.js'); egg.g.add(new T.Mesh(d.g.egg, ink('#3a0f22'))); egg.g.scale.setScalar(1.25);
    setSound(S.sound); second(); start(); step(.016); draw(); $('#load').classList.add('off'); requestAnimationFrame(loop);
    if (S.hatched && S.name) { const gap = coldNow() && !M.doneIds(S, today()).length, h = new Date(time()).getHours(); if (d.mood == 'sleep') say('sleep'); else setTimeout(() => { say(gap ? 'back' : h < 11 ? 'morning' : 'idle'); d.do('wave'); }, 700); }
    Store.connect(S, m => { S = m; if (S.hatched && !$('#over').hidden && !draft?.id) shut(); start(); });
  } catch (e) { console.error(e); $('#load p').textContent = 'The egg would not load. Check your connection and reload the page.'; }
}
R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); $('#load').classList.remove('off'); $('#load p').innerHTML = 'The picture stopped. Your progress is saved.<br><br><button class="btn" onclick="location.reload()">Reload</button>'; });
window.__s = { get S() { return S; }, set S(v) { S = v; start(); }, step, draw, get d() { return d; }, get den() { return den; }, M, ACT, refresh, view, second, thumbs };
window.claude?.hot?.snapshot?.(() => ({ tab, shop, typed: $('#hn')?.value ?? null, draft })); window.claude?.hot?.ready?.(h => { if (h?.tab) { tab = h.tab; shop = h.shop; if (h.draft?.days) { draft = { ...h.draft, name: h.typed ?? h.draft.name }; setTimeout(() => S.hatched && vHabit(), 300); } } });
boot();
