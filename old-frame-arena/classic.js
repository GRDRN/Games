// What the Classic Legacy cards do (Alpha to Rise of the Eldrazi). Like alliances.js, this fills the engine's tables, card by card.
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, pt, isCreature, isLand, isBasic, creatures, legal, plan, cost, other, subsOf, colorsOf, base, ready, card, nameOf, onBf } = PM;
  const { SPELL, ETB, ABIL, ALT, LORD, SIZE, BONUS, WEAR, GAINS, LEAVE, DIES, ENTERS, AURA, START, HITS, MAKES, TARGETS, CASTS, HALT, ATTACKS, MARCH, UPKEEP, GRAVE, ENDS, DAWN, DRAWN, GUARD, MILLED, WAKES, JOINS, CARRIES, BANS } = R;
  const { is, log, ref, cap, move, enter, trigger, token, sacrifice, destroy, destroyAll, draw, mill, lose, gain, damage, discard, toss, shuffle, search, toHand, showHand, pickCreature, counter, counterTax, later, tapIt, pay, payOrSac, discardOrSac, landSubs, controls, wreck, burn, sac, tap, tapSac, backOnTop, isPerm, stripped, costs, discardCost, hasCard, sacCost, raise, takeFrom, wake, pickColor, COLOR } = R;
  const P$ = (G, p) => G.names[p], face = p => 'p' + p, free = { ok: () => true, *pay() { } }, has = (c, t) => CARDS[c.name].types.includes(t), creatureCard = c => has(c, 'Creature');
  const pump = (c, p, t = p) => { if (c) { c.boost = (c.boost || 0) + p; c.tough = (c.tough || 0) + t; } };
  const ink = (G, p, s) => { const P = G.p[p]; P.pool = P.pool.slice(); for (const ch of s) P.pool[R.slot(ch)]++; };
  const spell = it => ({ name: it.name, ctrl: it.ctrl }), from = c => ({ name: c.name, ctrl: c.ctrl, card: c });
  const bounce = (G, c) => { if (!c) return; log(G, `${cap(ref(c))} returns to ${P$(G, c.owner)}'s hand.`, c.owner); move(G, c, 'hand'); };
  const payLife = (G, p, n) => { if (!n) return; lose(G, p, n); log(G, `${P$(G, p)} loses ${n} life (${G.p[p].life}).`, p); };
  const merfolk = (G, c) => subsOf(G, c).includes('Merfolk'), merCard = c => CARDS[c.name].subs.includes('Merfolk'), equipment = d => d.subs.includes('Equipment');
  const say = l => l.map(c => c.name).join(', ');

  // ---------- targets ----------
  const cast = f => G => PM.spells(G).filter(s => !s.faceDown && f(s, CARDS[s.name])).map(s => s.sid), inPlay = (G, f) => G.bf.filter(f).map(c => c.oid);
  Object.assign(TARGETS, {
    myCreature: (G, p) => creatures(G, p).map(c => c.oid), noncreatureSpell: cast((s, d) => !d.types.includes('Creature')), twoSpell: cast(s => s.mv === 2),
    verdant: G => creatures(G).filter(c => /[GW]/.test(colorsOf(G, c))).map(c => c.oid), theirArtOrEnch: (G, p) => inPlay(G, c => c.ctrl !== p && (is(c, 'Artifact') || is(c, 'Enchantment'))),
    myGyArtifact: (G, p) => G.p[p].gy.filter(c => has(c, 'Artifact')).map(c => c.oid),
    shackled: (G, p) => creatures(G).filter(c => pt(G, c)[0] <= G.bf.filter(l => l.ctrl === p && isLand(l) && landSubs(G, l).includes('Island')).length).map(c => c.oid),
  });

  // ---------- library and hand ----------
  // Put cards from your hand on top of your library.
  function* tuck(G, p, n, src) {
    const H = G.p[p].hand; n = Math.min(n, H.length); if (!n) return;
    const a = H.length === n ? H.map(c => c.oid) : yield { kind: 'choose', p, from: H.map(c => c.oid), min: n, max: n, prompt: `Put ${n === 1 ? 'a card' : 'two cards'} from your hand on top of your library`, src, why: 'tuck' };
    yield* backOnTop(G, p, a.map(o => H.find(c => c.oid === o)), src); log(G, `${P$(G, p)} puts ${n} card${n > 1 ? 's' : ''} on top.`, p);
  }
  function* brainstorm(G, it) { yield* draw(G, it.ctrl, 3); yield* tuck(G, it.ctrl, 2, it.name); }
  function* scry2(G, p, src) {
    const l = G.p[p].lib.slice(0, 2); if (!l.length) return;
    const a = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: l.length, prompt: `Scry 2: ${say(l)}. Pick the cards to put on the bottom`, src, why: 'scry' }, keep = l.filter(c => !a.includes(c.oid));
    for (const o of a) move(G, l.find(c => c.oid === o), 'lib', 'bottom'); if (a.length) log(G, `${P$(G, p)} puts ${a.length} card${a.length > 1 ? 's' : ''} on the bottom.`, p); if (keep.length > 1) yield* backOnTop(G, p, keep, src);
  }
  // Find a basic land for a player who may do so.
  function* basicFor(G, p, src, tapped) {
    const c = yield* search(G, p, d => d.types.includes('Basic'), 'You may find a basic land', src, 'fetch'); log(G, c ? `${P$(G, p)} finds ${c.name}.` : `${P$(G, p)} finds nothing.`, p); if (c) yield* enter(G, c, p, { tapped }); shuffle(G, G.p[p].lib);
  }

  Object.assign(R, { scry2, basicFor });

  Object.assign(SPELL, {
    // ---------- burn ----------
    'Lightning Helix': { target: 'any', *resolve(G, it) { damage(G, spell(it), it.target, 3); gain(G, it.ctrl, 3); } },
    'Lava Spike': { ...burn(3), target: 'face' }, 'Rift Bolt': burn(3), 'Flame Jab': burn(1), Grapeshot: burn(1),
    'Magma Jet': { target: 'any', *resolve(G, it) { damage(G, spell(it), it.target, 2); yield* scry2(G, it.ctrl, it.name); } },
    'Flame Rift': { *resolve(G, it) { for (const p of [0, 1]) damage(G, spell(it), face(p), 4); } },
    'Price of Progress': { *resolve(G, it) { for (const p of [0, 1]) damage(G, spell(it), face(p), 2 * G.bf.filter(c => c.ctrl === p && isLand(c) && !isBasic(c)).length); } },
    'Smash to Smithereens': { target: 'artifact', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl; destroy(G, c, it.ctrl); damage(G, spell(it), face(p), 3); } },
    // Pick X targets, then discard that many cards.
    Firestorm: { target: 'any', ok: (G, p) => G.p[p].hand.length > 1,
      *pre(G, p, c, it) {
        const most = Math.min(G.p[p].hand.length - 1, legal(G, 'any', p, c.name).length), x = most === 1 ? 1 : yield { kind: 'number', p, min: 1, max: most, prompt: 'Firestorm: how many targets? You discard that many cards and deal that much damage to each', src: c.name, why: 'storm', cancel: true }; if (!x) return false;
        it.x = x; it.shares = [[it.target]];
        while (it.shares.length < x) { const l = legal(G, 'any', p, c.name).filter(t => !it.shares.some(s => s[0] === t)), t = yield { kind: 'target', p, options: l, prompt: `Firestorm: target ${it.shares.length + 1} of ${x}`, src: c.name, why: 'more', cancel: true }; if (t === null || t === undefined) return false; it.shares.push([t]); }
        const H = G.p[p].hand.filter(y => y !== c); it.paid = H.length === x ? H.map(y => y.oid) : yield { kind: 'choose', p, from: H.map(y => y.oid), min: x, max: x, prompt: `Discard ${x} card${x > 1 ? 's' : ''} for Firestorm`, src: c.name, why: 'fuel', cancel: true }; return !!it.paid;
      },
      *pay(G, p, c, it) { const l = it.paid.map(o => card(G, o)); log(G, `${P$(G, p)} discards ${say(l)}.`, p); l.forEach(y => toss(G, p, y, c.name)); },
      *resolve(G, it) { const l = legal(G, 'any', it.ctrl, it.name); for (const [t] of it.shares) if (l.includes(t)) damage(G, spell(it), t, it.x); } },

    // ---------- removal ----------
    'Path to Exile': { target: 'creature', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl; log(G, `${cap(ref(c))} is exiled.`, p); move(G, c, 'exile'); yield* basicFor(G, p, it.name, true); } },
    'Krosan Grip': wreck('artOrEnch'), 'Ancient Grudge': wreck('artifact'), Deathmark: wreck('verdant'), Darkblast: { target: 'creature', *resolve(G, it) { pump(find(G, it.target), -1); } },
    Meltdown: { x: true, *resolve(G, it) { destroyAll(G, G.bf.filter(c => is(c, 'Artifact') && base(c).mv <= it.x), it.ctrl); } },
    Submerge: { target: 'creature', *resolve(G, it) { const c = find(G, it.target); log(G, `${cap(ref(c))} goes on top of ${P$(G, c.owner)}'s library.`, c.owner); move(G, c, 'lib').known = true; } },
    'Echoing Truth': { target: 'nonland', *resolve(G, it) { const c = find(G, it.target); for (const x of c.faceDown ? [c] : G.bf.filter(y => !y.faceDown && y.name === c.name)) bounce(G, x); } },
    'Warren Weirding': { target: 'player', *resolve(G, it) {
      const p = +it.target[1], o = yield* pickCreature(G, p, it.name, 'edict'); if (!o) return; const c = find(G, o), goblin = PM.isGoblin(G, c); sacrifice(G, c);
      if (goblin) { for (let i = 0; i < 2; i++) token(G, p, 'Goblin Rogue Token').gain = ['haste']; log(G, `${P$(G, p)} creates two 1/1 Goblin Rogues.`, p); }
    } },
    'Threads of Disloyalty': {},

    // ---------- counterspells ----------
    'Spell Pierce': { target: 'noncreatureSpell', *resolve(G, it) { yield* counterTax(G, it, 2); } }, 'Spell Snare': { target: 'twoSpell', *resolve(G, it) { counter(G, it.target); } }, Dispel: { target: 'instantSpell', *resolve(G, it) { counter(G, it.target); } },
    'Cryptic Command': (() => {
      const stop = (G, it) => { if (G.stack.some(s => s.sid === it.target)) counter(G, it.target); }, back = (G, o) => { if (legal(G, 'permanent', G.now.ctrl, 'Cryptic Command').includes(o)) bounce(G, find(G, o)); }, freeze = (G, it) => { creatures(G, other(it.ctrl)).forEach(c => tapIt(G, c)); log(G, `${P$(G, other(it.ctrl))}'s creatures are tapped.`, it.ctrl); };
      return { modes: [
        { label: 'Counter a spell and draw a card', target: 'spell', *resolve(G, it) { stop(G, it); yield* draw(G, it.ctrl, 1); } },
        { label: 'Counter a spell and return a permanent', target: 'spell', two: true, *resolve(G, it) { stop(G, it); back(G, it.two); } },
        { label: 'Counter a spell and tap their creatures', target: 'spell', *resolve(G, it) { stop(G, it); freeze(G, it); } },
        { label: 'Return a permanent and draw a card', target: 'permanent', *resolve(G, it) { back(G, it.target); yield* draw(G, it.ctrl, 1); } },
        { label: 'Return a permanent and tap their creatures', target: 'permanent', *resolve(G, it) { back(G, it.target); freeze(G, it); } },
        { label: 'Tap their creatures and draw a card', *resolve(G, it) { freeze(G, it); yield* draw(G, it.ctrl, 1); } },
      ],
      *pre(G, p, c, it) { if (it.mode !== 1) return true; const l = legal(G, 'permanent', p, c.name); if (!l.length) return false; it.two = yield { kind: 'target', p, options: l, prompt: 'Cryptic Command: return which permanent?', src: c.name, why: 'back', cancel: true }; it.spec = 'anything'; return it.two !== null; } };
    })(),

    // ---------- discard ----------
    Thoughtseize: { target: 'player', *resolve(G, it) { const c = yield* takeFrom(G, it, c => !has(c, 'Land')); if (c) { log(G, `${P$(G, c.owner)} discards ${c.name}.`, c.owner); toss(G, c.owner, c); } payLife(G, it.ctrl, 2); } },
    Silence: { *resolve(G, it) { const p = other(it.ctrl); G.p[p].chant = true; log(G, `${P$(G, p)} can't cast spells this turn.`, p); } },

    // ---------- cards and mana ----------
    Brainstorm: { resolve: brainstorm },
    Ponder: { *resolve(G, it) {
      const p = it.ctrl, l = G.p[p].lib.slice(0, 3);
      if (l.length) { const k = yield { kind: 'mode', p, options: ['Put them back in any order', 'Shuffle your library'], show: l.map(c => c.oid), prompt: `Ponder sees ${say(l)}`, src: it.name, why: 'portent' }; if (k) { shuffle(G, G.p[p].lib); log(G, `${P$(G, p)} shuffles.`, p); } else yield* backOnTop(G, p, l, it.name); }
      yield* draw(G, p, 1);
    } },
    'Ad Nauseam': { *resolve(G, it) {
      const p = it.ctrl, P = G.p[p]; for (let n = 0; P.lib.length; n++) {
        if (n && !(yield { kind: 'yesno', p, src: it.name, prompt: `You are at ${P.life} life with ${P.hand.length} cards in hand. Reveal another card?`, why: 'nauseam' })) return;
        const c = P.lib[0], mv = CARDS[c.name].mv; move(G, c, 'hand').known = true; if (mv) lose(G, p, mv); log(G, `${P$(G, p)} reveals ${c.name}${mv ? ` and loses ${mv} life (${P.life})` : ''}.`, p);
      }
    } },
    'Burning Wish': { *resolve(G, it) {
      const p = it.ctrl, l = R.outside(G, p, d => d.types.includes('Sorcery')); it.exiles = true;
      const [o] = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: `Take a sorcery from your sideboard${G.ms ? ' or from exile' : ''}`, src: it.name, why: 'wish', sorted: true } : [];
      R.wished(G, p, l.find(x => x.oid === o));
    } },
    'Infernal Tutor': { *resolve(G, it) {
      const p = it.ctrl, P = G.p[p]; if (!P.hand.length) { const c = yield* search(G, p, () => true, 'You have no cards in hand: find any card', it.name, 'tutor'); if (c) move(G, c, 'hand'); log(G, `${P$(G, p)} finds ${c ? 'a card' : 'nothing'}.`, p); return shuffle(G, P.lib); }
      const [o] = P.hand.length === 1 ? [P.hand[0].oid] : yield { kind: 'choose', p, from: P.hand.map(c => c.oid), min: 1, max: 1, prompt: 'Reveal a card, then find another with the same name', src: it.name, why: 'twin' }, c = P.hand.find(x => x.oid === o); c.known = true; log(G, `${P$(G, p)} reveals ${c.name}.`, p);
      yield* toHand(G, p, d => d.name === c.name, `Find another ${c.name}`, it.name, 'tutor');
    } },
    'Empty the Warrens': { *resolve(G, it) { for (let i = 0; i < 2; i++) token(G, it.ctrl, 'Goblin Token'); log(G, `${P$(G, it.ctrl)} creates two 1/1 Goblins.`, it.ctrl); } },
    'Tendrils of Agony': { target: 'player', *resolve(G, it) { payLife(G, +it.target[1], 2); gain(G, it.ctrl, 2); } },
    'Rite of Flame': { *resolve(G, it) { const n = 2 + G.p.reduce((s, P) => s + P.gy.filter(c => c.name === it.name).length, 0); ink(G, it.ctrl, 'R'.repeat(n)); log(G, `${P$(G, it.ctrl)} adds ${n} red mana.`, it.ctrl); } },
    'Diminishing Returns': { *resolve(G, it) {
      for (const P of G.p) { for (const c of [...P.hand, ...P.gy]) move(G, c, 'lib'); shuffle(G, P.lib); } log(G, 'Hands and graveyards are shuffled into the libraries.'); G.p[it.ctrl].lib.slice(0, 10).forEach(c => move(G, c, 'exile')); log(G, `${P$(G, it.ctrl)} exiles ten cards.`, it.ctrl);
      for (const p of [G.active, other(G.active)]) { const n = yield { kind: 'number', p, min: 0, max: 7, prompt: 'Diminishing Returns: draw how many cards?', src: it.name, why: 'upto' }; if (n) yield* draw(G, p, n); }
    } },
    Breakthrough: { x: true, *resolve(G, it) { const p = it.ctrl; yield* draw(G, p, 4); yield* discard(G, p, Math.max(0, G.p[p].hand.length - it.x), it.name); } },
    Gamble: { *resolve(G, it) {
      const p = it.ctrl, P = G.p[p], c = yield* search(G, p, () => true, 'Find a card. Then you discard a card at random', it.name, 'gamble'); if (c) move(G, c, 'hand'); log(G, `${P$(G, p)} finds ${c ? 'a card' : 'nothing'}.`, p);
      const x = P.hand[Math.floor(G.rand() * P.hand.length)]; if (x) { log(G, `${P$(G, p)} discards ${x.name} at random.`, p); toss(G, p, x); } shuffle(G, P.lib);
    } },
    'Life from the Loam': { *pre(G, p, c, it) { const l = G.p[p].gy.filter(x => has(x, 'Land')); it.cards = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: Math.min(3, l.length), prompt: 'Choose up to three lands to return', src: c.name, why: 'loam', cancel: true } : []; return !!it.cards; },
      *resolve(G, it) { const l = G.p[it.ctrl].gy.filter(c => it.cards.includes(c.oid)); l.forEach(c => move(G, c, 'hand')); log(G, l.length ? `${P$(G, it.ctrl)} returns ${say(l)}.` : 'No lands are returned.', it.ctrl); } },
    'Dread Return': { target: 'myGyCreature', *resolve(G, it) { yield* raise(G, it.target, it.ctrl); } },

    // ---------- permanents with choices as they are cast ----------
    'Chalice of the Void': { x: true },
    // X here is the number of different colors spent, which is how many counters it gets.
    'Engineered Explosives': { *pre(G, p, c, it) {
      const sets = ['']; for (const ch of 'WUBRG') sets.push(...sets.map(s => s + ch)); const top = ['']; for (const s of sets.sort((a, b) => a.length - b.length)) if (s && top.length === s.length) { const k = PM.spellCost(G, p, CARDS[c.name], 'normal', s.length); for (const ch of s) { k.need['WUBRG'.indexOf(ch)]++; k.generic--; } if (k.generic >= 0 && plan(G, p, k)) top.push(s); }
      const x = top.length === 1 ? 0 : yield { kind: 'number', p, min: 0, max: top.length - 1, prompt: 'Engineered Explosives: pay how many different colors? It gets that many counters', src: c.name, why: 'sun', cancel: true }; if (x === null || x === undefined) return false; it.x = x; it.inks = top[x]; return true; } },
    'Silvergill Adept': { extra: it => it.fee || 0, ok: (G, p, c) => G.p[p].hand.some(x => x !== c && merCard(x)) || !!plan(G, p, (k => ({ ...k, generic: k.generic + 3 }))(PM.spellCost(G, p, CARDS[c.name], 'normal'))),
      *pre(G, p, c, it) { const l = G.p[p].hand.filter(x => x !== c && merCard(x)); const a = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Reveal a Merfolk card, or pick none and pay {3} more', src: c.name, why: 'reveal', cancel: true } : []; if (!a) return false; const x = l.find(y => y.oid === a[0]); if (x) { x.known = true; log(G, `${P$(G, p)} reveals ${x.name}.`, p); } else it.fee = 3; return true; } },
  });
  ALT.Submerge = { label: 'Cast it free: they have a Forest', ok: (G, p) => controls(G, other(p), 'Forest') && controls(G, p, 'Island'), *pay() { } };

  // ---------- creatures ----------
  const kinds = G => { const s = new Set(); for (const P of G.p) for (const c of P.gy) for (const t of CARDS[c.name].types) if (t !== 'Basic' && t !== 'Legendary' && t !== 'World' && t !== 'Snow') s.add(t); return s.size; };
  SIZE.Tarmogoyf = G => { const n = kinds(G); return [n, n + 1]; };
  SIZE['Coralhelm Commander'] = (G, c) => c.counters >= 4 ? [4, 4] : c.counters >= 2 ? [3, 3] : [2, 2]; GAINS['Coralhelm Commander'] = (G, c) => c.counters >= 2 ? ['flying'] : [];
  LORD['Coralhelm Commander'] = (G, o, c) => o.counters >= 4 && o !== c && o.ctrl === c.ctrl && merfolk(G, c) && [[], 1, 1];
  LORD['Lord of Atlantis'] = (G, o, c) => o !== c && merfolk(G, c) && [['islandwalk'], 1, 1]; LORD['Merrow Reejerey'] = (G, o, c) => o !== c && o.ctrl === c.ctrl && merfolk(G, c) && [[], 1, 1];
  BONUS['Knight of the Reliquary'] = (G, c) => { const n = G.p[c.ctrl].gy.filter(x => has(x, 'Land')).length; return [n, n]; };
  BONUS['Wild Nacatl'] = (G, c) => { const n = controls(G, c.ctrl, 'Mountain') + controls(G, c.ctrl, 'Plains'); return [n, n]; };
  MARCH['Noble Hierarch'] = MARCH['Qasali Pridemage'] = (G, c, att) => { if (c.ctrl !== G.active || att.length !== 1) return; const [o] = att; trigger(G, c.ctrl, c, 'Exalted: the attacker gets +1/+1', { *resolve() { pump(find(G, o), 1); } }); };
  // Lifelink is part of the damage itself.
  HITS['Rhox War Monk'] = (G, src, target, n) => gain(G, src.ctrl, n);
  HITS['Trygon Predator'] = (G, src, target, n, fight) => { if (!fight || typeof target !== 'string') return; trigger(G, src.ctrl, src.card, 'You may destroy an artifact or enchantment they control', { target: 'theirArtOrEnch', *resolve(G, it) { if (yield { kind: 'yesno', p: it.ctrl, src: it.name, prompt: `Destroy ${nameOf(G, it.target)}?`, about: it.target }) destroy(G, find(G, it.target), it.ctrl); } }); };
  HITS['Stinkweed Imp'] = (G, src, target, n, fight) => { const c = fight && typeof target === 'number' && find(G, target); if (c && isCreature(G, c)) trigger(G, src.ctrl, src.card, `Destroy ${ref(c)}`, { *resolve(G, it) { const x = find(G, target); if (x) destroy(G, x, it.ctrl); } }); };
  ATTACKS['Goblin Guide'] = (G, p, c) => { const q = other(p); trigger(G, p, c, `${P$(G, q)} reveals their top card and keeps it if it is a land`, { *resolve() { const x = G.p[q].lib[0]; if (!x) return; log(G, `${P$(G, q)} reveals ${x.name}.`, q); x.known = true; if (has(x, 'Land')) { move(G, x, 'hand').known = true; log(G, `${P$(G, q)} takes ${x.name}.`, q); } } }); };
  UPKEEP['Dark Confidant'] = ['Take your top card and lose life equal to its mana value', function* (G, p) { const c = G.p[p].lib[0]; if (!c) return; move(G, c, 'hand').known = true; const n = CARDS[c.name].mv; if (n) lose(G, p, n); log(G, `${P$(G, p)} reveals ${c.name}${n ? ` and loses ${n} life (${G.p[p].life})` : ''}.`, p); }, true];
  UPKEEP['Razormane Masticore'] = ['Sacrifice it unless you discard a card', discardOrSac];
  DRAWN['Razormane Masticore'] = (G, p, c) => { if (c.ctrl === p) trigger(G, p, c, 'You may deal 3 damage to a creature', { target: 'creature', *resolve(G, it) { if (yield { kind: 'yesno', p, src: c.name, prompt: `Deal 3 damage to ${nameOf(G, it.target)}?`, about: it.target }) damage(G, from(c), it.target, 3); } }); };
  START['Keldon Marauders'] = c => { c.counters = 2; };
  UPKEEP['Keldon Marauders'] = ['Vanishing: remove a time counter', function* (G, p, c) { if (c.counters > 0) c.counters--; if (c.counters) log(G, `Keldon Marauders have ${c.counters} time counter left.`, p); else sacrifice(G, c); }];
  LEAVE['Keldon Marauders'] = (G, c) => trigger(G, c.ctrl, c, '1 damage to a player', { target: 'face', *resolve(G, it) { damage(G, spell(it), it.target, 1); } });
  const fade = n => (G, p, c) => { const oid = c.oid; trigger(G, c.ctrl, c, `Sacrifice ${n}`, { *resolve() { const x = find(G, oid); if (x) sacrifice(G, x); } }); };
  ENDS['Hellspark Elemental'] = fade('Hellspark Elemental'); ENDS.Ichorid = fade('Ichorid');
  GRAVE.Ichorid = ['You may exile another black creature card to return it', function* (G, p, c) {
    const l = G.p[p].gy.filter(x => x !== c && creatureCard(x) && CARDS[x.name].colors.includes('B')); if (!l.length) return;
    const [o] = yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Exile a black creature card to return Ichorid to the battlefield?', src: c.name, why: 'ichorid' }, x = l.find(y => y.oid === o); if (!x) return;
    log(G, `${P$(G, p)} exiles ${x.name}.`, p); move(G, x, 'exile'); yield* raise(G, c.oid, p);
  }, null, (G, p, c) => G.p[p].gy.some(x => x !== c && creatureCard(x) && CARDS[x.name].colors.includes('B'))];
  ENTERS['Golgari Grave-Troll'] = function* (G, c, p) { const n = G.p[p].gy.filter(creatureCard).length; return { plus: [n, n] }; };
  DIES['Golgari Thug'] = (G, by, c) => trigger(G, by, c, 'Put a creature card from your graveyard on top of your library', { target: 'myGyCreature', *resolve(G, it) { const x = card(G, it.target); log(G, `${x.name} goes on top of ${P$(G, by)}'s library.`, by); move(G, x, 'lib').known = true; } });
  DIES['Mogg War Marshal'] = (G, by, c) => trigger(G, by, c, 'Create a 1/1 Goblin', { *resolve() { token(G, by, 'Goblin Token'); log(G, `${P$(G, by)} creates a 1/1 Goblin.`, by); } });
  MILLED.Narcomoeba = (G, c) => { const oid = c.oid, p = c.owner; trigger(G, p, c, 'You may put it onto the battlefield', { *resolve() { if (c.zone === 'gy' && c.oid === oid && (yield { kind: 'yesno', p, src: c.name, prompt: 'Put Narcomoeba onto the battlefield?', why: 'draw' })) yield* raise(G, oid, p); } }); };
  WAKES['Bridge from Below'] = (G, b, dead) => {
    const p = b.owner, oid = b.oid, here = () => b.zone === 'gy' && b.oid === oid;
    if (dead.owner !== p) trigger(G, p, b, 'Exile Bridge from Below', { *resolve() { if (here()) { move(G, b, 'exile'); log(G, 'Bridge from Below is exiled.', p); } } });
    else if (!dead.token) trigger(G, p, b, 'Create a 2/2 Zombie', { *resolve() { if (here()) { token(G, p, 'Zombie Token'); log(G, `${P$(G, p)} creates a 2/2 Zombie.`, p); } } });
  };
  ENTERS['Iona, Shield of Emeria'] = function* (G, c, p) { return { named: COLOR[yield pickColor(p, c.name, 'iona')] }; };
  BANS['Iona, Shield of Emeria'] = (G, o, p, d) => p !== o.ctrl && !!o.named && d.colors.includes('WUBRG'[COLOR.indexOf(o.named)]);
  BANS['Gaddock Teeg'] = (G, o, p, d) => !d.types.includes('Creature') && (d.mv >= 4 || d.cost.includes('X'));
  BANS['Ethersworn Canonist'] = (G, o, p, d) => (G.p[p].plain || 0) > 0 && !d.types.includes('Artifact');
  Object.assign(ETB, {
    'Stoneforge Mystic': ['You may search for an Equipment', null, function* (G, it) { yield* toHand(G, it.ctrl, equipment, 'Find an Equipment card', it.name, 'tutor'); }],
    'Vendilion Clique': ["Look at a player's hand", 'player', function* (G, it) {
      const p = +it.target[1]; showHand(G, p, it); const l = G.p[p].hand.filter(c => !has(c, 'Land')); if (!l.length) return;
      const [o] = yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'You may put one of these on the bottom of the library. Its owner then draws a card', src: it.name, why: 'clique', about: it.target }, c = l.find(x => x.oid === o); if (!c) return;
      log(G, `${P$(G, p)} puts ${c.name} on the bottom.`, p); move(G, c, 'lib', 'bottom'); yield* draw(G, p, 1);
    }],
    'Sower of Temptation': ['Take a creature while this stays on the battlefield', 'creature', function* (G, it) { const me = find(G, it.oid); if (me) { me.grip = it.target; me.gripAt = G.oid++; me.gripBy = it.ctrl; } }],
    'Keldon Marauders': ['1 damage to a player', 'face', function* (G, it) { damage(G, { name: it.name, ctrl: it.ctrl }, it.target, 1); }],
    'Mogg War Marshal': ['Create a 1/1 Goblin', null, function* (G, it) { token(G, it.ctrl, 'Goblin Token'); log(G, `${P$(G, it.ctrl)} creates a 1/1 Goblin.`, it.ctrl); }],
    'Tin Street Hooligan': ['Destroy an artifact', 'artifact', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }, (G, c, k) => k === 'tint'],
    'Silvergill Adept': ['Draw a card', null, function* (G, it) { yield* draw(G, it.ctrl, 1); }],
    'Sphinx of Lost Truths': ['Draw three cards', null, function* (G, it) { yield* draw(G, it.ctrl, 3); if (!it.kicked) yield* discard(G, it.ctrl, 3, it.name); }],
    "Ancestor's Chosen": ['Gain 1 life for each card in your graveyard', null, function* (G, it) { gain(G, it.ctrl, G.p[it.ctrl].gy.length); }],
    'Angel of Despair': ['Destroy a permanent', 'permanent', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }],
    // ---------- artifacts and lands that do something as they enter ----------
    'Chrome Mox': ['You may exile a card from your hand for its colors', null, function* (G, it) {
      const p = it.ctrl, me = find(G, it.oid), l = G.p[p].hand.filter(c => !has(c, 'Land') && !has(c, 'Artifact')); if (!me || !l.length) return;
      const [o] = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'Exile a card. Chrome Mox makes mana of its colors', src: it.name, why: 'imprint' }, c = l.find(x => x.oid === o); if (!c) return;
      move(G, c, 'exile'); me.link = { cards: [{ c, oid: c.oid }], ink: CARDS[c.name].colors }; log(G, `${P$(G, p)} exiles ${c.name} with Chrome Mox.`, p);
    }],
    'Glacial Chasm': ['Sacrifice a land', null, function* (G, it) { const l = G.bf.filter(c => c.ctrl === it.ctrl && isLand(c)); if (!l.length) return; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Sacrifice a land', src: it.name, why: 'bowl' }; sacrifice(G, find(G, o)); }, (G, c) => !stripped(G, c)],
  });
  MAKES['Chrome Mox'] = (G, c) => c.link && c.link.ink ? [...c.link.ink].map(add => ({ add })) : [];

  // ---------- activated abilities ----------
  const REGEN = function* (G, it) { const c = find(G, it.oid); if (c) { c.regen++; log(G, `${cap(ref(c))} will regenerate the next time it would be destroyed this turn.`, it.ctrl); } };
  const equip = mana => ({ label: 'Equip', mana, slow: true, target: 'myCreature', ...free, *resolve(G, it) { const a = find(G, it.oid), c = find(G, it.target); if (a && c) { a.on = c.oid; log(G, `${a.name} is attached to ${ref(c)}.`, it.ctrl); } } });
  const charge = o => ({ ok: (G, p, c) => c.counters > 0, *pay(G, p, c) { c.counters--; }, ...o });
  const loyal = (n, o) => ({ label: `${n > 0 ? '+' : ''}${n}: ${o.label}`, slow: true, loyal: n, target: o.target, ok: (G, p, c) => !(c.used || []).includes('loyal') && c.counters + n >= 0, *pay(G, p, c) { c.counters += n; c.used = [...(c.used || []), 'loyal']; }, resolve: o.resolve });
  const lands = (G, p, f = () => true) => G.bf.filter(c => c.ctrl === p && isLand(c) && f(c));
  const scrap = (G, p) => G.bf.filter(c => c.ctrl === p && !c.token && is(c, 'Artifact'));
  const crack = { *pay(G, p, c, it) { it.x = c.counters; sacrifice(G, c); } };
  Object.assign(ABIL, {
    'Qasali Pridemage': [{ label: 'Sacrifice: destroy artifact or enchantment', mana: '1', ...sac, ...wreck('artOrEnch') }],
    'Knight of the Reliquary': [{ label: 'Sacrifice a Forest or Plains: find a land', ok: (G, p, c) => ready(G, c) && lands(G, p, l => landSubs(G, l).some(s => s === 'Forest' || s === 'Plains')).length > 0, pre: costs({ from: (G, p) => lands(G, p, l => landSubs(G, l).some(s => s === 'Forest' || s === 'Plains')), prompt: 'Sacrifice a Forest or Plains', why: 'bowl', then: () => { } }).pre, *pay(G, p, c, it) { tapIt(G, c); const l = find(G, it.paid[0]); if (l) sacrifice(G, l); },
      *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, d => d.types.includes('Land'), 'Find a land', it.name, 'reliquary'); log(G, c ? `${P$(G, p)} finds ${c.name}.` : `${P$(G, p)} finds nothing.`, p); if (c) yield* enter(G, c, p); shuffle(G, G.p[p].lib); } }],
    "Sensei's Divining Top": [{ label: 'Look at your top three cards and put them back in any order', mana: '1', ...free, *resolve(G, it) { const l = G.p[it.ctrl].lib.slice(0, 3); if (l.length > 1) yield* backOnTop(G, it.ctrl, l, it.name); } },
      { label: 'Tap: draw a card, then this goes on top of your library', ...tap, *resolve(G, it) { yield* draw(G, it.ctrl, 1); const c = find(G, it.oid); if (c) { move(G, c, 'lib').known = true; log(G, "Sensei's Divining Top goes on top of the library.", it.ctrl); } } }],
    'Horizon Canopy': [{ label: 'Sacrifice: draw a card', mana: '1', skipSelf: true, ...tapSac, *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }],
    'Stoneforge Mystic': [{ label: 'Put an Equipment from your hand onto the battlefield', mana: '1W', ...tap, *resolve(G, it) {
      const p = it.ctrl, l = G.p[p].hand.filter(c => equipment(CARDS[c.name])); if (!l.length) return; const [o] = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'Put an Equipment onto the battlefield', src: it.name, why: 'lackey' }, c = l.find(x => x.oid === o); if (c) { log(G, `${P$(G, p)} puts ${c.name} onto the battlefield.`, p); yield* enter(G, c, p); } } }],
    "Umezawa's Jitte": [equip('2'), charge({ label: 'Remove a counter: the wearer gets +2/+2', *resolve(G, it) { const a = find(G, it.oid) || it.src, c = find(G, it.wearer); pump(find(G, a.on) || c, 2); }, *pre(G, p, c, it) { it.wearer = c.on; return true; } }),
      charge({ label: 'Remove a counter: a creature gets -1/-1', target: 'creature', *resolve(G, it) { pump(find(G, it.target), -1); } }), charge({ label: 'Remove a counter: gain 2 life', *resolve(G, it) { gain(G, it.ctrl, 2); } })],
    'Sword of Fire and Ice': [equip('2')], 'Sword of Light and Shadow': [equip('2')], 'Sword of the Meek': [equip('2')],
    'Jace, the Mind Sculptor': [
      loyal(2, { label: "look at a player's top card, maybe put it on the bottom", target: 'player', *resolve(G, it) { const q = +it.target[1], c = G.p[q].lib[0]; if (!c) return; const [o] = yield { kind: 'choose', p: it.ctrl, from: [c.oid], min: 0, max: 1, prompt: `${P$(G, q)}'s top card: ${c.name}. Pick it to put it on the bottom, or keep it`, src: it.name, why: 'fateseal', about: it.target }; if (o !== undefined) move(G, c, 'lib', 'bottom'); log(G, `${P$(G, it.ctrl)} ${o === undefined ? 'leaves' : 'moves'} the top card of ${P$(G, q)}'s library${o === undefined ? '' : ' to the bottom'}.`, it.ctrl); } }),
      loyal(0, { label: 'draw three, put two back', resolve: brainstorm }),
      loyal(-1, { label: 'return a creature to its owner', target: 'creature', *resolve(G, it) { bounce(G, find(G, it.target)); } }),
      loyal(-12, { label: "exile a player's library", target: 'player', *resolve(G, it) { const q = +it.target[1], P = G.p[q]; for (const c of P.lib.slice()) move(G, c, 'exile'); for (const c of P.hand.slice()) move(G, c, 'lib'); shuffle(G, P.lib); log(G, `${P$(G, q)}'s library is exiled, and their hand becomes the library.`, q); } })],
    'Thopter Foundry': [{ label: 'Sacrifice an artifact: a 1/1 flying Thopter and 1 life', mana: '1', ok: (G, p) => scrap(G, p).length > 0, ...costs({ from: scrap, prompt: 'Sacrifice a nontoken artifact', why: 'scrap', then: (G, c) => { if (c && c.zone === 'bf') sacrifice(G, c); } }), *resolve(G, it) { token(G, it.ctrl, 'Thopter Token'); log(G, `${P$(G, it.ctrl)} creates a 1/1 Thopter.`, it.ctrl); gain(G, it.ctrl, 1); } }],
    'Academy Ruins': [{ label: 'Put an artifact from your graveyard on top of your library', mana: '1U', skipSelf: true, target: 'myGyArtifact', ...tap, *resolve(G, it) { const c = card(G, it.target); log(G, `${c.name} goes on top of the library.`, it.ctrl); move(G, c, 'lib').known = true; } }],
    'Meloku the Clouded Mirror': [{ label: 'Return a land to hand: a 1/1 flying Illusion', mana: '1', ok: (G, p) => lands(G, p).length > 0, ...costs({ from: (G, p) => lands(G, p), prompt: 'Return a land to your hand', why: 'back', then: (G, c) => bounce(G, c) }), *resolve(G, it) { token(G, it.ctrl, 'Illusion Token'); log(G, `${P$(G, it.ctrl)} creates a 1/1 Illusion.`, it.ctrl); } }],
    'Vedalken Shackles': [{ label: 'Take a creature with power up to your Islands while this stays tapped', mana: '2', target: 'shackled', ...tap, *resolve(G, it) { const x = find(G, it.oid); if (x && x.tapped) { x.hold = it.target; x.holdAt = G.oid++; } } }],
    'Grim Monolith': [{ label: 'Untap it', mana: '4', ok: (G, p, c) => c.tapped, *pay() { }, *resolve(G, it) { const c = find(G, it.oid); if (c) c.tapped = false; } }],
    'Hellspark Elemental': [{ label: 'Unearth: it comes back with haste this turn', from: 'gy', slow: true, mana: '1R', ...free, *resolve(G, it) { const c = yield* raise(G, it.oid, it.ctrl, { haste: true }); if (!c) return; c.ghost = true; const oid = c.oid; later(G, { at: 'end', ctrl: it.ctrl, src: c, text: 'Exile it', *resolve() { const x = find(G, oid); if (x) { log(G, `${x.name} is exiled.`, x.ctrl); move(G, x, 'exile'); } } }); } }],
    // Suspend 1: it waits in exile until your next upkeep, then is cast for free.
    'Rift Bolt': [{ label: 'Suspend for {R}: cast it free next upkeep', from: 'hand', now: true, mana: 'R', ok: (G, p, c) => R.sorcerySpeed(G, p) && !G.p[p].chant && !G.p[p].abeyance && !PM.barred(G, p, c.name), *pay() { }, *resolve(G, it) {
      const p = it.ctrl, c = it.src; move(G, c, 'exile'); c.counters = 1; const oid = c.oid;
      later(G, { at: 'upkeep', on: p, ctrl: p, src: c, text: 'Remove its last time counter and cast it free', *resolve() { if (c.zone !== 'exile' || c.oid !== oid) return; c.counters = 0; if (!G.p[p].chant && !PM.barred(G, p, c.name)) yield* PM._t.perform(G, p, { k: 'cast', c: oid, v: 'gift' }); } });
    } }],
    'Relic of Progenitus': [{ label: 'A player exiles a card from their graveyard', target: 'player', ...tap, *resolve(G, it) { const p = +it.target[1], l = G.p[p].gy; if (!l.length) return; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Exile a card from your graveyard', src: it.name, why: 'relic' }, c = l.find(x => x.oid === o); log(G, `${P$(G, p)} exiles ${c.name}.`, p); move(G, c, 'exile'); } },
      { label: 'Exile this: exile all graveyards, draw a card', mana: '1', ok: () => true, *pay(G, p, c) { move(G, c, 'exile'); }, *resolve(G, it) { for (const P of G.p) for (const c of P.gy.slice()) move(G, c, 'exile'); log(G, 'All graveyards are exiled.', it.ctrl); yield* draw(G, it.ctrl, 1); } }],
    'Engineered Explosives': [{ label: 'Sacrifice: destroy everything but lands with that mana value', mana: '2', ok: () => true, ...crack, *resolve(G, it) { destroyAll(G, G.bf.filter(c => !isLand(c) && base(c).mv === it.x), it.ctrl); } }],
    'Ghost Quarter': [{ label: 'Sacrifice: destroy a land; its owner may find a basic', target: 'land', ...tapSac, *resolve(G, it) { const c = find(G, it.target), p = c.ctrl; destroy(G, c, it.ctrl); yield* basicFor(G, p, it.name); } }],
    'Aether Vial': [{ label: 'Put a creature of that mana value onto the battlefield', ...tap, *resolve(G, it) {
      const p = it.ctrl, a = find(G, it.oid) || it.src, n = a.zone === 'bf' ? a.counters : it.x, l = G.p[p].hand.filter(c => creatureCard(c) && CARDS[c.name].mv === n); if (!l.length) return log(G, `${P$(G, p)} puts nothing onto the battlefield.`, p);
      const [o] = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: `Put a creature with mana value ${n} onto the battlefield`, src: it.name, why: 'lackey' }, c = l.find(x => x.oid === o); if (c) { log(G, `${P$(G, p)} puts ${c.name} onto the battlefield.`, p); yield* enter(G, c, p); } }, *pay(G, p, c, it) { it.x = c.counters; tapIt(G, c); } }],
    'Coralhelm Commander': [{ label: 'Level up', slow: true, mana: '1', ...free, *resolve(G, it) { const c = find(G, it.oid); if (c) { c.counters++; log(G, `Coralhelm Commander is level ${c.counters}.`, it.ctrl); } } }],
    Cursecatcher: [{ label: 'Sacrifice: counter an instant or sorcery unless they pay {1}', target: 'instOrSorc', ...sac, *resolve(G, it) { yield* counterTax(G, it, 1); } }],
    'Tireless Tribe': [{ label: 'Discard a card: +0/+4', ok: hasCard(), ...discardCost(null, 'Discard a card'), *resolve(G, it) { pump(find(G, it.oid), 0, 4); } }],
    'Golgari Grave-Troll': [{ label: 'Remove a +1/+1 counter: regenerate', regen: true, mana: '1', ok: (G, p, c) => !!c.plus && c.plus[0] > 0, *pay(G, p, c) { c.plus = [c.plus[0] - 1, c.plus[1] - 1]; }, resolve: REGEN }],
    Mutavault: [{ ...wake('Becomes a 2/2 creature of every type this turn', '1', [2, 2], R.PM_TYPES(), '', []) }],
  });

  // ---------- Equipment ----------
  WEAR['Sword of Fire and Ice'] = WEAR['Sword of Light and Shadow'] = () => [2, 2]; WEAR['Sword of the Meek'] = () => [1, 2]; GUARD['Sword of Fire and Ice'] = 'RU'; GUARD['Sword of Light and Shadow'] = 'WB';
  // The Jitte charges once for each round of combat damage, however many creatures its wearer hits.
  CARRIES["Umezawa's Jitte"] = (G, a) => { const key = 'jitte' + a.oid; if (G.batch) { if (G.batch.has(key)) return; G.batch.add(key); } const oid = a.oid; trigger(G, a.ctrl, a, 'Put two charge counters on it', { *resolve() { const x = find(G, oid); if (x) { x.counters += 2; log(G, `Umezawa's Jitte has ${x.counters} counters.`, x.ctrl); } } }); };
  CARRIES['Sword of Fire and Ice'] = (G, a, src, target) => { if (typeof target === 'string') trigger(G, a.ctrl, a, '2 damage, and draw a card', { target: 'any', always: true, *resolve(G, it) { if (it.target && legal(G, 'any', it.ctrl, it.name).includes(it.target)) damage(G, { name: it.name, ctrl: it.ctrl, card: a }, it.target, 2); yield* draw(G, it.ctrl, 1); } }); };
  CARRIES['Sword of Light and Shadow'] = (G, a, src, target) => { if (typeof target === 'string') trigger(G, a.ctrl, a, 'Gain 3 life and maybe take back a creature card', { target: 'myGyCreature', always: true, *resolve(G, it) { gain(G, it.ctrl, 3); const c = it.target && card(G, it.target); if (c && c.zone === 'gy' && (yield { kind: 'yesno', p: it.ctrl, src: it.name, prompt: `Return ${c.name} to your hand?`, why: 'draw' })) bounce(G, c); } }); };
  JOINS['Sword of the Meek'] = (G, a, c) => { if (a.owner !== c.ctrl || !isCreature(G, c) || pt(G, c).join() !== '1,1') return; const oid = a.oid, on = c.oid, p = a.owner; trigger(G, p, a, `You may return it attached to ${ref(c)}`, { *resolve() { if (a.zone !== 'gy' || a.oid !== oid || !(yield { kind: 'yesno', p, src: a.name, prompt: 'Return Sword of the Meek to the battlefield?', why: 'breath' })) return; log(G, 'Sword of the Meek returns to the battlefield.', p); yield* enter(G, a, p, { on: find(G, on) ? on : null }); } }); };

  // ---------- other permanents ----------
  CASTS.Counterbalance = (G, c, it) => { if (it.ctrl === c.ctrl) return; const p = c.ctrl; trigger(G, p, c, `You may reveal your top card to counter ${it.name}`, { about: it.sid, *resolve() {
    const x = G.p[p].lib[0]; if (!x || !G.stack.some(s => s.sid === it.sid) || !(yield { kind: 'yesno', p, src: c.name, prompt: `Reveal your top card? ${it.name} is countered if that card's mana value is ${it.mv}.`, why: 'balance', about: it.sid })) return;
    x.known = true; log(G, `${P$(G, p)} reveals ${x.name}.`, p); if (CARDS[x.name].mv === it.mv) counter(G, it.sid); } }); };
  START['Chalice of the Void'] = START['Engineered Explosives'] = c => { c.counters = c.x || 0; };
  CASTS['Chalice of the Void'] = (G, c, it) => { if (it.mv === c.counters) trigger(G, c.ctrl, c, `Counter ${it.name}`, { *resolve() { counter(G, it.sid); } }); };
  CASTS['Merrow Reejerey'] = (G, c, it) => { if (it.ctrl !== c.ctrl || it.faceDown || !CARDS[it.name].subs.includes('Merfolk')) return; const p = c.ctrl; trigger(G, p, c, 'You may tap or untap a permanent', { target: 'permanent', *resolve(G, t) { const x = find(G, t.target), k = yield { kind: 'mode', p, options: [`Tap ${ref(x)}`, `Untap ${ref(x)}`, 'Neither'], prompt: `Merrow Reejerey: tap or untap ${ref(x)}?`, src: c.name, why: 'twist', about: t.target }; if (k === 0) tapIt(G, x); else if (k === 1) x.tapped = false; } }); };
  AURA['Threads of Disloyalty'] = (G, p) => { const l = legal(G, 'creature', p, 'Threads of Disloyalty'); return creatures(G).filter(c => base(c).mv <= 2 && (l.includes(c.oid) || G.bf.some(a => a.on === c.oid && a.name === 'Threads of Disloyalty'))); };
  ENTERS['Pithing Needle'] = function* (G, c, p) { return { named: yield { kind: 'name', p, src: c.name, prompt: 'Pithing Needle: choose a card name. Its abilities stop working, except for mana', why: 'needle' } }; };
  UPKEEP['Aether Vial'] = ['You may add a charge counter', function* (G, p, c) { if (yield { kind: 'yesno', p, src: c.name, prompt: `Put a charge counter on Aether Vial? It has ${c.counters}.`, why: 'vial', about: c.oid }) { c.counters++; log(G, `Aether Vial has ${c.counters} counter${c.counters > 1 ? 's' : ''}.`, p); } }];
  const mineOnly = f => (G, p, c) => { if (c.ctrl === p) f(G, p, c); };
  ENDS.Manabond = mineOnly((G, p, c) => trigger(G, p, c, 'You may put every land from your hand onto the battlefield, then discard your hand', { *resolve() {
    const H = G.p[p].hand; if (!H.length || !(yield { kind: 'yesno', p, src: c.name, prompt: `Put your ${H.filter(x => has(x, 'Land')).length} lands onto the battlefield and discard the rest of your hand?`, why: 'manabond' })) return;
    log(G, `${P$(G, p)} reveals ${say(H)}.`, p); for (const x of H.filter(y => has(y, 'Land'))) yield* enter(G, x, p); const l = H.slice(); if (l.length) log(G, `${P$(G, p)} discards ${say(l)}.`, p); l.forEach(x => toss(G, p, x));
  } }));
  DAWN['The Tabernacle at Pendrell Vale'] = (G, p, t) => { if (stripped(G, t)) return; for (const c of creatures(G, p)) { const oid = c.oid; trigger(G, p, c, `Pay {1} or ${ref(c)} is destroyed`, { name: t.name, *resolve() {
    const x = find(G, oid); if (!x) return; if (plan(G, p, cost('1')) && (yield { kind: 'yesno', p, src: t.name, prompt: `Pay {1} to keep ${ref(x)}?`, why: 'tabernacle', about: oid })) { pay(G, p, cost('1')); log(G, `${P$(G, p)} pays {1} for ${ref(x)}.`, p); } else destroy(G, x); } }); } };
  UPKEEP['Glacial Chasm'] = ['Cumulative upkeep: pay 2 life for each age counter', function* (G, p, c) { if (stripped(G, c)) return; c.counters++; const n = 2 * c.counters; if (G.p[p].life >= n && (yield { kind: 'yesno', p, src: c.name, prompt: `Pay ${n} life to keep Glacial Chasm? You have ${G.p[p].life}.`, why: 'chasm' })) payLife(G, p, n); else sacrifice(G, c); }];
  HALT['Glacial Chasm'] = (G, o, c) => o.ctrl === c.ctrl && !stripped(G, o);
})(typeof window !== 'undefined' ? window : globalThis);
