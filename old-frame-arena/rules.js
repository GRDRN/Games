// What the cards of the later decks do. The engine (engine.js) runs the game; this file fills its tables, card by card.
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, pt, isCreature, isLand, isBasic, creatures, legal, nameOf, plan, cost, other, base, kwOf, subsOf, colorsOf, onBf, threshold, ready, card } = PM;
  const { SPELL, ETB, ABIL, ALT, LORD, BONUS, SIZE, WEAR, LEAVE, DIES, MOURN, GONE, ENTERS, AURA, SEES, START, DRAWS, HITS, HURT, PER, MAKES, TARGETS, STATE, CASTS, TAX, CYCLE, FACEUP, HALT, STAY, DODGE, ATTACKS, MARCH, BLOCKS, FREE, GAINS, WEARS, UPKEEP, EACH, GRAVE, MAIN, ENDS, STUCK } = R;
  const { is, log, ref, cap, move, enter, trigger, token, sacrifice, destroy, draw, mill, lose, gain, damage, discard, toss, shuffle, search, toHand, showHand, pickCreature, counter, counterTax, copySpell, later, rise, tapIt, pay, payOrSac, landSubs, controls, wreck, burn, sac, tap, tapSac, protects, quit, isSpell, inPlay, backOnTop, humble } = R;
  const type = (n, t) => CARDS[n].types.includes(t), creatureCard = c => type(c.name, 'Creature'), P$ = (G, p) => G.names[p];
  const pump = (c, p, t = p) => { if (c) { c.boost = (c.boost || 0) + p; c.tough = (c.tough || 0) + t; } };
  const plus = (c, p, t = p) => { c.plus = [(c.plus ? c.plus[0] : 0) + p, (c.plus ? c.plus[1] : 0) + t]; };
  const ink = (G, p, s) => { const P = G.p[p]; P.pool = P.pool.slice(); for (const ch of s) P.pool[PM.COLORS.indexOf(ch)]++; };
  const count = (G, f) => G.bf.filter(f).length, islands = (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c) && landSubs(G, c).includes('Island'));
  const bounce = (G, c) => { if (!c) return; log(G, `${cap(ref(c))} returns to ${P$(G, c.owner)}'s hand.`, c.owner); move(G, c, 'hand'); };
  const each = (G, n, src, f = () => true) => { for (const c of creatures(G).filter(f)) damage(G, src, c.oid, n); };
  const free = { ok: () => true, *pay() { } };
  // Pick cards or permanents as part of a cost: { from, n, prompt, why, then }.
  const costs = ({ from, n = 1, prompt, why, then }) => ({
    *pre(G, p, c, it) { const l = from(G, p, c); if (l.length < n) return false; const by = [].concat(it.by || []); if (by.length === n && new Set(by).size === n && by.every(o => l.some(x => x.oid === o))) { it.paid = by; return true; } it.paid = l.length === n && n > 1 ? l.map(x => x.oid) : yield { kind: 'choose', p, from: l.map(x => x.oid), min: n, max: n, prompt, src: c.name, why, cancel: true }; return !!it.paid; },
    *pay(G, p, c, it) { for (const o of it.paid) then(G, card(G, o), p, c); } });
  const handOf = f => (G, p, c) => G.p[p].hand.filter(x => x !== c && (!f || f(x)));
  const back = (n, sub) => ({ label: `Return ${n === 1 ? 'an' : n === 2 ? 'two' : 'three'} ${sub}${n > 1 ? 's' : ''} to your hand`, ok: (G, p) => islands(G, p).length >= n, ...costs({ from: islands, n, prompt: `Return ${n} ${sub}${n > 1 ? 's' : ''} to your hand`, why: 'islands', then: (G, c) => move(G, c, 'hand') }) });
  const exileFrom = (color, word) => ({ label: `Exile a ${word} card from your hand`, ok: (G, p, c) => handOf(x => CARDS[x.name].colors.includes(color))(G, p, c).length > 0, ...costs({ from: handOf(x => CARDS[x.name].colors.includes(color)), prompt: `Exile a ${word} card from your hand`, why: 'pitch', then: (G, x, p) => { log(G, `${P$(G, p)} exiles ${x.name}.`, p); move(G, x, 'exile'); } }) });
  const discardCost = (f, prompt, why = 'fuel') => costs({ from: handOf(f), prompt, why, then: (G, x, p, c) => { log(G, `${P$(G, p)} discards ${x.name} for ${c.name}.`, p); toss(G, p, x, c.name); } });
  const hasCard = f => (G, p, c) => handOf(f)(G, p, c).length > 0;
  const sacCost = (f, what, why = 'fodder') => { const l = (G, p) => creatures(G, p).filter(x => !f || f(G, x)); return { ok: (G, p) => l(G, p).length > 0, ...costs({ from: l, prompt: `Sacrifice ${what}`, why, then: (G, c) => { if (c && c.zone === 'bf') sacrifice(G, c); } }) }; };
  const edict = target => ({ target, *resolve(G, it) { const o = yield* pickCreature(G, +it.target[1], it.name, 'edict'); if (o) sacrifice(G, find(G, o)); } });
  // Return a creature card from a graveyard to the battlefield; returns the permanent, or null.
  function* raise(G, oid, p, opts) { const c = card(G, oid); if (!c || c.zone !== 'gy' || c.oid !== oid) return null; log(G, `${c.name} returns to the battlefield.`, p); yield* enter(G, c, p, opts); return c.zone === 'bf' ? c : null; }
  // Look at the top n cards, take one, and put the rest on the bottom.
  function* dig(G, p, n, src) {
    const l = G.p[p].lib.slice(0, n); if (!l.length) return; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Put one into your hand. The rest go to the bottom', src, why: 'dig' };
    for (const c of l) c.oid === o ? move(G, c, 'hand') : move(G, c, 'lib', 'bottom'); log(G, `${P$(G, p)} takes a card from the top ${l.length}.`, p);
  }
  function* scry(G, p, src) { const c = G.p[p].lib[0]; if (!c) return; const [o] = yield { kind: 'choose', p, from: [c.oid], min: 0, max: 1, prompt: `Top card: ${c.name}. Pick it to put it on the bottom, or keep it`, src, why: 'scry' }; if (o !== undefined) { move(G, c, 'lib', 'bottom'); log(G, `${P$(G, p)} puts a card on the bottom.`, p); } }
  const stop = f => ({ target: 'spell', *resolve(G, it) { counter(G, it.target); if (f) yield* f(G, it); } }), taxed = n => ({ target: 'spell', *resolve(G, it) { yield* counterTax(G, it, typeof n === 'function' ? n(G, it) : n); } });
  const basic = d => d.types.includes('Basic');

  // ---------- targets ----------
  const sp = f => G => PM.spells(G).filter(s => !s.faceDown && f(CARDS[s.name], s)).map(s => s.sid);
  Object.assign(TARGETS, {
    artOrEnchSpell: sp(d => d.types.includes('Artifact') || d.types.includes('Enchantment')),
    aimedSpell: (G, p) => PM.spells(G).filter(s => s.target && !(G.v >= 4 && (s.two || s.shares && s.shares.length > 1)) && s.spec && s.spec !== 'aimedSpell' && legal(G, s.spec, s.ctrl, s.name).some(t => t !== s.target)).map(s => s.sid),
    atMyLand: (G, p) => G.stack.filter(s => s.ctrl !== p && typeof s.target === 'number' && find(G, s.target) && isLand(find(G, s.target)) && find(G, s.target).ctrl === p).map(s => s.sid),
    small: G => creatures(G).filter(c => base(c).mv <= 3).map(c => c.oid),
    demise: (G, p) => creatures(G).filter(c => !colorsOf(G, c).includes('B') && pt(G, c)[1] <= G.p[p].gy.length).map(c => c.oid),
    worker: G => creatures(G).filter(c => subsOf(G, c).includes('Assembly-Worker')).map(c => c.oid),
    tappable: G => inPlay(G, c => is(c, 'Artifact') || isLand(c) || isCreature(G, c)),
    myGySmall: (G, p) => G.p[p].gy.filter(c => creatureCard(c) && CARDS[c.name].mv <= 3).map(c => c.oid),
    richer: (G, p) => creatures(G, other(p)).length > creatures(G, p).length ? ['p' + other(p)] : [],
  });

  // ---------- counterspells ----------
  Object.assign(SPELL, {
    Counterspell: stop(), Foil: stop(), Thwart: stop(), Daze: taxed(1), 'Mana Leak': taxed(3), 'Circular Logic': taxed((G, it) => G.p[it.ctrl].gy.length),
    Annul: { ...stop(), target: 'artOrEnchSpell' },
    Prohibit: { target: 'spell', *resolve(G, it) { const s = G.stack.find(x => x.sid === it.target); if ((s.mv || 0) <= (it.kicked ? 4 : 2)) counter(G, s.sid); else log(G, `${s.name} costs too much for Prohibit.`); } },
    Stifle: { target: 'ability', *resolve(G, it) { const i = G.stack.findIndex(s => s.sid === it.target); if (i >= 0) { const [s] = G.stack.splice(i, 1); log(G, `Stifle counters ${s.name}: ${s.text}.`, it.ctrl); G.fx.push({ t: 'counter', name: s.name }); if (s.madCard) move(G, s.madCard, 'gy'); } } },
    "Teferi's Response": { target: 'atMyLand', *resolve(G, it) { const i = G.stack.findIndex(s => s.sid === it.target), s = G.stack[i]; if (isSpell(s)) counter(G, s.sid); else { G.stack.splice(i, 1); log(G, `${s.name}'s ability is countered.`, s.ctrl); const c = s.oid && find(G, s.oid); if (c) destroy(G, c, it.ctrl); } yield* draw(G, it.ctrl, 2); } },
    Misdirection: { target: 'aimedSpell', *resolve(G, it) { const s = G.stack.find(x => x.sid === it.target), l = legal(G, s.spec, s.ctrl, s.name).filter(t => t !== s.target); if (!l.length) return; s.target = l.length === 1 ? l[0] : yield { kind: 'target', p: it.ctrl, options: l, prompt: `New target for ${s.name}`, src: it.name }; log(G, `${s.name} now targets ${nameOf(G, s.target)}.`, it.ctrl); } },
  });
  Object.assign(ALT, {
    Daze: back(1, 'Island'), Gush: back(2, 'Island'), Thwart: back(3, 'Island'), Misdirection: exileFrom('U', 'blue'), 'Cave-In': exileFrom('R', 'red'),
    Foil: { label: 'Discard an Island and another card', ok: (G, p, c) => { const l = handOf()(G, p, c); return l.length >= 2 && l.some(x => CARDS[x.name].subs.includes('Island')); },
      *pre(G, p, c, it) { const l = handOf()(G, p, c), i = l.filter(x => CARDS[x.name].subs.includes('Island')), a = i.every(x => x.name === i[0].name) ? [i[0].oid] : yield { kind: 'choose', p, from: i.map(x => x.oid), min: 1, max: 1, prompt: 'Discard an Island', src: c.name, why: 'fuel', cancel: true }; if (!a) return false; const b = yield { kind: 'choose', p, from: l.filter(x => x.oid !== a[0]).map(x => x.oid), min: 1, max: 1, prompt: 'Discard another card', src: c.name, why: 'fuel', cancel: true }; it.paid = b && [...a, ...b]; return !!b; },
      *pay(G, p, c, it) { const l = it.paid.map(o => card(G, o)); log(G, `${P$(G, p)} discards ${l.map(x => x.name).join(', ')}.`, p); l.forEach(x => toss(G, p, x)); } },
    'Snuff Out': { label: 'Pay 4 life', ok: (G, p) => G.p[p].life >= 4 && controls(G, p, 'Swamp'), *pay(G, p) { lose(G, p, 4); log(G, `${P$(G, p)} pays 4 life (${G.p[p].life}).`, p); } },
    'Reverent Silence': { label: 'They gain 6 life', ok: (G, p) => controls(G, p, 'Forest'), *pay(G, p) { gain(G, other(p), 6); } },
  });

  // ---------- card flow ----------
  Object.assign(SPELL, {
    'Accumulated Knowledge': { *resolve(G, it) { yield* draw(G, it.ctrl, 1 + G.p.reduce((n, P) => n + P.gy.filter(c => c.name === it.name).length, 0)); } },
    'Careful Study': { *resolve(G, it) { yield* draw(G, it.ctrl, 2); yield* discard(G, it.ctrl, 2, it.name); } }, Gush: { *resolve(G, it) { yield* draw(G, it.ctrl, 2); } },
    Opt: { *resolve(G, it) { yield* scry(G, it.ctrl, it.name); yield* draw(G, it.ctrl, 1); } }, Impulse: { *resolve(G, it) { yield* dig(G, it.ctrl, 4, it.name); } },
    'Flash of Insight': { x: true, cap: (G, p, c, v) => v === 'flash' ? G.p[p].gy.filter(x => x !== c && CARDS[x.name].colors.includes('U')).length : 99,
      *pre(G, p, c, it) { if (!it.flash || !it.x) return true; const l = G.p[p].gy.filter(x => x !== c && CARDS[x.name].colors.includes('U')); it.paid = l.length === it.x ? l.map(x => x.oid) : yield { kind: 'choose', p, from: l.map(x => x.oid), min: it.x, max: it.x, prompt: `Exile ${it.x} blue cards from your graveyard`, src: c.name, why: 'delve', cancel: true }; return !!it.paid; },
      *pay(G, p, c, it) { for (const o of it.paid || []) move(G, card(G, o), 'exile'); }, *resolve(G, it) { yield* dig(G, it.ctrl, it.x, it.name); } },
    Portent: { target: 'player', *resolve(G, it) {
      const p = it.ctrl, q = +it.target[1], l = G.p[q].lib.slice(0, 3);
      if (l.length) { const k = yield { kind: 'mode', p, options: ['Put them back in any order', 'Shuffle that library'], show: l.map(c => c.oid), prompt: `Portent sees ${l.map(c => c.name).join(', ')}`, src: it.name, why: 'portent' }; if (k) { shuffle(G, G.p[q].lib); log(G, `${P$(G, q)} shuffles.`, q); } else yield* backOnTop(G, p, l, it.name); }
      later(G, { at: 'upkeep', after: G.turn, ctrl: p, src: { name: it.name }, text: 'Draw a card', *resolve() { yield* draw(G, p, 1); } });
    } },
    'Fact or Fiction': { *resolve(G, it) {
      const p = it.ctrl, q = other(p), l = G.p[p].lib.slice(0, 5); if (!l.length) return; log(G, `${P$(G, p)} reveals ${l.map(c => c.name).join(', ')}.`, p);
      const a = yield { kind: 'choose', p: q, from: l.map(c => c.oid), min: 0, max: l.length, prompt: 'Choose the cards for the first pile. The rest are the second', src: it.name, why: 'piles' }, one = l.filter(c => a.includes(c.oid)), two = l.filter(c => !a.includes(c.oid)), say = x => x.map(c => c.name).join(', ') || 'No cards';
      const k = yield { kind: 'mode', p, options: [say(one), say(two)], piles: [one, two].map(x => x.map(c => c.oid)), prompt: 'Which pile goes to your hand?', src: it.name, why: 'pile' }, mine = k ? two : one;
      log(G, `${P$(G, p)} takes ${say(mine)}.`, p); for (const c of l) move(G, c, mine.includes(c) ? 'hand' : 'gy').known = mine.includes(c);
    } },
    'Brain Freeze': { target: 'player', *resolve(G, it) { mill(G, +it.target[1], 3); } },
    'Dark Ritual': { *resolve(G, it) { ink(G, it.ctrl, 'BBB'); } },
    'Mana Short': { target: 'player', *resolve(G, it) { const p = +it.target[1]; for (const c of G.bf) if (c.ctrl === p && isLand(c)) tapIt(G, c); G.p[p].pool = [0, 0, 0, 0, 0, 0]; log(G, `${P$(G, p)}'s lands are tapped.`, p); } },
    'Haunting Echoes': { target: 'player', *resolve(G, it) { const p = +it.target[1], P = G.p[p], l = P.gy.filter(c => !isBasic(c)), n = new Set(l.map(c => c.name)); for (const c of [...l, ...P.lib.filter(c => n.has(c.name))]) move(G, c, 'exile'); shuffle(G, P.lib); log(G, n.size ? `${[...n].join(', ')} leave ${P$(G, p)}'s graveyard and library.` : 'Nothing is exiled.', p); } },
    'Natural Order': { ...sacCost((G, c) => colorsOf(G, c).includes('G'), 'a green creature'), *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, d => d.types.includes('Creature') && d.colors.includes('G'), 'Put a green creature onto the battlefield', it.name, 'bring'); log(G, c ? `${P$(G, p)} finds ${c.name}.` : `${P$(G, p)} finds nothing.`, p); if (c) yield* enter(G, c, p); shuffle(G, G.p[p].lib); } },
  });

  // ---------- removal ----------
  const nonblack = hard => ({ target: 'nonblack', *resolve(G, it) { destroy(G, find(G, it.target), it.ctrl, hard); } });
  Object.assign(SPELL, {
    Boomerang: { target: 'permanent', *resolve(G, it) { bounce(G, find(G, it.target)); } },
    'Chain of Vapor': { target: 'nonland', *resolve(G, it) {
      const c = find(G, it.target), p = c.ctrl; bounce(G, c); const l = G.bf.filter(x => x.ctrl === p && isLand(x)); if (!l.length || !legal(G, 'nonland', p, it.name).length) return;
      const [o] = yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Sacrifice a land to copy Chain of Vapor?', src: it.name, why: 'chain' }; if (o === undefined) return; sacrifice(G, find(G, o));
      const t = legal(G, 'nonland', p, it.name); yield* copySpell(G, { ctrl: p, name: it.name, target: t[0], spec: 'nonland', resolve: it.resolve }, true);
    } },
    'Coffin Purge': { target: 'gyCard', *resolve(G, it) { const c = card(G, it.target); log(G, `${c.name} is exiled from the graveyard.`, c.owner); move(G, c, 'exile'); } },
    'Diabolic Edict': edict('player'), "Chainer's Edict": edict('player'), Smother: wreck('small', true), 'Snuff Out': nonblack(true), 'Ghastly Demise': wreck('demise'),
    Perish: { *resolve(G, it) { for (const c of creatures(G).filter(c => colorsOf(G, c).includes('G'))) destroy(G, c, it.ctrl, true); } }, 'Wrath of God': { *resolve(G, it) { for (const c of creatures(G)) destroy(G, c, it.ctrl, true); } },
    'Reverent Silence': { *resolve(G, it) { R.destroyAll(G, G.bf.filter(c => is(c, 'Enchantment')), it.ctrl); } }, Thermokarst: wreck('land'), "Winter's Grasp": wreck('land'),
    'Cave-In': { *resolve(G, it) { const s = { name: it.name, ctrl: it.ctrl }; each(G, 2, s); damage(G, s, 'p0', 2); damage(G, s, 'p1', 2); } },
    'Volcanic Spray': { *resolve(G, it) { const s = { name: it.name, ctrl: it.ctrl }; each(G, 1, s, c => !kwOf(G, c).includes('flying')); damage(G, s, 'p0', 1); damage(G, s, 'p1', 1); } },
    Simoon: { target: 'opponent', *resolve(G, it) { each(G, 1, { name: it.name, ctrl: it.ctrl }, c => c.ctrl === +it.target[1]); } },
    'Hail Storm': { *resolve(G, it) { const s = { name: it.name, ctrl: it.ctrl }, a = G.combat ? G.combat.att.map(x => x.a) : []; for (const c of creatures(G)) damage(G, s, c.oid, (a.includes(c.oid) ? 2 : 0) + (c.ctrl === it.ctrl ? 1 : 0)); damage(G, s, 'p' + it.ctrl, 1); } },
    'Sickening Dreams': { *pre(G, p, c, it) { const l = handOf()(G, p, c); it.paid = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: l.length, prompt: 'Discard cards: that much damage to everything', src: c.name, why: 'dreams', cancel: true } : []; return !!it.paid; },
      *pay(G, p, c, it) { const l = it.paid.map(o => card(G, o)); it.x = l.length; if (l.length) log(G, `${P$(G, p)} discards ${l.map(x => x.name).join(', ')}.`, p); l.forEach(x => toss(G, p, x)); }, *resolve(G, it) { const s = { name: it.name, ctrl: it.ctrl }; each(G, it.x, s); damage(G, s, 'p0', it.x); damage(G, s, 'p1', it.x); } },
    Upheaval: { *resolve(G) { const l = G.bf.slice(); log(G, 'Every permanent returns to its owner\'s hand.'); for (const c of l) if (c.zone === 'bf') move(G, c, 'hand'); } },
    'Vision Charm': { modes: [
      { label: 'A player puts their top four cards into the graveyard', target: 'player', *resolve(G, it) { mill(G, +it.target[1], 4); } },
      { label: 'An artifact phases out', target: 'artifact', *resolve(G, it) { phase(G, find(G, it.target)); } },
      { label: 'Lands of one type become a basic type this turn', *resolve(G, it) { const T = ['Plains', 'Island', 'Swamp', 'Mountain', 'Forest'], a = yield { kind: 'name', p: it.ctrl, src: it.name, prompt: 'Vision Charm: which lands change?', types: [...T, 'Lair'] }, b = yield { kind: 'name', p: it.ctrl, src: it.name, prompt: `${a} becomes which basic type?`, types: T }; G.shift = [a, b]; log(G, `Every ${a} is a ${b} this turn.`, it.ctrl); } }] },
  });
  function phase(G, c) { if (!c) return; log(G, `${cap(ref(c))} phases out.`, c.ctrl); if (G.combat) quit(G, c); G.out = G.out || []; for (const x of [c, ...G.bf.filter(a => a.on === c.oid)]) { G.bf.splice(G.bf.indexOf(x), 1); G.out.push(x); } }

  // ---------- creatures from graveyards ----------
  Object.assign(SPELL, {
    Unearth: { target: 'myGySmall', *resolve(G, it) { yield* raise(G, it.target, it.ctrl); } },
    'Shallow Grave': { *resolve(G, it) {
      const g = G.p[it.ctrl].gy.filter(creatureCard), c = g[g.length - 1]; if (!c) return log(G, 'There is no creature card to return.', it.ctrl); const x = yield* raise(G, c.oid, it.ctrl, { haste: true }); if (!x) return; const oid = x.oid;
      later(G, { at: 'end', ctrl: it.ctrl, src: { name: it.name }, text: `Exile ${x.name}`, *resolve() { const y = find(G, oid); if (y) { log(G, `${ref(y)} is exiled.`, y.ctrl); move(G, y, 'exile'); } } });
    } },
  });
  AURA['Animate Dead'] = G => G.p.flatMap(P => P.gy.filter(creatureCard)); WEAR['Animate Dead'] = () => [-1, 0];
  ETB['Animate Dead'] = ['Return the creature card to the battlefield', null, function* (G, it) { const a = find(G, it.oid); if (!a) return; const x = yield* raise(G, a.on, it.ctrl); if (x && find(G, it.oid)) { a.on = x.oid; a.held = true; } else if (find(G, it.oid)) move(G, a, 'gy'); }];
  LEAVE['Animate Dead'] = (G, c) => { const on = c.held && c.on; if (on) trigger(G, c.ctrl, c, 'Sacrifice the creature', { *resolve() { const x = find(G, on); if (x) sacrifice(G, x); } }); };

  // ---------- costs and locks ----------
  const taxes = (n, f) => (G, o, p, c) => f(c) ? n : 0;
  Object.assign(TAX, { Chill: taxes(2, c => c.colors.includes('R')), Gloom: taxes(3, c => c.colors.includes('W')), 'Sphere of Resistance': taxes(1, () => true), Glowrider: taxes(1, c => !c.types.includes('Creature')) });
  STUCK['Back to Basics'] = (G, o, c) => isLand(c) && !isBasic(c);
  UPKEEP.Stasis = ['Pay {U} or sacrifice Stasis', function* (G, p, c) { yield* payOrSac(G, p, c, cost('U'), '{U}'); }];
  UPKEEP['Forsaken City'] = ['You may exile a card from your hand to untap it', function* (G, p, c) { const H = G.p[p].hand; if (!c.tapped || !H.length) return; const [o] = yield { kind: 'choose', p, from: H.map(x => x.oid), min: 0, max: 1, prompt: 'Exile a card to untap Forsaken City?', src: c.name, why: 'city' }, x = H.find(y => y.oid === o); if (x) { move(G, x, 'exile'); c.tapped = false; log(G, `${P$(G, p)} exiles ${x.name} and untaps Forsaken City.`, p); } }];
  EACH['Tangle Wire'] = ['Tap a permanent for each fade counter', function* (G, p, c) { const l = G.bf.filter(x => x.ctrl === p && !x.tapped && (is(x, 'Artifact') || isLand(x) || isCreature(G, x))), n = Math.min(c.counters, l.length); if (!n) return; const a = n === l.length ? l.map(x => x.oid) : yield { kind: 'choose', p, from: l.map(x => x.oid), min: n, max: n, prompt: `Tap ${n} permanent${n > 1 ? 's' : ''}`, src: c.name, why: 'wire' }; a.forEach(o => tapIt(G, find(G, o))); log(G, `${P$(G, p)} taps ${n} permanent${n > 1 ? 's' : ''}.`, p); }];
  EACH['Black Vise'] = ['Damage for each card over four in hand', function* (G, p, c) { damage(G, { name: c.name, ctrl: c.ctrl }, 'p' + p, G.p[p].hand.length - 4); }, (G, p, c) => p !== c.ctrl];
  CASTS.Standstill = (G, c, it) => { const oid = c.oid, p = it.ctrl; trigger(G, c.ctrl, c, `Sacrifice it: ${P$(G, other(p))} draws three cards`, { *resolve() { const x = find(G, oid); if (x) { sacrifice(G, x); yield* draw(G, other(p), 3); } } }); };
  CASTS.Warmth = (G, c, it) => { if (it.ctrl !== c.ctrl && !it.faceDown && CARDS[it.name].colors.includes('R')) trigger(G, c.ctrl, c, 'Gain 2 life', { *resolve() { gain(G, c.ctrl, 2); } }); };
  UPKEEP.Dystopia = ['Cumulative upkeep: pay 1 life for each age counter', function* (G, p, c) { c.counters++; const n = c.counters; if (G.p[p].life >= n && (yield { kind: 'yesno', p, src: c.name, prompt: `Pay ${n} life to keep Dystopia?` })) { lose(G, p, n); log(G, `${P$(G, p)} pays ${n} life for Dystopia.`, p); } else sacrifice(G, c); }];
  EACH.Dystopia = ['Sacrifice a green or white permanent', function* (G, p, c, it, there) { const l = G.bf.filter(x => x.ctrl === p && /[GW]/.test(colorsOf(G, x))); if (!l.length) return; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(x => x.oid), min: 1, max: 1, prompt: 'Sacrifice a green or white permanent', src: c.name, why: 'edict' }; sacrifice(G, find(G, o)); }];
  EACH['Oath of Druids'] = ['You may reveal cards until you find a creature, and put it onto the battlefield', function* (G, p) {
    if (!(yield { kind: 'yesno', p, src: 'Oath of Druids', prompt: 'Reveal cards until you find a creature and put it onto the battlefield?', why: 'oath' })) return; const seen = []; let hit; for (const x of G.p[p].lib) { if (creatureCard(x)) { hit = x; break; } seen.push(x); }
    log(G, `${P$(G, p)} reveals ${[...seen, hit].filter(Boolean).map(x => x.name).join(', ') || 'nothing'}.`, p); if (!hit && G.v < 7) return; if (hit) yield* enter(G, hit, p); for (const x of seen) move(G, x, 'gy');
  }, (G, p) => creatures(G, other(p)).length > creatures(G, p).length, 'richer'];
  MAIN["Eladamri's Vineyard"] = (G, p, c) => trigger(G, c.ctrl, c, `${P$(G, p)} adds {G}{G}`, { *resolve() { ink(G, p, 'GG'); } });
  EACH['Essence Flare'] = ['The creature gets a -0/-1 counter', function* (G, p, c) { const x = find(G, c.on); if (x) plus(x, 0, -1); }, (G, p, c) => { const x = find(G, c.on); return !!x && x.ctrl === p; }];
  AURA['Essence Flare'] = (G, p) => { const l = legal(G, 'creature', p, 'Essence Flare'); return creatures(G).filter(c => l.includes(c.oid) || G.bf.some(a => a.on === c.oid && a.name === 'Essence Flare')); }; WEAR['Essence Flare'] = () => [2, 0];

  // ---------- lands ----------
  const lair = ETB["Rith's Grove"][2]; ETB["Treva's Ruins"] = ['Return a non-Lair land, or sacrifice it', null, lair];
  MAKES['Reflecting Pool'] = (G, c) => { const s = new Set(); for (const o of G.bf) if (o.ctrl === c.ctrl && isLand(o) && o.name !== 'Reflecting Pool') for (const m of CARDS[o.name].mana || []) for (const ch of m.add) s.add(ch); return [...s].map(add => ({ add })); };
  PER.creature = (G, c) => creatures(G, c.ctrl).length; PER.elf = G => creatures(G).filter(c => subsOf(G, c).includes('Elf')).length;
  const wake = (label, mana, size, subs, colors, kw, artifact) => ({ label, mana, skipSelf: true, ok: () => true, *pay() { }, *resolve(G, it) { const c = find(G, it.oid); if (c) { rise(G, c, size, subs, colors, kw, artifact); log(G, `${c.name} becomes a ${size.join('/')} creature.`, c.ctrl); } } });
  ABIL['Faerie Conclave'] = [wake('Becomes a 2/1 flying Faerie this turn', '1U', [2, 1], ['Faerie'], 'U', ['flying'])];
  ABIL["Mishra's Factory"] = [wake('Becomes a 2/2 Assembly-Worker this turn', '1', [2, 2], ['Assembly-Worker'], '', [], true), { label: 'Tap: an Assembly-Worker gets +1/+1', target: 'worker', ...tap, *resolve(G, it) { pump(find(G, it.target), 1); } }];
  ABIL['Cephalid Coliseum'] = [{ label: 'Sacrifice: a player draws three, then discards three', mana: 'U', skipSelf: true, target: 'player', ok: (G, p, c) => R.able(G, c) && threshold(G, p), pay: tapSac.pay, *resolve(G, it) { const p = +it.target[1]; yield* draw(G, p, 3); yield* discard(G, p, 3, it.name); } }];

  // ---------- creatures and other permanents ----------
  const tokens = (G, p, name, n, say) => { for (let i = 0; i < n; i++) token(G, p, name); if (n) log(G, `${P$(G, p)} creates ${n === 1 ? 'a' : n} ${say}${n > 1 ? 's' : ''}.`, p); };
  Object.assign(SPELL, {
    'Decree of Justice': { x: true, *resolve(G, it) { tokens(G, it.ctrl, 'Angel Token', it.x, '4/4 Angel'); } }, 'Roar of the Wurm': { *resolve(G, it) { tokens(G, it.ctrl, 'Wurm Token', 1, '6/6 Wurm'); } } });
  CYCLE['Decree of Justice'] = (G, p, c) => trigger(G, p, c, 'You may pay {X} to create X 1/1 Soldiers', { *resolve() { let max = 0; const st = PM.reach(G, p); while (plan(G, p, cost(String(max + 1)), 0, st)) max++; if (!max) return; const x = yield { kind: 'number', p, min: 0, max, prompt: 'Pay how much for that many Soldiers?', src: c.name, why: 'soldiers' }; if (x) { pay(G, p, cost(String(x))); tokens(G, p, 'Soldier Token', x, '1/1 Soldier'); } } });
  CYCLE['Krosan Tusker'] = (G, p, c) => trigger(G, p, c, 'You may find a basic land', { *resolve() { yield* toHand(G, p, basic, 'Find a basic land', c.name, 'fetch'); } });
  const hitAll = (n, src) => function* (G, it) { const s = { name: src, ctrl: it.ctrl }; each(G, n, s); damage(G, s, 'p0', n); damage(G, s, 'p1', n); };
  Object.assign(ETB, {
    'Deranged Hermit': ['Create four Squirrels', null, function* (G, it) { tokens(G, it.ctrl, 'Squirrel Token', 4, '1/1 Squirrel'); }],
    'Ghitu Slinger': ['2 damage', 'any', function* (G, it) { damage(G, { name: it.name, ctrl: it.ctrl }, it.target, 2); }],
    'Gilded Drake': ['Exchange it for a creature, or sacrifice it', 'theirCreature', function* (G, it) { const a = find(G, it.oid), b = it.target && legal(G, 'theirCreature', it.ctrl, it.name).includes(it.target) && find(G, it.target); if (!a) return; if (!b || a.ctrl === b.ctrl) return sacrifice(G, a); const x = a.ctrl; a.ctrl = b.ctrl; b.ctrl = x; if (G.v >= 7) for (const y of [a, b]) { y.got = y.ctrl; y.gotAt = G.oid++; y.borrow = null; } a.sick = b.sick = true; if (G.v >= 4) for (const y of [a, b]) if (!y.faceDown && CARDS[y.name].echo) y.echo = true; log(G, `${P$(G, x)} trades Gilded Drake for ${ref(b)}.`, x); if (G.combat) { quit(G, a); quit(G, b); } }, null, true],
    'Karmic Guide': ['Return a creature card from your graveyard', 'myGyCreature', function* (G, it) { yield* raise(G, it.target, it.ctrl); }],
    "Multani's Acolyte": ['Draw a card', null, function* (G, it) { yield* draw(G, it.ctrl, 1); }], 'Wall of Blossoms': ['Draw a card', null, function* (G, it) { yield* draw(G, it.ctrl, 1); }],
    'Mystic Snake': ['Counter a spell', 'spell', function* (G, it) { counter(G, it.target); }],
    Palinchron: ['Untap up to seven lands', null, function* (G, it) { const l = G.bf.filter(c => c.ctrl === it.ctrl && isLand(c) && c.tapped); if (!l.length) return; const a = l.length <= 7 ? l.map(c => c.oid) : yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 0, max: 7, prompt: 'Untap up to seven lands', src: it.name, why: 'untap' }; a.forEach(o => { find(G, o).tapped = false; }); }],
    'Phyrexian Dreadnought': ['Sacrifice it unless you sacrifice creatures with total power 12', null, function* (G, it) {
      const me = find(G, it.oid), l = creatures(G, it.ctrl), pow = o => Math.max(0, pt(G, find(G, o))[0]), sum = a => a.reduce((n, o) => n + pow(o), 0); let a = [];
      if (l.filter(c => c !== me).length && sum(l.map(c => c.oid)) >= 12) a = yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 0, max: l.length, prompt: 'Sacrifice creatures with total power 12 or more, or lose the Dreadnought', src: it.name, why: 'dread' };
      if (sum(a) >= 12) a.forEach(o => sacrifice(G, find(G, o))); else if (me) sacrifice(G, me); }],
    'Ravenous Rats': ['They discard a card', 'opponent', function* (G, it) { yield* discard(G, +it.target[1], 1, it.name); }],
    'Thornscape Battlemage': [['2 damage', 'any', function* (G, it) { damage(G, { name: it.name, ctrl: it.ctrl }, it.target, 2); }, (G, c, k) => k === 'kick' || k === 'kick3'], ['Destroy an artifact', 'artifact', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }, (G, c, k) => k === 'kick2' || k === 'kick3']],
    'Yavimaya Granger': ['You may put a basic land onto the battlefield tapped', null, function* (G, it) { yield* SPELL['Rampant Growth'].resolve(G, it); }],
  });
  ENTERS['Black Vise'] = function* () { };
  LORD['Deranged Hermit'] = (G, o, c) => subsOf(G, c).includes('Squirrel') && [[], 1, 1];
  START.Triskelion = c => { c.plus = [3, 3]; };
  HITS['Hypnotic Specter'] = (G, src, target) => { if (target === 'p' + other(src.ctrl)) { const p = other(src.ctrl); trigger(G, src.ctrl, src.card, `${P$(G, p)} discards a card at random`, { *resolve() { const H = G.p[p].hand; if (!H.length) return; const c = H[Math.floor(G.rand() * H.length)]; log(G, `${P$(G, p)} discards ${c.name} at random.`, p); toss(G, p, c); } }); } };
  UPKEEP['Graveborn Muse'] = ['Draw a card and lose 1 life for each Zombie you control', function* (G, p) { const n = creatures(G, p).filter(x => subsOf(G, x).includes('Zombie')).length; yield* draw(G, p, n); lose(G, p, n); if (n) log(G, `${P$(G, p)} loses ${n} life (${G.p[p].life}).`, p); }, true];
  UPKEEP['Plague Spitter'] = ['1 damage to each creature and each player', function* (G, p, c) { yield* hitAll(1, c.name)(G, { ctrl: p }); }, true]; DIES['Plague Spitter'] = (G, p, c) => trigger(G, p, c, '1 damage to each creature and each player', { resolve: hitAll(1, 'Plague Spitter') });
  UPKEEP['Powder Keg'] = ['You may add a fuse counter', function* (G, p, c) { if (yield { kind: 'yesno', p, src: c.name, prompt: `Put a fuse counter on Powder Keg? It has ${c.counters}.`, why: 'keg' }) { c.counters++; log(G, `Powder Keg has ${c.counters} fuse counter${c.counters > 1 ? 's' : ''}.`, p); } }];
  FACEUP['Bane of the Living'] = (G, p, c, x) => trigger(G, p, c, `All creatures get -${x}/-${x} this turn`, { *resolve() { for (const o of creatures(G)) pump(o, -x); } });
  FACEUP['Nantuko Vigilante'] = (G, p, c) => trigger(G, p, c, 'Destroy an artifact or enchantment', { target: 'artOrEnch', *resolve(G, it) { destroy(G, find(G, it.target), p); } });
  GRAVE.Genesis = ['You may pay {2}{G} to return a creature card to your hand', function* (G, p, c, it) { if (plan(G, p, cost('2G')) && (yield { kind: 'yesno', p, src: c.name, prompt: `Pay {2}{G} to return ${nameOf(G, it.target)} to your hand?`, why: 'genesis' })) { pay(G, p, cost('2G')); const x = card(G, it.target); log(G, `${x.name} returns to ${P$(G, p)}'s hand.`, p); move(G, x, 'hand'); } }, 'myGyCreature'];
  GRAVE['Squee, Goblin Nabob'] = ['You may return it to your hand', function* (G, p, c) { if (yield { kind: 'yesno', p, src: c.name, prompt: 'Return Squee to your hand?', why: 'squee' }) { move(G, c, 'hand'); log(G, `Squee returns to ${P$(G, p)}'s hand.`, p); } }];
  STATE['Phyrexian Devourer'] = (G, c) => { const waits = G.v < 4 ? c.full : [...G.stack, ...G.trig].some(s => s.full === c.oid); if (pt(G, c)[0] < 7 || waits) return false; c.full = true; const oid = c.oid; trigger(G, c.ctrl, c, 'Its power is 7 or more: sacrifice it', { full: oid,  *resolve() { const x = find(G, oid); if (x) sacrifice(G, x); } }); return true; };
  DIES['Yavimaya Elder'] = (G, p, c) => trigger(G, p, c, 'You may find two basic lands', { *resolve() { const L = G.p[p].lib, l = L.filter(x => isBasic(x)), a = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: Math.min(2, l.length), prompt: 'Find up to two basic lands', src: 'Yavimaya Elder', why: 'elder', sorted: true } : []; for (const o of a) { const x = l.find(y => y.oid === o); log(G, `${P$(G, p)} finds ${x.name}.`, p); move(G, x, 'hand').known = true; } shuffle(G, L); } });
  const forests = (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c) && landSubs(G, c).includes('Forest')), elves = (G, p) => creatures(G, p).filter(c => subsOf(G, c).includes('Elf'));
  const freshen = { target: 'creature', *resolve(G, it) { const c = find(G, it.target); c.tapped = false; } }, grow = (label, mana, n, more) => ({ label, mana, ...free, *resolve(G, it) { pump(find(G, it.oid), n); }, ...more });
  const untapped = (G, p) => creatures(G, p).filter(c => !c.tapped);
  Object.assign(ABIL, {
    'Basking Rootwalla': [grow('+2/+2 this turn', '1G', 2, { once: true })], 'Nantuko Shade': [grow('+1/+1 this turn', 'B', 1)],
    'Battlefield Scrounger': [grow('Three graveyard cards to the bottom of your library: +3/+3', undefined, 3, { once: true, ok: (G, p) => threshold(G, p), ...costs({ from: (G, p) => G.p[p].gy, n: 3, prompt: 'Put three cards on the bottom of your library', why: 'delve', then: (G, c) => move(G, c, 'lib', 'bottom') }) })],
    Psychatog: [grow('Discard a card: +1/+1', undefined, 1, { ok: hasCard(), ...discardCost(null, 'Discard a card') }), grow('Exile two cards from your graveyard: +1/+1', undefined, 1, { ok: (G, p) => G.p[p].gy.length >= 2, ...costs({ from: (G, p) => G.p[p].gy, n: 2, prompt: 'Exile two cards from your graveyard', why: 'delve', then: (G, c) => move(G, c, 'exile') }) })],
    'Wild Mongrel': [grow('Discard a card: +1/+1', undefined, 1, { ok: hasCard(), ...discardCost(null, 'Discard a card') }), { label: 'Discard a card: +1/+1 and a new color', ok: hasCard(), ...discardCost(null, 'Discard a card'), *resolve(G, it) { const c = find(G, it.oid); if (!c) return; pump(c, 1); const k = yield { kind: 'mode', p: it.ctrl, options: ['White', 'Blue', 'Black', 'Red', 'Green'], prompt: 'Wild Mongrel becomes which color?', src: it.name, why: 'color' }; c.ink = 'WUBRG'[k]; log(G, `Wild Mongrel is ${['white', 'blue', 'black', 'red', 'green'][k]} this turn.`, it.ctrl); } }],
    'Circle of Protection: Red': [{ label: 'Prevent the next damage from a red source', mana: '1', ...free, *resolve(G, it) { const l = [...new Set([...G.stack.filter(s => s !== it && !s.faceDown && CARDS[s.name].colors.includes('R')).map(s => s.name), ...G.bf.filter(c => !c.faceDown && colorsOf(G, c).includes('R')).map(c => c.name)])]; if (!l.length) return log(G, 'There is no red source to choose.', it.ctrl); const n = l.length === 1 ? l[0] : yield { kind: 'name', p: it.ctrl, src: it.name, prompt: 'Which red source?', types: l }; G.p[it.ctrl].shields.push(n); log(G, `The next damage from ${n} is prevented.`, it.ctrl); } }],
    'Elvish Spirit Guide': [{ label: 'Exile from your hand: add {G}', from: 'hand', now: true, ok: () => true, *pay(G, p, c) { log(G, `${P$(G, p)} exiles Elvish Spirit Guide for {G}.`, p); move(G, c, 'exile'); }, *resolve(G, it) { ink(G, it.ctrl, 'G'); } }],
    'Hermit Druid': [{ label: 'Reveal cards until you find a basic land', mana: 'G', ...tap, *resolve(G, it) { const p = it.ctrl, seen = []; let hit; for (const x of G.p[p].lib) { if (isBasic(x)) { hit = x; break; } seen.push(x); } log(G, `${P$(G, p)} reveals ${seen.length + (hit ? 1 : 0)} cards${hit ? ` and takes ${hit.name}` : ''}.`, p); if (hit) move(G, hit, 'hand').known = true; for (const x of seen) move(G, x, 'gy'); } }],
    Opposition: [{ label: 'Tap a creature of yours: tap an artifact, creature or land', target: 'tappable', ok: (G, p) => untapped(G, p).length > 0, ...costs({ from: untapped, prompt: 'Tap one of your creatures', why: 'tapper', then: (G, c) => tapIt(G, c) }), *resolve(G, it) { tapIt(G, find(G, it.target)); } }],
    Palinchron: [{ label: 'Return it to your hand', mana: '2UU', ...free, *resolve(G, it) { bounce(G, find(G, it.oid)); } }],
    'Phyrexian Devourer': [{ label: 'Exile your top card: that many +1/+1 counters', ok: (G, p) => G.p[p].lib.length > 0, *pay(G, p, c, it) { const x = G.p[p].lib[0]; it.x = CARDS[x.name].mv; log(G, `${P$(G, p)} exiles ${x.name}.`, p); move(G, x, 'exile'); }, *resolve(G, it) { const c = find(G, it.oid); if (c && it.x) plus(c, it.x); } }],
    'Powder Keg': [{ label: 'Sacrifice: destroy artifacts and creatures of that mana value', ...tapSac, *pay(G, p, c, it) { it.x = c.counters; c.tapped = true; sacrifice(G, c); }, *resolve(G, it) { R.destroyAll(G, G.bf.filter(c => (is(c, 'Artifact') || isCreature(G, c)) && base(c).mv === it.x), it.ctrl); } }],
    'Quirion Ranger': [{ label: 'Return a Forest to your hand: untap a creature', once: true, ok: (G, p) => forests(G, p).length > 0, ...costs({ from: forests, prompt: 'Return a Forest to your hand', why: 'forest', then: (G, c) => move(G, c, 'hand') }), ...freshen }],
    'Wirewood Symbiote': [{ label: 'Return an Elf to your hand: untap a creature', once: true, ok: (G, p) => elves(G, p).length > 0, ...costs({ from: elves, prompt: 'Return an Elf to your hand', why: 'elf', then: (G, c) => move(G, c, 'hand') }), ...freshen }],
    'Ravenous Baloth': [{ label: 'Sacrifice a Beast: gain 4 life', ...sacCost((G, c) => subsOf(G, c).includes('Beast'), 'a Beast', 'beast'), *resolve(G, it) { gain(G, it.ctrl, 4); } }],
    'Recurring Nightmare': [{ label: 'Sacrifice a creature, return this: return a creature card', slow: true, target: 'myGyCreature', ...(s => ({ ...s, *pay(G, p, c, it) { yield* s.pay(G, p, c, it); move(G, c, 'hand'); } }))(sacCost(null, 'a creature')), *resolve(G, it) { yield* raise(G, it.target, it.ctrl); } }],
    'Skyshroud Poacher': [{ label: 'Put an Elf from your library onto the battlefield', mana: '3', ...tap, *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, d => d.subs.includes('Elf') && !d.types.includes('Instant') && !d.types.includes('Sorcery'), 'Find an Elf', it.name, 'bring'); if (c) { log(G, `${P$(G, p)} finds ${c.name}.`, p); yield* enter(G, c, p); } shuffle(G, G.p[p].lib); } }],
    'Survival of the Fittest': [{ label: 'Discard a creature card: find a creature card', mana: 'G', ok: hasCard(creatureCard), ...discardCost(creatureCard, 'Discard a creature card', 'survival'), *resolve(G, it) { yield* toHand(G, it.ctrl, d => d.types.includes('Creature'), 'Find a creature card', it.name, 'survive'); } }],
    'Tradewind Rider': [{ label: 'Tap it and two others: return a permanent to its owner', target: 'permanent', ok: (G, p, c) => ready(G, c) && untapped(G, p).length >= 3, ...(s => ({ pre: s.pre, *pay(G, p, c, it) { tapIt(G, c); yield* s.pay(G, p, c, it); } }))(costs({ from: (G, p, c) => untapped(G, p).filter(x => x !== c), n: 2, prompt: 'Tap two of your creatures', why: 'tapper', then: (G, c) => tapIt(G, c) })), *resolve(G, it) { bounce(G, find(G, it.target)); } }],
    Triskelion: [{ label: 'Remove a counter: 1 damage', ok: (G, p, c) => !!c.plus && c.plus[0] > 0, *pay(G, p, c) { plus(c, -1); }, ...burn(1) }],
    'Waterfront Bouncer': [{ label: 'Discard a card: return a creature to its owner', mana: 'U', target: 'creature', ok: (G, p, c) => ready(G, c) && hasCard()(G, p, c), ...(s => ({ pre: s.pre, *pay(G, p, c, it) { tapIt(G, c); yield* s.pay(G, p, c, it); } }))(discardCost(null, 'Discard a card')), *resolve(G, it) { bounce(G, find(G, it.target)); } }],
    'Yavimaya Elder': [{ label: 'Sacrifice: draw a card', mana: '2', ...sac, *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }],
    "Volrath's Shapeshifter": [{ label: 'Discard a card', mana: '2', ...free, *resolve(G, it) { yield* discard(G, it.ctrl, 1, "Volrath's Shapeshifter"); } }],
  });

  // ========== the second half ==========
  Object.assign(TARGETS, {
    artOrLand: G => inPlay(G, c => is(c, 'Artifact') || isLand(c)), attacker: G => G.combat ? G.combat.att.filter(x => find(G, x.a)).map(x => x.a) : [],
    myCreature: (G, p) => creatures(G, p).map(c => c.oid), mySorcery: (G, p) => G.p[p].gy.filter(c => type(c.name, 'Sorcery')).map(c => c.oid), mySorceryGy: (G, p) => TARGETS.mySorcery(G, p),
    welded: G => inPlay(G, c => is(c, 'Artifact') && G.p[c.ctrl].gy.some(x => type(x.name, 'Artifact'))), thing: G => inPlay(G, c => is(c, 'Artifact') && !isCreature(G, c)),
  });
  const COLOR = ['White', 'Blue', 'Black', 'Red', 'Green'], pickColor = (p, src, why, cancel) => ({ kind: 'mode', p, options: COLOR, prompt: `${src}: choose a color`, src, why, cancel });
  const soon = (G, p, name, text, resolve) => later(G, { at: 'upkeep', after: G.turn, ctrl: p, src: { name }, text, resolve }), payLife = (G, p, n) => { lose(G, p, n); log(G, `${P$(G, p)} pays ${n} life (${G.p[p].life}).`, p); };
  const untapLands = function* (G, p, n, src) { const l = G.bf.filter(c => isLand(c) && c.tapped && c.ctrl === p); if (!l.length) return; const a = l.length <= n ? l.map(c => c.oid) : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: n, prompt: `Untap up to ${n === 2 ? 'two' : n} lands`, src, why: 'untap' }; a.forEach(o => { find(G, o).tapped = false; }); };
  const shrink = (p, t = p) => ({ target: 'creature', *resolve(G, it) { pump(find(G, it.target), p, t); } });
  function* takeFrom(G, it, ok) { const p = +it.target[1]; showHand(G, p, it); const l = G.p[p].hand.filter(ok); if (!l.length) return null; const [o] = yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 1, max: 1, prompt: `Choose a card from ${P$(G, p)}`, src: it.name, why: 'take' }; return l.find(c => c.oid === o); }
  // Exile every card with this name from a player's graveyard, hand and library.
  const purge = (G, p, n) => { const P = G.p[p]; for (const c of [...P.gy, ...P.hand, ...P.lib].filter(c => c.name === n)) move(G, c, 'exile'); shuffle(G, P.lib); log(G, `Every ${n} of ${P$(G, p)} is exiled.`, p); };
  const randomDiscard = (G, p) => { const H = G.p[p].hand; if (!H.length) return; const c = H[Math.floor(G.rand() * H.length)]; log(G, `${P$(G, p)} discards ${c.name} at random.`, p); toss(G, p, c); };
  const artifacts = (G, p) => G.bf.filter(c => c.ctrl === p && is(c, 'Artifact'));

  Object.assign(ALT, {
    Abolish: { label: 'Discard a Plains', ok: hasCard(c => CARDS[c.name].subs.includes('Plains')), ...discardCost(c => CARDS[c.name].subs.includes('Plains'), 'Discard a Plains') },
    Unmask: exileFrom('B', 'black'),
  });
  Object.assign(SPELL, {
    // Counterspells and targeted answers
    Abolish: wreck('artOrEnch'), Vindicate: wreck('permanent'), Pillage: wreck('artOrLand', true), 'Stone Rain': wreck('land'), 'Crippling Fatigue': { ...shrink(-2), ok: (G, p, c, v) => v !== 'flash' || G.p[p].life >= 3, *pay(G, p, c, it) { if (it.flash) payLife(G, p, 3); } },
    "Dromar's Charm": { modes: [{ label: 'Gain 5 life', *resolve(G, it) { gain(G, it.ctrl, 5); } }, { label: 'Counter a spell', target: 'spell', *resolve(G, it) { counter(G, it.target); } }, { label: 'A creature gets -2/-2', ...shrink(-2) }] },
    'Funeral Charm': { modes: [{ label: 'A player discards a card', target: 'player', *resolve(G, it) { yield* discard(G, +it.target[1], 1, it.name); } }, { label: 'A creature gets +2/-1', ...shrink(2, -1) }, { label: 'A creature gains swampwalk', target: 'creature', *resolve(G, it) { const c = find(G, it.target); c.gain = [...(c.gain || []), 'swampwalk']; } }] },
    Fire: { target: 'any', *pre(G, p, c, it) { const l = legal(G, 'any', p, 'Fire').filter(t => t !== it.target); if (!l.length) return true; const k = yield { kind: 'mode', p, options: ['2 damage to it', '1 damage to it and 1 to another'], prompt: 'Fire: how is the damage divided?', src: c.name, why: 'split', cancel: true }; if (k === null) return false; if (k) { it.two = yield { kind: 'target', p, options: l, prompt: 'Fire: second target', src: c.name, cancel: true }; if (it.two === null) return false; } return true; },
      *resolve(G, it) { const s = { name: 'Fire', ctrl: it.ctrl }; if (!it.two) return void damage(G, s, it.target, 2); if (legal(G, 'any', it.ctrl, 'Fire').includes(it.target)) damage(G, s, it.target, 1); if (legal(G, 'any', it.ctrl, 'Fire').includes(it.two)) damage(G, s, it.two, 1); } },
    Ice: { target: 'permanent', *resolve(G, it) { tapIt(G, find(G, it.target)); yield* draw(G, it.ctrl, 1); } },
    'Rushing River': { target: 'nonland', *pre(G, p, c, it) { if (!it.kicked) return true; const l = legal(G, 'nonland', p, c.name).filter(t => t !== it.target), g = G.bf.filter(x => x.ctrl === p && isLand(x)); if (!l.length || !g.length) return false; it.two = l.length === 1 ? l[0] : yield { kind: 'target', p, options: l, prompt: 'Rushing River: second target', src: c.name, cancel: true }; if (it.two === null) return false; const a = yield { kind: 'choose', p, from: g.map(x => x.oid), min: 1, max: 1, prompt: 'Sacrifice a land', src: c.name, why: 'bowl', cancel: true }; it.give = a && a[0]; return !!it.give; },
      *pay(G, p, c, it) { if (it.give && find(G, it.give)) sacrifice(G, find(G, it.give)); }, *resolve(G, it) { const two = it.two && legal(G, 'nonland', it.ctrl, it.name).includes(it.two) && find(G, it.two); if (legal(G, 'nonland', it.ctrl, it.name).includes(it.target)) bounce(G, find(G, it.target)); if (two) bounce(G, two); } },
    Hibernation: { *resolve(G) { for (const c of G.bf.filter(c => colorsOf(G, c).includes('G'))) if (c.zone === 'bf') bounce(G, c); } }, Snap: { target: 'creature', *resolve(G, it) { bounce(G, find(G, it.target)); yield* untapLands(G, it.ctrl, 2, it.name); } },
    Infest: { *resolve(G) { for (const c of creatures(G)) pump(c, -2); } }, Fling: { target: 'any', ...powerCost(), *resolve(G, it) { damage(G, { name: it.name, ctrl: it.ctrl }, it.target, it.power); } },
    'Drain Life': { x: true, target: 'any', *resolve(G, it) { const c = typeof it.target === 'number' && find(G, it.target), cap = c ? pt(G, c)[1] : G.p[+it.target[1]].life, n = damage(G, { name: it.name, ctrl: it.ctrl }, it.target, it.x); gain(G, it.ctrl, Math.min(n, Math.max(0, cap))); } },
    Scour: { target: 'enchantment', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl, n = c.name; log(G, `${n} is exiled.`, p); move(G, c, 'exile'); purge(G, p, n); } },
    'Cleansing Meditation': { *resolve(G, it) { const back = threshold(G, it.ctrl), l = G.bf.filter(c => is(c, 'Enchantment')); R.destroyAll(G, l, it.ctrl); if (back) for (const c of l) if (c.zone === 'gy' && c.owner === it.ctrl) yield* enter(G, c, it.ctrl); } },
    // Hands and graveyards
    Unmask: { target: 'player', *resolve(G, it) { const c = yield* takeFrom(G, it, c => !type(c.name, 'Land')); if (c) { log(G, `${P$(G, c.owner)} discards ${c.name}.`, c.owner); toss(G, c.owner, c); } } },
    Lobotomy: { target: 'player', *resolve(G, it) { const c = yield* takeFrom(G, it, c => !isBasic(c)); if (c) purge(G, c.owner, c.name); } },
    "Gerrard's Verdict": { target: 'player', *resolve(G, it) { const l = (yield* discard(G, +it.target[1], 2, it.name)) || []; gain(G, it.ctrl, 3 * l.filter(c => type(c.name, 'Land')).length); } },
    Stupor: { target: 'opponent', *resolve(G, it) { const p = +it.target[1]; randomDiscard(G, p); yield* discard(G, p, 1, it.name); } },
    'Chain of Smog': { target: 'player', *resolve(G, it) { const p = +it.target[1]; yield* discard(G, p, 2, it.name); const l = legal(G, 'player', p, it.name); if (l.length && (yield { kind: 'yesno', p, src: it.name, prompt: 'Copy Chain of Smog?', why: 'smog' })) yield* copySpell(G, { ctrl: p, name: it.name, target: l[0], spec: 'player', resolve: it.resolve }, true); } },
    Exhume: { *resolve(G, it) { const got = []; for (const p of [G.active, other(G.active)]) { const l = G.p[p].gy.filter(creatureCard); if (!l.length) continue; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Put a creature card onto the battlefield', src: it.name, why: 'raise' }; got.push([o, p]); } for (const [o, p] of got) yield* raise(G, o, p); } },
    Reanimate: { target: 'gyCreature', *resolve(G, it) { const n = CARDS[card(G, it.target).name].mv; yield* raise(G, it.target, it.ctrl); payLife(G, it.ctrl, n); } }, Death: { target: 'myGyCreature', *resolve(G, it) { const n = CARDS[card(G, it.target).name].mv; yield* raise(G, it.target, it.ctrl); payLife(G, it.ctrl, n); } },
    Life: { *resolve(G, it) { for (const c of G.bf) if (c.ctrl === it.ctrl && isLand(c)) rise(G, c, [1, 1], [], '', []); } },
    Recoup: { target: 'mySorceryGy', *resolve(G, it) { const c = card(G, it.target); c.lent = G.turn; log(G, `${c.name} gains flashback this turn.`, it.ctrl); } },
    'Ill-Gotten Gains': { *resolve(G, it) { it.exiles = true; const P = [G.active, other(G.active)]; for (const p of P) { const H = G.p[p].hand.slice(); if (H.length) log(G, `${P$(G, p)} discards ${H.map(c => c.name).join(', ')}.`, p); H.forEach(c => toss(G, p, c)); }
      for (const p of P) { const l = G.p[p].gy; if (!l.length) continue; const a = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: Math.min(3, l.length), prompt: 'Return up to three cards to your hand', src: it.name, why: 'gains', sorted: true }; const cs = a.map(o => l.find(c => c.oid === o)); cs.forEach(c => move(G, c, 'hand')); log(G, cs.length ? `${P$(G, p)} returns ${cs.map(c => c.name).join(', ')}.` : `${P$(G, p)} returns nothing.`, p); } } },
    // Cards and mana
    'Cabal Ritual': { *resolve(G, it) { ink(G, it.ctrl, threshold(G, it.ctrl) ? 'BBBBB' : 'BBB'); } }, 'Infernal Contract': { *resolve(G, it) { yield* draw(G, it.ctrl, 4); const n = Math.ceil(G.p[it.ctrl].life / 2); if (n > 0) { lose(G, it.ctrl, n); log(G, `${P$(G, it.ctrl)} loses ${n} life (${G.p[it.ctrl].life}).`, it.ctrl); } } },
    'Deep Analysis': { target: 'player', ok: (G, p, c, v) => v !== 'flash' || G.p[p].life >= 3, *pay(G, p, c, it) { if (it.flash) payLife(G, p, 3); }, *resolve(G, it) { yield* draw(G, +it.target[1], 2); } },
    'Skeletal Scrying': { x: true, cap: (G, p) => G.p[p].gy.length, *pre(G, p, c, it) { const l = G.p[p].gy; it.paid = !it.x ? [] : l.length === it.x ? l.map(x => x.oid) : yield { kind: 'choose', p, from: l.map(x => x.oid), min: it.x, max: it.x, prompt: `Exile ${it.x} cards from your graveyard`, src: c.name, why: 'delve', cancel: true }; return !!it.paid; }, *pay(G, p, c, it) { for (const o of it.paid) move(G, card(G, o), 'exile'); }, *resolve(G, it) { yield* draw(G, it.ctrl, it.x); if (it.x) { lose(G, it.ctrl, it.x); log(G, `${P$(G, it.ctrl)} loses ${it.x} life (${G.p[it.ctrl].life}).`, it.ctrl); } } },
    Meditate: { *resolve(G, it) { yield* draw(G, it.ctrl, 4); G.p[it.ctrl].skip = (G.p[it.ctrl].skip || 0) + 1; } }, 'Words of Wisdom': { *resolve(G, it) { yield* draw(G, it.ctrl, 2); yield* draw(G, other(it.ctrl), 1); } }, 'Stroke of Genius': { x: true, target: 'player', *resolve(G, it) { yield* draw(G, +it.target[1], it.x); } },
    'Tolarian Winds': { *resolve(G, it) { const H = G.p[it.ctrl].hand.slice(); if (H.length) log(G, `${P$(G, it.ctrl)} discards ${H.map(c => c.name).join(', ')}.`, it.ctrl); H.forEach(c => toss(G, it.ctrl, c)); yield* draw(G, it.ctrl, H.length); } },
    'Merchant Scroll': { *resolve(G, it) { yield* toHand(G, it.ctrl, d => d.types.includes('Instant') && d.colors.includes('U'), 'Find a blue instant', it.name, 'tutor'); } }, 'Worldly Tutor': { *resolve(G, it) { yield* R.toTop(G, it.ctrl, d => d.types.includes('Creature'), 'Find a creature card', it.name); } },
    'Cunning Wish': { *resolve(G, it) { const p = it.ctrl, l = G.v >= 7 ? R.outside(G, p, d => d.types.includes('Instant')) : G.p[p].side.filter(c => type(c.name, 'Instant')); it.exiles = true; const [o] = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: `Take an instant from your sideboard${G.ms && G.v >= 7 ? ' or from exile' : ''}`, src: it.name, why: 'wish', sorted: true } : [], c = l.find(x => x.oid === o); if (G.v >= 7) return R.wished(G, p, c); log(G, `${P$(G, p)} takes ${c ? c.name : 'nothing'} from their sideboard.`, p); if (c) move(G, c, 'hand'); } },
    Tinker: { ok: (G, p) => artifacts(G, p).length > 0, ...costs({ from: artifacts, prompt: 'Sacrifice an artifact', why: 'tinker', then: (G, c) => { if (c && c.zone === 'bf') sacrifice(G, c); } }), *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, d => d.types.includes('Artifact'), 'Put an artifact onto the battlefield', it.name, 'bring'); log(G, c ? `${P$(G, p)} finds ${c.name}.` : `${P$(G, p)} finds nothing.`, p); if (c) yield* enter(G, c, p); shuffle(G, G.p[p].lib); } },
    'Show and Tell': { *resolve(G, it) { const got = []; for (const p of [G.active, other(G.active)]) { const l = G.p[p].hand.filter(c => R.isPerm(c.name)), [o] = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'Put a card from your hand onto the battlefield', src: it.name, why: 'show' } : []; if (o !== undefined) got.push([l.find(c => c.oid === o), p]); } for (const [c, p] of got) { log(G, `${P$(G, p)} puts ${c.name} onto the battlefield.`, p); yield* enter(G, c, p); } } },
    'Hunting Pack': { *resolve(G, it) { tokens(G, it.ctrl, 'Beast Token', 1, '4/4 Beast'); } },
  });
  // Arcane Denial: both players draw at the next upkeep.
  SPELL['Arcane Denial'] = { target: 'spell', *resolve(G, it) { const s = G.stack.find(x => x.sid === it.target), q = s.ctrl; counter(G, it.target); soon(G, q, it.name, 'You may draw up to two cards', function* () { const n = yield { kind: 'number', p: q, min: 0, max: 2, prompt: 'Arcane Denial: draw how many cards?', src: it.name, why: 'upto' }; if (n) yield* draw(G, q, n); }); soon(G, it.ctrl, it.name, 'Draw a card', function* () { yield* draw(G, it.ctrl, 1); }); } };
  // Sacrifice a creature and remember its power.
  function powerCost() { const s = sacCost(null, 'a creature'); return { ...s, *pay(G, p, c, it) { it.power = Math.max(0, pt(G, find(G, it.paid[0]))[0]); yield* s.pay(G, p, c, it); } }; }

  // ---------- creatures ----------
  const own = (f, text, run) => (G, c, it) => { if (it.ctrl === c.ctrl && f(G, it)) { const oid = c.oid; trigger(G, c.ctrl, c, text, { *resolve() { const x = find(G, oid); if (x) run(G, x); } }); } };
  CASTS['Skittering Skirge'] = own((G, it) => it.faceDown || CARDS[it.name].types.includes('Creature'), 'Sacrifice Skittering Skirge', (G, x) => sacrifice(G, x));
  CASTS['Quirion Dryad'] = own((G, it) => !it.faceDown && /[WUBR]/.test(CARDS[it.name].colors), 'Put a +1/+1 counter on it', (G, x) => plus(x, 1));
  CASTS['Presence of the Master'] = (G, c, it) => { if (!it.faceDown && CARDS[it.name].types.includes('Enchantment')) trigger(G, c.ctrl, c, `Counter ${it.name}`, { *resolve() { counter(G, it.sid); } }); };
  const grown = (G, c) => threshold(G, c.ctrl); BONUS['Mystic Crusader'] = BONUS['Putrid Imp'] = (G, c) => grown(G, c) ? [1, 1] : [0, 0]; GAINS['Mystic Crusader'] = (G, c) => grown(G, c) ? ['flying'] : []; STAY['Putrid Imp'] = grown;
  const openLand = (G, p) => G.bf.some(x => x.ctrl === p && isLand(x) && !x.tapped); HALT['Veteran Brawlers'] = (G, o, c) => o === c && openLand(G, other(c.ctrl)); STAY['Veteran Brawlers'] = (G, b) => openLand(G, b.ctrl);
  HALT['Ensnaring Bridge'] = (G, o, c) => pt(G, c)[0] > G.p[o.ctrl].hand.length;
  ATTACKS['Soltari Champion'] = (G, p, c) => { const oid = c.oid; trigger(G, p, c, 'Your other creatures get +1/+1', { *resolve() { for (const x of creatures(G, p)) if (x.oid !== oid) pump(x, 1); } }); };
  HITS['Shadowmage Infiltrator'] = (G, src, target, n, fight) => { if (fight && typeof target === 'string') trigger(G, src.ctrl, src.card, 'You may draw a card', { *resolve() { if (yield { kind: 'yesno', p: src.ctrl, src: src.name, prompt: 'Draw a card?', why: 'draw' }) yield* draw(G, src.ctrl, 1); } }); };
  SIZE['Multani, Maro-Sorcerer'] = G => { const n = G.p[0].hand.length + G.p[1].hand.length; return [n, n]; }; SIZE['Sutured Ghoul'] = (G, c) => c.meal || [0, 0];
  ENTERS['Sutured Ghoul'] = function* (G, c, p) { const l = G.p[p].gy.filter(x => x !== c && creatureCard(x)), a = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: l.length, prompt: 'Exile creature cards: the Ghoul gets their power and toughness', src: c.name, why: 'meal' } : []; const s = [0, 0]; for (const o of a) { const x = l.find(y => y.oid === o); CARDS[x.name].pt.forEach((v, i) => { s[i] += +v || 0; }); move(G, x, 'exile'); } log(G, `Sutured Ghoul is ${s.join('/')}.`, p); return { meal: s }; };
  EACH['Verdant Force'] = ['Create a 1/1 Saproling', function* (G, p, c) { tokens(G, c.ctrl, 'Saproling Token', 1, '1/1 Saproling'); }];
  SEES['Soul Warden'] = (G, o, c) => { if (o !== c && isCreature(G, c)) trigger(G, o.ctrl, o, 'Gain 1 life', { *resolve() { gain(G, o.ctrl, 1); } }); };
  AURA['Dragon Breath'] = (G, p) => { const l = legal(G, 'creature', p, 'Dragon Breath'); return creatures(G).filter(c => l.includes(c.oid) || G.bf.some(a => a.on === c.oid && a.name === 'Dragon Breath')); }; WEARS['Dragon Breath'] = ['haste'];
  BLOCKS['Karn, Silver Golem'] = (G, c) => { const oid = c.oid; trigger(G, c.ctrl, c, 'Karn gets -4/+4', { *resolve() { pump(find(G, oid), -4, 4); } }); };
  Object.assign(ETB, {
    'Avalanche Riders': ['Destroy a land', 'land', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }],
    'Cavern Harpy': ['Return a blue or black creature you control to its owner', null, function* (G, it) { const l = creatures(G, it.ctrl).filter(c => /[UB]/.test(colorsOf(G, c))); if (!l.length) return; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Return a blue or black creature to its owner\'s hand', src: it.name, why: 'gate' }; bounce(G, find(G, o)); }],
    'Cloud of Faeries': ['Untap up to two lands', null, function* (G, it) { yield* untapLands(G, it.ctrl, 2, it.name); }], "Man-o'-War": ['Return a creature to its owner', 'creature', function* (G, it) { bounce(G, find(G, it.target)); }],
    'Raven Familiar': ['Look at your top three cards and take one', null, function* (G, it) { yield* dig(G, it.ctrl, 3, it.name); }],
    'Rishadan Cutpurse': ['They sacrifice a permanent unless they pay {1}', null, function* (G, it) { const p = other(it.ctrl); if (plan(G, p, cost('1')) && (yield { kind: 'yesno', p, src: it.name, prompt: 'Pay {1}, or sacrifice a permanent?', why: 'tax' })) return void (pay(G, p, cost('1')), log(G, `${P$(G, p)} pays {1}.`, p)); yield* giveUp(G, p, 1, it.name); }],
    "Dromar's Cavern": ['Return a non-Lair land, or sacrifice it', null, lair], "Crosis's Catacombs": ['Return a non-Lair land, or sacrifice it', null, lair],
  });
  function* giveUp(G, p, n, src) { const l = G.bf.filter(c => c.ctrl === p); n = Math.min(n, l.length); if (!n) return; const a = n === l.length ? l.map(c => c.oid) : yield { kind: 'choose', p, from: l.map(c => c.oid), min: n, max: n, prompt: `Sacrifice ${n} permanent${n > 1 ? 's' : ''}`, src, why: 'giveup' }; for (const o of a) sacrifice(G, find(G, o)); }

  // ---------- artifacts, enchantments and lands ----------
  Object.assign(TAX, { 'Defense Grid': (G, o, p) => G.active === p ? 0 : 3, 'Helm of Awakening': () => -1, 'Sapphire Medallion': (G, o, p, c) => o.ctrl === p && c.colors.includes('U') ? -1 : 0 });
  EACH['Bottomless Pit'] = ['Discard a card at random', function* (G, p) { randomDiscard(G, p); }];
  EACH['The Rack'] = ['Damage for each card short of three in hand', function* (G, p, c) { damage(G, { name: c.name, ctrl: c.ctrl }, 'p' + p, 3 - G.p[p].hand.length); }, (G, p, c) => p !== c.ctrl];
  UPKEEP['Phyrexian Arena'] = ['Draw a card and lose 1 life', function* (G, p) { yield* draw(G, p, 1); lose(G, p, 1); log(G, `${P$(G, p)} loses 1 life (${G.p[p].life}).`, p); }, true];
  UPKEEP.Smokestack = ['You may add a soot counter', function* (G, p, c) { if (yield { kind: 'yesno', p, src: c.name, prompt: `Put a soot counter on Smokestack? It has ${c.counters}.`, why: 'soot' }) { c.counters++; log(G, `Smokestack has ${c.counters} soot counter${c.counters > 1 ? 's' : ''}.`, p); } }];
  EACH.Smokestack = ['Sacrifice a permanent for each soot counter', function* (G, p, c) { yield* giveUp(G, p, c.counters, c.name); }];
  SIZE['Minion Token'] = (G, c) => [c.x || 0, c.x || 0];
  ENTERS['Phyrexian Processor'] = function* (G, c, p) { const n = yield { kind: 'number', p, min: 0, max: Math.max(0, G.p[p].life), prompt: 'Phyrexian Processor: pay how much life?', src: c.name, why: 'processor' }; if (n) payLife(G, p, n); return { x: n }; };
  const cycleFor = (sub, mana) => ({ label: `Discard: find a ${sub}`, from: 'hand', mana, ok: () => true, *pay(G, p, c) { log(G, `${P$(G, p)} cycles ${c.name}.`, p); toss(G, p, c); }, *resolve(G, it) { yield* toHand(G, it.ctrl, d => d.subs.includes(sub), `Find a ${sub} card`, it.name, 'fetch'); } });
  const tapPay = s => ({ ...s, ok: (G, p, c) => ready(G, c) && s.ok(G, p, c), *pay(G, p, c, it) { tapIt(G, c); yield* s.pay(G, p, c, it); } });
  Object.assign(ABIL, {
    'Eternal Dragon': [cycleFor('Plains', '2'), { label: 'Return it to your hand', from: 'gy', mana: '3WW', ok: (G, p) => G.active === p && G.step === 'upkeep', *pay() { }, *resolve(G, it) { const c = it.src; if (c.zone === 'gy' && c.oid === it.oid) { log(G, `Eternal Dragon returns to ${P$(G, it.ctrl)}'s hand.`, it.ctrl); move(G, c, 'hand'); } } }],
    'Mother of Runes': [{ label: 'Protect a creature of yours from a color', target: 'myCreature', ...tap, *resolve(G, it) { const k = yield pickColor(it.ctrl, it.name, 'protect'), c = find(G, it.target); c.guard = (c.guard || '') + 'WUBRG'[k]; log(G, `${cap(ref(c))} has protection from ${COLOR[k].toLowerCase()} this turn.`, it.ctrl); } }],
    Whipcorder: [{ label: 'Tap a creature', mana: 'W', target: 'creature', ...tap, *resolve(G, it) { tapIt(G, find(G, it.target)); } }], 'Icy Manipulator': [{ label: 'Tap an artifact, creature or land', mana: '1', target: 'tappable', ...tap, *resolve(G, it) { tapIt(G, find(G, it.target)); } }],
    'Putrid Imp': [{ label: 'Discard a card: flying this turn', ok: hasCard(), ...discardCost(null, 'Discard a card'), *resolve(G, it) { const c = find(G, it.oid); if (c) c.gain = [...(c.gain || []), 'flying']; } }],
    'Thrashing Wumpus': [{ label: '1 damage to each creature and each player', mana: 'B', ...free, resolve: hitAll(1, 'Thrashing Wumpus') }], 'Cavern Harpy': [{ label: 'Pay 1 life: return it to your hand', ok: (G, p) => G.p[p].life >= 1, *pay(G, p) { payLife(G, p, 1); }, *resolve(G, it) { bounce(G, find(G, it.oid)); } }],
    'Sylvan Safekeeper': [{ label: 'Sacrifice a land: a creature gains shroud', target: 'myCreature', ok: (G, p) => G.bf.some(c => c.ctrl === p && isLand(c)), ...costs({ from: (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c)), prompt: 'Sacrifice a land', why: 'bowl', then: (G, c) => sacrifice(G, c) }), *resolve(G, it) { const c = find(G, it.target); c.gain = [...(c.gain || []), 'shroud']; } }],
    'Goblin Welder': [{ label: 'Trade an artifact for one in that graveyard', target: 'welded', ...tap, *pre(G, p, c, it) { const l = G.p[find(G, it.target).ctrl].gy.filter(x => type(x.name, 'Artifact')), a = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(x => x.oid), min: 1, max: 1, prompt: 'Which artifact comes back?', src: c.name, why: 'weld', cancel: true }; it.two = a && a[0]; return !!it.two; },
      *resolve(G, it) { const a = find(G, it.target), p = a.ctrl, b = G.p[p].gy.find(x => x.oid === it.two); if (!b) return log(G, 'The artifact card is gone, so nothing happens.', it.ctrl); sacrifice(G, a); log(G, `${b.name} returns to the battlefield.`, p); yield* enter(G, b, p); } }],
    'Karn, Silver Golem': [{ label: 'An artifact becomes a creature', mana: '1', target: 'thing', ...free, *resolve(G, it) { const c = find(G, it.target), n = base(c).mv; rise(G, c, [n, n], [], colorsOf(G, c), [], true); log(G, `${c.name} becomes a ${n}/${n} creature.`, c.ctrl); } }],
    'Altar of Dementia': [{ label: 'Sacrifice a creature: a player mills its power', target: 'player', ...powerCost(), *resolve(G, it) { mill(G, +it.target[1], it.power); } }],
    'Chromatic Sphere': [{ label: 'Sacrifice: one mana of any color, draw a card', mana: '1', now: true, draws: true, skipSelf: true, ...tapSac, *pre(G, p, c, it) { it.color = yield pickColor(p, c.name, 'mana', true); return it.color !== null; }, *resolve(G, it) { ink(G, it.ctrl, 'WUBRG'[it.color]); yield* draw(G, it.ctrl, 1); } }],
    "Lion's Eye Diamond": [{ label: 'Discard your hand, sacrifice: three mana of one color', now: true, ok: () => true, *pre(G, p, c, it) { it.color = yield pickColor(p, c.name, 'mana', true); return it.color !== null; }, *pay(G, p, c) { const H = G.p[p].hand.slice(); if (H.length) log(G, `${P$(G, p)} discards ${H.map(x => x.name).join(', ')}.`, p); sacrifice(G, c); H.forEach(x => toss(G, p, x)); }, *resolve(G, it) { ink(G, it.ctrl, 'WUBRG'[it.color].repeat(3)); } }],
    'Mind Stone': [{ label: 'Sacrifice: draw a card', mana: '1', skipSelf: true, ...tapSac, *resolve(G, it) { yield* draw(G, it.ctrl, 1); } }],
    "Nevinyrral's Disk": [{ label: 'Destroy all artifacts, creatures and enchantments', mana: '1', ...tap, *resolve(G, it) { R.destroyAll(G, G.bf.filter(c => is(c, 'Artifact') || is(c, 'Enchantment') || isCreature(G, c)), it.ctrl); } }],
    "Mishra's Helix": [{ label: 'Tap X lands', x: true, ...tap, *pre(G, p, c, it) { const l = legal(G, 'land', p, c.name), n = Math.min(it.x, l.length); it.many = !n ? [] : yield { kind: 'choose', p, from: l, min: n, max: n, prompt: `Tap ${n} land${n > 1 ? 's' : ''}`, src: c.name, why: 'helix', cancel: true }; return !!it.many; }, *resolve(G, it) { for (const o of it.many) { const c = find(G, o); if (c) tapIt(G, c); } } }],
    'Phyrexian Processor': [{ label: 'Create a Minion the size of the life you paid', mana: '4', ...tap, *pay(G, p, c, it) { tapIt(G, c); it.size = c.x; }, *resolve(G, it) { const t = token(G, it.ctrl, 'Minion Token'); if (G.v >= 7) t.x = it.size; else t.plus = [it.size, it.size]; log(G, `${P$(G, it.ctrl)} creates a ${it.size}/${it.size} Minion.`, it.ctrl); } }],
    "Jester's Cap": [{ label: 'Sacrifice: exile three cards from a library', mana: '2', target: 'player', ...tapSac, *resolve(G, it) { const p = +it.target[1], L = G.p[p].lib, n = Math.min(3, L.length); if (!n) return; const a = yield { kind: 'choose', p: it.ctrl, from: L.map(c => c.oid), min: n, max: n, prompt: `Exile ${n} cards from ${P$(G, p)}'s library`, src: it.name, why: 'cap', sorted: true }; const l = a.map(o => L.find(c => c.oid === o)); l.forEach(c => move(G, c, 'exile')); shuffle(G, L); log(G, `${l.map(c => c.name).join(', ')} are exiled from ${P$(G, p)}'s library.`, p); } }],
    'Rejuvenation Chamber': [{ label: 'Gain 2 life', ...tap, *resolve(G, it) { gain(G, it.ctrl, 2); } }], 'Dragon Breath': [{ label: 'The creature gets +1/+0', mana: 'R', ok: (G, p, c) => !!find(G, c.on), *pay(G, p, c, it) { it.on = c.on; }, *resolve(G, it) { pump(find(G, it.on), 1, 0); } }],
    'Cabal Pit': [{ label: 'Sacrifice: a creature gets -2/-2', mana: 'B', skipSelf: true, target: 'creature', ok: (G, p, c) => R.able(G, c) && threshold(G, p), pay: tapSac.pay, *resolve(G, it) { pump(find(G, it.target), -2); } }],
    'Ghitu Encampment': [wake('Becomes a 2/1 first strike Warrior this turn', '1R', [2, 1], ['Warrior'], 'R', ['first strike'])],
    'Kor Haven': [{ label: 'An attacker deals no combat damage', mana: '1W', skipSelf: true, target: 'attacker', ...tap, *resolve(G, it) { const x = G.combat && G.combat.att.find(y => y.a === it.target); if (x) { x.noDamage = true; log(G, `Kor Haven stops ${ref(find(G, it.target))}'s damage.`, it.ctrl); } } }],
  });
  const outnumbered = (G, c) => creatures(G, c.ctrl).length <= creatures(G, other(c.ctrl)).length;
  HALT['Goblin Goon'] = (G, o, c) => o === c && outnumbered(G, c); STAY['Goblin Goon'] = (G, b) => outnumbered(G, b);
  ABIL['Zuran Orb'] = [{ label: 'Sacrifice a land: gain 2 life', ok: (G, p) => G.bf.some(c => c.ctrl === p && isLand(c)), ...costs({ from: (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c)), prompt: 'Sacrifice a land', why: 'bowl', then: (G, c) => sacrifice(G, c) }), *resolve(G, it) { gain(G, it.ctrl, 2); } }];
  ALT.Pyrokinesis = exileFrom('R', 'red');
  SPELL.Pyrokinesis = { target: 'creature',
    *pre(G, p, c, it) {
      const l = legal(G, 'creature', p, c.name).filter(o => o !== it.target), more = l.length ? yield { kind: 'choose', p, from: l, min: 0, max: Math.min(3, l.length), prompt: 'Other creatures to share the 4 damage', src: c.name, why: 'pyro', cancel: true } : []; if (!more) return false;
      const all = [it.target, ...more]; it.shares = []; let left = 4; for (const [i, o] of all.entries()) { const rest = all.length - 1 - i, n = !rest ? left : left - rest <= 1 ? 1 : yield { kind: 'number', p, min: 1, max: left - rest, prompt: `Pyrokinesis: damage to ${nameOf(G, o)}`, src: c.name, about: o, why: 'share', cancel: true }; if (n === null) return false; it.shares.push([o, n]); left -= n; } return true;
    },
    *resolve(G, it) { const l = legal(G, 'creature', it.ctrl, it.name); for (const [o, n] of it.shares) if (l.includes(o)) damage(G, { name: it.name, ctrl: it.ctrl }, o, n); } };
  // For classic.js.
  Object.assign(R, { stop, taxed, dig, bounce, costs, discardCost, hasCard, sacCost, raise, scry, takeFrom, wake, pickColor, COLOR });
  // ---------- cards that came with a deck picture ----------
  LEAVE['Parallax Tide'] = (G, c) => { const link = c.link; trigger(G, c.ctrl, c, 'Return the cards exiled with Parallax Tide', { ltb: 1, *resolve() { const back = link.cards.filter(o => o.c.zone === 'exile' && o.c.oid === o.oid).map(o => o.c); for (const x of back) { log(G, `${x.name} returns from Parallax Tide.`, x.owner); yield* enter(G, x, x.owner); } } }); };
  ABIL['Parallax Tide'] = [{ label: 'Remove a counter: exile a land', target: 'land', ok: (G, p, c) => c.counters > 0, *pay(G, p, c, it) { c.counters--; it.link = c.link; }, *resolve(G, it) { const c = find(G, it.target); log(G, `Parallax Tide exiles ${ref(c)}.`, it.ctrl); move(G, c, 'exile'); it.link.cards.push({ c, oid: c.oid }); } }];
  TARGETS.afoot = (G, p) => TARGETS.attacker(G, p).filter(o => !kwOf(G, find(G, o)).includes('flying'));
  ABIL.Quicksand = [{ label: 'Sacrifice: a walking attacker gets -1/-2', target: 'afoot', skipSelf: true, ...tapSac, *resolve(G, it) { const c = find(G, it.target); pump(c, -1, -2); log(G, `${cap(ref(c))} sinks: -1/-2 this turn.`, it.ctrl); } }];
  // Taking a creature for good. X is chosen first, so only creatures that small can be picked.
  const mvOf = (G, c) => c.faceDown ? 0 : base(c).mv, preyFor = (G, p, x) => legal(G, 'creature', p, 'Dominate').filter(o => mvOf(G, find(G, o)) <= x);
  SPELL.Dominate = { ok: (G, p) => preyFor(G, p, 99).some(o => plan(G, p, PM.spellCost(G, p, CARDS.Dominate, 'normal', mvOf(G, find(G, o))))), x: true,
    *pre(G, p, c, it) { const l = preyFor(G, p, it.x); if (!l.length) { log(G, `No creature has a mana value of ${it.x} or less.`, p); return false; } it.target = yield { kind: 'target', p, options: l, prompt: `Dominate: choose a creature with mana value ${it.x} or less`, src: c.name, cancel: true }; if (it.target === null) return false; it.spec = 'creature'; return true; },
    *resolve(G, it) { const c = find(G, it.target); if (!c || mvOf(G, c) > it.x) return; c.got = it.ctrl; c.gotAt = G.oid++; if (c.borrow) c.borrow = null; if (c.ctrl === it.ctrl) return; c.ctrl = it.ctrl; c.sick = true; if (G.v >= 4 && !c.faceDown && CARDS[c.name].echo) c.echo = true; if (G.combat) quit(G, c); log(G, `${P$(G, it.ctrl)} takes control of ${ref(c)}.`, it.ctrl); } };
})(typeof window !== 'undefined' ? window : globalThis);
