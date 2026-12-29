// How the computer plays the cards added for Alpha to Alliances. Like ai-oldschool.js, it fills the tables of pilot.js and ai.js and adds the plays they lack.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isLand, isBasic, isCreature, legal, kwOf, cost, plan } = PM, K = PM.aiKit, T = PM.pilot.tables, { worth, top } = K, { V, WHEN } = T;
  const type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land'), sum = (l, f) => l.reduce((s, x) => s + f(x), 0), third = n => Math.ceil(Math.max(0, n) / 3);
  const scale = s => Object.fromEntries(s.split('; ').map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; })), list = s => s.split('; ');

  Object.assign(V, scale("Mana Crypt 10; Necropotence 10; Force of Will 7.5; Demonic Consultation 7.5; Lim-Dûl's Vault 6; Contagion 6; Gorilla Shaman 7.5; Stormbind 8; Living Plane 7; Tinder Wall 5.5; Serrated Arrows 7; Jokulhaups 5; Pyrokinesis 6; Helm of Obedience 7; Juggernaut 8.5; Triskelion 8; Icy Manipulator 6; Jester's Cap 5; Cuombajj Witches 7; Gangrenous Zombies 7; Khabál Ghoul 7; Withering Wisps 6.5; Zombie Master 7; Dread Wight 6; Orcish Librarian 6; Orcish Artillery 7; Dragon Whelp 7; Ironclaw Orcs 6.5; Ball Lightning 7.5; Thawing Glaciers 6; Manabarbs 6; Meekstone 5; Detonate 5.5; Pox 7.5; Dance of the Dead 7; Ashen Ghoul 6; Krovikan Horror 5; Deep Spawn 6; Mahamoti Djinn 8; Rasputin Dreamweaver 6; Bazaar of Baghdad 9; Magus of the Unseen 5; Psychic Purge 4; Gorilla Tactics 5; Eureka 10; Clone 6.5; Polar Kraken 7; Falling Star 6; Hurkyl's Recall 5; Mirror Universe 6; Nether Void 6; Evil Presence 5; Relic Barrier 5"));
  Object.assign(K.WORTH, scale("Mana Crypt 5; Necropotence 9; Stormbind 8; Living Plane 6; Serrated Arrows 6; Helm of Obedience 7; Juggernaut 7; Gorilla Shaman 5; Cuombajj Witches 6; Gangrenous Zombies 4; Khabál Ghoul 6; Withering Wisps 5; Zombie Master 5.5; Dread Wight 5; Orcish Librarian 4; Orcish Artillery 6.5; Dragon Whelp 5; Deep Spawn 8; Tinder Wall 2.5; Manabarbs 6; Meekstone 5; Dance of the Dead 6; Ashen Ghoul 4; Krovikan Horror 4; Mirror Universe 7; Nether Void 7; Evil Presence 3; Jester's Cap 5; Rasputin Dreamweaver 6; Mahamoti Djinn 8; Relic Barrier 4"));
  Object.assign(K.LANDS, scale("Bazaar of Baghdad 6.5; Karakas 3; Thawing Glaciers 5; Bayou 3.5; Plateau 3.5; Sulfurous Springs 3; Snow-Covered Swamp 1.5"));
  Object.assign(T.FEAR, scale("Eureka 10; Necropotence 10; Pox 8; Jokulhaups 9; Living Plane 8; Dance of the Dead 8; Stormbind 8; Nether Void 8; Manabarbs 7; Mirror Universe 8; Helm of Obedience 8; Demonic Consultation 7; Lim-Dûl's Vault 5; Contagion 6; Force of Will 5; Pyrokinesis 5; Hurkyl's Recall 6; Detonate 5; Bazaar of Baghdad 6"));
  T.HURT.push(['Cuombajj Witches', 1, 'use'], ['Serrated Arrows', 1, 'use'], ['Psychic Purge', 1]); Object.assign(T.FACE, { 'Psychic Purge': 1 }); Object.assign(T.GROW, { 'Deep Spawn': [0], 'Rasputin Dreamweaver': [1] });
  for (const n of list("Necropotence; Force of Will; Contagion; Demonic Consultation; Psychic Purge; Pyrokinesis")) T.NOT.add(n); for (const n of list("Mana Crypt; Stormbind; Withering Wisps; Serrated Arrows; Dance of the Dead; Meekstone")) T.TWICE.add(n);
  Object.assign(T.FIRST, scale("Mana Crypt 14; Tinder Wall 5; Eureka 8; Gorilla Shaman 1; Juggernaut 2"));
  T.RAISE.push('Dance of the Dead'); for (const n of list("Deep Spawn; Mahamoti Djinn; Polar Kraken; Rasputin Dreamweaver")) T.FAT.add(n); Object.assign(T.DUMP, { 'Ashen Ghoul': 9 }); T.TOMB.push('aaareanimator');
  Object.assign(T.WANT, Object.fromEntries(Object.entries({
    aaanecro: 'Necropotence; Black Lotus; Hypnotic Specter; Juzám Djinn; Mind Twist', aaarug: 'Black Lotus; Ancestral Recall; Time Walk; Erhnam Djinn', aaazoo: 'Black Lotus; Ancestral Recall; Balance; Time Walk; Mind Twist; Erhnam Djinn', aaashops: 'Ancestral Recall; Force of Will; Time Walk', aaaburn: 'Ancestral Recall; Force of Will',
    aaazombies: 'Black Lotus; Juzám Djinn; Mind Twist; Hymn to Tourach; Gangrenous Zombies', aaapox: 'Black Lotus; Pox; Hypnotic Specter; Mind Twist; Triskelion', aaareanimator: 'Bazaar of Baghdad; Animate Dead; Dance of the Dead; Deep Spawn; Ancestral Recall', aaaeureka: 'Eureka; Black Lotus; Mana Crypt; Polar Kraken; Mahamoti Djinn', aaaplane: 'Living Plane; Stormbind', aaasligh: 'Ball Lightning',
  }).map(([k, s]) => [k, list(s)])));

  const field = c => c.turn && c.G.step.startsWith('main'), arts = l => l.filter(x => !x.faceDown && type(x.name, 'Artifact')), value = (c, l) => sum(l, x => worth(c.G, x)), can = (c, s) => !!plan(c.G, c.p, cost(s)), left = (G, x) => pt(G, x)[1] - x.damage, waiting = (c, x) => c.G.stack.some(s => s.target === x.oid);
  const weak = (G, l, n) => l.filter(x => left(G, x) <= n && !x.regen), hits = (c, spec, n) => { const l = legal(c.G, spec, c.p, n); return c.their.filter(x => l.includes(x.oid) && !waiting(c, x)); };
  const big = c => c.P.hand.filter(x => ['Creature', 'Artifact', 'Enchantment'].some(t => type(x.name, t)) && x.name !== 'Clone' && CARDS[x.name].mv >= 5), all = () => ({});
  const theirs = (c, f, least) => { const t = top(c.theirs.filter(f), x => worth(c.G, x), least); return t && { target: t.oid }; };
  Object.assign(WHEN, {
    'Living Plane': c => !c.has('Living Plane') && (c.has('Stormbind') || c.has('Serrated Arrows') || ['Earthquake', 'Pyrokinesis', 'Stormbind'].some(c.held) || c.my.length > c.their.length) && {},
    Stormbind: c => c.count('Stormbind') < 2 && {}, Jokulhaups: c => value(c, c.theirs.filter(x => !type(x.name, 'Enchantment'))) - value(c, c.mine.filter(x => !type(x.name, 'Enchantment'))) >= 7 && {}, 'Helm of Obedience': c => !c.has('Helm of Obedience') && {}, "Jester's Cap": all, 'Withering Wisps': c => c.G.bf.some(x => isCreature(c.G, x)) && c.count('Withering Wisps') < 2 && {},
    Manabarbs: c => !c.has('Manabarbs') && c.P.life >= c.O.life - 3 && c.P.hand.filter(x => !land(x.name)).length <= 3 && {}, Meekstone: c => { const f = l => l.filter(x => pt(c.G, x)[0] >= 3).length; return !c.has('Meekstone') && f(c.their) > f(c.my) && {}; },
    Detonate: c => { const l = legal(c.G, 'artifact', c.p, 'Detonate'), t = top(arts(c.theirs).filter(x => l.includes(x.oid) && plan(c.G, c.p, PM.spellCost(c.G, c.p, CARDS.Detonate, 'normal', PM.base(x).mv))), x => worth(c.G, x), 4.4); return t && { target: t.oid }; },
    Pox: c => { const P = c.P, O = c.O; return P.life > 4 && 1.8 * (third(O.hand.length) - third(P.hand.length - 1)) + 4 * third(c.their.length) - 3 * third(c.my.length) + 2 * (third(c.tlands.length) - third(c.lands.length)) + .3 * (third(O.life) - third(P.life)) >= 1.2 && {}; },
    'Dance of the Dead': c => { const { b } = T.fat(c); return b && { target: b.oid }; }, "Lim-Dûl's Vault": c => c.P.life > 8 && c.P.lib.length > 12 && {}, Eureka: c => { const n = big(c).length; return (n >= 2 || n && (c.O.hand.length <= 3 || c.G.turn > 8)) && {}; },
    Clone: c => c.G.bf.some(x => isCreature(c.G, x) && !x.faceDown && x.name !== 'Polar Kraken' && worth(c.G, x) >= 5) && {}, 'Polar Kraken': c => c.lands.length >= 6 && {}, 'Deep Spawn': c => c.P.lib.length > 12 && {},
    "Hurkyl's Recall": c => arts(c.theirs).length >= 3 && { target: c.face }, 'Mirror Universe': c => c.P.life < c.O.life + 4 && {}, 'Nether Void': c => !c.has('Nether Void') && value(c, c.mine) >= value(c, c.theirs) - 2 && {}, 'Gorilla Tactics': c => c.G.step === 'main2' && {},
    'Evil Presence': c => { const l = legal(c.G, 'land', c.p, 'Evil Presence'); return theirs(c, x => isLand(x) && l.includes(x.oid) && !isBasic(x) && !CARDS[x.name].subs.includes('Swamp') && x.name !== 'Strip Mine', 3.4); },
    'Falling Star': c => sum(weak(c.G, c.their, 3).map(x => worth(c.G, x)).sort((a, b) => b - a).slice(0, 2), x => x) >= 6 && {}, 'Magus of the Unseen': all, 'Rasputin Dreamweaver': all,
  });

  // ---------- plays of their own ----------
  // Everything here is offered before the plays all Old School decks share.
  function before(c) {
    const { G } = c, step = G.step, main = field(c), end = !c.turn && step === 'end', hand = c.P.hand, face = legal(G, 'any', c.p, 'Orcish Artillery').includes(c.face), quiet = !c.top; let a, t;
    // From the graveyard, in our upkeep.
    if (c.turn && step === 'upkeep') { if (a = c.use('Ashen Ghoul')) return a; if (c.O.life - c.P.life >= 5 && (a = c.use('Mirror Universe', c.face))) return a; }
    // Bazaar of Baghdad: fill the graveyard, or refill an empty hand.
    if ((c.turn && (step === 'upkeep' || main) || end) && c.P.lib.length > 12) { const junk = hand.filter(x => T.FAT.has(x.name) || T.DUMP[x.name]).length, dead = T.fat(c).mine; if (junk || hand.length <= 1 || !dead && hand.length <= 5) if (a = c.use('Bazaar of Baghdad')) return a; }
    if ((main || end) && quiet) {
      // Gorilla Shaman eats whatever the mana reaches, cheap mana first.
      if (c.has('Gorilla Shaman')) { t = top(arts(c.theirs).filter(x => !isCreature(G, x) && !waiting(c, x) && can(c, String(2 * PM.base(x).mv + 1))), x => worth(G, x) - PM.base(x).mv, 2.4); if (t && (a = c.use('Gorilla Shaman', t.oid))) return a; }
      if (end || c.open >= 6) if (c.open >= 4 && c.O.lib.length && (a = c.use('Helm of Obedience', c.face))) { c.mind.plan.x = c.open; return a; }
      if (a = c.use("Jester's Cap", c.face)) return a;
      if (hand.length >= 1 && (a = c.get('abil', 'Stormbind'))) {
        const shots = Math.min(hand.length, Math.floor(c.open / 2)); if (face && shots * 2 >= c.O.life) return c.go(a, { target: c.face });
        t = top(hits(c, 'any', 'Stormbind').filter(x => left(G, x) <= 2 && !x.regen), x => worth(G, x), hand.every(x => land(x.name)) ? 2 : 4.5); if (t) return c.go(a, { target: t.oid });
        if (face && (end || step === 'main2') && c.lands.length >= 4 && (hand.every(x => land(x.name)) || c.O.life <= 8 || end && hand.length >= 5)) return c.go(a, { target: c.face });
      }
      if (c.P.life > 6 && face && c.O.life <= 2 && (a = c.use('Orcish Artillery', c.face))) return a;
      if (end && c.P.lib.length > 25 && (a = c.use('Orcish Librarian'))) return a; if ((end || step === 'main2') && (a = c.use('Thawing Glaciers'))) return a;
      if (main && step === 'main1') { const l = legal(G, 'theirArtifact', c.p, 'Magus of the Unseen'); t = top(arts(c.theirs).filter(x => l.includes(x.oid) && isCreature(G, x)), x => worth(G, x), 6); if (t && (a = c.use('Magus of the Unseen', t.oid))) return a; }
      // Sweeps from the table: every point hits both sides and both players.
      const hurt = n => value(c, weak(G, c.their, n)) - value(c, weak(G, c.my, n)), snow = c.lands.filter(x => type(x.name, 'Snow')).length, wisp = c.has('Withering Wisps');
      if (c.has('Gangrenous Zombies')) { const n = snow ? 2 : 1, self = worth(G, c.has('Gangrenous Zombies')); if (hurt(n) - (n < 2 ? self : 0) >= 3.5 && c.P.life > n || n >= c.O.life && c.P.life > n) if (a = c.use('Gangrenous Zombies')) return a; }
      if (wisp && c.P.life > 3) { const n = Math.min(c.open, snow - (wisp.used || []).filter(x => x === 'wisp').length); let go = n >= c.O.life && c.P.life > c.O.life; for (let i = 1; i <= Math.min(n, 4) && !go; i++) go = c.P.life > i + 2 && hurt(i) >= 2 + i * .8; if (go && (a = c.use('Withering Wisps'))) return a; }
      // A tutor for the card with enough copies left to be found.
      if ((a = c.get('cast', 'Demonic Consultation')) && c.P.lib.length > 20) { const b = seek(c); if (b && b.v >= 9) return c.go(a, { name: b.n }); }
    }
    // Artillery shoots any time it kills something, while the life holds out.
    if (quiet && c.P.life > 6 && (main || end || step === 'attack')) { t = top(hits(c, 'any', 'Orcish Artillery').filter(x => left(G, x) <= 2 && !x.regen), x => worth(G, x), 3); if (t && (a = c.use('Orcish Artillery', t.oid))) return a; if (end && face && c.P.life > c.O.life + 4 && c.P.life > 10 && (a = c.use('Orcish Artillery', c.face))) return a; }
    if (quiet && (main || !c.turn && step === 'attack')) { if (a = infect(c) || blaze(c)) return a; }
    if (c.turn && step === 'block' && quiet && G.combat) { const w = G.combat.att.filter(x => !x.by.length).map(x => find(G, x.a)).find(x => x && x.ctrl === c.p && x.name === 'Dragon Whelp' && (x.puffs || 0) < 3); if (w) { a = c.acts.find(y => y.k === 'abil' && y.c === w.oid && y.i === 0); if (a) return c.go(a); } }
    if (!c.turn && step === 'block' && quiet && (a = c.use('Tinder Wall')) && G.combat) { const x = G.combat.att.find(y => y.by.some(o => (find(G, o) || {}).name === 'Tinder Wall')), y = x && find(G, x.a); if (y && left(G, y) <= 2) return a; }
  }
  // Contagion: two counters on one creature, or one on each of two.
  function infect(c) {
    const n = c.get('cast', 'Contagion', 'normal'), f = c.P.life > 5 && c.get('cast', 'Contagion', 'free'); if (!n && !f) return; const { G } = c, l = hits(c, 'creature', 'Contagion').sort((a, b) => worth(G, b) - worth(G, a)), one = l.filter(x => left(G, x) <= 1), two = l.find(x => left(G, x) <= 2 && !one.includes(x));
    const pair = one.length > 1 ? worth(G, one[0]) + worth(G, one[1]) : 0, v = Math.max(pair, two ? worth(G, two) : 0, one[0] ? worth(G, one[0]) : 0); if (v < (n ? 4.5 : 6)) return; const t = v === pair ? one[0] : two && worth(G, two) === v ? two : one[0];
    return c.go(n || f, { target: t.oid, mode: v === pair ? 1 : 0, then: v === pair ? one[1].oid : undefined });
  }
  // Pyrokinesis: four damage shared among the best creatures it kills.
  function blaze(c) {
    const n = c.get('cast', 'Pyrokinesis', 'normal'), f = c.get('cast', 'Pyrokinesis', 'free'); if (!n && !f) return; const { G } = c, l = hits(c, 'creature', 'Pyrokinesis').filter(x => !x.regen && left(G, x) > 0).sort((a, b) => worth(G, b) / left(G, b) - worth(G, a) / left(G, a)), got = []; let r = 4;
    for (const x of l) if (left(G, x) <= r) { got.push(x); r -= left(G, x); } const land = got.filter(isLand).length; if (value(c, got) + land * 1.5 < (n ? 4.5 : 6.5)) return;
    return c.go(n || f, { target: got[0].oid, more: got.slice(1).map(x => x.oid), shares: Object.fromEntries(got.map(x => [x.oid, left(G, x)])) });
  }
  // The best card to name for Demonic Consultation. The first six cards are lost, so it needs copies to spare.
  function seek(c) {
    const n = {}; for (const x of c.P.lib) n[x.name] = (n[x.name] || 0) + 1; const lands = c.lands.length + c.P.hand.filter(x => land(x.name)).length, colored = x => (CARDS[x].mana || []).some(m => /[WUBRG]/.test(m.add));
    const want = T.WANT[c.deck] || [], v = x => land(x) ? (lands < 2 && colored(x) ? 10 : 0) : (V[x] ?? 5) + (want.includes(x) ? 1.5 : 0) - (c.has(x) || c.held(x) ? 3 : 0) - Math.max(0, CARDS[x].mv - c.lands.length - 2) + (T.RAISE.includes(x) && T.fat(c).mine ? 2 : 0);
    const l = Object.keys(n).filter(x => n[x] >= Math.min(3, Math.ceil(c.P.lib.length / 15))).map(x => ({ n: x, v: v(x) + Math.min(4, n[x]) * .4 })); return top(l, x => x.v);
  }
  // Once the turn's spells are cast: cards for life.
  function last(c) {
    if (!field(c) || c.G.step !== 'main2') return; const a0 = !c.has('Necropotence') && c.get('cast', 'Necropotence'); if (a0) return c.go(a0);
    if (!c.has('Necropotence') || (c.mind.necro || 0) === c.G.turn) return; const keep = Math.max(3, Math.min(9, c.hit * 1.5 + 2)), x = Math.min(7 - c.P.hand.length, c.P.life - keep, c.P.lib.length - 3); if (x < 1) return; const a = c.use('Necropotence'); if (a) { c.mind.necro = c.G.turn; c.mind.plan.x = Math.floor(x); return a; }
  }

  // ---------- answers to spells and to questions ----------
  function counters(c) { const paid = c.open >= 5, spare = c.held('Arcane Denial') && c.open >= 2; return [['Force of Will', paid ? 4.5 : 99, 'normal'], ['Force of Will', c.P.life <= 2 ? 99 : spare ? 7 : c.P.hand.length <= 3 ? 7 : 6, 'free']]; }
  function choose(c, q, cs, by) {
    const { G } = c, plan = c.mind.plan || {}, side = x => x.ctrl === c.o ? 20 : 0;
    switch (q.why) {
      case 'aura': if (q.src === 'Evil Presence') return q.from.includes(plan.target) ? [plan.target] : by(x => side(x) + (isBasic(x) ? 0 : 2) + worth(G, x), 1); return;
      case 'copy': if (q.src !== 'Clone') return; { const t = top(cs, x => x.name === 'Polar Kraken' ? 1 : worth(G, x), 2); return t ? [t.oid] : []; }
      case 'starfall': return by(x => (x.ctrl === c.o ? 1 : -1) * (worth(G, x) + (left(G, x) <= 3 ? 5 : 0)), Math.min(q.max, c.their.length)); case 'pyro': return (plan.more || []).filter(o => q.from.includes(o)).slice(0, q.max);
      case 'show': if (q.src === 'Eureka') { const l = cs.filter(x => x.name !== 'Clone' || G.bf.some(y => isCreature(G, y) && worth(G, y) >= 5)); return l.length ? [top(l, x => CARDS[x.name].mv).oid] : []; } return;
      case 'pitch': return by(x => -K.keep(c, x), 1);
    }
  }
  function yes(c, q) {
    if (q.why === 'spawn') return c.P.lib.length > 6; if (q.why === 'wakeup' && q.src === 'Dance of the Dead') return true;
    if (q.why === 'kraken') { const x = c.has('Polar Kraken'), n = x ? x.counters : 1; return c.lands.length - n >= 1 || c.O.life <= 11; }
  }
  function number(c, q) { const plan = c.mind.plan || {}; if (q.why === 'share' && plan.shares) return Math.max(q.min, Math.min(q.max, plan.shares[q.about] || q.min)); }
  // Lim-Dûl's Vault: keep the five if they hold what the deck looks for.
  function mode(c, q) { if (q.why !== 'vault5') return; const l = q.show.map(o => PM.card(c.G, o)).filter(Boolean), w = T.WANT[c.deck] || []; return c.P.life <= 9 || l.some(x => w.slice(0, 3).includes(x.name)) || l.filter(x => (V[x.name] ?? 5) >= 7).length >= 3 ? 0 : 1; }
  // Where the other player's Cuombajj Witches make us aim.
  function aim(c, q) { if (q.why !== 'spite') return; const l = q.options.filter(x => typeof x === 'number').map(x => find(c.G, x)).filter(x => x && x.ctrl === c.o && left(c.G, x) <= 1), t = top(l, x => worth(c.G, x)); return t ? t.oid : q.options.includes(c.face) ? c.face : undefined; }

  const base = { ...PM.pilot };
  Object.assign(PM.pilot, {
    old: c => c.G.old && before(c) || base.old(c), last: c => c.G.old ? last(c) : undefined, moreCounters: (c, t, d) => [...base.moreCounters(c, t, d), ...counters(c)],
    oldChoose: (c, q, cs, by) => choose(c, q, cs, by) || base.oldChoose(c, q, cs, by), oldYes: (c, q) => yes(c, q) ?? base.oldYes(c, q), oldNumber: (c, q) => number(c, q) ?? base.oldNumber(c, q), oldMode: mode, aim, consult: c => { const p = c.mind.plan && c.mind.plan.name, b = p ? null : seek(c); return p || b && b.n; },
  });
})(typeof window !== 'undefined' ? window : globalThis);
