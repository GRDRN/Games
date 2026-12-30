// What the Modern cards do (Eighth Edition on). Like classic.js, this fills the engine's tables, card by card.
// Keywords such as infect, delve, convoke, persist, overload and hexproof, and lands that change each other's types, live in engine.js.
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, pt, isCreature, isLand, isBasic, creatures, legal, plan, cost, other, subsOf, colorsOf, base, ready, card, nameOf, onBf, kwOf } = PM;
  const { SPELL, ETB, ABIL, LORD, SIZE, BONUS, WEAR, GAINS, LEAVE, DIES, GONE, ENTERS, AURA, SEES, START, DRAWS, MAKES, TARGETS, CASTS, TAX, BANS, STUCK, DODGE, ATTACKS, UPKEEP, EACH, ENDS, DAWN, TOSSED, LENDS, DORMANT, BURIED, HAUNTED, SHELL, BLANK, SELF, GRANTS } = R;
  const { is, log, ref, cap, move, enter, trigger, token, sacrifice, destroy, destroyAll, draw, mill, lose, gain, damage, discard, toss, shuffle, search, toHand, showHand, pickCreature, counter, copySpell, later, tapIt, pay, landSubs, controls, wreck, burn, wipe, sac, tap, tapSac, backOnTop, isPerm, stripped, costs, discardCost, sacCost, raise, takeFrom, wake, pickColor, bounce, scry2, basicFor, clone, seen, shrink, symbols, steel, isSpell, sheltered } = R;
  const P$ = (G, p) => G.names[p], free = { ok: () => true, *pay() { } }, has = (c, t) => CARDS[c.name].types.includes(t), creatureCard = c => has(c, 'Creature'), landCard = c => has(c, 'Land');
  const pump = (c, p, t = p) => { if (c) { c.boost = (c.boost || 0) + p; c.tough = (c.tough || 0) + t; } }, grant = (c, ...k) => { if (c) c.gain = [...(c.gain || []), ...k]; };
  const { grow } = R, counters = c => c.plus && c.plus[0] > 0 ? c.plus[0] : 0;
  const ink = (G, p, s) => { const P = G.p[p]; P.pool = P.pool.slice(); for (const ch of s) P.pool[R.slot(ch)]++; };
  const spell = it => ({ name: it.name, ctrl: it.ctrl }), from = c => ({ name: c.name, ctrl: c.ctrl, card: c }), face = p => 'p' + p;
  const payLife = (G, p, n) => { lose(G, p, n); log(G, `${P$(G, p)} loses ${n} life (${G.p[p].life}).`, p); };
  const say = l => l.map(c => c.name).join(', '), mine = (G, p, f) => G.bf.filter(c => c.ctrl === p && f(c)), artifacts = (G, p) => mine(G, p, c => is(c, 'Artifact') && !c.faceDown).length, metal = (G, p) => artifacts(G, p) >= 3;
  const landed = (G, p) => G.p[p].landed === G.turn, mv = c => c.faceDown ? 0 : base(c).mv;
  // Permanents that enter together all see each other enter.
  function* together(G, f) { G.wave = []; yield* f(); const l = G.wave; G.wave = null; for (const c of l) if (c.zone === 'bf') seen(G, c); }
  const make = (G, p, n, name, text) => { const l = []; for (let i = 0; i < n; i++) l.push(token(G, p, name)); if (n) log(G, `${P$(G, p)} creates ${text}.`, p); return l; };
  const top = (G, p, n) => G.p[p].lib.slice(0, n);
  // Look at the top cards and take one that fits; the rest go to the bottom.
  const sift = (n, ok, what) => ({ *resolve(G, it) {
    const p = it.ctrl, l = top(G, p, n), fit = l.filter(c => ok(CARDS[c.name])); if (!l.length) return;
    const [o] = yield { kind: 'choose', p, from: fit.map(c => c.oid), min: 0, max: fit.length ? 1 : 0, prompt: `You see ${say(l)}. ${fit.length ? `Take ${what}?` : `There is no ${what.replace(/^an? /, '')} to take`}`, src: it.name, why: 'sift' }, c = l.find(x => x.oid === o);
    if (c) { move(G, c, 'hand').known = true; log(G, `${P$(G, p)} takes ${c.name}.`, p); } else log(G, `${P$(G, p)} takes nothing.`, p); for (const x of l) if (x !== c) move(G, x, 'lib', 'bottom');
  } });

  // ---------- targets ----------
  const cast = f => G => PM.spells(G).filter(s => !s.faceDown && f(s, CARDS[s.name])).map(s => s.sid), inPlay = (G, f) => G.bf.filter(f).map(c => c.oid), body = f => (G, p) => creatures(G).filter(c => f(G, c, p)).map(c => c.oid);
  Object.assign(TARGETS, {
    cheap: G => inPlay(G, c => !isLand(c) && mv(c) <= 3), repeal: (G, p) => inPlay(G, c => !isLand(c) && !!plan(G, p, { generic: mv(c), need: [0, 1, 0, 0, 0, 0] })), whiteOrBlue: body((G, c) => /[WU]/.test(colorsOf(G, c))), redOrGreenSpell: cast((s, d) => /[RG]/.test(s.ink || d.colors)),
    ground: body((G, c) => !kwOf(G, c).includes('flying')), theirSpell: (G, p) => PM.spells(G).filter(s => s.ctrl !== p).map(s => s.sid), another: body((G, c) => c.oid !== G.skip), otherCreature: body((G, c, p) => !(c.name === 'Olivia Voldaren' && c.ctrl === p)), myArtOrCreature: (G, p) => inPlay(G, c => c.ctrl === p && (is(c, 'Artifact') || isCreature(G, c))),
    blinkmoth: body((G, c) => subsOf(G, c).includes('Blinkmoth')), vampire: body((G, c) => subsOf(G, c).includes('Vampire')), notAngel: body((G, c, p) => c.ctrl === p && !subsOf(G, c).includes('Angel')), artCreature: body((G, c) => is(c, 'Artifact')), theirRG: body((G, c, p) => c.ctrl !== p && /[RG]/.test(colorsOf(G, c))),
    legend: G => inPlay(G, c => !c.faceDown && has(c, 'Legendary')), burnable: G => PM.spells(G).filter(s => /Instant|Sorcery/.test((CARDS[s.name] || { type: '' }).type)).map(s => s.sid), onStack: G => G.stack.filter(s => !s.fight).map(s => s.sid),
    fastGy: (G, p) => G.p[p].gy.filter(c => has(c, 'Instant') || has(c, 'Sorcery')).map(c => c.oid), blazed: (G, p) => legal(G, 'face', p, 'Searing Blaze').filter(t => legal(G, 'creature', p, 'Searing Blaze').some(o => find(G, o).ctrl === (typeof t === 'number' ? find(G, t).ctrl : +t[1]))),
  });

  // ---------- burn and removal ----------
  const sure = it => ({ ...spell(it), sure: true });
  Object.assign(SPELL, {
    'Abrupt Decay': wreck('cheap'), Terminate: wreck('creature', true), 'Slaughter Pact': { target: 'nonblack', *resolve(G, it) {
      destroy(G, find(G, it.target), it.ctrl); const p = it.ctrl; later(G, { at: 'upkeep', on: p, after: G.active === p ? G.turn : 0, ctrl: p, src: { name: it.name }, text: 'Pay {2}{B} or lose the game', *resolve() {
        const k = cost('2B'); if (plan(G, p, k) && (yield { kind: 'yesno', p, src: it.name, prompt: 'Pay {2}{B} for Slaughter Pact? If you don\'t, you lose the game.', why: 'pact' })) { pay(G, p, k); log(G, `${P$(G, p)} pays for Slaughter Pact.`, p); } else G.p[p].out = `${P$(G, p)} didn't pay for Slaughter Pact.`; } }); } },
    'Maelstrom Pulse': { target: 'nonland', *resolve(G, it) { const c = find(G, it.target); destroyAll(G, c.faceDown ? [c] : G.bf.filter(x => x === c || !x.faceDown && !isLand(x) && x.name === c.name), it.ctrl); } },
    Dismember: { target: 'creature', *resolve(G, it) { pump(find(G, it.target), -5); } },
    Damnation: { *resolve(G, it) { for (const c of creatures(G)) destroy(G, c, it.ctrl, true); } }, Boil: wipe((G, c) => isLand(c) && landSubs(G, c).includes('Island')), 'Creeping Corrosion': wipe((G, c) => is(c, 'Artifact')),
    'Fracturing Gust': { *resolve(G, it) { const l = G.bf.filter(c => is(c, 'Artifact') || is(c, 'Enchantment')); destroyAll(G, l, it.ctrl); gain(G, it.ctrl, 2 * l.filter(c => c.zone !== 'bf').length); } },
    'Destructive Revelry': { target: 'artOrEnch', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl; destroy(G, c, it.ctrl); damage(G, spell(it), face(p), 2); } },
    "Nature's Claim": { target: 'artOrEnch', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl; destroy(G, c, it.ctrl); gain(G, p, 4); } },
    'Anger of the Gods': { *resolve(G, it) { for (const c of creatures(G)) if (damage(G, spell(it), c.oid, 3)) c.ash = true; } }, Whipflare: { *resolve(G, it) { for (const c of creatures(G)) if (!is(c, 'Artifact')) damage(G, spell(it), c.oid, 2); } },
    Firespout: { modes: [['3 damage to creatures without flying', '2R', c => !c], ['3 damage to creatures with flying', '2G', c => c], ['3 damage to every creature', '1RG', () => true]].map(([label, k, f]) => ({ label, cost: k, *resolve(G, it) { for (const c of creatures(G)) if (f(kwOf(G, c).includes('flying'))) damage(G, spell(it), c.oid, 3); } })) },
    Combust: { target: 'whiteOrBlue', *resolve(G, it) { damage(G, sure(it), it.target, 5); } }, 'Rending Volley': { ...burn(4), target: 'whiteOrBlue' }, Roast: { ...burn(5), target: 'ground' },
    'Galvanic Blast': { target: 'any', *resolve(G, it) { damage(G, spell(it), it.target, metal(G, it.ctrl) ? 4 : 2); } },
    Skullcrack: { target: 'face', *resolve(G, it) { for (const P of G.p) P.bitter = G.turn; G.raw = G.turn; log(G, "Players can't gain life and damage can't be prevented this turn."); damage(G, spell(it), it.target, 3); } },
    'Searing Blaze': { target: 'blazed',
      *pre(G, p, c, it) { const q = typeof it.target === 'number' ? find(G, it.target).ctrl : +it.target[1], l = legal(G, 'creature', p, c.name).filter(o => find(G, o).ctrl === q); if (!l.length) return false; it.two = l.length === 1 ? l[0] : yield { kind: 'target', p, options: l, prompt: 'Searing Blaze: which of their creatures?', src: c.name, why: 'blaze', cancel: true }; it.spec = 'any'; return it.two !== null; },
      *resolve(G, it) { const n = landed(G, it.ctrl) ? 3 : 1, l = legal(G, 'any', it.ctrl, it.name); for (const t of [it.target, it.two]) if (l.includes(t)) damage(G, spell(it), t, n); } },
    'Shard Volley': { ...burn(3), ok: (G, p) => mine(G, p, isLand).length > 0, *pre(G, p, c, it) { const l = mine(G, p, isLand), a = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(x => x.oid), min: 1, max: 1, prompt: 'Sacrifice a land', src: c.name, why: 'bowl', cancel: true }; it.give = a && a[0]; return !!it.give; }, *pay(G, p, c, it) { const l = find(G, it.give); if (l) sacrifice(G, l); } },
    Electrolyze: { ...SPELL.Fire, *resolve(G, it) { yield* SPELL.Fire.resolve(G, it); yield* draw(G, it.ctrl, 1); } },
    Electrickery: { target: 'theirCreature', *resolve(G, it) { damage(G, spell(it), it.target, 1); }, *over(G, it) { for (const c of creatures(G, other(it.ctrl))) damage(G, spell(it), c.oid, 1); } },
    'Boros Charm': { modes: [{ label: '4 damage to a player', target: 'face', *resolve(G, it) { damage(G, spell(it), it.target, 4); } }, { label: 'Your permanents are indestructible this turn', *resolve(G, it) { for (const c of G.bf) if (c.ctrl === it.ctrl) grant(c, 'indestructible'); log(G, `${P$(G, it.ctrl)}'s permanents are indestructible this turn.`, it.ctrl); } }, { label: 'A creature gains double strike', target: 'creature', *resolve(G, it) { grant(find(G, it.target), 'double strike'); } }] },
    'Shattering Spree': { target: 'artifact', *pre(G, p, c, it) { it.x = 0; let max = 0; const k = n => { const k = PM.spellCost(G, p, CARDS[c.name], it.v); k.need[3] += n; return k; }; if (it.v !== 'gift') while (max < 9 && plan(G, p, k(max + 1))) max++; const x = max ? yield { kind: 'number', p, min: 0, max, prompt: 'Replicate: pay {R} how many more times? Each time makes a copy', src: c.name, why: 'replicate', cancel: true } : 0; if (x === null || x === undefined) return false; it.copies = x; return true; }, more: it => 'R'.repeat(it.copies || 0), *resolve(G, it) { destroy(G, find(G, it.target), it.ctrl); } },
    'Chained to the Rocks': {}, 'Sowing Salt': { target: 'nonbasic', *resolve(G, it) {
      const c = find(G, it.target), n = c.name, q = c.ctrl, P = G.p[q]; log(G, `${n} is exiled.`, q); move(G, c, 'exile'); if (!P) return; showHand(G, q, it); const l = [...P.hand, ...P.gy, ...P.lib].filter(x => x.name === n); l.forEach(x => move(G, x, 'exile')); if (l.length) log(G, `${l.length} more ${n} ${l.length > 1 ? 'are' : 'is'} exiled.`, q); shuffle(G, P.lib); } },
    'Vapor Snag': { target: 'creature', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl; bounce(G, c); payLife(G, p, 1); } },
    Repeal: { target: 'repeal', *pre(G, p, c, it) { it.x = mv(find(G, it.target)); it.spec = 'nonland'; return true; }, *resolve(G, it) { const c = find(G, it.target); if (mv(c) === it.x) bounce(G, c); yield* draw(G, it.ctrl, 1); } },
    Wear: wreck('artifact'), Tear: wreck('enchantment'), 'Wear // Tear': { target: 'artifact', *pre(G, p, c, it) { const l = legal(G, 'enchantment', p, 'Tear'); it.two = l.length === 1 ? l[0] : yield { kind: 'target', p, options: l, prompt: 'Tear: which enchantment?', src: c.name, cancel: true }; it.aims = [['artifact', it.target], ['enchantment', it.two]]; return it.two !== null; }, *resolve(G, it) { for (const [s, t] of it.aims) if (legal(G, s, it.ctrl, it.name).includes(t)) destroy(G, find(G, t), it.ctrl); } },
    'Timely Reinforcements': { *resolve(G, it) { const p = it.ctrl, q = other(p); if (G.p[p].life < G.p[q].life) gain(G, p, 6); if (creatures(G, p).length < creatures(G, q).length) make(G, p, 3, 'Soldier Token', 'three 1/1 Soldiers'); } },
    'Feed the Clan': { *resolve(G, it) { gain(G, it.ctrl, creatures(G, it.ctrl).some(c => pt(G, c)[0] >= 4) ? 10 : 5); } },
    'Deflecting Palm': { *resolve(G, it) {
      const p = it.ctrl, q = other(p), l = [...new Set([...G.stack.filter(s => s !== it && s.ctrl === q && !s.faceDown).map(s => s.name), ...G.bf.filter(c => c.ctrl === q && !c.faceDown).map(c => c.name)])]; if (!l.length) return log(G, 'There is no source to choose.', p);
      const n = l.length === 1 ? l[0] : yield { kind: 'name', p, src: it.name, prompt: 'Deflecting Palm: turn the next damage from which source?', types: l, why: 'palm' }; (G.p[p].shields = G.p[p].shields || []).push('!' + n); log(G, `The next damage from ${n} will be turned back.`, p); } },
  });

  // ---------- counterspells ----------
  Object.assign(SPELL, {
    Negate: { target: 'noncreatureSpell', *resolve(G, it) { counter(G, it.target); } }, Flashfreeze: { target: 'redOrGreenSpell', *resolve(G, it) { counter(G, it.target); } },
    Remand: { target: 'spell', *resolve(G, it) { counter(G, it.target, 'hand'); yield* draw(G, it.ctrl, 1); } },
    Counterflux: { target: 'theirSpell', *resolve(G, it) { counter(G, it.target); }, *over(G, it) { for (const s of PM.spells(G).filter(s => s.ctrl !== it.ctrl)) counter(G, s.sid); } },
    'Unified Will': { target: 'spell', *resolve(G, it) { const s = G.stack.find(x => x.sid === it.target); if (creatures(G, it.ctrl).length > creatures(G, s.ctrl).length) counter(G, s.sid); else log(G, 'Unified Will does nothing: you need more creatures.', it.ctrl); } },
  });

  // ---------- commands: choose two ----------
  // parts: [label, targets, what it does with those targets].
  const pairs = parts => ({ modes: parts.flatMap((a, i) => parts.slice(i + 1).map(b => ({ label: `${a[0]}, and ${b[0][0].toLowerCase()}${b[0].slice(1)}`, aims: [...a[1], ...b[1]], *resolve(G, it) {
    let at = 0; for (const [, specs, run] of [a, b]) { const l = (it.aims || []).slice(at, at += specs.length).map(([s, t]) => legal(G, s, it.ctrl, it.name).includes(t) ? t : null); if (!specs.length || l.every(t => t !== null)) yield* run(G, it, ...l); } } }))) });
  Object.assign(SPELL, {
    "Atarka's Command": pairs([
      ["They can't gain life this turn", [], function* (G, it) { G.p[other(it.ctrl)].bitter = G.turn; }],
      ['3 damage to them', [], function* (G, it) { damage(G, spell(it), face(other(it.ctrl)), 3); }],
      ['Put a land from your hand onto the battlefield', [], function* (G, it) { const p = it.ctrl, l = G.p[p].hand.filter(landCard); if (!l.length) return; const [o] = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'Put a land onto the battlefield', src: it.name, why: 'landfall' }, c = l.find(x => x.oid === o); if (c) { log(G, `${P$(G, p)} puts ${c.name} onto the battlefield.`, p); yield* enter(G, c, p); } }],
      ['Your creatures get +1/+1 and reach', [], function* (G, it) { for (const c of creatures(G, it.ctrl)) { pump(c, 1); grant(c, 'reach'); } }]]),
    "Kolaghan's Command": pairs([
      ['Return a creature card to your hand', ['myGyCreature'], function* (G, it, t) { const c = card(G, t); log(G, `${c.name} returns to ${P$(G, it.ctrl)}'s hand.`, it.ctrl); move(G, c, 'hand'); }],
      ['A player discards a card', ['player'], function* (G, it, t) { yield* discard(G, +t[1], 1, it.name); }],
      ['Destroy an artifact', ['artifact'], function* (G, it, t) { destroy(G, find(G, t), it.ctrl); }],
      ['2 damage to any target', ['any'], function* (G, it, t) { damage(G, spell(it), t, 2); }]]),
    "Dromoka's Command": pairs([
      ['Prevent all damage from an instant or sorcery', ['burnable'], function* (G, it, t) { const s = G.stack.find(x => x.sid === t); if (s) { s.mute = true; log(G, `${s.name} will deal no damage.`, it.ctrl); } }],
      ['A player sacrifices an enchantment', ['player'], function* (G, it, t) { const p = +t[1], l = mine(G, p, c => is(c, 'Enchantment')); if (!l.length || sheltered(G, p)) return; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Sacrifice an enchantment', src: it.name, why: 'giveup' }; sacrifice(G, find(G, o)); }],
      ['+1/+1 counter on a creature', ['creature'], function* (G, it, t) { grow(G, find(G, t)); }],
      ['Your creature fights theirs', ['myCreature', 'theirCreature'], function* (G, it, a, b) { const x = find(G, a), y = find(G, b), n = pt(G, x)[0], m = pt(G, y)[0]; log(G, `${cap(ref(x))} fights ${ref(y)}.`, it.ctrl); damage(G, from(x), b, n); damage(G, from(y), a, m); }]]),
  });

  // ---------- pump ----------
  const boost = n => ({ target: 'creature', *resolve(G, it) { pump(find(G, it.target), typeof n === 'function' ? n(G, it) : n); } });
  Object.assign(SPELL, {
    'Become Immense': boost(6), Groundswell: boost((G, it) => landed(G, it.ctrl) ? 4 : 2), 'Mutagenic Growth': boost(2),
    'Might of Old Krosa': { ...boost((G, it) => it.strong ? 4 : 2), *pre(G, p, c, it) { it.strong = G.active === p && /^main/.test(G.step); return true; } },
    'Vines of Vastwood': { target: 'creature', *resolve(G, it) { const c = find(G, it.target); c.safe = c.safe && c.safe !== it.ctrl + 1 ? 3 : it.ctrl + 1; if (it.kicked) pump(c, 4); log(G, `${cap(ref(c))} can't be a target for ${P$(G, other(it.ctrl))} this turn.`, it.ctrl); } },
    "Apostle's Blessing": { target: 'myArtOrCreature', *resolve(G, it) { const c = find(G, it.target), k = yield { kind: 'mode', p: it.ctrl, options: ['White', 'Blue', 'Black', 'Red', 'Green', 'Artifacts'], prompt: `Protect ${ref(c)} from what?`, src: it.name, why: 'protect', about: it.target }; c.guard = (c.guard || '') + 'WUBRGA'[k]; log(G, `${cap(ref(c))} has protection from ${['white', 'blue', 'black', 'red', 'green', 'artifacts'][k]} this turn.`, it.ctrl); later(G, { at: 'cleanup', ctrl: it.ctrl, src: { name: it.name }, text: '', *resolve() { } }); } },
    'Piracy Charm': { modes: [{ label: 'A creature gains islandwalk', target: 'creature', *resolve(G, it) { grant(find(G, it.target), 'islandwalk'); } }, { label: 'A creature gets +2/-1', target: 'creature', *resolve(G, it) { pump(find(G, it.target), 2, -1); } }, { label: 'A player discards a card', target: 'player', *resolve(G, it) { yield* discard(G, +it.target[1], 1, it.name); } }] },
    'Twisted Image': { target: 'creature', *resolve(G, it) { const c = find(G, it.target); c.twist = !c.twist; log(G, `${cap(ref(c))} is now ${pt(G, c).join('/')}.`, c.ctrl); yield* draw(G, it.ctrl, 1); } },
  });

  // ---------- cards and mana ----------
  Object.assign(SPELL, {
    'Serum Visions': { *resolve(G, it) { yield* draw(G, it.ctrl, 1); yield* scry2(G, it.ctrl, it.name); } }, 'Thought Scour': { target: 'player', *resolve(G, it) { mill(G, +it.target[1], 2); yield* draw(G, it.ctrl, 1); } },
    'Gitaxian Probe': { target: 'player', *resolve(G, it) { showHand(G, +it.target[1], it); yield* draw(G, it.ctrl, 1); } },
    'Inquisition of Kozilek': { target: 'player', *resolve(G, it) { const c = yield* takeFrom(G, it, c => !landCard(c) && CARDS[c.name].mv <= 3); if (c) { log(G, `${P$(G, c.owner)} discards ${c.name}.`, c.owner); toss(G, c.owner, c); } } },
    'Ancient Stirrings': sift(5, d => !d.colors, 'a colorless card'), 'Peer Through Depths': sift(5, d => d.types.includes('Instant') || d.types.includes('Sorcery'), 'an instant or sorcery'),
    'Compulsive Research': { target: 'player', *resolve(G, it) {
      const p = +it.target[1], H = G.p[p].hand; yield* draw(G, p, 3); if (!H.length) return; const l = H.filter(landCard);
      const [o] = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'Discard one land, or pick none and discard two cards', src: it.name, why: 'research' } : [], c = l.find(x => x.oid === o); if (c) { log(G, `${P$(G, p)} discards ${c.name}.`, p); toss(G, p, c, it.name); } else yield* discard(G, p, 2, it.name); } },
    'Sylvan Scrying': { *resolve(G, it) { yield* toHand(G, it.ctrl, d => d.types.includes('Land'), 'Find a land card', it.name, 'tutor'); } },
    'Search for Tomorrow': { *resolve(G, it) { yield* basicFor(G, it.ctrl, it.name); } },
    'Lingering Souls': { *resolve(G, it) { make(G, it.ctrl, 2, 'Spirit Token', 'two 1/1 flying Spirits'); } }, 'Carrion Call': { *resolve(G, it) { make(G, it.ctrl, 2, 'Phyrexian Insect Token', 'two 1/1 Insects with infect'); } },
    'Chord of Calling': { x: true, *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, d => d.types.includes('Creature') && d.mv <= it.x, `Find a creature with mana value ${it.x} or less`, it.name, 'chord'); log(G, c ? `${P$(G, p)} finds ${c.name}.` : `${P$(G, p)} finds nothing.`, p); if (c) yield* enter(G, c, p); shuffle(G, G.p[p].lib); } },
    'Collected Company': { *resolve(G, it) {
      const p = it.ctrl, l = top(G, p, 6), fit = l.filter(c => creatureCard(c) && CARDS[c.name].mv <= 3); const a = fit.length ? yield { kind: 'choose', p, from: fit.map(c => c.oid), min: 0, max: Math.min(2, fit.length), prompt: `You see ${say(l)}. Put up to two of these onto the battlefield`, src: it.name, why: 'company' } : [];
      log(G, a.length ? `${P$(G, p)} finds ${say(fit.filter(c => a.includes(c.oid)))}.` : `${P$(G, p)} finds nothing.`, p); yield* together(G, function* () { for (const c of fit) if (a.includes(c.oid)) yield* enter(G, c, p); }); for (const c of l) if (c.zone === 'lib') move(G, c, 'lib', 'bottom'); } },
    Scapeshift: { *resolve(G, it) {
      const p = it.ctrl, l = mine(G, p, isLand), a = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: l.length, prompt: 'Sacrifice any number of lands. You find that many lands', src: it.name, why: 'shift' } : [];
      for (const o of a) sacrifice(G, find(G, o)); const L = R.reachLib(G, p).filter(landCard), n = Math.min(a.length, L.length), b = n ? yield { kind: 'choose', p, from: L.map(c => c.oid), min: 0, max: n, prompt: `Find up to ${n} land${n > 1 ? 's' : ''}`, src: it.name, why: 'shifted', sorted: true } : [], put = L.filter(c => b.includes(c.oid));
      log(G, put.length ? `${P$(G, p)} finds ${say(put)}.` : `${P$(G, p)} finds nothing.`, p); yield* together(G, function* () { for (const c of put) yield* enter(G, c, p, { tapped: true }); }); shuffle(G, G.p[p].lib); } },
  });
  // Suspend: it waits in exile and loses a time counter each upkeep; when the last one goes, it is cast for free.
  const suspend = (n, mana) => ({ label: `Suspend for ${R.braces(mana)}: cast it free in ${n} turns`, from: 'hand', now: true, mana, ok: (G, p, c) => R.sorcerySpeed(G, p) && !G.p[p].chant && !G.p[p].abeyance && !PM.barred(G, p, c.name), *pay() { }, *resolve(G, it) {
    const p = it.ctrl, c = it.src; move(G, c, 'exile'); c.counters = n; const oid = c.oid;
    const wait = () => later(G, { at: 'upkeep', on: p, ctrl: p, src: c, text: 'Remove a time counter', *resolve() { if (c.zone !== 'exile' || c.oid !== oid) return; if (--c.counters > 0) { log(G, `${c.name} has ${c.counters} time counter${c.counters > 1 ? 's' : ''} left.`, p); return wait(); } if (!G.p[p].chant && !PM.barred(G, p, c.name)) yield* PM._t.perform(G, p, { k: 'cast', c: oid, v: 'gift' }); } }); wait(); } });
  ABIL['Search for Tomorrow'] = [suspend(2, 'G')];

  // ---------- lands ----------
  const name = (G, p, n) => G.bf.some(c => c.ctrl === p && !c.faceDown && c.name === n && !stripped(G, c));
  for (const [n, d] of Object.entries(CARDS)) {
    if (d.shock) ENTERS[n] = function* (G, c, p, tapped) { if (tapped) return; if (G.p[p].life < 2 || !(yield { kind: 'yesno', p, src: n, prompt: `Pay 2 life for ${n} to enter untapped? You have ${G.p[p].life}.`, why: 'shock' })) return { tapped: true }; lose(G, p, 2); log(G, `${P$(G, p)} pays 2 life for ${n} (${G.p[p].life}).`, p); };
    if (d.fast) ENTERS[n] = function* (G, c, p) { if (mine(G, p, isLand).length > 2) return { tapped: true }; };
    if (d.check) ENTERS[n] = function* (G, c, p) { if (!d.check.some(s => controls(G, p, s))) return { tapped: true }; };
  }
  ENTERS['Wanderwine Hub'] = function* (G, c, p, tapped) { if (tapped) return; const l = G.p[p].hand.filter(x => x !== c && CARDS[x.name].subs.includes('Merfolk')); const [o] = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Reveal a Merfolk card, or Wanderwine Hub enters tapped', src: c.name, why: 'reveal' } : [], x = l.find(y => y.oid === o); if (!x) return { tapped: true }; x.known = true; log(G, `${P$(G, p)} reveals ${x.name}.`, p); };
  ENTERS['Cavern of Souls'] = function* (G, c, p) { return { named: yield { kind: 'name', p, src: c.name, prompt: 'Cavern of Souls: choose a creature type', types: R.PM_TYPES(), why: 'cavern' } }; };
  MAKES['Cavern of Souls'] = (G, c) => [{ add: 'C' }, ...(c.named ? [...'01234'].map(add => ({ add })) : [])];
  const TRON = ["Urza's Mine", "Urza's Power Plant", "Urza's Tower"]; for (const n of TRON) MAKES[n] = (G, c) => [{ add: TRON.every(m => G.bf.some(x => x.ctrl === c.ctrl && x.name === m && !x.faceDown && !stripped(G, x))) ? n === "Urza's Tower" ? 'CCC' : 'CC' : 'C' }];
  MAKES['Mox Opal'] = (G, c) => metal(G, c.ctrl) ? CARDS['Mox Opal'].mana : [];
  ENDS.Glimmervoid = (G, p, c) => { if (!stripped(G, c) && !artifacts(G, c.ctrl)) { const oid = c.oid; trigger(G, c.ctrl, c, 'Sacrifice it unless you control an artifact', { *resolve() { const x = find(G, oid); if (x && !artifacts(G, x.ctrl)) sacrifice(G, x); } }); } };
  SEES['Valakut, the Molten Pinnacle'] = (G, o, c) => {
    const peak = x => isLand(x) && landSubs(G, x).includes('Mountain'), p = o.ctrl; if (stripped(G, o) || c.ctrl !== p || !peak(c) || mine(G, p, x => x !== c && peak(x)).length < 5) return;
    const oid = c.oid; trigger(G, p, o, 'You may deal 3 damage to any target', { target: 'any', *resolve(G, it) { if (mine(G, p, x => x.oid !== oid && peak(x)).length < 5) return; if (yield { kind: 'yesno', p, src: o.name, prompt: `Deal 3 damage to ${nameOf(G, it.target)}?`, about: it.target, why: 'valakut' }) damage(G, { name: o.name, ctrl: p }, it.target, 3); } }); };
  Object.assign(ABIL, {
    'Celestial Colonnade': [wake('Becomes a 4/4 flying Elemental this turn', '3WU', [4, 4], ['Elemental'], 'WU', ['flying', 'vigilance'])], 'Raging Ravine': [wake('Becomes a 3/3 Elemental this turn', '2RG', [3, 3], ['Elemental'], 'RG', [])], 'Stirring Wildwood': [wake('Becomes a 3/4 Elemental with reach this turn', '1GW', [3, 4], ['Elemental'], 'GW', ['reach'])],
    'Inkmoth Nexus': [wake('Becomes a 1/1 flying Blinkmoth with infect this turn', '1', [1, 1], ['Phyrexian', 'Blinkmoth'], '', ['flying', 'infect'], true)],
    'Blinkmoth Nexus': [wake('Becomes a 1/1 flying Blinkmoth this turn', '1', [1, 1], ['Blinkmoth'], '', ['flying'], true), { label: 'A Blinkmoth gets +1/+1', mana: '1', skipSelf: true, target: 'blinkmoth', ...tap, *resolve(G, it) { pump(find(G, it.target), 1); } }],
    'Desolate Lighthouse': [{ label: 'Draw a card, then discard a card', mana: '1UR', skipSelf: true, ...tap, *resolve(G, it) { yield* draw(G, it.ctrl, 1); yield* discard(G, it.ctrl, 1, it.name); } }],
    'Eye of Ugin': [{ label: 'Find a colorless creature card', mana: '7', skipSelf: true, ...tap, *resolve(G, it) { yield* toHand(G, it.ctrl, d => d.types.includes('Creature') && !d.colors, 'Find a colorless creature card', it.name, 'tutor'); } }],
    'Gavony Township': [{ label: '+1/+1 counter on each of your creatures', mana: '2GW', skipSelf: true, ...tap, *resolve(G, it) { creatures(G, it.ctrl).forEach(c => grow(G, c)); log(G, `${P$(G, it.ctrl)}'s creatures each get a +1/+1 counter.`, it.ctrl); } }],
    "Minamo, School at Water's Edge": [{ label: 'Untap a legendary permanent', mana: 'U', skipSelf: true, target: 'legend', ...tap, *resolve(G, it) { find(G, it.target).tapped = false; } }],
    'Oboro, Palace in the Clouds': [{ label: "Return it to its owner's hand", mana: '1', ...free, *resolve(G, it) { bounce(G, find(G, it.oid)); } }],
    'Tectonic Edge': [{ label: 'Sacrifice: destroy a nonbasic land', mana: '1', skipSelf: true, ...tapSac, ok: (G, p, c) => R.able(G, c) && mine(G, other(p), isLand).length >= 4, ...wreck('nonbasic') }],
  });
  ATTACKS['Raging Ravine'] = (G, p, c) => { const oid = c.oid; trigger(G, p, c, 'Put a +1/+1 counter on it', { *resolve() { grow(G, find(G, oid)); } }); };

  // ---------- artifacts ----------
  GONE['Chromatic Star'] = (G, by, c) => trigger(G, by, c, 'Draw a card', { *resolve() { yield* draw(G, by, 1); } });
  GONE['Nihil Spellbomb'] = (G, by, c) => trigger(G, by, c, 'You may pay {B} to draw a card', { *resolve() { const k = cost('B'); if (plan(G, by, k) && (yield { kind: 'yesno', p: by, src: c.name, prompt: 'Pay {B} to draw a card?', why: 'draw' })) { pay(G, by, k); yield* draw(G, by, 1); } } });
  const redDrop = (G, c, it) => { if (it.faceDown || !(it.ink || CARDS[it.name].colors).includes('R')) return; const p = c.ctrl; trigger(G, p, c, 'You may gain 1 life', { *resolve() { if (yield { kind: 'yesno', p, src: c.name, prompt: 'Gain 1 life?', why: 'draw' }) gain(G, p, 1); } }); };
  CASTS["Dragon's Claw"] = CASTS['Kor Firewalker'] = redDrop;
  WEAR['Cranial Plating'] = (G, a) => [artifacts(G, a.ctrl), 0];
  Object.assign(ABIL, {
    'Chromatic Star': [{ label: 'Sacrifice: one mana of any color', mana: '1', now: true, skipSelf: true, ...tapSac, *pre(G, p, c, it) { it.color = yield pickColor(p, c.name, 'mana', true); return it.color !== null; }, *resolve(G, it) { ink(G, it.ctrl, 'WUBRG'[it.color]); } }],
    'Nihil Spellbomb': [{ label: "Sacrifice: exile a player's graveyard", target: 'player', ...tapSac, *resolve(G, it) { const p = +it.target[1]; log(G, `${P$(G, p)}'s graveyard is exiled.`, p); for (const c of G.p[p].gy.slice()) move(G, c, 'exile'); } }],
    'Expedition Map': [{ label: 'Sacrifice: find a land card', mana: '2', ...tapSac, *resolve(G, it) { yield* toHand(G, it.ctrl, d => d.types.includes('Land'), 'Find a land card', it.name, 'tutor'); } }],
    'Oblivion Stone': [{ label: 'Put a fate counter on a permanent', mana: '4', target: 'permanent', skipSelf: true, ...tap, *resolve(G, it) { const c = find(G, it.target); c.fate = (c.fate || 0) + 1; log(G, `${cap(ref(c))} gets a fate counter.`, it.ctrl); } },
      { label: 'Sacrifice: destroy every nonland permanent without a fate counter', mana: '5', ...tapSac, *resolve(G, it) { destroyAll(G, G.bf.filter(c => !isLand(c) && !c.fate), it.ctrl); for (const c of G.bf) c.fate = 0; } }],
    'Cranial Plating': [{ label: 'Attach it to a creature', mana: 'BB', target: 'myCreature', ...free, *resolve(G, it) { const a = find(G, it.oid); if (a) { a.on = it.target; log(G, `${a.name} is attached to ${ref(find(G, it.target))}.`, it.ctrl); } } }, { ...ABIL["Umezawa's Jitte"][0], mana: '1' }],
    'Arcbound Ravager': [{ label: 'Sacrifice an artifact: +1/+1 counter', ok: (G, p) => artifacts(G, p) > 0, ...costs({ from: (G, p) => mine(G, p, c => is(c, 'Artifact')), prompt: 'Sacrifice an artifact', why: 'ravager', then: (G, c) => { if (c && c.zone === 'bf') sacrifice(G, c); } }), *resolve(G, it) { grow(G, find(G, it.oid)); } }],
    'Steel Overseer': [{ label: '+1/+1 counter on each of your artifact creatures', ...tap, *resolve(G, it) { creatures(G, it.ctrl).filter(c => is(c, 'Artifact')).forEach(c => grow(G, c)); log(G, `${P$(G, it.ctrl)}'s artifact creatures each get a +1/+1 counter.`, it.ctrl); } }],
    Spellskite: [['U', 'Change a target to this creature'], ['', 'Pay 2 life: change a target to this creature']].map(([mana, label]) => ({ label, ...(mana ? { mana } : {}), target: 'onStack', ok: (G, p) => mana !== '' || G.p[p].life >= 2, *pay(G, p) { if (!mana) { lose(G, p, 2); log(G, `${P$(G, p)} pays 2 life for Spellskite (${G.p[p].life}).`, p); } }, *resolve(G, it) {
      const s = G.stack.find(x => x.sid === it.target), me = find(G, it.oid); if (!s || !me) return; const can = spec => spec && legal(G, spec, s.ctrl, s.name).includes(me.oid); let done = false;
      if (s.host) { if (typeof s.target === 'number' && creatures(G).some(c => c.oid === me.oid) && legal(G, 'creature', s.ctrl, s.name).includes(me.oid) && s.name !== 'Threads of Disloyalty') { s.target = me.oid; done = true; } }
      else if (s.aims) { const a = s.aims.find(([k, t]) => t !== me.oid && can(k)); if (a) { if (s.target === a[1]) s.target = me.oid; a[1] = me.oid; done = true; } }
      else if (s.shares) { const a = !s.shares.some(x => x[0] === me.oid) && can(s.spec) && s.shares[0]; if (a) { if (s.target === a[0]) s.target = me.oid; a[0] = me.oid; done = true; } }
      else if (s.target !== undefined && s.target !== null && s.two !== me.oid && can(s.spec)) { if (s.two && typeof s.target !== 'number') s.two = me.oid; else s.target = me.oid; done = true; }
      log(G, done ? `${s.name} now targets Spellskite.` : `Spellskite can't be a target for ${s.name}.`, it.ctrl); if (done) R.mark(G, s, me.oid); } })),
  });
  START['Arcbound Ravager'] = c => { c.plus = [1, 1]; };
  DIES['Arcbound Ravager'] = (G, by, c, old) => { const n = old.plus && old.plus[0] > 0 ? old.plus[0] : 0; if (n) trigger(G, by, c, `Modular: put ${n} +1/+1 counter${n > 1 ? 's' : ''} on an artifact creature`, { target: 'artCreature', *resolve(G, it) { if (yield { kind: 'yesno', p: by, src: c.name, prompt: `Put ${n} +1/+1 counter${n > 1 ? 's' : ''} on ${nameOf(G, it.target)}?`, about: it.target, why: 'modular' }) grow(G, find(G, it.target), n); } }); };
  SHELL['Etched Champion'] = (G, c) => metal(G, c.ctrl) ? 'WUBRG' : '';
  ATTACKS['Signal Pest'] = (G, p, c) => { const oid = c.oid; trigger(G, p, c, 'Battle cry: other attackers get +1/+0', { *resolve() { if (G.combat) for (const x of G.combat.att) if (x.a !== oid) pump(find(G, x.a), 1, 0); } }); };
  DODGE['Signal Pest'] = (G, a, b) => { const k = kwOf(G, b); return !k.includes('flying') && !k.includes('reach'); };
  DIES.Necropede = (G, by, c) => trigger(G, by, c, 'You may put a -1/-1 counter on a creature', { target: 'creature', *resolve(G, it) { if (yield { kind: 'yesno', p: by, src: c.name, prompt: `Put a -1/-1 counter on ${nameOf(G, it.target)}?`, about: it.target, why: 'wither' }) shrink(G, find(G, it.target), 1); } });
  DIES['Wurmcoil Engine'] = (G, by, c) => trigger(G, by, c, 'Create two 3/3 Wurms', { *resolve() { make(G, by, 1, 'Deathtouch Wurm Token', 'a 3/3 Wurm with deathtouch'); make(G, by, 1, 'Lifelink Wurm Token', 'a 3/3 Wurm with lifelink'); } });
  DAWN["Kataki, War's Wage"] = (G, p, o) => { for (const x of mine(G, p, c => is(c, 'Artifact') && !c.faceDown)) { const oid = x.oid; trigger(G, p, x, `Pay {1} or sacrifice ${x.name}`, { *resolve() { const c = find(G, oid); if (c) yield* R.payOrSac(G, p, c, cost('1'), '{1}'); } }); } };

  // ---------- enchantments ----------
  LORD["Night of Souls' Betrayal"] = () => [[], -1, -1];
  BANS['Eidolon of Rhetoric'] = (G, o, p) => (G.p[p].cast || 0) > 0;
  AURA['Chained to the Rocks'] = (G, p) => mine(G, p, c => isLand(c) && landSubs(G, c).includes('Mountain'));
  ETB['Spreading Seas'] = ['Draw a card', null, function* (G, it) { yield* draw(G, it.ctrl, 1); }];
  AURA['Splinter Twin'] = (G, p) => { const l = legal(G, 'creature', p, 'Splinter Twin'); return creatures(G).filter(c => l.includes(c.oid) || G.bf.some(a => a.on === c.oid && a.name === 'Splinter Twin')); };
  LENDS['Splinter Twin'] = { label: 'Create a copy of this creature with haste', ...tap, *pay(G, p, c, it) { tapIt(G, c); }, *resolve(G, it) {
    const p = it.ctrl, o = find(G, it.oid) || it.src, c = clone(G, p, o); grant(c, 'haste'); c.quick = true; log(G, `${P$(G, p)} creates a copy of ${o.name}.`, p); const oid = c.oid;
    later(G, { at: 'end', ctrl: p, src: { name: 'Splinter Twin' }, text: 'Exile the copy', *resolve() { const x = find(G, oid); if (x) { log(G, `The copy of ${x.name} is exiled.`, p); move(G, x, 'exile'); } } }); } };
  // Exiled until the permanent leaves.
  const jail = { *resolve(G, it) { const c = find(G, it.target), me = find(G, it.oid); if (!me) return; log(G, `${cap(ref(c))} is exiled.`, c.ctrl); move(G, c, 'exile'); if (!c.token) it.link.cards.push({ c, oid: c.oid }); } };
  const release = (G, c) => { const l = c.link && c.link.cards; if (l && l.length) trigger(G, c.ctrl, c, `Return ${say(l.map(x => x.c))}`, { *resolve() { for (const o of l) if (o.c.zone === 'exile' && o.c.oid === o.oid) { log(G, `${o.c.name} returns to the battlefield.`, o.c.owner); yield* enter(G, o.c, o.c.owner); } } }); };
  for (const n of ['Fiend Hunter', 'Chained to the Rocks']) { START[n] = c => { c.link = { cards: [] }; }; LEAVE[n] = release; }
  START['Tidebinder Mage'] = START['Karn Liberated'] = c => { c.link = { cards: [] }; };
  ETB['Chained to the Rocks'] = ['Exile a creature they control until this leaves', 'theirCreature', jail.resolve];

  // ---------- creatures ----------
  const may = (G, it, text, why) => ({ kind: 'yesno', p: it.ctrl, src: it.name, prompt: text, about: it.target, ...(why ? { why } : {}) });
  Object.assign(ETB, {
    'Burning-Tree Emissary': ['Add {R}{G}', null, function* (G, it) { ink(G, it.ctrl, 'RG'); log(G, `${P$(G, it.ctrl)} adds {R}{G}.`, it.ctrl); }],
    'Deceiver Exarch': ['Untap a permanent of yours or tap one of theirs', 'permanent', function* (G, it) { const c = find(G, it.target); if (c.ctrl === it.ctrl) c.tapped = false; else tapIt(G, c); log(G, `${cap(ref(c))} is ${c.ctrl === it.ctrl ? 'untapped' : 'tapped'}.`, it.ctrl); }],
    Pestermite: ['You may tap or untap a permanent', 'permanent', function* (G, it) { const c = find(G, it.target), was = c.tapped; if (yield may(G, it, `${was ? 'Untap' : 'Tap'} ${ref(c)}?`, 'twiddle')) { if (was) c.tapped = false; else tapIt(G, c); log(G, `${cap(ref(c))} is ${was ? 'untapped' : 'tapped'}.`, it.ctrl); } }],
    'Eternal Witness': ['You may return a card from your graveyard to your hand', 'myGyCard', function* (G, it) { const c = card(G, it.target); if (yield may(G, it, `Return ${c.name} to your hand?`, 'witness')) { log(G, `${c.name} returns to ${P$(G, it.ctrl)}'s hand.`, it.ctrl); move(G, c, 'hand'); } }],
    'Fiend Hunter': ['You may exile another creature until this leaves', 'another', function* (G, it) { if (it.target === it.oid || !(yield may(G, it, `Exile ${nameOf(G, it.target)}?`, 'jail'))) return; const c = find(G, it.target); log(G, `${cap(ref(c))} is exiled.`, c.ctrl); move(G, c, 'exile'); if (!c.token) it.link.cards.push({ c, oid: c.oid }); }],
    'Restoration Angel': ['You may exile a non-Angel creature of yours and return it', 'notAngel', function* (G, it) { const c = find(G, it.target); if (!(yield may(G, it, `Exile ${ref(c)} and return it?`, 'blink'))) return; log(G, `${cap(ref(c))} is exiled and returns.`, it.ctrl); move(G, c, 'exile'); if (!c.token && c.zone === 'exile') yield* enter(G, c, it.ctrl); }],
    'Huntmaster of the Fells': ['Create a 2/2 Wolf and gain 2 life', null, function* (G, it) { make(G, it.ctrl, 1, 'Wolf Token', 'a 2/2 Wolf'); gain(G, it.ctrl, 2); }],
    'Kitchen Finks': ['Gain 2 life', null, function* (G, it) { gain(G, it.ctrl, 2); }], 'Obstinate Baloth': ['Gain 4 life', null, function* (G, it) { gain(G, it.ctrl, 4); }],
    'Murderous Redcap': ['Damage equal to its power', 'any', function* (G, it) { const c = find(G, it.oid), n = c ? pt(G, c)[0] : it.last ?? 2; damage(G, c ? from(c) : spell(it), it.target, n); }],
    'Siege Rhino': ['They lose 3 life and you gain 3', null, function* (G, it) { payLife(G, other(it.ctrl), 3); gain(G, it.ctrl, 3); }],
    'Snapcaster Mage': ['An instant or sorcery in your graveyard gains flashback', 'fastGy', function* (G, it) { const c = card(G, it.target); c.lent = G.turn; log(G, `${c.name} gains flashback this turn.`, it.ctrl); }],
    'Master of Waves': ['Create a 1/0 Elemental for each blue mana symbol among your permanents', null, function* (G, it) { const n = symbols(G, it.ctrl, 'U'); make(G, it.ctrl, n, 'Wave Elemental Token', n === 1 ? 'an Elemental' : `${n} Elementals`); }],
    'Tidebinder Mage': ['Tap a red or green creature of theirs; it stays tapped', 'theirRG', function* (G, it) { const c = find(G, it.target), me = find(G, it.oid); tapIt(G, c); log(G, `${cap(ref(c))} is held down.`, c.ctrl); if (me) me.link = { cards: [], held: c.oid }; }],
    'Vexing Devil': ['They may take 4 damage; then you sacrifice it', null, function* (G, it) { const q = other(it.ctrl), c = find(G, it.oid); if (!(yield { kind: 'yesno', p: q, src: it.name, prompt: `Take 4 damage? Then Vexing Devil is sacrificed. You have ${G.p[q].life} life.`, why: 'vex', about: it.oid })) return; damage(G, c ? from(c) : spell(it), face(q), 4); if (c) sacrifice(G, c); }],
    'Viridian Corrupter': ['Destroy an artifact', 'artifact', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }],
    'Orzhov Pontiff': ['Your creatures get +1/+1, or theirs get -1/-1', null, pontiff],
  });
  function* pontiff(G, it) { const p = it.ctrl, k = yield { kind: 'mode', p, options: ['Your creatures get +1/+1 this turn', 'Their creatures get -1/-1 this turn'], prompt: 'Orzhov Pontiff: choose one', src: 'Orzhov Pontiff', why: 'pontiff' }; for (const c of creatures(G, k ? other(p) : p)) pump(c, k ? -1 : 1); log(G, k ? `${P$(G, other(p))}'s creatures get -1/-1.` : `${P$(G, p)}'s creatures get +1/+1.`, p); }
  DIES['Orzhov Pontiff'] = (G, by, c) => { const oid = c.oid; trigger(G, by, c, 'Haunt: exile it haunting a creature', { target: 'creature', *resolve(G, it) { const x = find(G, it.target); if (!x || c.zone !== 'gy' || c.oid !== oid) return; move(G, c, 'exile'); x.haunt = [...(x.haunt || []), { c, oid: c.oid }]; log(G, `Orzhov Pontiff haunts ${ref(x)}.`, by); } }); };
  HAUNTED['Orzhov Pontiff'] = (G, c) => trigger(G, c.owner, c, 'Your creatures get +1/+1, or theirs get -1/-1', { resolve: pontiff });
  STUCK['Tidebinder Mage'] = (G, o, c) => !!o.link && o.link.held === c.oid && c.ctrl !== o.ctrl;
  // Reveillark: up to two small creatures come back together.
  LEAVE.Reveillark = (G, c) => { const p = c.ctrl, l = () => G.p[p].gy.filter(x => creatureCard(x) && typeof CARDS[x.name].pt[0] === 'number' && CARDS[x.name].pt[0] <= 2); trigger(G, p, c, 'Return up to two creature cards with power 2 or less', { *resolve() { const f = l(); if (!f.length) return; const a = yield { kind: 'choose', p, from: f.map(x => x.oid), min: 0, max: Math.min(2, f.length), prompt: 'Return up to two of these to the battlefield', src: c.name, why: 'lark' }; yield* together(G, function* () { for (const o of a) yield* raise(G, o, p); }); } }); };

  const prowess = (G, c, it) => { if (it.ctrl !== c.ctrl || !it.faceDown && CARDS[it.name].types.includes('Creature') || it.faceDown) return; const oid = c.oid; trigger(G, c.ctrl, c, 'Prowess: +1/+1', { *resolve() { pump(find(G, oid), 1); } }); };
  CASTS['Monastery Swiftspear'] = prowess;
  CASTS['Young Pyromancer'] = (G, c, it) => { if (it.ctrl === c.ctrl && !it.faceDown && /Instant|Sorcery/.test(CARDS[it.name].type)) trigger(G, c.ctrl, c, 'Create a 1/1 Elemental', { *resolve() { make(G, c.ctrl, 1, 'Elemental Token', 'a 1/1 Elemental'); } }); };
  CASTS['Eidolon of the Great Revel'] = (G, c, it) => { if (it.mv <= 3) trigger(G, c.ctrl, c, `2 damage to ${P$(G, it.ctrl)}`, { *resolve() { damage(G, from(c), face(it.ctrl), 2); } }); };
  const voice = (G, p, c) => trigger(G, p, c, 'Create an Elemental as big as your number of creatures', { *resolve() { make(G, p, 1, 'Resurgent Elemental Token', 'an Elemental'); } });
  CASTS['Voice of Resurgence'] = (G, c, it) => { if (it.ctrl !== c.ctrl && G.active === c.ctrl) voice(G, c.ctrl, c); }; DIES['Voice of Resurgence'] = voice;
  SIZE['Resurgent Elemental Token'] = (G, c) => { const n = creatures(G, c.ctrl).length; return [n, n]; };
  LORD['Master of Waves'] = (G, o, c) => o.ctrl === c.ctrl && subsOf(G, c).includes('Elemental') && [[], 1, 1];
  LORD['Master of the Pearl Trident'] = (G, o, c) => o !== c && o.ctrl === c.ctrl && subsOf(G, c).includes('Merfolk') && [['islandwalk'], 1, 1];
  BONUS['Flinthoof Boar'] = (G, c) => controls(G, c.ctrl, 'Mountain') ? [1, 1] : [0, 0];
  // Bolster and evolve watch creatures enter.
  SEES['Anafenza, Kin-Tree Spirit'] = (G, o, c) => { if (c === o || c.token || c.ctrl !== o.ctrl || !isCreature(G, c)) return; const p = o.ctrl; trigger(G, p, o, 'Bolster 1', { *resolve() {
    const l = creatures(G, p), low = Math.min(...l.map(x => pt(G, x)[1])), f = l.filter(x => pt(G, x)[1] === low); if (!f.length) return; const [x] = f.length === 1 ? [f[0].oid] : yield { kind: 'choose', p, from: f.map(y => y.oid), min: 1, max: 1, prompt: 'Bolster: put a +1/+1 counter on which creature?', src: o.name, why: 'bolster' }; grow(G, find(G, x)); log(G, `${cap(ref(find(G, x)))} gets a +1/+1 counter.`, p); } }); };
  SEES['Experiment One'] = (G, o, c) => { if (c === o || c.ctrl !== o.ctrl || !isCreature(G, c)) return; const oid = o.oid, big = () => { const a = pt(G, c), b = find(G, oid) && pt(G, find(G, oid)); return b && a && (a[0] > b[0] || a[1] > b[1]); }; if (big()) trigger(G, o.ctrl, o, 'Evolve: put a +1/+1 counter on it', { *resolve() { if (big()) grow(G, find(G, oid)); } }); };
  ATTACKS['Geist of Saint Traft'] = (G, p, c) => trigger(G, p, c, 'Create a 4/4 flying Angel that is attacking', { *resolve() {
    const [a] = make(G, p, 1, 'Angel Token', 'a 4/4 Angel'); a.tapped = true; const oid = a.oid, x = G.combat && G.combat.att.find(y => y.a === c.oid); if (G.combat) G.combat.att.push({ a: oid, by: [], blocked: false, ...(x && x.at ? { at: x.at } : {}) });
    later(G, { at: 'endcombat', ctrl: p, src: c, text: 'Exile the Angel', *resolve() { const y = find(G, oid); if (y) { log(G, 'The Angel is exiled.', p); move(G, y, 'exile'); } } }); } });
  ATTACKS['Emrakul, the Aeons Torn'] = (G, p, c) => { const q = other(p); trigger(G, p, c, `Annihilator 6: ${P$(G, q)} sacrifices six permanents`, { *resolve() { if (sheltered(G, q)) return; const l = G.bf.filter(x => x.ctrl === q), n = Math.min(6, l.length); if (!n) return; const a = l.length === n ? l.map(x => x.oid) : yield { kind: 'choose', p: q, from: l.map(x => x.oid), min: n, max: n, prompt: `Sacrifice ${n} permanents`, src: c.name, why: 'giveup' }; for (const o of a) { const x = find(G, o); if (x) sacrifice(G, x); } } }); };
  SELF['Emrakul, the Aeons Torn'] = (G, it) => trigger(G, it.ctrl, it.card, 'Take an extra turn after this one', { *resolve() { const P = G.p[it.ctrl]; P.extra = (P.extra || 0) + 1; log(G, `${P$(G, it.ctrl)} takes another turn after this one.`, it.ctrl); } });
  SELF['Shattering Spree'] = (G, it) => { const n = it.copies, { ctrl, name, target, spec, resolve } = it; if (n) trigger(G, ctrl, it.card, `Replicate: copy it ${n} time${n > 1 ? 's' : ''}`, { *resolve() { for (let i = 0; i < n; i++) yield* copySpell(G, { ctrl, name, target, spec, resolve }, 1); } }); };
  BURIED['Emrakul, the Aeons Torn'] = (G, c) => trigger(G, c.owner, c, 'Shuffle your graveyard into your library', { *resolve() { const P = G.p[c.owner]; while (P.gy.length) move(G, P.gy[0], 'lib'); shuffle(G, P.lib); log(G, `${P$(G, c.owner)} shuffles their graveyard into their library.`, c.owner); } });
  BLANK['Emrakul, the Aeons Torn'] = d => d.colors.length > 0 && (/Instant|Sorcery/.test(d.type) || d.subs.includes('Aura'));
  TAX['Eye of Ugin'] = (G, o, p, d) => o.ctrl === p && !d.colors && d.subs.includes('Eldrazi') && !stripped(G, o) ? -2 : 0;
  // Two-faced cards: the other face is another name on the same card.
  const turn = (G, c, n) => { if (c.phantasm) return; const face = CARDS[n].back ? CARDS[n].half : n; log(G, `${c.name} transforms into ${n}.`, c.ctrl); c.name = n; c.real = n === face ? null : face; };
  UPKEEP['Delver of Secrets'] = ['Look at your top card; an instant or sorcery transforms this', function* (G, p, c) { const x = G.p[p].lib[0]; if (!x) return; const fast = has(x, 'Instant') || has(x, 'Sorcery'); if (yield { kind: 'yesno', p, src: c.name, prompt: `Your top card is ${x.name}. Reveal it${fast ? ' to transform Delver of Secrets' : ''}?`, why: fast ? 'delver' : 'delverno' }) { x.known = true; log(G, `${P$(G, p)} reveals ${x.name}.`, p); if (fast && c.name === 'Delver of Secrets') turn(G, c, 'Insectile Aberration'); } }];
  EACH['Huntmaster of the Fells'] = ['Transform it: no spells were cast last turn', function* (G, p, c, it, here) { if (!here) return; turn(G, c, 'Ravager of the Fells'); const q = other(c.ctrl); trigger(G, c.ctrl, c, `2 damage to ${P$(G, q)} and to a creature of theirs`, { *resolve(G, t) {
    const l = legal(G, 'theirCreature', t.ctrl, 'Ravager of the Fells'), [o] = l.length ? yield { kind: 'choose', p: t.ctrl, from: l, min: 0, max: 1, prompt: '2 damage to one of their creatures as well', src: 'Ravager of the Fells', why: 'ravager2' } : []; damage(G, { name: 'Ravager of the Fells', ctrl: t.ctrl }, face(q), 2); if (o !== undefined) damage(G, { name: 'Ravager of the Fells', ctrl: t.ctrl }, o, 2); } }); }, G => !(G.last || [1])[0] && !(G.last || [1, 1])[1]];
  EACH['Ravager of the Fells'] = ['Transform it: a player cast two spells last turn', function* (G, p, c, it, here) { if (!here) return; turn(G, c, 'Huntmaster of the Fells'); trigger(G, c.ctrl, c, 'Create a 2/2 Wolf and gain 2 life', { *resolve(G, t) { make(G, t.ctrl, 1, 'Wolf Token', 'a 2/2 Wolf'); gain(G, t.ctrl, 2); } }); }, G => (G.last || []).some(n => n >= 2)];
  DORMANT['Keranos, God of Storms'] = (G, c) => symbols(G, c.ctrl, 'UR') < 7;
  DRAWS['Keranos, God of Storms'] = (G, o, p) => { if (o.ctrl !== p || G.active !== p || G.p[p].drawn.length !== 1) return; const c = G.p[p].hand[G.p[p].hand.length - 1]; c.known = true; log(G, `${P$(G, p)} reveals ${c.name}.`, p);
    if (landCard(c)) trigger(G, p, o, 'Draw a card', { *resolve() { yield* draw(G, p, 1); } }); else trigger(G, p, o, '3 damage to any target', { target: 'any', *resolve(G, it) { damage(G, from(o), it.target, 3); } }); };
  TOSSED['Obstinate Baloth'] = (G, p, c) => trigger(G, p, c, 'Put it onto the battlefield', { *resolve() { if (c.zone === 'gy') yield* enter(G, c, p); } });
  const SCAVENGE = c => ({ label: `Scavenge: ${CARDS[c.name].pt[0]} +1/+1 counters on a creature`, from: 'gy', slow: true, target: 'creature', mana: CARDS[c.name].cost, ...(CARDS[c.name].hybrid ? { hybrid: CARDS[c.name].hybrid } : {}), ok: () => typeof CARDS[c.name].pt[0] === 'number', *pay(G, p, c, it) { move(G, c, 'exile'); }, *resolve(G, it) { grow(G, find(G, it.target), CARDS[it.name].pt[0]); } });
  GRANTS.scavenge = SCAVENGE;
  const REGEN = function* (G, it) { const c = find(G, it.oid); if (c) { c.regen++; log(G, `${cap(ref(c))} will regenerate the next time it would be destroyed this turn.`, it.ctrl); } };
  const another = { ok: (G, p, c) => creatures(G, p).some(x => x !== c), ...costs({ from: (G, p, c) => creatures(G, p).filter(x => x !== c), prompt: 'Sacrifice another creature', why: 'fodder', then: (G, c) => { if (c && c.zone === 'bf') sacrifice(G, c); } }) };
  Object.assign(ABIL, {
    'Burrenton Forge-Tender': [{ label: 'Sacrifice: prevent all damage from a red source this turn', ...sac, *resolve(G, it) {
      const l = [...new Set([...G.stack.filter(s => s !== it && !s.faceDown && (CARDS[s.name] || { colors: '' }).colors.includes('R')).map(s => s.name), ...G.bf.filter(c => !c.faceDown && colorsOf(G, c).includes('R')).map(c => c.name)])]; if (!l.length) return log(G, 'There is no red source to choose.', it.ctrl);
      const n = l.length === 1 ? l[0] : yield { kind: 'name', p: it.ctrl, src: it.name, prompt: 'Which red source?', types: l, why: 'palm' }; G.quiet = [...(G.quiet || []), n]; log(G, `${n} deals no damage this turn.`, it.ctrl); } }],
    'Cartel Aristocrat': [{ label: 'Sacrifice another creature: protection from a color', ...another, *resolve(G, it) { const k = yield pickColor(it.ctrl, it.name, 'protect'), c = find(G, it.oid); if (c) { c.guard = (c.guard || '') + 'WUBRG'[k]; log(G, `${c.name} has protection from ${R.COLOR[k].toLowerCase()} this turn.`, it.ctrl); } } }],
    'Varolz, the Scar-Striped': [{ label: 'Sacrifice another creature: regenerate', regen: true, ...another, resolve: REGEN }],
    'Experiment One': [{ label: 'Remove two counters: regenerate', regen: true, ok: (G, p, c) => counters(c) >= 2, *pay(G, p, c) { grow(G, c, -2); }, resolve: REGEN }],
    'Flinthoof Boar': [{ label: 'Gains haste this turn', mana: 'R', ...free, *resolve(G, it) { grant(find(G, it.oid), 'haste'); } }],
    'Fulminator Mage': [{ label: 'Sacrifice: destroy a nonbasic land', ...sac, ...wreck('nonbasic') }],
    'Ghor-Clan Rampager': [{ label: 'Bloodrush: an attacker gets +4/+4 and trample', from: 'hand', mana: 'RG', target: 'attacker', ok: () => true, *pay(G, p, c) { log(G, `${P$(G, p)} discards ${c.name}.`, p); toss(G, p, c); }, *resolve(G, it) { const c = find(G, it.target); pump(c, 4); grant(c, 'trample'); } }],
    'Izzet Staticaster': [{ label: '1 damage to a creature and others with its name', target: 'creature', ...tap, *resolve(G, it) { const t = find(G, it.target), l = t.faceDown ? [t] : creatures(G).filter(c => c === t || !c.faceDown && c.name === t.name); for (const c of l) damage(G, { name: it.name, ctrl: it.ctrl, card: it.src }, c.oid, 1); } }],
    'Olivia Voldaren': [{ label: '1 damage to another creature: it becomes a Vampire', mana: '1R', target: 'otherCreature', ...free, *resolve(G, it) { const c = find(G, it.target), me = find(G, it.oid); damage(G, { name: it.name, ctrl: it.ctrl, card: me || it.src }, it.target, 1); if (!subsOf(G, c).includes('Vampire')) c.kin = [...(c.kin || []), 'Vampire']; grow(G, me); } },
      { label: 'Take a Vampire while you control Olivia', mana: '3BB', target: 'vampire', ...free, *resolve(G, it) { const me = find(G, it.oid); if (me && me.ctrl === it.ctrl) me.grips = [...(me.grips || []), { oid: it.target, at: G.oid++ }]; } }],
    'Sakura-Tribe Elder': [{ label: 'Sacrifice: put a basic land onto the battlefield tapped', ...sac, *resolve(G, it) { yield* basicFor(G, it.ctrl, it.name, true); } }],
    'Scavenging Ooze': [{ label: 'Exile a card from a graveyard', mana: 'G', target: 'gyCard', ...free, *resolve(G, it) { const c = card(G, it.target), me = find(G, it.oid), body = creatureCard(c); log(G, `${c.name} is exiled from the graveyard.`, c.owner); move(G, c, 'exile'); if (body) { grow(G, me); gain(G, it.ctrl, 1); } } }],
    'Tasigur, the Golden Fang': [{ label: 'Mill two, then they return a nonland card to your hand', mana: '2GG', hybrid: ['2GG', '2GU', '2UU'], ...free, *resolve(G, it) {
      const p = it.ctrl, q = other(p); mill(G, p, 2); const l = G.p[p].gy.filter(c => !landCard(c)); if (!l.length) return; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p: q, from: l.map(c => c.oid), min: 1, max: 1, prompt: `Choose a card to return to ${P$(G, p)}'s hand`, src: it.name, why: 'tasigur' }, c = l.find(x => x.oid === o); log(G, `${P$(G, q)} returns ${c.name} to ${P$(G, p)}'s hand.`, q); move(G, c, 'hand'); } }],
  });

  // ---------- planeswalkers ----------
  const loyal = (n, o) => ({ label: `${n > 0 ? '+' : ''}${n}: ${o.label}`, slow: true, loyal: n, target: o.target, ok: (G, p, c) => !(c.used || []).includes('loyal') && c.counters + n >= 0, *pay(G, p, c, it) { it.link = c.link; c.counters += n; c.used = [...(c.used || []), 'loyal']; }, resolve: o.resolve });
  const piles = (G, l, a) => [l.filter(c => a.includes(c.oid)), l.filter(c => !a.includes(c.oid))];
  Object.assign(ABIL, {
    'Liliana of the Veil': [
      loyal(1, { label: 'each player discards a card', *resolve(G, it) { const l = []; for (const p of [G.active, other(G.active)]) { const H = G.p[p].hand; if (H.length) l.push([p, (yield { kind: 'choose', p, from: H.map(c => c.oid), min: 1, max: 1, prompt: 'Discard a card', src: it.name, why: 'discard' })[0]]); } for (const [p, o] of l) { const c = card(G, o); log(G, `${P$(G, p)} discards ${c.name}.`, p); toss(G, p, c, it.name); } } }),
      loyal(-2, { label: 'a player sacrifices a creature', target: 'player', *resolve(G, it) { const o = yield* pickCreature(G, +it.target[1], it.name, 'edict'); if (o) sacrifice(G, find(G, o)); } }),
      loyal(-6, { label: 'a player loses one of two piles of permanents', target: 'player', *resolve(G, it) {
        const q = +it.target[1], l = G.bf.filter(c => c.ctrl === q); if (!l.length || sheltered(G, q)) return; const a = yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 0, max: l.length, prompt: `Split ${P$(G, q)}'s permanents: pick the first pile. The rest are the second`, src: it.name, why: 'split6', about: it.target }, two = piles(G, l, a);
        const k = yield { kind: 'mode', p: q, options: ['Sacrifice pile 1', 'Sacrifice pile 2'], piles: two.map(x => x.map(c => c.oid)), prompt: 'Which pile do you sacrifice?', src: it.name, why: 'pile6' }; for (const c of two[k]) if (c.zone === 'bf') sacrifice(G, c); } })],
    'Karn Liberated': [
      loyal(4, { label: 'a player exiles a card from their hand', target: 'player', *resolve(G, it) { const q = +it.target[1], H = G.p[q].hand; if (!H.length) return; const [o] = yield { kind: 'choose', p: q, from: H.map(c => c.oid), min: 1, max: 1, prompt: 'Exile a card from your hand', src: it.name, why: 'discard' }, c = card(G, o); log(G, `${P$(G, q)} exiles ${c.name}.`, q); move(G, c, 'exile'); it.link.cards.push({ c, oid: c.oid }); } }),
      loyal(-3, { label: 'exile a permanent', target: 'permanent', *resolve(G, it) { const c = find(G, it.target); log(G, `${cap(ref(c))} is exiled.`, c.ctrl); move(G, c, 'exile'); if (!c.token) it.link.cards.push({ c, oid: c.oid }); } }),
      loyal(-14, { label: 'start the game again with the cards Karn exiled', *resolve(G, it) { const keep = it.link ? it.link.cards.filter(x => x.c.zone === 'exile' && x.c.oid === x.oid && isPerm(x.c.name) && !CARDS[x.c.name].subs.includes('Aura')).map(x => x.c) : []; G.over = true; G.again = G => R.restart(G, it.ctrl, keep); } })],
    'Ugin, the Spirit Dragon': [
      loyal(2, { label: '3 damage to any target', target: 'any', *resolve(G, it) { damage(G, spell(it), it.target, 3); } }),
      { label: '−X: exile every colored permanent of mana value X or less', slow: true, loyal: 0, ok: (G, p, c) => !(c.used || []).includes('loyal'), *pre(G, p, c, it) { const x = yield { kind: 'number', p, min: 0, max: c.counters, prompt: `Ugin has ${c.counters} loyalty. Choose X`, src: c.name, why: 'uginx', cancel: true }; if (x === null || x === undefined) return false; it.x = x; return true; }, *pay(G, p, c, it) { c.counters -= it.x; c.used = [...(c.used || []), 'loyal']; }, *resolve(G, it) { const l = G.bf.filter(c => !c.faceDown && mv(c) <= it.x && colorsOf(G, c).length); if (l.length) log(G, `${say(l)} ${l.length > 1 ? 'are' : 'is'} exiled.`, it.ctrl); l.forEach(c => move(G, c, 'exile')); } },
      loyal(-10, { label: 'gain 7 life, draw seven cards, put up to seven permanents onto the battlefield', *resolve(G, it) { const p = it.ctrl; gain(G, p, 7); yield* draw(G, p, 7); const l = G.p[p].hand.filter(c => isPerm(c.name)); if (!l.length) return; const a = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: Math.min(7, l.length), prompt: 'Put up to seven of these onto the battlefield', src: it.name, why: 'ugin10' }; yield* together(G, function* () { for (const c of l) if (a.includes(c.oid)) yield* enter(G, c, p); }); } })],
    'Jace, Architect of Thought': [
      loyal(1, { label: 'their attackers get -1/-0 until your next turn', *resolve(G, it) { const P = G.p[it.ctrl]; P.veer = (P.veer || 0) + 1; log(G, `Creatures attacking ${P$(G, it.ctrl)} get -1/-0 until their next turn.`, it.ctrl); } }),
      loyal(-2, { label: 'reveal three cards; they split them, you take a pile', *resolve(G, it) {
        const p = it.ctrl, q = other(p), l = top(G, p, 3); if (!l.length) return; log(G, `${P$(G, p)} reveals ${say(l)}.`, p); const a = yield { kind: 'choose', p: q, from: l.map(c => c.oid), min: 0, max: l.length, prompt: `Split these cards: pick the first pile. ${P$(G, p)} takes one pile`, src: it.name, why: 'split3' }, two = piles(G, l, a);
        const k = yield { kind: 'mode', p, options: ['Take pile 1', 'Take pile 2'], piles: two.map(x => x.map(c => c.oid)), prompt: 'Which pile goes to your hand? The other goes to the bottom of your library', src: it.name, why: 'pile3' }; for (const c of two[k]) move(G, c, 'hand').known = true; for (const c of two[1 - k]) move(G, c, 'lib', 'bottom'); log(G, `${P$(G, p)} takes ${two[k].length ? say(two[k]) : 'the empty pile'}.`, p); } }),
      loyal(-8, { label: "cast a nonland card from each player's library free", *resolve(G, it) {
        const p = it.ctrl, got = []; for (const q of [p, other(p)]) { const l = R.reachLib(G, p).length < G.p[p].lib.length ? G.p[q].lib.slice(0, 4) : G.p[q].lib, f = l.filter(c => !landCard(c)); const [o] = f.length ? yield { kind: 'choose', p, from: f.map(c => c.oid), min: 0, max: 1, prompt: `Exile a nonland card from ${P$(G, q)}'s library`, src: it.name, why: 'tutor', sorted: true } : [], c = f.find(x => x.oid === o); if (c) { move(G, c, 'exile'); got.push([c, c.oid]); log(G, `${c.name} is exiled.`, p); } shuffle(G, G.p[q].lib); }
        for (const [c, oid] of got) { const S = SPELL[c.name] || {}; if (PM.barred(G, p, c.name) || S.target && !legal(G, S.target, p, c.name).length || !(yield { kind: 'yesno', p, src: it.name, prompt: `Cast ${c.name} for free?`, why: 'draw' })) continue; yield* PM._t.perform(G, p, { k: 'cast', c: oid, v: 'gift' }); } } })],
  });
  // Jace's -1/-0 for everything that attacks him or his controller.
  Object.assign(R, { turn, loyal, jail, release, together, make, sift, pairs });
  R.VEER = (G, att) => { const n = G.p[other(G.active)].veer || 0; if (n) trigger(G, other(G.active), { name: 'Jace, Architect of Thought' }, `Attackers get -${n}/-0`, { *resolve() { for (const o of att) pump(find(G, o), -n, 0); } }); };
})(typeof window !== 'undefined' ? window : globalThis);
