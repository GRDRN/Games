// What the rest of the played Premodern cards do: the ones the builder was missing (Academy Rector, Grand Coliseum and friends). Like middle.js, this fills the engine's tables, card by card.
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, isCreature, isLand, isBasic, creatures, legal, plan, cost, other, subsOf, colorsOf, pt, kwOf } = PM;
  const { SPELL, ETB, ABIL, LORD, LEAVE, DIES, MOURN, AURA, SEES, HITS, SIZE, TARGETS, TAX, CYCLE, CYCLED, HALT, STAY, DODGE, MUST, UPKEEP, DAWN, ENDS } = R;
  const { log, ref, cap, move, enter, trigger, token, sacrifice, destroy, destroyAll, draw, lose, gain, damage, discard, shuffle, search, toHand, counter, later, tapIt, landSubs, burn, sac, tap, tapSac, sacCost, costs, pay } = R;
  const P$ = (G, p) => G.names[p], type = (n, t) => CARDS[n].types.includes(t), free = { ok: () => true, *pay() { } }, say = l => l.map(c => c.name).join(', ');
  const spell = it => ({ name: it.name, ctrl: it.ctrl }), pump = (c, p, t = p) => { if (c) { c.boost = (c.boost || 0) + p; c.tough = (c.tough || 0) + t; } };
  const mint = (G, p, name, n, what) => { for (let i = 0; i < n; i++) token(G, p, name); log(G, `${P$(G, p)} creates ${n === 1 ? 'a' : n} ${what}${n > 1 ? 's' : ''}.`, p); };
  const swamps = (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c) && landSubs(G, c).includes('Swamp')).length, blast = (G, it, n) => { for (const c of creatures(G)) damage(G, spell(it), c.oid, n); };
  // Find a card and put it onto the battlefield. An Aura with nothing to go on stays in the library.
  function* bring(G, p, ok, prompt, src, why) {
    const c = yield* search(G, p, ok, prompt, src, why), lost = c && CARDS[c.name].subs.includes('Aura') && !R.hosts(G, c.name, p, true).length;
    log(G, c ? `${P$(G, p)} finds ${c.name}${lost ? ', but there is nothing to put it on' : ''}.` : `${P$(G, p)} finds nothing.`, p); if (c && !lost) yield* enter(G, c, p); shuffle(G, G.p[p].lib);
  }

  Object.assign(TARGETS, {
    plainEnch: G => G.bf.filter(c => !c.faceDown && type(c.name, 'Enchantment') && !CARDS[c.name].subs.includes('Aura')).map(c => c.oid),
    elf: G => G.bf.filter(c => subsOf(G, c).includes('Elf')).map(c => c.oid),
  });

  // ---------- creatures ----------
  DIES['Academy Rector'] = (G, by, c) => { const oid = c.oid; trigger(G, by, c, 'You may exile it to find an enchantment and put it onto the battlefield', { *resolve() {
    if (c.token || c.zone !== 'gy' || c.oid !== oid) return log(G, 'Academy Rector is no longer in the graveyard.', by); if (!(yield { kind: 'yesno', p: by, src: 'Academy Rector', prompt: 'Exile Academy Rector to put an enchantment from your library onto the battlefield?', why: 'rector' })) return;
    log(G, 'Academy Rector is exiled.', by); move(G, c, 'exile'); yield* bring(G, by, d => d.types.includes('Enchantment'), 'Put an enchantment onto the battlefield', 'Academy Rector', 'rector'); } }); };
  DIES['Symbiotic Wurm'] = (G, by, c) => trigger(G, by, c, 'Create seven 1/1 Insects', { *resolve() { mint(G, by, 'Insect Token', 7, '1/1 Insect'); } });
  ETB['Flametongue Kavu'] = ['4 damage to a creature', 'creature', function* (G, it) { damage(G, { name: 'Flametongue Kavu', ctrl: it.ctrl, card: it.src }, it.target, 4); }];
  MUST['Dauthi Slayer'] = true; DODGE['Dauthi Horror'] = (G, a, b) => colorsOf(G, b).includes('W'); STAY['Jungle Lion'] = () => true;
  HITS['Thieving Magpie'] = (G, src, target) => { if (target === 'p' + other(src.ctrl)) trigger(G, src.ctrl, src.card, 'Draw a card', { *resolve() { yield* draw(G, src.ctrl, 1); } }); };
  UPKEEP.Carnophage = ['Tap it unless you pay 1 life', function* (G, p, c) { if (c.tapped) return; if (G.p[p].life >= 1 && (yield { kind: 'yesno', p, src: c.name, prompt: 'Pay 1 life to keep Carnophage untapped?', why: 'carnophage' })) { lose(G, p, 1); log(G, `${P$(G, p)} pays 1 life (${G.p[p].life}).`, p); } else if (find(G, c.oid)) { tapIt(G, c); log(G, 'Carnophage is tapped.', p); } }];
  const eat = n => [{ label: 'Sacrifice a creature: +2/+2 this turn', ...sacCost(null, 'a creature'), *resolve(G, it) { pump(find(G, it.oid), 2); } }], smash = target => [{ label: `Sacrifice: destroy an ${target}`, mana: 'G', target, ...tapSac, *resolve(G, it) { destroy(G, find(G, it.target), it.ctrl); } }];
  const regen = mana => ({ label: 'Regenerate', regen: true, mana, ...free, *resolve(G, it) { const c = find(G, it.oid); if (c) { c.regen++; log(G, `${cap(ref(c))} will regenerate the next time it would be destroyed this turn.`, it.ctrl); } } }), fodder = sacCost(null, 'a creature');
  Object.assign(ABIL, {
    'Nantuko Husk': eat(), 'Phyrexian Ghoul': eat(), 'Druid Lyrist': smash('enchantment'), 'Elvish Lyrist': smash('enchantment'), 'Elvish Scrapper': smash('artifact'), 'River Boa': [regen('G')], 'Nightscape Familiar': [regen('1B')],
    'Bottle Gnomes': [{ label: 'Sacrifice: gain 3 life', ...sac, *resolve(G, it) { gain(G, it.ctrl, 3); } }], 'Merfolk Looter': [{ label: 'Draw a card, then discard a card', ...tap, *resolve(G, it) { yield* draw(G, it.ctrl, 1); yield* discard(G, it.ctrl, 1, it.name); } }],
    'Wirewood Lodge': [{ label: 'Untap an Elf', mana: 'G', target: 'elf', skipSelf: true, ...tap, *resolve(G, it) { const c = find(G, it.target); c.tapped = false; log(G, `${cap(ref(c))} untaps.`, it.ctrl); } }],
    'Phyrexian Tower': [{ label: 'Sacrifice a creature: add {B}{B}', now: true, ok: (G, p, c) => tap.ok(G, p, c) && fodder.ok(G, p, c), pre: fodder.pre, *pay(G, p, c, it) { tapIt(G, c); yield* fodder.pay(G, p, c, it); }, *resolve(G, it) { const P = G.p[it.ctrl]; P.pool = P.pool.slice(); P.pool[2] += 2; } }],
    // The token's size follows the enchantment's counters.
    'Saproling Burst': [{ label: 'Remove a counter: create a Saproling', ok: (G, p, c) => c.counters > 0, *pay(G, p, c) { c.counters--; }, *resolve(G, it) {
      const b = find(G, it.oid), c = { id: 't' + G.oid, name: 'Fading Saproling Token', owner: it.ctrl, token: true, zone: 'bf', ...PM.CLEAN, oid: G.oid++, ctrl: it.ctrl, sick: true, link: { burst: it.oid } }; log(G, `${P$(G, it.ctrl)} creates a Saproling.`, it.ctrl); G.bf.push(c); R.seen(G, c); if (b) b.link = { cards: [...(b.link ? b.link.cards : []), c.oid] };
    } }],
    'Zombie Infestation': [{ label: 'Discard two cards: create a 2/2 Zombie', ok: (G, p) => G.p[p].hand.length >= 2, ...costs({ from: (G, p) => G.p[p].hand, n: 2, prompt: 'Discard two cards', why: 'fuel', then: (G, x, p, c) => { log(G, `${P$(G, p)} discards ${x.name} for ${c.name}.`, p); R.toss(G, p, x, c.name); } }), *resolve(G, it) { mint(G, it.ctrl, 'Zombie Token', 1, '2/2 Zombie'); } }],
  });
  SIZE['Fading Saproling Token'] = (G, c) => { const b = c.link && find(G, c.link.burst), n = b ? b.counters : 0; return [n, n]; };
  LEAVE['Saproling Burst'] = (G, c) => { const l = c.link ? c.link.cards : []; trigger(G, c.ctrl, c, 'Destroy its Saprolings', { *resolve(G, it) { for (const o of l) destroy(G, find(G, o), it.ctrl, true); } }); };

  // ---------- enchantments and artifacts ----------
  const onCreature = n => (G, p) => { const l = legal(G, 'creature', p, n); return creatures(G).filter(c => l.includes(c.oid) || G.bf.some(a => a.on === c.oid && a.name === n)); };
  AURA['Pattern of Rebirth'] = onCreature('Pattern of Rebirth');
  MOURN['Pattern of Rebirth'] = (G, o, c, old, by) => { if (o.on === old.oid) trigger(G, o.ctrl, o, `${P$(G, by)} may find a creature and put it onto the battlefield`, { *resolve() { yield* bring(G, by, d => d.types.includes('Creature'), 'Put a creature onto the battlefield', 'Pattern of Rebirth', 'pattern'); } }); };
  AURA.Confiscate = (G, p) => { const l = legal(G, 'permanent', p, 'Confiscate'); return G.bf.filter(c => (c.name !== 'Confiscate' || G.v >= 8) && l.includes(c.oid) || G.bf.some(a => a.on === c.oid && a.name === 'Confiscate')); };
  // The one who controls the creature chooses the target, and may decline. The creature deals the damage, as big as it last was.
  SEES.Pandemonium = (G, o, c) => { if (!isCreature(G, c)) return; const oid = c.oid, p = c.ctrl, was = pt(G, c)[0], name = ref(c); trigger(G, p, o, `${cap(name)} may deal damage equal to its power`, { target: 'any', eye: oid, *resolve(G, it) {
    const x = find(G, oid), n = x && isCreature(G, x) ? pt(G, x)[0] : x && G.v >= 9 ? 0 : G.v >= 8 && it.pow !== undefined ? it.pow : was; if (n > 0 && (yield { kind: 'yesno', p, src: o.name, prompt: `Have ${name} deal ${n} damage to ${PM.nameOf(G, it.target)}?`, why: 'pandemonium', about: it.target })) damage(G, { name: c.name, card: c, ctrl: p }, it.target, n); } }); };
  LORD['Bad Moon'] = (G, o, c) => colorsOf(G, c).includes('B') && [[], 1, 1]; LORD['Dread of Night'] = (G, o, c) => colorsOf(G, c).includes('W') && [[], -1, -1];
  HALT['Light of Day'] = (G, o, c) => colorsOf(G, c).includes('B'); HALT['Form of the Dragon'] = (G, o, c) => o.ctrl !== c.ctrl && !kwOf(G, c).includes('flying');
  ETB.Sarcomancy = ['Create a 2/2 Zombie', null, function* (G, it) { mint(G, it.ctrl, 'Zombie Token', 1, '2/2 Zombie'); }];
  DAWN.Sarcomancy = (G, p, c) => { const none = () => !G.bf.some(x => subsOf(G, x).includes('Zombie')); if (c.ctrl === p && none()) trigger(G, p, c, '1 damage to you: there are no Zombies', { *resolve() { if (none()) damage(G, { name: c.name, ctrl: p }, 'p' + p, 1); } }); };
  DAWN['Form of the Dragon'] = (G, p, c) => { if (c.ctrl === p) trigger(G, p, c, '5 damage to any target', { target: 'any', *resolve(G, it) { damage(G, { name: c.name, card: c, ctrl: p }, it.target, 5); } }); };
  ENDS['Form of the Dragon'] = (G, p, c) => { const q = c.ctrl; trigger(G, q, c, 'Your life total becomes 5', { *resolve() { const n = 5 - G.p[q].life; if (n < 0) lose(G, q, -n); else if (n) gain(G, q, n); log(G, `${P$(G, q)}'s life total is ${G.p[q].life}.`, q); } }); };
  const cheap = inks => (G, o, p, c) => o.ctrl === p && [...inks].some(k => c.colors.includes(k)) ? -1 : 0; Object.assign(TAX, { 'Jet Medallion': cheap('B'), 'Ruby Medallion': cheap('R'), 'Nightscape Familiar': cheap('UR') });
  // CYCLED: permanents that watch every card being cycled.
  CYCLED['Astral Slide'] = (G, o) => trigger(G, o.ctrl, o, 'You may exile a creature until the end step', { target: 'creature', *resolve(G, it) {
    const c = find(G, it.target); if (!(yield { kind: 'yesno', p: it.ctrl, src: o.name, prompt: `Exile ${ref(c)} until the next end step?`, why: 'slide', about: it.target })) return; log(G, `${cap(ref(c))} is exiled.`, c.ctrl); move(G, c, 'exile'); if (c.zone !== 'exile') return;
    const oid = c.oid; later(G, { at: 'end', ctrl: it.ctrl, src: o, text: `Return ${c.name} to the battlefield`, *resolve() { if (c.zone === 'exile' && c.oid === oid) { log(G, `${c.name} returns.`, c.owner); yield* enter(G, c, c.owner); } } }); } });
  CYCLED['Lightning Rift'] = (G, o) => trigger(G, o.ctrl, o, 'You may pay {1} for 2 damage', { target: 'any', *resolve(G, it) { const k = cost('1'), p = it.ctrl; if (plan(G, p, k) && (yield { kind: 'yesno', p, src: o.name, prompt: `Pay {1} to deal 2 damage to ${PM.nameOf(G, it.target)}?`, why: 'rift', about: it.target })) { pay(G, p, k); damage(G, { name: o.name, card: o, ctrl: p }, it.target, 2); } } });

  // ---------- spells ----------
  const undo = after => ({ target: 'spell', *resolve(G, it) { const s = G.stack.find(x => x.sid === it.target), foe = s && s.ctrl; counter(G, it.target); yield* after(G, it, foe); } });
  const choices = [['Artifact', 'an artifact'], ['Creature', 'a creature'], ['Enchantment', 'an enchantment'], ['Land', 'a land']], kindOf = (G, c, t) => t === 'Creature' ? isCreature(G, c) : t === 'Land' ? isLand(c) : R.is(c, t);
  Object.assign(SPELL, {
    Absorb: undo(function* (G, it) { gain(G, it.ctrl, 3); }), Undermine: undo(function* (G, it, foe) { if (foe !== undefined) { lose(G, foe, 3); log(G, `${P$(G, foe)} loses 3 life (${G.p[foe].life}).`, foe); } }), Dismiss: undo(function* (G, it) { yield* draw(G, it.ctrl, 1); }),
    Firebolt: burn(2), Corrupt: { target: 'any', *resolve(G, it) { const n = damage(G, spell(it), it.target, swamps(G, it.ctrl)); gain(G, it.ctrl, n); } }, Mutilate: { *resolve(G, it) { const n = swamps(G, it.ctrl); for (const c of creatures(G)) pump(c, -n); log(G, `All creatures get -${n}/-${n} this turn.`, it.ctrl); } },
    Starstorm: { x: true, *resolve(G, it) { blast(G, it, it.x); } }, 'Slice and Dice': { *resolve(G, it) { blast(G, it, 4); } }, 'Renewed Faith': { *resolve(G, it) { gain(G, it.ctrl, 6); } }, "Moment's Peace": { *resolve(G, it) { G.fog = true; log(G, 'Combat damage is prevented this turn.', it.ctrl); } },
    "Eladamri's Call": { *resolve(G, it) { yield* toHand(G, it.ctrl, d => d.types.includes('Creature'), 'Find a creature', it.name, 'tutor'); } },
    "Akroma's Vengeance": { *resolve(G, it) { destroyAll(G, G.bf.filter(c => isCreature(G, c) || R.is(c, 'Artifact') || R.is(c, 'Enchantment')), it.ctrl); } },
    'Decree of Pain': { *resolve(G, it) { const l = creatures(G).map(c => [c, c.oid]); let n = 0; for (const [c, o] of l) { destroy(G, find(G, o), it.ctrl, true); if (!find(G, o)) n++; } if (n) yield* draw(G, it.ctrl, n); } },
    'Molten Rain': { target: 'land', *resolve(G, it) { const c = find(G, it.target), p = c.ctrl, plain = isBasic(c); destroy(G, c, it.ctrl); if (!plain) damage(G, spell(it), 'p' + p, 2); } },
    'Emerald Charm': { modes: [{ label: 'Untap a permanent', target: 'permanent', *resolve(G, it) { const c = find(G, it.target); c.tapped = false; log(G, `${cap(ref(c))} untaps.`, it.ctrl); } }, { label: 'Destroy an enchantment that isn\'t an Aura', target: 'plainEnch', *resolve(G, it) { destroy(G, find(G, it.target), it.ctrl); } }, { label: 'A creature loses flying this turn', target: 'creature', *resolve(G, it) { const c = find(G, it.target); c.lost = [...(c.lost || []), 'flying']; log(G, `${cap(ref(c))} loses flying.`, it.ctrl); } }] },
    Tithe: { target: 'opponent', *resolve(G, it) {
      const p = it.ctrl, own = q => G.bf.filter(c => c.ctrl === q && isLand(c)).length, k = own(other(p)) > own(p) ? 2 : 1, l = R.reachLib(G, p).filter(c => CARDS[c.name].subs.includes('Plains')), a = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: Math.min(k, l.length), prompt: k > 1 ? 'Find up to two Plains cards' : 'Find a Plains card', src: it.name, why: 'elder', sorted: true } : [], got = a.map(o => l.find(c => c.oid === o));
      log(G, `${P$(G, p)} finds ${say(got) || 'nothing'}.`, p); for (const c of got) move(G, c, 'hand').known = true; shuffle(G, G.p[p].lib); } },
    // Both players choose first; then everything else goes at once.
    Cataclysm: { *resolve(G) {
      const kept = new Set(); for (const p of [G.active, other(G.active)]) for (const [t, what] of choices) { const l = G.bf.filter(c => c.ctrl === p && kindOf(G, c, t)); if (!l.length) continue; const [o] = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: `Cataclysm: choose ${what} to keep`, src: 'Cataclysm', why: 'spare' }; kept.add(o); }
      const stay = [...kept].map(o => find(G, o)).filter(Boolean); log(G, `Cataclysm spares ${stay.map(ref).join(', ') || 'nothing'}.`); for (const c of G.bf.filter(c => !kept.has(c.oid))) if (c.zone === 'bf') sacrifice(G, c); } },
    Wildfire: { *resolve(G, it) {
      const out = []; for (const p of [G.active, other(G.active)]) { const l = G.bf.filter(c => c.ctrl === p && isLand(c)); out.push(...(l.length <= 4 ? l.map(c => c.oid) : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 4, max: 4, prompt: 'Sacrifice four lands', src: it.name, why: 'giveup' })); }
      for (const o of out) { const c = find(G, o); if (c) sacrifice(G, c); } blast(G, it, 4); } },
  });
  CYCLE['Decree of Pain'] = (G, p, c) => trigger(G, p, c, 'All creatures get -2/-2', { *resolve() { for (const x of creatures(G)) pump(x, -2); log(G, 'All creatures get -2/-2 this turn.', p); } });
  CYCLE['Slice and Dice'] = (G, p, c) => trigger(G, p, c, 'You may deal 1 damage to each creature', { *resolve() { if (yield { kind: 'yesno', p, src: c.name, prompt: 'Deal 1 damage to each creature?', why: 'dice' }) for (const x of creatures(G)) damage(G, { name: c.name, ctrl: p }, x.oid, 1); } });
  CYCLE['Renewed Faith'] = (G, p, c) => trigger(G, p, c, 'You may gain 2 life', { *resolve() { if (yield { kind: 'yesno', p, src: c.name, prompt: 'Gain 2 life?', why: 'draw' }) gain(G, p, 2); } });
})(typeof window !== 'undefined' ? window : globalThis);
