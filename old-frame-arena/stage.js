// The stage around the cards: the hand fan, cards that travel between zones, hits, arrows and the painted floor.
(function () {
  const { CARDS, esc, cardHTML } = PM, $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const fx = document.createElement('div'); fx.id = 'fx'; document.body.append(fx);
  const board = document.createElement('div'); board.id = 'board'; board.hidden = true;
  board.innerHTML = Array.from({ length: 16 }, (_, i) => `<i class="${i % 2 ? 'mote' : 'ember'}" style="left:${(i * 37 + 5) % 100}%;animation-delay:${-i * 1.7}s;animation-duration:${9 + i % 5 * 2}s"></i>`).join(''); document.body.prepend(board);

  // Every card object keeps one number for as long as the game lasts, whichever zone it is in.
  // Which player this page belongs to: 0, or 1 for the friend who joined.
  let me = 0;
  let ids = new WeakMap(), byId = new Map(), last = 0, game = null, zones = new Map(), fxAt = 0, turnSeen = '', speed = 1;
  const key = o => { if (!ids.has(o)) { ids.set(o, ++last); byId.set(String(last), o); } return ids.get(o); };
  const spot = el => { const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: el.offsetWidth, h: el.offsetHeight }; };
  const pile = n => $(`[data-pile="${n}"]`);
  const turn = el => el.classList.contains('tap') ? 14 : parseFloat(el.style.getPropertyValue('--r')) || 0;

  function before() {
    drop(); const m = new Map();
    for (const el of $$('.table [data-k]')) { const o = byId.get(el.dataset.k); if (o) m.set(el.dataset.k, { ...spot(el), el, r: turn(el), oid: o.oid, sid: o.sid, target: o.target, name: o.name, red: el.classList.contains('red'), mine: o.ctrl === me }); }
    for (const n of ['0', '1']) { const el = $(`[data-a="face:${n}"] .ava`); if (el) m.set('p' + n, spot(el)); }
    return m;
  }
  const anim = (el, frames, ms, o = {}) => el.animate(frames, { duration: ms * speed, easing: 'cubic-bezier(.2,.75,.25,1)', fill: 'backwards', ...o, delay: (o.delay || 0) * speed });
  function flying(el, p) { const g = el.cloneNode(true); g.removeAttribute('data-k'); g.removeAttribute('data-a'); g.tabIndex = -1; g.classList.add('ghost'); g.classList.remove('can', 'tgt', 'new', 'up'); g.style.cssText = `left:${p.x - p.w / 2}px;top:${p.y - p.h / 2}px;width:${p.w}px;height:${p.h}px;--tw:${p.w}px;--th:${p.h}px`; fx.append(g); return g; }
  function float(p, text, cls, delay) { const e = document.createElement('b'); e.className = 'num ' + cls; e.textContent = text; e.style.left = p.x + 'px'; e.style.top = p.y + 'px'; fx.append(e); anim(e, [{ opacity: 0, scale: .4 }, { opacity: 1, scale: 1.5, offset: .2 }, { opacity: 1, scale: 1, offset: .7 }, { opacity: 0, translate: '0 -34px' }], 1200, { delay }).onfinish = () => e.remove(); }
  function beam(a, b, cls) {
    const e = document.createElement('i'), dx = b.x - a.x, dy = b.y - a.y; e.className = 'beam ' + cls; e.style.left = a.x + 'px'; e.style.top = a.y + 'px'; e.style.rotate = Math.atan2(dy, dx) + 'rad'; fx.append(e);
    anim(e, [{ translate: '0 0', opacity: 1 }, { translate: `${dx}px ${dy}px`, opacity: 1 }], 300, { easing: 'ease-in' }).onfinish = () => { e.remove(); const s = document.createElement('i'); s.className = 'burst ' + cls; s.style.left = b.x + 'px'; s.style.top = b.y + 'px'; fx.append(s); anim(s, [{ scale: .2, opacity: 1 }, { scale: 1.7, opacity: 0 }], 420).onfinish = () => s.remove(); };
  }

  // What the change on the table sounds like. Kept to a few soft sounds, never one per card.
  function noises(G, old, was, news, newTurn) {
    const { play } = PM.sound, now = new Set($$('.table [data-k]').map(el => el.dataset.k)), late = news.length ? .22 : 0;
    if (newTurn && G.active === me) play('turn', 0, .8); if (G.p[me].hand.some(c => was.get(c) === 'lib')) play('draw', newTurn ? .35 : 0);
    if ([...G.bf, ...G.stack.map(s => s.card)].some(c => c && was.has(c) && !['bf', undefined].includes(was.get(c)))) play('play', .1);
    if ($$('.half .tap').some(el => { const o = old.get(el.dataset.k); return o && !o.r; })) play('tap');
    if (news.some(f => f.t === 'counter')) play('water');
    for (const [k, o] of old) if (o.sid && !now.has(k) && o.target) { const hit = news.some(f => f.t === 'hit' ? f.oid === o.target : f.t === 'life' && 'p' + f.p === o.target), to = [...old.values()].find(x => x.oid === o.target); if (hit) play('fire'); else if (to && !G.bf.some(c => c.oid === o.target)) play(CARDS[o.name] && CARDS[o.name].colors === 'U' ? 'water' : 'light'); }
    if (!G.combat && news.some(f => f.t === 'hit' || f.n < 0) && [...old.values()].some(o => o.red)) play('hit', .1);
    if (news.some(f => f.t === 'life' && f.n < -1)) play('hurt', late); if (news.some(f => f.t === 'life' && f.n > 0)) play('light', late);
  }

  // A drawn card slides off the library face down, comes up large, turns over if it is ours, and drops into the hand.
  function drawn(el, from, i, wait) {
    const own = !!el, h = own ? el.offsetHeight : 104, w = own ? el.offsetWidth : 74, g = document.createElement('div'), end = own ? spot(el) : spot($('.backs') || $('.opp .ava')), r = own ? turn(el) : 0, ms = own ? 950 : 800, late = wait + i * 170;
    g.className = 'drawn'; g.innerHTML = '<div class="turn"><i></i></div>'; g.style.cssText = `left:${from.x - w / 2}px;top:${from.y - h / 2}px;width:${w}px;height:${h}px`;
    if (own) { const f = el.cloneNode(true); f.removeAttribute('data-k'); f.removeAttribute('data-a'); f.tabIndex = -1; f.classList.remove('can', 'up', 'new'); f.style.setProperty('--x', '0px'); f.style.setProperty('--y', '0px'); f.style.setProperty('--r', '0deg'); g.firstChild.append(f); }
    fx.append(g); const dx = end.x - from.x, dy = end.y - from.y, small = Math.min(1, from.h / h), out = Math.sign(innerWidth / 2 - from.x) * Math.max(w * .8, Math.abs(dx) * .3);
    anim(g, [{ translate: '0 0', scale: small, opacity: 0 }, { translate: '0 0', scale: small, opacity: 1, offset: .06 }, { translate: `${out}px ${dy * .3}px`, scale: own ? 1.05 : .95, opacity: 1, offset: .42 }, { translate: `${out + (dx - out) * .25}px ${dy * .42}px`, scale: own ? 1.05 : .95, opacity: 1, offset: .62 }, { translate: `${dx}px ${dy}px`, scale: own ? 1 : .3, rotate: r + 'deg', opacity: 1 }], ms, { delay: late, fill: 'both', easing: 'ease-in-out' }).onfinish = () => g.remove();
    if (own) { anim(g.firstChild, [{ transform: 'rotateY(180deg)' }, { transform: 'rotateY(180deg)', offset: .34 }, { transform: 'rotateY(0deg)', offset: .6 }, { transform: 'rotateY(0deg)' }], ms, { delay: late, fill: 'both', easing: 'linear' }); anim(el, [{ opacity: 0 }, { opacity: 0 }], ms + late, { easing: 'linear' }); }
  }

  // Compare the table as it was with the table as it is, and show how it got there.
  function after(G, old, fast) {
    speed = fast ? .55 : 1; const same = game === G; game = G; const was = zones; zones = new Map();
    for (const P of G.p) for (const z of ['hand', 'lib', 'gy', 'exile']) for (const c of P[z]) zones.set(c, z); for (const c of G.bf) zones.set(c, 'bf');
    const news = same ? G.fx.slice(fxAt) : []; fxAt = G.fx.length; const t = `${G.turn}`, newTurn = same && t !== turnSeen && G.turn; turnSeen = t;
    if (!same) return; noises(G, old, was, news, newTurn); if (calm) return; const now = new Map($$('.table [data-k]').map(el => [el.dataset.k, el])), hits = news.filter(f => f.t === 'hit' || f.t === 'life');
    let late = 0, n = 0, fresh = 0;
    // Spells and abilities that did something to their target
    for (const [k, o] of old) if (o.sid && !now.has(k) && o.target) {
      const to = old.get(o.target) || [...old.values()].find(x => x.oid === o.target); if (!to) continue;
      const hit = hits.some(f => f.t === 'hit' ? f.oid === o.target : 'p' + f.p === o.target); if (!hit && G.bf.some(c => c.oid === o.target)) continue;
      const c = CARDS[o.name]; beam(o, to, hit ? 'fire' : c && c.colors === 'U' ? 'tide' : 'light'); late = 260;
    }
    for (const [k, el] of now) {
      const o = byId.get(k), a = old.get(k), b = spot(el), r = turn(el); let from = a;
      if (o.zone === 'hand' && was.get(o) === 'lib' && pile(me + ':lib')) { drawn(el, spot(pile(me + ':lib')), fresh++, newTurn ? 350 : 0); continue; }
      if (!from) { const z = was.get(o.card || o), own = (o.card || o).owner ?? o.ctrl; if (z === 'hand') from = own !== me ? spot($('.backs') || $('.opp .ava')) : old.get(String(ids.get(o.card))); else if (z && z !== 'bf' && pile(`${own}:${z}`)) from = spot(pile(`${own}:${z}`)); else if (z === 'bf') from = old.get(String(ids.get(o.card || o))); if (!from) { anim(el, [{ opacity: 0, scale: .8 }, {}], 240); continue; } }
      const dx = from.x - b.x, dy = from.y - b.y, dr = (from.r || 0) - r; if (Math.abs(dx) + Math.abs(dy) < 3 && !dr) continue;
      anim(el, [{ translate: `${dx}px ${dy}px`, scale: a ? from.w / b.w : Math.min(1, from.w / b.w), rotate: dr + 'deg', zIndex: 5 }, { translate: '0 0', scale: 1, rotate: '0deg', zIndex: 5 }], a ? 320 : 460, { delay: a ? 0 : n++ * 70 });
    }
    if (pile(1 - me + ':lib')) G.p[1 - me].hand.filter(c => was.get(c) === 'lib').forEach((c, i) => drawn(null, spot(pile(1 - me + ':lib')), i, newTurn ? 350 : 0));
    // Cards that left the table go to their pile
    for (const [k, o] of old) if (o.el && !now.has(k)) {
      const c = byId.get(k), to = !c || o.sid ? null : c.zone === 'hand' ? $(c.owner !== me ? '.backs' : '.hand') : pile(`${c.owner}:${c.zone}`); if (!to || (c.zone === 'stack')) continue;
      const g = flying(o.el, o), b = spot(to); anim(g, [{ rotate: o.r + 'deg' }, { rotate: o.r + 'deg', translate: '0 0', offset: .25 }, { translate: `${b.x - o.x}px ${b.y - o.y}px`, scale: .35, opacity: .2, rotate: '0deg' }], 620, { delay: late, fill: 'both' }).onfinish = () => g.remove();
    }
    // Attackers lunge when combat damage is dealt
    if (!G.combat && hits.length) for (const [k, o] of old) if (o.red) { const el = now.get(k); if (el) { anim(el, [{ translate: '0 0' }, { translate: `0 ${o.mine ? -52 : 52}px`, offset: .35 }, { translate: '0 0' }], 420, { composite: 'add' }); late = 160; } }
    const life = [0, 0]; for (const f of news) if (f.t === 'life') life[f.p] += f.n;
    life.forEach((v, p) => { const at = $(`.badge[data-a="face:${p}"]`) || $(`[data-a="face:${p}"] .ava`); if (!v || !at) return; float(spot(at), v > 0 ? '+' + v : '−' + -v, v > 0 ? 'good' : 'bad', late); if (v < 0) { anim(at, [{ translate: '0 0' }, { translate: '-7px 0' }, { translate: '7px 0' }, { translate: '-4px 0' }, { translate: '0 0' }], 360, { delay: late }); if (p === me) { const h = document.createElement('i'); h.className = 'hurtme'; fx.append(h); anim(h, [{ opacity: Math.min(.6, .25 - v * .07) }, { opacity: 0 }], 650, { delay: late }).onfinish = () => h.remove(); } } });
    const sum = new Map(); for (const f of news) if (f.t === 'hit') sum.set(f.oid, (sum.get(f.oid) || 0) + f.n);
    for (const [oid, v] of sum) { const o = [...old.values()].find(x => x.oid === oid); if (o) float(o, '−' + v, 'bad', late); }
    if (news.some(f => f.t === 'counter')) { const m = $('.mid'); if (m) float(spot(m), 'Countered', 'good word', 0); }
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
    const H = $('.hand'); if (!H) return; const cs = [...H.children], n = cs.length, W = H.clientWidth; if (!n) return; H.style.removeProperty('--cw');
    // A full hand on a narrow screen gets smaller cards, so that about a third of each stays in sight.
    const full = cs[0].offsetWidth, cw = Math.min(full, Math.max(Math.min(W < 330 ? 76 : 88, full), (W - 26) / (1 + .33 * (n - 1)))); if (cw < full) H.style.setProperty('--cw', cw + 'px');
    const step = Math.min(cw * .72, (W - cw - 20) / Math.max(1, n - 1)), lean = Math.min(4.5, 24 / n), mid = (n - 1) / 2;
    // New card elements would otherwise glide in from the left edge on every redraw.
    cs.forEach(c => { c.style.transition = 'none'; });
    cs.forEach((c, i) => { const d = i - mid; c.style.setProperty('--x', W / 2 + d * step - cw / 2 + 'px'); c.style.setProperty('--y', d * d * lean * step * .0095 + 'px'); c.style.setProperty('--r', d * lean + 'deg'); }); H.offsetWidth; cs.forEach(c => { getComputedStyle(c).transform; c.style.transition = ''; });
  }
  // Put the painted floor so that its gold seam runs between the two sides.
  function floor() {
    const m = $('.table .mid'); board.hidden = !m; if (!m) return; const W = innerWidth, H = innerHeight, wide = W >= H * 1.25, f = $('.field').getBoundingClientRect(), y = f.top + f.height / 2, seam = wide ? .47 : .483, ar = wide ? 16 / 9 : 9 / 16, h = Math.max(W / ar, y / seam, (H - y) / (1 - seam));
    board.style.backgroundImage = `url(${PM.src(`art/table-${wide ? 'wide' : 'tall'}.webp`)})`; board.style.backgroundSize = `${h * ar}px ${h}px`; board.style.backgroundPosition = `50% ${y - h * seam}px`;
  }
  // Make the cards as large as the table allows.
  // Their hand along the top. When it is crowded the backs overlap first, and the cards we know keep their names in sight as long as they can.
  function backs() {
    const B = $('.foe-hand .backs'); if (!B) return; const cs = [...B.children], css = getComputedStyle(B), rows = Math.min(+css.getPropertyValue('--rows') || 1, Math.ceil(cs.length / 3)) || 1, per = Math.ceil(cs.length / rows), W = B.clientWidth; let end = 0;
    for (let r = 0; r < rows; r++) {
      const l = cs.slice(r * per, r * per + per); if (!l.length) continue; const w = l[0].offsetWidth, h = l[0].offsetHeight, room = W - w, steps = l.slice(0, -1).map(c => c.classList.contains('up')), k = steps.filter(Boolean).length, b = steps.length - k;
      let up = w + 3, down = w * .42; if (k * up + b * down > room) down = Math.max(w * .16, Math.min(down, (room - k * up) / (b || 1))); if (k * up + b * down > room && k) up = Math.max(w * .16, (room - b * down) / k); if (k * up + b * down > room) up = down = room / steps.length;
      let x = 0; l.forEach((c, i) => { c.style.left = x + 'px'; c.style.top = r * (h + 4) + 'px'; end = Math.max(end, x + w); x += steps[i] ? up : down; });
    }
    B.parentNode.style.setProperty('--end', end + 'px');
  }
  function fit() { size(); lands(); }
  // Lands stay in one row at the back: many different ones shrink a little first, then overlap, and never move forward.
  function lands() {
    // The small sideways table: lands and other permanents share the back row.
    for (const l of document.querySelectorAll('.back')) {
      l.style.removeProperty('--lz'); l.style.setProperty('--ov', '0px'); const c = [...l.querySelectorAll('.lane>*')], need = () => c.reduce((w, x) => w + x.offsetWidth + 6, 24), w = need(), room = l.clientWidth; if (w <= room) continue;
      l.style.setProperty('--lz', Math.max(.74, room / w).toFixed(3)); const left = need() - room; if (left > 0) l.style.setProperty('--ov', `${-left / (c.length - 1) - .5}px`);
    }
    if ($('.back')) return;
    for (const l of document.querySelectorAll('.lds')) {
      l.style.removeProperty('--lz'); l.style.marginLeft = ''; l.style.setProperty('--ov', '0px'); const c = [...l.children]; if (c.length < 2) continue;
      const gap = parseFloat(getComputedStyle(l).columnGap) || 0, need = () => c.reduce((w, x) => w + x.offsetWidth, gap * (c.length - 1)), w = need(); let room = l.clientWidth; if (w <= room) continue;
      // Where the artifacts beside them don't reach the back row, the lands may use that space too.
      const side = l.closest('.half').querySelector('.arts'), a = [...side.children].map(x => x.getBoundingClientRect()), b = l.getBoundingClientRect();
      if (a.length && a.every(x => x.bottom < b.top || x.top > b.bottom)) { l.style.marginLeft = `${-side.offsetWidth - 8}px`; room = l.clientWidth; if (w <= room) continue; }
      l.style.setProperty('--lz', Math.max(.64, room / w).toFixed(3)); const left = need() - room; if (left > 0) l.style.setProperty('--ov', `${-left / (c.length - 1) - .5}px`);
    }
  }
  function size() { const f = $('.field'); if (!f) return; const top = innerWidth >= innerHeight * 1.25 ? innerHeight / 480 : innerWidth / 500, ok = z => { f.style.setProperty('--z', z); return f.scrollHeight <= f.clientHeight + 1; };
    // The largest size that still fits, to within a hundredth or two.
    const most = (lo, hi) => { if (ok(hi)) return true; if (!ok(lo)) return false; for (let i = 0; i < 6; i++) { const z = Math.round((lo + hi) * 50) / 100; ok(z) ? lo = z : hi = z; } return ok(lo); };
    f.classList.remove('tight', 'full'); if (most(.65, Math.min(1.9, Math.max(1.3, top)))) return;
    if ($('.flat')) { f.classList.add('full'); if (most(.65, 1.3)) return; }
    // A crowded table: let the cards overlap a little.
    f.classList.add('tight'); most(.45, .8); }

  // The reader: any card, full size, on top of everything. A hold or a double-click opens it and the next tap closes it.
  const cardOf = e => { const c = e.target.closest && e.target.closest('[data-card]'); return c && !c.closest('#read') ? c.dataset.card : ''; };
  function read(n) {
    if (!PM.CARDS[n]) return; unread(); drop(); press = null; clearTimeout(wait); late = null; const d = document.createElement('div'); d.id = 'read'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', n); d.innerHTML = `<div class="full">${cardHTML(n)}</div><button class="shut" aria-label="Close"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>`; document.body.append(d);
    // Where the print still comes out small, the words are repeated beside the card.
    const r = d.querySelector('.rules'), px = parseFloat(getComputedStyle(r).fontSize) * r.getBoundingClientRect().width / (r.offsetWidth || 1); if (px < 12.5 && PM.CARDS[n].text) d.insertAdjacentHTML('beforeend', `<div class="say">${PM.CARDS[n].text.split('\n').map(l => `<p>${PM.syms(PM.esc(l))}</p>`).join('')}</div>`);
    opened = performance.now(); muted = opened;
  }
  function unread() { const d = $('#read'); if (d) d.remove(); return !!d; }
  let press = null, opened = 0, type = '', wait = 0, late = null;
  document.addEventListener('pointerdown', e => { type = e.pointerType; if (press) { clearTimeout(press.t); press = null; } const n = cardOf(e); if (!n || e.button || !e.isPrimary || $('#read')) return; press = { id: e.pointerId, x: e.clientX, y: e.clientY, t: setTimeout(() => { if (hold && (hold.drag || hold.peek)) return; const id = press.id; read(n); held = id; }, 380) }; }, true);
  document.addEventListener('pointermove', e => { if (press && e.pointerId === press.id && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 9) { clearTimeout(press.t); press = null; } }, true);
  let held = null; for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => { if (press && e.pointerId === press.id) { clearTimeout(press.t); press = null; } if (e.pointerId === held) { held = null; muted = performance.now(); } }, true);
  // Some gestures (a screenshot, an app switch) swallow the moment the finger lifts, and then the reader would wait for it forever. A new touch, no touches left, or leaving the page all mean that finger is gone.
  const freed = () => { held = null; }; document.addEventListener('pointerdown', e => { if (e.isPrimary && held !== null) { held = null; muted = -1e4; } }, true);
  for (const k of ['touchend', 'touchcancel']) document.addEventListener(k, e => { if (held !== null && !e.touches.length) { held = null; muted = performance.now(); } }, true);
  addEventListener('blur', freed); document.addEventListener('visibilitychange', freed); addEventListener('pagehide', freed);
  addEventListener('keydown', e => { if (e.key === 'Escape' && $('#read')) { e.stopPropagation(); held = null; unread(); } }, true);
  // The finger that opened the reader neither scrolls the page nor counts as the tap that closes it.
  document.addEventListener('touchmove', e => { if (held !== null) e.preventDefault(); }, { passive: false });
  document.addEventListener('click', e => { if (!$('#read')) return; e.stopPropagation(); e.preventDefault(); if (held !== null || performance.now() - muted < 350 || !e.target.closest('.shut') && e.target.closest('.say') && e.target.closest('.say').scrollHeight > e.target.closest('.say').clientHeight) return; unread(); }, true);
  document.addEventListener('dblclick', e => { const n = cardOf(e), b = n && e.target.closest('[data-a]'); if (b && !b.dataset.card && b.closest('[data-card]')) return; if (n && type === 'mouse' && !$('#read')) { getSelection().removeAllRanges(); read(n); } });
  // One click acts after a moment; a second one in that time opens the reader instead. Another click elsewhere lets the first act at once.
  function click(act, count, run) {
    const l = late; if (l && l.act === act) count = 2; if (count > 1) { clearTimeout(wait); late = null; if (!l && did.act === act && act.startsWith('pick:') && performance.now() - did.at < 500) run(act); return; }
    clearTimeout(wait); late = null; if (l) l.run(l.act); if (!act) return;
    late = { act, run }; wait = setTimeout(() => { late = null; did = { act, at: performance.now() }; run(act); }, 260);
  }
  let did = {};
  // Slide along the fan to look through it, drag a card up to play it, or tap to open it.
  let hold = null, muted = -1e4; const on = { tap() { }, play() { }, can() { return false; } };
  const cardAt = x => { const cs = $$('.hand>*'); let best = cs[0]; for (const c of cs) if ($('.hand').getBoundingClientRect().left + parseFloat(c.style.getPropertyValue('--x')) <= x) best = c; return best; };
  function lift(el) { if (hold.el === el) return; if (hold.el) hold.el.classList.remove('up'); hold.el = el; el.classList.add('up'); if (hold.peek) peek(); }
  function peek() { hold.peek = true; const n = byId.get(hold.el.dataset.k).name; let p = $('#peek'); if (!p) { p = document.createElement('div'); p.id = 'peek'; fx.append(p); } p.innerHTML = cardHTML(n); const r = spot(hold.el), w = p.offsetWidth; p.style.left = Math.max(6, Math.min(innerWidth - w - 6, r.x - w / 2)) + 'px'; p.style.bottom = Math.min(innerHeight - p.offsetHeight - 6, innerHeight - $('.hand').getBoundingClientRect().top + 26) + 'px'; }
  function drop() { if (!hold) return; clearTimeout(hold.t); if (hold.el) { hold.el.classList.remove('up', 'drag'); hold.el.style.translate = ''; } const p = $('#peek'); if (p) p.remove(); const t = $('.table'); if (t) t.classList.remove('dropping'); hold = null; }
  document.addEventListener('pointerdown', e => { const h = e.target.closest('.hand'); if (!h || !h.children.length || e.button) return; drop(); hold = { id: e.pointerId, x: e.clientX, y: e.clientY }; const c = e.target.closest('.hc'); lift(c || cardAt(e.clientX)); });
  document.addEventListener('pointermove', e => {
    if (!hold || e.pointerId !== hold.id) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y;
    if (!hold.drag && dy < -34 && -dy > Math.abs(dx) * .8) { hold.drag = true; clearTimeout(hold.t); const p = $('#peek'); if (p) p.remove(); hold.el.classList.add('drag'); }
    if (hold.drag) { hold.el.style.translate = `${dx}px ${dy}px`; hold.over = e.clientY < $('.hand').getBoundingClientRect().top - 12; $('.table').classList.toggle('dropping', hold.over && on.can(hold.el.dataset.a)); return; }
    if (Math.abs(dx) > 8) { lift(cardAt(e.clientX)); if (!hold.peek) { clearTimeout(hold.t); peek(); } }
  });
  document.addEventListener('pointerup', e => { if (!hold || e.pointerId !== hold.id) return; const { el, drag, over, peek: read } = hold; muted = performance.now(); if (drag && over && on.can(el.dataset.a)) { drop(); return on.play(el.dataset.a); } drop(); if (drag) muted = 0; if (drag || read) return; muted = 0; if (e.pointerType === 'mouse') click(el.dataset.a, 1, v => on.tap(v)); else on.tap(el.dataset.a); });
  document.addEventListener('pointercancel', drop);
  // Hold a player's picture to read the name of their deck.
  let face = null;
  function unface() { if (!face) return; clearTimeout(face.t); const n = $('#deckname'); if (n) { n.remove(); muted = performance.now(); } face = null; }
  document.addEventListener('pointerdown', e => {
    const a = e.target.closest('.ava'); if (!a || e.button) return; unface(); const who = a.closest('.who').dataset.a;
    face = { id: e.pointerId, t: setTimeout(() => { const now = $(`[data-a="${who}"] .ava`); if (!now) return; const r = now.getBoundingClientRect(), n = document.createElement('div'); n.id = 'deckname'; n.textContent = a.dataset.deck; fx.append(n); n.style.left = r.right + 10 + 'px'; n.style.top = r.top + r.height / 2 + 'px'; }, 220) };
  });
  for (const k of ['pointerup', 'pointercancel']) document.addEventListener(k, e => { if (face && e.pointerId === face.id) unface(); });
  addEventListener('blur', unface);
  addEventListener('contextmenu', e => { if (e.target.closest('.hand,.who,#read') || type !== 'mouse' && cardOf(e)) e.preventDefault(); });

  // Whose turn it is and which step just began, across the middle of the table.
  let sign = null;
  function phase(who, step, opp, ms) {
    requestAnimationFrame(() => { const m = $('.mid'); if (!m) return; if (sign) sign.remove(); const e = sign = document.createElement('div'); e.className = 'banner' + (opp ? ' opp' : ''); e.innerHTML = `<small>${who}</small>${step}`; e.style.top = spot(m).y + 'px'; fx.append(e);
      anim(e, [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none', offset: .16 }, { opacity: 1, transform: 'none', offset: .74 }, { opacity: 0, transform: 'none' }], ms).onfinish = () => { e.remove(); if (sign === e) sign = null; }; });
  }
  PM.stage = { seat: p => { me = p; }, phase, key, before, after, arrows, fan, floor, fit, backs, on, clean: () => { fx.textContent = ''; }, justHeld: () => performance.now() - muted < 350, click, unread, mouse: () => type === 'mouse' };
})();
