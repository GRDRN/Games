// How the computer plays the Old Frame Vintage cards and decks. Like ai-ninetyfive.js, it fills the tables of pilot.js and ai.js and adds the plays they lack.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isLand, isCreature, isGoblin, legal, kwOf, cost, plan } = PM, K = PM.aiKit, T = PM.pilot.tables, { worth, top } = K, { V, WHEN } = T;
  const type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land'), sum = (l, f) => l.reduce((s, x) => s + f(x), 0), list = s => s.split('; '), all = () => ({});
  const scale = s => Object.fromEntries(list(s).map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; }));
  const add = (t, s) => { for (const [n, v] of Object.entries(scale(s))) if (t[n] === undefined) t[n] = v; };

  // In hand, and on the table.
  add(V, "Rebuild 5; Mystical Tutor 7; Vampiric Tutor 8; Arcane Laboratory 6; Disrupt 6; Yawgmoth's Will 8.5; Berserk 4; Karn, Silver Golem 8.5; Pyrostatic Pillar 7; Memory Jar 8; Rack and Ruin 6; Shattering Pulse 6; Horn of Greed 8.5; Time Warp 8; Trade Routes 6; Spike Weaver 7; Constant Mists 5; Capsize 6; Reconstruction 6; Voltaic Key 6; Time Vault 6; Grafted Skullcap 6; Ophidian 8.5; Phyrexian Furnace 4; Trickster Mage 6; Goblin Lackey 8.5; Skirk Prospector 6; Goblin Piledriver 7.5; Goblin Recruiter 8; Goblin Tinkerer 5.5; Food Chain 7; Goblin Matron 7.5; Goblin Warchief 8.5; Goblin King 6; Goblin Ringleader 8; Siege-Gang Commander 7.5; Gempalm Incinerator 6; Goblin Pyromancer 5; Curiosity 7; Spiketail Hatchling 7.5; Viashino Heretic 7; Ancient Runes 6; Artifact Mutation 6; Squee, Goblin Nabob 1");
  add(K.WORTH, "Arcane Laboratory 5; Karn, Silver Golem 8; Memory Jar 6.5; Horn of Greed 7.5; Trade Routes 5; Spike Weaver 7; Voltaic Key 4; Time Vault 5; Copy Artifact 4; Grafted Skullcap 5; Ophidian 7.5; Trickster Mage 5; Goblin Recruiter 1.8; Food Chain 6; Curiosity 4; Spiketail Hatchling 4.5; Cloud of Faeries 2; Viashino Heretic 6; Ancient Runes 5; Squee, Goblin Nabob 1; Pyrostatic Pillar 5; Tangle Wire 5; Mishra's Workshop 8");
  add(K.LANDS, "Tolarian Academy 8.5; Bazaar of Baghdad 8");
  add(T.FEAR, "Yawgmoth's Will 10; Mystical Tutor 5; Vampiric Tutor 7; Memory Jar 8; Food Chain 7; Goblin Recruiter 7; Horn of Greed 7.5; Time Warp 8; Tinker 9; Transmute Artifact 7; Berserk 5; Rebuild 5; Goblin Ringleader 7.5; Smokestack 8; Rack and Ruin 7; Artifact Mutation 7; Copy Artifact 6; Mana Crypt 5; Mox Jet 3.4; Mox Ruby 3.4; Mox Pearl 3.4; Mox Emerald 3.4; Mox Sapphire 3.4; Lotus Petal 2");
  for (const n of list("Disrupt; Mystical Tutor; Vampiric Tutor; Berserk; Rack and Ruin; Capsize; Constant Mists; Artifact Mutation; Rebuild; Tendrils of Agony; Trickster Mage; Curiosity")) T.NOT.add(n);
  T.NOT.delete('Trickster Mage');
  for (const n of list("Curiosity; Grafted Skullcap; Pyrostatic Pillar; Ankh of Mishra; Smokestack; Time Vault")) T.TWICE.add(n);
  Object.assign(T.FIRST, { 'Goblin Lackey': 4, 'Mana Crypt': 14, 'Voltaic Key': 2, 'Goblin Welder': 4, 'Horn of Greed': 2 });
  Object.assign(T.WANT, Object.fromEntries(Object.entries({
    vremora: 'Ancestral Recall; Mystic Remora; Black Lotus; Time Walk; Meditate; Moat; Balance', vdrain: "Ancestral Recall; Black Lotus; Yawgmoth's Will; Brain Freeze; Time Walk; Intuition", vhulk: "Ancestral Recall; Psychatog; Black Lotus; Yawgmoth's Will; Time Walk; Berserk",
    vlands: 'Ancestral Recall; Horn of Greed; Exploration; Time Walk; Fastbond; Trade Routes', vstax: 'Smokestack; Karn, Silver Golem; Tangle Wire; Phyrexian Processor; Memory Jar; Black Lotus; Sol Ring', vrobots: 'Goblin Welder; Karn, Silver Golem; Juggernaut', vphid: 'Ancestral Recall; Time Walk; Black Lotus; Timetwister',
    vstifle: 'Phyrexian Dreadnought; Stifle; Vision Charm; Ancestral Recall; Black Lotus; Time Walk', vgoblins: 'Goblin Ringleader; Goblin Warchief; Goblin Piledriver; Siege-Gang Commander; Goblin Recruiter', vtnt: 'Goblin Welder; Squee, Goblin Nabob; Juggernaut; Su-Chi; Anger; Karn, Silver Golem; Triskelion; Masticore', vmadness: 'Wild Mongrel; Basking Rootwalla; Arrogant Wurm; Squee, Goblin Nabob; Wonder; Anger',
  }).map(([k, s]) => [k, list(s)])));
  Object.assign(K.wantLands, { vremora: 5, vdrain: 5, vhulk: 5, vlands: 6, vstax: 5, vrobots: 4, vphid: 5, vstifle: 4, vgoblins: 4, vfish: 4, vtnt: 4, vsligh: 3, vmadness: 3 });

  const field = c => c.turn && c.G.step.startsWith('main'), left = (G, x) => pt(G, x)[1] - x.damage, waiting = (c, x) => c.G.stack.some(s => s.target === x.oid), value = (c, l) => sum(l, x => worth(c.G, x));
  const arts = l => l.filter(x => !x.faceDown && type(x.name, 'Artifact')), lands = c => c.P.hand.filter(x => land(x.name)), blue = c => ['vdrain', 'vhulk', 'vlands', 'vremora', 'vstifle', 'vphid'].includes(c.deck), foeDeck = (c, f) => sum((PM.DECKS[c.foe] || { main: [] }).main, ([n, q]) => f(n) ? q : 0);
  const ready = (c, n) => c.mine.some(x => x.name === n && !x.tapped), fast = n => /^Mox |^Black Lotus$|^Lotus Petal$|^Sol Ring$|^Mana Crypt$|^Mana Vault$/.test(n), yield1 = { 'Black Lotus': 3, 'Lotus Petal': 1, 'Sol Ring': 1, 'Mana Crypt': 2, 'Mana Vault': 2 };

  // ---------- Yawgmoth's Will ----------
  // What the graveyard would give for this much mana, cheapest and best first.
  function haul(c, mana) {
    const l = c.P.gy.filter(x => !land(x.name)), out = []; let m = mana; for (const x of l) if (fast(x.name) && !c.has(x.name)) { m += (yield1[x.name] ?? 1); out.push(x); }
    const score = x => x.name === 'Brain Freeze' || x.name === 'Tendrils of Agony' ? 9 : T.NOT.has(x.name) && x.name !== 'Brainstorm' ? 0 : V[x.name] ?? 5;
    for (const x of l.filter(y => !fast(y.name)).sort((a, b) => score(b) / (CARDS[b.name].mv + 1) - score(a) / (CARDS[a.name].mv + 1))) if (score(x) >= 5 && CARDS[x.name].mv <= m) { m -= CARDS[x.name].mv; out.push(x); }
    return { l: out, v: sum(out, x => fast(x.name) ? 1.5 : score(x)), n: out.length };
  }
  const willed = c => c.P.will === c.G.turn;

  // ---------- storm ----------
  // How many cards every Brain Freeze we can cast this turn would mill together, and the mana it takes.
  function frost(c) {
    const cards = c.P.hand.concat(willed(c) ? c.P.gy : []).filter(x => x.name === 'Brain Freeze').length, s = c.G.casts || 0, n = Math.min(cards, Math.floor(c.open / 2)); let mill = 0; for (let i = 0; i < n; i++) mill += 3 * (s + i + 1);
    // A Freeze cast before Yawgmoth's Will comes back once.
    if (n && !willed(c) && c.held("Yawgmoth's Will") && c.open >= n * 4 + 3 && field(c)) for (let i = 0; i < n; i++) mill += 3 * (s + n + 2 + i); return { n, mill };
  }
  { const was = WHEN['Brain Freeze']; WHEN['Brain Freeze'] = c => { if (!(c.G.old && c.G.cl)) return was(c); const f = frost(c), s = c.G.casts || 0; return f.n && (f.mill >= c.O.lib.length || s >= 6 && c.G.step !== 'main1') && { target: c.face }; }; }
  const kill = c => { const s = (c.G.casts || 0) + 1, a = 2 * s >= c.O.life && c.get('cast', 'Tendrils of Agony', 'normal'); return a && c.go(a, { target: c.face }); };

  // ---------- when to cast what ----------
  const gift = c => { const x = top(arts(c.P.gy), y => K.WORTH[y.name] || CARDS[y.name].mv, 5); return x && { target: x.oid }; };
  Object.assign(WHEN, {
    "Yawgmoth's Will": c => { const h = haul(c, c.open - 3 + (c.P.landPlayed || !c.P.gy.some(x => land(x.name)) ? 0 : 1)); return (h.v >= 17 || h.v >= 11 && (c.G.step === 'main2' && c.P.hand.length <= 2) || c.deck === 'vdrain' && c.P.gy.some(x => x.name === 'Brain Freeze') && 3 * ((c.G.casts || 0) + h.n + 1) >= c.O.lib.length) && {}; },
    'Memory Jar': all, 'Horn of Greed': c => !c.has('Horn of Greed') && {}, 'Time Warp': c => ({ target: c.me }), 'Trade Routes': c => !c.has('Trade Routes') && {}, Reconstruction: gift, 'Voltaic Key': c => !c.has('Voltaic Key') && (c.has('Time Vault') || c.held('Time Vault') || arts(c.mine).length > 0) && {}, 'Time Vault': c => !c.has('Time Vault') && {},
    'Grafted Skullcap': c => c.P.hand.length <= 2 && {}, 'Arcane Laboratory': c => !c.has('Arcane Laboratory') && {}, 'Food Chain': c => !c.has('Food Chain') && (c.my.some(x => isGoblin(c.G, x)) || c.lands.length >= 3) && {}, 'Pyrostatic Pillar': c => c.P.life > 6 && c.count('Pyrostatic Pillar') < 2 && {}, 'Ancient Runes': c => arts(c.theirs).length + foeDeck(c, n => type(n, 'Artifact')) / 6 >= 2 && {},
    'Phyrexian Furnace': c => !c.has('Phyrexian Furnace') && {}, 'Spike Weaver': all, 'Goblin Recruiter': c => c.P.lib.filter(x => CARDS[x.name].subs.includes('Goblin')).length > 1 && {}, 'Trickster Mage': all, 'Viashino Heretic': all, Ophidian: all,
  });
  { const was = WHEN['Phyrexian Processor']; WHEN['Phyrexian Processor'] = was || all; const wt = WHEN['Transmute Artifact']; WHEN['Transmute Artifact'] = c => c.G.cl && c.G.old ? !!parts(c) && {} : wt(c); const oath = WHEN['Oath of Druids']; WHEN['Oath of Druids'] = c => c.deck === 'vlands' ? !c.has('Oath of Druids') && c.their.length > c.my.length && {} : oath(c); }
  // Survival's and Bazaar's decks don't need a second Exploration, but Horn of Greed likes every one.
  T.TWICE.add('Horn of Greed');

  // ---------- finding cards ----------
  // What each search should bring back now: a missing half of a combination, fast mana while poor, cards while rich.
  function need(c, n) {
    const { P } = c, have = m => c.has(m) || c.held(m), poor = c.lands.length + arts(c.mine).filter(x => fast(x.name)).length < 4; let v = V[n] ?? (land(n) ? (c.lands.length + lands(c).length < 3 ? 6 : 1) : 5); if (P.hand.some(x => x.name === n)) v -= 3; const w = (T.WANT[c.deck] || []).indexOf(n); if (w >= 0) v += Math.max(0, 1.5 - w * .2);
    switch (n) {
      case 'Time Vault': return have('Voltaic Key') ? 14 : have(n) ? 0 : 5; case 'Voltaic Key': return have('Time Vault') ? 14 : have(n) ? 0 : 4; case 'Black Lotus': return poor ? 10.5 : 6; case 'Sol Ring': case 'Mana Crypt': return poor ? 9.5 : 4; case 'Ancestral Recall': return 10; case 'Time Walk': return c.my.length ? 9.8 : 7.5;
      case "Yawgmoth's Will": { const h = haul(c, c.open - 2); return h.v >= 17 ? 13 : h.v >= 11 ? 8.5 : 3; } case 'Brain Freeze': return c.deck === 'vdrain' ? ((c.G.casts || 0) >= 6 ? 13 : 5) : 2; case 'Tendrils of Agony': return 2 * ((c.G.casts || 0) + 2) >= c.O.life ? 15 : 1;
      case 'Phyrexian Dreadnought': return c.has(n) ? 1 : have('Stifle') || have('Vision Charm') ? (c.held(n) ? 2 : 11) : 6; case 'Stifle': case 'Vision Charm': return c.held('Phyrexian Dreadnought') && !have('Stifle') && !have('Vision Charm') ? 11 : 5; case 'Psychatog': return have(n) ? 3 : c.lands.length >= 2 ? 10.2 : 7; case 'Berserk': return lethal(c) ? 14 : 1;
      case 'Smokestack': return have(n) ? 5 : 9; case 'Karn, Silver Golem': return have(n) ? 2 : c.open >= 4 ? 9.5 : 7; case 'Horn of Greed': return have(n) ? 5 : 10; case 'Exploration': case 'Fastbond': return have('Exploration') || have('Fastbond') ? 4 : 9; case 'Trade Routes': return c.has('Horn of Greed') && !have(n) ? 9.5 : 4; case 'Moat': return c.their.length >= 2 && !c.my.length ? 11 : 5; case 'Balance': return WHEN.Balance && WHEN.Balance(c) ? 11 : 3;
      case 'Constant Mists': return c.hit * 4 >= P.life && c.hit && !have(n) ? 13 : 3; case 'Goblin Welder': return have(n) ? 5 : 9; case 'Mind Twist': return c.open >= 5 ? 9 : 6; case 'Memory Jar': return P.hand.length <= 3 ? 9 : 5; case 'Timetwister': return P.hand.length <= 2 ? 9 : 4; case "Hurkyl's Recall": return arts(c.theirs).length >= 4 ? 9.5 : 1; case 'Rebuild': return arts(c.theirs).length >= 4 ? 9.4 : 1;
    }
    return v;
  }
  const lethal = c => { const x = top(c.my.filter(y => !y.sick && !y.tapped), y => pt(c.G, y)[0]); return x && c.their.every(y => y.tapped) && 2 * pt(c.G, x)[0] >= c.O.life; };
  // Transmute Artifact and Tinker: what to feed them, and what they fetch.
  const chaff = c => top(arts(c.mine).filter(x => !['Black Lotus'].includes(x.name) && !(x.name === 'Voltaic Key' && c.has('Time Vault'))), x => -worth(c.G, x) + CARDS[x.name].mv * .5);
  function parts(c, from = c.P.lib, mv) {
    const g = mv === undefined ? chaff(c) : null; if (mv === undefined && !g) return null; const had = mv ?? CARDS[g.name].mv, spare = mv === undefined ? c.open - 2 : 0;
    return top(from.filter(x => type(x.name, 'Artifact')), x => { const d = CARDS[x.name].mv - had; return d > spare ? -9 : need(c, x.name) + CARDS[x.name].mv * .2; }, mv === undefined ? 8 : -99);
  }

  // ---------- plays with the cards of this format ----------
  // Time Vault with Voltaic Key: one more turn every turn.
  function loop(c) {
    const { G, P } = c, vault = c.has('Time Vault'), key = c.has('Voltaic Key'); if (c.top) return; let a;
    if (vault && (field(c)) && !vault.tapped && (a = c.use('Time Vault'))) return a;
    if (vault && key && vault.tapped && field(c) && !(P.extra > 1) && (a = c.use('Voltaic Key', vault.oid))) return a; if (vault && key) return;
    // Otherwise the Key wakes the best artifact that makes mana, when there is something to spend it on.
    if (key && !key.tapped && field(c)) { const t = top(arts(c.mine).filter(x => x.tapped && x !== key && !waiting(c, x)), x => ({ 'Grim Monolith': 3, 'Mana Vault': 3, 'Sol Ring': 2, 'Mana Crypt': 2, 'Icy Manipulator': 2 }[x.name] || 0), 2); if (t && P.hand.some(x => !land(x.name) && CARDS[x.name].mv > c.open) && (a = c.use('Voltaic Key', t.oid))) return a; }
  }
  // Tutors that put the card on top: just before our draw, or when the card can be drawn at once.
  function tutors(c) {
    const { G, P } = c; if (P.lib.length < 4 || c.mind.tut === G.turn) return; const up = c.turn && G.step === 'upkeep', end = !c.turn && G.step === 'end'; if (!up && !end) return; let a;
    if (up && (a = c.cast('Mystical Tutor') || P.life > 5 && c.cast('Vampiric Tutor'))) { c.mind.tut = G.turn; return a; }
  }
  // Horn of Greed with extra land drops: tapped lands come back to be played again, one card each time.
  function greed(c) {
    const { G, P } = c, horn = c.has('Horn of Greed'), drops = 1 + c.count('Exploration') + (c.has('Fastbond') ? 9 : 0), rack = P.lib.length > 6; let a; if (c.top || !rack) return;
    if (field(c) && horn && !lands(c).length && c.acts.some(x => x.k === 'abil' && c.name(x) === 'Trade Routes') && (P.landPlayed || 0) < drops && (P.life > 5 || !c.has('Fastbond')) && P.hand.length < 9) { const t = top(c.lands.filter(x => !waiting(c, x)), x => (x.tapped ? 6 : 0) - worth(G, x)); if (t && (t.tapped || c.open > 2) && (a = c.use('Trade Routes', t.oid, 0))) return a; }
    // Spare lands turn into cards at the end of their turn.
    if (!c.turn && G.step === 'end' && lands(c).length >= (c.has('Horn of Greed') ? 3 : 2) && c.lands.length >= 4 && (a = c.use('Trade Routes', undefined, 1))) return a;
  }
  // Food Chain: a creature that has done its work pays for a better one.
  function chain(c) {
    const { G, P } = c; if (!field(c) || c.top || !c.has('Food Chain')) return; const hand = P.hand.filter(x => type(x.name, 'Creature') && x.name !== 'Gempalm Incinerator'); if (!hand.length) return; const rate = x => ({ 'Goblin Ringleader': P.lib.length > 5 ? 9 : 1, 'Siege-Gang Commander': 8, 'Goblin Warchief': c.has('Goblin Warchief') ? 4 : 8.5, 'Goblin Piledriver': 6, 'Goblin Matron': 7, 'Goblin Recruiter': 3 }[x.name] || worth(G, { ...x, zone: 'bf' }));
    const spent = x => ({ 'Goblin Ringleader': 2, 'Goblin Matron': 1.2, 'Goblin Recruiter': 1, 'Goblin Token': 1.5, 'Goblin Tinkerer': 1.5, 'Skirk Prospector': 1.5, 'Elvish Spirit Guide': 1 }[x.name] ?? worth(G, x)); let win = null;
    const can = h => c.acts.some(a => a.k === 'cast' && a.c === h.oid), cut = c.count('Goblin Warchief');
    for (const x of c.my) for (const h of hand) { if (can(h)) continue; const price = Math.max(1, CARDS[h.name].mv - (CARDS[h.name].subs.includes('Goblin') ? cut : 0)), got = 1 + (x.faceDown || x.token ? 0 : CARDS[x.name].mv) + c.open; if (got < price) continue; const v = rate(h) - spent(x) - (x.name === 'Goblin Warchief' ? 3 : 0); if (v >= 4.5 && (!win || v > win.v)) win = { v, x }; }
    const a = win && c.use('Food Chain'); if (a) { c.mind.plan.chain = win.x.oid; return a; }
  }
  // Curiosity goes on whoever will get through.
  const muse = c => { const l = legal(c.G, 'creature', c.p, 'Curiosity'); return top(c.my.filter(x => l.includes(x.oid) && !c.G.bf.some(a => a.on === x.oid && a.name === 'Curiosity')), x => (kwOf(c.G, x).includes('flying') ? 4 : 0) + (x.name === 'Grim Lavamancer' ? 4.5 : 0) + (x.sick ? 0 : 1) + (c.their.length ? 0 : 1) + Math.min(2, pt(c.G, x)[0]) * .3, 2); };
  function wreck(c) {
    const { G } = c, l = arts(c.theirs).filter(x => !waiting(c, x)).sort((a, b) => worth(G, b) - worth(G, a)), ok = (n, x) => legal(G, 'artifact', c.p, n).includes(x.oid); let a; if (!l.length) return;
    if (l.length > 1 && value(c, l.slice(0, 2)) >= 8 && ok('Rack and Ruin', l[0]) && (a = c.get('cast', 'Rack and Ruin'))) return c.go(a, { target: l[0].oid, more: [l[1].oid] });
    if (worth(G, l[0]) >= 4 && ok('Artifact Mutation', l[0]) && (a = c.cast('Artifact Mutation', l[0].oid))) return a; if (ok('Viashino Heretic', l[0]) && (a = c.use('Viashino Heretic', top(l, x => worth(G, x) + CARDS[x.name].mv).oid))) return a;
    if (value(c, l) - value(c, arts(c.mine)) >= 15 && !c.turn && G.step === 'end' && (a = c.cast('Rebuild'))) return a;
  }
  // Trickster Mage: tap what would block, or on their turn what would attack or make mana.
  function tricks(c) {
    if (!c.has('Trickster Mage') || !c.P.hand.some(x => land(x.name) || T.DUMP[x.name] || V[x.name] < 5) || c.top) return; const { G } = c, l = legal(G, 'tappable', c.p, 'Trickster Mage'), late = !c.turn && G.step === 'upkeep', own = c.turn && G.step === 'main1' && c.my.some(x => !x.sick && !x.tapped && pt(G, x)[0] >= 3); if (!late && !own) return;
    const t = top(c.their.filter(x => l.includes(x.oid) && !x.tapped && !waiting(c, x)), x => pt(G, x)[0], 2); return t && c.use('Trickster Mage', t.oid, 0);
  }
  function before(c) {
    const { G, P, O } = c, step = G.step, main = field(c), end = !c.turn && step === 'end'; let a, t; if (a = loop(c)) return a; if (c.top) return; if (a = kill(c)) return a; if (a = tutors(c) || greed(c) || chain(c) || tricks(c)) return a;
    if (c.deck === 'vdrain' && (a = drain(c))) return a; if ((main || end) && (a = wreck(c))) return a;
    // Brain Freeze at the end of a busy turn, whoever's it was.
    if (end && (a = c.get('cast', 'Brain Freeze', 'normal'))) { const f = frost(c); if (f.mill >= O.lib.length || (G.casts || 0) >= 4) return c.go(a, { target: c.face }); }
    if (main && step === 'main1' && (t = muse(c)) && (a = c.cast('Curiosity', t.oid))) return a;
    // Berserk finishes an unblocked attacker's job.
    if (c.turn && step === 'block' && G.combat && c.held('Berserk')) { const l = G.combat.att.filter(x => !x.by.length).map(x => find(G, x.a)).filter(x => x && pt(G, x)), x = top(l, y => pt(G, y)[0]), dmg = sum(l, y => Math.max(0, pt(G, y)[0])); if (x && dmg < O.life && dmg + pt(G, x)[0] >= O.life && (a = c.cast('Berserk', x.oid))) return a; }
    // Memory Jar, once the hand is spent.
    if (main && P.lib.length > 9 && (P.hand.length <= 1 || P.hand.length <= 3 && c.open >= 4 || c.has('Goblin Welder') && P.hand.length <= 3) && (step === 'main1' || P.hand.length <= 1) && (a = c.use('Memory Jar'))) return a; if (G.stack.length === 0 && P.lib.length > 9 && c.theirs.length && end && P.hand.length <= 1 && c.held('Force of Will') && (a = c.use('Memory Jar'))) return a;
    // Enough to do at the end of their turn: cards, and Capsize with buyback.
    if (end) { if (P.lib.length > 6 && blue(c) && (a = c.cast('Brainstorm') || (c.P.side || []).length && c.cast('Cunning Wish'))) return a; t = top(c.theirs.filter(x => legal(G, 'permanent', c.p, 'Capsize').includes(x.oid)), x => worth(G, x), 2); if (t && c.open >= 6 && (a = c.get('cast', 'Capsize', 'buy'))) return c.go(a, { target: t.oid }); }
    if (main && P.lib.length > 6 && (P.hand.length <= 3 || willed(c)) && (a = c.cast('Brainstorm'))) return a;
    if (main && willed(c) && P.lib.length > 6) for (const n of ['Accumulated Knowledge', 'Impulse', 'Intuition', 'Fact or Fiction']) if (a = c.cast(n, c.face)) return a;
    // Against a lethal attack: fog.
    if (!c.turn && step === 'block' && G.combat && !G.fog) { const dmg = sum(G.combat.att.filter(x => !x.by.length).map(x => find(G, x.a)).filter(x => x && pt(G, x)), x => Math.max(0, pt(G, x)[0])); if (dmg >= Math.min(P.life, 3) && ((a = c.lands.length > (dmg * 3 >= P.life ? 2 : 4) && c.get('cast', 'Constant Mists', 'buy') || dmg >= P.life && c.get('cast', 'Constant Mists')) && (a = c.go(a)) || (a = c.use('Spike Weaver', undefined, 1)))) return a; }
  }
  function counters(c, t, d) { const G = c.G, poor = !plan(G, c.o, cost('1')); return [['Disrupt', legal(G, 'instOrSorc', c.p, 'Disrupt').includes(t.sid) ? (poor ? 2 : 6) : 99]]; }
  function answer(c) { const t = c.top; if (!t || t.ctrl === c.p || !PM.spells(c.G).includes(t) || c.G.stack.some(s => s.ctrl === c.p && s.target === t.sid) || !legal(c.G, 'spell', c.p, 'Spiketail Hatchling').includes(t.sid)) return; return !plan(c.G, c.o, cost('1')) && PM.pilot.fear(c, t) >= 5 ? c.use('Spiketail Hatchling', t.sid) : undefined; }

  // ---------- Drain Storm ----------
  // It answers and draws until the graveyard or the hand can win, or until waiting would be fatal; then everything is cast at once.
  function drain(c) {
    const { G, P, O } = c; if (!field(c) || c.top) return; let a; const lib = P.lib.length, s = G.casts || 0, f = frost(c); if (a = K.playLand(c) || K.crack(c)) return a; if (f.n && f.mill >= O.lib.length) return c.cast('Brain Freeze', c.face);
    for (const n of ['Mox Sapphire', 'Mox Jet', 'Mox Ruby', 'Mox Pearl', 'Mox Emerald', 'Sol Ring', 'Mana Crypt']) if (a = c.cast(n)) return a; if (lib > 4 && (a = c.cast('Ancestral Recall', c.me))) return a;
    const will = c.held("Yawgmoth's Will"), rich = c.open + (c.held('Black Lotus') ? 3 : 0) + (c.held('Lotus Petal') ? 1 : 0) + (c.held('Mana Vault') ? 2 : 0), h = haul(c, rich - 3), doom = c.hit && c.hit * 2 >= P.life, end = will || c.held('Brain Freeze') || c.held('Demonic Tutor'), stock = P.hand.filter(x => !land(x.name) && !['Force of Will', 'Mana Drain', 'Disrupt'].includes(x.name)).length + (will ? h.n : 0), go = willed(c) || end && (rich >= 5 && stock >= 6 || c.hit && c.hit * 4 >= P.life && rich >= 4 && stock >= 4) || will && rich >= 4 && (h.v >= 15 || h.n >= 5) || doom && rich >= 3 || s >= 5; if (!go) return;
    for (const n of ['Black Lotus', 'Lotus Petal', 'Mana Vault']) if (a = c.cast(n)) return a; const keep = will && !willed(c) ? 3 : 0, ok = n => c.open - CARDS[n].mv >= (keep && P.gy.length < 3 ? 0 : keep), deep = lib > 5;
    if (deep) { for (const n of ['Time Walk', 'Frantic Search', 'Demonic Tutor', 'Brainstorm', 'Accumulated Knowledge', 'Merchant Scroll', 'Intuition', 'Fact or Fiction']) if (ok(n) && (a = c.cast(n, c.face))) return a; if (c.lands.filter(x => x.tapped && CARDS[x.name].subs.includes('Island')).length >= 2 && (a = c.cast('Gush', undefined, 'free'))) return a; }
    if (will && (h.v >= 10 || doom) && (a = c.cast("Yawgmoth's Will"))) return a; if (deep && P.hand.length <= 2 && (a = c.cast('Timetwister'))) return a; if (f.n && G.step === 'main2' && s >= 5) return c.cast('Brain Freeze', c.face);
  }

  // ---------- Food Chain Goblins ----------
  const goblins = K.DECK.goblins;
  K.DECK.vgoblins = c => { if (!c.top) { const a = PM.pilot.old(c); if (a) return a; } if (field(c)) { let a = K.playLand(c) || K.crack(c); if (a) return a; for (const n of ['Mox Ruby', 'Mox Emerald', 'Mana Crypt', 'Black Lotus', 'Sol Ring', 'Food Chain']) if ((n !== 'Food Chain' || WHEN[n](c)) && (n !== 'Black Lotus' || c.P.hand.some(x => !land(x.name) && CARDS[x.name].mv > c.open && CARDS[x.name].mv <= c.open + 3)) && (a = c.cast(n))) return a; if (!c.has('Goblin Warchief') && (a = c.cast('Goblin Warchief'))) return a; if (c.mind.rec !== c.G.turn && WHEN['Goblin Recruiter'](c) && (a = c.cast('Goblin Recruiter'))) { c.mind.rec = c.G.turn; return a; } if (c.their.length && WHEN['Blood Moon'](c) && (a = c.cast('Blood Moon'))) return a; } return goblins(c); };
  K.EXTRA.vgoblins = ['Blood Moon', 'Goblin Pyromancer', 'Elvish Spirit Guide']; K.KEEP.vgoblins = { ...K.KEEP.goblins, 'Goblin Recruiter': 7.5, 'Food Chain': 6, 'Black Lotus': 9, 'Mox Ruby': 8, 'Mox Emerald': 8, 'Mana Crypt': 9, 'Sol Ring': 9, 'Elvish Spirit Guide': 3, 'Blood Moon': 6 };
  Object.assign(PM.ai.NAMES, { vgoblins: ['Goblin Recruiter', 'Goblin Ringleader', 'Food Chain', 'Goblin Warchief'], vdrain: ["Yawgmoth's Will", 'Brain Freeze', 'Force of Will', 'Mana Drain'], vhulk: ['Psychatog', 'Mana Drain', 'Force of Will'], vremora: ['Mystic Remora', 'Force of Will', 'Mana Drain', 'Meditate'], vstifle: ['Phyrexian Dreadnought', 'Force of Will', 'Mana Drain'], vphid: ['Ophidian', 'Serendib Efreet', 'Force of Will'], vstax: ['Smokestack', 'Tangle Wire', 'Transmute Artifact'], vrobots: ['Goblin Welder', 'Juggernaut', 'Su-Chi'], vtnt: ['Survival of the Fittest', 'Goblin Welder', 'Juggernaut'], vlands: ['Horn of Greed', 'Exploration', 'Force of Will'] });
  // The pile Goblin Recruiter leaves: a Ringleader first, then what it should reveal.
  function pile(c, cs) {
    const pool = cs.slice(), take = (...l) => { for (const n of l) { const i = pool.findIndex(x => x.name === n); if (i >= 0) return pool.splice(i, 1)[0]; } }, out = [], food = c.has('Food Chain') || c.held('Food Chain'), poor = c.open + c.lands.filter(x => x.tapped).length < 3 && !food; const put = (...l) => { const x = take(...l); if (x) out.push(x); };
    if (poor) { put('Goblin Warchief', 'Goblin Piledriver'); return out; } if (c.held('Goblin Ringleader')) { put('Goblin Warchief'); put('Goblin Piledriver'); put('Goblin Piledriver'); put('Goblin Ringleader', 'Siege-Gang Commander'); return out; }
    put('Goblin Ringleader', 'Goblin Matron'); if (!c.has('Goblin Warchief')) put('Goblin Warchief'); put('Goblin Piledriver'); put('Goblin Ringleader', 'Goblin Piledriver'); put('Goblin Piledriver', 'Siege-Gang Commander'); if (out.length < 5) put('Siege-Gang Commander', 'Goblin Matron');
    if (food) { put('Goblin Ringleader'); put('Siege-Gang Commander'); put('Siege-Gang Commander'); put('Goblin Piledriver'); put('Goblin Ringleader', 'Goblin King'); } return out;
  }

  // ---------- answers to questions ----------
  function choose(c, q, cs, by) {
    const { G } = c, mind = c.mind.plan || {}, set = o => q.from.includes(o) ? [o] : undefined;
    switch (q.why) {
      case 'chain': if (q.src === 'Food Chain') return set(mind.chain) || by(x => -worth(G, x), 1); return; case 'recruit': return (c.mind.pile = pile(c, cs).map(x => x.oid)); case 'aura': if (q.src === 'Curiosity') { const t = muse(c); return set(mind.target) || t && set(t.oid); } return;
      case 'bowl': if (q.src === 'Constant Mists') return by(x => (x.tapped ? 2 : 0) - worth(G, x), 1); return; case 'transmute': { const x = chaff(c); return x && set(x.oid) || []; } case 'transmuted': { const x = parts(c, cs, 99); return x ? [x.oid] : undefined; }
      case 'tutor': case 'bring': case 'wish': if (!(T.WANT[c.deck] && c.deck[0] === 'v')) return; if (['vtnt', 'vgoblins'].includes(c.deck) && cs.every(x => type(x.name, 'Creature'))) return; return by(x => need(c, x.name) + (q.src === 'Tinker' ? CARDS[x.name].mv * .5 : 0), 1);
      case 'search': if (q.src === 'Intuition' && c.deck[0] === 'v') { const ak = cs.filter(x => x.name === 'Accumulated Knowledge'); if (ak.length >= 3) return ak.slice(0, 3).map(x => x.oid); return cs.slice().sort((a, b) => need(c, b.name) - need(c, a.name)).filter((x, i, l) => l.findIndex(y => y.name === x.name) === i).slice(0, q.min).map(x => x.oid); } return;
      case 'discard': if (q.src === 'Trade Routes') return; return;
    }
  }
  function yes(c, q) {
    if (q.why === 'vault' && q.src === 'Time Vault') return false; if (q.src === 'Curiosity' || q.why === 'draw' && q.src === 'Curiosity') return c.P.lib.length > 2;
    if (q.why === 'phid') return c.P.lib.length > 2 && c.O.life > sum(c.my.filter(x => x.tapped), x => Math.max(0, pt(c.G, x)[0]));
  }
  function mode(c, q) { if (q.why === 'chainink') return 3; }
  function aim(c, q) { const m = c.mind.plan || {}; if (q.src === 'Rack and Ruin') { const t = (m.more || []).find(o => q.options.includes(o)); return t ?? undefined; } }
  // With Horn of Greed every land is a card, whatever Fastbond costs.
  function lay(c, n, src) { if (!c.has('Horn of Greed') || n === 'Glacial Chasm') return; const price = c.has('Fastbond') && c.P.landPlayed ? 1 : 0; return price && c.P.life <= 4 ? -20 : undefined; }
  function opening(c, q, l) {
    if (c.deck[0] !== 'v' || !(T.WANT[c.deck] || c.deck === 'vfish' || c.deck === 'vsligh') || q.count >= 3) return; const H = c.P.hand, m = H.filter(x => fast(x.name)).length, shop = H.some(x => x.name === "Mishra's Workshop") && H.some(x => type(x.name, 'Artifact') && CARDS[x.name].mv >= 2);
    // Moxen count as half a land: one land and two of them keep.
    if (l >= 1 && l <= 2 && l + m >= 2 && l + m <= 5) return true; if (shop && l <= 4) return true; if (l === 0 && m >= 2 && q.count >= 1) return true;
  }

  const was = { ...PM.pilot }, on = c => c.G.old && c.G.cl;
  Object.assign(PM.pilot, {
    // Cards that win the game are not thrown away to pay for Force of Will.
    keep: (c, x) => c.deck === 'vdrain' && on(c) && ({ "Yawgmoth's Will": 9.5, 'Brain Freeze': 9 })[x.name] || was.keep(c, x),
    old: c => on(c) && before(c) || was.old(c), answer: c => on(c) && answer(c) || was.answer(c), moreCounters: (c, t, d) => [...(on(c) ? counters(c, t, d) : []), ...was.moreCounters(c, t, d)], ground: (c, n, src) => on(c) && lay(c, n, src) || was.ground(c, n, src),
    oldChoose: (c, q, cs, by) => on(c) && choose(c, q, cs, by) || was.oldChoose(c, q, cs, by), oldYes: (c, q) => (on(c) ? yes(c, q) : undefined) ?? was.oldYes(c, q), oldMode: (c, q) => (on(c) ? mode(c, q) : undefined) ?? (was.oldMode ? was.oldMode(c, q) : undefined), aim: (c, q) => { const x = on(c) ? aim(c, q) : undefined; return x === undefined ? was.aim(c, q) : x; }, opening: (c, q, l) => (on(c) ? opening(c, q, l) : undefined) ?? was.opening(c, q, l),
  });
})(typeof window !== 'undefined' ? window : globalThis);
