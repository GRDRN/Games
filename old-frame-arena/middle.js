// What the Middle School cards do (4th Edition and Ice Age to Scourge). Like classic.js, this fills the engine's tables, card by card.
// The format's own rules (combat damage on the stack, mana burn, Wishes that reach exile) are in engine.js, under G.ms.
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, isCreature, isLand, isBasic, creatures, legal, plan, cost, other, subsOf, colorsOf, base, card, onBf } = PM;
  const { SPELL, ETB, ABIL, ALT, LORD, WEAR, WEARS, DIES, GONE, AURA, START, HITS, HURT, MAKES, TARGETS, UPKEEP, DAWN, GRAVE, ENDS, LENDS, SECOND } = R;
  const { log, ref, cap, move, enter, trigger, token, sacrifice, destroy, draw, gain, damage, shuffle, search, counter, counterTax, later, rise, tapIt, landSubs, wreck, burn, sac, tap, tapSac, backOnTop, toss, costs, discardCost, hasCard, sacCost, pickColor, COLOR, dig, bounce, taxed } = R;
  const P$ = (G, p) => G.names[p], has = (c, t) => CARDS[c.name].types.includes(t), creatureCard = c => has(c, 'Creature'), free = { ok: () => true, *pay() { } };
  const spell = it => ({ name: it.name, ctrl: it.ctrl }), from = it => ({ name: it.name, ctrl: it.ctrl, card: it.src }), say = l => l.map(c => c.name).join(', ');
  const pump = (c, p, t = p) => { if (c) { c.boost = (c.boost || 0) + p; c.tough = (c.tough || 0) + t; } }, plus = (c, n) => { c.plus = [(c.plus ? c.plus[0] : 0) + n, (c.plus ? c.plus[1] : 0) + n]; };
  const lends = (c, kw) => { if (c) c.gain = [...(c.gain || []), kw]; }, lands = (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c));
  const mint = (G, p, name, n, what) => { for (let i = 0; i < n; i++) token(G, p, name); if (n) log(G, `${P$(G, p)} creates ${n === 1 ? 'a' : n} ${what}${n > 1 ? 's' : ''}.`, p); };

  Object.assign(TARGETS, {
    creatureSpell: G => PM.spells(G).filter(s => s.faceDown || CARDS[s.name].types.includes('Creature')).map(s => s.sid),
    basicLand: G => G.bf.filter(c => isLand(c) && isBasic(c)).map(c => c.oid), myLand: (G, p) => lands(G, p).map(c => c.oid),
  });

  // ---------- spells ----------
  const breach = (label, target) => ({ label, target, *resolve(G, it) { destroy(G, find(G, it.target), it.ctrl); } });
  Object.assign(SPELL, {
    Miscalculation: taxed(2),
    Exclude: { target: 'creatureSpell', *resolve(G, it) { counter(G, it.target); yield* draw(G, it.ctrl, 1); } },
    Illumination: { target: 'artOrEnchSpell', *resolve(G, it) { const s = G.stack.find(x => x.sid === it.target), p = s.ctrl, n = s.mv || 0; counter(G, it.target); gain(G, p, n); } },
    'Volcanic Hammer': burn(3),
    "Urza's Rage": { target: 'any', *resolve(G, it) { damage(G, { ...spell(it), sure: !!it.kicked }, it.target, it.kicked ? 10 : 3); } },
    'Prophetic Bolt': { target: 'any', *resolve(G, it) { damage(G, spell(it), it.target, 4); yield* dig(G, it.ctrl, 4, it.name); } },
    'Rolling Earthquake': { x: true, *resolve(G, it) { for (const c of creatures(G)) damage(G, spell(it), c.oid, it.x); for (const p of ['p0', 'p1']) damage(G, spell(it), p, it.x); } },
    'Spinning Darkness': { target: 'nonblack', *resolve(G, it) { damage(G, spell(it), it.target, 3); gain(G, it.ctrl, 3); } },
    Repulse: { target: 'creature', *resolve(G, it) { bounce(G, find(G, it.target)); yield* draw(G, it.ctrl, 1); } },
    'Shattering Pulse': wreck('artifact'),
    Crumble: { target: 'artifact', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl, n = base(c).mv; destroy(G, c, it.ctrl, true); gain(G, p, n); } },
    'Hull Breach': { modes: [breach('Destroy an artifact', 'artifact'), breach('Destroy an enchantment', 'enchantment'),
      { label: 'Destroy an artifact and an enchantment', target: 'artifact', *resolve(G, it) { for (const [t, spec] of [[it.target, 'artifact'], [it.two, 'enchantment']]) if (legal(G, spec, it.ctrl, it.name).includes(t)) destroy(G, find(G, t), it.ctrl); } }],
    *pre(G, p, c, it) { if (it.mode !== 2) return true; const l = legal(G, 'enchantment', p, c.name); if (!l.length) return false; it.two = l.length === 1 ? l[0] : yield { kind: 'target', p, options: l, prompt: 'Hull Breach: destroy which enchantment?', src: c.name, why: 'breach', cancel: true }; it.spec = 'artOrEnch'; return it.two !== null; } },
    'Sleight of Hand': { *resolve(G, it) { yield* dig(G, it.ctrl, 2, it.name); } },
    'Strategic Planning': { *resolve(G, it) {
      const p = it.ctrl, l = G.p[p].lib.slice(0, 3); if (!l.length) return; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Put one into your hand. The rest go to your graveyard', src: it.name, why: 'dig' };
      for (const c of l) move(G, c, c.oid === o ? 'hand' : 'gy'); const rest = l.filter(c => c.zone === 'gy'); log(G, `${P$(G, p)} takes a card${rest.length ? ` and puts ${say(rest)} into the graveyard` : ''}.`, p);
    } },
    Entomb: { *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, () => true, 'Find a card and put it into your graveyard', it.name, 'entomb'); log(G, c ? `${P$(G, p)} puts ${c.name} into the graveyard.` : `${P$(G, p)} finds nothing.`, p); if (c) move(G, c, 'gy'); shuffle(G, G.p[p].lib); } },
    'Living Death': { *resolve(G) {
      const out = [G.active, other(G.active)].map(p => ({ p, l: G.p[p].gy.filter(creatureCard) })); for (const { l } of out) for (const c of l) move(G, c, 'exile'); const now = out.map(x => x.l.map(c => c.oid));
      for (const c of creatures(G)) sacrifice(G, c); log(G, `Living Death returns ${say(out.flatMap(x => x.l)) || 'nothing'}.`);
      for (const [i, { p, l }] of out.entries()) for (const [j, c] of l.entries()) if (c.zone === 'exile' && c.oid === now[i][j]) yield* enter(G, c, p);
    } },
  });
  const dark = (G, p, c) => G.p[p].gy.filter(x => x !== c && CARDS[x.name].colors.includes('B')).slice(-3);
  ALT['Spinning Darkness'] = { label: 'Exile the top three black cards of your graveyard', ok: (G, p, c) => dark(G, p, c).length === 3, *pay(G, p, c) { const l = dark(G, p, c); log(G, `${P$(G, p)} exiles ${say(l)}.`, p); l.forEach(x => move(G, x, 'exile')); } };

  // ---------- creatures ----------
  const goblin = PM.isGoblin, elf = (G, c) => subsOf(G, c).includes('Elf'), wizard = (G, c) => subsOf(G, c).includes('Wizard');
  LORD['Elvish Champion'] = (G, o, c) => o !== c && elf(G, c) && [['forestwalk'], 1, 1];
  LORD["Dralnu's Crusade"] = (G, o, c) => goblin(G, c) && [[], 1, 1];
  START['Spike Feeder'] = c => { c.plus = [2, 2]; };
  Object.assign(ETB, {
    'Sylvan Messenger': ['Reveal four cards and keep the Elves', null, function* (G, it) { const p = it.ctrl, l = G.p[p].lib.slice(0, 4); log(G, `${P$(G, p)} reveals ${say(l) || 'nothing'}.`, p); for (const c of l) CARDS[c.name].subs.includes('Elf') ? move(G, c, 'hand').known = true : move(G, c, 'lib', 'bottom'); }],
    'Caller of the Claw': ['Create a 2/2 Bear for each creature you lost this turn', null, function* (G, it) { mint(G, it.ctrl, 'Bear Token', G.p[it.ctrl].fell || 0, '2/2 Bear'); }],
    'Goblin Pyromancer': ['Goblins get +3/+0 this turn', null, function* (G) { for (const c of creatures(G)) if (goblin(G, c)) pump(c, 3, 0); }],
    'Sea Drake': ['Return two lands you control to hand', 'myLand', function* (G, it) { const l = legal(G, 'myLand', it.ctrl, it.name); for (const o of [it.target, it.two]) if (l.includes(o)) bounce(G, find(G, o)); }],
  });
  SECOND['Sea Drake'] = true;
  ENDS['Goblin Pyromancer'] = (G, p, c) => trigger(G, c.ctrl, c, 'Destroy all Goblins', { *resolve(G, it) { R.destroyAll(G, G.bf.filter(x => isCreature(G, x) && goblin(G, x)), it.ctrl); } });
  HITS.Spiritmonger = (G, src, target) => { if (typeof target !== 'number' || !find(G, target)) return; const oid = src.card.oid; trigger(G, src.ctrl, src.card, 'Put a +1/+1 counter on it', { *resolve() { const c = find(G, oid); if (c) plus(c, 1); } }); };
  HURT['Phyrexian Negator'] = (G, c, n) => { const p = c.ctrl; trigger(G, p, c, `Sacrifice ${n} permanent${n > 1 ? 's' : ''}`, { *resolve() {
    const l = G.bf.filter(x => x.ctrl === p), k = Math.min(n, l.length); if (!k) return; const a = k === l.length ? l.map(x => x.oid) : yield { kind: 'choose', p, from: l.map(x => x.oid), min: k, max: k, prompt: `Sacrifice ${k} permanent${k > 1 ? 's' : ''}`, src: 'Phyrexian Negator', why: 'negator' }; for (const o of a) { const x = find(G, o); if (x) sacrifice(G, x); } } }); };
  DIES['Veteran Explorer'] = (G, by, c) => trigger(G, by, c, 'Each player may find two basic lands', { *resolve() {
    for (const p of [G.active, other(G.active)]) {
      const l = G.p[p].lib.filter(isBasic), a = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: Math.min(2, l.length), prompt: 'Put up to two basic lands onto the battlefield', src: 'Veteran Explorer', why: 'elder', sorted: true } : [], got = a.map(o => l.find(x => x.oid === o));
      log(G, `${P$(G, p)} finds ${say(got) || 'nothing'}.`, p); for (const x of got) yield* enter(G, x, p); shuffle(G, G.p[p].lib);
    } } });
  const alonely = (G, p, c) => !G.p[p].gy.some(x => x !== c && creatureCard(x));
  GRAVE['Nether Spirit'] = ['You may return it to the battlefield', function* (G, p, c) { if (alonely(G, p, c) && (yield { kind: 'yesno', p, src: c.name, prompt: 'Return Nether Spirit to the battlefield?', why: 'draw' })) { log(G, 'Nether Spirit returns to the battlefield.', p); yield* enter(G, c, p); } }, null, alonely];

  // ---------- enchantments, artifacts and lands ----------
  AURA.Rancor = (G, p) => { const l = legal(G, 'creature', p, 'Rancor'); return creatures(G).filter(c => c.name !== 'Tetravite Token' && l.includes(c.oid) || G.bf.some(a => a.on === c.oid && a.name === 'Rancor')); };
  WEAR.Rancor = () => [2, 0]; WEARS.Rancor = ['trample'];
  GONE.Rancor = (G, by, c) => { const oid = c.oid; trigger(G, by, c, "Return it to its owner's hand", { *resolve() { if (c.zone === 'gy' && c.oid === oid) bounce(G, c); } }); };
  LENDS['Squirrel Nest'] = { label: 'Tap: create a 1/1 Squirrel', ...tap, *resolve(G, it) { mint(G, it.ctrl, 'Squirrel Token', 1, '1/1 Squirrel'); } };
  MAKES['Tainted Wood'] = MAKES['Tainted Field'];
  const pegasus = (G, p) => creatures(G, p).filter(c => subsOf(G, c).includes('Pegasus'));
  UPKEEP['Sacred Mesa'] = ['Sacrifice it unless you sacrifice a Pegasus', function* (G, p, c) {
    const l = pegasus(G, p), [o] = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Sacrifice a Pegasus, or Sacred Mesa is sacrificed', src: c.name, why: 'mesa' } : []; sacrifice(G, o === undefined ? c : find(G, o)); }];
  DAWN['Land Tax'] = (G, p, c) => { const more = () => lands(G, other(p)).length > lands(G, p).length; if (c.ctrl !== p || !more()) return; trigger(G, p, c, 'You may find up to three basic lands', { *resolve() {
    if (!more()) return; const L = G.p[p].lib, l = L.filter(isBasic); const a = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: Math.min(3, l.length), prompt: 'Find up to three basic lands', src: c.name, why: 'elder', sorted: true } : [], got = a.map(o => l.find(x => x.oid === o));
    log(G, `${P$(G, p)} finds ${say(got) || 'nothing'}.`, p); for (const x of got) move(G, x, 'hand').known = true; shuffle(G, L); } }); };

  // ---------- activated abilities ----------
  const own = (label, mana, f, more) => ({ label, mana, ...free, *resolve(G, it) { const c = find(G, it.oid); if (c) yield* f(G, c, it); }, ...more });
  const self = (label, mana, f) => own(label, mana, function* (G, c) { f(c, G); }), spike = { ok: (G, p, c) => !!c.plus && c.plus[0] > 0, *pay(G, p, c) { plus(c, -1); } };
  const idle = (G, p) => creatures(G, p).filter(c => !c.tapped), quick = { target: 'creature', ...tap, *resolve(G, it) { const c = find(G, it.target); lends(c, 'first strike'); log(G, `${cap(ref(c))} gains first strike.`, it.ctrl); } };
  Object.assign(ABIL, {
    'Kamahl, Fist of Krosa': [{ label: 'A land becomes a 1/1 creature this turn', mana: 'G', target: 'land', ...free, *resolve(G, it) { const c = find(G, it.target); rise(G, c, [1, 1], CARDS[c.name].subs, colorsOf(G, c), []); log(G, `${c.name} becomes a 1/1 creature.`, it.ctrl); } },
      { label: 'Your creatures get +3/+3 and trample this turn', mana: '2GGG', ...free, *resolve(G, it) { for (const c of creatures(G, it.ctrl)) { pump(c, 3); lends(c, 'trample'); } log(G, `${P$(G, it.ctrl)}'s creatures get +3/+3 and trample.`, it.ctrl); } }],
    'Spike Feeder': [{ label: 'Move a +1/+1 counter to a creature', mana: '2', target: 'creature', ...spike, *resolve(G, it) { plus(find(G, it.target), 1); } }, { label: 'Remove a +1/+1 counter: gain 2 life', ...spike, *resolve(G, it) { gain(G, it.ctrl, 2); } }],
    'Shivan Gorge': [{ label: 'Tap: 1 damage to your opponent', mana: '2R', skipSelf: true, ...tap, *resolve(G, it) { damage(G, from(it), 'p' + other(it.ctrl), 1); } }],
    Morphling: [self('Untap it', 'U', c => { c.tapped = false; }), self('Flying this turn', 'U', c => lends(c, 'flying')), self('Shroud this turn', 'U', c => lends(c, 'shroud')), self('+1/-1 this turn', '1', c => pump(c, 1, -1)), self('-1/+1 this turn', '1', c => pump(c, -1, 1))],
    Earthcraft: [{ label: 'Tap a creature: untap a basic land', target: 'basicLand', ok: (G, p) => idle(G, p).length > 0, ...costs({ from: idle, prompt: 'Tap one of your creatures', why: 'tapper', then: (G, c) => tapIt(G, c) }), *resolve(G, it) { find(G, it.target).tapped = false; } }],
    'Sacred Mesa': [{ label: 'Create a 1/1 flying Pegasus', mana: '1W', ...free, *resolve(G, it) { mint(G, it.ctrl, 'Pegasus Token', 1, '1/1 Pegasus'); } }],
    'Goblin Bombardment': [{ label: 'Sacrifice a creature: 1 damage', ...sacCost(null, 'a creature'), ...burn(1) }],
    'Undead Gladiator': [{ label: 'Discard a card: return it to your hand', from: 'gy', mana: '1B', ...discardCost(null, 'Discard a card'), ok: (G, p, c) => G.step === 'upkeep' && G.active === p && hasCard()(G, p, c), *resolve(G, it) { const c = card(G, it.oid); if (c && c.zone === 'gy') bounce(G, c); } }],
    'Phyrexian Plaguelord': [{ label: 'Tap and sacrifice it: a creature gets -4/-4', target: 'creature', ...tapSac, *resolve(G, it) { pump(find(G, it.target), -4); } }, { label: 'Sacrifice a creature: a creature gets -1/-1', target: 'creature', ...sacCost(null, 'a creature'), *resolve(G, it) { pump(find(G, it.target), -1); } }],
    Spiritmonger: [{ label: 'Regenerate', regen: true, mana: 'B', ...free, *resolve(G, it) { const c = find(G, it.oid); if (c) { c.regen++; log(G, `${cap(ref(c))} will regenerate the next time it would be destroyed this turn.`, it.ctrl); } } },
      own('Becomes a color of your choice', 'G', function* (G, c, it) { const k = yield pickColor(it.ctrl, it.name, 'color'); c.ink = 'WUBRG'[k]; log(G, `Spiritmonger is ${COLOR[k].toLowerCase()} this turn.`, it.ctrl); })],
    "Volrath's Stronghold": [{ label: 'Put a creature card from your graveyard on top of your library', mana: '1B', skipSelf: true, target: 'myGyCreature', ...tap, *resolve(G, it) { const c = card(G, it.target); log(G, `${c.name} goes on top of the library.`, it.ctrl); move(G, c, 'lib').known = true; } }],
    'Cabal Interrogator': [{ label: 'They reveal X cards and discard one you choose', mana: 'B', x: true, least: 1, slow: true, target: 'player', ...tap, *resolve(G, it) {
      const p = +it.target[1], H = G.p[p].hand, n = Math.min(it.x, H.length); if (!n) return; const a = n === H.length ? H.map(c => c.oid) : yield { kind: 'choose', p, from: H.map(c => c.oid), min: n, max: n, prompt: `Reveal ${n} card${n > 1 ? 's' : ''}. You discard one of them`, src: it.name, why: 'reveal' }, l = a.map(o => H.find(c => c.oid === o));
      l.forEach(c => { c.known = true; }); log(G, `${P$(G, p)} reveals ${say(l)}.`, p); const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 1, max: 1, prompt: `Choose a card for ${P$(G, p)} to discard`, src: it.name, why: 'take' }, c = l.find(x => x.oid === o); log(G, `${P$(G, p)} discards ${c.name}.`, p); toss(G, p, c); } }],
    'Scroll Rack': [{ label: 'Swap any number of cards with the top of your library', mana: '1', ...tap, *resolve(G, it) {
      const p = it.ctrl, P = G.p[p], most = P.hand.length; if (!most) return; const a = yield { kind: 'choose', p, from: P.hand.map(c => c.oid), min: 0, max: most, prompt: 'Set cards aside. You take that many from the top of your library, then these go on top', src: it.name, why: 'rack' }, l = a.map(o => P.hand.find(c => c.oid === o)); if (!l.length) return;
      for (const c of l) move(G, c, 'exile').veil = true; for (const c of P.lib.slice(0, l.length)) move(G, c, 'hand'); yield* backOnTop(G, p, l, it.name); log(G, `${P$(G, p)} swaps ${l.length} card${l.length > 1 ? 's' : ''} with the top of their library.`, p); } }],
    'Voidmage Prodigy': [{ label: 'Sacrifice a Wizard: counter a spell', mana: 'UU', target: 'spell', ...sacCost(wizard, 'a Wizard', 'wizard'), *resolve(G, it) { counter(G, it.target); } }],
    'Seal of Removal': [{ label: "Sacrifice: return a creature to its owner's hand", target: 'creature', ...sac, *resolve(G, it) { bounce(G, find(G, it.target)); } }],
    'Thornscape Apprentice': [{ label: 'A creature gains first strike this turn', mana: 'R', ...quick }, { label: 'Tap a creature', mana: 'W', target: 'creature', ...tap, *resolve(G, it) { tapIt(G, find(G, it.target)); } }],
    'Granger Guildmage': [{ label: '1 damage, and 1 damage to you', mana: 'R', target: 'any', ...tap, *resolve(G, it) { damage(G, from(it), it.target, 1); damage(G, from(it), 'p' + it.ctrl, 1); } }, { label: 'A creature gains first strike this turn', mana: 'W', ...quick }],
    'Anurid Brushhopper': [{ label: 'Discard two cards: exile it until the end step', ok: (G, p) => G.p[p].hand.length >= 2, ...costs({ from: (G, p) => G.p[p].hand, n: 2, prompt: 'Discard two cards', why: 'fuel', then: (G, x, p, c) => { log(G, `${P$(G, p)} discards ${x.name} for ${c.name}.`, p); toss(G, p, x, c.name); } }),
      *resolve(G, it) { const c = find(G, it.oid); if (!c) return; log(G, 'Anurid Brushhopper is exiled.', c.ctrl); move(G, c, 'exile'); if (c.zone !== 'exile') return; const oid = c.oid; later(G, { at: 'end', ctrl: it.ctrl, src: c, text: 'Return it to the battlefield', *resolve() { if (c.zone === 'exile' && c.oid === oid) { log(G, 'Anurid Brushhopper returns.', c.owner); yield* enter(G, c, c.owner); } } }); } }],
  });
})(typeof window !== 'undefined' ? window : globalThis);
