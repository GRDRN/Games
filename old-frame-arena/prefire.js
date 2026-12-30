// What the cards that only PreFIRE Modern uses do (Eighth Edition to Ravnica Allegiance). Like modern.js, this fills the engine's tables, card by card.
// Emblems, Hardened Scales' extra counters, Rest in Peace, Damping Sphere's mana, spectacle and mana for creature spells live in engine.js.
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, pt, isCreature, isLand, isBasic, creatures, legal, plan, cost, other, subsOf, colorsOf, base, ready, card, nameOf } = PM;
  const { SPELL, ETB, ABIL, ALT, LORD, SIZE, BONUS, GAINS, LEAVE, DIES, ENTERS, SEES, START, MAKES, TARGETS, CASTS, TAX, STAY, ATTACKS, JOINS, SECOND, SELF, SWELLS, EMBLEM, FRAY } = R;
  const { is, log, ref, cap, move, enter, trigger, sacrifice, destroy, draw, mill, lose, gain, damage, discard, toss, shuffle, search, toHand, showHand, counter, counterTax, copySpell, later, tapIt, pay, poison, landSubs, wreck, burn, wipe, sac, tap, tapSac, stripped, costs, discardCost, sacCost, raise, takeFrom, pickColor, bounce, scry, basicFor, grow, turn, loyal, together, make, sift, symbols } = R;
  const P$ = (G, p) => G.names[p], free = { ok: () => true, *pay() { } }, has = (c, t) => CARDS[c.name].types.includes(t), creatureCard = c => has(c, 'Creature'), landCard = c => has(c, 'Land'), fast = n => /Instant|Sorcery/.test(CARDS[n].type);
  const pump = (c, p, t = p) => { if (c) { c.boost = (c.boost || 0) + p; c.tough = (c.tough || 0) + t; } }, grant = (c, ...k) => { if (c) c.gain = [...(c.gain || []), ...k]; }, counters = c => c.plus && c.plus[0] > 0 ? c.plus[0] : 0;
  const ink = (G, p, s) => { const P = G.p[p]; P.pool = P.pool.slice(); for (const ch of s) P.pool[R.slot(ch)]++; }, spell = it => ({ name: it.name, ctrl: it.ctrl }), from = c => ({ name: c.name, ctrl: c.ctrl, card: c }), face = p => 'p' + p;
  const mine = (G, p, f) => G.bf.filter(c => c.ctrl === p && f(c)), say = l => l.map(c => c.name).join(', '), mv = c => c.faceDown ? 0 : base(c).mv, huge = (G, p) => creatures(G, p).some(c => pt(G, c)[0] >= 4), human = (G, c) => isCreature(G, c) && subsOf(G, c).includes('Human'), spirit = (G, c) => isCreature(G, c) && subsOf(G, c).includes('Spirit');
  const exile = (G, c) => { log(G, `${cap(ref(c))} is exiled.`, c.ctrl); move(G, c, 'exile'); }, payLife = (G, p, n) => { lose(G, p, n); log(G, `${P$(G, p)} loses ${n} life (${G.p[p].life}).`, p); };
  const may = (G, it, text, why) => ({ kind: 'yesno', p: it.ctrl, src: it.name, prompt: text, about: it.target, ...(why ? { why } : {}) });
  // Put a permanent into its owner's library, n cards from the top.
  const tuck = (G, c, n) => { const o = c.owner, t = c.token; log(G, `${cap(ref(c))} goes into ${P$(G, o)}'s library.`, o); move(G, c, 'lib'); if (t) return; const l = G.p[o].lib, [x] = l.splice(l.indexOf(c), 1); l.splice(Math.min(n, l.length), 0, x); };
  // Cast a card without paying its mana cost, if that can be done and its owner wants to.
  function* freely(G, p, c, src) {
    const oid = c.oid, S = SPELL[c.name] || {}; if (landCard(c) || PM.barred(G, p, c.name) || G.p[p].chant || S.target && !legal(G, S.target, p, c.name).length || S.ok && !S.ok(G, p, c) || S.modes && !S.modes.some(m => (!m.ok || m.ok(G, p, c)) && (!m.target || legal(G, m.target, p, c.name).length) && (!m.aims || m.aims.every(s => legal(G, s, p, c.name).length)))) { log(G, `${c.name} can't be cast now.`, p); return false; }
    return !!(yield { kind: 'yesno', p, src, prompt: `Cast ${c.name} for free?`, why: 'freely', about: oid }) && (yield* PM._t.perform(G, p, { k: 'cast', c: oid, v: 'gift' }));
  }
  // Pay at the beginning of your next upkeep or lose the game.
  const pact = (mana, words) => (G, it) => { const p = it.ctrl; later(G, { at: 'upkeep', on: p, after: G.active === p ? G.turn : 0, ctrl: p, src: { name: it.name }, text: `Pay ${words} or lose the game`, *resolve() {
    const k = cost(mana); if (plan(G, p, k) && (yield { kind: 'yesno', p, src: it.name, prompt: `Pay ${words} for ${it.name}? If you don't, you lose the game.`, why: 'pact' })) { pay(G, p, k); log(G, `${P$(G, p)} pays for ${it.name}.`, p); } else G.p[p].out = `${P$(G, p)} didn't pay for ${it.name}.`; } }); };
  // Divide damage among targets, one after the other. first: a target chosen already.
  function* divide(G, p, src, spec, total, first, cancel) {
    const out = []; let left = total, t = first;
    for (;;) {
      const all = legal(G, spec, p, src).filter(o => !out.some(s => s[0] === o)); if (t === undefined) { if (!all.length) return out; t = all.length === 1 ? all[0] : yield { kind: 'target', p, options: all, prompt: `${src}: who takes ${out.length ? `the other ${left}` : left} damage?`, src, why: 'more', cancel }; if (t === null) return null; }
      const l = all.filter(o => o !== t), n = !l.length || left === 1 ? left : yield { kind: 'number', p, min: 1, max: left, prompt: `${src}: damage to ${nameOf(G, t)}`, src, about: t, why: 'share', cancel };
      if (n === null) return null; out.push([t, n]); left -= n; if (!left) return out; t = undefined;
    }
  }
  const dealt = (G, it, src, spec) => { const l = legal(G, spec, it.ctrl, it.name); for (const [o, n] of it.shares || []) if (l.includes(o)) damage(G, src, o, n); };

  // ---------- targets ----------
  const cast = f => G => PM.spells(G).filter(s => f(s, s.faceDown ? null : CARDS[s.name])).map(s => s.sid), inPlay = (G, f) => G.bf.filter(f).map(c => c.oid), body = f => (G, p) => creatures(G).filter(c => f(G, c, p)).map(c => c.oid);
  Object.assign(TARGETS, {
    colorlessSpell: cast((s, d) => !d || !(s.ink || d.colors)), bigSpell: cast(s => s.mv >= 4), smallSpell: cast(s => (s.mv || 0) <= 4), theirNonbasic: (G, p) => inPlay(G, c => c.ctrl !== p && isLand(c) && !isBasic(c)), theirNonland: (G, p) => inPlay(G, c => c.ctrl !== p && !isLand(c)),
    blackOrRed: G => inPlay(G, c => /[BR]/.test(colorsOf(G, c))), gyNonbasic: G => G.p.flatMap(P => P.gy.filter(c => !isBasic(c)).map(c => c.oid)), spirit: body((G, c) => spirit(G, c)), otherSphere: G => inPlay(G, c => !isLand(c) && (c.faceDown || c.name !== 'Detention Sphere')),
    counted: G => [...inPlay(G, c => kinds(G, c).length), ...[0, 1].filter(p => G.p[p].poison > 0).map(p => 'p' + p)], theirBody: (G, p) => inPlay(G, c => c.ctrl !== p && (isCreature(G, c) || R.walks(G, c.oid))),
  });

  // ---------- counters ----------
  // The kinds of counters on a permanent, each with how to add one more.
  const kinds = (G, c) => [...(c.plus && c.plus[0] > 0 ? [['+1/+1', () => grow(G, c)]] : []), ...(c.plus && c.plus[0] < 0 ? [['-1/-1', () => R.shrink(G, c, 1)]] : []), ...(c.counters > 0 && !c.faceDown ? [[has(c, 'Planeswalker') ? 'loyalty' : 'its own', () => { c.counters++; }]] : []), ...(c.fate ? [['fate', () => { c.fate++; }]] : [])];
  const swellX = c => { if (c.x) c.plus = [c.x, c.x]; };
  START['Hangarback Walker'] = START['Walking Ballista'] = swellX; START['Arcbound Worker'] = START['Arcbound Ravager']; DIES['Arcbound Worker'] = DIES['Arcbound Ravager'];
  SPELL['Hangarback Walker'] = SPELL['Walking Ballista'] = { x: true };
  START['Thing in the Ice'] = c => { c.counters = 4; }; START.Shriekhorn = c => { c.counters = 3; };
  DIES['Hangarback Walker'] = (G, by, c, old) => { const n = old.plus && old.plus[0] > 0 ? old.plus[0] : 0; if (n) trigger(G, by, c, `Create ${n} flying Thopter${n > 1 ? 's' : ''}`, { *resolve() { make(G, by, n, 'Colorless Thopter Token', n > 1 ? `${n} Thopters` : 'a Thopter'); } }); };
  SWELLS['Animation Module'] = (G, o, c) => { if (c.ctrl !== o.ctrl) return; const p = o.ctrl; trigger(G, p, o, 'You may pay {1} to create a 1/1 Servo', { *resolve() { const k = cost('1'); if (plan(G, p, k) && (yield { kind: 'yesno', p, src: o.name, prompt: 'Pay {1} to create a 1/1 Servo?', why: 'servo' })) { pay(G, p, k); make(G, p, 1, 'Servo Token', 'a 1/1 Servo'); } } }); };
  Object.assign(ABIL, {
    'Hangarback Walker': [{ label: 'Put a +1/+1 counter on it', mana: '1', ...tap, *resolve(G, it) { grow(G, find(G, it.oid)); } }],
    'Walking Ballista': [{ label: 'Put a +1/+1 counter on it', mana: '4', ...free, *resolve(G, it) { grow(G, find(G, it.oid)); } }, { label: 'Remove a +1/+1 counter: 1 damage', target: 'any', ok: (G, p, c) => counters(c) > 0, *pay(G, p, c) { grow(G, c, -1); }, *resolve(G, it) { const me = find(G, it.oid); damage(G, me ? from(me) : spell(it), it.target, 1); } }],
    'Animation Module': [{ label: 'One more counter of a kind it has', mana: '3', target: 'counted', ...tap, *resolve(G, it) { if (typeof it.target === 'string') return poison(G, +it.target[1], 1); const c = find(G, it.target), l = kinds(G, c); if (!l.length) return; const i = l.length === 1 ? 0 : yield { kind: 'mode', p: it.ctrl, options: l.map(x => x[0]), prompt: 'Which kind of counter?', src: it.name, why: 'counterkind' }; l[i][1](); log(G, `${cap(ref(c))} gets another counter.`, it.ctrl); } }],
    'Throne of Geth': [{ label: 'Sacrifice an artifact: proliferate', ok: (G, p, c) => ready(G, c), ...(() => { const C = costs({ from: (G, p) => mine(G, p, c => is(c, 'Artifact') && !c.faceDown), prompt: 'Sacrifice an artifact', why: 'ravager', then: (G, c) => { if (c && c.zone === 'bf') sacrifice(G, c); } }); return { pre: C.pre, *pay(G, p, c, it) { tapIt(G, c); yield* C.pay(G, p, c, it); } }; })(), *resolve(G, it) {
      const p = it.ctrl, l = G.bf.filter(c => kinds(G, c).length), a = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: l.length, prompt: 'Proliferate: pick what gets another of each counter it has', src: it.name, why: 'proliferate' } : [];
      for (const o of a) { const c = find(G, o); for (const [, f] of kinds(G, c)) f(); } if (a.length) log(G, `${P$(G, p)} proliferates.`, p); for (const q of [0, 1]) if (G.p[q].poison > 0 && (yield { kind: 'yesno', p, src: it.name, prompt: `One more poison counter for ${P$(G, q)}?`, why: q === p ? 'no' : 'venom' })) poison(G, q, 1); } }],
    'Welding Jar': [{ label: 'Sacrifice: regenerate an artifact', regen: true, target: 'artifact', ...sac, *resolve(G, it) { const c = find(G, it.target); c.regen++; log(G, `${cap(ref(c))} will regenerate the next time it would be destroyed this turn.`, it.ctrl); } }],
    'Evolutionary Leap': [{ label: 'Sacrifice a creature: find your next creature', mana: 'G', ...sacCost(null, 'a creature', 'fodder'), *resolve(G, it) { const p = it.ctrl, seen = []; let hit = null; for (const x of G.p[p].lib) { if (creatureCard(x)) { hit = x; break; } seen.push(x); } log(G, `${P$(G, p)} reveals ${say([...seen, hit].filter(Boolean)) || 'nothing'}.`, p); if (hit) move(G, hit, 'hand').known = true; shuffle(G, seen); for (const x of seen) move(G, x, 'lib', 'bottom'); } }],
    Shriekhorn: [{ label: 'A player mills two cards', target: 'player', ok: (G, p, c) => ready(G, c) && c.counters > 0, *pay(G, p, c) { tapIt(G, c); c.counters--; }, *resolve(G, it) { mill(G, +it.target[1], 2); } }],
  });

  // ---------- burn, removal and discard ----------
  const axe = discardCost(null, 'Discard a card for Lightning Axe'), alone = (G, p, c) => G.p[p].hand.some(x => x !== c), fuel = (n, k) => { const C = costs({ from: (G, p, c) => G.p[p].hand.filter(x => x !== c), n, prompt: `Discard ${n === 1 ? 'a card' : 'two cards'}`, why: 'fuel', then: (G, x, p, c) => { log(G, `${P$(G, p)} discards ${x.name} for ${c.name}.`, p); toss(G, p, x, c.name); } }); return { ok: (G, p, c) => G.p[p].hand.filter(x => x !== c).length >= n, pre: C.pre, pay: C.pay, *resolve(G, it) { yield* draw(G, it.ctrl, k); } }; };
  Object.assign(SPELL, {
    'Gut Shot': burn(1), 'Skewer the Critics': burn(3), 'Flame Slash': { ...burn(4), target: 'creature' }, 'Day of Judgment': wipe((G, c) => isCreature(G, c)), 'Supreme Verdict': wipe((G, c) => isCreature(G, c)),
    Abrade: { modes: [{ label: '3 damage to a creature', ...burn(3), target: 'creature' }, { label: 'Destroy an artifact', ...wreck('artifact') }] },
    'Lightning Axe': { ok: (G, p, c) => alone(G, p, c) || !!plan(G, p, cost('5R')), modes: [{ label: 'Discard a card: 5 damage to a creature', target: 'creature', ok: alone, resolve: burn(5).resolve }, { label: 'Pay {5} more: 5 damage to a creature', target: 'creature', cost: '5R', resolve: burn(5).resolve }], *pre(G, p, c, it) { return it.mode ? true : yield* axe.pre(G, p, c, it); }, *pay(G, p, c, it) { if (!it.mode) yield* axe.pay(G, p, c, it); } },
    'Izzet Charm': { modes: [{ label: 'Counter a noncreature spell unless they pay {2}', target: 'noncreatureSpell', *resolve(G, it) { yield* counterTax(G, it, 2); } }, { label: '2 damage to a creature', ...burn(2), target: 'creature' }, { label: 'Draw two cards, then discard two', *resolve(G, it) { yield* draw(G, it.ctrl, 2); yield* discard(G, it.ctrl, 2, it.name); } }] },
    'Searing Blood': { target: 'creature', *resolve(G, it) { const c = find(G, it.target); c.brand = [...(c.brand || []), it.ctrl]; damage(G, spell(it), it.target, 2); } },
    'Fatal Push': { target: 'creature', *resolve(G, it) { const c = find(G, it.target); if (mv(c) <= (G.turn && G.p[it.ctrl].left === G.turn ? 4 : 2)) destroy(G, c, it.ctrl); else log(G, `Fatal Push does nothing: ${ref(c)}'s mana value is too high.`, it.ctrl); } },
    Condemn: { target: 'attacker', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl, n = pt(G, c)[1]; log(G, `${cap(ref(c))} goes to the bottom of ${P$(G, c.owner)}'s library.`, p); move(G, c, 'lib', 'bottom'); gain(G, p, n); } },
    Oust: { target: 'creature', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl; tuck(G, c, 1); gain(G, p, 3); } },
    'Celestial Purge': { target: 'blackOrRed', *resolve(G, it) { exile(G, find(G, it.target)); } }, 'Shattering Blow': { target: 'artifact', *resolve(G, it) { exile(G, find(G, it.target)); } },
    'Unravel the Aether': { target: 'artOrEnch', *resolve(G, it) { const c = find(G, it.target), o = c.owner; log(G, `${cap(ref(c))} is shuffled into ${P$(G, o)}'s library.`, o); move(G, c, 'lib'); shuffle(G, G.p[o].lib); } },
    'Spatial Contortion': { target: 'creature', *resolve(G, it) { pump(find(G, it.target), 3, -3); } },
    'Surgical Extraction': { target: 'gyNonbasic', *resolve(G, it) { const t = card(G, it.target), n = t.name, q = t.owner, P = G.p[q]; showHand(G, q, it); const l = [...P.gy, ...P.hand, ...P.lib].filter(c => c.name === n); l.forEach(c => move(G, c, 'exile')); log(G, `${l.length} ${n} ${l.length > 1 ? 'are' : 'is'} exiled.`, q); shuffle(G, P.lib); } },
    'Ravenous Trap': { target: 'player', *resolve(G, it) { const p = +it.target[1]; log(G, `${P$(G, p)}'s graveyard is exiled.`, p); for (const c of G.p[p].gy.slice()) move(G, c, 'exile'); } },
    Conflagrate: { x: true, cap: (G, p, c, v) => v === 'flash' ? G.p[p].hand.length : 99, target: 'any', *pre(G, p, c, it) {
      if (it.x) { it.shares = yield* divide(G, p, c.name, 'any', it.x, it.target, true); if (!it.shares) return false; }
      if (it.flash && it.x) { const H = G.p[p].hand; it.burn = H.length === it.x ? H.map(x => x.oid) : yield { kind: 'choose', p, from: H.map(x => x.oid), min: it.x, max: it.x, prompt: `Discard ${it.x} card${it.x > 1 ? 's' : ''}`, src: c.name, why: 'fuel', cancel: true }; if (!it.burn) return false; } return true; },
      *pay(G, p, c, it) { for (const o of it.burn || []) { const x = card(G, o); log(G, `${P$(G, p)} discards ${x.name} for Conflagrate.`, p); toss(G, p, x, c.name); } }, *resolve(G, it) { dealt(G, it, spell(it), 'any'); } },
  });
  ALT['Ravenous Trap'] = { label: 'Cast it free', ok: (G, p) => (G.p[other(p)].dumped || 0) >= 3, *pay() { } };
  // Collective Brutality: one, two or all three; each beyond the first costs a discarded card.
  const BRUTE = [['They discard an instant or sorcery', 'opponent', function* (G, it, t) { const c = yield* takeFrom(G, { ...it, target: t }, c => fast(c.name)); if (c) { log(G, `${P$(G, c.owner)} discards ${c.name}.`, c.owner); toss(G, c.owner, c); } }], ['A creature gets -2/-2', 'creature', function* (G, it, t) { pump(find(G, t), -2); }], ['They lose 2 life and you gain 2', 'opponent', function* (G, it, t) { payLife(G, +t[1], 2); gain(G, it.ctrl, 2); }]];
  SPELL['Collective Brutality'] = { modes: [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]].map(l => ({ label: l.map((i, n) => n ? BRUTE[i][0][0].toLowerCase() + BRUTE[i][0].slice(1) : BRUTE[i][0]).join(', and ') + (l.length > 1 ? ` (discard ${l.length === 2 ? 'a card' : 'two cards'})` : ''), aims: l.map(i => BRUTE[i][1]), size: l.length, ok: (G, p, c) => G.p[p].hand.filter(x => x !== c).length >= l.length - 1,
    *resolve(G, it) { for (const [n, i] of l.entries()) { const [s, t] = it.aims[n]; if (legal(G, s, it.ctrl, it.name).includes(t)) yield* BRUTE[i][2](G, it, t); } } })),
    *pre(G, p, c, it) { const n = SPELL[c.name].modes[it.mode].size - 1; return n ? yield* fuel(n).pre(G, p, c, it) : true; }, *pay(G, p, c, it) { if (it.paid) yield* fuel(1).pay(G, p, c, it); } };

  // ---------- counterspells ----------
  Object.assign(SPELL, {
    'Ceremonious Rejection': { target: 'colorlessSpell', *resolve(G, it) { counter(G, it.target); } }, 'Disdainful Stroke': { target: 'bigSpell', *resolve(G, it) { counter(G, it.target); } },
    'Logic Knot': { x: true, target: 'spell', *resolve(G, it) { if (it.x) yield* counterTax(G, it, it.x); } }, 'Stubborn Denial': { target: 'noncreatureSpell', *resolve(G, it) { if (huge(G, it.ctrl)) counter(G, it.target); else yield* counterTax(G, it, 1); } },
  });

  // ---------- cards and mana ----------
  Object.assign(SPELL, {
    'Faithless Looting': { *resolve(G, it) { yield* draw(G, it.ctrl, 2); yield* discard(G, it.ctrl, 2, it.name); } }, 'Tormenting Voice': fuel(1, 2), 'Cathartic Reunion': fuel(2, 3),
    Manamorphose: { *resolve(G, it) { const p = it.ctrl; let s = ''; for (let i = 0; i < 2; i++) s += 'WUBRG'[yield { ...pickColor(p, it.name, 'morphose'), prompt: `Manamorphose: choose the ${i ? 'second' : 'first'} color` }]; ink(G, p, s); log(G, `${P$(G, p)} adds {${s[0]}}{${s[1]}}.`, p); yield* draw(G, p, 1); } },
    'Temur Battle Rage': { target: 'creature', *resolve(G, it) { grant(find(G, it.target), 'double strike', ...(huge(G, it.ctrl) ? ['trample'] : [])); } },
    Farseek: { *resolve(G, it) { yield* landOut(G, it, d => d.subs.some(s => ['Plains', 'Island', 'Swamp', 'Mountain'].includes(s)), 'Find a Plains, Island, Swamp or Mountain'); } },
    'Mwonvuli Acid-Moss': { target: 'land', *resolve(G, it) { destroy(G, find(G, it.target), it.ctrl); yield* landOut(G, it, d => d.subs.includes('Forest'), 'Find a Forest'); } },
    "Summoner's Pact": { *resolve(G, it) { yield* toHand(G, it.ctrl, d => d.types.includes('Creature') && d.colors.includes('G'), 'Find a green creature card', it.name, 'tutor'); pact('2GG', '{2}{G}{G}')(G, it); } },
  });
  function* landOut(G, it, f, prompt) { const p = it.ctrl, c = yield* search(G, p, f, prompt, it.name, 'fetch'); log(G, c ? `${P$(G, p)} finds ${c.name}.` : `${P$(G, p)} finds nothing.`, p); if (c) yield* enter(G, c, p, { tapped: true }); shuffle(G, G.p[p].lib); }
  ABIL["Mishra's Bauble"] = [{ label: "Sacrifice: look at a player's top card, draw next upkeep", target: 'player', ...tapSac, *resolve(G, it) { const p = it.ctrl, q = +it.target[1], c = G.p[q].lib[0]; if (c) yield { kind: 'mode', p, options: ['OK'], prompt: `${P$(G, q)}'s top card is ${c.name}`, src: it.name, why: 'peek' }; later(G, { at: 'upkeep', ctrl: p, src: { name: it.name }, text: 'Draw a card', *resolve() { yield* draw(G, p, 1); } }); } }];
  ABIL['Street Wraith'] = [{ label: 'Cycle: pay 2 life', from: 'hand', ok: (G, p) => G.p[p].life >= 2, *pay(G, p, c) { lose(G, p, 2); log(G, `${P$(G, p)} pays 2 life and cycles ${c.name} (${G.p[p].life}).`, p); toss(G, p, c); }, *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }];
  CASTS['Pyromancer Ascension'] = (G, c, it) => { if (it.ctrl !== c.ctrl || it.faceDown || !fast(it.name)) return; const p = c.ctrl, oid = c.oid; if (G.p[p].gy.some(x => x.name === it.name)) trigger(G, p, c, 'Put a quest counter on it', { *resolve() { const x = find(G, oid); if (x) x.counters++; } });
    if (c.counters >= 2) trigger(G, p, c, `Copy ${it.name}`, { *resolve() { if (G.stack.includes(it) || it.card) yield* copySpell(G, { ...it, flash: false, back: false, delve: null, exiles: false }, it.aims || it.shares || !it.target ? 0 : 1); log(G, `${it.name} is copied.`, p); } }); };

  // ---------- lands ----------
  for (const [n, d] of Object.entries(CARDS)) {
    if (d.fast && !ENTERS[n]) ENTERS[n] = function* (G, c, p) { if (mine(G, p, isLand).length > 2) return { tapped: true }; };
    if (d.basics) ENTERS[n] = function* (G, c, p) { if (mine(G, p, x => isLand(x) && isBasic(x)).length < d.basics) return { tapped: true }; };
  }
  MAKES['Ancient Ziggurat'] = () => [...'wubrg'].map(add => ({ add }));
  ENTERS['Unclaimed Territory'] = function* (G, c, p) { return { named: yield { kind: 'name', p, src: c.name, prompt: 'Unclaimed Territory: choose a creature type', types: R.PM_TYPES(), why: 'cavern' } }; };
  MAKES['Unclaimed Territory'] = (G, c) => [{ add: 'C' }, ...(c.named ? [...'56789'].map(add => ({ add })) : [])];
  ABIL['Field of Ruin'] = [{ label: 'Sacrifice: destroy a nonbasic land; each player finds a basic', mana: '2', skipSelf: true, target: 'theirNonbasic', ...tapSac, *resolve(G, it) { destroy(G, find(G, it.target), it.ctrl); for (const p of [G.active, other(G.active)]) yield* basicFor(G, p, it.name); } }];
  ABIL['Moorland Haunt'] = [{ label: 'Exile a creature card from your graveyard: a 1/1 flying Spirit', mana: 'WU', skipSelf: true, ok: (G, p, c) => ready(G, c) && G.p[p].gy.some(creatureCard), ...(() => { const C = costs({ from: (G, p) => G.p[p].gy.filter(creatureCard), prompt: 'Exile a creature card from your graveyard', why: 'haunt', then: (G, x) => move(G, x, 'exile') }); return { pre: C.pre, *pay(G, p, c, it) { tapIt(G, c); yield* C.pay(G, p, c, it); } }; })(), *resolve(G, it) { make(G, it.ctrl, 1, 'Spirit Token', 'a 1/1 flying Spirit'); } }];
  CASTS['Sanctum of Ugin'] = (G, c, it) => { if (it.ctrl !== c.ctrl || it.faceDown || (it.ink || CARDS[it.name].colors) || it.mv < 7 || stripped(G, c)) return; const p = c.ctrl, oid = c.oid; trigger(G, p, c, 'You may sacrifice it to find a colorless creature card', { *resolve() { const x = find(G, oid); if (!x || !(yield { kind: 'yesno', p, src: c.name, prompt: 'Sacrifice Sanctum of Ugin to find a colorless creature card?', why: 'sanctum' })) return; sacrifice(G, x); yield* toHand(G, p, d => d.types.includes('Creature') && !d.colors, 'Find a colorless creature card', c.name, 'tutor'); } }); };
  TAX['Damping Sphere'] = (G, o, p) => G.p[p].cast || 0; TAX['Thalia, Guardian of Thraben'] = (G, o, p, d) => d.types.includes('Creature') ? 0 : 1;

  // ---------- enchantments, and cards held in exile ----------
  ETB['Rest in Peace'] = ['Exile all graveyards', null, function* (G) { for (const P of G.p) for (const c of P.gy.slice()) move(G, c, 'exile'); log(G, 'All graveyards are exiled.'); }];
  for (const n of ['Detention Sphere', 'Deputy of Detention', 'Kitesail Freebooter', 'Spell Queller']) START[n] = c => { c.link = { cards: [] }; };
  LEAVE['Detention Sphere'] = R.release;
  // Deputy and Freebooter hold cards until they leave, and those come back at once.
  const until = zone => (G, c) => { const l = c.link && c.link.cards; if (l && l.length) G.back = [...(G.back || []), ...l.map(x => [x.c, x.oid, zone])]; };
  LEAVE['Deputy of Detention'] = until('bf'); LEAVE['Kitesail Freebooter'] = until('hand');
  const shut = (G, it, l) => { log(G, `${say(l)} ${l.length > 1 ? 'are' : 'is'} exiled.`, it.ctrl); for (const c of l) { move(G, c, 'exile'); if (!c.token) it.link.cards.push({ c, oid: c.oid }); } }, twins = (G, c, own) => c.faceDown ? [c] : G.bf.filter(x => x === c || !x.faceDown && x.name === c.name && (!own || x.ctrl === c.ctrl && !isLand(x)));
  Object.assign(ETB, {
    'Detention Sphere': ['You may exile a nonland permanent and all others with its name', 'otherSphere', function* (G, it) { const c = find(G, it.target); if (yield may(G, it, `Exile ${ref(c)} and everything else with that name?`, 'jail')) shut(G, it, twins(G, c)); }],
    'Deputy of Detention': ['Exile their nonland permanent and all others with its name until this leaves', 'theirNonland', function* (G, it) { if (find(G, it.oid)) shut(G, it, twins(G, find(G, it.target), true)); }],
    'Kitesail Freebooter': ['They reveal their hand; exile a noncreature, nonland card until this leaves', 'opponent', function* (G, it) { if (!find(G, it.oid)) return void showHand(G, +it.target[1], it); const c = yield* takeFrom(G, it, c => !landCard(c) && !creatureCard(c)); if (c) { log(G, `${c.name} is exiled.`, c.owner); move(G, c, 'exile'); it.link.cards.push({ c, oid: c.oid }); } }],
    'Spell Queller': ['Exile a spell of mana value 4 or less', 'smallSpell', function* (G, it) { const i = G.stack.findIndex(s => s.sid === it.target), s = G.stack[i]; if (!s) return; G.stack.splice(i, 1); log(G, `${s.name} is exiled.`, s.ctrl); if (s.card) { move(G, s.card, 'exile'); it.link.cards.push({ c: s.card, oid: s.card.oid }); } }],
    'Sin Collector': ['They reveal their hand; exile an instant or sorcery from it', 'opponent', function* (G, it) { const c = yield* takeFrom(G, it, c => fast(c.name)); if (c) { log(G, `${c.name} is exiled.`, c.owner); move(G, c, 'exile'); } }],
  });
  LEAVE['Spell Queller'] = (G, c) => { const l = c.link && c.link.cards; if (!l) return; trigger(G, c.ctrl, c, 'The owner of the exiled card may cast it free', { *resolve() { for (const o of l) if (o.c.zone === 'exile' && o.c.oid === o.oid) yield* freely(G, o.c.owner, o.c, c.name); } }); };

  // ---------- creatures ----------
  const back = function* (G, c, p, opts) { const oid = c.oid; if (c.zone === 'gy') yield* raise(G, oid, p, opts); };
  FRAY['Arclight Phoenix'] = (G, p, c) => { const oid = c.oid; if ((G.p[p].bolts || 0) >= 3) trigger(G, p, c, 'Return it to the battlefield', { *resolve() { if (c.oid === oid) yield* back(G, c, p); } }); };
  SIZE['Crackling Drake'] = (G, c) => { const P = G.p[c.owner]; return [[...P.gy, ...P.exile].filter(x => fast(x.name)).length, 4]; };
  CASTS['Thing in the Ice'] = (G, c, it) => { if (it.ctrl !== c.ctrl || it.faceDown || !fast(it.name)) return; const oid = c.oid; trigger(G, c.ctrl, c, 'Remove an ice counter', { *resolve() {
    const x = find(G, oid); if (!x || x.name !== 'Thing in the Ice') return; if (x.counters > 0) x.counters--; if (x.counters) return void log(G, `Thing in the Ice has ${x.counters} ice counter${x.counters > 1 ? 's' : ''} left.`, x.ctrl); turn(G, x, 'Awoken Horror'); if (x.name !== 'Awoken Horror') return;
    trigger(G, x.ctrl, x, "Return all non-Horror creatures to their owners' hands", { *resolve() { for (const y of creatures(G)) if (!subsOf(G, y).includes('Horror')) bounce(G, y); } }); } }); };
  BONUS["Death's Shadow"] = (G, c) => { const n = Math.max(0, G.p[c.ctrl].life); return [-n, -n]; };
  GAINS.Bloodghast = (G, c) => G.p[other(c.ctrl)].life <= 10 ? ['haste'] : []; STAY.Bloodghast = () => true;
  JOINS.Bloodghast = (G, a, c) => { if (!isLand(c) || c.ctrl !== a.owner) return; const p = a.owner, oid = a.oid; trigger(G, p, a, 'You may return it to the battlefield', { *resolve() { if (a.zone === 'gy' && a.oid === oid && (yield { kind: 'yesno', p, src: a.name, prompt: 'Return Bloodghast to the battlefield?', why: 'ghast' })) yield* back(G, a, p); } }); };
  JOINS['Prized Amalgam'] = (G, a, c) => { if (!isCreature(G, c) || !c.risen || c.owner !== a.owner) return; const p = a.owner, oid = a.oid; trigger(G, p, a, 'Return it tapped at the next end step', { *resolve() { later(G, { at: 'end', ctrl: p, src: a, text: 'Return it tapped', *resolve() { if (a.oid === oid) yield* back(G, a, p, { tapped: true }); } }); } }); };
  // Bloodbraid Elf: cascade.
  SELF['Bloodbraid Elf'] = (G, it) => { const p = it.ctrl; trigger(G, p, it.card, 'Cascade', { *resolve() {
    const L = G.p[p].lib, got = []; let hit = null; while (L.length && !hit) { const x = L[0]; move(G, x, 'exile'); got.push(x); if (!landCard(x) && CARDS[x.name].mv < it.mv) hit = x; } if (got.length) log(G, `Cascade exiles ${say(got)}.`, p);
    if (hit) yield* freely(G, p, hit, it.name); const rest = got.filter(x => x.zone === 'exile'); shuffle(G, rest); for (const x of rest) move(G, x, 'lib', 'bottom'); } }); };
  ENTERS['Phantasmal Image'] = function* (G, c, p, tapped) {
    const l = creatures(G).filter(x => !x.faceDown && has(x, 'Creature')); if (!l.length) return {}; const [o] = yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Copy which creature?', src: c.name, why: 'image' }, x = l.find(y => y.oid === o); if (!x) return {};
    log(G, `Phantasmal Image enters as ${x.name}.`, p); const n = x.name, more = ENTERS[n] ? yield* ENTERS[n](G, c, p, tapped) : {}; return more === false ? false : { ...more, name: n, real: 'Phantasmal Image', phantasm: true, kin: ['Illusion'] };
  };
  const joins = (test, text, f) => (G, o, c) => { if (c === o || c.ctrl !== o.ctrl || !test(G, c)) return; const oid = o.oid; trigger(G, o.ctrl, o, text, { *resolve() { f(G, find(G, oid)); } }); };
  SEES['Champion of the Parish'] = SEES["Thalia's Lieutenant"] = joins(human, 'Put a +1/+1 counter on it', grow); SEES['Mausoleum Wanderer'] = joins(spirit, '+1/+1 until end of turn', (G, x) => pump(x, 1));
  SEES['Auriok Champion'] = (G, o, c) => { if (c === o || !isCreature(G, c)) return; const p = o.ctrl; trigger(G, p, o, 'You may gain 1 life', { *resolve() { if (yield { kind: 'yesno', p, src: o.name, prompt: 'Gain 1 life?', why: 'draw' }) gain(G, p, 1); } }); };
  SEES['Tireless Tracker'] = (G, o, c) => { if (isLand(c) && c.ctrl === o.ctrl) trigger(G, o.ctrl, o, 'Investigate: create a Clue', { *resolve() { make(G, o.ctrl, 1, 'Clue Token', 'a Clue'); } }); };
  const clue = (G, o, c) => { if (c.name !== 'Clue Token' || o.ctrl !== c.ctrl) return; const oid = o.oid; trigger(G, o.ctrl, o, 'Put a +1/+1 counter on it', { *resolve() { grow(G, find(G, oid)); } }); }; R.SACKED['Tireless Tracker'] = clue;
  ABIL['Clue Token'] = [{ label: 'Sacrifice: draw a card', mana: '2', ok: () => true, *pay(G, p, c) { sacrifice(G, c); if (G.v < 7) for (const o of PM.onBf(G, 'Tireless Tracker')) clue(G, o, c); }, *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }];
  LORD['Supreme Phantom'] = (G, o, c) => o !== c && o.ctrl === c.ctrl && spirit(G, c) && [[], 1, 1]; LORD['Drogskol Captain'] = (G, o, c) => o !== c && o.ctrl === c.ctrl && spirit(G, c) && [['hexproof'], 1, 1];
  const titan = function* (G, it) { const p = it.ctrl, L = R.reachLib(G, p).filter(landCard), a = L.length ? yield { kind: 'choose', p, from: L.map(c => c.oid), min: 0, max: Math.min(2, L.length), prompt: 'Find up to two lands', src: 'Primeval Titan', why: 'titan', sorted: true } : [], put = L.filter(c => a.includes(c.oid));
    log(G, put.length ? `${P$(G, p)} finds ${say(put)}.` : `${P$(G, p)} finds nothing.`, p); yield* together(G, function* () { for (const c of put) yield* enter(G, c, p, { tapped: true }); }); shuffle(G, G.p[p].lib); };
  Object.assign(ETB, {
    'Crackling Drake': ['Draw a card', null, function* (G, it) { yield* draw(G, it.ctrl, 1); }], Thragtusk: ['Gain 5 life', null, function* (G, it) { gain(G, it.ctrl, 5); }], 'Primeval Titan': ['Find up to two lands', null, titan],
    'Ranger of Eos': ['Find up to two creature cards of mana value 1 or less', null, function* (G, it) { const p = it.ctrl, L = R.reachLib(G, p).filter(c => creatureCard(c) && CARDS[c.name].mv <= 1), a = L.length ? yield { kind: 'choose', p, from: L.map(c => c.oid), min: 0, max: Math.min(2, L.length), prompt: 'Find up to two of these', src: it.name, why: 'ranger', sorted: true } : [], l = L.filter(c => a.includes(c.oid)); log(G, l.length ? `${P$(G, p)} finds ${say(l)}.` : `${P$(G, p)} finds nothing.`, p); for (const c of l) move(G, c, 'hand').known = true; shuffle(G, G.p[p].lib); }],
    Shriekmaw: ['Destroy a creature that is neither black nor an artifact', 'shred', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }], 'Harmonic Sliver': ['Destroy an artifact or enchantment', 'artOrEnch', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }],
    'Reclamation Sage': ['You may destroy an artifact or enchantment', 'artOrEnch', function* (G, it) { if (yield may(G, it, `Destroy ${nameOf(G, it.target)}?`, 'sage')) destroy(G, find(G, it.target), it.ctrl); }],
    'Entomber Exarch': ['Return a creature card to your hand, or make them discard a noncreature card', null, function* (G, it) {
      const p = it.ctrl, q = other(p), l = G.p[p].gy.filter(creatureCard), hit = legal(G, 'opponent', p, it.name).length > 0; if (!l.length && !hit) return; const k = !l.length ? 1 : !hit ? 0 : yield { kind: 'mode', p, options: ['Return a creature card from your graveyard to your hand', 'They reveal their hand and discard a noncreature card'], prompt: 'Entomber Exarch: choose one', src: it.name, why: 'exarch' };
      if (k) { const c = yield* takeFrom(G, { ...it, target: face(q) }, c => !creatureCard(c)); if (c) { log(G, `${P$(G, q)} discards ${c.name}.`, q); toss(G, q, c); } }
      else { const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Return which creature card?', src: it.name, why: 'raise' }, c = l.find(x => x.oid === o); log(G, `${c.name} returns to ${P$(G, p)}'s hand.`, p); move(G, c, 'hand'); } }],
    'Reflector Mage': ["Return their creature; they can't cast it until your next turn", 'theirCreature', function* (G, it) { const c = find(G, it.target), n = c.faceDown ? null : c.real || c.name, P = G.p[c.owner]; bounce(G, c); if (n) P.hush = [...(P.hush || []), { name: n, by: it.ctrl }]; }],
    "Thalia's Lieutenant": ['Put a +1/+1 counter on each other Human of yours', null, function* (G, it) { for (const c of creatures(G, it.ctrl)) if (c.oid !== it.oid && human(G, c)) grow(G, c); }],
    'Militia Bugler': ['Look at four cards; take a creature with power 2 or less', null, sift(4, d => d.types.includes('Creature') && typeof d.pt[0] === 'number' && d.pt[0] <= 2, 'a creature card with power 2 or less').resolve],
    'Whirler Rogue': ['Create two 1/1 flying Thopters', null, function* (G, it) { make(G, it.ctrl, 2, 'Colorless Thopter Token', 'two 1/1 flying Thopters'); }],
    Rattlechains: ['A Spirit gains hexproof this turn', 'spirit', function* (G, it) { const c = find(G, it.target); grant(c, 'hexproof'); log(G, `${cap(ref(c))} has hexproof this turn.`, it.ctrl); }],
    'Dragonlord Atarka': ['5 damage divided among their creatures and planeswalkers', null, function* (G, it) { const me = find(G, it.oid); it.shares = yield* divide(G, it.ctrl, it.name, 'theirBody', 5); dealt(G, it, me ? from(me) : spell(it), 'theirBody'); }],
  });
  ATTACKS['Primeval Titan'] = (G, p, c) => trigger(G, p, c, 'Find up to two lands', { resolve: titan });
  LEAVE.Thragtusk = (G, c) => { const p = c.ctrl; trigger(G, p, c, 'Create a 3/3 Beast', { *resolve() { make(G, p, 1, 'Tusk Beast Token', 'a 3/3 Beast'); } }); };
  SECOND['Ulamog, the Ceaseless Hunger'] = 1;
  SELF['Ulamog, the Ceaseless Hunger'] = (G, it) => trigger(G, it.ctrl, it.card, 'Exile two permanents', { target: 'permanent', *resolve(G, t) { const l = legal(G, 'permanent', t.ctrl, t.name); for (const o of [t.target, t.two]) if (l.includes(o) && find(G, o)) exile(G, find(G, o)); } });
  ATTACKS['Ulamog, the Ceaseless Hunger'] = (G, p, c) => { const q = other(p); trigger(G, p, c, `${P$(G, q)} exiles their top twenty cards`, { *resolve() { const l = G.p[q].lib.slice(0, 20); l.forEach(x => move(G, x, 'exile')); log(G, `${P$(G, q)} exiles ${l.length} cards from the top of their library.`, q); } }); };
  // Birthing Pod: {1}{G}, or {1} and 2 life.
  const pod = (mana, life) => { const C = costs({ from: (G, p) => creatures(G, p), prompt: 'Sacrifice a creature. You find one that costs exactly one more', why: 'pod', then: (G, c) => { if (c && c.zone === 'bf') sacrifice(G, c); } }); return { label: `Sacrifice a creature: find one that costs one more${life ? ' (pay 2 life)' : ''}`, slow: true, mana, ok: (G, p, c) => ready(G, c) && creatures(G, p).length > 0 && (!life || G.p[p].life >= 2), pre: C.pre,
    *pay(G, p, c, it) { tapIt(G, c); if (life) { lose(G, p, 2); log(G, `${P$(G, p)} pays 2 life for Birthing Pod (${G.p[p].life}).`, p); } it.size = mv(find(G, it.paid[0])) + 1; yield* C.pay(G, p, c, it); },
    *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, d => d.types.includes('Creature') && d.mv === it.size, `Find a creature with mana value ${it.size}`, it.name, 'pod'); log(G, c ? `${P$(G, p)} finds ${c.name}.` : `${P$(G, p)} finds nothing.`, p); if (c) yield* enter(G, c, p); shuffle(G, G.p[p].lib); } }; };
  Object.assign(ABIL, {
    'Birthing Pod': [pod('1G'), pod('1', true)], 'Viscera Seer': [{ label: 'Sacrifice a creature: scry 1', ...sacCost(null, 'a creature', 'seer'), *resolve(G, it) { yield* scry(G, it.ctrl, it.name); } }],
    'Whirler Rogue': [{ label: "Tap two artifacts: a creature can't be blocked", target: 'creature', ok: (G, p) => mine(G, p, c => is(c, 'Artifact') && !c.tapped).length >= 2, ...(({ pre, pay }) => ({ pre, pay }))(costs({ from: (G, p) => mine(G, p, c => is(c, 'Artifact') && !c.tapped), n: 2, prompt: 'Tap two artifacts', why: 'crew', then: (G, c) => tapIt(G, c) })), *resolve(G, it) { grant(find(G, it.target), 'unblockable'); } }],
    'Mausoleum Wanderer': [{ label: 'Sacrifice: counter an instant or sorcery unless they pay its power', target: 'burnable', ok: () => true, *pay(G, p, c, it) { it.x = pt(G, c)[0]; sacrifice(G, c); }, *resolve(G, it) { if (it.x > 0) yield* counterTax(G, it, it.x); } }],
    'Selfless Spirit': [{ label: 'Sacrifice: your creatures are indestructible this turn', ...sac, *resolve(G, it) { for (const c of creatures(G, it.ctrl)) grant(c, 'indestructible'); log(G, `${P$(G, it.ctrl)}'s creatures are indestructible this turn.`, it.ctrl); } }],
    "Jace, Vryn's Prodigy": [{ label: 'Draw a card, then discard a card', ...tap, *resolve(G, it) { const p = it.ctrl; yield* draw(G, p, 1); yield* discard(G, p, 1, it.name); const c = find(G, it.oid); if (!c || c.phantasm || G.p[p].gy.length < 5) return; move(G, c, 'exile'); if (c.zone !== 'exile' || c.token) return; c.name = 'Jace, Telepath Unbound'; c.real = "Jace, Vryn's Prodigy"; log(G, 'Jace transforms into Jace, Telepath Unbound.', p); yield* enter(G, c, c.owner); } }],
  });

  // ---------- planeswalkers ----------
  const crest = (G, p, n, text) => { G.p[p].emb = [...(G.p[p].emb || []), n]; log(G, `${P$(G, p)} gets an emblem: ${text}`, p); };
  // Up to one creature shrinks until your next turn.
  const wither = (n, label, a, b) => ({ ...loyal(n, { label, *resolve(G, it) { const c = it.target && find(G, it.target); if (c) { c.wilt = [...(c.wilt || []), { p: a, t: b, by: it.ctrl }]; log(G, `${cap(ref(c))} gets ${a}/${b || '-0'} until ${P$(G, it.ctrl)}'s next turn.`, it.ctrl); } } }),
    *pre(G, p, c, it) { const l = legal(G, 'creature', p, c.name), o = l.length ? yield { kind: 'choose', p, from: l, min: 0, max: 1, prompt: 'Up to one creature', src: c.name, why: 'wilt', cancel: true } : []; if (!o) return false; if (o[0] !== undefined) { it.target = o[0]; it.spec = 'creature'; } return true; } });
  Object.assign(ABIL, {
    'Teferi, Hero of Dominaria': [
      loyal(1, { label: 'draw a card; untap two lands at end of turn', *resolve(G, it) { const p = it.ctrl; yield* draw(G, p, 1); later(G, { at: 'end', ctrl: p, src: { name: it.name }, text: 'Untap up to two lands', *resolve() { const l = G.bf.filter(c => isLand(c) && c.tapped); if (!l.length) return; const a = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: Math.min(2, l.length), prompt: 'Untap up to two lands', src: it.name, why: 'untap' }; for (const o of a) find(G, o).tapped = false; if (a.length) log(G, `${P$(G, p)} untaps ${say(a.map(o => find(G, o)))}.`, p); } }); } }),
      loyal(-3, { label: "a nonland permanent goes third from the top of its owner's library", target: 'nonland', *resolve(G, it) { tuck(G, find(G, it.target), 2); } }),
      loyal(-8, { label: 'an emblem: whenever you draw, exile a permanent of theirs', *resolve(G, it) { crest(G, it.ctrl, it.name, 'whenever they draw a card, they exile a permanent of their opponent.'); } })],
    'Jace, Telepath Unbound': [wither(1, 'up to one creature gets -2/-0 until your next turn', -2, 0),
      loyal(-3, { label: 'cast an instant or sorcery from your graveyard this turn', target: 'fastGy', *resolve(G, it) { const c = card(G, it.target); c.lent = G.turn; log(G, `${c.name} can be cast from the graveyard this turn.`, it.ctrl); } }),
      loyal(-9, { label: 'an emblem: whenever you cast a spell, they mill five', *resolve(G, it) { crest(G, it.ctrl, it.name, 'whenever they cast a spell, their opponent mills five cards.'); } })],
    'Liliana, the Last Hope': [wither(1, 'up to one creature gets -2/-1 until your next turn', -2, -1),
      loyal(-2, { label: 'mill two, then you may take back a creature card', *resolve(G, it) { const p = it.ctrl; mill(G, p, 2); const l = G.p[p].gy.filter(creatureCard); if (!l.length) return; const [o] = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'Return a creature card to your hand', src: it.name, why: 'raise' }, c = l.find(x => x.oid === o); if (c) { log(G, `${c.name} returns to ${P$(G, p)}'s hand.`, p); move(G, c, 'hand'); } } }),
      loyal(-7, { label: 'an emblem: Zombies at each of your end steps', *resolve(G, it) { crest(G, it.ctrl, it.name, 'at each of their end steps they create Zombies.'); } })],
    'Chandra, Torch of Defiance': [
      loyal(1, { label: 'exile your top card; cast it or deal 2 damage', *resolve(G, it) { const p = it.ctrl, c = G.p[p].lib[0]; let done = false; if (c) { move(G, c, 'exile'); log(G, `${P$(G, p)} exiles ${c.name}.`, p); const d = CARDS[c.name], S = SPELL[c.name] || {}, oid = c.oid;
        if (!landCard(c) && !d.halves && !PM.barred(G, p, c.name) && !G.p[p].chant && (!S.target || legal(G, S.target, p, c.name).length) && (!S.ok || S.ok(G, p, c)) && plan(G, p, PM.spellCost(G, p, d, 'normal')) && (yield { kind: 'yesno', p, src: it.name, prompt: `Cast ${c.name}? If you don't, Chandra deals 2 damage to them.`, why: 'chandra', about: oid })) done = yield* PM._t.perform(G, p, { k: 'cast', c: oid, v: 'normal' }); }
        if (!done) damage(G, spell(it), face(other(p)), 2); } }),
      loyal(1, { label: 'add {R}{R}', *resolve(G, it) { ink(G, it.ctrl, 'RR'); log(G, `${P$(G, it.ctrl)} adds {R}{R}.`, it.ctrl); } }),
      loyal(-3, { label: '4 damage to a creature', target: 'creature', *resolve(G, it) { damage(G, spell(it), it.target, 4); } }),
      loyal(-7, { label: 'an emblem: 5 damage whenever you cast a spell', *resolve(G, it) { crest(G, it.ctrl, it.name, 'whenever they cast a spell, 5 damage to any target.'); } })],
  });
  EMBLEM.draw['Teferi, Hero of Dominaria'] = (G, p) => trigger(G, p, { name: 'Teferi, Hero of Dominaria' }, 'Exile a permanent of theirs', { target: 'theirs', *resolve(G, it) { exile(G, find(G, it.target)); } });
  EMBLEM.cast['Jace, Telepath Unbound'] = (G, p) => trigger(G, p, { name: 'Jace, Telepath Unbound' }, `${P$(G, other(p))} mills five cards`, { *resolve() { mill(G, other(p), 5); } });
  EMBLEM.cast['Chandra, Torch of Defiance'] = (G, p) => trigger(G, p, { name: 'Chandra, Torch of Defiance' }, '5 damage to any target', { target: 'any', *resolve(G, it) { damage(G, spell(it), it.target, 5); } });
  EMBLEM.end['Liliana, the Last Hope'] = (G, p) => trigger(G, p, { name: 'Liliana, the Last Hope' }, 'Create Zombies', { *resolve() { const n = 2 + mine(G, p, c => isCreature(G, c) && subsOf(G, c).includes('Zombie')).length; make(G, p, n, 'Zombie Token', `${n} Zombies`); } });
})(typeof window !== 'undefined' ? window : globalThis);
