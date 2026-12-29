// Everything that moves: the hand fan, cards travelling between zones, hits, arrows, sounds and the painted ground.
// It only watches the game; the rules stay in engine.js.
(function () {
  const { CARDS, cardHTML } = BR, $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fx = document.createElement('div'); fx.id = 'fx'; document.body.append(fx);
  const board = document.createElement('div'); board.id = 'board'; board.hidden = true;
  board.innerHTML = Array.from({ length: 12 }, (_, i) => `<i style="left:${(i * 37 + 5) % 100}%;animation-delay:${-i * 1.7}s;animation-duration:${10 + i % 5 * 2}s"></i>`).join(''); document.body.prepend(board);

  // ---------- sound: short effects and one quiet tune ----------
  // Nothing plays until the first touch, because browsers do not allow it sooner.
  const snd = { music: true, effects: true }, SOUNDS = { bury: .5, rise: .5, cast: .35, card: .4, hit: .45, life: .35, no: .4, win: .5, lose: .5 }, clips = {};
  let ac = null, tune = null;
  function wake() {
    if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); for (const n in SOUNDS) fetch(`snd/${n}.mp3`).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).then(c => { clips[n] = c; }).catch(() => { }); } catch { }
    if (ac && ac.state === 'suspended') ac.resume(); music();
  }
  function music() {
    const want = snd.music && ac && !document.hidden; if (!tune) { if (!want) return; tune = new Audio('snd/music.mp3'); tune.loop = true; tune.volume = .3; }
    if (want && tune.paused) tune.play().catch(() => { }); else if (!want && !tune.paused) tune.pause();
  }
  addEventListener('pointerup', wake, true); addEventListener('keydown', wake, true); document.addEventListener('visibilitychange', music);
  const play = n => { if (!snd.effects || !ac || !clips[n] || document.hidden) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = clips[n]; s.playbackRate.value = .94 + Math.random() * .12; g.gain.value = SOUNDS[n]; s.connect(g).connect(ac.destination); s.start(); };

  // Every card object keeps one number for as long as the game lasts, whichever zone it is in.
  let ids = new WeakMap(), byId = new Map(), last = 0, game = null, zones = new Map(), fxAt = 0, turnSeen = 0, speed = 1, ended = false;
  const key = o => { if (!ids.has(o)) { ids.set(o, ++last); byId.set(String(last), o); } return ids.get(o); };
  const spot = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: el.offsetWidth, h: el.offsetHeight }; };
  const pile = n => $(`[data-pile="${n}"]`), turn = el => el.classList.contains('tap') ? 14 : parseFloat(el.style.getPropertyValue('--r')) || 0;
  function before() {
    drop(); const m = new Map();
    for (const el of $$('.table [data-k]')) { const o = byId.get(el.dataset.k); if (o) m.set(el.dataset.k, { ...spot(el), el, r: turn(el), oid: o.oid, sid: o.sid, target: o.target, name: o.name, bur: el.classList.contains('bur'), red: el.classList.contains('red'), mine: o.ctrl === 0 }); }
    for (const n of ['0', '1']) { const el = $(`[data-a="face:${n}"] .ava`); if (el) m.set('p' + n, spot(el)); }
    return m;
  }
  const anim = (el, frames, ms, o = {}) => el.animate(frames, { duration: ms * speed, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards', ...o, delay: (o.delay || 0) * speed });
  const later = (f, ms) => setTimeout(f, ms * speed);
  function ghost(el, p) { const g = el.cloneNode(true); for (const a of ['data-k', 'data-a']) g.removeAttribute(a); g.tabIndex = -1; g.classList.add('ghost'); g.classList.remove('can', 'tgt', 'new', 'up'); g.style.cssText = `left:${p.x - p.w / 2}px;top:${p.y - p.h / 2}px;width:${p.w}px;height:${p.h}px;--tw:${p.w}px;--th:${p.h}px`; fx.append(g); return g; }
  function float(p, text, cls, delay) { const e = document.createElement('b'); e.className = 'num ' + cls; e.textContent = text; e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; fx.append(e); anim(e, [{ opacity: 0, scale: .4 }, { opacity: 1, scale: 1.5, offset: .2 }, { opacity: 1, scale: 1, offset: .7 }, { opacity: 0, translate: '0 -34px' }], 1200, { delay }).onfinish = () => e.remove(); }
  function burst(p, cls, size = 1) { const s = document.createElement('i'); s.className = 'burst ' + cls; s.style.left = p.x + 'px'; s.style.top = p.y + 'px'; fx.append(s); anim(s, [{ scale: .2 * size, opacity: 1 }, { scale: 1.7 * size, opacity: 0 }], 480).onfinish = () => s.remove(); }
  function soil(p) { for (let i = 0; i < 9; i++) { const e = document.createElement('i'), a = Math.PI * (1.1 + .8 * i / 8), d = 34 + i * 7 % 26; e.className = 'clod'; e.style.left = p.x + 'px'; e.style.top = p.y + p.h * .3 + 'px'; fx.append(e); anim(e, [{ translate: '0 0', opacity: 1 }, { translate: `${Math.cos(a) * d}px ${Math.sin(a) * d}px`, opacity: 1, offset: .45 }, { translate: `${Math.cos(a) * d * 1.4}px ${14}px`, opacity: 0 }], 620, { easing: 'ease-out' }).onfinish = () => e.remove(); } }
  function beam(a, b, cls) { const e = document.createElement('i'), dx = b.x - a.x, dy = b.y - a.y; e.className = 'beam ' + cls; e.style.left = a.x + 'px'; e.style.top = a.y + 'px'; e.style.rotate = Math.atan2(dy, dx) + 'rad'; fx.append(e); anim(e, [{ translate: '0 0', opacity: 1 }, { translate: `${dx}px ${dy}px`, opacity: 1 }], 300, { easing: 'ease-in' }).onfinish = () => { e.remove(); burst(b, cls); }; }

  // Compare the table as it was with the table as it is, and show how it got there.
  function after(G, old, fast) {
    speed = fast ? .55 : 1; const same = game === G; game = G; const was = zones; zones = new Map();
    for (const P of G.p) for (const z of ['hand', 'lib', 'gy', 'exile']) for (const c of P[z]) zones.set(c, z); for (const c of G.bf) zones.set(c, 'bf');
    const news = same ? G.fx.slice(fxAt) : []; fxAt = G.fx.length; const newTurn = same && G.turn !== turnSeen && G.turn; turnSeen = G.turn;
    if (!same) { ended = G.over; return; } const kinds = new Set(news.map(f => f.t)), hits = news.filter(f => f.t === 'hit' || (f.t === 'life' && f.n < 0));
    if (kinds.has('bury')) play('bury'); if (kinds.has('rise')) play('rise'); if (kinds.has('counter')) play('no'); else if (kinds.has('cast')) play('cast'); if (hits.length) later(() => play('hit'), 160); else if (news.some(f => f.t === 'life' && f.n > 0)) play('life'); if (newTurn) play('card'); if (G.over && !ended) later(() => play(G.winner ? 'lose' : 'win'), 500); ended = G.over;
    if (calm) return; const now = new Map($$('.table [data-k]').map(el => [el.dataset.k, el])); let late = 0, n = 0;
    for (const [k, o] of old) if (o.sid && !now.has(k) && o.target) { // spells that did something to their target
      const to = old.get(o.target) || [...old.values()].find(x => x.oid === o.target); if (!to) continue;
      const hit = hits.some(f => f.t === 'hit' ? f.oid === o.target : 'p' + f.p === o.target); if (!hit && G.bf.some(c => c.oid === o.target)) continue;
      const c = CARDS[o.name], col = c ? c.colors[0] : ''; beam(o, to, hit && col !== 'B' ? 'fire' : { U: 'tide', B: 'gloom', G: 'moss' }[col] || 'light'); late = 260;
    }
    for (const [k, el] of now) {
      const o = byId.get(k), a = old.get(k), b = spot(el), r = turn(el); let from = a;
      if (a && a.bur !== undefined && a.bur !== el.classList.contains('bur')) { // turned over
        anim(el, [{ transform: 'rotateY(90deg) scale(1.25)' }, {}], 460, { delay: 60 }); soil(b); if (a.bur) burst(b, 'moss', 1.3); if (Math.abs(a.x - b.x) + Math.abs(a.y - b.y) > 3) anim(el, [{ translate: `${a.x - b.x}px ${a.y - b.y}px` }, { translate: '0 0' }], 420); continue; }
      if (!from) { const c = o.card || o, z = was.get(c), own = c.owner ?? o.ctrl; if (z === 'hand') from = own === 1 ? spot($('.backs') || pile('1:lib')) : old.get(String(ids.get(c))); else if (z && z !== 'bf') from = spot(pile(`${own}:${z}`)); else if (z === 'bf') from = old.get(String(ids.get(c))); if (el.classList.contains('bur') && from) later(() => soil(b), 400); if (!from) { anim(el, [{ opacity: 0, scale: .8 }, {}], 240); continue; } }
      const dx = from.x - b.x, dy = from.y - b.y, dr = (from.r || 0) - r; if (Math.abs(dx) + Math.abs(dy) < 3 && !dr) continue;
      anim(el, [{ translate: `${dx}px ${dy}px`, scale: a ? from.w / b.w : Math.min(1, from.w / b.w), rotate: dr + 'deg', zIndex: 5 }, { translate: '0 0', scale: 1, rotate: '0deg', zIndex: 5 }], a ? 320 : 460, { delay: a ? 0 : n++ * 70 });
    }
    for (const [k, o] of old) if (o.el && !now.has(k)) { // cards that left go to their pile
      const c = byId.get(k), to = !c || o.sid ? null : c.zone === 'hand' ? $(c.owner ? '.backs' : '.hand') : pile(`${c.owner}:${c.zone}`); if (!to || c.zone === 'stack') continue;
      const slow = news.some(f => f.t === 'gone' && f.oid === o.oid), g = ghost(o.el, o), b = spot(to); if (slow) g.classList.add('going'); anim(g, [{ rotate: o.r + 'deg' }, { rotate: o.r + 'deg', translate: '0 0', offset: slow ? .55 : .25 }, { translate: `${b.x - o.x}px ${b.y - o.y}px`, scale: .35, opacity: .2, rotate: '0deg' }], slow ? 1250 : 620, { delay: late, fill: 'both' }).onfinish = () => g.remove();
    }
    if (hits.length) for (const [k, o] of old) if (o.red && !(G.combat && G.step !== 'damage')) { const el = now.get(k); if (el) { anim(el, [{ translate: '0 0' }, { translate: `0 ${o.mine ? -52 : 52}px`, offset: .35 }, { translate: '0 0' }], 420, { composite: 'add' }); late = 160; } }
    const life = [0, 0]; for (const f of news) if (f.t === 'life') life[f.p] += f.n;
    life.forEach((v, p) => { const at = $(`[data-a="face:${p}"] .ava`); if (!v || !at) return; float(spot(at), v > 0 ? '+' + v : '−' + -v, v > 0 ? 'good' : 'bad', late); if (v < 0) { anim(at, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '-4px 0' }, { translate: '0 0' }], 360, { delay: late }); if (!p) { const h = document.createElement('i'); h.className = 'hurtme'; fx.append(h); anim(h, [{ opacity: Math.min(.6, .25 - v * .07) }, { opacity: 0 }], 650, { delay: late }).onfinish = () => h.remove(); } } });
    const sum = new Map(); for (const f of news) if (f.t === 'hit') sum.set(f.oid, (sum.get(f.oid) || 0) + f.n);
    for (const [oid, v] of sum) { const o = [...old.values()].find(x => x.oid === oid); if (o) float(o, '−' + v, 'bad', late); }
    const words = news.filter(f => f.t === 'gone' && f.how); for (const f of words) { const o = [...old.values()].find(x => x.oid === f.oid); if (o) float(o, f.how, (f.how === 'To hand' ? 'good' : 'bad') + ' tag', late + (sum.has(f.oid) ? 420 : 0)); }
    for (const f of news) if (f.t === 'pump') { const o = [...old.values()].find(x => x.oid === f.oid); if (o) float(o, f.text, (f.good ? 'good' : 'bad') + ' tag', 0); }
    if (kinds.has('counter')) { const m = $('.mid'); if (m) float(spot(m), 'Countered', 'good word', 0); }
    if (newTurn && !G.over) { const e = document.createElement('div'); e.className = 'banner ' + (G.active ? 'opp' : ''); e.textContent = G.active ? 'Their turn' : 'Your turn'; e.style.top = spot($('.mid')).y + 'px'; fx.append(e); anim(e, [{ opacity: 0, scale: .85 }, { opacity: 1, scale: 1, offset: .2 }, { opacity: 1, scale: 1, offset: .7 }, { opacity: 0, scale: 1.05 }], 1050).onfinish = () => e.remove(); }
  }

  // Arrows: what each spell is aimed at, and who blocks whom
  function arrows(list) {
    let s = ''; for (const [a, b, cls] of list) {
      const A = $(a), T = $(b); if (!A || !T) continue; const p = spot(A), q = spot(T.querySelector('.ava') || T), dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, cut = Math.min(26, L / 3), x = q.x - dx / L * cut, y = q.y - dy / L * cut, bend = Math.min(46, L * .2), cx = (p.x + x) / 2 - dy / L * bend, cy = (p.y + y) / 2 + dx / L * bend, an = Math.atan2(y - cy, x - cx), h = 15, w = i => `${x - h * Math.cos(an + i)},${y - h * Math.sin(an + i)}`;
      s += `<g class="${cls}"><path d="M${p.x},${p.y}Q${cx},${cy} ${x},${y}"/><polygon points="${x + 5 * Math.cos(an)},${y + 5 * Math.sin(an)} ${w(.55)} ${w(-.55)}"/></g>`;
    }
    const svg = $('#lines'); if (svg) svg.innerHTML = s;
  }

  // Lay the hand out as cards held in one fist.
  function fan() {
    const H = $('.hand'); if (!H) return; const cs = [...H.children], n = cs.length, W = H.clientWidth; if (!n) return;
    const cw = cs[0].offsetWidth, step = Math.min(cw * .72, (W - cw - 26) / Math.max(1, n - 1)), lean = Math.min(4.5, 24 / n), mid = (n - 1) / 2;
    cs.forEach((c, i) => { const d = i - mid; c.style.setProperty('--x', W / 2 + d * step - cw / 2 + 'px'); c.style.setProperty('--y', d * d * lean * step * .0095 + 'px'); c.style.setProperty('--r', d * lean + 'deg'); });
  }
  // Put the painted ground so that its seam runs between the two sides.
  function floor() {
    const m = $('.table .mid'); board.hidden = !m; if (!m) return; const W = innerWidth, H = innerHeight, wide = W > H, f = $('.field').getBoundingClientRect(), y = f.top + f.height / 2, seam = wide ? .478 : .487, ar = wide ? 16 / 9 : 9 / 16, h = Math.max(W / ar, y / seam, (H - y) / (1 - seam));
    board.style.backgroundImage = `url(art/table-${wide ? 'wide' : 'tall'}.webp)`; board.style.backgroundSize = `${h * ar}px ${h}px`; board.style.backgroundPosition = `50% ${y - h * seam}px`;
  }
  // Make the cards as large as the table allows.
  function fit() { const f = $('.field'); if (!f) return; const top = innerWidth > innerHeight ? innerHeight / 480 : 1.3; for (const z of [1.9, 1.65, 1.45, 1.3, 1.15, 1.07, 1, .95, .9, .85, .8, .75, .7, .65, .6]) { if (z > Math.max(1.3, top)) continue; f.style.setProperty('--z', z); if (f.scrollHeight <= f.clientHeight + 1) break; } }

  // Hold a card to read it, slide along the fan, drag it up onto a drop spot, or tap to open it.
  let hold = null, muted = null; const on = { tap() { }, play() { }, spots() { return []; } };
  const cardAt = x => { const cs = $$('.hand>*'); let best = cs[0]; for (const c of cs) if ($('.hand').getBoundingClientRect().left + parseFloat(c.style.getPropertyValue('--x')) <= x) best = c; return best; };
  function lift(el) { if (hold.el === el) return; if (hold.el) hold.el.classList.remove('up'); hold.el = el; el.classList.add('up'); if (hold.peek) peek(); }
  function peek() { hold.peek = true; const n = byId.get(hold.el.dataset.k).name; let p = $('#peek'); if (!p) { p = document.createElement('div'); p.id = 'peek'; fx.append(p); } p.innerHTML = cardHTML(n); const r = spot(hold.el), w = p.offsetWidth; p.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.x - w / 2)) + 'px'; p.style.bottom = Math.min(innerHeight - p.offsetHeight - 6, innerHeight - $('.hand').getBoundingClientRect().top + 26) + 'px'; }
  function drop() { if (!hold) return; clearTimeout(hold.t); if (hold.el) { hold.el.classList.remove('up', 'drag'); hold.el.style.translate = ''; } for (const q of ['#peek', '#drops']) { const p = $(q); if (p) p.remove(); } hold = null; }
  function spots() { const l = on.spots(hold.el.dataset.a), f = $('.field').getBoundingClientRect(); if (!l.length) return; const e = document.createElement('div'); e.id = 'drops'; const y = f.top + f.height * .5; e.style.cssText = `left:${f.left + 6}px;width:${f.width - 12}px;top:${y}px;height:${f.bottom - y - 4}px`; e.innerHTML = l.map(s => `<div data-i="${s.i}"><span>${s.html}</span></div>`).join(''); $('.table').append(e); }
  document.addEventListener('pointerdown', e => { const h = e.target.closest('.hand'); if (!h || !h.children.length || e.button) return; drop(); hold = { id: e.pointerId, x: e.clientX, y: e.clientY }; lift(e.target.closest('.hc') || cardAt(e.clientX)); hold.t = setTimeout(() => hold && !hold.drag && peek(), 170); });
  document.addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
    if (!hold.drag && dy < -34 && -dy > Math.abs(dx) * .8) { hold.drag = true; clearTimeout(hold.t); const p = $('#peek'); if (p) p.remove(); hold.el.classList.add('drag'); spots(); }
    if (hold.drag) { hold.el.style.translate = `${dx}px ${dy}px`; hold.over = null; for (const s of $$('#drops>div')) { const r = s.getBoundingClientRect(), at = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 40 && e.clientY <= r.bottom; s.classList.toggle('on', at); if (at) hold.over = s.dataset.i; } return; }
    if (Math.abs(dx) > 8) { lift(cardAt(e.clientX)); if (!hold.peek) { clearTimeout(hold.t); peek(); } }
  });
  document.addEventListener('pointerup', e => { if (!hold || e.pointerId !== hold.id) return; const { el, drag, over, peek: read } = hold; muted = { t: performance.now(), x: e.clientX, y: e.clientY }; drop(); if (drag && over != null) return on.play(+over); if (!drag && !read) on.tap(el.dataset.a); });
  document.addEventListener('pointercancel', drop);
  addEventListener('contextmenu', e => { if (e.target.closest('.hand')) e.preventDefault(); });

  BR.stage = { cue: () => play('card'), key, before, after, arrows, fan, floor, fit, on, snd, music, clean: () => { fx.textContent = ''; }, justHeld: e => muted && performance.now() - muted.t < 400 && Math.hypot(e.clientX - muted.x, e.clientY - muted.y) < 4 };
})();
