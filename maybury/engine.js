// Rules engine. A game is one generator that yields a question ({kind, p, ...}) whenever a player must decide
// and is resumed with the answer. Same seed + same answers = same game: undo, saving and the tests rely on that.
(function (root) {
  const E = root.BR, { CARDS, parseCost } = E;
  const COLORS = 'WUBRGC', other = p => 1 - p;
  const LAND = { W: 'Field', U: 'Shore', B: 'Mire', R: 'Mountain', G: 'Grove', C: 'Waste' };

  // ---------- characteristics ----------
  const def = c => CARDS[c.name];
  const landColors = c => def(c).colors || 'C';
  const landName = c => landColors(c).split('').map(k => LAND[k]).join(' and ');
  const isLand = c => c.zone === 'bf' && c.buried;
  const isCreature = c => c.zone === 'bf' && !c.buried && !!def(c).pt;
  const find = (G, oid) => G.bf.find(c => c.oid === oid);
  const card = (G, oid) => { for (const l of [G.bf, ...G.p.flatMap(P => [P.hand, P.gy, P.exile, P.lib])]) { const c = l.find(x => x.oid === oid); if (c) return c; } const s = G.stack.find(x => x.card && x.card.oid === oid); return s && s.card; };
  const spell = (G, sid) => G.stack.find(s => s.sid === sid);
  const up = (G, name) => G.bf.filter(c => !c.buried && c.name === name);
  const creatures = (G, p) => G.bf.filter(c => isCreature(c) && (p === undefined || c.ctrl === p));
  const lands = (G, p) => G.bf.filter(c => c.buried && c.ctrl === p);
  const kinds = (G, p) => new Set(lands(G, p).flatMap(c => [...landColors(c)])).size;
  const isArtifact = c => !c.buried && def(c).types.includes('Artifact');
  const artifacts = (G, p) => G.bf.filter(c => c.ctrl === p && isArtifact(c));
  const attacking = (G, c) => !!G.combat && G.combat.att.some(x => x.a === c.oid);
  const alive = (G, it) => it.src && it.src.zone === 'bf' && !it.src.buried && it.src.oid === it.oid;
  const buffs = (G, c) => { const l = c.mods.slice(); for (const s of G.bf) if (!s.buried && def(s).buff) { const b = def(s).buff(G, s, c); if (b) l.push(b); } return l; };
  // Every change to a creature's printed size, with the card behind it: { name, a, b, k, n (times), temp (until end of turn) }
  const changes = (G, c) => {
    const l = [], add = (name, m, temp) => { if (!m[0] && !m[1]) return; const x = l.find(y => y.name === name && y.temp === temp && y.k === (m[2] || '')); if (x) { x.a += m[0]; x.b += m[1]; x.n++; } else l.push({ name, a: m[0], b: m[1], k: m[2] || '', n: 1, temp }); };
    for (const m of c.mods) add(m[3] || 'A spell', m, true); for (const s of G.bf) if (!s.buried && def(s).buff) { const b = def(s).buff(G, s, c); if (b) add(s === c ? 'its own rule' : s.name, b, false); } return l;
  };
  const pt = (G, c) => { const d = def(c).pt.slice(); for (const m of buffs(G, c)) { d[0] += m[0]; d[1] += m[1]; } return d; };
  const has = (G, c, k) => def(c).kw.includes(k) || buffs(G, c).some(m => m[2] === k);
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const ref = c => c.buried ? `a face-down ${landName(c)}` : c.name;

  // ---------- log ----------
  // Each line keeps what kind of event it was (k), the card it is about, and the spell or ability behind it (by).
  const log = (G, text, p, k, name) => { G.log.push({ text, p, turn: G.turn, k, name, by: G.by }); };
  const you = (G, p) => G.names[p] === 'You';
  const they = (G, p, verb) => you(G, p) ? `You ${verb}` : `${G.names[p]} ${/(s|sh|ch|x)$/.test(verb) ? verb + 'es' : /[^aeiou]y$/.test(verb) ? verb.slice(0, -1) + 'ies' : verb + 's'}`;
  const poss = (G, p) => you(G, p) ? 'your' : G.names[p] + "'s";
  const whom = (G, p) => you(G, p) ? 'you' : G.names[p];

  // ---------- zones ----------
  const shuffle = (G, a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(G.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } };
  const fresh = { hurt: '', tapped: false, damage: 0, buried: false, open: false, counters: 0, sick: false, frozen: false, used: false };
  function leave(G, c) { const l = c.zone === 'bf' ? G.bf : c.zone === 'stack' ? null : G.p[c.owner][c.zone]; if (l) { const i = l.indexOf(c); if (i >= 0) l.splice(i, 1); } }
  function move(G, c, zone, where) {
    const was = c.zone, buried = c.buried, creature = isCreature(c), ctrl = c.ctrl;
    leave(G, c); Object.assign(c, fresh, { zone, oid: G.oid++, ctrl: c.owner, mods: [] });
    if (zone !== 'stack') { const l = G.p[c.owner][zone]; zone === 'lib' && where !== 'bottom' ? l.unshift(c) : l.push(c); }
    if (was === 'bf' && zone === 'gy') {
      if (creature && def(c).dies) trigger(G, ctrl, c, def(c).dies, null, `${c.name} died`);
      if (creature) for (const w of G.together || G.bf) if (w !== c && !w.buried && def(w).onDeath) trigger(G, w.owner === w.ctrl || w.zone === 'bf' ? w.ctrl : w.owner, w, def(w).onDeath, null, `${c.name} died`);
      if (buried) fire(G, 'onLandLost', undefined, null, null, `a land (${c.name}) went to the graveyard`);
    }
    return c;
  }
  const hook = (G, c, key, extra, because) => { const h = def(c)[key]; if (h && (!h.ok || h.ok(G, c.ctrl, c, extra))) trigger(G, c.ctrl, c, h, extra, because); };
  // Everyone's (or one player's) permanents that watch for something
  const fire = (G, key, p, not, extra, because) => { for (const c of G.bf) if (!c.buried && c !== not && (p === undefined || c.ctrl === p)) hook(G, c, key, extra, because); };
  function put(G, c, ctrl, o) { leave(G, c); Object.assign(c, fresh, { zone: 'bf', oid: G.oid++, ctrl, mods: [], sick: true }, o); G.bf.push(c); }
  function* enter(G, c, ctrl) {
    put(G, c, ctrl, { counters: def(c).counters || 0 });
    const why = `${c.name} entered the battlefield`; hook(G, c, 'enters', null, why); hook(G, c, 'comes', null, why); if (def(c).pt) fire(G, 'onOtherComes', ctrl, c, null, why); if (isArtifact(c)) fire(G, 'onArtifact', ctrl, c, null, why);
  }
  // open: both players saw which card it was.
  function bury(G, c, ctrl, { tapped, open } = {}) {
    const two = def(c).colors.length > 1 && !G.bf.some(x => !x.buried && x.ctrl === ctrl && def(x).openGates), warden = G.bf.some(x => !x.buried && x.ctrl !== ctrl && x.name === 'Road Warden'), slow = tapped || two || warden;
    const seen = open || c.zone === 'gy' || c.zone === 'stack' || c.zone === 'bf';
    const hand = c.zone === 'hand' && c.owner === ctrl;
    put(G, c, ctrl, { buried: true, tapped: !!slow, open: seen });
    log(G, `${they(G, ctrl, hand ? 'play' : 'put')} ${seen || you(G, ctrl) ? c.name : 'a card'}${hand ? '' : ' face down'} as ${/^[aeiou]/i.test(landName(c)) ? 'an' : 'a'} ${landName(c)}${slow ? `, tapped${tapped ? '' : warden ? ' because of Road Warden' : ' because it has two colors'}` : ''}.`, ctrl, hand && !G.by ? 'land' : 'down', seen || you(G, ctrl) ? c.name : ''); G.fx.push({ t: 'bury', oid: c.oid });
    fire(G, 'onBury', ctrl, c, null, `${they(G, ctrl, 'get')} a new land`);
  }
  function rise(G, c) {
    c.buried = false; c.open = false; c.damage = 0; c.counters = def(c).counters || 0; log(G, `${c.name} rises: ${you(G, c.ctrl) ? 'your' : 'their'} ${landName(c)} turns face up.`, c.ctrl, 'rise', c.name); G.fx.push({ t: 'rise', oid: c.oid });
    const why = `${c.name} rose`; hook(G, c, 'rises', null, why); hook(G, c, 'comes', null, why); fire(G, 'onOtherComes', c.ctrl, c, null, why); if (isArtifact(c)) fire(G, 'onArtifact', c.ctrl, c, null, why);
  }
  // How a card came to be in the graveyard, shown when someone looks there
  const fate = (G, c, how) => { c.fate = `${how}, turn ${G.turn}`; };
  function sacrifice(G, c) { const by = G.by; log(G, `${they(G, c.ctrl, 'sacrifice')} ${c.buried ? `${c.name}, face down as a ${landName(c)}` : c.name}${by && by.name !== c.name ? ` ${by.paying ? 'to pay for' : 'to'} ${by.name}` : ''}.`, c.ctrl, 'gone', c.name); G.fx.push({ t: 'gone', oid: c.oid, how: 'Sacrificed' }); fate(G, c, by ? `Sacrificed to ${by.name}` : 'Sacrificed'); move(G, c, 'gy'); }
  function destroy(G, c, why) { const by = G.by && G.by.name; log(G, `${c.buried ? `${c.name}, face down as a ${landName(c)},` : c.name} ${why ? `dies: ${why}` : `is destroyed${by ? ` by ${by}` : ''}`}.`, c.ctrl, 'gone', c.name); G.fx.push({ t: 'gone', oid: c.oid, how: why ? 'Dies' : 'Destroyed' }); fate(G, c, why ? `Died (${why})` : `Destroyed${by ? ` by ${by}` : ''}`); move(G, c, 'gy'); }
  const deathOf = (G, c) => pt(G, c)[1] <= 0 ? `toughness ${pt(G, c)[1]}${c.shrunk ? ` after ${c.shrunk}` : ''}` : `${c.damage} damage from ${c.hurt || 'earlier'}, toughness ${pt(G, c)[1]}`;
  // Changes that last until end of turn, and counters
  function pump(G, c, a, b, k) { if (a < 0 || b < 0) c.shrunk = G.by ? G.by.name : ''; c.mods.push([a, b, k || '', G.by ? G.by.name : '']); const n = x => (x < 0 ? '−' : '+') + Math.abs(x); G.fx.push({ t: 'pump', oid: c.oid, text: `${n(a)}/${n(b)}`, good: b >= 0 }); log(G, `${c.name} gets ${n(a)}/${n(b)}${k ? ' and ' + k : ''} until end of turn.`, c.ctrl, 'pump', c.name); }
  function count(G, c, what) { c.counters++; log(G, `${c.name} now has ${c.counters} ${what}${c.counters > 1 ? 's' : ''}.`, c.ctrl, 'pump', c.name); }
  function exile(G, c) { log(G, `${c.name} is exiled${G.by ? ` by ${G.by.name}` : ''}.`, c.ctrl, 'gone', c.name); G.fx.push({ t: 'gone', oid: c.oid, how: 'Exiled' }); fate(G, c, `Exiled${G.by ? ` by ${G.by.name}` : ''}`); move(G, c, 'exile'); }
  function moreLand(G, p, n = 1) { G.p[p].extra += n; log(G, `${they(G, p, 'may')} play ${n === 1 ? 'one more land' : n + ' more lands'} this turn.`.replace(' mays ', ' may '), p, 'land+'); }
  function back(G, c, from) { const secret = c.buried && !c.open && !you(G, c.ctrl); log(G, `${secret ? ref(c).replace(/^a /, 'A ') : c.name} returns ${from ? `from ${from} ` : ''}to ${poss(G, c.owner)} hand.`, c.owner, 'back', secret ? '' : c.name); if (c.zone === 'bf') G.fx.push({ t: 'gone', oid: c.oid, how: 'To hand' }); move(G, c, 'hand'); }
  // Creatures that die at the same moment all see each other go.
  function destroyAll(G, l, natural) { G.together = G.bf.filter(c => !c.buried && def(c).onDeath); const why = natural ? l.map(c => deathOf(G, c)) : []; l.forEach((c, i) => destroy(G, c, why[i])); G.together = null; }
  function draw(G, p, n) {
    let k = 0; for (; n > 0; n--) { const c = G.p[p].lib[0]; if (!c) { G.p[p].empty = true; break; } move(G, c, 'hand'); k++; }
    if (k) log(G, `${they(G, p, 'draw')} ${k === 1 ? 'a card' : k + ' cards'}.`, p, 'draw');
  }
  function lose(G, p, n, quiet) { if (n <= 0) return; G.p[p].life -= n; G.fx.push({ t: 'life', p, n: -n }); if (!quiet) log(G, `${they(G, p, 'lose')} ${n} life (${G.p[p].life}).`, p, 'life'); }
  function gain(G, p, n) { if (n <= 0) return; G.p[p].life += n; G.fx.push({ t: 'life', p, n }); log(G, `${they(G, p, 'gain')} ${n} life (${G.p[p].life}).`, p, 'life'); }
  function damage(G, src, target, n) {
    if (n <= 0) return;
    if (target === 'p0' || target === 'p1') { const p = +target[1]; lose(G, p, n, true); log(G, `${src.name} deals ${n} damage to ${whom(G, p)} (${G.p[p].life}).`, p, 'hit', src.name); }
    else { const c = find(G, target); if (!c || !isCreature(c)) return; c.damage += n; c.hurt = !c.hurt ? src.name : c.hurt.split(' and ').includes(src.name) ? c.hurt : c.hurt + ' and ' + src.name; G.fx.push({ t: 'hit', oid: c.oid, n }); log(G, `${src.name} deals ${n} damage to ${c.name}.`, c.ctrl, 'hit', src.name); }
  }

  // ---------- small choices cards share ----------
  function* discard(G, p, n, src) {
    const H = G.p[p].hand; n = Math.min(n, H.length); if (!n) return [];
    const k = yield { kind: 'choose', p, from: H.map(c => c.oid), min: n, max: n, prompt: `Discard ${n === 1 ? 'a card' : n + ' cards'}`, src, why: 'discard' }, cs = k.map(o => H.find(c => c.oid === o));
    cs.forEach(c => { fate(G, c, src === 'Hand size' ? 'Discarded, over seven cards' : `Discarded to ${src}`); move(G, c, 'gy'); }); log(G, `${they(G, p, 'discard')} ${cs.map(c => c.name).join(', ')}${src === 'Hand size' ? ', down to seven cards' : ''}.`, p, 'discard', cs[0].name); return cs;
  }
  function* sacrificeOne(G, p, l, src) { const [k] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Choose what to sacrifice', src, why: 'sac' }; sacrifice(G, find(G, k)); }
  function* digUp(G, p, src, may) {
    const l = lands(G, p); if (!l.length) return false;
    const k = yield { kind: 'choose', p, from: l.map(c => c.oid), min: may ? 0 : 1, max: 1, prompt: `Choose a land to return to hand`, src, why: may ? 'swap' : 'dig' }; if (!k.length) return false;
    const c = find(G, k[0]); log(G, `${they(G, p, 'dig')} up ${you(G, p) || c.open ? c.name : `a ${landName(c)}`}, back to hand.`, p, 'back', you(G, p) || c.open ? c.name : ''); move(G, c, 'hand'); return true;
  }
  function* mayBury(G, p, src, must) {
    const H = G.p[p].hand; if (!H.length) return;
    const k = yield { kind: 'choose', p, from: H.map(c => c.oid), min: must ? 1 : 0, max: 1, prompt: must ? 'Choose a card to play as a land' : 'You may play a card as a land', src, why: must ? 'burymust' : 'bury' }; if (k.length) bury(G, card(G, k[0]), p);
  }
  function* look(G, p, n, src) {
    const l = G.p[p].lib.slice(0, n); if (!l.length) return;
    const [k] = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Put one into your hand', src, why: 'look' };
    for (const c of l) c.oid === k ? move(G, c, 'hand') : move(G, c, 'lib', 'bottom'); log(G, `${they(G, p, 'keep')} one of the top ${l.length} cards. The rest go to the bottom.`, p, 'draw');
  }

  // ---------- mana ----------
  const total = a => a.reduce((x, y) => x + y, 0);
  function cost(str) { const o = { generic: 0, need: [0, 0, 0, 0, 0, 0] }; for (const s of parseCost(str)) /\d/.test(s) ? o.generic += +s : o.need[COLORS.indexOf(s)]++; return o; }
  const covers = (pool, k) => k.need.every((n, i) => pool[i] >= n) && total(pool) >= total(k.need) + k.generic;
  const makes = c => c.buried ? landColors(c) : def(c).mana && (!isCreature(c) || !c.sick) ? def(c).mana : '';
  const sources = (G, p, skip) => G.bf.filter(c => c.ctrl === p && !c.tapped && c.oid !== skip && makes(c));
  // Choose what to tap: plain lands first, then lands that could rise, then anything flexible.
  function plan(G, p, k, skip) {
    const pool = G.p[p].pool; if (covers(pool, k)) return [];
    const src = sources(G, p, skip); if (src.length + total(pool) < total(k.need) + k.generic) return null;
    const w = c => (c.buried ? def(c).rise ? 2 : 0 : 3) + makes(c).length, left = src.slice().sort((a, b) => w(a) - w(b)), steps = [], have = pool.slice();
    // Colored needs first, matched so that a flexible source is only used when it has to be.
    const need = []; k.need.forEach((n, i) => { const fromPool = Math.min(n, have[i]); have[i] -= fromPool; for (let j = fromPool; j < n; j++) need.push(i); });
    const used = new Map();
    const give = (q, seen) => { for (const c of left) if (!seen.has(c) && makes(c).includes(COLORS[need[q]])) { seen.add(c); if (!used.has(c) || give(used.get(c), seen)) { used.set(c, q); return true; } } return false; };
    for (let q = 0; q < need.length; q++) if (!give(q, new Set())) return null;
    for (const [c, q] of used) steps.push([c.oid, COLORS[need[q]]]);
    let g = k.generic - total(have); for (const c of left) { if (g <= 0) break; if (used.has(c)) continue; steps.push([c.oid, makes(c)[0]]); g--; }
    return g > 0 ? null : steps;
  }
  // What a card costs right now, after everything that makes it cheaper
  function price(G, p, c, str = def(c).cost) {
    const k = cost(str); let less = def(c).less ? def(c).less(G, p) : 0; for (const s of G.bf) if (!s.buried && s.ctrl === p && def(s).cheaper) less += def(s).cheaper(G, s, c);
    k.generic = Math.max(0, k.generic - less); return k;
  }
  const priceText = k => (k.generic || !total(k.need) ? `{${k.generic}}` : '') + k.need.map((n, i) => `{${COLORS[i]}}`.repeat(n)).join('');
  function addMana(G, p, str) { for (const ch of str) G.p[p].pool[COLORS.indexOf(ch)]++; log(G, `${they(G, p, 'add')} ${str.length} mana.`, p, 'mana'); }
  function tapFor(G, p, oid, ch) { find(G, oid).tapped = true; G.p[p].pool[COLORS.indexOf(ch)]++; }
  function pay(G, p, k, skip) {
    const s = plan(G, p, k, skip); if (!s) throw Error('cannot pay'); for (const [o, ch] of s) tapFor(G, p, o, ch);
    const pool = G.p[p].pool; k.need.forEach((n, i) => { pool[i] -= n; }); for (let g = k.generic; g > 0; g--) { let b = -1; for (const i of [5, 0, 1, 2, 3, 4]) if (pool[i] && (b < 0 || pool[i] > pool[b])) b = i; pool[b]--; }
  }

  // ---------- targets ----------
  const oids = l => l.map(c => c.oid), spells = G => G.stack.filter(s => s.card);
  const TARGETS = {
    any: G => ['p0', 'p1', ...oids(creatures(G))], creature: G => oids(creatures(G)), foeCreature: (G, p) => oids(creatures(G, other(p))),
    land: G => oids(G.bf.filter(c => c.buried)), spell: G => spells(G).map(s => s.sid), nonland: G => oids(G.bf.filter(c => !c.buried)),
    artOrEnch: G => oids(G.bf.filter(c => !c.buried && def(c).types.some(t => t === 'Artifact' || t === 'Enchantment'))),
    foePerm: (G, p) => oids(G.bf.filter(c => !c.buried && c.ctrl !== p)),
    foeSmall: (G, p) => oids(G.bf.filter(c => !c.buried && c.ctrl !== p && def(c).mv <= 3)),
    intruder: G => oids(creatures(G).filter(c => attacking(G, c) || has(G, c, 'flying'))),
    dead: (G, p) => oids(G.p[p].gy.filter(c => def(c).pt)), grave: (G, p) => oids(G.p[p].gy),
    corpse: (G, p) => oids([...G.p[p].gy, ...lands(G, p)].filter(c => def(c).pt)),
  };
  const legal = (G, spec, p) => TARGETS[spec](G, p);
  const nameOf = (G, t) => t === 'p0' || t === 'p1' ? whom(G, +t[1]) : typeof t === 'string' ? (spell(G, t) || { name: 'a spell' }).name : (c => c ? c.buried ? ref(c) : c.name : 'something')(card(G, t));
  // Where a spell card goes when it leaves the stack
  const finish = (G, s, to) => { const c = s.card; if (!c || c.zone !== 'stack') return; if (s.refrain) move(G, c, 'exile'); else if (to === 'bury') bury(G, c, c.owner, { tapped: true, open: true }); else move(G, c, 'gy'); };
  function counter(G, sid, to) { const i = G.stack.findIndex(s => s.sid === sid); if (i < 0) return false; const [s] = G.stack.splice(i, 1); log(G, `${s.name} is countered${G.by ? ` by ${G.by.name}` : ''}${to === 'bury' ? ' and becomes a tapped land' : ''}.`, s.ctrl, 'gone', s.name); if (s.card) fate(G, s.card, `Countered${G.by ? ` by ${G.by.name}` : ''}`); G.fx.push({ t: 'counter', name: s.name }); finish(G, s, to); return true; }

  // ---------- triggers and the stack ----------
  // because: the event that set it off, in words, for the player to read.
  function trigger(G, ctrl, src, h, extra, because) { G.trig.push({ ctrl, name: src.name, src, oid: src.oid, text: h.text || h.says || (h.target === 'any' ? 'Damage to any target' : ''), because, trig: true, want: h.target, resolve: h.resolve, ...extra }); }
  function* putTriggers(G) {
    const all = G.trig; G.trig = [];
    for (const p of [G.active, other(G.active)]) for (const t of all.filter(x => x.ctrl === p)) {
      if (t.want) {
        const l = legal(G, t.want, p); if (!l.length) { log(G, `${t.name} has nothing to target, so nothing happens.`, p, 'fizz', t.name); continue; }
        t.spec = t.want; t.target = l.length === 1 ? l[0] : yield { kind: 'target', p, options: l, prompt: `${t.name}: choose a target`, src: t.name, because: t.because, does: t.text };
      }
      t.sid = 's' + G.sid++; G.stack.push(t);
    }
  }
  function* settle(G) {
    for (;;) {
      const dead = [0, 1].filter(p => G.p[p].life <= 0 || G.p[p].empty);
      if (dead.length) { const d = dead[0]; G.over = true; G.winner = dead.length === 2 ? -1 : other(d); G.why = dead.length === 2 ? 'Both players fell at the same time.' : G.p[d].life <= 0 ? `${cap(whom(G, d))} ended on ${G.p[d].life} life.` : `${cap(whom(G, d))} had no card left to draw.`; log(G, G.why); return; }
      const die = creatures(G).filter(c => { const t = pt(G, c)[1]; return t <= 0 || c.damage >= t; });
      if (die.length) { destroyAll(G, die, true); continue; }
      if (!G.trig.length) return; yield* putTriggers(G);
    }
  }
  function* resolveTop(G) {
    const it = G.by = G.stack[G.stack.length - 1]; yield* resolveIt(G, it); G.by = null;
  }
  function* resolveIt(G, it) {
    if (it.spec && !legal(G, it.spec, it.ctrl).includes(it.target)) { G.stack.pop(); log(G, `${it.name} does nothing: its target is gone.`, it.ctrl, 'fizz', it.name); finish(G, it); return; }
    if (it.card && !['Instant', 'Sorcery'].includes(def(it.card).type)) { G.stack.pop(); log(G, `${it.name} enters the battlefield.`, it.ctrl, 'enter', it.name); yield* enter(G, it.card, it.ctrl); return; }
    yield* it.resolve(G, it); // It stays on the stack while it resolves, so the page can show it.
    const i = G.stack.indexOf(it); if (i >= 0) G.stack.splice(i, 1); finish(G, it);
  }

  // ---------- what a player may do ----------
  const sorcerySpeed = (G, p) => G.active === p && !G.stack.length && (G.step === 'main1' || G.step === 'main2');
  const buriesLeft = (G, p) => G.active === p ? 1 + G.p[p].extra + G.bf.filter(c => !c.buried && c.ctrl === p && def(c).moreLands).length - G.p[p].buried : 0;
  function actions(G, p) {
    const P = G.p[p], out = [], sorc = sorcerySpeed(G, p), memo = new Map();
    const can = (s, skip) => { const k = s + '|' + (skip || ''); if (!memo.has(k)) memo.set(k, !!plan(G, p, cost(s), skip)); return memo.get(k); };
    const canPay = (c, str) => { const k = price(G, p, c, str), key = k.generic + '|' + k.need; if (!memo.has(key)) memo.set(key, !!plan(G, p, k)); return memo.get(key); };
    const cast = (c, str, more) => { const d = def(c); if ((!d.can || d.can(G, p)) && (sorc || d.type === 'Instant') && (!d.target || ['Artifact', 'Enchantment', 'Creature'].includes(d.types[0]) || legal(G, d.target, p).length) && canPay(c, str)) out.push({ k: 'cast', c: c.oid, ...more }); };
    const bur = sorc && buriesLeft(G, p) > 0;
    for (const c of P.hand) { cast(c, def(c).cost, { label: 'Cast' }); if (bur) out.push({ k: 'bury', c: c.oid, label: `Play as ${landName(c)}` }); if (def(c).drift && can(def(c).drift)) out.push({ k: 'drift', c: c.oid, label: 'Drift' }); }
    for (const c of P.gy) if (def(c).refrain) cast(c, def(c).refrain, { refrain: true, label: 'Cast from the graveyard' });
    for (const c of G.bf) if (c.ctrl === p) {
      if (c.buried) { if (def(c).rise && can(def(c).rise, c.oid)) out.push({ k: 'rise', c: c.oid, label: 'Rise' }); }
      else (def(c).abil || []).forEach((a, i) => { if ((!a.tap || (!c.tapped && !(c.sick && isCreature(c) && !has(G, c, 'haste')))) && a.ok(G, p, c) && (!a.target || legal(G, a.target, p).length) && (!a.mana || can(a.mana, a.tap && c.oid))) out.push({ k: 'abil', c: c.oid, i, label: a.label }); });
      if (!c.tapped) for (const ch of makes(c)) out.push({ k: 'mana', c: c.oid, ch, label: `Tap for {${ch}}` });
    }
    return out;
  }
  function* aim(G, p, spec, src) { return yield { kind: 'target', p, options: legal(G, spec, p), prompt: `${src}: choose a target`, src, cancel: true }; }
  function* perform(G, p, a) {
    const P = G.p[p];
    if (a.k === 'mana') { tapFor(G, p, a.c, a.ch); return true; }
    if (a.k === 'bury') { P.buried++; bury(G, card(G, a.c), p); return true; }
    if (a.k === 'rise') { const c = find(G, a.c); pay(G, p, cost(def(c).rise), c.oid); rise(G, c); return true; }
    if (a.k === 'drift') { const c = card(G, a.c); pay(G, p, cost(def(c).drift)); fate(G, c, 'Drifted'); move(G, c, 'gy'); log(G, `${they(G, p, 'discard')} ${c.name} to draw a card.`, p, 'cast', c.name); G.stack.push({ sid: 's' + G.sid++, ctrl: p, name: c.name, src: c, oid: c.oid, text: 'Drift: draw a card', resolve: function* (G, it) { draw(G, it.ctrl, 1); } }); return true; }
    if (a.k === 'cast') {
      const c = card(G, a.c), d = def(c), perm = !['Instant', 'Sorcery'].includes(d.type), it = { sid: 's' + G.sid++, ctrl: p, card: c, name: c.name, refrain: a.refrain, resolve: d.resolve, spec: perm ? undefined : d.target };
      if (it.spec) { it.target = yield* aim(G, p, it.spec, c.name); if (it.target === null) return false; }
      pay(G, p, price(G, p, c, a.refrain ? d.refrain : d.cost)); it.nth = ++P.casts; move(G, c, 'stack'); G.stack.push(it); G.fx.push({ t: 'cast', p, name: c.name });
      if (d.extra) { it.paying = true; G.by = it; yield* d.extra(G, p, it); G.by = null; it.paying = false; }
      log(G, `${they(G, p, 'cast')} ${c.name}${a.refrain ? ' from the graveyard' : ''}${it.target ? `, targeting ${nameOf(G, it.target)}` : ''}.`, p, 'cast', c.name); const why = `${they(G, p, 'cast')} ${c.name}`;
      for (const s of G.bf) if (!s.buried && def(s).onCast) trigger(G, s.ctrl, s, def(s).onCast, { by: p }, why);
      fire(G, 'onSpell', p, null, { spell: c.name, nth: it.nth }, why + (it.nth === 2 ? ', the second spell this turn' : ''));
      return true;
    }
    if (a.k === 'abil') {
      const c = find(G, a.c), A = def(c).abil[a.i], it = { sid: 's' + G.sid++, ctrl: p, name: c.name, src: c, oid: c.oid, text: A.label, resolve: A.resolve, spec: A.target };
      if (A.target) { it.target = yield* aim(G, p, A.target, c.name); if (it.target === null) return false; }
      if (A.mana) pay(G, p, cost(A.mana), A.tap && c.oid); if (A.tap) c.tapped = true;
      log(G, `${they(G, p, 'use')} ${c.name}${it.target ? `, targeting ${nameOf(G, it.target)}` : ''}.`, p, 'cast', c.name);
      it.paying = true; G.by = it; yield* A.pay(G, p, c, it); G.by = null; it.paying = false; G.stack.push(it); return true;
    }
  }
  function* priority(G) {
    let cur = G.active, passes = 0;
    for (;;) {
      yield* settle(G); if (G.over) return;
      const a = yield { kind: 'priority', p: cur, actions: actions(G, cur) };
      if (!a || a.k === 'pass') {
        if (++passes < 2) { cur = other(cur); continue; }
        if (!G.stack.length) { for (const P of G.p) P.pool = [0, 0, 0, 0, 0, 0]; return; }
        yield* resolveTop(G); passes = 0; cur = G.active;
      } else if (yield* perform(G, cur, a)) passes = 0;
    }
  }

  // ---------- combat ----------
  const canAttack = (G, p) => { const truce = up(G, 'The Long Truce').length; return creatures(G, p).filter(c => !c.tapped && (!c.sick || has(G, c, 'haste')) && !(truce && pt(G, c)[0] >= 3)); };
  const canBlock = (G, b, a) => !b.tapped && !has(G, b, 'noblock') && (!has(G, a, 'flying') || has(G, b, 'flying'));
  // Damage split among several blockers: kill them in turn, what is left goes on the last (or past them all with trample).
  const fill = (need, n, tr) => need.map((k, i) => { const v = !tr && i === need.length - 1 ? n : Math.min(n, k); n -= v; return v; });
  const shared = (usual, n, said) => Array.isArray(said) && said.length === usual.length && said.every(v => Number.isInteger(v) && v >= 0) && said.reduce((x, y) => x + y, 0) === n ? said : usual;
  function* combat(G, atOnce) {
    const p = G.active, d = other(p); G.combat = null; if (!canAttack(G, p).length) return;
    if (!atOnce) { G.step = 'begincombat'; yield* priority(G); if (G.over) return; }
    const l = canAttack(G, p); if (!l.length) return; G.step = 'attack';
    const must = l.filter(c => has(G, c, 'must')).map(c => c.oid), said = yield { kind: 'attack', p, options: oids(l), must, prompt: 'Choose attackers' }, att = [...new Set([...said, ...must])]; if (!att.length) return;
    G.combat = { att: att.map(o => ({ a: o, by: [], blocked: false })) };
    att.forEach(o => { const c = find(G, o); if (!has(G, c, 'vigilance')) c.tapped = true; }); log(G, `${they(G, p, 'attack')} with ${att.map(o => find(G, o).name).join(', ')}.`, p, 'attack', find(G, att[0]).name);
    yield* priority(G); if (G.over) return;
    G.step = 'block'; const here = o => { const c = find(G, o); return c && isCreature(c) ? c : null; }, live = G.combat.att.filter(x => here(x.a)), bl = creatures(G, d).filter(b => live.some(x => canBlock(G, b, find(G, x.a))));
    if (live.length && bl.length) for (const [b, a] of yield { kind: 'block', p: d, attackers: live.map(x => x.a), options: bl.map(b => ({ b: b.oid, can: live.filter(x => canBlock(G, b, find(G, x.a))).map(x => x.a) })), prompt: 'Choose blockers' }) { const x = live.find(y => y.a === a); x.by.push(b); x.blocked = true; log(G, `${find(G, b).name} blocks ${find(G, a).name}.`, d, 'block', find(G, b).name); }
    // Games begun before 2026-12-29 line the blockers up instead of splitting the damage; their saves replay that way.
    if (!G.split) for (const x of live) if (x.by.length > 1) x.by = yield { kind: 'damageorder', p, a: x.a, items: x.by, prompt: `Who takes damage from ${find(G, x.a).name} first?` };
    yield* priority(G); if (G.over) return; G.step = 'damage';
    const fs = o => { const c = here(o); return c && has(G, c, 'first strike'); }, first = G.combat.att.some(x => fs(x.a) || x.by.some(fs)), struck = new Set();
    for (const round of first ? [1, 2] : [2]) {
      const hits = [], acts = c => round === 1 ? has(G, c, 'first strike') : !struck.has(c.oid);
      for (const x of G.combat.att) {
        const a = here(x.a), by = x.by.map(here).filter(Boolean);
        if (a && acts(a)) {
          let n = Math.max(0, pt(G, a)[0]); const s = { name: a.name, card: a, ctrl: a.ctrl }, tr = has(G, a, 'trample');
          if (!x.blocked) hits.push([s, 'p' + d, n]);
          else if (G.split && by.length > 1) { const need = by.map(b => Math.max(0, pt(G, b)[1] - b.damage)), all = need.reduce((x, y) => x + y, 0); let k = fill(need, n, tr); if (n > 0 && n < all) k = shared(k, n, yield { kind: 'split', p, a: x.a, items: oids(by), need, n, prompt: `Split ${a.name}'s ${n} damage` }); k.forEach((v, i) => { if (v > 0) hits.push([s, by[i].oid, v]); n -= v; }); if (tr && n > 0) hits.push([s, 'p' + d, n]); }
          else { by.forEach((b, i) => { const need = Math.max(0, pt(G, b)[1] - b.damage), k = !tr && i === by.length - 1 ? n : Math.min(n, need); if (k > 0) hits.push([s, b.oid, k]); n -= k; }); if (tr && n > 0) hits.push([s, 'p' + d, n]); }
        }
        if (a) for (const b of by) if (acts(b)) hits.push([{ name: b.name, card: b, ctrl: b.ctrl }, a.oid, Math.max(0, pt(G, b)[0])]);
      }
      if (round === 1) for (const x of G.combat.att) for (const o of [x.a, ...x.by]) if (fs(o)) struck.add(o);
      for (const h of hits) { damage(G, ...h); if (typeof h[1] === 'string' && h[2] > 0) hook(G, h[0].card, 'connects', null, `${h[0].name} hit ${whom(G, d)}`); }
      yield* priority(G); if (G.over) return;
    }
    G.combat = null;
  }

  // ---------- turn ----------
  function* turn(G, from) {
    const p = G.active, P = G.p[p];
    if (!from) {
      G.turn++; for (const Q of G.p) { Q.buried = 0; Q.extra = 0; Q.casts = 0; } const barred = P.noBury; if (barred) { P.noBury = false; P.buried = 99; } G.step = 'untap'; log(G, `Turn ${G.turn}: ${G.names[p]}`, p); G.log[G.log.length - 1].head = true; if (barred) log(G, `${you(G, p) ? 'You' : G.names[p]} can't play a land this turn: Force the Shovel.`, p, 'rule', 'Force the Shovel');
      const mine = G.bf.filter(c => c.ctrl === p); let keep = null; const tl = mine.filter(c => c.buried && c.tapped);
      if (up(G, 'The Empty Granary').length && tl.length > 3) keep = yield { kind: 'choose', p, from: oids(tl), min: 3, max: 3, prompt: 'Choose three lands to untap', src: 'The Empty Granary', why: 'untap' }; if (keep) log(G, `Only three of ${poss(G, p)} lands untap: The Empty Granary.`, p, 'rule', 'The Empty Granary');
      for (const c of mine) { c.sick = false; c.used = false; if (c.frozen) { c.frozen = false; if (c.tapped && isCreature(c)) log(G, `${c.name} is frozen and stays tapped.`, p, 'rule', c.name); } else if (!keep || !c.buried || keep.includes(c.oid)) c.tapped = false; }
      G.step = 'upkeep'; for (const c of G.bf) if (!c.buried && def(c).upkeep && (def(c).upkeep.all || c.ctrl === p)) hook(G, c, 'upkeep', null, `${G.names[p] === 'You' ? 'Your' : G.names[p] + "'s"} turn began`);
      yield* priority(G); if (G.over) return;
      G.step = 'draw'; if (G.turn > 1) draw(G, p, 1); yield* priority(G); if (G.over) return;
    }
    if (!from || from === 'main1') { G.step = 'main1'; yield* priority(G); if (G.over) return; }
    if (from !== 'main2') { yield* combat(G, from === 'attack'); G.combat = null; if (G.over) return; }
    G.step = 'main2'; yield* priority(G); if (G.over) return;
    G.step = 'end'; for (const c of G.bf) if (!c.buried) hook(G, c, 'endStep', null, 'The turn is ending');
    yield* priority(G); if (G.over) return;
    do {
      G.step = 'cleanup'; if (P.hand.length > 7) yield* discard(G, p, P.hand.length - 7, 'Hand size');
      for (const c of G.bf) { c.hurt = ''; c.shrunk = ''; c.damage = 0; c.mods = []; } yield* settle(G); if (G.over) return;
      if (!G.stack.length) break; yield* priority(G); if (G.over) return;
    } while (true);
    G.active = other(p);
  }
  function* game(G) {
    for (const P of G.p) shuffle(G, P.lib);
    const need = [0, 0], done = [false, false], deal = p => { for (let i = 0; i < 7; i++) move(G, G.p[p].lib[0], 'hand'); }; deal(0); deal(1);
    while (!done[0] || !done[1]) for (const p of [G.active, other(G.active)]) if (!done[p]) {
      if (need[p] >= 4 || (yield { kind: 'mulligan', p, count: need[p] })) { done[p] = true; if (need[p]) { const b = yield { kind: 'choose', p, from: oids(G.p[p].hand), min: need[p], max: need[p], prompt: `Put ${need[p]} on the bottom of your library`, why: 'bottom' }; b.forEach(o => move(G, card(G, o), 'lib', 'bottom')); } log(G, `${they(G, p, 'keep')} ${7 - need[p]} cards.`, p); }
      else { need[p]++; log(G, `${they(G, p, 'take')} a mulligan.`, p); while (G.p[p].hand.length) move(G, G.p[p].hand[0], 'lib'); shuffle(G, G.p[p].lib); deal(p); }
    }
    while (!G.over) yield* turn(G);
  }

  // ---------- running a game ----------
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function machine(G, gen) { const M = { G, req: null, answers: [] }; M.answer = a => { M.answers.push(a); const r = gen.next(a); M.req = r.done ? null : r.value; return M.req; }; M.req = gen.next().value || null; return M; }
  // setup: { seed, names:[a,b], lists:[[[name,count]..],..], first }. prep(G) lets a test arrange the table.
  function start(setup, prep) {
    const G = { split: !!setup.split, names: setup.names, active: setup.first || 0, turn: 0, step: 'mulligan', bf: [], stack: [], trig: [], log: [], fx: [], oid: 1, sid: 1, over: false, winner: null, combat: null, rand: rng(setup.seed) }; let id = 0;
    G.p = [0, 1].map(p => ({ life: 20, pool: [0, 0, 0, 0, 0, 0], buried: 0, extra: 0, casts: 0, hand: [], gy: [], exile: [], lib: setup.lists[p].flatMap(([name, n]) => Array.from({ length: n }, () => ({ id: id++, name, owner: p, ctrl: p, zone: 'lib', oid: G.oid++, mods: [], ...fresh }))) }));
    return machine(G, prep ? (function* () { prep(G); while (!G.over) yield* turn(G); })() : game(G));
  }
  const replay = (setup, answers) => { const M = start(setup); for (const a of answers) M.answer(a); return M; };
  // A copy of a quiet main phase, for the computer to think ahead in. deal(H) may reshuffle what it can't see.
  function branch(G, seed, deal) {
    const cp = c => ({ ...c, mods: c.mods.map(m => m.slice()) });
    const H = { ...G, by: null, bf: G.bf.map(cp), stack: [], trig: [], log: [], fx: [], combat: null, rand: rng(seed), p: G.p.map(P => ({ ...P, pool: P.pool.slice(), hand: P.hand.map(cp), gy: P.gy.map(cp), exile: P.exile.map(cp), lib: P.lib.map(cp) })) };
    if (deal) deal(H); return machine(H, (function* () { yield* turn(H, H.step); while (!H.over) yield* turn(H); })());
  }

  Object.assign(E, { start, replay, branch, COLORS, LAND, other, def, landColors, landName, isLand, isCreature, find, card, spell, up, creatures, lands, attacking, alive, pt, changes, has, log, they, poss, whom, shuffle, move, enter, bury, rise, sacrifice, destroy, destroyAll, pump, count, back, exile, moreLand, draw, lose, gain, damage, discard, sacrificeOne, digUp, mayBury, look, counter, cost, plan, makes, legal, nameOf, actions, buriesLeft, kinds, artifacts, isArtifact, price, priceText, addMana, canAttack, canBlock });
})(typeof window !== 'undefined' ? window : globalThis);
