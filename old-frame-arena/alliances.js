// What the cards added for Alpha to Alliances do. Like oldschool.js, this fills the engine's tables, card by card.
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, pt, isCreature, isLand, creatures, legal, plan, cost, other, subsOf, base, ready, card, nameOf } = PM;
  const { SPELL, ETB, ABIL, ALT, LORD, WEAR, LEAVE, ENTERS, AURA, START, TARGETS, STATE, CASTS, STAY, DODGE, MUST, TOSSED, DUSK, BLOCKS, UPKEEP, EACH, ENDS, STUCK, DAWN } = R;
  const { is, log, ref, cap, move, enter, trigger, token, sacrifice, destroy, draw, mill, lose, damage, discard, toss, shuffle, search, counterTax, later, tapIt, pay, landSubs, burn, tap, tapSac, backOnTop, isPerm } = R;
  const P$ = (G, p) => G.names[p], face = p => 'p' + p, free = { ok: () => true, *pay() { } }, creatureCard = c => CARDS[c.name].types.includes('Creature');
  const pump = (c, p, t = 0) => { if (c) { c.boost = (c.boost || 0) + p; c.tough = (c.tough || 0) + t; } };
  const plus = (c, p, t = p) => { c.plus = [(c.plus ? c.plus[0] : 0) + p, (c.plus ? c.plus[1] : 0) + t]; };
  const ink = (G, p, s) => { const P = G.p[p]; P.pool = P.pool.slice(); for (const ch of s) P.pool[R.slot(ch)]++; };
  const spell = it => ({ name: it.name, ctrl: it.ctrl }), bounce = (G, c) => { if (!c) return; log(G, `${cap(ref(c))} returns to ${P$(G, c.owner)}'s hand.`, c.owner); move(G, c, 'hand'); };
  const snow = (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c) && CARDS[c.name].types.includes('Snow') && landSubs(G, c).includes('Swamp')).length;
  const everyone = (G, src, n) => { for (const c of creatures(G)) damage(G, src, c.oid, n); damage(G, src, 'p0', n); damage(G, src, 'p1', n); };
  const atRandom = (G, p) => { const H = G.p[p].hand, c = H[Math.floor(G.rand() * H.length)]; if (!c) return; log(G, `${P$(G, p)} discards ${c.name} at random.`, p); toss(G, p, c); };
  const third = n => Math.ceil(Math.max(0, n) / 3), turnOrder = G => [G.active, other(G.active)];
  const newWorld = STATE['The Abyss'];

  // ---------- targets ----------
  Object.assign(TARGETS, {
    trinket: G => G.bf.filter(c => is(c, 'Artifact') && !isCreature(G, c)).map(c => c.oid),
    hero: G => creatures(G).filter(c => !c.faceDown && CARDS[c.name].types.includes('Legendary')).map(c => c.oid),
  });
  // The artifact chosen sets X, so only the ones that can be paid for are offered. price: what one costs in all, given its mana value.
  const affordable = (G, p, name, spec, price) => legal(G, spec, p, name).filter(o => plan(G, p, price(base(find(G, o)).mv)));

  // ---------- spells ----------
  // Pay 1 life and exile a card of the right color instead of the mana.
  const pitch = (color, word) => {
    const l = (G, p, c) => G.p[p].hand.filter(x => x !== c && CARDS[x.name].colors.includes(color));
    return { label: `Pay 1 life and exile a ${word} card`, ok: (G, p, c) => G.p[p].life >= 1 && l(G, p, c).length > 0,
      *pre(G, p, c, it) { it.paid = yield { kind: 'choose', p, from: l(G, p, c).map(x => x.oid), min: 1, max: 1, prompt: `Exile a ${word} card from your hand`, src: c.name, why: 'pitch', cancel: true }; return !!it.paid; },
      *pay(G, p, c, it) { const x = card(G, it.paid[0]); lose(G, p, 1); log(G, `${P$(G, p)} pays 1 life (${G.p[p].life}) and exiles ${x.name}.`, p); move(G, x, 'exile'); } };
  };
  ALT['Force of Will'] = pitch('U', 'blue'); ALT.Contagion = pitch('B', 'black');
  Object.assign(SPELL, {
    'Force of Will': { target: 'spell', *resolve(G, it) { R.counter(G, it.target); } },
    Contagion: { target: 'creature',
      *pre(G, p, c, it) { const l = legal(G, 'creature', p, c.name).filter(o => o !== it.target); if (!l.length) return true; const k = yield { kind: 'mode', p, options: ['Both counters on it', 'One on it and one on another'], prompt: 'Contagion: two -2/-1 counters', src: c.name, why: 'split', cancel: true }; if (k === null) return false; if (k) { it.two = yield { kind: 'target', p, options: l, prompt: 'Contagion: second creature', src: c.name, cancel: true }; if (it.two === null) return false; } return true; },
      *resolve(G, it) { const l = legal(G, 'creature', it.ctrl, it.name); for (const [o, n] of it.two ? [[it.target, 1], [it.two, 1]] : [[it.target, 2]]) if (l.includes(o)) { const x = find(G, o); plus(x, -2 * n, -n); log(G, `${cap(ref(x))} gets ${n === 2 ? 'two -2/-1 counters' : 'a -2/-1 counter'}.`, x.ctrl); } } },
    'Demonic Consultation': { *resolve(G, it) {
      const p = it.ctrl, L = G.p[p].lib, names = [...new Set([...['lib', 'hand', 'gy', 'exile'].flatMap(z => G.p[p][z]), ...G.bf.filter(c => c.owner === p && !c.token)].map(c => c.real || c.name))].sort();
      const n = yield { kind: 'name', p, src: it.name, prompt: 'Demonic Consultation: name a card in your deck', types: names, why: 'consult' }, gone = L.slice(0, 6); gone.forEach(c => move(G, c, 'exile')); log(G, `${P$(G, p)} names ${n} and exiles ${gone.map(c => c.name).join(', ') || 'nothing'}.`, p);
      const more = []; let hit = null; while (L.length && !hit) { const c = L[0]; if (c.name === n) hit = c; else { more.push(c.name); move(G, c, 'exile'); } }
      if (hit) move(G, hit, 'hand').known = true; log(G, `${more.length ? `${more.join(', ')} ${more.length > 1 ? 'are' : 'is'} exiled too. ` : ''}${hit ? `${P$(G, p)} takes ${n}` : `There was no ${n} left`}.`, p);
    } },
    Detonate: { ok: (G, p) => affordable(G, p, 'Detonate', 'artifact', x => PM.spellCost(G, p, CARDS.Detonate, 'normal', x)).length > 0,
      *pre(G, p, c, it) { const l = affordable(G, p, c.name, 'artifact', x => PM.spellCost(G, p, CARDS.Detonate, it.v, x)); if (!l.length) return false; it.target = yield { kind: 'target', p, options: l, prompt: 'Detonate: choose an artifact. X is its mana value', src: c.name, cancel: true }; if (it.target === null) return false; it.spec = 'artifact'; it.x = base(find(G, it.target)).mv; return true; },
      *resolve(G, it) { const c = find(G, it.target), p = c.ctrl; if (base(c).mv !== it.x) return; destroy(G, c, it.ctrl, true); damage(G, spell(it), face(p), it.x); } },
    // Players take turns until a whole round goes by with nobody putting a card down.
    Eureka: { *resolve(G, it) {
      for (let put = true; put;) { put = false; for (const p of [it.ctrl, other(it.ctrl)]) {
        const l = G.p[p].hand.filter(c => isPerm(c.name) && (!CARDS[c.name].subs.includes('Aura') || (AURA[c.name] || (G => G.bf.filter(isLand)))(G, p).length)); if (!l.length) continue;
        const [o] = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'Eureka: put a card from your hand onto the battlefield, or stop', src: it.name, why: 'show' }, c = l.find(x => x.oid === o); if (!c) continue;
        put = true; log(G, `${P$(G, p)} puts ${c.name} onto the battlefield.`, p); yield* enter(G, c, p);
      } }
    } },
    // Nobody can flip a card here, so its controller picks the creatures it lands on.
    'Falling Star': { ok: G => creatures(G).length > 0, *resolve(G, it) {
      const l = creatures(G); if (!l.length) return; const a = yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 0, max: Math.min(2, l.length), prompt: 'Falling Star: choose up to two creatures it lands on', src: it.name, why: 'starfall' };
      for (const o of a) if (damage(G, spell(it), o, 3) > 0) { const c = find(G, o); if (c) tapIt(G, c); }
    } },
    'Gorilla Tactics': { *resolve(G, it) { token(G, it.ctrl, 'Gorilla Token'); log(G, `${P$(G, it.ctrl)} creates a 2/2 Gorilla.`, it.ctrl); } },
    "Hurkyl's Recall": { target: 'player', *resolve(G, it) { const p = +it.target[1], l = G.bf.filter(c => c.owner === p && is(c, 'Artifact')); l.forEach(c => move(G, c, 'hand')); log(G, l.length ? `${l.map(c => c.name).join(', ')} return${l.length > 1 ? '' : 's'} to ${P$(G, p)}'s hand.` : `${P$(G, p)} has no artifacts to return.`, p); } },
    Jokulhaups: { *resolve(G, it) { for (const c of G.bf.filter(c => is(c, 'Artifact') || isCreature(G, c) || isLand(c))) destroy(G, c, it.ctrl, true); } },
    "Lim-Dûl's Vault": { *resolve(G, it) {
      const p = it.ctrl, L = G.p[p].lib; let l = L.slice(0, 5);
      while (l.length && G.p[p].life >= 1 && (yield { kind: 'mode', p, options: ['Keep these five', 'Pay 1 life and look at the next five'], show: l.map(c => c.oid), prompt: `Lim-Dûl's Vault sees ${l.map(c => c.name).join(', ')}`, src: it.name, why: 'vault5' }) === 1) { lose(G, p, 1); log(G, `${P$(G, p)} pays 1 life (${G.p[p].life}) and looks again.`, p); l.forEach(c => move(G, c, 'lib', 'bottom')); l = L.slice(0, 5); }
      shuffle(G, L); if (l.length) yield* backOnTop(G, p, l, it.name); log(G, `${P$(G, p)} shuffles and puts ${l.length} cards on top.`, p);
    } },
    Pox: { *resolve(G, it) {
      const P = turnOrder(G); for (const p of P) { const n = third(G.p[p].life); if (n) { lose(G, p, n); log(G, `${P$(G, p)} loses ${n} life (${G.p[p].life}).`, p); } }
      const n = P.map(p => third(G.p[p].hand.length)); for (const [i, p] of P.entries()) yield* discard(G, p, n[i], it.name);
      for (const [word, list] of [['creature', p => creatures(G, p)], ['land', p => G.bf.filter(c => c.ctrl === p && isLand(c))]]) {
        const gone = []; for (const p of P) { const l = list(p), k = third(l.length); if (k) gone.push(...(l.length === k ? l.map(c => c.oid) : yield { kind: 'choose', p, from: l.map(c => c.oid), min: k, max: k, prompt: `Pox: sacrifice ${k} ${word}${k > 1 ? 's' : ''}`, src: it.name, why: 'giveup' })); }
        for (const o of gone) { const c = find(G, o); if (c) sacrifice(G, c); }
      }
    } },
    'Psychic Purge': burn(1),
  });
  TOSSED['Gorilla Tactics'] = (G, p, c) => trigger(G, p, c, 'Create two 2/2 Gorillas', { *resolve() { for (let i = 0; i < 2; i++) token(G, p, 'Gorilla Token'); log(G, `${P$(G, p)} creates two 2/2 Gorillas.`, p); } });
  TOSSED['Psychic Purge'] = (G, p, c) => { const q = G.now.ctrl; trigger(G, p, c, `${P$(G, q)} loses 5 life`, { *resolve() { lose(G, q, 5); log(G, `${P$(G, q)} loses 5 life (${G.p[q].life}).`, q); } }); };

  // ---------- creatures ----------
  const gains = (label, mana, kw) => ({ label, mana, ...free, *resolve(G, it) { const c = find(G, it.oid); if (c) c.gain = [...(c.gain || []), kw]; } }), power = mana => ({ label: '+1/+0 this turn', mana, ...free, *resolve(G, it) { pump(find(G, it.oid), 1); } });
  ENTERS.Clone = function* (G, c, p) {
    const l = creatures(G).filter(x => !x.faceDown && !x.ape); if (!l.length) return {};
    const [o] = yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Clone: copy which creature?', src: c.name, why: 'copy' }, x = l.find(y => y.oid === o); if (!x) return {};
    log(G, `Clone enters as ${x.name}.`, p); return { name: x.name, real: c.name, ...(CARDS[x.name].tapped ? { tapped: true } : {}) };
  };
  DODGE.Juggernaut = (G, a, b) => subsOf(G, b).includes('Wall'); MUST.Juggernaut = true;
  STAY['Ironclaw Orcs'] = (G, b, a) => pt(G, a)[0] >= 2;
  LORD['Zombie Master'] = (G, o, c) => o !== c && subsOf(G, c).includes('Zombie') && [['swampwalk'], 0, 0];
  START['Rasputin Dreamweaver'] = c => { c.counters = 7; };
  DAWN['Rasputin Dreamweaver'] = (G, p, c) => { if (c.ctrl !== p || !c.fresh) return; const oid = c.oid; trigger(G, p, c, 'Put a dream counter on it', { *resolve() { const x = find(G, oid); if (x && x.counters < 7) x.counters++; } }); };
  UPKEEP['Deep Spawn'] = ['Mill two cards, or sacrifice it', function* (G, p, c) { if (G.p[p].lib.length >= 2 && (yield { kind: 'yesno', p, src: c.name, prompt: 'Put your top two cards into the graveyard to keep Deep Spawn?', why: 'spawn' })) mill(G, p, 2); else sacrifice(G, c); }];
  UPKEEP['Polar Kraken'] = ['Cumulative upkeep: sacrifice a land for each age counter', function* (G, p, c) {
    c.counters++; const n = c.counters, l = G.bf.filter(x => x.ctrl === p && isLand(x)), word = `${n} land${n > 1 ? 's' : ''}`; if (l.length < n || !(yield { kind: 'yesno', p, src: c.name, prompt: `Sacrifice ${word} to keep Polar Kraken?`, why: 'kraken' })) return sacrifice(G, c);
    const a = l.length === n ? l.map(x => x.oid) : yield { kind: 'choose', p, from: l.map(x => x.oid), min: n, max: n, prompt: `Sacrifice ${word}`, src: c.name, why: 'giveup' }; for (const o of a) sacrifice(G, find(G, o));
  }];
  ENDS['Khabál Ghoul'] = (G, p, c) => { if (!G.dead) return; const oid = c.oid; trigger(G, c.ctrl, c, 'Put a +1/+1 counter on it for each creature that died this turn', { *resolve() { const x = find(G, oid); if (x) { plus(x, G.dead); log(G, `Khabál Ghoul gets ${G.dead} counter${G.dead > 1 ? 's' : ''}.`, x.ctrl); } } }); };
  ENDS['Dragon Whelp'] = (G, p, c) => { if (c.puffs < 4) return; const oid = c.oid; trigger(G, c.ctrl, c, 'Sacrifice it: it breathed fire four times', { *resolve() { const x = find(G, oid); if (x) sacrifice(G, x); } }); };
  DUSK['Krovikan Horror'] = (G, P, c) => {
    const p = c.owner, oid = c.oid, under = () => { const x = c.zone === 'gy' && c.oid === oid && P.gy[P.gy.indexOf(c) + 1]; return !!x && creatureCard(x); };
    if (under()) trigger(G, p, c, 'You may return it to your hand', { *resolve() { if (under() && (yield { kind: 'yesno', p, src: c.name, prompt: 'Return Krovikan Horror to your hand?', why: 'draw' })) bounce(G, c); } });
  };
  // Creatures it fought are numbed as combat ends, if it is still around.
  BLOCKS['Dread Wight'] = (G, c, x) => {
    const oid = c.oid, foes = x.a === oid ? x.by.slice() : [x.a];
    later(G, { at: 'endcombat', ctrl: c.ctrl, src: c, text: 'Paralyze the creatures it fought', *resolve() { if (!find(G, oid)) return; for (const o of foes) { const y = find(G, o); if (y) { y.stiff++; tapIt(G, y); log(G, `${cap(ref(y))} is paralyzed.`, y.ctrl); } } } });
  };
  const above = (G, p, c) => G.p[p].gy.slice(G.p[p].gy.indexOf(c) + 1).filter(creatureCard).length;
  Object.assign(ABIL, {
    'Order of the White Shield': [gains('First strike this turn', 'W', 'first strike'), power('WW')],
    'Dragon Whelp': [{ ...power('R'), *pay(G, p, c) { c.puffs++; } }],
    'Ashen Ghoul': [{ label: 'Return it to the battlefield', from: 'gy', mana: 'B', ok: (G, p, c) => G.active === p && G.step === 'upkeep' && above(G, p, c) >= 3, *pay() { }, *resolve(G, it) { const c = card(G, it.oid); if (!c || c.zone !== 'gy') return; log(G, 'Ashen Ghoul returns to the battlefield.', it.ctrl); yield* enter(G, c, it.ctrl); } }],
    'Cuombajj Witches': [{ label: '1 damage, and 1 more where your opponent chooses', target: 'any', ...tap,
      *pre(G, p, c, it) { const l = legal(G, 'any', p, c.name), q = other(p); it.two = l.length === 1 ? l[0] : yield { kind: 'target', p: q, options: l, prompt: `Cuombajj Witches also deal 1 damage where you choose. ${P$(G, p)} aims at ${nameOf(G, it.target)}`, src: c.name, why: 'spite' }; return true; },
      *resolve(G, it) { const l = legal(G, 'any', it.ctrl, it.name), s = { ...spell(it), card: it.src }; for (const t of [it.target, it.two]) if (l.includes(t)) damage(G, s, t, 1); } }],
    'Deep Spawn': [{ label: "Shroud this turn; it taps and stays tapped through your next untap", mana: 'U', ...free, *resolve(G, it) { const c = find(G, it.oid); if (!c) return; c.gain = [...(c.gain || []), 'shroud']; c.numb = true; tapIt(G, c); } }],
    'Gangrenous Zombies': [{ label: 'Sacrifice: 1 damage to everything, 2 with a snow Swamp', ...tapSac, *resolve(G, it) { everyone(G, spell(it), snow(G, it.ctrl) ? 2 : 1); } }],
    'Gorilla Shaman': [{ label: 'Destroy a noncreature artifact for twice its mana value and {1}', ok: (G, p, c) => affordable(G, p, c.name, 'trinket', x => cost(String(2 * x + 1))).length > 0,
      *pre(G, p, c, it) { const l = affordable(G, p, c.name, 'trinket', x => cost(String(2 * x + 1))); if (!l.length) return false; it.target = yield { kind: 'target', p, options: l, prompt: 'Gorilla Shaman: choose an artifact. It costs {1} plus twice its mana value', src: c.name, cancel: true }; if (it.target === null) return false; it.spec = 'trinket'; it.x = base(find(G, it.target)).mv; it.more = 2 * it.x + 1; return true; }, *pay() { },
      *resolve(G, it) { const c = find(G, it.target); if (base(c).mv === it.x) destroy(G, c, it.ctrl); } }],
    'Krovikan Horror': [{ label: 'Sacrifice a creature: 1 damage', mana: '1', ok: (G, p) => creatures(G, p).length > 0, *pre(G, p, c, it) { it.sac = yield* R.pickCreature(G, p, c.name, 'fodder', false, true); return !!it.sac; }, *pay(G, p, c, it) { const x = find(G, it.sac); if (x) sacrifice(G, x); }, ...burn(1) }],
    'Magus of the Unseen': [{ label: 'Take an artifact until end of turn', mana: '1U', target: 'theirArtifact', ...tap, *resolve(G, it) { const c = find(G, it.target); c.tapped = false; c.borrow = it.ctrl + 1; c.gain = [...(c.gain || []), 'haste']; } }],
    'Orcish Artillery': [{ label: '2 damage, and 3 damage to you', target: 'any', ...tap, *resolve(G, it) { const s = { ...spell(it), card: it.src }; damage(G, s, it.target, 2); damage(G, s, face(it.ctrl), 3); } }],
    'Orcish Librarian': [{ label: 'Look at eight cards: exile four at random, order the rest', mana: 'R', ...tap, *resolve(G, it) {
      const p = it.ctrl, l = G.p[p].lib.slice(0, 8), gone = []; for (let i = 0; i < 4 && l.length; i++) gone.push(l.splice(Math.floor(G.rand() * l.length), 1)[0]);
      gone.forEach(c => move(G, c, 'exile')); log(G, `${P$(G, p)} exiles ${gone.map(c => c.name).join(', ') || 'nothing'}.`, p); if (l.length) yield* backOnTop(G, p, l, it.name); } }],
    'Rasputin Dreamweaver': [{ label: 'Remove a dream counter: add {C}', now: true, ok: (G, p, c) => c.counters > 0, *pay(G, p, c) { c.counters--; }, *resolve(G, it) { ink(G, it.ctrl, 'C'); } },
      { label: 'Remove a dream counter: prevent 1 damage to it', ok: (G, p, c) => c.counters > 0, *pay(G, p, c) { c.counters--; }, *resolve(G, it) { const c = find(G, it.oid); if (c) c.aegis++; } }],
    'Tinder Wall': [{ label: 'Sacrifice: 2 damage to the attacker it blocks', mana: 'R', skipSelf: true, ok: (G, p, c) => !!foe(G, p, c), *pre(G, p, c, it) { it.target = foe(G, p, c); it.spec = 'attacker'; return !!it.target; }, *pay(G, p, c) { sacrifice(G, c); }, *resolve(G, it) { damage(G, spell(it), it.target, 2); } }],

    // ---------- artifacts, enchantments and lands ----------
    'Bazaar of Baghdad': [{ label: 'Draw two cards, then discard three', ...tap, *resolve(G, it) { yield* draw(G, it.ctrl, 2); yield* discard(G, it.ctrl, 3, it.name); } }],
    'Helm of Obedience': [{ label: 'Mill up to X cards; a creature found this way is yours', x: true, least: 1, target: 'opponent', pay: tap.pay, ok: (G, p, c) => ready(G, c) && !!plan(G, p, cost('1')), *resolve(G, it) {
      const p = +it.target[1], P = G.p[p]; let hit = null; for (let n = 0; n < it.x && P.lib.length && !hit;) { const [c] = mill(G, p, 1); if (c.zone === 'gy') n++; if (c.zone === 'gy' && creatureCard(c)) hit = c; }
      if (!hit) return; const me = find(G, it.oid); if (me) sacrifice(G, me); log(G, `${P$(G, it.ctrl)} takes ${hit.name}.`, it.ctrl); yield* enter(G, hit, it.ctrl);
    } }],
    Karakas: [{ label: 'Return a legendary creature to hand', target: 'hero', ...tap, *resolve(G, it) { bounce(G, find(G, it.target)); } }],
    'Mirror Universe': [{ label: 'Sacrifice: exchange life totals', target: 'opponent', pay: tapSac.pay, ok: (G, p, c) => ready(G, c) && G.active === p && G.step === 'upkeep', *resolve(G, it) { const [a, b] = G.p, n = a.life, m = b.life, draws = (p, k) => k > 0 && G.bf.some(c => c.name === 'Lich' && c.ctrl === p && !c.faceDown); if (draws(0, m - n)) R.gain(G, 0, m - n); else a.life = m; if (draws(1, n - m)) R.gain(G, 1, n - m); else b.life = n; G.fx.push({ t: 'life', p: 0, n: a.life - n }, { t: 'life', p: 1, n: b.life - m }); log(G, `Life totals change places: ${P$(G, 0)} ${a.life}, ${P$(G, 1)} ${b.life}.`, it.ctrl); } }],
    // One use pays for as many cards as its controller likes.
    Necropotence: [{ label: 'Pay life: that many cards at your next end step', ok: (G, p) => G.p[p].life >= 1 && G.p[p].lib.length > 0,
      *pre(G, p, c, it) { const P = G.p[p]; it.x = yield { kind: 'number', p, min: 0, max: Math.min(P.life, P.lib.length), prompt: 'Necropotence: pay how much life? You get that many cards at your next end step', src: c.name, why: 'necro', cancel: true }; return it.x > 0; },
      *pay(G, p, c, it) { lose(G, p, it.x); log(G, `${P$(G, p)} pays ${it.x} life (${G.p[p].life}).`, p); },
      *resolve(G, it) {
        const p = it.ctrl, l = G.p[p].lib.slice(0, it.x).map(c => { move(G, c, 'exile'); c.veil = true; return { c, oid: c.oid }; }); if (!l.length) return; log(G, `${P$(G, p)} sets ${l.length} card${l.length > 1 ? 's' : ''} aside face down.`, p);
        const was = (G.later || []).find(o => o.necro === p); if (was) return void was.cards.push(...l);
        const o = { at: 'end', on: p, ctrl: p, necro: p, cards: l, src: { name: it.name }, text: 'Put the cards you set aside into your hand', *resolve() { let n = 0; for (const x of o.cards) if (x.c.zone === 'exile' && x.c.oid === x.oid) { move(G, x.c, 'hand').known = false; n++; } log(G, `${P$(G, p)} takes ${n} card${n === 1 ? '' : 's'} from Necropotence.`, p); } }; later(G, o);
      } }],
    'Relic Barrier': [{ label: 'Tap an artifact', target: 'artifact', ...tap, *resolve(G, it) { tapIt(G, find(G, it.target)); } }],
    'Serrated Arrows': [{ label: 'Remove a counter: a creature gets a -1/-1 counter', target: 'creature', ok: (G, p, c) => ready(G, c) && c.counters > 0, *pay(G, p, c) { tapIt(G, c); c.counters--; }, *resolve(G, it) { plus(find(G, it.target), -1); } }],
    Stormbind: [{ label: 'Discard a card at random: 2 damage', mana: '2', ok: (G, p) => G.p[p].hand.length > 0, *pay(G, p) { atRandom(G, p); }, ...burn(2) }],
    'Thawing Glaciers': [{ label: 'Find a basic land; this goes back to your hand', mana: '1', skipSelf: true, ...tap, *resolve(G, it) {
      const p = it.ctrl, c = yield* search(G, p, d => d.types.includes('Basic'), 'Find a basic land', it.name, 'fetch'); log(G, c ? `${P$(G, p)} finds ${c.name}.` : `${P$(G, p)} finds nothing.`, p); if (c) yield* enter(G, c, p, { tapped: true }); shuffle(G, G.p[p].lib);
      const oid = it.oid, me = find(G, oid); if (me) later(G, { at: 'cleanup', ctrl: p, src: me, text: 'Return it to hand', *resolve() { bounce(G, find(G, oid)); } });
    } }],
    'Withering Wisps': [{ label: '1 damage to each creature and each player', mana: 'B', ok: (G, p, c) => (c.used || []).filter(x => x === 'wisp').length < snow(G, p), *pay(G, p, c) { c.used = [...(c.used || []), 'wisp']; }, *resolve(G, it) { everyone(G, spell(it), 1); } }],
  });
  // The attacker this creature is blocking, if it can be chosen.
  function foe(G, p, c) { const x = G.combat && G.combat.att.find(x => x.by.includes(c.oid)); return x && legal(G, 'attacker', p, c.name).includes(x.a) ? x.a : null; }
  AURA['Dance of the Dead'] = AURA['Animate Dead']; WEAR['Dance of the Dead'] = () => [1, 1]; LEAVE['Dance of the Dead'] = LEAVE['Animate Dead'];
  ETB['Dance of the Dead'] = ['Return the creature card to the battlefield tapped', null, function* (G, it) {
    const a = find(G, it.oid); if (!a) return; const c = card(G, a.on); if (c && c.zone === 'gy' && c.oid === a.on) { log(G, `${c.name} returns to the battlefield.`, it.ctrl); yield* enter(G, c, it.ctrl, { tapped: true }); }
    if (c && c.zone === 'bf' && find(G, it.oid)) { a.on = c.oid; a.held = true; } else if (find(G, it.oid)) move(G, a, 'gy');
  }];
  STUCK['Dance of the Dead'] = (G, o, c) => o.held && o.on === c.oid;
  EACH['Dance of the Dead'] = ['You may pay {1}{B} to untap the creature', function* (G, p, c) { const x = find(G, c.on), k = cost('1B'); if (x && x.tapped && plan(G, p, k) && (yield { kind: 'yesno', p, src: c.name, prompt: `Pay {1}{B} to untap ${ref(x)}?`, why: 'wakeup' })) { pay(G, p, k); x.tapped = false; log(G, `${P$(G, p)} pays {1}{B} and untaps ${ref(x)}.`, p); } }, (G, p, c) => { const x = c.held && find(G, c.on); return !!x && x.ctrl === p; }];
  UPKEEP['Mana Crypt'] = ['Flip a coin: 3 damage to you if you lose', function* (G, p, c) { const won = G.rand() < .5; log(G, `Mana Crypt: ${P$(G, p)} ${won ? 'wins' : 'loses'} the coin flip.`, p); if (!won) damage(G, { name: c.name, ctrl: c.ctrl, card: c }, face(p), 3); }, true];
  START['Serrated Arrows'] = c => { c.counters = 3; };
  const flux = DAWN['Serrated Arrows'];
  DAWN['Serrated Arrows'] = (G, p, c) => { if (flux) flux(G, p, c); if (c.ctrl !== p || c.counters) return; const oid = c.oid; trigger(G, p, c, 'Sacrifice it: it has no arrows left', { *resolve() { const x = find(G, oid); if (x && !x.counters) sacrifice(G, x); } }); };
  STUCK.Meekstone = (G, o, c) => isCreature(G, c) && pt(G, c)[0] >= 3;
  STATE['Living Plane'] = STATE['Nether Void'] = newWorld;
  CASTS['Nether Void'] = (G, c, it) => trigger(G, c.ctrl, c, `Counter ${it.name} unless ${P$(G, it.ctrl)} pays {3}`, { *resolve() { yield* counterTax(G, { name: c.name, target: it.sid }, 3); } });
  ENDS['Withering Wisps'] = (G, p, c) => { if (creatures(G).length) return; const oid = c.oid; trigger(G, c.ctrl, c, 'Sacrifice it: there are no creatures', { *resolve() { const x = find(G, oid); if (x && !creatures(G).length) sacrifice(G, x); } }); };
})(typeof window !== 'undefined' ? window : globalThis);
