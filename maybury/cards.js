// Every card: cost, type, rules text and behaviour. engine.js supplies the verbs (E.damage, E.bury, ...).
// Hooks: target + resolve (spells), comes (enters or rises), enters, rises, dies, onBury, onOtherComes, onCast,
// onLandLost, upkeep, endStep, buff (static bonus), abil (activated abilities).
(function (root) {
  const E = root.BR = root.BR || {}, C = {};
  const add = (name, cost, type, text, more = {}) => {
    const colors = [...new Set(cost.replace(/[^WUBRG]/g, ''))].join('');
    C[name] = { name, cost, type, text, colors, mv: parse(cost).reduce((n, s) => n + (/\d/.test(s) ? +s : s === 'X' ? 0 : 1), 0),
      types: type.split(' — ')[0].split(' '), kw: [], art: name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, ''), ...more };
  };
  function parse(cost) { return cost.match(/\d+|[A-Z]/g) || []; }
  const src = it => ({ name: it.name, ctrl: it.ctrl, card: it.src });
  const burn = n => ({ target: 'any', *resolve(G, it) { E.damage(G, src(it), it.target, typeof n === 'function' ? n(G, it) : n); } });
  const lands = (G, p) => E.lands(G, p);
  const cr = (name, cost, kind, pt, text, more) => add(name, cost, 'Creature — ' + kind, text, { pt, ...more });

  // ---------- red ----------
  cr('Soot Runner', 'R', 'Imp', [2, 1], "Haste\nSoot Runner can't block.", { kw: ['haste', 'noblock'] });
  cr('Kiln Rat', 'R', 'Rat', [1, 1], 'When Kiln Rat rises or dies, it deals 1 damage to any target.\nRise {R}', { rise: 'R', rises: burn(1), dies: burn(1) });
  cr('Ashfletcher', '1R', 'Human Archer', [2, 1], 'Whenever a land enters under your control, Ashfletcher deals 1 damage to any target.', { onBury: burn(1) });
  cr('Furnace Bull', '2R', 'Beast', [4, 3], 'Trample\nFurnace Bull attacks each turn if able.', { kw: ['trample', 'must'] });
  cr('Riot Captain', '2R', 'Human Rogue', [2, 2], 'Haste\nOther attacking creatures you control get +1/+0.', { kw: ['haste'], buff: (G, me, c) => c !== me && c.ctrl === me.ctrl && E.attacking(G, c) ? [1, 0] : null });
  cr('Comet Hound', 'RRR', 'Elemental Hound', [5, 1], 'Trample, haste\nAt the beginning of the end step, turn Comet Hound face down as a tapped land.\nRise {2}{R}{R}', { kw: ['trample', 'haste'], rise: '2RR', endStep: { text: 'Turn Comet Hound face down', *resolve(G, it) { if (E.alive(G, it)) E.bury(G, it.src, it.src.owner, { tapped: true, open: true }); } } });
  add('Spite Spark', 'R', 'Instant', 'Spite Spark deals 2 damage to any target, or 3 damage if you control three or fewer lands.', burn((G, it) => lands(G, it.ctrl).length <= 3 ? 3 : 2));
  add('Scald the Wound', '1R', 'Instant', 'Scald the Wound deals 3 damage to any target.\nRefrain {4}{R}', { ...burn(3), refrain: '4R' });
  add('Scorched Harvest', '1R', 'Instant', 'As an additional cost, sacrifice any number of lands.\nScorched Harvest deals 1 damage to any target, plus 2 for each land sacrificed.', { ...burn((G, it) => 1 + 2 * it.n), *extra(G, p, it) { const l = lands(G, p), k = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: l.length, prompt: 'Sacrifice any number of lands', src: it.name, why: 'saclands' } : []; it.n = k.length; k.forEach(o => E.sacrifice(G, E.find(G, o))); } });
  add('Bring Down the Hill', '2R', 'Sorcery', "Destroy target land. Bring Down the Hill deals damage to that land's controller equal to the face-down card's mana value.", { target: 'land', *resolve(G, it) { const c = E.find(G, it.target), p = c.ctrl, n = C[c.name].mv; E.destroy(G, c); E.damage(G, src(it), 'p' + p, n); } });
  add('Slagfall', '2R', 'Sorcery', 'Slagfall deals 2 damage to each creature and each opponent.', { *resolve(G, it) { for (const c of E.creatures(G)) E.damage(G, src(it), c.oid, 2); E.damage(G, src(it), 'p' + E.other(it.ctrl), 2); } });
  add('Drought Year', '2R', 'Enchantment', "At the beginning of each player's upkeep, if that player controls four or more lands, Drought Year deals 2 damage to that player.", { upkeep: { all: true, text: 'Drought Year: 2 damage', ok: G => lands(G, G.active).length >= 4, *resolve(G, it) { E.damage(G, src(it), 'p' + G.active, 2); } } });
  add('Dig in Anger', '1R', 'Sorcery', "Return a land you control to its owner's hand, then draw a card. You may play an additional land this turn.", { *resolve(G, it) { yield* E.digUp(G, it.ctrl, it.name); E.draw(G, it.ctrl, 1); G.p[it.ctrl].extra++; } });
  cr('Smolder-Wyrm', '4RR', 'Dragon', [5, 5], 'Flying\nWhen Smolder-Wyrm rises, it deals 3 damage to any target.\nRise {4}{R}{R}', { kw: ['flying'], rise: '4RR', rises: burn(3) });

  // ---------- blue ----------
  add('Toll of the Deep', 'U', 'Instant', 'Counter target spell unless its controller sacrifices a land.', { target: 'spell', *resolve(G, it) {
    const s = E.spell(G, it.target), p = s.ctrl, l = lands(G, p);
    const k = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: `Sacrifice a land, or ${s.name} is countered`, src: it.name, why: 'toll', about: s.name } : [];
    if (k.length) E.sacrifice(G, E.find(G, k[0])); else E.counter(G, it.target); } });
  add('Sink the Word', '1U', 'Instant', "Counter target spell. Its owner puts it face down as a tapped land.", { target: 'spell', *resolve(G, it) { E.counter(G, it.target, 'bury'); } });
  add('Unsay', '1UU', 'Instant', 'Counter target spell. Then you may play a card from your hand as a land.', { target: 'spell', *resolve(G, it) { E.counter(G, it.target); yield* E.mayBury(G, it.ctrl, it.name); } });
  cr('Tide-Reader', '1U', 'Merfolk Seer', [1, 3], 'When Tide-Reader enters or rises, look at the top three cards of your library. Put one into your hand and the rest on the bottom.\nRise {2}{U}', { rise: '2U', comes: { text: 'Look at three cards, keep one', *resolve(G, it) { yield* E.look(G, it.ctrl, 3, it.name); } } });
  cr('Glass Heron', '2U', 'Bird', [2, 2], 'Flying\nWhenever Glass Heron deals combat damage to a player, draw a card.', { kw: ['flying'], connects: { text: 'Draw a card', *resolve(G, it) { E.draw(G, it.ctrl, 1); } } });
  cr('Sleeping Isle', '4UU', 'Giant Turtle', [5, 6], "When Sleeping Isle rises, return up to two other target creatures to their owners' hands.\nRise {3}{U}{U}", { rise: '3UU', rises: { text: 'Return up to two creatures', *resolve(G, it) {
    const l = E.creatures(G).filter(c => c !== it.src); if (!l.length) return; const k = yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 0, max: Math.min(2, l.length), prompt: "Return up to two creatures to their owners' hands", src: it.name, why: 'bounce' }; k.forEach(o => E.move(G, E.find(G, o), 'hand')); } } });
  add('Ebb', 'U', 'Instant', "Return target creature to its owner's hand. If you own it, draw a card.", { target: 'creature', *resolve(G, it) { const c = E.find(G, it.target); E.log(G, `${c.name} returns to ${E.poss(G, c.owner)} hand.`); E.move(G, c, 'hand'); if (c.owner === it.ctrl) E.draw(G, it.ctrl, 1); } });
  add('Deep Soundings', '2U', 'Instant', 'Draw two cards. Then you may play a card from your hand as a land.', { *resolve(G, it) { E.draw(G, it.ctrl, 2); yield* E.mayBury(G, it.ctrl, it.name); } });
  add('Sift the Silt', 'U', 'Instant', "Draw a card. Then you may return a land you control to its owner's hand. If you do, play a card from your hand as a land.", { *resolve(G, it) { const p = it.ctrl; E.draw(G, p, 1); if ((yield* E.digUp(G, p, it.name, true)) && G.p[p].hand.length) yield* E.mayBury(G, p, it.name, true); } });
  add('Held Breath', '1U', 'Enchantment', "Held Breath enters with two hush counters. At the beginning of your upkeep, add another.\nWhen a player casts a spell, sacrifice Held Breath. If you do, that player's opponent draws a card for each hush counter it had.", { counters: 2,
    upkeep: { text: 'Add a hush counter', *resolve(G, it) { if (E.alive(G, it)) it.src.counters++; } }, onCast: { text: 'Held Breath breaks', *resolve(G, it) { if (!E.alive(G, it)) return; const n = it.src.counters; E.sacrifice(G, it.src); E.draw(G, E.other(it.by), n); } } });
  add("Siren's Bargain", '3UU', 'Sorcery', 'Gain control of target creature. Its owner draws two cards.', { target: 'creature', *resolve(G, it) { const c = E.find(G, it.target); c.ctrl = it.ctrl; c.sick = true; E.log(G, `${E.they(G, it.ctrl, 'take')} control of ${c.name}.`); E.draw(G, c.owner, 2); } });
  cr('Voice in the Fog', '2U', 'Spirit', [2, 2], 'Flying\nWhen Voice in the Fog rises, counter target spell.\nRise {3}{U}', { kw: ['flying'], rise: '3U', rises: { target: 'spell', text: 'Counter target spell', *resolve(G, it) { E.counter(G, it.target); } } });
  add('Frozen Tide', '1U', 'Instant', "Tap target creature. It doesn't untap during its controller's next untap step.\nDraw a card.", { target: 'creature', *resolve(G, it) { const c = E.find(G, it.target); c.tapped = true; c.frozen = true; E.log(G, `${c.name} freezes.`); E.draw(G, it.ctrl, 1); } });
  add('The Sea Takes All', '2UU', 'Sorcery', "Turn all creatures face down as tapped lands under their owners' control.", { *resolve(G) { for (const c of E.creatures(G)) E.bury(G, c, c.owner, { tapped: true, open: true }); } });

  // ---------- black ----------
  add('Disinter', '2B', 'Sorcery', 'Choose a creature card in your graveyard or face down among your lands. Put it onto the battlefield face up. You lose 2 life.', { target: 'corpse', *resolve(G, it) { const c = E.card(G, it.target); E.lose(G, it.ctrl, 2); yield* E.enter(G, c, it.ctrl); E.log(G, `${c.name} is dug up.`, it.ctrl); } });
  add('Long Wake', '3B', 'Sorcery', 'Return target creature card from your graveyard to the battlefield.\nRefrain {5}{B}', { target: 'dead', refrain: '5B', *resolve(G, it) { yield* E.enter(G, E.card(G, it.target), it.ctrl); } });
  add('Force the Shovel', 'B', 'Sorcery', 'Your opponent reveals their hand. You choose a card from it. They play it face down as a tapped land and can\'t play a land on their next turn.', { *resolve(G, it) { const o = E.other(it.ctrl), H = G.p[o].hand; if (!H.length) return; const [k] = yield { kind: 'choose', p: it.ctrl, from: H.map(c => c.oid), min: 1, max: 1, prompt: 'Choose the card they play as a land', src: it.name, why: 'shovel' }; E.bury(G, E.card(G, k), o, { tapped: true, open: true }); G.p[o].noBury = true; } });
  add('Grave Tithe', '1B', 'Sorcery', 'Each player discards two cards. If you discarded a creature card this way, draw a card.', { *resolve(G, it) { const mine = yield* E.discard(G, it.ctrl, 2, it.name); yield* E.discard(G, E.other(it.ctrl), 2, it.name); if (mine.some(c => E.def(c).pt)) E.draw(G, it.ctrl, 1); } });
  add('Stop the Heart', '1B', 'Instant', 'Destroy target creature. You lose 2 life.', { target: 'creature', *resolve(G, it) { E.destroy(G, E.find(G, it.target)); E.lose(G, it.ctrl, 2); } });
  add('An Unkind Choice', '1B', 'Sorcery', "Your opponent sacrifices a creature. If they can't, they discard a card.", { *resolve(G, it) { const o = E.other(it.ctrl), l = E.creatures(G, o); if (!l.length) return void (yield* E.discard(G, o, 1, it.name)); yield* E.sacrificeOne(G, o, l, it.name); } });
  cr('Barrow Wight', '1B', 'Zombie', [2, 1], 'When Barrow Wight dies, put it face down as a tapped land.\nRise {2}{B}', { rise: '2B', dies: { text: 'Put it face down as a tapped land', *resolve(G, it) { if (it.src.zone === 'gy' && it.src.oid === it.oid) E.bury(G, it.src, it.src.owner, { tapped: true, open: true }); } } });
  cr('Gutter Saint', '1B', 'Human Cleric', [2, 3], '{T}, Sacrifice a land or another creature: Draw a card.', { abil: [{ label: 'Sacrifice a land or creature: draw a card', tap: true, ok: (G, p, c) => G.bf.some(x => x.ctrl === p && x !== c && (E.isLand(x) || E.isCreature(x))),
    *pay(G, p, c) { yield* E.sacrificeOne(G, p, G.bf.filter(x => x.ctrl === p && x !== c && (E.isLand(x) || E.isCreature(x))), c.name); }, *resolve(G, it) { E.draw(G, it.ctrl, 1); } }] });
  cr('Famished Squire', 'BB', 'Human Knight', [3, 3], 'When Famished Squire enters, discard a card.', { enters: { text: 'Discard a card', *resolve(G, it) { yield* E.discard(G, it.ctrl, 1, it.name); } } });
  cr('Queen Under the Hill', '5BB', 'Zombie Noble', [7, 6], 'When Queen Under the Hill enters or rises, your opponent sacrifices two permanents.\nRise {6}{B}', { rise: '6B', comes: { text: 'Opponent sacrifices two permanents', *resolve(G, it) { const o = E.other(it.ctrl); for (let i = 0; i < 2; i++) { const l = G.bf.filter(c => c.ctrl === o); if (l.length) yield* E.sacrificeOne(G, o, l, it.name); } } } });
  cr('Bell-Throated Horror', '3BB', 'Demon', [6, 5], 'Flying\nAt the beginning of your upkeep, you lose 1 life.', { kw: ['flying'], upkeep: { text: 'Lose 1 life', *resolve(G, it) { E.lose(G, it.ctrl, 1); } } });
  add("Debtor's Ledger", '2B', 'Enchantment', 'Pay 2 life: Draw a card. Use this only during your turn and only once each turn.', { abil: [{ label: 'Pay 2 life: draw a card', ok: (G, p, c) => G.active === p && !c.used && G.p[p].life > 2, *pay(G, p, c) { c.used = true; E.lose(G, p, 2); }, *resolve(G, it) { E.draw(G, it.ctrl, 1); } }] });
  add('Plant the Body', '1B', 'Sorcery', 'Search your library for a card and put it face down as a tapped land. Then shuffle.', { *resolve(G, it) { const L = G.p[it.ctrl].lib; if (!L.length) return; const k = yield { kind: 'choose', p: it.ctrl, from: L.map(c => c.oid), min: 0, max: 1, prompt: 'Choose a card to put down as a land', src: it.name, why: 'plant', sorted: true }; if (k.length) E.bury(G, E.card(G, k[0]), it.ctrl, { tapped: true }); E.shuffle(G, L); } });
  add('Winter Sickness', '1BB', 'Sorcery', 'Creatures your opponent controls get −2/−2 until end of turn.', { *resolve(G, it) { for (const c of E.creatures(G, E.other(it.ctrl))) c.mods.push([-2, -2]); } });

  // ---------- green ----------
  cr('Bramble Child', 'G', 'Dryad', [1, 1], '{T}: Add {G}.\nWhen Bramble Child dies, put it face down as a tapped land.', { mana: 'G', dies: C['Barrow Wight'].dies });
  cr('Bristle Boar', '1G', 'Boar', [3, 3], "When Bristle Boar enters, return a land you control to its owner's hand.", { enters: { text: 'Return a land you control', *resolve(G, it) { yield* E.digUp(G, it.ctrl, it.name); } } });
  cr('Moss-Backed Elder', '3GG', 'Giant', [4, 4], 'When Moss-Backed Elder rises, it deals 3 damage to target creature an opponent controls.\nRise {4}{G}{G}', { rise: '4GG', rises: { target: 'foeCreature', text: '3 damage to a creature', *resolve(G, it) { E.damage(G, src(it), it.target, 3); } } });
  add('Break New Ground', '1G', 'Sorcery', 'Put the top card of your library face down as a land.', { *resolve(G, it) { const c = G.p[it.ctrl].lib[0]; if (c) E.bury(G, c, it.ctrl); } });
  add('All Things Rise', '5GG', 'Sorcery', 'Turn every face-down creature card you control face up and untap it.', { *resolve(G, it) { for (const c of lands(G, it.ctrl).filter(c => C[c.name].pt)) { c.tapped = false; E.rise(G, c); } } });
  add('Blood of the Stag', 'G', 'Instant', 'Target creature gets +2/+2 and gains trample until end of turn.\nRefrain {2}{G}', { target: 'creature', refrain: '2G', *resolve(G, it) { E.find(G, it.target).mods.push([2, 2, 'trample']); } });
  add('Rust and Ruin', '1G', 'Instant', 'Destroy target artifact or enchantment. You gain 3 life.', { target: 'artOrEnch', *resolve(G, it) { E.destroy(G, E.find(G, it.target)); E.gain(G, it.ctrl, 3); } });
  add('Dig Through Loam', '1G', 'Sorcery', 'Return target card from your graveyard to your hand. You may play an additional land this turn.', { target: 'grave', *resolve(G, it) { const c = E.card(G, it.target); E.log(G, `${c.name} returns to hand.`, it.ctrl); E.move(G, c, 'hand'); G.p[it.ctrl].extra++; } });
  cr('Furrow Beast', '2G', 'Beast', [2, 2], 'Whenever a land enters under your control, Furrow Beast gets +2/+2 and gains trample until end of turn.', { onBury: { text: '+2/+2 and trample', *resolve(G, it) { if (E.alive(G, it)) it.src.mods.push([2, 2, 'trample']); } } });
  cr('World-Root Colossus', '6GG', 'Treefolk', [6, 6], 'Trample\nWhen World-Root Colossus enters or rises, you gain 1 life for each land you control.\nRise {6}{G}{G}', { kw: ['trample'], rise: '6GG', comes: { text: 'Gain life for your lands', *resolve(G, it) { E.gain(G, it.ctrl, lands(G, it.ctrl).length); } } });
  add('Long Summer', '1G', 'Enchantment', 'You may play an additional land on each of your turns.\nWhenever a land enters under your control, you gain 1 life.', { onBury: { text: 'Gain 1 life', *resolve(G, it) { E.gain(G, it.ctrl, 1); } } });
  cr('Listener at the Roots', '2G', 'Elf Druid', [1, 3], 'When Listener at the Roots enters or rises, draw a card.\nRise {3}{G}', { rise: '3G', comes: { text: 'Draw a card', *resolve(G, it) { E.draw(G, it.ctrl, 1); } } });
  add('The Forest Closes', '1G', 'Instant', 'The Forest Closes deals damage equal to the number of lands you control to target creature that is attacking or has flying.', { target: 'intruder', *resolve(G, it) { E.damage(G, src(it), it.target, lands(G, it.ctrl).length); } });
  cr('Stray of the Hunt', 'G', 'Hound', [2, 1], 'When Stray of the Hunt enters, your opponent may play a card from their hand as a land.', { enters: { text: 'Opponent may play a land', *resolve(G, it) { yield* E.mayBury(G, E.other(it.ctrl), it.name); } } });

  // ---------- white ----------
  cr('Lamplit Squire', 'W', 'Human Soldier', [2, 1], "Vigilance", { kw: ['vigilance'] });
  cr('Gate Sister', '1W', 'Human Knight', [2, 2], 'First strike\nRise {1}{W}', { kw: ['first strike'], rise: '1W' });
  cr('Road Warden', '1W', 'Human Soldier', [2, 3], 'Your opponents\' lands enter tapped.', {});
  add('Put Down the Sword', 'W', 'Instant', "Turn target creature face down as a tapped land under its owner's control.", { target: 'creature', *resolve(G, it) { const c = E.find(G, it.target); E.bury(G, c, c.owner, { tapped: true, open: true }); } });
  add('Level the Field', '2WW', 'Sorcery', 'Destroy all creatures. You gain 2 life for each creature destroyed this way.', { *resolve(G, it) { const l = E.creatures(G); l.forEach(c => E.destroy(G, c)); E.gain(G, it.ctrl, l.length * 2); } });
  add('Fallow Year', '3W', 'Sorcery', 'Each player chooses two lands they control, then sacrifices the rest.', { *resolve(G, it) { for (const p of [G.active, E.other(G.active)]) { const l = lands(G, p); if (l.length <= 2) continue; const k = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 2, max: 2, prompt: 'Choose two lands to keep', src: it.name, why: 'keep' }; l.filter(c => !k.includes(c.oid)).forEach(c => E.sacrifice(G, c)); } } });
  add('Requisition', '2W', 'Sorcery', 'Turn target creature, artifact or enchantment face down as a tapped land under your control.', { target: 'nonland', *resolve(G, it) { E.bury(G, E.find(G, it.target), it.ctrl, { tapped: true, open: true }); } });
  add('Unmake the Idol', '1W', 'Instant', 'Exile target artifact or enchantment. You gain life equal to its mana value.', { target: 'artOrEnch', *resolve(G, it) { const c = E.find(G, it.target); E.log(G, `${c.name} is exiled.`); E.move(G, c, 'exile'); E.gain(G, it.ctrl, C[c.name].mv); } });
  add('Threadbare Banner', '1W', 'Enchantment', 'Creatures you control get +1/+1 as long as you control five or fewer lands.', { buff: (G, me, c) => c.ctrl === me.ctrl && lands(G, me.ctrl).length <= 5 ? [1, 1] : null });
  cr('Angel of the Buried Bell', '3WW', 'Angel', [4, 4], 'Flying, vigilance\nWhen Angel of the Buried Bell rises, you gain 4 life.\nRise {3}{W}{W}', { kw: ['flying', 'vigilance'], rise: '3WW', rises: { text: 'Gain 4 life', *resolve(G, it) { E.gain(G, it.ctrl, 4); } } });
  add('Muster the Fallen', '2W', 'Sorcery', 'Return all creature cards with mana value 2 or less from your graveyard to the battlefield.', { *resolve(G, it) { for (const c of G.p[it.ctrl].gy.filter(c => C[c.name].pt && C[c.name].mv <= 2)) yield* E.enter(G, c, it.ctrl); } });
  add('Stand Fast', 'W', 'Instant', 'Untap target creature. It gets +2/+2 and gains first strike until end of turn.', { target: 'creature', *resolve(G, it) { const c = E.find(G, it.target); c.tapped = false; c.mods.push([2, 2, 'first strike']); } });
  add('The Long Truce', '2W', 'Enchantment', "Creatures with power 3 or greater can't attack.", {});
  cr('Low-Road Pilgrim', '2W', 'Human Pilgrim', [2, 3], 'When Low-Road Pilgrim enters, if an opponent controls more lands than you, put the top card of your library face down as a land.', { enters: { text: 'Put the top card of your library face down as a land', ok: (G, p) => lands(G, E.other(p)).length > lands(G, p).length, *resolve(G, it) { const c = G.p[it.ctrl].lib[0]; if (c && lands(G, E.other(it.ctrl)).length > lands(G, it.ctrl).length) E.bury(G, c, it.ctrl); } } });

  // ---------- two colors ----------
  cr('Tidewall Abbot', '1WU', 'Human Monk', [2, 4], 'Flying\nWhenever a land enters under your control, you gain 2 life.', { kw: ['flying'], onBury: { text: 'Gain 2 life', *resolve(G, it) { E.gain(G, it.ctrl, 2); } } });
  add("Smuggler's Tide", '1UB', 'Sorcery', "Your opponent reveals their hand. You choose a card from it and put it face down as a tapped land under your control.", { *resolve(G, it) { const H = G.p[E.other(it.ctrl)].hand; if (!H.length) return; const [k] = yield { kind: 'choose', p: it.ctrl, from: H.map(c => c.oid), min: 1, max: 1, prompt: 'Choose a card to take as a land', src: it.name, why: 'smuggle' }; E.bury(G, E.card(G, k), it.ctrl, { tapped: true, open: true }); } });
  cr('Pyre Dancer', 'BR', 'Human Shaman', [3, 2], 'Whenever a land is put into a graveyard from the battlefield, Pyre Dancer deals 2 damage to each opponent.', { onLandLost: { text: '2 damage to the opponent', *resolve(G, it) { E.damage(G, src(it), 'p' + E.other(it.ctrl), 2); } } });
  cr('Thunder on the Moor', '2RG', 'Elemental Horse', [4, 4], 'Trample\nCreatures you control have haste.', { kw: ['trample'], buff: (G, me, c) => c.ctrl === me.ctrl ? [0, 0, 'haste'] : null });
  cr('Hearth-Mother', '1GW', 'Human Druid', [3, 3], 'Whenever another creature enters or rises under your control, you gain 2 life.', { onOtherComes: { text: 'Gain 2 life', *resolve(G, it) { E.gain(G, it.ctrl, 2); } } });
  cr('Mulch-King', '2BG', 'Fungus Noble', [3, 2], 'When Mulch-King enters or rises, destroy target nonland permanent an opponent controls with mana value 3 or less.\nRise {3}{B}{G}', { rise: '3BG', comes: { target: 'foeSmall', text: 'Destroy a small permanent', *resolve(G, it) { E.destroy(G, E.find(G, it.target)); } } });

  // ---------- artifacts ----------
  add('Old Spade', '1', 'Artifact', "{2}, {T}: Return a land you control to its owner's hand. You may play an additional land this turn.", { abil: [{ label: 'Return a land, play one more', mana: '2', tap: true, ok: (G, p) => lands(G, p).length && G.active === p, *pay() { }, *resolve(G, it) { yield* E.digUp(G, it.ctrl, it.name); G.p[it.ctrl].extra++; } }] });
  add('Tallow Lantern', '2', 'Artifact', '{T}: Add one mana of any color.', { mana: 'WUBRG' });
  add('Nail Effigy', '2', 'Artifact', '{3}, {T}: Nail Effigy deals 1 damage to any target, or 2 damage if you have no cards in hand.', { abil: [{ label: '1 or 2 damage', mana: '3', tap: true, ok: () => true, *pay() { }, ...burn((G, it) => G.p[it.ctrl].hand.length ? 1 : 2) }] });
  add('Scarecrow King', '4', 'Artifact Creature — Scarecrow', 'Rise {3}', { pt: [3, 4], rise: '3' });
  add('The Empty Granary', '3', 'Artifact', "Players can't untap more than three lands during their untap steps.", {});

  const D = (name, who, colors, blurb, list) => ({ name, who, colors, blurb, main: list.split(',').map(x => { const m = x.match(/^(\d+) (.+)$/); return [m[2], +m[1]]; }) });
  E.DECKS = {
    cinder: D('Cinder Riot', 'Old Matchstick', 'R', 'Fast creatures and fire. Stop at three lands and burn everything else.',
      '4 Soot Runner,4 Kiln Rat,4 Ashfletcher,4 Riot Captain,4 Furnace Bull,4 Comet Hound,4 Spite Spark,4 Scald the Wound,4 Scorched Harvest,3 Drought Year,3 Dig in Anger,3 Slagfall,4 Bring Down the Hill,3 Smolder-Wyrm,4 Nail Effigy,4 Old Spade'),
    still: D('Still Water', 'The Lock-Keeper', 'WU', 'Counter what matters, turn the rest into lands, and win with something large and patient.',
      '4 Toll of the Deep,4 Sink the Word,4 Unsay,4 Deep Soundings,3 Sift the Silt,3 Held Breath,4 Voice in the Fog,2 The Sea Takes All,3 Sleeping Isle,2 Tide-Reader,2 Frozen Tide,4 Tidewall Abbot,4 Put Down the Sword,4 Level the Field,4 Requisition,4 Angel of the Buried Bell,2 Unmake the Idol,3 The Long Truce'),
    graves: D('Shallow Graves', 'Mother Tollund', 'B', 'Play a monster as a land on turn one. Dig it up on turn three.',
      '4 Disinter,4 Long Wake,1 Force the Shovel,4 Grave Tithe,4 Stop the Heart,4 An Unkind Choice,4 Barrow Wight,3 Gutter Saint,4 Famished Squire,4 Queen Under the Hill,4 Bell-Throated Horror,4 Plant the Body,3 Winter Sickness,3 Debtor\'s Ledger,3 Smuggler\'s Tide,3 Tallow Lantern,4 Scarecrow King'),
    growth: D('Rot and Root', 'The Green Uncle', 'BG', 'Play lands faster than anyone, then turn the whole field face up.',
      '4 Bramble Child,4 Stray of the Hunt,4 Break New Ground,3 Bristle Boar,4 Furrow Beast,4 Listener at the Roots,4 Moss-Backed Elder,4 World-Root Colossus,4 All Things Rise,3 Long Summer,3 The Forest Closes,2 Blood of the Stag,2 Rust and Ruin,2 Dig Through Loam,4 Mulch-King,4 Barrow Wight,3 Stop the Heart,2 Scarecrow King'),
    levy: D('The Levy', 'Captain Threadgold', 'W', 'Small soldiers, taxes and salted fields. Strike first, then take the land away.',
      '4 Lamplit Squire,4 Gate Sister,4 Road Warden,4 Low-Road Pilgrim,4 Threadbare Banner,4 Put Down the Sword,4 Fallow Year,4 Requisition,4 Angel of the Buried Bell,4 Muster the Fallen,4 Stand Fast,3 Nail Effigy,3 Level the Field,3 Unmake the Idol,3 The Empty Granary,4 Scarecrow King'),
  };
  Object.assign(E, { CARDS: C, parseCost: parse });
  for (const k in E.DECKS) { const n = E.DECKS[k].main.reduce((a, x) => a + x[1], 0); if (n !== 60) console.warn(k, n); for (const [c] of E.DECKS[k].main) if (!C[c]) console.warn('no card', c); }
})(typeof window !== 'undefined' ? window : globalThis);
