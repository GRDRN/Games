// What the Old School cards do (Alpha to Fallen Empires). Like rules.js, this fills the engine's tables, card by card.
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, pt, isCreature, isLand, isBasic, creatures, legal, plan, cost, other, kwOf, subsOf, colorsOf, ready, card } = PM;
  const { SPELL, ETB, ABIL, LORD, BONUS, LEAVE, DIES, MOURN, ENTERS, AURA, START, DRAWS, HITS, MAKES, TARGETS, STATE, DODGE, UPKEEP, EACH, ENDS, STUCK, DAWN, DRAWN, WARD } = R;
  const { is, log, ref, cap, move, trigger, token, sacrifice, destroy, destroyAll, draw, gain, damage, discard, toss, shuffle, search, showHand, counter, copySpell, later, tapIt, pay, landSubs, controls, wreck, wipe, burn, sac, tap, tapSac, quit, braces } = R;
  const type = (n, t) => CARDS[n].types.includes(t), P$ = (G, p) => G.names[p], face = p => 'p' + p, free = { ok: () => true, *pay() { } };
  const pump = (c, p, t = p) => { if (c) { c.boost = (c.boost || 0) + p; c.tough = (c.tough || 0) + t; } };
  const plus = (c, n) => { c.plus = [(c.plus ? c.plus[0] : 0) + n, (c.plus ? c.plus[1] : 0) + n]; };
  const ink = (G, p, s) => { const P = G.p[p]; P.pool = P.pool.slice(); for (const ch of s) P.pool[R.slot(ch)]++; };
  const artifacts = (G, p) => G.bf.filter(c => c.ctrl === p && is(c, 'Artifact')), lands = (G, sub) => G.bf.filter(c => isLand(c) && landSubs(G, c).includes(sub));
  const from = c => ({ name: c.name, ctrl: c.ctrl, card: c }), spell = it => ({ name: it.name, ctrl: it.ctrl });
  const exile = (G, c) => { log(G, `${cap(ref(c))} is exiled.`, c.ctrl); move(G, c, 'exile'); };
  function* redraw(G, n) { for (const p of [G.active, other(G.active)]) yield* draw(G, p, n[p]); }
  function randomly(G, p, n) { const got = []; for (; n > 0 && G.p[p].hand.length; n--) { const H = G.p[p].hand, c = H[Math.floor(G.rand() * H.length)]; got.push(c.name); toss(G, p, c); } log(G, got.length ? `${P$(G, p)} discards ${got.join(', ')} at random.` : `${P$(G, p)} has nothing to discard.`, p); }

  // ---------- targets ----------
  const cast = f => G => PM.spells(G).filter(s => !s.faceDown && f(s, CARDS[s.name])).map(s => s.sid);
  Object.assign(TARGETS, {
    myGyCard: (G, p) => G.p[p].gy.map(c => c.oid), greenSpell: G => R.colorSp(G, 'G'), instantSpell: cast((s, d) => d.types.includes('Instant')),
    instOrSorc: cast((s, d) => (d.types.includes('Instant') || d.types.includes('Sorcery')) && s.resolve), genie: G => creatures(G).filter(c => subsOf(G, c).some(t => t === 'Djinn' || t === 'Efreet')).map(c => c.oid),
    tapped: G => creatures(G).filter(c => c.tapped).map(c => c.oid), oneOne: G => creatures(G).filter(c => pt(G, c).join() === '1,1').map(c => c.oid),
    abyss: (G, p) => creatures(G, p).filter(c => !is(c, 'Artifact')).map(c => c.oid), walker: (G, p) => creatures(G, other(p)).filter(c => !subsOf(G, c).includes('Wall')).map(c => c.oid),
  });

  // ---------- counterspells and copies ----------
  Object.assign(SPELL, {
    'Mana Drain': { target: 'spell', *resolve(G, it) {
      const s = G.stack.find(x => x.sid === it.target), n = s.mv || 0, p = it.ctrl; counter(G, it.target); if (!n) return;
      later(G, { at: 'main', on: p, ctrl: p, src: { name: it.name }, text: `Add ${'{C}'.repeat(n)}`, *resolve() { ink(G, p, 'C'.repeat(n)); log(G, `Mana Drain gives ${P$(G, p)} ${n} mana.`, p); } });
    } },
    'Flash Counter': { target: 'instantSpell', *resolve(G, it) { counter(G, it.target); } },
    'Power Sink': { x: true, target: 'spell', *resolve(G, it) {
      const s = G.stack.find(x => x.sid === it.target), p = s.ctrl, k = cost(String(it.x));
      if (plan(G, p, k) && (yield { kind: 'yesno', p, src: it.name, prompt: `Pay {${it.x}} to keep Power Sink from countering ${s.name}?`, why: 'tax' })) { pay(G, p, k); return log(G, `${P$(G, p)} pays {${it.x}}.`, p); }
      counter(G, s.sid); for (const c of G.bf.filter(c => c.ctrl === p && isLand(c) && (CARDS[c.name].mana || MAKES[c.name]))) tapIt(G, c); G.p[p].pool = [0, 0, 0, 0, 0, 0]; log(G, `${P$(G, p)}'s lands are tapped.`, p);
    } },
    Fork: { target: 'instOrSorc', *resolve(G, it) {
      const s = G.stack.find(x => x.sid === it.target), { sid, card, trig, copy, ctrl, flash, back, exiles, v, ...same } = s;
      yield* copySpell(G, { ...same, ctrl: it.ctrl, ink: 'R' }, true); log(G, `Fork copies ${s.name}.`, it.ctrl);
    } },

    // ---------- cards ----------
    'Ancestral Recall': { target: 'player', *resolve(G, it) { yield* draw(G, +it.target[1], 3); } }, Braingeyser: { x: true, target: 'player', *resolve(G, it) { yield* draw(G, +it.target[1], it.x); } },
    'Demonic Tutor': { *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, () => true, 'Find a card', it.name, 'tutor'); if (c) move(G, c, 'hand'); log(G, `${P$(G, p)} finds ${c ? 'a card' : 'nothing'}.`, p); shuffle(G, G.p[p].lib); } },
    Regrowth: { target: 'myGyCard', *resolve(G, it) { const c = card(G, it.target); log(G, `${c.name} returns to ${P$(G, it.ctrl)}'s hand.`, it.ctrl); move(G, c, 'hand'); } },
    Recall: { x: true, cap: (G, p) => G.p[p].hand.length - 1, *resolve(G, it) {
      const p = it.ctrl, n = ((yield* discard(G, p, it.x, it.name)) || []).length, l = G.p[p].gy, k = Math.min(n, l.length); it.exiles = true; if (!k) return;
      const a = l.length === k ? l.map(c => c.oid) : yield { kind: 'choose', p, from: l.map(c => c.oid), min: k, max: k, prompt: `Return ${k} card${k > 1 ? 's' : ''} from your graveyard to your hand`, src: it.name, why: 'gains', sorted: true };
      const cs = a.map(o => l.find(c => c.oid === o)); cs.forEach(c => move(G, c, 'hand')); log(G, `${P$(G, p)} returns ${cs.map(c => c.name).join(', ')}.`, p);
    } },
    Timetwister: { *resolve(G) { for (const P of G.p) { for (const c of [...P.hand, ...P.gy]) move(G, c, 'lib'); shuffle(G, P.lib); } log(G, 'Hands and graveyards are shuffled into the libraries.'); yield* redraw(G, [7, 7]); } },
    'Wheel of Fortune': { *resolve(G) { for (const p of [G.active, other(G.active)]) { const H = G.p[p].hand.slice(); if (H.length) log(G, `${P$(G, p)} discards ${H.map(c => c.name).join(', ')}.`, p); H.forEach(c => toss(G, p, c)); } yield* redraw(G, [7, 7]); } },
    'Winds of Change': { *resolve(G) { const n = G.p.map(P => P.hand.length); for (const P of G.p) { for (const c of P.hand.slice()) move(G, c, 'lib'); shuffle(G, P.lib); } log(G, 'Both players shuffle their hands into their libraries.'); yield* redraw(G, n); } },
    'Time Walk': { *resolve(G, it) { const P = G.p[it.ctrl]; P.extra = (P.extra || 0) + 1; log(G, `${P$(G, it.ctrl)} takes another turn after this one.`, it.ctrl); } },
    Channel: { *resolve(G, it) { G.p[it.ctrl].channel = true; log(G, `${P$(G, it.ctrl)} can pay life for mana this turn.`, it.ctrl); } },
    // Discard
    'Mind Twist': { x: true, target: 'player', *resolve(G, it) { randomly(G, +it.target[1], it.x); } }, 'Hymn to Tourach': { target: 'player', *resolve(G, it) { randomly(G, +it.target[1], 2); } },
    Amnesia: { target: 'player', *resolve(G, it) { const p = +it.target[1], note = showHand(G, p, it), l = G.p[p].hand.filter(c => !type(c.name, 'Land')); note.gone = l.map(c => c.oid); l.forEach(c => toss(G, p, c)); if (l.length) log(G, `${P$(G, p)} discards ${l.map(c => c.name).join(', ')}.`, p); } },

    // ---------- destruction ----------
    Balance: { *resolve(G, it) {
      const P = [G.active, other(G.active)], even = function* (list, word) {
        const n = Math.min(...P.map(p => list(p).length)), gone = [];
        for (const p of P) { const l = list(p), k = l.length - n; if (k > 0) gone.push(...(yield { kind: 'choose', p, from: l.map(c => c.oid), min: k, max: k, prompt: `Sacrifice ${k} ${word}${k > 1 ? 's' : ''}`, src: it.name, why: 'giveup' })); }
        for (const o of gone) sacrifice(G, find(G, o));
      };
      yield* even(p => G.bf.filter(c => c.ctrl === p && isLand(c)), 'land');
      const n = Math.min(...P.map(p => G.p[p].hand.length)); for (const p of P) yield* discard(G, p, G.p[p].hand.length - n, it.name);
      yield* even(p => creatures(G, p), 'creature');
    } },
    'Divine Offering': { target: 'artifact', *resolve(G, it) { const c = find(G, it.target), n = PM.base(c).mv; destroy(G, c, it.ctrl); gain(G, it.ctrl, n); } },
    Shatter: wreck('artifact'), Sinkhole: wreck('land'), Terror: wreck('shred', true), Tranquility: wipe((G, c) => is(c, 'Enchantment')),
    Tsunami: { *resolve(G, it) { destroyAll(G, lands(G, 'Island'), it.ctrl); } }, Flashfires: { *resolve(G, it) { destroyAll(G, lands(G, 'Plains'), it.ctrl); } },
    Shatterstorm: { *resolve(G, it) { for (const c of G.bf.filter(c => is(c, 'Artifact'))) destroy(G, c, it.ctrl, true); } },
    'Dust to Dust': { target: 'artifact', ok: G => G.bf.filter(c => is(c, 'Artifact')).length > 1,
      *pre(G, p, c, it) { const l = legal(G, 'artifact', p, c.name).filter(o => o !== it.target); if (!l.length) return false; it.two = l.length === 1 ? l[0] : yield { kind: 'target', p, options: l, prompt: 'Dust to Dust: second artifact', src: c.name, cancel: true }; return it.two !== null; },
      *resolve(G, it) { const l = legal(G, 'artifact', it.ctrl, it.name); for (const o of [it.target, it.two]) if (l.includes(o)) exile(G, find(G, o)); } },

    // ---------- damage ----------
    'Chain Lightning': { target: 'any', *resolve(G, it) {
      const c = typeof it.target === 'number' && find(G, it.target), p = c ? c.ctrl : +it.target[1], k = cost('RR'); damage(G, spell(it), it.target, 3);
      if (!plan(G, p, k) || !legal(G, 'any', p, it.name).length || !(yield { kind: 'yesno', p, src: it.name, prompt: 'Pay {R}{R} to copy Chain Lightning?', why: 'relight' })) return;
      pay(G, p, k); const l = legal(G, 'any', p, it.name), you = face(it.ctrl); yield* copySpell(G, { ctrl: p, name: it.name, target: l.includes(you) ? you : l[0], spec: 'any', resolve: it.resolve }, true); log(G, `${P$(G, p)} copies Chain Lightning.`, p);
    } },
    'Psionic Blast': { target: 'any', *resolve(G, it) { damage(G, spell(it), it.target, 4); damage(G, spell(it), face(it.ctrl), 2); } },
    // Each target after the first costs {1} more. The damage is shared evenly, rounded down.
    Fireball: { x: true, target: 'any', extra: it => it.shares ? it.shares.length - 1 : 0,
      *pre(G, p, c, it) {
        it.shares = [[it.target]]; const d = CARDS.Fireball;
        for (;;) {
          const l = legal(G, 'any', p, c.name).filter(t => !it.shares.some(s => s[0] === t)), k = PM.spellCost(G, p, d, it.v, it.x); k.generic += it.shares.length;
          if (!l.length || it.shares.length >= it.x || !plan(G, p, k)) return true;
          const t = yield { kind: 'target', p, options: l, prompt: `Fireball: another target for {1} more, or Done. ${it.x} damage is shared by ${it.shares.length} now`, src: c.name, why: 'more', cancel: 'Done' }; if (t === null || t === undefined) return true; it.shares.push([t]);
        }
      },
      *resolve(G, it) { const all = it.shares && it.shares.length > 1 ? it.shares.map(s => s[0]) : [it.target], l = legal(G, 'any', it.ctrl, it.name), hit = all.filter(t => l.includes(t)), n = Math.floor(it.x / Math.max(1, hit.length)); for (const t of hit) damage(G, spell(it), t, n); } },
    Hurricane: { x: true, *resolve(G, it) { for (const c of creatures(G)) if (kwOf(G, c).includes('flying')) damage(G, spell(it), c.oid, it.x); damage(G, spell(it), 'p0', it.x); damage(G, spell(it), 'p1', it.x); } },
    'Giant Growth': { target: 'creature', *resolve(G, it) { pump(find(G, it.target), 3); } },
  });

  // ---------- creatures ----------
  const hurts = text => [text, function* (G, p, c) { damage(G, from(c), face(p), 1); }];
  UPKEEP['Serendib Efreet'] = hurts('1 damage to you'); UPKEEP['Juzám Djinn'] = hurts('1 damage to you');
  HITS['Sengir Vampire'] = (G, src, target) => { const c = typeof target === 'number' && find(G, target); if (c) c.bled = [...(c.bled || []), src.card.oid]; };
  MOURN['Sengir Vampire'] = (G, o, c, old) => { if (!old.bled || !old.bled.includes(o.oid)) return; const oid = o.oid; trigger(G, o.ctrl, o, 'Put a +1/+1 counter on it', { *resolve() { const x = find(G, oid); if (x) plus(x, 1); } }); };
  DAWN['Erhnam Djinn'] = (G, p, c) => { if (c.ctrl === p) trigger(G, p, c, 'Their creature gains forestwalk until your next upkeep', { target: 'walker', *resolve(G, it) { const x = find(G, it.target); x.vow = [...(x.vow || []), p]; log(G, `${cap(ref(x))} has forestwalk.`, x.ctrl); } }); };
  BONUS['Kird Ape'] = (G, c) => controls(G, c.ctrl, 'Forest') ? [1, 2] : [0, 0];
  DODGE['Argothian Pixies'] = (G, a, b) => is(b, 'Artifact'); WARD['Argothian Pixies'] = (G, c, src) => !!src.card && isCreature(G, src.card) && is(src.card, 'Artifact');
  HITS['Whirling Dervish'] = (G, src, target) => { if (target === face(other(src.ctrl))) src.card.bit = G.turn; };
  ENDS['Whirling Dervish'] = (G, p, c) => { if (c.bit !== G.turn) return; const oid = c.oid; trigger(G, c.ctrl, c, 'Put a +1/+1 counter on it', { *resolve() { const x = find(G, oid); if (x) plus(x, 1); } }); };
  DIES['Su-Chi'] = (G, by, c) => trigger(G, by, c, 'Add {C}{C}{C}{C}', { *resolve() { ink(G, by, 'CCCC'); log(G, `Su-Chi gives ${P$(G, by)} four mana.`, by); } });
  START.Tetravus = c => { c.plus = [3, 3]; }; START['Icatian Javelineers'] = c => { c.counters = 1; };
  DAWN.Tetravus = (G, p, c) => {
    if (c.ctrl !== p) return; const oid = c.oid, kids = () => G.bf.filter(x => x.made === oid);
    if (kids().length) trigger(G, p, c, 'You may turn its Tetravites back into counters', { *resolve() { const x = find(G, oid), l = kids(); if (!x || !l.length) return; const a = yield { kind: 'choose', p, from: l.map(y => y.oid), min: 0, max: l.length, prompt: 'Turn Tetravites back into +1/+1 counters', src: c.name, why: 'gather' }; a.forEach(o => move(G, find(G, o), 'exile')); if (a.length) { plus(x, a.length); log(G, `Tetravus takes back ${a.length} Tetravite${a.length > 1 ? 's' : ''}.`, p); } } });
    if (c.plus && c.plus[0] > 0) trigger(G, p, c, 'You may turn its counters into flying 1/1 Tetravites', { *resolve() { const x = find(G, oid), max = x && x.plus ? x.plus[0] : 0; if (max <= 0) return; const n = yield { kind: 'number', p, min: 0, max, prompt: 'Tetravus: turn how many counters into 1/1 flying Tetravites?', src: c.name, why: 'scatter' }; if (!n) return; plus(x, -n); for (let i = 0; i < n; i++) token(G, p, 'Tetravite Token').made = oid; log(G, `${P$(G, p)} creates ${n} Tetravite${n > 1 ? 's' : ''}.`, p); } });
  };
  LORD.Crusade = (G, o, c) => colorsOf(G, c).includes('W') && isCreature(G, c) && [[], 1, 1];
  const gains = (label, mana, kw) => ({ label, mana, ...free, *resolve(G, it) { const c = find(G, it.oid); if (c) c.gain = [...(c.gain || []), kw]; } }), power = (mana, n = 1, t = 0) => ({ label: `+${n}/+${t} this turn`, mana, ...free, *resolve(G, it) { pump(find(G, it.oid), n, t); } });
  const loses = (label, l) => ({ label, target: 'creature', ...tap, *resolve(G, it) { const c = find(G, it.target); c.lost = [...(c.lost || []), ...l]; } }), WALKS = ['mountainwalk', 'islandwalk', 'swampwalk', 'forestwalk', 'plainswalk'];
  // Sacrifice an artifact as part of the cost. tapping: the creature is tapped too.
  const scrap = tapping => ({ ok: (G, p, c) => (!tapping || ready(G, c)) && artifacts(G, p).length > 0,
    *pre(G, p, c, it) { const l = artifacts(G, p), a = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(x => x.oid), min: 1, max: 1, prompt: 'Sacrifice an artifact', src: c.name, why: 'scrap', cancel: true }; it.sac = a && a[0]; return !!it.sac; },
    *pay(G, p, c, it) { if (tapping) tapIt(G, c); const x = find(G, it.sac); if (x) sacrifice(G, x); } });
  Object.assign(ABIL, {
    'Shivan Dragon': [power('R')], 'Order of Leitbur': [gains('First strike this turn', 'W', 'first strike'), power('WW')], 'Order of the Ebon Hand': [gains('First strike this turn', 'B', 'first strike'), power('BB')], 'Knight of Stromgald': [gains('First strike this turn', 'B', 'first strike'), power('BB')],
    'Icatian Javelineers': [{ label: 'Throw the javelin: 1 damage', ok: (G, p, c) => ready(G, c) && c.counters > 0, *pay(G, p, c) { tapIt(G, c); c.counters--; }, ...burn(1) }],
    'King Suleiman': [{ label: 'Destroy a Djinn or Efreet', ...tap, ...wreck('genie') }], 'Royal Assassin': [{ label: 'Destroy a tapped creature', ...tap, ...wreck('tapped') }],
    'Scavenger Folk': [{ label: 'Sacrifice: destroy an artifact', mana: 'G', ...tapSac, ...wreck('artifact') }],
    Atog: [{ label: 'Sacrifice an artifact: +2/+2', ...scrap(), *resolve(G, it) { pump(find(G, it.oid), 2); } }], 'Sage of Lat-Nam': [{ label: 'Sacrifice an artifact: draw a card', ...scrap(true), *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }],
    // The opponent picks which of their creatures it is.
    Preacher: [{ label: 'Take a creature they choose while this stays tapped', ok: (G, p, c) => ready(G, c) && legal(G, 'theirCreature', p, c.name).length > 0, pay: tap.pay,
      *pre(G, p, c, it) { const l = legal(G, 'theirCreature', p, c.name), q = other(p); it.spec = 'theirCreature'; it.target = l.length === 1 ? l[0] : (yield { kind: 'choose', p: q, from: l, min: 1, max: 1, prompt: `${P$(G, p)} takes one of your creatures. Choose which`, src: c.name, why: 'edict' })[0]; return true; },
      *resolve(G, it) { const x = find(G, it.oid); if (x && x.tapped) { x.hold = it.target; x.holdAt = G.oid++; } } }],
    // ---------- artifacts, enchantments and lands ----------
    // Nobody can flip a card here, so its controller picks the one permanent it lands on.
    'Chaos Orb': [{ label: 'Destroy a permanent you choose, and the Orb', mana: '1', ...tap, *resolve(G, it) {
      const me = find(G, it.oid), l = me ? G.bf.filter(c => !c.token && c !== me) : []; if (!me) return;
      if (l.length) { const [o] = yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Chaos Orb: choose the permanent it lands on', src: it.name, why: 'orbhit' }; destroy(G, find(G, o), it.ctrl); } if (find(G, it.oid)) destroy(G, me, it.ctrl);
    } }],
    'Disrupting Scepter': [{ label: 'A player discards a card', mana: '3', target: 'player', ...tap, ok: (G, p, c) => G.active === p && ready(G, c), *resolve(G, it) { yield* discard(G, +it.target[1], 1, it.name); } }],
    'Jayemdae Tome': [{ label: 'Draw a card', mana: '4', ...tap, *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }], 'Library of Alexandria': [{ label: 'Draw a card', ...tap, ok: (G, p, c) => ready(G, c) && G.p[p].hand.length === 7, *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }],
    "Feldon's Cane": [{ label: 'Exile it: shuffle your graveyard into your library', ok: ready0, *pay(G, p, c) { tapIt(G, c); move(G, c, 'exile'); }, *resolve(G, it) { const P = G.p[it.ctrl]; for (const c of P.gy.slice()) move(G, c, 'lib'); shuffle(G, P.lib); log(G, `${P$(G, it.ctrl)} shuffles their graveyard into their library.`, it.ctrl); } }],
    'Strip Mine': [{ label: 'Sacrifice: destroy a land', ...tapSac, ...wreck('land') }],
    'Maze of Ith': [{ label: 'Untap an attacker: it fights for nothing', target: 'attacker', ...tap, *resolve(G, it) { const c = find(G, it.target); c.tapped = false; c.maze = true; log(G, `${cap(ref(c))} untaps and deals and takes no combat damage this turn.`, it.ctrl); } }],
    Urborg: [loses('A creature loses first strike', ['first strike']), loses('A creature loses swampwalk', ['swampwalk'])], Hammerheim: [loses('A creature loses landwalk', WALKS)],
    Pendelhaven: [{ label: 'A 1/1 creature gets +1/+2', target: 'oneOne', ...tap, *resolve(G, it) { pump(find(G, it.target), 1, 2); } }],
    Deathgrip: [{ label: 'Counter a green spell', mana: 'BB', target: 'greenSpell', ...free, *resolve(G, it) { counter(G, it.target); } }],
    Greed: [{ label: 'Pay 2 life: draw a card', mana: 'B', ok: (G, p) => G.p[p].life >= 2, *pay(G, p) { R.lose(G, p, 2); log(G, `${P$(G, p)} pays 2 life (${G.p[p].life}).`, p); }, *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }],
    'Circle of Protection: Black': [{ label: 'Prevent the next damage from a black source', mana: '1', ...free, *resolve(G, it) {
      const l = [...new Set([...G.stack.filter(s => s !== it && !s.faceDown && CARDS[s.name].colors.includes('B')).map(s => s.name), ...G.bf.filter(c => !c.faceDown && colorsOf(G, c).includes('B')).map(c => c.name)])]; if (!l.length) return log(G, 'There is no black source to choose.', it.ctrl);
      const n = l.length === 1 ? l[0] : yield { kind: 'name', p: it.ctrl, src: it.name, prompt: 'Which black source?', types: l }; G.p[it.ctrl].shields.push(n); log(G, `The next damage from ${n} is prevented.`, it.ctrl); } }],
  });
  function ready0(G, p, c) { return ready(G, c); }

  // ---------- auras ----------
  const onCreature = n => (G, p) => { const l = legal(G, 'creature', p, n); return creatures(G).filter(c => c.name !== 'Tetravite Token' && l.includes(c.oid) || G.bf.some(a => a.on === c.oid && a.name === n)); };
  for (const n of ['Control Magic', 'Spirit Link', 'Paralyze']) AURA[n] = onCreature(n);
  ETB.Paralyze = ['Tap the creature', null, function* (G, it) { const a = find(G, it.oid), c = a && find(G, a.on); if (c) tapIt(G, c); }];
  STUCK.Paralyze = (G, o, c) => o.on === c.oid;
  EACH.Paralyze = ['You may pay {4} to untap the creature', function* (G, p, c) { const x = find(G, c.on); if (x && x.tapped && plan(G, p, cost('4')) && (yield { kind: 'yesno', p, src: c.name, prompt: `Pay {4} to untap ${ref(x)}?`, why: 'wakeup' })) { pay(G, p, cost('4')); x.tapped = false; log(G, `${P$(G, p)} pays {4} and untaps ${ref(x)}.`, p); } }, (G, p, c) => { const x = find(G, c.on); return !!x && x.ctrl === p; }];

  // ---------- upkeeps and draws ----------
  EACH['The Abyss'] = ['Destroy a nonartifact creature of that player, their choice', function* (G, p, c, it) { destroy(G, find(G, it.target), c.ctrl, true); }, null, 'abyss'];
  // A new world enchantment replaces the old one.
  STATE['The Abyss'] = (G, c) => { if (!G.bf.some(o => o !== c && !o.faceDown && type(o.name, 'World') && o.oid > c.oid)) return false; log(G, `${c.name} goes to the graveyard: a newer world took its place.`, c.ctrl); move(G, c, 'gy'); return true; };
  EACH.Karma = ['Damage for each Swamp', function* (G, p, c) { damage(G, from(c), face(p), lands(G, 'Swamp').filter(x => x.ctrl === p).length); }, (G, p) => controls(G, p, 'Swamp')];
  UPKEEP['Ivory Tower'] = ['Gain 1 life for each card over four in hand', function* (G, p) { gain(G, p, G.p[p].hand.length - 4); }, true];
  UPKEEP['Mana Vault'] = ['You may pay {4} to untap it', function* (G, p, c) { if (c.tapped && plan(G, p, cost('4')) && (yield { kind: 'yesno', p, src: c.name, prompt: 'Pay {4} to untap Mana Vault?', why: 'vault' })) { pay(G, p, cost('4')); c.tapped = false; log(G, `${P$(G, p)} pays {4} and untaps Mana Vault.`, p); } }];
  DRAWN['Mana Vault'] = (G, p, c) => { if (c.ctrl === p && c.tapped) trigger(G, p, c, '1 damage to you', { *resolve() { if (c.zone === 'bf' && c.tapped) damage(G, from(c), face(p), 1); } }); };
  DRAWN['Howling Mine'] = (G, p, c) => { if (!c.tapped) trigger(G, c.ctrl, c, `${P$(G, p)} draws another card`, { *resolve() { if (c.zone !== 'bf' || !c.tapped) yield* draw(G, p, 1); } }); };
  // Cards drawn together make one trigger for all of them.
  DRAWS['Underworld Dreams'] = (G, o, p) => {
    if (p === o.ctrl) return; const last = G.trig.find(t => t.oid === o.oid && t.dreams === p); if (last) { last.n++; last.text = `${last.n} damage to ${P$(G, p)}`; return; }
    trigger(G, o.ctrl, o, `1 damage to ${P$(G, p)}`, { oid: o.oid, dreams: p, n: 1, *resolve(G, it) { for (let i = 0; i < it.n; i++) damage(G, from(o), face(p), 1); } });
  };
  const flux = (G, p, c) => { if (c.ctrl !== p || !is(c, 'Artifact')) return; for (const o of G.bf) if (o.name === 'Energy Flux') { const oid = c.oid; trigger(G, p, c, 'Energy Flux: pay {2} or sacrifice it', { *resolve() { const x = find(G, oid); if (x) yield* R.payOrSac(G, p, x, cost('2'), '{2}'); } }); } };
  // Energy Flux gives every artifact an upkeep of its own.
  for (const [n, d] of Object.entries(CARDS)) if (d.types.includes('Artifact') || n === 'Copy Artifact') { const own = DAWN[n]; DAWN[n] = own ? (G, p, c) => { own(G, p, c); flux(G, p, c); } : flux; }
  DAWN["Mishra's Factory"] = flux;

  // ---------- other permanents ----------
  ENTERS['Copy Artifact'] = function* (G, c, p) {
    const l = G.bf.filter(x => is(x, 'Artifact') && !x.faceDown && x.name !== "Mishra's Factory"); if (!l.length) return {};
    const [o] = yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Copy which artifact?', src: c.name, why: 'copy' }, x = l.find(y => y.oid === o); if (!x) return {};
    log(G, `Copy Artifact enters as ${x.name}.`, p); return { name: x.name, real: c.name };
  };
  MAKES['Fellwar Stone'] = (G, c) => { const s = new Set(); for (const o of G.bf) if (o.ctrl !== c.ctrl && isLand(o)) { if (landSubs(G, o) !== CARDS[o.name].subs) { for (const t of landSubs(G, o)) s.add({ Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' }[t]); continue; } for (const m of CARDS[o.name].mana || []) for (const ch of m.add) if (ch !== 'C' && ch !== 'A') s.add(ch); } return [...s].map(add => ({ add })); };
  ETB.Oubliette = ['Shut a creature away', 'creature', function* (G, it) {
    const me = find(G, it.oid), c = find(G, it.target); if (!me || !c) return; log(G, `${cap(ref(c))} is shut away in Oubliette.`, c.ctrl); if (G.combat) quit(G, c);
    G.out = G.out || []; for (const x of [c, ...G.bf.filter(a => a.on === c.oid)]) { G.bf.splice(G.bf.indexOf(x), 1); G.out.push(x); } c.jail = me.oid; c.tapped = true; me.link = { cards: [{ c, oid: c.oid }] };
  }];
  LEAVE.Oubliette = (G, o) => { for (const c of (G.out || []).filter(c => c.jail === o.oid)) { c.jail = 0; for (const x of [c, ...G.out.filter(a => a.on === c.oid)]) { G.out.splice(G.out.indexOf(x), 1); G.bf.push(x); } log(G, `${cap(ref(c))} comes back, tapped.`, c.ctrl); } };
  STATE['City in a Bottle'] = (G, c) => { const l = G.bf.filter(x => x !== c && !x.token && !x.faceDown && PM.barred(G, x.ctrl, x.real || x.name) && (x.real || x.name) !== c.name); l.forEach(x => sacrifice(G, x)); return l.length > 0; };
})(typeof window !== 'undefined' ? window : globalThis);
