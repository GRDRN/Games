// What the Old Frame Vintage cards do (Alpha to Scourge). Like classic.js, this fills the engine's tables, card by card.
// Yawgmoth's Will, Food Chain's mana, Time Vault, Horn of Greed and Curiosity need the engine's help: see willed, slot, turn, perform and damage in engine.js.
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, isCreature, isLand, isGoblin, creatures, legal, other, base, card, onBf, pt } = PM;
  const { SPELL, ETB, ABIL, START, FREE, EACH, DRAWN, ENDS, BANS, TARGETS } = R;
  const { is, log, cap, ref, move, trigger, token, sacrifice, destroy, draw, lose, damage, shuffle, search, counterTax, later, tapIt, tap, tapSac, sac, costs, discardCost, hasCard, pickColor, bounce, toss, toTop, backOnTop } = R;
  const P$ = (G, p) => G.names[p], type = (n, t) => CARDS[n].types.includes(t), free = { ok: () => true, *pay() { } };
  const ink = (G, p, s) => { const P = G.p[p]; P.pool = P.pool.slice(); for (const ch of s) { const i = R.slot(ch); P.pool[i] = (P.pool[i] || 0) + 1; } };
  const isCard = t => c => type(c.name, t);
  const mine = (G, p, f) => G.bf.filter(c => c.ctrl === p && f(c));
  const plus = (c, n) => { if (c) c.plus = [(c.plus ? c.plus[0] : 0) + n, (c.plus ? c.plus[1] : 0) + n]; };
  const calm = function* (G) { G.fog = true; log(G, 'No combat damage will be dealt this turn.'); };

  BANS['Arcane Laboratory'] = (G, o, p) => (G.p[p].cast || 0) > 0;

  Object.assign(SPELL, {
    Rebuild: { *resolve(G, it) { const l = G.bf.filter(c => is(c, 'Artifact')); l.forEach(c => bounce(G, c)); if (!l.length) log(G, 'There are no artifacts to return.', it.ctrl); } },
    'Mystical Tutor': { *resolve(G, it) { yield* toTop(G, it.ctrl, d => d.types.includes('Instant') || d.types.includes('Sorcery'), 'Find an instant or sorcery', it.name); } },
    'Vampiric Tutor': { *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, () => true, 'Find a card for the top of your library', it.name, 'tutor'); shuffle(G, G.p[p].lib); if (c) move(G, c, 'lib'); lose(G, p, 2); log(G, `${P$(G, p)} puts ${c ? 'a card' : 'nothing'} on top and loses 2 life (${G.p[p].life}).`, p); } },
    Disrupt: { target: 'instOrSorc', *resolve(G, it) { yield* counterTax(G, it, 1); yield* draw(G, it.ctrl, 1); } },
    "Yawgmoth's Will": { *resolve(G, it) { G.p[it.ctrl].will = G.turn; log(G, `${P$(G, it.ctrl)} can play cards from the graveyard this turn.`, it.ctrl); } },
    Berserk: { target: 'creature', ok: G => ['untap', 'upkeep', 'draw', 'main1', 'begincombat', 'attack', 'block'].includes(G.step), *resolve(G, it) {
      const c = find(G, it.target); if (!c) return; const n = Math.max(0, pt(G, c)[0]), oid = c.oid; c.boost = (c.boost || 0) + n; c.gain = [...(c.gain || []), 'trample']; log(G, `${cap(ref(c))} gets +${n}/+0 and trample.`, it.ctrl);
      later(G, { at: 'end', ctrl: it.ctrl, src: { name: it.name }, text: 'Destroy the creature if it attacked', *resolve() { const x = find(G, oid); if (x && x.went === G.turn) destroy(G, x, it.ctrl); } });
    } },
    'Rack and Ruin': { ...SPELL['Dust to Dust'],
      *pre(G, p, c, it) { const l = legal(G, 'artifact', p, c.name).filter(o => o !== it.target); if (!l.length) return false; it.two = l.length === 1 ? l[0] : yield { kind: 'target', p, options: l, prompt: 'Rack and Ruin: second artifact', src: c.name, cancel: true }; return it.two !== null; },
      *resolve(G, it) { const l = legal(G, 'artifact', it.ctrl, it.name); for (const o of [it.target, it.two]) if (l.includes(o)) destroy(G, find(G, o), it.ctrl); } },
    'Time Warp': { target: 'player', *resolve(G, it) { const q = +it.target[1], P = G.p[q]; P.extra = (P.extra || 0) + 1; log(G, `${P$(G, q)} takes another turn after this one.`, q); } },
    'Constant Mists': { again: (G, p) => mine(G, p, isLand).length > 0, resolve: calm,
      *pre(G, p, c, it) { if (!it.back) return true; const a = yield { kind: 'choose', p, from: mine(G, p, isLand).map(x => x.oid), min: 1, max: 1, prompt: 'Sacrifice a land', src: c.name, why: 'bowl', cancel: true }; it.give = a && a[0]; return !!it.give; },
      *pay(G, p, c, it) { if (it.give) sacrifice(G, find(G, it.give)); } },
    Capsize: { target: 'permanent', *resolve(G, it) { bounce(G, find(G, it.target)); } },
    Reconstruction: { target: 'myGyArtifact', *resolve(G, it) { const c = card(G, it.target); log(G, `${c.name} returns to ${P$(G, it.ctrl)}'s hand.`, it.ctrl); move(G, c, 'hand'); } },
    'Artifact Mutation': { target: 'artifact', *resolve(G, it) { const c = find(G, it.target), n = base(c).mv; destroy(G, c, it.ctrl, true); for (let i = 0; i < n; i++) token(G, it.ctrl, 'Saproling Token'); if (n) log(G, `${P$(G, it.ctrl)} creates ${n === 1 ? 'a' : n} 1/1 Saproling${n > 1 ? 's' : ''}.`, it.ctrl); } },
  });

  Object.assign(ABIL, {
    'Memory Jar': [{ label: 'Sacrifice: seven new cards for each player this turn', ...tapSac, *resolve(G, it) {
      const put = [];
      for (const p of [G.active, other(G.active)]) for (const c of G.p[p].hand.slice()) { move(G, c, 'exile'); c.veil = true; put.push({ c, oid: c.oid, p }); }
      log(G, 'Both hands are set aside, and each player draws seven cards.', it.ctrl); for (const p of [G.active, other(G.active)]) yield* draw(G, p, 7);
      later(G, { at: 'end', ctrl: it.ctrl, src: { name: it.name }, text: 'Each player discards and takes back the hand set aside', *resolve() {
        for (const p of [G.active, other(G.active)]) { const H = G.p[p].hand.slice(); if (H.length) log(G, `${P$(G, p)} discards ${H.map(c => c.name).join(', ')}.`, p); H.forEach(c => toss(G, p, c)); for (const x of put) if (x.p === p && x.c.zone === 'exile' && x.c.oid === x.oid) move(G, x.c, 'hand').known = false; }
        log(G, 'The hands set aside come back.', it.ctrl);
      } });
    } }],
    'Trade Routes': [{ label: 'Return a land you control to hand', mana: '1', target: 'myLand', ...free, *resolve(G, it) { bounce(G, find(G, it.target)); } },
      { label: 'Discard a land: draw a card', mana: '1', ok: hasCard(isCard('Land')), ...discardCost(isCard('Land'), 'Discard a land'), *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }],
    'Spike Weaver': (() => { const spike = { ok: (G, p, c) => !!c.plus && c.plus[0] > 0, *pay(G, p, c) { plus(c, -1); } }; return [{ label: 'Move a +1/+1 counter to a creature', mana: '2', target: 'creature', ...spike, *resolve(G, it) { plus(find(G, it.target), 1); } }, { label: 'Remove a counter: no combat damage this turn', mana: '1', ...spike, resolve: calm }]; })(),
    'Voltaic Key': [{ label: 'Untap an artifact', mana: '1', target: 'artifact', skipSelf: true, ...tap, *resolve(G, it) { const c = find(G, it.target); c.tapped = false; log(G, `${cap(ref(c))} untaps.`, it.ctrl); } }],
    'Time Vault': [{ label: 'Take an extra turn after this one', ...tap, *resolve(G, it) { const P = G.p[it.ctrl]; P.extra = (P.extra || 0) + 1; log(G, `${P$(G, it.ctrl)} takes another turn after this one.`, it.ctrl); } }],
    'Trickster Mage': [['Discard a card: tap an artifact, creature or land', true], ['Discard a card: untap an artifact, creature or land', false]].map(([label, down]) => ({ ...ABIL['Waterfront Bouncer'][0], label, target: 'tappable', *resolve(G, it) { const c = find(G, it.target); if (down) tapIt(G, c); else c.tapped = false; } })),
    'Food Chain': [{ label: 'Exile a creature: mana for creature spells', now: true, ok: (G, p) => creatures(G, p).length > 0,
      *pre(G, p, c, it) { const l = creatures(G, p), a = yield { kind: 'choose', p, from: l.map(x => x.oid), min: 1, max: 1, prompt: 'Exile a creature: one more mana than its mana value', src: c.name, why: 'chain', cancel: true }; if (!a) return false; it.paid = a; const i = yield pickColor(p, c.name, 'chainink', true); if (i === null) return false; it.ink = 'wubrg'[i]; return true; },
      *pay(G, p, c, it) { const x = find(G, it.paid[0]); it.x = 1 + (x.faceDown ? 0 : base(x).mv); log(G, `${P$(G, p)} exiles ${ref(x)} for ${it.x} mana.`, p); move(G, x, 'exile'); },
      *resolve(G, it) { ink(G, it.ctrl, it.ink.repeat(it.x)); } }],
    'Spiketail Hatchling': [{ label: 'Sacrifice: counter a spell unless they pay {1}', target: 'spell', ...sac, *resolve(G, it) { yield* counterTax(G, it, 1); } }],
    'Viashino Heretic': [{ label: 'Destroy an artifact: damage equal to its mana value', mana: '1R', target: 'artifact', ...tap, *resolve(G, it) { const c = find(G, it.target), n = base(c).mv, q = c.ctrl; destroy(G, c, it.ctrl); damage(G, { name: it.name, ctrl: it.ctrl, card: it.src }, 'p' + q, n); } }],
  });

  // ---------- permanents ----------
  R.AURA.Curiosity = (G, p) => { const l = legal(G, 'creature', p, 'Curiosity'); return creatures(G).filter(c => l.includes(c.oid) || G.bf.some(a => a.on === c.oid && a.name === 'Curiosity')); };
  START['Spike Weaver'] = c => { c.plus = [3, 3]; };
  EACH['Ancient Runes'] = ['Damage for each artifact that player controls', function* (G, p, c) { const n = mine(G, p, x => is(x, 'Artifact')).length; if (n) damage(G, { name: c.name, ctrl: c.ctrl }, 'p' + p, n); }, (G, p) => mine(G, p, x => is(x, 'Artifact')).length > 0];
  DRAWN['Grafted Skullcap'] = (G, p, c) => { if (c.ctrl === p) trigger(G, p, c, 'Draw another card', { *resolve() { yield* draw(G, p, 1); } }); };
  ENDS['Grafted Skullcap'] = (G, p, c) => { if (c.ctrl === p) trigger(G, p, c, 'Discard your hand', { *resolve() { const H = G.p[p].hand.slice(); if (H.length) log(G, `${P$(G, p)} discards ${H.map(x => x.name).join(', ')}.`, p); H.forEach(x => toss(G, p, x)); } }); };
  FREE.Ophidian = (G, p, c, x) => trigger(G, p, c, 'You may draw a card instead of dealing combat damage', { *resolve() { if (yield { kind: 'yesno', p, src: c.name, prompt: 'Draw a card? Ophidian then deals no combat damage', why: 'phid' }) { x.noDamage = true; yield* draw(G, p, 1); } } });
  ETB['Goblin Recruiter'] = ['Put any number of Goblins from your library on top', null, function* (G, it) {
    const p = it.ctrl, L = G.p[p].lib, l = L.filter(c => CARDS[c.name].subs.includes('Goblin'));
    const a = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: l.length, prompt: 'Goblins for the top of your library, any number', src: it.name, why: 'recruit', sorted: true } : [], t = a.map(o => l.find(c => c.oid === o));
    shuffle(G, L); log(G, t.length ? `${P$(G, p)} puts ${t.map(c => c.name).join(', ')} on top.` : `${P$(G, p)} finds nothing.`, p); if (!t.length) return;
    yield* backOnTop(G, p, t, it.name); for (const c of t) c.known = true;
  }];
})(typeof window !== 'undefined' ? window : globalThis);
