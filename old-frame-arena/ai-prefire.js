// How the computer plays the PreFIRE Modern cards and decks. It builds on ai-modern.js, whose plans its Burn, Tron, Affinity, Twin, Pod, Titan and Jund decks share.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isLand, isBasic, isCreature, legal, kwOf, cost, plan, colorsOf, base, subsOf } = PM, K = PM.aiKit, T = PM.pilot.tables, M = PM.modernKit, { worth, top, best } = K, { V, WHEN } = T;
  const { cast, phy, act, field, left, waiting, value, pow, arts, has, sum, targets, handLands, rich, wish, STIR } = M, type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land'), list = s => s.split('; '), all = () => ({}), fast = n => type(n, 'Instant') || type(n, 'Sorcery');
  const scale = s => Object.fromEntries(list(s).map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; })), add = (t, s) => { for (const [n, v] of Object.entries(scale(s))) if (t[n] === undefined) t[n] = v; };
  const mv = x => x.faceDown || x.token ? 0 : base(x).mv, bite = (c, l) => sum(l, x => pow(c.G, x)), power = c => bite(c, c.my) - bite(c, c.their);

  // In hand, and on the table.
  add(V, "Arcbound Worker 6.5; Hangarback Walker 8; Walking Ballista 8.5; Animation Module 6; Hardened Scales 9; Throne of Geth 5; Welding Jar 5; Damping Sphere 6; Evolutionary Leap 5; Arclight Phoenix 6; Crackling Drake 8; Thing in the Ice 9; Faithless Looting 8; Gut Shot 5.5; Izzet Charm 6; Lightning Axe 6; Manamorphose 7; Surgical Extraction 4.5; Pyromancer Ascension 6.5; Abrade 6; Ceremonious Rejection 4.5; Flame Slash 6; Ravenous Trap 4; Condemn 5; Logic Knot 6.5; Oust 6; Supreme Verdict 6.5; Detention Sphere 7.5; Teferi, Hero of Dominaria 9; Celestial Purge 5; Day of Judgment 6; Disdainful Stroke 5; Rest in Peace 5; Ranger of Eos 8; Shriekmaw 7.5; Viscera Seer 7; Birthing Pod 10; Entomber Exarch 6.5; Harmonic Sliver 5.5; Sin Collector 6.5");
  add(V, "Death's Shadow 9; Street Wraith 7; Fatal Push 7; Stubborn Denial 6.5; Temur Battle Rage 6; Mishra's Bauble 6; Collective Brutality 6.5; Jace, Vryn's Prodigy 8; Liliana, the Last Hope 8; Shattering Blow 5; Champion of the Parish 9; Deputy of Detention 7.5; Kitesail Freebooter 8; Mantis Rider 9; Militia Bugler 7; Phantasmal Image 7.5; Reflector Mage 8; Thalia's Lieutenant 8.5; Thalia, Guardian of Thraben 7.5; Auriok Champion 7; Whirler Rogue 7.5; Dakmor Salvage 4; Bloodghast 7; Prized Amalgam 5; Cathartic Reunion 9; Conflagrate 6; Tormenting Voice 7; Shriekhorn 8; Ulamog, the Ceaseless Hunger 8.5; Spatial Contortion 6; Thragtusk 8.5; Unravel the Aether 5; Skewer the Critics 7; Searing Blood 6; Bloodbraid Elf 9; Drogskol Captain 9; Mausoleum Wanderer 8; Rattlechains 7.5; Selfless Spirit 7.5; Spell Queller 8.5; Supreme Phantom 9; Primeval Titan 9.5; Farseek 8; Mwonvuli Acid-Moss 6.5; Summoner's Pact 7; Chandra, Torch of Defiance 8.5; Dragonlord Atarka 7; Reclamation Sage 5.5; Tireless Tracker 8");
  add(K.WORTH, "Arcbound Worker 2.5; Hangarback Walker 4.5; Walking Ballista 5.5; Animation Module 3; Hardened Scales 7; Throne of Geth 2.5; Welding Jar 1.5; Damping Sphere 4.5; Evolutionary Leap 4; Crackling Drake 6.5; Thing in the Ice 6; Awoken Horror 10; Pyromancer Ascension 5; Arclight Phoenix 5; Detention Sphere 6; Teferi, Hero of Dominaria 10; Rest in Peace 4; Ranger of Eos 3.5; Shriekmaw 3.5; Viscera Seer 3.5; Birthing Pod 9.5; Entomber Exarch 2.8; Harmonic Sliver 2; Sin Collector 2.8; Jace, Vryn's Prodigy 5; Jace, Telepath Unbound 8; Liliana, the Last Hope 8.5; Champion of the Parish 5.5; Deputy of Detention 5; Kitesail Freebooter 4.5; Mantis Rider 6.5; Militia Bugler 3; Reflector Mage 3; Thalia's Lieutenant 4.5; Thalia, Guardian of Thraben 5; Auriok Champion 3.5; Whirler Rogue 5; Bloodghast 3; Prized Amalgam 3.6; Shriekhorn 2; Ulamog, the Ceaseless Hunger 18; Thragtusk 5.5; Bloodbraid Elf 3.6; Drogskol Captain 6.5; Mausoleum Wanderer 4.5; Rattlechains 4; Selfless Spirit 4; Spell Queller 6; Supreme Phantom 6; Primeval Titan 10; Chandra, Torch of Defiance 9; Dragonlord Atarka 11; Reclamation Sage 2.5; Tireless Tracker 6; Clue Token 1; Servo Token 1.2; Colorless Thopter Token 2");
  add(K.LANDS, "Field of Ruin 4; Moorland Haunt 5; Sanctum of Ugin 4; Ancient Ziggurat 4; Unclaimed Territory 4; Dakmor Salvage 2; Spirebluff Canal 3.5; Inspiring Vantage 3.5; Blooming Marsh 3.5; Botanical Sanctum 3.5; Seachrome Coast 3.5");
  add(T.FEAR, "Hardened Scales 7; Thing in the Ice 7.5; Faithless Looting 5; Pyromancer Ascension 6; Crackling Drake 6; Detention Sphere 6; Teferi, Hero of Dominaria 10; Supreme Verdict 8; Rest in Peace 5; Birthing Pod 10; Cathartic Reunion 8; Conflagrate 7; Tormenting Voice 6; Shriekhorn 6; Death's Shadow 8; Temur Battle Rage 8; Fatal Push 4.5; Collective Brutality 5; Mantis Rider 7; Champion of the Parish 6; Skewer the Critics 5; Searing Blood 4; Bloodbraid Elf 6; Primeval Titan 10; Farseek 5; Mwonvuli Acid-Moss 6; Summoner's Pact 6; Chandra, Torch of Defiance 9; Liliana, the Last Hope 8; Manamorphose 2; Spell Queller 7; Supreme Phantom 7; Drogskol Captain 7");
  for (const n of list("Gut Shot; Izzet Charm; Lightning Axe; Surgical Extraction; Abrade; Ceremonious Rejection; Flame Slash; Ravenous Trap; Condemn; Logic Knot; Oust; Supreme Verdict; Celestial Purge; Day of Judgment; Disdainful Stroke; Fatal Push; Stubborn Denial; Temur Battle Rage; Collective Brutality; Shattering Blow; Conflagrate; Cathartic Reunion; Tormenting Voice; Spatial Contortion; Unravel the Aether; Skewer the Critics; Searing Blood; Summoner's Pact; Spell Queller; Walking Ballista; Hangarback Walker; Prized Amalgam")) T.NOT.add(n);
  for (const n of list("Shriekhorn; Mishra's Bauble; Welding Jar; Animation Module")) T.TWICE.add(n);
  Object.assign(T.FIRST, scale("Mishra's Bauble 8; Hardened Scales 6; Champion of the Parish 5; Thalia's Lieutenant 2; Kitesail Freebooter 2; Thing in the Ice 3; Shriekhorn 8; Faithless Looting 5; Manamorphose 2; Birthing Pod 3; Farseek 3; Mausoleum Wanderer 3"));
  Object.assign(T.HOLD, { 'Logic Knot': 2, 'Spell Queller': 3 });
  Object.assign(T.DUMP, { 'Arclight Phoenix': 9, Bloodghast: 8.5, 'Prized Amalgam': 9, 'Dakmor Salvage': 4, 'Stinkweed Imp': T.DUMP['Stinkweed Imp'] ?? 8, Conflagrate: 8, 'Life from the Loam': T.DUMP['Life from the Loam'] ?? 5 });
  Object.assign(T.WANT, Object.fromEntries(Object.entries({
    phumans: "Champion of the Parish; Thalia's Lieutenant; Mantis Rider", pphoenix: 'Thing in the Ice; Arclight Phoenix; Faithless Looting', pshadow: "Death's Shadow; Gurmag Angler; Thoughtseize", pdredge: 'Cathartic Reunion; Faithless Looting', ptron: "Karn Liberated; Wurmcoil Engine; Ugin, the Spirit Dragon; Oblivion Stone; Ulamog, the Ceaseless Hunger", ptitan: "Primeval Titan; Scapeshift",
    pscales: 'Arcbound Ravager; Hangarback Walker; Walking Ballista; Steel Overseer', pburn: 'Goblin Guide; Monastery Swiftspear', pjund: 'Tarmogoyf; Dark Confidant; Bloodbraid Elf', puw: 'Teferi, Hero of Dominaria; Jace, the Mind Sculptor; Snapcaster Mage', pspirits: 'Drogskol Captain; Supreme Phantom; Spell Queller', ppod: 'Birthing Pod; Kitchen Finks; Melira, Sylvok Outcast; Murderous Redcap', ptwin: 'Splinter Twin; Deceiver Exarch; Pestermite; Cryptic Command; Snapcaster Mage',
  }).map(([k, s]) => [k, list(s)])));
  Object.assign(K.wantLands, { phumans: 4, pphoenix: 4, pshadow: 3, pdredge: 3, ptron: 6, ptitan: 8, pscales: 3, pburn: 3, pjund: 5, puw: 7, pspirits: 4, ppod: 5, ptwin: 5 });
  Object.assign(T.FACE, { 'Skewer the Critics': 3, 'Gut Shot': 1 });
  Object.assign(PM.ai.NAMES, { phumans: ["Thalia's Lieutenant", 'Mantis Rider', 'Reflector Mage', 'Champion of the Parish'], pphoenix: ['Lightning Bolt', 'Thing in the Ice', 'Faithless Looting', 'Crackling Drake'], pshadow: ["Death's Shadow", 'Fatal Push', 'Gurmag Angler', 'Temur Battle Rage'], pdredge: ['Conflagrate', 'Cathartic Reunion', 'Life from the Loam', 'Faithless Looting'], ptron: ['Karn Liberated', 'Oblivion Stone', 'Ugin, the Spirit Dragon', 'Wurmcoil Engine'], ptitan: ['Primeval Titan', 'Scapeshift', 'Lightning Bolt'],
    pscales: ['Hardened Scales', 'Walking Ballista', 'Hangarback Walker', 'Arcbound Ravager'], pburn: ['Boros Charm', 'Lightning Bolt', 'Searing Blaze', 'Skewer the Critics'], pjund: ['Lightning Bolt', 'Liliana of the Veil', 'Bloodbraid Elf', 'Tarmogoyf'], puw: ['Supreme Verdict', 'Path to Exile', 'Jace, the Mind Sculptor', 'Teferi, Hero of Dominaria'], pspirits: ['Collected Company', 'Path to Exile', 'Drogskol Captain'], ppod: ['Birthing Pod', 'Chord of Calling', 'Kitchen Finks'], ptwin: ['Splinter Twin', 'Deceiver Exarch', 'Lightning Bolt', 'Cryptic Command'] });
  Object.assign(M.SNAP, { 'Fatal Push': 6, 'Thought Scour': 3, 'Collective Brutality': 5, 'Faithless Looting': 2.5, Thoughtseize: 5, 'Inquisition of Kozilek': 5, Oust: 6, Condemn: 1, 'Supreme Verdict': 4, 'Stubborn Denial': 1, 'Logic Knot': 0, Opt: 3.5, 'Temur Battle Rage': 1, 'Lightning Axe': 0, 'Surgical Extraction': 1 });

  // ---------- removal: [name, targets, what it can kill, how good the target has to be] ----------
  const dies = n => (c, x) => left(c.G, x) <= n && !x.regen, any = () => true, revolt = c => c.G.turn && c.P.left === c.G.turn;
  M.KILL.unshift(['Gut Shot', 'any', dies(1), 2.4], ['Searing Blood', 'creature', dies(2), 2.4], ['Fatal Push', 'creature', (c, x) => mv(x) <= (revolt(c) ? 4 : 2), 3.4], ['Izzet Charm', 'creature', dies(2), 3.5], ['Abrade', 'creature', dies(3), 3.5], ['Spatial Contortion', 'creature', dies(3), 3.5], ['Flame Slash', 'creature', dies(4), 3.5], ['Condemn', 'attacker', any, 4], ['Celestial Purge', 'blackOrRed', any, 4]);
  M.KILL.push(['Oust', 'creature', any, 5], ['Lightning Axe', 'creature', (c, x) => dies(5)(c, x) && (c.P.hand.length > 1 || c.open >= 6), 4.5]);
  // Artifacts, enchantments and planeswalkers.
  function smash(c) {
    const l = c.theirs.filter(x => !x.faceDown && !isLand(x) && !waiting(c, x)); let a, t; if (!l.length) return;
    for (const [n, spec, least, mode] of [['Shattering Blow', 'artifact', 4], ['Abrade', 'artifact', 4.5, 1], ['Unravel the Aether', 'artOrEnch', 4.5], ['Celestial Purge', 'blackOrRed', 5]]) { if (!c.held(n)) continue; const ok = legal(c.G, spec, c.p, n); if ((t = top(l.filter(x => ok.includes(x.oid)), x => worth(c.G, x), least)) && (a = cast(c, n, { target: t.oid, mode }))) return a; }
  }
  // Collective Brutality: the halves worth having, each beyond the first for a card.
  function brutal(c) {
    const a = field(c) && c.get('cast', 'Collective Brutality', 'normal'); if (!a) return; const { G, P, O } = c, t = top(targets(c, 'creature', a && 'Collective Brutality').filter(x => dies(2)(c, x)), x => worth(G, x), 2.4), junk = P.hand.filter(x => x.name !== 'Collective Brutality' && K.keep(c, x) < 4).length, foe = burny(c.foe);
    const v = [O.hand.length ? 2.6 + (fastFoe(c) > 14 ? 1 : 0) : 0, t ? worth(G, t) + 1 : 0, 1.6 + (foe || O.life <= 4 || P.life <= 8 ? 2 : 0)], sets = [[0], [1], [2], [0, 1], [0, 2], [1, 2], [0, 1, 2]], b = best([0, 1, 2, 3, 4, 5, 6].filter(i => P.hand.length - 1 >= sets[i].length - 1 && sets[i].every(k => v[k])), i => sum(sets[i], k => v[k]) - (sets[i].length - 1) * 2.4 + Math.min(junk, sets[i].length - 1) * 2);
    if (b && b[1] >= 3) return c.go(a, { mode: b[0], aims: sets[b[0]].map(k => k === 1 ? t.oid : c.face) });
  }
  const burny = k => ['mburn', 'pburn', 'mzoo'].includes(k), fastFoe = c => M.foeHas(c, fast);
  function sweep(c) {
    if (!field(c)) return; const need = c.hit * 3 >= c.P.life ? 3.5 : 6.5, net = value(c, c.their) - value(c, c.my); let a; if (net >= need) for (const n of ['Supreme Verdict', 'Day of Judgment']) if (a = cast(c, n)) return a;
  }

  // ---------- planeswalkers ----------
  function walkers(c) {
    const { G, P, O } = c; let w, a, t; const go = (x, i, p) => { const y = act(c, x, i); return y && c.go(y, p); }, legalOf = (s, n) => { const l = legal(G, s, c.p, n); return x => l.includes(x.oid); };
    if (w = c.has('Teferi, Hero of Dominaria')) { if (w.counters >= 8 && (a = go(w, 2))) return a; t = top(c.theirs.filter(x => !isLand(x)).filter(legalOf('nonland', w.name)), x => worth(G, x) + (isCreature(G, x) ? 0 : 1), 4.5); if (t && w.counters >= (c.hit * 3 >= P.life ? 3 : 4) && (a = go(w, 1, { target: t.oid }))) return a; return go(w, 0); }
    if (w = c.has('Liliana, the Last Hope')) { if (w.counters >= 7 && (a = go(w, 2))) return a; t = top(targets(c, 'creature', w.name), x => left(G, x) <= 1 ? 10 + worth(G, x) : pow(G, x)); if (!c.their.length && w.counters >= 4 && P.gy.some(x => type(x.name, 'Creature') && worthHand(x.name) >= 7) && (a = go(w, 1))) return a; return go(w, 0, { wilt: t && t.oid }); }
    if (w = c.has('Jace, Telepath Unbound')) { if (w.counters >= 9 && (a = go(w, 2))) return a; t = M.snapFor(c, c.open); if (t && w.counters >= 4 && (M.SNAP[t.name] ?? 2) >= 5 && legal(G, 'fastGy', c.p, w.name).includes(t.oid) && (a = go(w, 1, { target: t.oid }))) return a; const b = top(targets(c, 'creature', w.name), x => pow(G, x)); return go(w, 0, { wilt: b && b.oid }); }
    if (w = c.has('Chandra, Torch of Defiance')) { if (w.counters >= 7 && (a = go(w, 3))) return a; t = top(targets(c, 'creature', w.name).filter(x => left(G, x) <= 4), x => worth(G, x), 4); if (t && w.counters >= 3 && (a = go(w, 2, { target: t.oid }))) return a; if (P.hand.some(x => ['Primeval Titan', 'Scapeshift', 'Dragonlord Atarka'].includes(x.name) && CARDS[x.name].mv > c.open && CARDS[x.name].mv <= c.open + 2) && (a = go(w, 1))) return a; return go(w, 0); }
  }
  const worthHand = n => V[n] ?? 5;

  // ---------- when to cast what ----------
  const once = n => c => !c.has(n) && {}, prize = (c, spec, n, least) => top(c.theirs.filter(x => !isLand(x) && legal(c.G, spec, c.p, n).includes(x.oid)), x => worth(c.G, x), least);
  // What a Phantasmal Image should be.
  const mirror = (c, x) => { const n = x.name, mine = x.ctrl === c.p; if (type(n, 'Legendary') && mine) return 0; const l = { "Thalia's Lieutenant": 2 + c.my.filter(y => subsOf(c.G, y).includes('Human')).length * 1.4, 'Champion of the Parish': 2, 'Mantis Rider': 7, 'Drogskol Captain': 5 + c.my.filter(y => subsOf(c.G, y).includes('Spirit')).length, 'Supreme Phantom': 5 + c.my.filter(y => subsOf(c.G, y).includes('Spirit')).length, 'Reflector Mage': c.their.length ? 6.5 : 2.5, 'Thing in the Ice': 2, "Death's Shadow": 1, 'Spell Queller': 3.5, 'Geist of Saint Traft': 7, 'Gurmag Angler': 6.5, 'Deputy of Detention': c.theirs.some(y => !isLand(y)) ? 6 : 2, 'Kitesail Freebooter': c.O.hand.length ? 5 : 3, 'Primeval Titan': 13, 'Walking Ballista': 0, 'Hangarback Walker': 0, 'Arcbound Ravager': 1.5 }[n]; return l ?? Math.min(12, sum(CARDS[n].pt || [0], v => +v || 0) * .7 + (has(c.G, x, 'flying') ? 1 : 0)); };
  Object.assign(WHEN, {
    'Phantasmal Image': c => c.my.concat(c.their).some(x => !x.faceDown && !x.token && mirror(c, x) >= 4) && {}, 'Reflector Mage': c => (targets(c, 'theirCreature', 'Reflector Mage').length > 0 || c.lands.length >= 4) && {}, 'Deputy of Detention': c => (prize(c, 'theirNonland', 'Deputy of Detention', 3) || c.lands.length >= 4) && {}, 'Detention Sphere': c => prize(c, 'otherSphere', 'Detention Sphere', 4) && {}, 'Kitesail Freebooter': all, 'Militia Bugler': all,
    'Thalia, Guardian of Thraben': once('Thalia, Guardian of Thraben'), 'Teferi, Hero of Dominaria': once('Teferi, Hero of Dominaria'), 'Liliana, the Last Hope': once('Liliana, the Last Hope'), 'Chandra, Torch of Defiance': once('Chandra, Torch of Defiance'), "Jace, Vryn's Prodigy": c => !c.has("Jace, Vryn's Prodigy") && !c.has('Jace, Telepath Unbound') && {}, 'Damping Sphere': once('Damping Sphere'), 'Rest in Peace': once('Rest in Peace'), 'Evolutionary Leap': once('Evolutionary Leap'), 'Hardened Scales': c => c.lands.length <= 5 && {},
    Shriekmaw: c => { const t = top(targets(c, 'shred', 'Shriekmaw'), x => worth(c.G, x), 3); return t ? c.lands.length >= 5 ? {} : worth(c.G, t) >= 4.5 && { v: 'evoke' } : null; }, 'Harmonic Sliver': c => prize(c, 'artOrEnch', 'Harmonic Sliver', 3) && {}, 'Reclamation Sage': c => (prize(c, 'artOrEnch', 'Reclamation Sage', 3) || c.lands.length >= 5) && {}, 'Dragonlord Atarka': all, 'Primeval Titan': all, 'Bloodbraid Elf': all, 'Tireless Tracker': all, 'Ulamog, the Ceaseless Hunger': all, Thragtusk: all, Bloodghast: all, 'Whirler Rogue': all, 'Auriok Champion': all, "Mishra's Bauble": all, 'Welding Jar': all,
    "Death's Shadow": c => 13 - c.P.life >= (c.their.length ? 3 : 2) && {}, 'Faithless Looting': c => c.deck === 'pphoenix' || c.deck === 'pdredge' ? null : c.G.step === 'main2' && c.P.hand.some(x => K.keep(c, x) < 4) && {}, Manamorphose: c => c.deck !== 'pphoenix' && {}, 'Thing in the Ice': all, 'Crackling Drake': all, 'Arclight Phoenix': c => c.lands.length >= 4 && {}, 'Pyromancer Ascension': c => c.count('Pyromancer Ascension') < 2 && c.my.length > 0 && {}, 'Entomber Exarch': c => (c.O.hand.length > 0 || c.P.gy.some(x => type(x.name, 'Creature'))) && {}, 'Ranger of Eos': all, Farseek: all,
    'Mwonvuli Acid-Moss': c => { const l = legal(c.G, 'land', c.p, 'Mwonvuli Acid-Moss'), t = top(c.tlands.filter(x => l.includes(x.oid)), x => worth(c.G, x) + (isBasic(x) ? 0 : 1)); return t && { target: t.oid }; }, Rattlechains: c => c.lands.length >= 3 && c.G.step === 'main2' && {}, 'Selfless Spirit': all, 'Birthing Pod': once('Birthing Pod'), Shriekhorn: c => c.deck === 'pdredge' && {}, 'Animation Module': all,
  });

  // ---------- creatures and permanents with something to do ----------
  function skills(c) {
    const { G, P, O } = c, end = !c.turn && G.step === 'end', main = field(c), m2 = main && G.step === 'main2'; let a, x, t;
    // Walking Ballista: finish the game, or pick off something small.
    for (const b of c.mine.filter(y => y.name === 'Walking Ballista' && !y.faceDown)) {
      const n = b.plus ? b.plus[0] : 0, shot = act(c, b, 1), more = act(c, b, 0); if (shot && legal(G, 'any', c.p, b.name).includes(c.face) && sum(c.mine, y => y.name === b.name && y.plus ? y.plus[0] : 0) >= O.life) return c.go(shot, { target: c.face });
      if (shot && (t = top(targets(c, 'any', b.name).filter(y => left(G, y) <= n && !y.regen), y => worth(G, y) - left(G, y) * 1.1 * (n > 2 ? .8 : 1.2), 1.4))) return c.go(shot, { target: t.oid }); if (more && (end || m2 && !P.hand.some(y => c.acts.some(z => z.k === 'cast' && z.c === y.oid)))) return c.go(more);
    }
    if (end && (x = c.mine.find(y => y.name === 'Hangarback Walker' && !y.tapped && !y.sick)) && (a = act(c, x))) return c.go(a);
    if (end && (x = c.has('Animation Module')) && (a = act(c, x)) && (t = top(c.my.filter(y => y.plus && y.plus[0] > 0), y => worth(G, y)))) return c.go(a, { target: t.oid });
    if (m2 && (x = c.has('Throne of Geth')) && c.mine.filter(y => y.plus && y.plus[0] > 0).length >= 3 && (a = act(c, x)) && c.mine.some(y => ['Welding Jar', 'Memnite', 'Servo Token'].includes(y.name))) return c.go(a);
    if ((end || m2 && c.open >= 3) && P.lib.length > 4 && (a = c.use('Clue Token'))) return a; if ((main || end) && P.lib.length > 5 && (a = c.use("Jace, Vryn's Prodigy"))) return a;
    if (main && P.lib.length > 6 && (a = c.use("Mishra's Bauble", c.me))) return a; if (P.lib.length > 6 && c.deck === 'pdredge' && (main || end) && (a = c.use('Shriekhorn', c.me))) return a;
    if (end && c.lands.length >= 3 && (a = c.use('Moorland Haunt'))) return a;
    // Field of Ruin and its like, for a land worth it.
    t = top(c.tlands.filter(y => legal(G, 'theirNonbasic', c.p, 'Field of Ruin').includes(y.oid) && !waiting(c, y)), y => worth(G, y) + (/^Urza's|Valakut|Nexus|Colonnade|Ravine|Cavern|Gavony/.test(y.name) ? 4 : 0) + (c.lands.length >= 6 ? 2 : 0), 6); if (t && (m2 || end) && c.lands.length >= 4 && (a = c.use('Field of Ruin', t.oid))) return a;
    if (G.step === 'main1' && c.turn && (t = top(c.my.filter(y => !y.sick && !y.tapped && pow(G, y) >= 2 && c.their.some(w => !w.tapped && PM.canBlock(G, w, y))), y => pow(G, y))) && arts(c.mine).filter(y => !y.tapped && y !== t).length >= 2 && (a = c.use('Whirler Rogue', t.oid))) return a;
    // Conflagrate from the graveyard, once the hand is only fuel.
    if (a = blaze(c)) return a;
    if (G.step === 'block' && c.turn && G.combat && (a = rage(c))) return a;
  }
  // Conflagrate: damage for every card discarded. What it would do, best first.
  function blaze(c) {
    const { G, P, O } = c, a = c.get('cast', 'Conflagrate', 'flash'); if (!a || !field(c)) return; const n = P.hand.length, l = legal(G, 'any', c.p, 'Conflagrate'), got = []; let r = n; if (!n) return; if (n >= O.life && l.includes(c.face)) return c.go(a, { x: O.life, target: c.face });
    for (const x of c.their.filter(y => l.includes(y.oid) && !y.regen && worth(G, y) >= 2.4).sort((x, y) => worth(G, y) / left(G, y) - worth(G, x) / left(G, x))) if (left(G, x) <= r) { got.push([x.oid, left(G, x)]); r -= left(G, x); }
    const won = sum(got, ([o]) => worth(G, find(G, o))), used = n - r; if (!(won >= 3.2 + used * .4 || n >= 5 && n * 2 >= O.life) || !l.length) return; const face = l.includes(c.face); if (r && face && (O.life <= 10 || got.length === 0)) got.push([c.face, r]); const x = sum(got, g => g[1]); if (!got.length) return;
    return c.go(a, { x, target: got[0][0], more: got.slice(1).map(g => g[0]), shares: Object.fromEntries(got) });
  }
  // Temur Battle Rage: when it wins the game or a big fight.
  function rage(c) {
    const { G, O } = c, fer = c.my.some(x => pow(G, x) >= 4); if (!c.get('cast', 'Temur Battle Rage')) return; const ok = legal(G, 'creature', c.p, 'Temur Battle Rage'), l = G.combat.att.filter(x => !x.at && find(G, x.a) && ok.includes(x.a)), open = sum(l.filter(x => !x.by.length), x => pow(G, find(G, x.a)));
    for (const x of l) { const y = find(G, x.a), p = pow(G, y), wall = sum(x.by.map(o => find(G, o)).filter(Boolean), z => left(G, z)); if (has(G, y, 'double strike')) continue; const hit = x.by.length ? fer || has(G, y, 'trample') ? Math.max(0, 2 * p - wall) : 0 : 2 * p; if (open - (x.by.length ? 0 : p) + hit >= O.life) return cast(c, 'Temur Battle Rage', { target: y.oid }); }
  }

  // ---------- Phoenix ----------
  const CHAIN = ['Manamorphose', 'Thought Scour', 'Serum Visions', 'Opt', 'Faithless Looting'], SPARE = ['Gut Shot', 'Surgical Extraction', 'Lightning Bolt', 'Izzet Charm', 'Lightning Axe'];
  // What the spells at hand would cost, cheapest first, and whether so many of them can still be cast this turn.
  const price = n => n === 'Gut Shot' || n === 'Surgical Extraction' || n === 'Manamorphose' ? 0 : CARDS[n].mv, bill = c => [...c.P.hand.filter(x => fast(x.name) && (x.name !== 'Manamorphose' || c.open >= 2) && c.acts.some(y => y.k === 'cast' && y.c === x.oid)).map(x => price(x.name)), ...c.P.gy.filter(x => x.name === 'Faithless Looting' && c.acts.some(y => y.k === 'cast' && y.c === x.oid)).map(() => 3)].sort((a, b) => a - b), can = (c, n, off = 0) => { const l = bill(c); return l.length >= n && sum(l.slice(0, n), x => x) + off <= c.open; };
  function phoenix(c) {
    const { G, P } = c; let a; if (!field(c)) return; if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a;
    const m1 = G.step === 'main1', birds = P.gy.filter(x => x.name === 'Arclight Phoenix').length, inHand = P.hand.some(x => x.name === 'Arclight Phoenix'), left3 = 3 - (P.bolts || 0), thing = c.has('Thing in the Ice'), flash = c.get('cast', 'Faithless Looting', 'flash');
    // The third spell of the turn brings the birds back, so the last ones may be spent on anything.
    if (m1 && left3 > 0 && (birds || inHand && P.hand.some(x => x.name === 'Faithless Looting')) && can(c, left3)) {
      if (inHand && (a = c.get('cast', 'Faithless Looting', 'normal'))) return c.go(a); if (inHand && flash && c.open >= 3 && left3 <= 1) return c.go(flash);
      for (const n of CHAIN) if ((n !== 'Faithless Looting' || c.get('cast', n, 'normal')) && (a = go(c, n))) return a; if (birds) for (const n of SPARE) if (a = spare(c, n)) return a; if (flash && left3 <= 1) return c.go(flash);
    }
    const saving = m1 && birds && left3 === 3 && c.lands.length <= 3 && bill(c).length === 2;
    if (!thing && (a = cast(c, 'Thing in the Ice'))) return a; if (c.lands.length >= 4 && (a = cast(c, 'Crackling Drake'))) return a; if (m1 && thing && thing.counters <= 2 && c.my.length && can(c, thing.counters)) for (const n of [...CHAIN, ...SPARE]) if (a = CHAIN.includes(n) ? go(c, n) : spare(c, n)) return a;
    if ((a = c.get('cast', 'Faithless Looting', 'normal')) && P.hand.length > 1) return c.go(a);
    for (const n of ['Serum Visions', 'Opt', 'Thought Scour', 'Manamorphose']) if (!(saving && n !== 'Serum Visions') && !(birds && ['Manamorphose', 'Thought Scour'].includes(n) && P.hand.length < 4) && !(n === 'Manamorphose' && !m1) && (a = go(c, n))) return a;
    if (flash && P.hand.some(x => K.keep(c, x) < 4 || x.name === 'Arclight Phoenix')) return c.go(flash); if (P.lib.length > 10 && c.open >= 4 && c.lands.length >= 4 && (a = cast(c, 'Arclight Phoenix'))) return a;
  }
  const go = (c, n) => c.P.lib.length > 6 && (n !== 'Faithless Looting' || c.P.hand.length > 1) && !(n === 'Manamorphose' && c.open < 2) ? (n === 'Faithless Looting' ? c.get('cast', n, 'normal') && c.go(c.get('cast', n, 'normal')) : cast(c, n, n === 'Thought Scour' ? { target: c.me } : {})) : undefined;
  function spare(c, n) {
    const { G } = c, spec = ['Izzet Charm', 'Lightning Axe'].includes(n) ? 'creature' : 'any'; if (n === 'Surgical Extraction') { const o = grave(c, 0); return o && phy(c, n, { target: o }); } if (n === 'Izzet Charm' && !c.their.length) return cast(c, n, { mode: 2 }); if (n === 'Lightning Axe' && c.P.hand.length < 2) return;
    const t = top(targets(c, spec, n).filter(x => left(G, x) <= (T.FACE[n] || (n === 'Lightning Axe' ? 5 : 2))), x => worth(G, x), 2) || spec === 'any' && legal(G, 'any', c.p, n).includes(c.face) && { oid: c.face } || null; return t && (n === 'Gut Shot' ? phy : cast)(c, n, { target: t.oid, mode: M.HALF[n] });
  }
  // The card in their graveyard that matters most, for Surgical Extraction.
  const PREY = scale("Arclight Phoenix 10; Bloodghast 9; Prized Amalgam 9; Life from the Loam 7; Conflagrate 8; Stinkweed Imp 8; Narcomoeba 5; Golgari Thug 7; Urza's Tower 8; Urza's Mine 8; Urza's Power Plant 8; Scapeshift 9; Primeval Titan 9; Splinter Twin 10; Valakut, the Molten Pinnacle 9; Death's Shadow 7; Thing in the Ice 6; Lightning Bolt 3; Snapcaster Mage 3");
  const grave = (c, least) => { const l = legal(c.G, 'gyNonbasic', c.p, 'Surgical Extraction').map(o => PM.card(c.G, o)).filter(x => x && x.owner === c.o), x = top(l, y => (PREY[y.name] || 1) + (l.filter(z => z.name === y.name).length - 1), least); return x && x.oid; };

  // ---------- Dredge ----------
  const DREDGE = ['Stinkweed Imp', 'Golgari Thug', 'Life from the Loam', 'Darkblast', 'Dakmor Salvage'];
  function dredge(c) {
    const { G, P } = c; let a; if (!field(c)) return; const ready = P.lib.length > 12, dead = P.gy.some(x => DREDGE.includes(x.name)), held = P.hand.some(x => DREDGE.includes(x.name)), big = dead || held, ghast = P.gy.some(x => x.name === 'Bloodghast');
    if (!c.open && (a = K.playLand(c))) return a; if (ready && c.lands.length + handLands(c).length && (a = cast(c, 'Shriekhorn'))) return a;
    if (ready && big) { if (P.hand.length >= 3 && (a = cast(c, 'Cathartic Reunion'))) return a; if (P.hand.length >= 2 && (a = cast(c, 'Tormenting Voice'))) return a; if (a = c.get('cast', 'Faithless Looting', 'normal') || c.get('cast', 'Faithless Looting', 'flash')) return c.go(a); }
    // The land comes after the spells, unless they need its mana, so that it can bring back what they turn over.
    if (P.landPlayed ? 0 : handLands(c).length) { const need = P.hand.concat(P.gy.filter(x => CARDS[x.name].flash)).some(x => ['Cathartic Reunion', 'Tormenting Voice', 'Faithless Looting'].includes(x.name) && !c.acts.some(y => y.k === 'cast' && y.c === x.oid)); if ((need || ghast || !c.open || G.step === 'main2' || true) && (a = K.playLand(c))) return a; } if (a = K.crack(c)) return a;
    if (ready && !big && (a = c.get('cast', 'Faithless Looting', 'normal') || P.hand.length >= 3 && c.get('cast', 'Cathartic Reunion') || P.hand.length >= 2 && c.get('cast', 'Tormenting Voice'))) return c.go(a);
    if (P.gy.filter(x => land(x.name)).length >= 2 && (a = cast(c, 'Life from the Loam'))) return a; if (G.step === 'main2') for (const n of ['Bloodghast', 'Prized Amalgam', 'Narcomoeba', 'Stinkweed Imp', 'Golgari Thug']) if (a = cast(c, n)) return a;
  }

  // ---------- Death's Shadow ----------
  function shadow(c) {
    const { G, P } = c; let a; const wr = P.hand.find(x => x.name === 'Street Wraith'); if (wr && P.life > (c.hit ? Math.max(5, c.hit + 3) : 4) && P.lib.length > 6 && (field(c) || !c.turn && G.step === 'end') && (a = c.use('Street Wraith'))) return a; if (!field(c)) return !c.turn && G.step === 'end' && P.lib.length > 8 ? cast(c, 'Thought Scour', { target: c.me }) : undefined;
    if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a; for (const n of ['Thoughtseize', 'Inquisition of Kozilek']) if (c.O.hand.length && P.life > 4 && (a = cast(c, n, { target: c.face }))) return a;
    if (13 - P.life >= 2 + (c.their.length ? 1 : 0) && (a = cast(c, "Death's Shadow"))) return a; if (a = cast(c, 'Gurmag Angler')) return a; if (P.lib.length > 8 && G.step === 'main1' && !P.hand.some(x => x.name === "Death's Shadow") && (a = cast(c, 'Thought Scour', { target: c.me }))) return a;
  }

  // ---------- Hardened Scales ----------
  function scales(c) {
    const { G, P, O } = c; let a; if (!field(c)) return; const eat = c.has('Arcbound Ravager'); if (a = K.playLand(c)) return a; for (const n of ['Mox Opal', 'Welding Jar', 'Hardened Scales']) if (!(n === 'Mox Opal' && c.has(n)) && (a = cast(c, n))) return a;
    if (c.lands.length < 3 && (a = cast(c, 'Ancient Stirrings'))) return a; for (const n of ['Steel Overseer', 'Arcbound Ravager', 'Arcbound Worker', 'Animation Module']) if (!(n === 'Animation Module' && c.has(n)) && (a = cast(c, n))) return a; if (a = cast(c, 'Ancient Stirrings')) return a;
    const x = Math.floor(c.open / 2), rush = c.has('Hardened Scales') || x >= 2 || c.my.length < 1; if (x >= 1 && rush) for (const n of c.their.some(y => left(G, y) <= x) || O.life <= 6 ? ['Walking Ballista', 'Hangarback Walker'] : ['Hangarback Walker', 'Walking Ballista']) if (a = c.get('cast', n, 'normal')) return c.go(a, { x });
  }

  // ---------- Titanshift ----------
  const VAL = 'Valakut, the Molten Pinnacle', peak = x => CARDS[x.name].subs.includes('Mountain');
  function titan(c) {
    const { P } = c; let a; if (!field(c)) return; const s = c.get('cast', 'Scapeshift') && M.TRICK.mscape(c); if (s && c.name(s) === 'Scapeshift') return s; if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a; if (a = cast(c, 'Primeval Titan')) return a;
    if (!c.held('Primeval Titan') && c.open >= 6 && P.lib.some(x => x.name === 'Primeval Titan') && (a = cast(c, "Summoner's Pact"))) return a; if (a = c.use('Search for Tomorrow')) return a; for (const n of c.lands.length < 6 ? ['Farseek', 'Sakura-Tribe Elder', 'Search for Tomorrow'] : []) if (a = cast(c, n)) return a;
  }
  // Which two lands a Primeval Titan brings.
  function haul(c, cs, max) {
    const vals = cs.filter(x => x.name === VAL), mts = cs.filter(peak), m = c.lands.filter(peak).length, v = c.lands.filter(x => x.name === VAL).length, dmg = (a, b) => Array.from({ length: b }, (_, i) => m + b - 1 >= 5 ? (v + a) * 3 : 0).reduce((s, x) => s + x, 0) + a * (a + v <= 2 ? 1.5 : .4) + b * .5;
    if (!vals.length && !mts.length) return cs.slice().sort((x, y) => (K.LANDS[y.name] || 1) - (K.LANDS[x.name] || 1)).slice(0, max).map(x => x.oid); const b = best([[2, 0], [1, 1], [0, 2], [1, 0], [0, 1]].filter(([x, y]) => x <= vals.length && y <= mts.length && x + y <= max), ([x, y]) => dmg(x, y)); return b ? [...vals.slice(0, b[0][0]), ...mts.slice(0, b[0][1])].map(x => x.oid) : [];
  }

  // ---------- Birthing Pod ----------
  // The best trade: a creature that leaves something behind, for one a step up the ladder.
  function podNow(c) {
    const { G, P } = c, p = c.has('Birthing Pod'), a = p && (act(c, p, 0) || P.life > 5 && act(c, p, 1)); if (!a || !field(c)) return; const cost1 = x => ({ 'Kitchen Finks': x.plus && x.plus[0] < 0 ? 2.5 : -.5, 'Murderous Redcap': x.plus && x.plus[0] < 0 ? 3 : -1, 'Voice of Resurgence': .5, 'Birds of Paradise': 3.2, 'Noble Hierarch': 3.2, 'Eternal Witness': 1.6, 'Ranger of Eos': 1.6, 'Wall of Roots': 2.4, 'Sin Collector': 1.5, 'Entomber Exarch': 1.5, Shriekmaw: 2, 'Viscera Seer': M.pieces(c).p ? 6 : 2.6, 'Melira, Sylvok Outcast': 7 }[x.name] ?? Math.max(2, worth(G, x)));
    let win = null; for (const x of c.my) { const s = { ...M.pieces(c) }; for (const y of new Map(P.lib.filter(z => type(z.name, 'Creature') && CARDS[z.name].mv === mv(x) + 1).map(z => [z.name, z])).values()) { const v = ladder(c, y.name) - cost1(x) - (s.p && s.k && s.o && [...M.PERSIST, ...M.CORE, ...M.OUTLET].includes(x.name) ? 9 : 0); if (v >= 3.2 && (!win || v > win.v)) win = { v, x, y }; } }
    if (win) return c.go(a, { pod: win.x.oid, find: win.y.name });
  }
  const ladder = (c, n) => wish(c, n) + (n === 'Ranger of Eos' ? 1.5 : n === 'Reveillark' ? .5 : 0) - (n === 'Shriekmaw' && !targets(c, 'shred', n).some(x => worth(c.G, x) >= 3) ? 4 : 0) - (n === 'Orzhov Pontiff' || n === 'Harmonic Sliver' || n === "Kataki, War's Wage" ? 1.5 : 0) + (n === 'Murderous Redcap' && c.their.some(x => left(c.G, x) <= 2 && worth(c.G, x) >= 3) ? 2 : 0) + (n === 'Linvala, Keeper of Silence' ? c.their.filter(x => CARDS[x.name].mana).length : 0);
  function podding(c) { let a; if (!field(c)) return; if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a; if (a = !c.has('Birthing Pod') && cast(c, 'Birthing Pod')) return a; return podNow(c); }

  // ---------- Burn, Tron, Spirits ----------
  function burn(c) { const { G, P, O } = c; if (!field(c)) return; let a; if (a = K.playLand(c)) return a; if (O.ouch === G.turn && (a = c.get('cast', 'Skewer the Critics', 'spec')) && legal(G, 'any', c.p, 'Skewer the Critics').includes(c.face)) return c.go(a, { target: c.face }); if (G.step === 'main2' && O.life <= 3 && c.open >= 3 && (a = cast(c, 'Skewer the Critics', { target: c.face }))) return a; }
  function tron(c) { let a; if (!field(c)) return; if (a = K.playLand(c)) return a; if (a = cast(c, 'Ulamog, the Ceaseless Hunger')) return a; const x = Math.floor(c.open / 2); if (G2(c) && x >= 1 && (x >= 3 || c.their.some(y => left(c.G, y) <= x && worth(c.G, y) >= 2.4)) && !c.P.hand.some(y => ['Karn Liberated', 'Wurmcoil Engine', 'Ugin, the Spirit Dragon'].includes(y.name) && CARDS[y.name].mv <= c.open + 1) && (a = c.get('cast', 'Walking Ballista', 'normal'))) return c.go(a, { x }); }
  const G2 = c => c.G.step === 'main2' || c.lands.length >= 4;
  function spirits(c) {
    const { G, P } = c; let a; const end = !c.turn && G.step === 'end'; if (end) { if (P.lib.length > 6 && (a = cast(c, 'Collected Company'))) return a; if (a = cast(c, 'Rattlechains')) return a; if (c.has('Rattlechains')) for (const n of ['Drogskol Captain', 'Supreme Phantom', 'Selfless Spirit', 'Spell Queller', 'Mausoleum Wanderer']) if (a = cast(c, n)) return a; if (c.my.length < 3 && (a = cast(c, 'Spell Queller'))) return a; }
    if (field(c) && G.step === 'main2' && c.open >= 5 && (a = cast(c, 'Spell Queller'))) return a;
  }
  const TRICK = { pphoenix: phoenix, pdredge: dredge, pshadow: shadow, pscales: scales, ptitan: titan, ppod: podding, pburn: burn, ptron: tron, pspirits: spirits };
  function before(c) {
    if (c.top) return; const { G } = c, end = !c.turn && G.step === 'end', main = field(c); let a;
    if (main && (a = walkers(c))) return a; if ((main || end) && (a = smash(c))) return a; if (main && (a = sweep(c) || brutal(c))) return a; if (a = skills(c)) return a; if (c.deck !== 'ppod' && (a = podNow(c))) return a;
    if ((main || end) && (a = c.get('cast', 'Surgical Extraction', 'normal'))) { const o = grave(c, 7); if (o && (a = phy(c, 'Surgical Extraction', { target: o }))) return a; }
    if ((c.O.dumped || 0) >= 3 && c.O.gy.length >= 5 && /dredge|phoenix/.test(c.foe) && (a = c.get('cast', 'Ravenous Trap', 'free'))) return c.go(a, { target: c.face });
    if (c.turn && G.step === 'main2' && c.deck !== 'pdredge' && !c.P.hand.some(x => x.name === 'Conflagrate') === false && c.open >= 5 && (a = c.get('cast', 'Conflagrate', 'normal'))) return c.go(a, { x: Math.floor((c.open - 1) / 2), target: c.face });
    const f = TRICK[c.deck]; return f && f(c);
  }

  // ---------- answers to spells ----------
  function counters(c, t, d) {
    const G = c.G, sid = (spec, n) => legal(G, spec, c.p, n).includes(t.sid), man = d && d.types.includes('Creature'), big = c.my.some(x => pow(G, x) >= 4); return [['Stubborn Denial', !man && (big || !rich(c, 1)) ? 3.5 : 99], ['Ceremonious Rejection', sid('colorlessSpell', 'Ceremonious Rejection') ? 3.5 : 99], ['Izzet Charm', !man && !rich(c, 2) ? 4.5 : 99], ['Disdainful Stroke', sid('bigSpell', 'Disdainful Stroke') ? 3.5 : 99], ['Spell Queller', sid('smallSpell', 'Spell Queller') ? 3.5 : 99], ['Logic Knot', c.P.gy.length + c.open - 2 >= 2 ? 4.5 : 99]];
  }
  const WIPES = ['Supreme Verdict', 'Damnation', 'Wrath of God', 'Day of Judgment', 'Anger of the Gods', 'Pyroclasm', 'Firespout'];
  function answer(c) {
    const { G } = c, t = c.top; if (!t || t.ctrl === c.p) return; let a; const spell = PM.spells(G).includes(t), d = spell && !t.faceDown && CARDS[t.name], x = [t.target, t.two].map(o => typeof o === 'number' && find(G, o)).find(y => y && y.ctrl === c.p); if (G.stack.some(s => s.ctrl === c.p && (s.target === t.sid || x && s.target === x.oid))) return;
    // Mausoleum Wanderer trades itself for a spell that matters.
    if (d && fast(t.name) && (d.mv >= 2 || x && worth(G, x) >= 5) && legal(G, 'burnable', c.p, 'Mausoleum Wanderer').includes(t.sid)) { const w = top(c.my.filter(y => y.name === 'Mausoleum Wanderer'), y => pow(G, y)), v = PM.pilot.fear(c, t); if (w && v >= 5 && !rich(c, Math.max(1, pow(G, w))) && (a = act(c, w))) return c.go(a, { target: t.sid }); }
    if (d && WIPES.includes(t.name) && !/Anger|Pyroclasm|Firespout/.test(t.name) && value(c, c.my) >= 7 && (a = c.use('Selfless Spirit'))) return a;
    if (x && worth(G, x) >= 4) {
      const kill = T.FACE[t.name] || M.KILL.some(k => k[0] === t.name) || /[Dd]estroy/.test(t.text || ''), exile = ['Path to Exile', 'Swords to Plowshares', 'Celestial Purge', 'Oust', 'Condemn', 'Fatal Push'].includes(t.name) && t.name !== 'Fatal Push';
      if (kill && !exile && x.name !== 'Selfless Spirit' && isCreature(G, x) && (a = c.use('Selfless Spirit'))) return a; if (isCreature(G, x) && subsOf(G, x).includes('Spirit') && (a = cast(c, 'Rattlechains'))) { c.mind.shield = x.oid; return a; }
      if (kill && !T.FACE[t.name] && is(x, 'Artifact') && (a = c.use('Welding Jar', x.oid))) return a;
      // A Ballista or Walker about to go gives what it can.
      if (x.name === 'Walking Ballista' && (kill || exile) && (a = act(c, x, 1))) { const y = top(targets(c, 'any', x.name).filter(z => left(G, z) <= x.plus[0]), z => worth(G, z), 2); return c.go(a, { target: y ? y.oid : c.face }); }
    }
  }
  const is = (x, t) => type(x.name, t);

  // ---------- answers to questions ----------
  function choose(c, q, cs, by) {
    const { G, P } = c, m = c.mind.plan || {}, set = o => q.from.includes(o) ? [o] : undefined;
    if (q.why === 'raise' && m.target !== undefined && q.from.includes(m.target)) return [m.target];
    switch (q.why) {
      case 'image': { const x = top(cs, y => mirror(c, y)); return x && mirror(c, x) >= 2 ? [x.oid] : x ? [x.oid] : []; }
      case 'pod': if (cs[0] && cs[0].zone === 'bf') return set(m.pod) || by(x => -worth(G, x), 1); { const x = cs.find(y => y.name === m.find) || top(cs, y => ladder(c, y.name)); return x ? [x.oid] : []; }
      case 'titan': return haul(c, cs, q.max); case 'ranger': { const out = [], v = x => wish(c, x.name) + (x.name === 'Viscera Seer' ? 1.5 : 0); for (const x of cs.slice().sort((a, b) => v(b) - v(a))) if (out.length < q.max && !(out.some(y => y.name === x.name) && cs.some(y => !out.includes(y) && y.name !== x.name))) out.push(x); return out.map(x => x.oid); }
      case 'wilt': { const o = set(m.wilt); if (o) return o; const x = top(cs.filter(y => y.ctrl === c.o), y => pow(G, y)); return x ? [x.oid] : []; } case 'untap': if (q.src === 'Teferi, Hero of Dominaria') return by(x => (x.ctrl === c.p ? 5 : -5) + (type(x.name, 'Basic') ? 0 : .5), q.max).filter(o => find(G, o).ctrl === c.p); return;
      case 'fuel': case 'haunt': return by(x => q.why === 'haunt' ? -(V[x.name] ?? 5) : -K.keep(c, x) + (c.deck === 'pdredge' ? (T.DUMP[x.name] || 0) + (DREDGE.includes(x.name) && !P.gy.some(y => DREDGE.includes(y.name)) ? 4 : 0) - (land(x.name) && c.lands.length + handLands(c).length <= 2 ? 6 : 0) : 0), q.min || 1);
      case 'discard': if (c.deck === 'pdredge' && q.src === 'Faithless Looting') return by(x => (T.DUMP[x.name] || 0) + (DREDGE.includes(x.name) && !P.gy.some(y => DREDGE.includes(y.name)) ? 5 : 0) + (land(x.name) ? c.lands.length + handLands(c).length > 3 ? 4 : -4 : 0) - (['Cathartic Reunion'].includes(x.name) ? 3 : 0), q.min); return;
      case 'proliferate': return cs.filter(x => x.ctrl === c.p).map(x => x.oid); case 'seer': return by(x => (M.PERSIST.includes(x.name) ? 1 : 0) - worth(G, x), 1); case 'ravager': if (q.src === 'Throne of Geth') return by(x => -worth(G, x) - (x.plus ? 6 : 0) - (x.name === 'Throne of Geth' ? 1 : 0), 1); return;
      case 'sanctum': case 'tutor': if (q.src === 'Sanctum of Ugin') return by(x => (x.name.startsWith('Ulamog') ? c.lands.length >= 6 ? 9 : 3 : 0) + CARDS[x.name].mv * .5, 1); if (q.src === "Summoner's Pact") return by(x => x.name === 'Primeval Titan' ? 9 : CARDS[x.name].mv * .2, 1); return;
      case 'dredge': { if (c.deck !== 'pdredge') return; const deep = x => CARDS[x.name].dredge || 0, loam = c.lands.length < 2 && !handLands(c).length && !c.held('Life from the Loam') && P.gy.filter(y => land(y.name)).length > 0; const x = top(cs.filter(y => deep(y) < P.lib.length), y => deep(y) + (loam && y.name === 'Life from the Loam' ? 4 : 0)); return x && P.lib.length > 8 ? [x.oid] : []; }
    }
  }
  function yes(c, q) {
    const { G, P } = c, x = typeof q.about === 'number' && find(G, q.about);
    switch (q.why) {
      case 'shock': if (c.deck !== 'pshadow') return; return P.life > 9 || P.life > 5 && P.hand.some(y => !land(y.name) && CARDS[y.name].mv === c.open + 1);
      case 'sage': return !!x && x.ctrl === c.o; case 'servo': case 'venom': case 'ghast': case 'sanctum': return true; case 'freely': case 'chandra': { const d = q.about !== undefined && PM.card(G, q.about), n = d && d.name; if (!n) return true; if (M.KILL.some(k => k[0] === n && k[1] !== 'any')) return c.their.length > 0; if (['Remand', 'Dispel', 'Negate', 'Stubborn Denial'].includes(n)) return false; return true; }
    }
  }
  // The colors a Manamorphose should make: what the cheap cards in hand still need, blue and red in turn when in doubt.
  function ink(c) { const n = [0, 0, 0, 0, 0]; for (const x of c.P.hand) if (!land(x.name)) for (const ch of CARDS[x.name].cost) { const i = 'WUBRG'.indexOf(ch); if (i >= 0) n[i] += 1 / Math.max(1, CARDS[x.name].mv); } for (let i = 0; i < 5; i++) n[i] -= (c.P.pool[i] || 0) * .8; const last = c.mind.ink2; const k = best([0, 1, 2, 3, 4], j => j === last ? n[j] * .5 : n[j])[0]; c.mind.ink2 = last === undefined ? k : undefined; return k; }
  function mode(c, q) {
    const m = c.mind.plan || {}; if (q.why === 'exarch') { const x = top(c.P.gy.filter(y => type(y.name, 'Creature')), y => V[y.name] ?? 5, 7.5); return x && c.O.hand.length < 2 || !c.O.hand.length ? 0 : 1; } if (q.why === 'counterkind') return 0; if (q.why === 'peek') return 0;
    if (q.why === 'morphose') return ink(c);
    if (q.src === 'Izzet Charm' && m.mode === undefined) return q.can[0] && c.top && c.top.ctrl === c.o ? 0 : q.can[2] ? 2 : q.can.indexOf(true);
  }
  function number(c, q) {
    const m = c.mind.plan || {}; if (q.why === 'share' && m.shares) return Math.max(q.min, Math.min(q.max, m.shares[q.about] ?? q.max)); if (q.src === 'Logic Knot') return q.max; if (q.src === 'Dragonlord Atarka' && q.why === 'share') { const x = find(c.G, q.about); return Math.max(q.min, Math.min(q.max, x && isCreature(c.G, x) ? left(c.G, x) : q.max)); }
    if (['Walking Ballista', 'Hangarback Walker', 'Conflagrate'].includes(q.src) && m.x !== undefined) return Math.max(q.min, Math.min(q.max, m.x));
  }
  const HIT = new Set(list("Reflector Mage; Deputy of Detention; Detention Sphere; Shriekmaw; Harmonic Sliver; Reclamation Sage; Ulamog, the Ceaseless Hunger; Teferi, Hero of Dominaria; Dragonlord Atarka; Field of Ruin; Mwonvuli Acid-Moss"));
  function aim(c, q) {
    const { G } = c, m = c.mind.plan || {}, perm = q.options.filter(x => typeof x === 'number').map(x => find(G, x)).filter(Boolean), foe = perm.filter(x => x.ctrl === c.o), own = perm.filter(x => x.ctrl === c.p), one = (l, f, least) => { const t = top(l, f, least); return t ? t.oid : undefined; };
    if (q.src === 'Conflagrate' && q.why === 'more') { const o = (m.more || []).find(x => q.options.includes(x)); return o ?? (q.options.includes(c.face) ? c.face : undefined); } if (q.src === 'Conflagrate' && m.target !== undefined && q.options.includes(m.target)) return m.target;
    if (q.src === 'Rattlechains') return own.some(x => x.oid === c.mind.shield) ? c.mind.shield : one(own, x => worth(G, x)); if (q.src === 'Spell Queller') { const t = q.options.filter(s => (G.stack.find(x => x.sid === s) || {}).ctrl === c.o); return t[0] ?? q.options[0]; }
    if (q.src === 'Arcbound Worker') return one(own, x => (has(G, x, 'flying') ? 3 : 0) + (x.name === 'Walking Ballista' ? 4 : 0) + worth(G, x) * .3);
    if (HIT.has(q.src) && !(m.target !== undefined && q.options.includes(m.target))) { const v = x => worth(G, x) + (isLand(x) && /^Urza|Valakut/.test(x.name) ? 4 : 0) + (q.src === 'Dragonlord Atarka' && left(G, x) <= 5 && isCreature(G, x) ? 5 : 0); return one(foe, v) ?? one(own, x => -worth(G, x)); }
    if (q.src === 'Chandra, Torch of Defiance' && q.options.includes(c.face)) return c.O.life <= 5 ? c.face : one(foe.filter(x => isCreature(G, x) && left(G, x) <= 5), x => worth(G, x), 5) ?? c.face;
  }
  function lay(c, n, src) { if (n === 'Ancient Ziggurat') return src ? 5 : 6.5; if (['Unclaimed Territory', 'Cavern of Souls'].includes(n) && ['phumans', 'pspirits'].includes(c.deck)) return 6; if (n === 'Moorland Haunt' || n === 'Field of Ruin' || n === 'Sanctum of Ugin') return src >= 2 ? 3 : -1; if (n === 'Ghost Quarter' || n === 'Gavony Township') return src >= 2 ? 2 : -1; if (n === 'Dakmor Salvage') return src ? 1 : 0; }
  function opening(c, q, l) {
    if (q.count >= 3) return; const H = c.P.hand, h = (...a) => a.some(n => H.some(x => x.name === n));
    if (c.deck === 'pdredge') return l >= 1 && l <= 4 && (h('Faithless Looting', 'Shriekhorn') || l >= 2 && h('Cathartic Reunion', 'Tormenting Voice')) && (h(...DREDGE) || q.count > 0 || h('Faithless Looting')); if (c.deck === 'pshadow') return l >= 1 && l <= 4 && H.length >= 5; if (c.deck === 'pphoenix') return l >= 1 && l <= 4 && (l > 1 || H.filter(x => CARDS[x.name].mv === 1 && !land(x.name)).length >= 3);
  }

  const was = { ...PM.pilot }, on = c => c.G.old && c.G.cl, or = f => (c, ...a) => on(c) ? f(c, ...a) : undefined;
  Object.assign(PM.pilot, {
    old: c => on(c) && before(c) || was.old(c), answer: c => on(c) && answer(c) || was.answer(c), moreCounters: (c, t, d) => [...(on(c) ? counters(c, t, d) : []), ...was.moreCounters(c, t, d)], ground: (c, n, src) => or(lay)(c, n, src) ?? was.ground(c, n, src),
    oldChoose: (c, q, cs, by) => or(choose)(c, q, cs, by) || was.oldChoose(c, q, cs, by), oldYes: (c, q) => or(yes)(c, q) ?? was.oldYes(c, q), oldMode: (c, q) => or(mode)(c, q) ?? was.oldMode(c, q), oldNumber: (c, q) => or(number)(c, q) ?? was.oldNumber(c, q), aim: (c, q) => { const x = on(c) ? aim(c, q) : undefined; return x === undefined ? was.aim(c, q) : x; }, opening: (c, q, l) => or(opening)(c, q, l) ?? was.opening(c, q, l),
  });
})(typeof window !== 'undefined' ? window : globalThis);
