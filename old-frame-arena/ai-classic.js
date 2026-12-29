// How the computer plays the Classic Legacy cards and decks. Like ai-alliances.js, it fills the tables of pilot.js and ai.js and adds the plays they lack.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isLand, isBasic, isCreature, legal, kwOf, cost, plan, colorsOf, base } = PM, K = PM.aiKit, T = PM.pilot.tables, { worth, top, best } = K, { V, WHEN } = T;
  const type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land'), sum = (l, f) => l.reduce((s, x) => s + f(x), 0), list = s => s.split('; '), all = () => ({});
  const scale = s => Object.fromEntries(list(s).map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; }));
  // Values for cards that older decks already use stay as they were: only cards without one get one here.
  const add = (t, s) => { for (const [n, v] of Object.entries(scale(s))) if (t[n] === undefined) t[n] = v; };

  // In hand.
  add(V, "Qasali Pridemage 7; Dark Confidant 8.5; Tarmogoyf 9; Knight of the Reliquary 8.5; Thoughtseize 7; Sensei's Divining Top 7.5; Gaddock Teeg 6.5; Krosan Grip 5.5; Tormod's Crypt 4; Engineered Plague 5; Noble Hierarch 7.5; Stoneforge Mystic 8.5; Rhox War Monk 8; Vendilion Clique 8; Brainstorm 7; Umezawa's Jitte 8.5; Sword of Fire and Ice 7.5; Counterbalance 8; Jace, the Mind Sculptor 9; Submerge 5.5; Blue Elemental Blast 5; Spell Pierce 6; Sword of Light and Shadow 6; Wild Nacatl 8; Fireblast 6.5; Lightning Helix 7; Path to Exile 7; Price of Progress 6; Ancient Grudge 5; Pyroclasm 5; Red Elemental Blast 5; Chrome Mox 6; Orim's Chant 5; Ad Nauseam 8; Silence 5; Burning Wish 7.5; Infernal Tutor 7.5; Empty the Warrens 6; Rite of Flame 6.5; Ponder 6.5; Pyroblast 5; Echoing Truth 5.5; Tendrils of Agony 5; Diminishing Returns 5; Grapeshot 4; Deathmark 5; Meltdown 5; Trygon Predator 7; Thopter Foundry 8.5; Ensnaring Bridge 6.5; Sword of the Meek 7; Ethersworn Canonist 6; Meloku the Clouded Mirror 8.5; Sower of Temptation 8.5; Cryptic Command 7.5; Stroke of Genius 6; Back to Basics 7; Propaganda 7; Chalice of the Void 7.5; Powder Keg 6.5; Vedalken Shackles 8.5; Grim Monolith 7; Hydroblast 5; Razormane Masticore 7; Goblin Guide 9; Hellspark Elemental 7.5; Keldon Marauders 7.5; Rift Bolt 7; Sulfuric Vortex 7.5; Magma Jet 6.5; Lava Spike 7; Flame Rift 6.5; Relic of Progenitus 4.5; Smash to Smithereens 5; Scald 6; Anarchy 5; Nimble Mongoose 8; Spell Snare 6; Dispel 5; Pithing Needle 5; Threads of Disloyalty 7; Life from the Loam 8.5; Null Rod 5.5; Engineered Explosives 6; Manabond 8.5; Exploration 7.5; Gamble 7; Crucible of Worlds 7; Zuran Orb 5; Flame Jab 5; Ray of Revelation 4; Aether Vial 8.5; Mogg War Marshal 6; Perish 5; Tin Street Hooligan 5; Warren Weirding 5.5; Coralhelm Commander 8; Cursecatcher 7; Lord of Atlantis 8.5; Merrow Reejerey 8; Silvergill Adept 8; Tireless Tribe 6.5; Breakthrough 7.5; Sphinx of Lost Truths 3; Dread Return 1; Narcomoeba 1; Bridge from Below 0; Ichorid 1; Golgari Grave-Troll 4; Stinkweed Imp 4; Golgari Thug 3.5; Darkblast 3.5; Iona, Shield of Emeria 1; Ancestor's Chosen 1; Angel of Despair 1; Firestorm 5");
  // On the table.
  add(K.WORTH, "Dark Confidant 7; Tarmogoyf 6; Knight of the Reliquary 7; Sensei's Divining Top 5; Counterbalance 8; Jace, the Mind Sculptor 9.5; Noble Hierarch 4; Stoneforge Mystic 4.5; Umezawa's Jitte 9; Sword of Fire and Ice 8.5; Sword of Light and Shadow 7; Sword of the Meek 4; Thopter Foundry 7.5; Vedalken Shackles 8.5; Chalice of the Void 6.5; Propaganda 6; Back to Basics 7; Powder Keg 5; Ensnaring Bridge 7; Trygon Predator 6; Qasali Pridemage 4; Gaddock Teeg 5; Ethersworn Canonist 5; Meloku the Clouded Mirror 9; Sower of Temptation 7; Rhox War Monk 7; Vendilion Clique 6; Aether Vial 7; Lord of Atlantis 7; Merrow Reejerey 7; Coralhelm Commander 6; Silvergill Adept 3; Cursecatcher 3; Goblin Guide 5; Keldon Marauders 3; Hellspark Elemental 2; Manabond 7; Exploration 5; Crucible of Worlds 7; Zuran Orb 4; Chrome Mox 4; Grim Monolith 4; Null Rod 5; Pithing Needle 4; Threads of Disloyalty 6; Engineered Explosives 5; Putrid Imp 4; Tireless Tribe 3; Narcomoeba 2; Ichorid 3; Razormane Masticore 7; Scald 6; Relic of Progenitus 3; Iona, Shield of Emeria 12; Mogg War Marshal 1");
  add(K.LANDS, "Horizon Canopy 4; Seat of the Synod 3; Academy Ruins 5; The Tabernacle at Pendrell Vale 8; Glacial Chasm 5; Ghost Quarter 2; Tranquil Thicket 2; Mutavault 6");
  add(T.FEAR, "Jace, the Mind Sculptor 10; Counterbalance 9; Ad Nauseam 10; Burning Wish 7; Infernal Tutor 7; Empty the Warrens 8; Tendrils of Agony 9; Diminishing Returns 8; Life from the Loam 7; Manabond 8.5; Exploration 6; Gamble 6; Breakthrough 7; Careful Study 6.5; Dread Return 9; Thoughtseize 5; Path to Exile 5; Lightning Helix 5; Price of Progress 6; Fireblast 7; Umezawa's Jitte 9; Sower of Temptation 8; Threads of Disloyalty 7; Aether Vial 8; Brainstorm 3; Ponder 3; Dark Ritual 5; Rite of Flame 5; Silence 5; Orim's Chant 5; Krosan Grip 6; Standstill 7; Stoneforge Mystic 7; Thopter Foundry 8; Firestorm 7");
  T.HURT.push(['Lightning Helix', 3], ['Rift Bolt', 3], ['Magma Jet', 2], ['Flame Jab', 1], ['Flame Jab', 1, 'retrace'], ['Darkblast', 1]);
  Object.assign(T.FACE, { 'Lightning Helix': 3, 'Rift Bolt': 3, 'Magma Jet': 2, 'Flame Jab': 1, 'Lava Spike': 3, 'Barbarian Ring': 2 });
  T.AIMED.unshift(['Submerge', 'creature', 'free', 5]); T.AIMED.push(['Path to Exile', 'creature', 'normal', 5], ['Deathmark', 'verdant', 'normal', 4.5], ['Warren Weirding', 'player', 'normal', 99], ['Echoing Truth', 'nonland', 'normal', 7]);
  for (const n of list("Lightning Helix; Rift Bolt; Magma Jet; Flame Jab; Lava Spike; Flame Rift; Price of Progress; Darkblast; Submerge; Path to Exile; Deathmark; Echoing Truth; Spell Snare; Spell Pierce; Dispel; Cryptic Command; Krosan Grip; Ancient Grudge; Smash to Smithereens; Silence; Fireblast; Dread Return; Ad Nauseam; Burning Wish; Infernal Tutor; Empty the Warrens; Tendrils of Agony; Diminishing Returns; Grapeshot; Rite of Flame; Firestorm; Bridge from Below; Narcomoeba; Life from the Loam; Stifle; Force of Will")) T.NOT.add(n);
  for (const n of list("Chrome Mox; Grim Monolith; Counterbalance; Threads of Disloyalty; Chalice of the Void; Engineered Explosives; Umezawa's Jitte; Relic of Progenitus; Tormod's Crypt; Exploration")) if (n !== 'Counterbalance') T.TWICE.add(n);
  Object.assign(T.HOLD, { 'Cryptic Command': 4 }); Object.assign(T.MEN, { Mutavault: 1 });
  for (const [n, v] of Object.entries(scale("Chrome Mox 10; Grim Monolith 8; Aether Vial 6; Noble Hierarch 5; Wild Nacatl 3; Sensei's Divining Top 3; Manabond 6; Exploration 6; Lord of Atlantis 1; Ponder 1; Goblin Guide 4; Null Rod 1"))) T.FIRST[n] = v;
  Object.assign(T.DUMP, { Ichorid: 7, 'Bridge from Below': 9, 'Golgari Grave-Troll': 9, 'Stinkweed Imp': 8, 'Golgari Thug': 7, 'Dread Return': 6, Narcomoeba: 3, Darkblast: 5, 'Sphinx of Lost Truths': 5, 'Iona, Shield of Emeria': 6, "Ancestor's Chosen": 6, 'Angel of Despair': 6, 'Cabal Therapy': 1, 'Sword of the Meek': 1 });
  Object.assign(T.WANT, Object.fromEntries(Object.entries({
    clrock: 'Dark Confidant; Tarmogoyf', clbant: "Umezawa's Jitte; Sword of Fire and Ice; Sword of Light and Shadow; Jace, the Mind Sculptor", clzoo: "Umezawa's Jitte", clthopter: "Umezawa's Jitte; Sword of the Meek; Thopter Foundry; Jace, the Mind Sculptor; Counterbalance",
    clmonoblue: 'Force of Will; Counterspell; Fact or Fiction; Cryptic Command; Impulse', cllands: 'Life from the Loam; Manabond; Exploration; Crucible of Worlds; Maze of Ith; Wasteland', clgoblins: 'Goblin Warchief; Goblin Piledriver', clmerfolk: 'Lord of Atlantis; Merrow Reejerey', cldredge: 'Golgari Grave-Troll; Stinkweed Imp',
  }).map(([k, s]) => [k, list(s)])));
  Object.assign(K.wantLands, { clzoo: 3, clburn: 3, clthreshold: 3, cltes: 2, cldredge: 2, clmerfolk: 4, clgoblins: 4, clrock: 4, clbant: 4, clthopter: 5, clmonoblue: 6, cllands: 99 });

  const field = c => c.turn && c.G.step.startsWith('main'), value = (c, l) => sum(l, x => worth(c.G, x)), left = (G, x) => pt(G, x)[1] - x.damage, can = (c, s) => !!plan(c.G, c.p, cost(s)), rich = (c, n) => !!plan(c.G, c.o, cost(String(n))), waiting = (c, x) => c.G.stack.some(s => s.target === x.oid);
  const nonbasic = l => l.filter(x => isLand(x) && !isBasic(x)), walkers = l => l.filter(x => type(x.name, 'Planeswalker')), act = (c, x, i, k = 'abil') => c.acts.find(a => a.k === k && a.c === x.oid && (i === undefined || a.i === i)), foeList = c => (PM.DECKS[c.foe] || { main: [] }).main, share = (c, f) => sum(foeList(c), ([n, q]) => f(n) ? q : 0);
  const prey = (c, spec, n, least) => { const l = legal(c.G, spec, c.p, n), t = top(c.their.filter(x => l.includes(x.oid) && !waiting(c, x)), x => worth(c.G, x) - (x.token ? 1.5 : 0), least); return t && { target: t.oid }; }, storming = c => c.foe === 'cltes';

  // ---------- when to cast what ----------
  const chaliceFor = c => { const n = [0, 0, 0]; for (const [x, q] of foeList(c)) if (!land(x) && CARDS[x].mv < 3) n[CARDS[x].mv] += q; for (const [x, q] of PM.DECKS[c.deck].main) if (!land(x) && CARDS[x].mv < 3 && x !== 'Chalice of the Void') n[CARDS[x].mv] -= q * 1.2; const b = best([0, 1, 2].filter(x => !c.mine.some(y => y.name === 'Chalice of the Void' && y.counters === x) && 2 * x <= c.open), x => n[x] - (x === 0 ? 4 : 0)); return b && b[1] >= 5 ? b[0] : null; };
  const boom = (c, n) => value(c, c.theirs.filter(x => !isLand(x) && base(x).mv === n)) - value(c, c.mine.filter(x => !isLand(x) && base(x).mv === n && x.name !== 'Engineered Explosives'));
  const poor = c => c.P.hand.filter(x => land(x.name) || K.keep(c, x) < 5).length, shuffler = c => c.lands.some(x => CARDS[x.name].fetch);
  Object.assign(WHEN, {
    Thoughtseize: c => c.O.hand.length > 0 && c.P.life > 4 && { target: c.face }, 'Dark Confidant': c => c.count('Dark Confidant') < 2 && c.P.life > (c.has('Dark Confidant') ? 12 : 7) && {}, 'Vendilion Clique': c => !c.has('Vendilion Clique') && (c.turn ? c.G.step === 'main2' && c.lands.length >= 3 && !c.P.hand.some(x => T.HOLD[x.name]) : true) && { target: c.face }, 'Gaddock Teeg': c => !c.has('Gaddock Teeg') && {}, 'Ethersworn Canonist': c => !c.has('Ethersworn Canonist') && {},
    Brainstorm: c => c.G.step === 'main2' && (c.lands.length >= 2 || !c.P.hand.some(x => land(x.name))) && (shuffler(c) || poor(c) >= 2 || c.P.hand.length <= 3) && {}, Ponder: c => c.P.lib.length > 4 && {}, Counterbalance: c => !c.has('Counterbalance') && {}, "Sensei's Divining Top": c => !c.has("Sensei's Divining Top") && {}, 'Jace, the Mind Sculptor': c => !c.has('Jace, the Mind Sculptor') && {},
    "Umezawa's Jitte": c => !c.has("Umezawa's Jitte") && (c.my.length || c.lands.length >= 4) && {}, 'Sword of Fire and Ice': c => !!c.my.length && {}, 'Sword of Light and Shadow': c => !!c.my.length && {}, 'Sword of the Meek': c => (c.has('Thopter Foundry') || c.lands.length >= 5) && {}, 'Thopter Foundry': all,
    'Ensnaring Bridge': c => !c.has('Ensnaring Bridge') && sum(c.their, x => Math.max(0, pt(c.G, x)[0])) > sum(c.my, x => Math.max(0, pt(c.G, x)[0])) && c.P.hand.length <= 4 && {}, 'Chalice of the Void': c => { const x = chaliceFor(c); return x !== null && { x }; }, Propaganda: c => c.count('Propaganda') < 2 && {}, 'Grim Monolith': all, 'Chrome Mox': c => c.P.hand.filter(x => !land(x.name) && !type(x.name, 'Artifact')).length >= 3 && {},
    'Sower of Temptation': c => prey(c, 'creature', 'Sower of Temptation', 4), 'Threads of Disloyalty': c => { const l = legal(c.G, 'creature', c.p, 'Threads of Disloyalty'), t = top(c.their.filter(x => base(x).mv <= 2 && !x.token && l.includes(x.oid)), x => worth(c.G, x), 4); return t && { target: t.oid }; }, 'Null Rod': c => !c.has('Null Rod') && c.theirs.filter(x => type(x.name, 'Artifact')).length >= 1 && {},
    'Pithing Needle': c => !c.has('Pithing Needle') && !!needle(c) && {}, 'Engineered Explosives': c => { const b = best([0, 1, 2, 3], x => boom(c, x)); return b && b[1] >= 4 && {}; }, Meltdown: c => { const b = best([0, 1, 2, 3].filter(x => can(c, x + 'R')), x => value(c, c.theirs.filter(y => type(y.name, 'Artifact') && base(y).mv <= x)) - value(c, c.mine.filter(y => type(y.name, 'Artifact') && base(y).mv <= x))); return b && b[1] >= 5 && { x: b[0] }; },
    'Relic of Progenitus': all, Scald: c => c.tlands.filter(x => PM.RULES.landSubs(c.G, x).includes('Island')).length >= 1 && {}, 'Hellspark Elemental': c => c.G.step === 'main1' && {}, 'Razormane Masticore': c => c.P.hand.length >= 2 && {}, 'Tarmogoyf': all, 'Nimble Mongoose': all, Breakthrough: c => false, 'Careful Study': c => c.deck !== 'cldredge' && {}, 'Tin Street Hooligan': all, 'Crucible of Worlds': all, Manabond: c => !c.has('Manabond') && {}, Exploration: c => c.count('Exploration') < 2 && {}, 'Zuran Orb': c => c.lands.length >= 3 && {}, Gamble: c => c.P.hand.length >= 2 && {},
    'Silvergill Adept': all, 'Trygon Predator': all, 'Coralhelm Commander': all,
  });
  // Opposing cards worth turning off with Pithing Needle: on the table first, then what their deck is known for.
  const PIN = scale("Jace, the Mind Sculptor 10; Umezawa's Jitte 9; Vedalken Shackles 9; Thopter Foundry 9; Aether Vial 8; Sensei's Divining Top 8; Engineered Explosives 6; Goblin Sharpshooter 7; Grim Lavamancer 6; Knight of the Reliquary 6; Mutavault 5; Wasteland 5; Maze of Ith 7; Rishadan Port 6; Cephalid Coliseum 6; Putrid Imp 6; Lion's Eye Diamond 0; Stoneforge Mystic 5; Powder Keg 5; Meloku the Clouded Mirror 6; Pernicious Deed 7");
  function needle(c) { const t = top(c.theirs.filter(x => PIN[x.name]), x => PIN[x.name] + 2, 7); if (t) return t.name; const b = best(foeList(c).filter(([n]) => PIN[n]), ([n, q]) => PIN[n] * Math.sqrt(q)); return b && b[1] >= 9 ? b[0][0] : null; }

  // ---------- plays with the cards of this format ----------
  function before(c) {
    const { G } = c, step = G.step, main = field(c), end = !c.turn && step === 'end', quiet = !c.top; let a, t;
    if (a = jitte(c)) return a; if (!quiet) return;
    // Burn that finishes a planeswalker.
    if (main && (t = top(walkers(c.theirs), x => worth(G, x)))) for (const n of ['Lightning Bolt', 'Chain Lightning', 'Lightning Helix', 'Rift Bolt', 'Magma Jet', 'Grim Lavamancer', 'Fireblast']) if ((T.FACE[n] || 0) >= t.counters && legal(G, 'any', c.p, n).includes(t.oid)) { a = n === 'Grim Lavamancer' ? c.use(n, t.oid) : c.cast(n, t.oid, n === 'Fireblast' ? 'free' : 'normal'); if (a) return a; }
    if (main && c.P.hand.filter(x => land(x.name)).length >= 2 && (a = c.cast('Mox Diamond'))) return a;
    if ((main || end) && (a = smash(c))) return a;
    if (main || end) {
      // A graveyard deck loses its graveyard once there is something in it.
      const g = c.O.gy, juice = sum(g, x => ({ 'Life from the Loam': 9, 'Bridge from Below': 5, Ichorid: 4, 'Golgari Grave-Troll': 5, 'Stinkweed Imp': 4, 'Golgari Thug': 4, 'Sword of the Meek': 5, 'Dread Return': 3, 'Cabal Therapy': 2 }[x.name] || 0)) + (c.their.some(x => x.name === 'Tarmogoyf' || x.name === 'Knight of the Reliquary') ? Math.min(3, g.length / 2) : 0);
      if (juice >= 9) { if (a = c.use("Tormod's Crypt", c.face)) return a; if (!c.has('Tarmogoyf') && (a = c.use('Relic of Progenitus', undefined, 1))) return a; } if (g.length && (end || step === 'main2') && (a = c.use('Relic of Progenitus', c.face, 0))) return a;
      // Vedalken Shackles, Knight of the Reliquary, Stoneforge Mystic, Meloku and the Thopters.
      if (c.has('Vedalken Shackles') && !c.has('Vedalken Shackles').tapped && (t = prey(c, 'shackled', 'Vedalken Shackles', 3)) && (a = c.use('Vedalken Shackles', t.target))) return a;
      if ((end || step === 'main1') && (a = c.get('abil', 'Knight of the Reliquary')) && c.P.lib.some(x => land(x.name)) && !(main && c.my.length === 1 && !c.their.length)) return c.go(a);
      if (c.P.hand.some(x => CARDS[x.name].subs.includes('Equipment')) && (a = c.use('Stoneforge Mystic'))) return a;
      const e = c.get('abil', 'Engineered Explosives'), x = c.has('Engineered Explosives'); if (e && x && boom(c, x.counters) >= 4) return c.go(e);
      if ((end || step === 'main2') && c.lands.length >= 5 && (a = c.get('abil', 'Meloku the Clouded Mirror')) && c.lands.some(y => y.tapped) && c.open > (end ? 0 : 3)) return c.go(a);
      if (a = c.get('abil', 'Thopter Foundry')) { const s = c.has('Sword of the Meek'); if (s && (end || step === 'main2' || c.P.life <= c.hit + 3) && !(main && c.P.hand.some(y => T.HOLD[y.name]) && c.open <= 2)) { c.go(a, { sac: s.oid }); return a; } }
      if (end && c.O.hand.length !== undefined && (a = c.cast('Vendilion Clique', c.face))) return c.has('Vendilion Clique') ? undefined : a;
      if (end && c.P.lib.length > 4 && c.mind.stormed !== G.turn && (a = c.cast('Brainstorm'))) { c.mind.stormed = G.turn; return a; } if (end && c.open >= 6 && c.P.lib.length > 12 && (a = c.get('cast', 'Stroke of Genius'))) return c.go(a, { target: c.me, x: c.open - 3 });
      if ((a = c.get('abil', 'Academy Ruins')) && (step === 'main2' || end) && c.open >= 4) { t = top(c.P.gy.filter(y => type(y.name, 'Artifact')), y => K.WORTH[y.name] || 1, 5); if (t) return c.go(a, { target: t.oid }); }
      if (c.has('Grim Monolith') && c.has('Grim Monolith').tapped && end && c.open >= 4 && c.lands.length >= 6 && (a = c.use('Grim Monolith'))) return a;
    }
    if (!c.turn && step === 'attack' && G.combat) { t = G.combat.att.map(x => find(G, x.a)).find(x => x && CARDS[x.name].types.includes('Legendary') && legal(G, 'hero', c.p, 'Karakas').includes(x.oid)); if (t && (a = c.use('Karakas', t.oid))) return a; }
    // Sensei's Divining Top: once in each turn when the mana is spare.
    const sdt = c.has("Sensei's Divining Top"); if (sdt && !sdt.tapped && c.mind.top !== G.turn && c.P.lib.length > 3 && (c.turn && step === 'upkeep' || end || main && step === 'main2') && (c.turn && step === 'upkeep' ? c.lands.length >= 4 || c.open >= 2 && drawnLands(c) < 4 : true) && (a = act(c, sdt, 0))) { c.mind.top = G.turn; return c.go(a); }
    if (main) return jace(c) || gear(c) || level(c) || vial(c) || (step === 'main2' && c.lands.length >= 6 && c.P.hand.length <= 1 && c.use('Horizon Canopy')) || undefined;
    if (end || !c.turn && step === 'attack') return vial(c);
  }
  const drawnLands = c => c.lands.length + c.P.hand.filter(x => land(x.name)).length;
  // Artifact and enchantment removal the older formats don't have.
  function smash(c) {
    const l = c.theirs.filter(x => !x.faceDown && !isLand(x) && (type(x.name, 'Enchantment') || type(x.name, 'Artifact')) && !waiting(c, x)); if (!l.length) return;
    for (const [n, spec, v, least] of [['Ancient Grudge', 'artifact', 'flash', 3], ['Ancient Grudge', 'artifact', 'normal', 4], ['Smash to Smithereens', 'artifact', 'normal', 3.5], ['Krosan Grip', 'artOrEnch', 'normal', 5], ['Qasali Pridemage', 'artOrEnch', 'use', 6]]) { const ok = legal(c.G, spec, c.p, n), t = top(l.filter(x => ok.includes(x.oid)), x => worth(c.G, x), least), a = t && (v === 'use' ? c.use(n, t.oid) : c.cast(n, t.oid, v)); if (a) return a; }
    if (c.get('cast', 'Tin Street Hooligan', 'tint')) { const ok = legal(c.G, 'artifact', c.p, 'Tin Street Hooligan'), t = top(l.filter(x => ok.includes(x.oid)), x => worth(c.G, x), 3); if (t) return c.cast('Tin Street Hooligan', t.oid, 'tint'); }
  }
  // Umezawa's Jitte: kill small creatures, win the fight, or finish the player.
  function jitte(c) {
    const { G } = c, j = c.mine.find(x => x.name === "Umezawa's Jitte" && x.counters > 0); if (!j || !act(c, j)) return; const go = (i, p) => { const a = act(c, j, i); return a && c.go(a, p); };
    const l = legal(G, 'creature', c.p, j.name), t = top(c.their.filter(x => l.includes(x.oid) && left(G, x) > 0 && left(G, x) <= j.counters && !x.regen), x => worth(G, x), 2.5); if (t && !c.top) return go(2, { target: t.oid });
    if (c.top && c.top.ctrl === c.o && c.top.target === j.oid) { const k = top(c.their.filter(x => l.includes(x.oid) && left(G, x) <= j.counters), x => worth(G, x)); return k ? go(2, { target: k.oid }) : go(3); }
    if (G.step === 'block' && G.combat && !c.top) { const w = find(G, j.on), f = w && G.combat.att.find(x => x.a === w.oid || x.by.includes(w.oid)); if (f) { const foe = (f.a === w.oid ? f.by : [f.a]).map(o => find(G, o)).filter(Boolean), hit = sum(foe, x => Math.max(0, pt(G, x)[0])), me = left(G, w); if (foe.length && (hit >= me && hit < me + 2 * j.counters || foe.some(x => left(G, x) > pt(G, w)[0] && left(G, x) <= pt(G, w)[0] + 2 * j.counters))) return go(1); if (c.turn && !foe.length && !f.at && c.O.life <= pt(G, w)[0] + 2 * j.counters && c.O.life > pt(G, w)[0]) return go(1); } if (!c.turn && c.P.life <= sum(G.combat.att.filter(x => !x.by.length), x => Math.max(0, pt(G, find(G, x.a) || w || j) ? pt(G, find(G, x.a) || w || j)[0] : 0))) return go(3); }
  }
  // Move equipment to the creature that uses it best.
  function gear(c) {
    if (c.G.step !== 'main1') return; const { G } = c, fit = c.my.filter(x => !x.faceDown); if (!fit.length) return;
    const score = x => (x.sick && !kwOf(G, x).includes('haste') || x.tapped ? -6 : 0) + (kwOf(G, x).includes('flying') || !c.their.some(y => !y.tapped && PM.canBlock(G, y, x)) ? 5 : 0) + Math.min(4, pt(G, x)[1]) + (['Dark Confidant', 'Noble Hierarch', 'Goblin Lackey'].includes(x.name) ? -2 : 0) - (isLand(x) ? 3 : 0);
    for (const n of ["Umezawa's Jitte", 'Sword of Fire and Ice', 'Sword of Light and Shadow']) for (const j of c.mine.filter(x => x.name === n)) { const a = act(c, j, 0), ok = legal(G, 'myCreature', c.p, n), b = a && top(fit.filter(x => ok.includes(x.oid)), score, -2), on = find(G, j.on); if (b && b !== on && (!on || score(b) >= score(on) + 4)) return c.go(a, { target: b.oid }); }
  }
  function level(c) { const l = c.mine.filter(x => x.name === 'Coralhelm Commander' && x.counters < 4).sort((a, b) => b.counters - a.counters); const x = l[0]; if (!x || c.G.step !== 'main1' && c.P.hand.some(y => !land(y.name) && CARDS[y.name].mv <= c.open && !T.NOT.has(y.name))) return; const need = (x.counters < 2 ? 2 : 4) - x.counters; if (c.open < Math.min(need, 1)) return; if (c.G.step === 'main1' && c.open < need) return; const a = act(c, x); return a && c.go(a); }
  // Aether Vial puts a creature in when one fits: before our attack if that helps, otherwise in their turn.
  function vial(c) {
    const v = c.mine.find(x => x.name === 'Aether Vial' && !x.tapped), a = v && act(c, v); if (!a) return; const l = c.P.hand.filter(x => type(x.name, 'Creature') && CARDS[x.name].mv === v.counters); if (!l.length) return;
    const now = l.some(x => ['Goblin Warchief', 'Lord of Atlantis', 'Merrow Reejerey', 'Goblin Matron', 'Goblin Ringleader', 'Silvergill Adept', 'Coralhelm Commander', 'Goblin Piledriver'].includes(x.name)); return !c.turn || now || c.G.step === 'main2' ? c.go(a) : undefined;
  }
  // Jace: win with him, get rid of a threat, protect him, or draw.
  function jace(c) {
    const j = c.has('Jace, the Mind Sculptor'); if (!j || !act(c, j)) return; const { G } = c, go = (i, t) => { const a = act(c, j, i); return a && c.go(a, { target: t }); }; if (j.counters >= 12) return go(3, c.face);
    const threats = c.their.filter(x => pt(G, x)[0] > 0), walls = c.my.length, l = legal(G, 'creature', c.p, j.name), t = top(threats.filter(x => l.includes(x.oid)), x => worth(G, x) + (x.token ? 3 : 0), 3.5);
    if (t && j.counters > 1 && threats.length <= walls + 1 && (c.lands.length - c.open < 5 || threats.length === 1)) { const a = go(2, t.oid); if (a) return a; }
    if (threats.length > walls && sum(threats, x => pt(G, x)[0]) >= j.counters && j.counters + 2 > sum(threats, x => pt(G, x)[0])) return go(0, c.face); if (c.G.step === 'main2' && !c.P.hand.length || c.P.lib.length < 8) return go(0, c.face); return go(1) || go(0, c.face);
  }

  // ---------- answers to spells ----------
  function counters(c, t, d) { if (t.faceDown || !d) return []; const quick = d.types.includes('Instant') && t.card, taxed = !rich(c, 2), mode = c.their.length ? 0 : 0; return [['Dispel', quick ? 3.5 : 99], ['Spell Snare', t.mv === 2 ? 3.4 : 99], ['Spell Pierce', !d.types.includes('Creature') && taxed ? 3.5 : 99], ['Cryptic Command', 5 + mode]]; }
  function answer(c) {
    const { G } = c, t = c.top; if (!t || t.ctrl !== c.o) return; let a = jitte(c); if (a) return a; const spell = PM.spells(G).includes(t), d = CARDS[t.name];
    if (!spell) { if (['Tendrils of Agony', 'Empty the Warrens', 'Grapeshot'].includes(t.name) && legal(G, 'ability', c.p, 'Stifle').includes(t.sid) && (a = c.cast('Stifle', t.sid))) return a; if (["Tormod's Crypt", 'Relic of Progenitus'].includes(t.name)) return; }
    if (spell && !t.faceDown && (d.types.includes('Instant') || d.types.includes('Sorcery')) && !rich(c, 1) && PM.pilot.fear(c, t) >= 4 && legal(G, 'instOrSorc', c.p, 'Cursecatcher').includes(t.sid) && !G.stack.some(s => s.ctrl === c.p && s.target === t.sid) && (a = c.use('Cursecatcher', t.sid))) return a;
    // A dying Thopter Foundry or Sword still makes one more Thopter.
    const x = typeof t.target === 'number' && find(G, t.target); if (x && x.ctrl === c.p && type(x.name, 'Artifact') && !x.token && (a = c.get('abil', 'Thopter Foundry'))) return c.go(a, { sac: x.oid });
    if (x && x.ctrl === c.p && x.name === "Sensei's Divining Top" && (a = act(c, x, 1))) return c.go(a);
  }
  // While something of ours waits to resolve: Counterbalance looks for a match, and Lion's Eye Diamond gives its mana.
  function own(c) {
    const { G } = c, t = c.top; let a;
    if (t.trig && t.name === 'Counterbalance') {
      const s = G.stack.find(x => x.sid === t.about), sdt = c.has("Sensei's Divining Top"), x = c.P.lib[0]; if (!s || !sdt || sdt.tapped || x && x.known && CARDS[x.name].mv === s.mv) return;
      if (c.mind.peek !== s.sid && (a = act(c, sdt, 0))) { c.mind.peek = s.sid; return c.go(a, { mv: s.mv }); } if (s.mv === 1 && (a = act(c, sdt, 1))) return c.go(a);
    }
    if (c.deck === 'cltes' && t.card && ['Burning Wish', 'Infernal Tutor'].includes(t.name) && c.mind.storm && c.mind.storm.crack && (a = c.use("Lion's Eye Diamond"))) return a;
  }

  // ---------- The Epic Storm ----------
  // Look for a way to win this turn. Mana is black, red or free to choose (lands and Lotus Petals); every spell adds one to the storm.
  const WISH = { 'Tendrils of Agony': 1, 'Empty the Warrens': 1, 'Diminishing Returns': 1 }, COST = { 'Dark Ritual': [1, 0, 0], 'Rite of Flame': [0, 1, 0], 'Burning Wish': [0, 1, 1], 'Infernal Tutor': [1, 0, 1], 'Ad Nauseam': [2, 0, 3], 'Empty the Warrens': [0, 1, 3], 'Tendrils of Agony': [2, 0, 2], 'Diminishing Returns': [0, 0, 4] };
  function storm(c, spare = 0) {
    const { G, P, O } = c, hand = {}; for (const x of P.hand) hand[x.name] = (hand[x.name] || 0) + 1; const lib = new Set(P.lib.map(x => x.name)), side = new Set((P.side || []).map(x => x.name)), gyRite = sum(G.p, q => q.gy.filter(x => x.name === 'Rite of Flame').length);
    // A land still to be played counts as mana.
    const drop = !P.landPlayed && P.hand.some(x => land(x.name)) ? 1 : 0, start = { b: P.pool[2], r: P.pool[3], f: c.lands.filter(x => !x.tapped).length + drop + P.pool[0] + P.pool[1] + P.pool[4] + P.pool[5] + c.count('Lotus Petal') + c.mine.filter(x => x.name === 'Chrome Mox' && !x.tapped && x.link).length - spare, s: G.casts || 0, l: c.count("Lion's Eye Diamond"), h: hand, x: gyRite, seq: [] };
    if (start.f < 0) return null; const pay = (m, [b, r, g]) => { let { b: B, r: R, f } = m; B -= b; if (B < 0) { f += B; B = 0; } R -= r; if (R < 0) { f += R; R = 0; } if (f < 0) return null; let q = Math.min(R, g); R -= q; g -= q; q = Math.min(B, g); B -= q; g -= q; f -= g; return f < 0 ? null : { b: B, r: R, f }; };
    let win = null, n = 0; const seen = new Set(), hurry = c.hit >= P.life && c.their.length, early = G.turn <= 4, need = hurry ? 2 : G.turn <= 3 ? 6 : G.turn <= 6 ? 8 : 10, take = (v, seq) => { v -= seq.length * .1; if (!win || v > win.v) win = { v, seq }; };
    const dfs = m => {
      if (n++ > 6000 || win && win.v > 990) return; const key = [m.b, m.r, m.f, m.s, m.l, m.x, ...Object.keys(m.h).sort().map(k => k[0] + k[1] + k[5] + m.h[k])].join(); if (seen.has(key)) return; seen.add(key);
      const put = (name, more, step) => { const h = { ...m.h }; if (h[name] > 1) h[name]--; else delete h[name]; const y = { ...m, h, s: m.s + 1, seq: [...m.seq, { n: name, ...step }], ...more }; if (more.h) y.h = more.h; dfs(y); };
      for (const n of ["Lion's Eye Diamond", 'Lotus Petal', 'Chrome Mox']) if (m.h[n]) {
        if (n === 'Chrome Mox') { const h = { ...m.h }; if (h[n] > 1) h[n]--; else delete h[n]; const food = ['Ponder', 'Brainstorm', 'Silence', "Orim's Chant", 'Duress', 'Ad Nauseam', 'Empty the Warrens', 'Rite of Flame', 'Infernal Tutor', 'Burning Wish'].find(x => h[x]); if (food) { if (h[food] > 1) h[food]--; else delete h[food]; put(n, { h, f: m.f + 1 }, { imprint: food }); } }
        else { put(n, n === 'Lotus Petal' ? { f: m.f + 1 } : { l: m.l + 1 }); return; }
      }
      for (const n of Object.keys(m.h)) {
        const k = COST[n], p = k && pay(m, k); if (!p) continue;
        if (n === 'Dark Ritual') put(n, { ...p, b: p.b + 3 }); else if (n === 'Rite of Flame') put(n, { ...p, r: p.r + 2 + m.x, x: m.x + 1 });
        else if (n === 'Empty the Warrens') { const g = 2 * (m.s + 1); if (g >= need) take(100 + g * 8 - (early ? 0 : 20), [...m.seq, { n }]); } else if (n === 'Tendrils of Agony') { if (2 * (m.s + 1) >= O.life) take(1000, [...m.seq, { n }]); }
        else if (n === 'Ad Nauseam') { if (P.life >= 9) take(260 + P.life * 4 + (p.b + p.r + p.f) * 10 + (m.h["Lion's Eye Diamond"] || m.l ? 5 : 0), [...m.seq, { n }]); } else if (n === 'Diminishing Returns') { if (p.b + p.r + p.f + m.l >= 1 && m.s >= 1) take(90 + (p.b + p.r + p.f) * 10 + m.s * 4, [...m.seq, { n }]); }
        else {
          const goal = n === 'Burning Wish' ? Object.keys(WISH).filter(x => side.has(x)) : ['Ad Nauseam', 'Empty the Warrens', 'Burning Wish'].filter(x => lib.has(x)), rest = Object.keys(m.h).length > 1 || m.h[n] > 1;
          for (const g of goal) { if (n === 'Burning Wish' || !rest) { const h = { ...m.h }; if (h[n] > 1) h[n]--; else delete h[n]; h[g] = (h[g] || 0) + 1; put(n, { ...p, h }, { pick: g }); } if (m.l) put(n, { ...p, f: p.f + 3 * m.l, l: 0, h: { [g]: 1 } }, { pick: g, crack: m.l }); }
        }
      }
    };
    dfs(start); return win;
  }
  function tes(c) {
    if (!field(c) || c.top) return; const { G, P } = c; if (G.step === 'main1' && PM.confined(G, c.o)) { /* still fine: Tendrils needs no attack */ }
    const w = storm(c); let a; const l = K.playLand(c);
    if (w) {
      if (l) return l; const f = K.crack(c); if (f) return f; const blue = foeList(c).some(([n]) => n === 'Force of Will' || n === 'Counterspell');
      if (blue && !(c.mind.hush === G.turn)) for (const n of ['Silence', "Orim's Chant", 'Duress']) if (c.held(n) && storm(c, 1) && c.O.hand.length && (a = c.cast(n, c.face))) { c.mind.hush = G.turn; return a; }
      const s = w.seq[0]; c.mind.storm = s; c.mind.seq = w.seq; a = c.get('cast', s.n, 'normal'); if (a) return c.go(a, { target: c.face, pick: s.pick, imprint: s.imprint });
    }
    if (l) return l; const f = K.crack(c); if (f) return f; if (c.O.hand.length && (a = c.cast('Duress', c.face))) return a; if (a = c.cast('Ponder')) return a; if (G.step === 'main2' && (c.P.hand.length <= 5 || c.lands.length >= 2) && (a = c.cast('Brainstorm'))) return a;
    if (G.step === 'main2' && P.hand.length > 7) return c.cast('Lotus Petal') || c.cast("Lion's Eye Diamond"); return { k: 'pass' };
  }

  // ---------- Dredge ----------
  const DREDGERS = ['Golgari Grave-Troll', 'Stinkweed Imp', 'Golgari Thug', 'Darkblast'];
  function dredge(c) {
    const { G, P } = c, main = field(c); if (c.top) return; const dead = P.gy.filter(x => DREDGERS.includes(x.name)).length, inHand = P.hand.some(x => DREDGERS.includes(x.name)), bridge = P.gy.filter(x => x.name === 'Bridge from Below').length; let a;
    if (!main) { if (c.turn && G.step === 'upkeep' && dead && P.lib.length > 12 && (a = c.use('Cephalid Coliseum', c.me))) return a; return; }
    if (a = K.playLand(c)) return a; if (dead && P.lib.length > 12 && (a = c.use('Cephalid Coliseum', c.me))) return a;
    if (!dead && inHand) { for (const n of ['Putrid Imp', 'Tireless Tribe']) if (a = c.use(n)) { c.mind.plan.dump = 1; return a; } }
    if (P.lib.length > 10 && (dead || inHand)) { if (a = c.cast('Careful Study')) return a; if (a = c.get('cast', 'Breakthrough')) return c.go(a, { x: 0 }); } if (!c.has('Putrid Imp') && (a = c.cast('Putrid Imp') || c.cast('Tireless Tribe'))) return a;
    if (P.lib.length > 10 && (a = c.cast('Careful Study'))) return a; if (dead && P.hand.length > 1 && (a = c.get('cast', 'Breakthrough'))) return c.go(a, { x: 0 });
    // Three creatures bring back the best one in the graveyard.
    const l = legal(G, 'myGyCreature', c.p, 'Dread Return').map(o => PM.card(G, o)), foe = c.foe, worthy = x => ({ 'Golgari Grave-Troll': P.gy.filter(y => type(y.name, 'Creature')).length - 1, 'Sphinx of Lost Truths': 7, 'Iona, Shield of Emeria': 12, 'Angel of Despair': 8.5, "Ancestor's Chosen": /burn|zoo|goblins/.test(foe) ? 11 : 6 }[x.name] || 0), t = top(l, worthy, bridge ? 5 : 7), feed = c.my.filter(x => worthy2(c, x) <= 3).length;
    if (t && feed >= 3 && (a = c.get('cast', 'Dread Return', 'flash'))) return c.go(a, { target: t.oid });
    if ((bridge || c.O.hand.length) && (G.step === 'main2' || bridge)) { const s = c.my.filter(x => !x.token && worthy2(c, x) <= 3 && !(G.step === 'main1' && x.name === 'Ichorid'))[0]; if (s && (a = c.get('cast', 'Cabal Therapy', 'flash'))) return c.go(a, { target: c.face, sac: s.oid }); } if (c.O.hand.length && (a = c.cast('Cabal Therapy', c.face))) return a;
    if (G.step === 'main2') { for (const n of ['Firestorm']) if (c.their.length >= 2 && P.hand.length >= 3 && (a = c.get('cast', n))) return c.go(a, { target: top(c.their, x => worth(G, x)).oid }); return c.cast('Narcomoeba') || c.cast('Golgari Thug') || c.cast('Stinkweed Imp') || c.cast('Ichorid') || undefined; }
  }
  const worthy2 = (c, x) => x.name === 'Putrid Imp' ? 2.5 : Math.min(x.token ? 2 : 9, x.name === 'Ichorid' || x.name === 'Narcomoeba' ? 1 : worth(c.G, x));

  // ---------- Lands ----------
  function lands(c) {
    const { G, P } = c, main = field(c), loam = P.gy.find(x => x.name === 'Life from the Loam'), wreckable = nonbasic(c.tlands); let a, t; if (c.top) return;
    if (!main) { if (!c.turn && G.step === 'end' || c.turn && G.step === 'upkeep') { if (loam && P.lib.length > 12 && (a = c.get('cycle', 'Tranquil Thicket'))) return c.go(a); } return; }
    if (a = c.cast('Mox Diamond')) if (P.hand.filter(x => land(x.name)).length >= 2) return a; for (const n of ['Exploration', 'Manabond']) if (!c.has(n) && (a = c.cast(n))) return a;
    if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a;
    if (!loam && !c.held('Life from the Loam') && (a = c.cast('Gamble'))) return a; if (!loam && !c.held('Life from the Loam') && c.open >= 3 && (a = c.cast('Intuition', c.face))) return a;
    if (P.gy.filter(x => land(x.name)).length >= (P.hand.some(x => land(x.name)) ? 2 : 1) && (a = c.get('cast', 'Life from the Loam'))) return c.go(a);
    if (a = c.cast('Crucible of Worlds')) return a; if (a = c.cast('Zuran Orb')) return a;
    // Every spare Wasteland takes a land.
    if (wreckable.length && (c.has('Crucible of Worlds') || loam || c.held('Life from the Loam') || c.lands.length >= 4)) { t = top(wreckable.filter(x => legal(G, 'land', c.p, 'Wasteland').includes(x.oid)), x => worth(G, x)); if (t && (a = c.use('Wasteland', t.oid) || c.use('Ghost Quarter', t.oid))) return a; }
    if (loam && P.lib.length > 14 && (a = c.get('cycle', 'Tranquil Thicket')) && c.open >= 3) return c.go(a); if (G.step === 'main2' && (a = c.cast('Manabond'))) return a; if (P.gy.length >= 7 && G.step === 'main2' && P.life > 6 && c.O.life <= 12 && c.lands.length >= 4 && (loam || c.held('Life from the Loam')) && legal(G, 'any', c.p, 'Barbarian Ring').includes(c.face)) return c.use('Barbarian Ring', c.face);
  }

  // ---------- Burn ----------
  function burn(c) {
    const { G, P, O } = c, main = field(c); let a; if (c.top || !legal(G, 'any', c.p, 'Lightning Bolt').includes(c.face)) return; const nb = nonbasic(c.tlands).length;
    if (nb * 2 >= O.life && P.life > 2 * nonbasic(c.lands).length && (a = c.cast('Price of Progress'))) return a; if (!main) { if (!c.turn && G.step === 'end' && nb >= 2) { if (P.life > 2 * nonbasic(c.lands).length + 3 && (a = c.cast('Price of Progress'))) return a; } if (!c.turn && G.step === 'end') for (const n of ['Lightning Bolt', 'Magma Jet']) if (P.hand.filter(x => !land(x.name)).length >= 3 && (a = c.cast(n, c.face))) return a; return; }
    if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a; for (const n of ['Goblin Guide', 'Keldon Marauders', 'Hellspark Elemental', 'Grim Lavamancer']) if (!(n === 'Hellspark Elemental' && G.step !== 'main1') && (a = c.cast(n, c.face))) return a;
    if (G.step === 'main1' && (a = c.use('Hellspark Elemental'))) return a; if (!c.has('Sulfuric Vortex') && (a = c.cast('Sulfuric Vortex'))) return a; const r = PM.pilot.remove(c, 2); if (r) return r;
    if (G.step !== 'main2') return; if (a = c.use('Rift Bolt')) return a; for (const n of ['Lava Spike', 'Chain Lightning', 'Rift Bolt', 'Lightning Bolt', 'Magma Jet']) if (a = c.cast(n, c.face)) return a; if (P.life > 8 && P.life > O.life - 2 && (a = c.cast('Flame Rift'))) return a;
  }
  // Zoo throws its burn once the game is close.
  function reach(c) { const { G, P, O } = c; if (c.top || !(field(c) && G.step === 'main2' || !c.turn && G.step === 'end')) return; const hot = P.hand.filter(x => T.FACE[x.name]); if (sum(hot, x => T.FACE[x.name]) < O.life * .7 || !legal(G, 'any', c.p, 'Lightning Bolt').includes(c.face)) return; for (const n of ['Lightning Helix', 'Chain Lightning', 'Lightning Bolt', 'Rift Bolt', 'Magma Jet']) { const a = c.cast(n, c.face); if (a) return a; } }

  const TRICK = { cltes: tes, cldredge: dredge, cllands: lands, clburn: burn, clzoo: reach };
  // Goblins plays like its Premodern cousin, with Aether Vial, Rishadan Port and removal added.
  K.DECK.clgoblins = c => { const v = field(c) && !c.top && (c.lands.length <= 3 ? (c.G.turn > 1 || !c.held('Goblin Lackey')) && c.cast('Aether Vial') : null); return v || PM.pilot.old(c) || K.DECK.goblins(c); }; K.EXTRA.clgoblins = ['Aether Vial', 'Mogg War Marshal', 'Tin Street Hooligan', 'Perish', 'Pyrokinesis', 'Relic of Progenitus', "Tormod's Crypt"]; K.KEEP.clgoblins = { ...K.KEEP.goblins, 'Aether Vial': 8.5, 'Mogg War Marshal': 5 };
  PM.ai.NAMES.clgoblins = PM.ai.NAMES.goblins; PM.ai.NAMES.cltes = ['Burning Wish', 'Infernal Tutor', 'Ad Nauseam', 'Dark Ritual']; PM.ai.NAMES.cldredge = ['Breakthrough', 'Careful Study', 'Putrid Imp', 'Cabal Therapy']; PM.ai.NAMES.clburn = ['Price of Progress', 'Lightning Bolt', 'Fireblast', 'Rift Bolt'];

  // ---------- answers to questions ----------
  // The best three lands to take back with Life from the Loam, and how good a land is to find.
  function landScore(c, n) {
    const foes = nonbasic(c.tlands).length, big = c.their.length; if (CARDS[n].fetch) return 4; return { Wasteland: foes ? 9 - 2 * c.P.hand.filter(x => x.name === n).length : 1.5, 'Tranquil Thicket': 7, 'Maze of Ith': big && !c.held(n) ? 8.5 - 2 * c.count(n) : 3, 'The Tabernacle at Pendrell Vale': c.has(n) ? -5 : c.their.length > c.my.length ? 9.5 : 4, "Mishra's Factory": 6, 'Treetop Village': 5.5, Mutavault: 6, 'Rishadan Port': 5, 'Barbarian Ring': c.O.life <= 6 ? 9 : 3, 'Glacial Chasm': !c.has(n) && c.P.life <= 8 && c.hit ? 10 : -2, 'Ghost Quarter': foes ? 4 : 1, 'Horizon Canopy': 4.5, Karakas: c.their.some(x => type(x.name, 'Legendary')) ? 6 : 2.5 }[n] ?? (isBasic({ name: n }) ? 3 : 4);
  }
  const several = (cs, n, f) => { const got = []; for (const x of cs.slice().sort((a, b) => f(b) - f(a))) if (got.length < n) got.push(x.oid); return got; };
  function choose(c, q, cs, by) {
    if (!c.G.cl) return; const { G, P } = c, plan = c.mind.plan || {}, set = o => q.from.includes(o) ? [o] : undefined, named = (...l) => { for (const n of l) { const x = cs.find(y => y.name === n); if (x) return [x.oid]; } };
    switch (q.why) {
      case 'dredge': { const deep = x => CARDS[x.name].dredge || 0; if (c.deck === 'cllands') { const x = cs.find(y => y.name === 'Life from the Loam'); return x && P.lib.length > 14 && !c.held('Life from the Loam') && P.gy.filter(y => land(y.name)).length + 1 >= 1 ? [x.oid] : []; } if (c.deck !== 'cldredge') return P.lib.length > 25 && cs[0].name === 'Life from the Loam' && c.lands.length < 4 ? [cs[0].oid] : []; const x = top(cs.filter(y => deep(y) < P.lib.length), deep); return x ? [x.oid] : []; }
      case 'siege': { const w = find(G, q.about); if (!w) return []; const pow = x => Math.max(0, pt(G, x)[0]), walls = c.their.filter(x => !x.tapped), free = cs.filter(x => !walls.some(b => PM.canBlock(G, b, x))), total = sum(free, pow); if (total >= c.O.life) return []; const out = []; let need = w.counters; for (const x of [...free, ...cs.filter(y => !free.includes(y))].sort((a, b) => (free.includes(b) ? 10 : 0) - (free.includes(a) ? 10 : 0) + pow(b) - pow(a))) if (need > 0) { out.push(x.oid); need -= pow(x); } return out; }
      case 'tuck': { const l = by(x => -(K.keep(c, x) + (land(x.name) && c.lands.length >= 3 && P.landPlayed ? -2 : 0)), q.min); return l; }
      case 'scry': return cs.filter(x => land(x.name) ? drawnLands(c) >= (K.wantLands[c.deck] || 4) : K.keep(c, x) < 4).map(x => x.oid).slice(0, q.max);
      case 'fateseal': { const x = cs[0], mineCard = x.owner === c.p, v = land(x.name) ? (c.tlands.length >= 4 ? 2 : 5) : V[x.name] ?? 5; return mineCard ? (K.keep(c, x) < 5 ? [x.oid] : []) : v >= 5 ? [x.oid] : []; }
      case 'fuel': case 'edict': return; case 'back': return by(x => (x.tapped ? 5 : 0) + (isBasic(x) ? 1 : 0) - worth(G, x) * .3, 1); case 'scrap': return q.src === 'Thopter Foundry' ? set(plan.sac) || named('Sword of the Meek') || by(x => -worth(G, x), 1) : undefined;
      case 'reveal': return by(x => -K.keep(c, x), 1); case 'wish': if (c.deck !== 'cltes') return; return named(plan.pick || (c.mind.storm || {}).pick, 'Empty the Warrens', 'Tendrils of Agony') || []; case 'twin': return named('Dark Ritual', 'Rite of Flame', "Lion's Eye Diamond", 'Lotus Petal', 'Burning Wish') || by(x => V[x.name] ?? 5, 1);
      case 'tutor': if (q.src === 'Infernal Tutor') return named((c.mind.storm || {}).pick, 'Burning Wish', 'Ad Nauseam') || by(x => V[x.name] ?? 5, 1); if (q.src === 'Stoneforge Mystic' && c.deck === 'clthopter') return c.has('Thopter Foundry') || c.held('Thopter Foundry') ? named('Sword of the Meek', "Umezawa's Jitte") : named("Umezawa's Jitte", 'Sword of the Meek'); return;
      case 'imprint': { const x = named(plan.imprint) || by(x => -(V[x.name] ?? 5) + (CARDS[x.name].colors.length > 1 ? 1 : 0), 1); return x; }
      case 'gamble': return c.held('Life from the Loam') || P.gy.some(x => x.name === 'Life from the Loam') ? named('Manabond', 'Exploration', 'Crucible of Worlds', 'Maze of Ith') : named('Life from the Loam', 'Manabond'); case 'search': if (c.deck === 'cllands') { const l = cs.filter(x => x.name === 'Life from the Loam'), more = several(cs.filter(x => !l.includes(x)), q.min, x => x.name === 'Manabond' ? 9.2 : land(x.name) ? landScore(c, x.name) : 5); return [...l.map(x => x.oid), ...more].slice(0, q.min); } return;
      case 'loam': { const n = {}; return cs.map(x => { n[x.name] = (n[x.name] || 0) + 1; return { o: x.oid, v: landScore(c, x.name) - (n[x.name] - 1) * 1.5 }; }).sort((a, b) => b.v - a.v).slice(0, q.max).map(x => x.o); } case 'reliquary': return by(x => landScore(c, x.name) + (x.name === 'Wasteland' ? 2 : 0), 1);
      case 'fetch': { const inks = n => [...new Set((CARDS[n].mana || []).flatMap(m => [...m.add]))], ink = new Set(c.lands.flatMap(x => inks(x.name))), want = {}; for (const x of P.hand) for (const ch of CARDS[x.name].cost.replace(/[^WUBRG]/g, '')) want[ch] = (want[ch] || 0) + 1; for (const [x, k] of PM.DECKS[c.deck].main) for (const ch of CARDS[x].cost.replace(/[^WUBRG]/g, '')) want[ch] = (want[ch] || 0) + k * .04; const careful = ['clburn', 'clmonoblue'].includes(c.foe) || c.theirs.some(x => ['Back to Basics', 'Blood Moon'].includes(x.name)) || c.tlands.some(x => x.name === 'Wasteland'); return by(x => sum(inks(x.name), ch => ink.has(ch) ? .1 * (want[ch] || 0) : 1 + (want[ch] || 0)) + (isBasic(x) && careful ? 1.5 : 0), 1); }
      case 'ichorid': { const spare = cs.filter(x => !DREDGERS.includes(x.name)); if (spare.length) return by(x => (DREDGERS.includes(x.name) ? -5 : 0) - (x.name === 'Ichorid' ? 2 : 0), 1); return cs.length >= 2 ? named('Golgari Thug', 'Stinkweed Imp') || [] : []; }
      case 'therapy': if (q.src === 'Dread Return' || q.min === 3) return by(x => -worthy2(c, x) - (x.token ? (P.gy.some(y => y.name === 'Bridge from Below') ? 1 : 0) : 0), 3); return set(plan.sac); case 'relic': return by(x => -((V[x.name] ?? 3) + (CARDS[x.name].dredge || 0) + (CARDS[x.name].flash ? 5 : 0)), 1);
      case 'clique': { const t = q.about === c.me, x = top(cs, y => V[y.name] ?? 5, t ? 99 : 6.5); return x ? [x.oid] : []; } case 'lackey': { const x = top(cs, y => (V[y.name] ?? 5) + (CARDS[y.name].mv) * .5 + (y.name === "Umezawa's Jitte" && c.my.length ? 1 : 0)); return [x.oid]; }
      case 'raise': if (q.src === 'Dread Return' && plan.target) return set(plan.target); return; case 'bowl': if (q.src === 'Glacial Chasm') return by(x => (x.name === 'Glacial Chasm' ? -9 : 0) - worth(G, x) + (x.tapped ? 1 : 0), 1); return;
      case 'discard': if (c.deck === 'cldredge') { const troll = P.gy.some(x => DREDGERS.includes(x.name)); return by(x => (land(x.name) ? (c.lands.length + P.hand.filter(y => land(y.name)).length > 3 ? 5 : -4) : T.DUMP[x.name] || 0) + (DREDGERS.includes(x.name) && !troll ? 4 : 0), q.max === q.min ? q.min : Math.max(q.min, 1)); } return;
    }
  }
  function yes(c, q) {
    if (!c.G.cl) return; const { G, P } = c;
    switch (q.why) {
      case 'balance': return true; case 'draw': case 'breath': case 'tabernacle': { if (q.why !== 'tabernacle') return true; const x = find(G, q.about); return !x || worth(G, x) >= 1.5; }
      case 'nauseam': { if (P.life <= 4) return false; if (P.life > 9) return true; c.mind.plan = {}; const w = storm(c); return !(w && w.v > 900) && P.life > 5; }
      case 'vial': { const v = find(G, q.about), n = v ? v.counters : 0, held = m => P.hand.filter(x => type(x.name, 'Creature') && CARDS[x.name].mv === m).length, goal = c.deck === 'clmerfolk' ? 2 : 3; if (n < goal) return !(n === 1 && held(1) >= 2 && !held(2)); return held(n + 1) > held(n) + 1 || n + 1 <= 5 && !held(n) && held(n + 1) > 0 && P.hand.length <= 3; }
      case 'manabond': { const l = P.hand.filter(x => land(x.name)).length, rest = P.hand.length - l; return l >= 3 || l >= 1 && rest <= 1 || l > rest; } case 'chasm': return P.life - 2 * ((c.has('Glacial Chasm') || { counters: 1 }).counters) >= 3 && c.hit >= 3; case 'unhand': { const x = find(G, q.about), h = x && x.hold && find(G, x.hold); return !(h && worth(G, h) >= 2); }
    }
    if (q.src === 'Trygon Predator' || q.src === 'Razormane Masticore') { const x = typeof q.about === 'number' && find(G, q.about); return !!x && x.ctrl === c.o; }
  }
  function number(c, q) {
    if (!c.G.cl) return; const plan = c.mind.plan || {}; if (q.why === 'upto') return c.p === c.G.active && c.deck === 'cltes' ? 7 : Math.min(7, Math.max(0, c.P.lib.length - 5)); if (q.why === 'sun') { const b = best([...Array(q.max + 1).keys()], x => boom(c, x)); return b ? b[0] : 0; } if (q.why === 'storm') return Math.min(q.max, Math.max(1, Math.min(3, c.their.length)));
    if (q.src === 'Chalice of the Void') return Math.max(q.min, Math.min(q.max, plan.x ?? chaliceFor(c) ?? 1));
  }
  function mode(c, q) {
    if (!c.G.cl) return; if (q.why === 'portent') { const l = q.show.map(o => PM.card(c.G, o)).filter(Boolean), short = drawnLands(c) < (K.wantLands[c.deck] || 4); return l.some(x => land(x.name) ? short : K.keep(c, x) >= 6.4 && CARDS[x.name].mv <= c.lands.length + 1) ? 0 : 1; }
    if (q.why === 'twist') { const x = find(c.G, q.about); return !x ? 2 : x.ctrl === c.p ? (x.tapped ? 1 : 2) : x.tapped ? 2 : 0; } if (q.why === 'iona') return (n => n.indexOf(Math.max(...n)))([...'WUBRG'].map(k => share(c, n => CARDS[n].colors.includes(k))));
    if (q.why === 'mana' && c.deck === 'cltes') { const l = (c.mind.seq || []).slice(1).map(s => COST[s.n]).filter(Boolean), b = sum(l, k => k[0]) - c.P.pool[2], r = sum(l, k => k[1]) - c.P.pool[3]; if (c.mind.storm && c.mind.storm.pick === 'Diminishing Returns') return 1; return b >= r ? 2 : 3; }
    if (q.src === 'Cryptic Command' && q.options.length === 6) { const p = (c.mind.plan || {}).mode; return p ?? (q.can[0] ? 0 : 5); }
  }
  // Targets: more of them for Firestorm, and what the Reejerey, the Swords and the rest point at.
  function aim(c, q) {
    if (!c.G.cl) return; const perm = q.options.filter(x => typeof x === 'number').map(x => find(c.G, x)).filter(Boolean), foe = perm.filter(x => x.ctrl === c.o), { G } = c;
    if (q.src === 'Firestorm' && q.why === 'more') { const t = top(foe.filter(x => isCreature(G, x)), x => worth(G, x)); return t ? t.oid : q.options.includes(c.face) ? c.face : null; }
    if (q.src === 'Merrow Reejerey') { const w = c.turn && G.step === 'main1' && top(foe.filter(x => isCreature(G, x) && !x.tapped), x => pt(G, x)[1], 1), l = top(perm.filter(x => x.ctrl === c.p && x.tapped), x => (x.name === 'Aether Vial' && c.P.hand.some(y => type(y.name, 'Creature') && CARDS[y.name].mv === x.counters) ? 5 : isLand(x) ? 3 : 2)), t = w || l || top(foe.filter(x => !x.tapped), x => worth(G, x)); return t ? t.oid : undefined; }
    if (q.src === 'Vendilion Clique' || q.src === 'Keldon Marauders') return c.face; if (q.src === 'Sword of Fire and Ice') { const t = top(foe.filter(x => isCreature(G, x) && left(G, x) <= 2), x => worth(G, x), 2.5); return t && c.O.life > 2 ? t.oid : q.options.includes(c.face) ? c.face : undefined; }
    if (q.src === 'Golgari Thug') return; if (q.src === 'Razormane Masticore') { const t = top(foe, x => worth(G, x) + (left(G, x) <= 3 ? 5 : 0)); if (t) return t.oid; }
  }
  // Cards on top of the library: the match for Counterbalance first, and lands only as they are needed.
  function stackUp(c, q) {
    const s = c.G.stack.slice().reverse().find(x => x.name === 'Counterbalance' && x.trig && x.ctrl === c.p), t = s && c.G.stack.find(x => x.sid === s.about); if (!t) return; const i = q.items.findIndex(x => CARDS[x.name].mv === t.mv); if (i < 0) return; return [i, ...q.items.map((_, k) => k).filter(k => k !== i)];
  }
  const naming = (c, q) => { if (q.why === 'needle') return needle(c) || (q.options || [])[0]; };
  // How good a land is to play. false leaves it to the general rules.
  function ground(c, n, src) {
    if (n === 'Glacial Chasm') return c.hit >= c.P.life - 4 && c.hit ? 15 : -20; if (n === 'The Tabernacle at Pendrell Vale') return c.has(n) ? -9 : c.their.length > c.my.length + (src >= 2 ? 0 : 1) ? 9 : src >= 2 ? 1 : -4; if (n === 'Ghost Quarter' || n === 'Mutavault') return src >= 1 ? 2.5 : 0; if (n === 'Tranquil Thicket') return c.lands.some(x => (CARDS[x.name].mana || []).some(m => m.add === 'G')) ? -1 : 5; if (n === 'Karakas') return c.has(n) ? -9 : src >= 1 ? 2 : 1; if (n === 'Maze of Ith' && c.deck === 'cllands') return c.their.length > c.count(n) ? 6 : src >= 2 ? 2.2 : -2; if (n === 'Cephalid Coliseum') return src ? 3 : 1; return false;
  }
  // Opening hands that ordinary land counts judge wrongly.
  function opening(c, q, l) {
    const H = c.P.hand, h = n => H.some(x => x.name === n), any = (...a) => a.some(h); if (q.count >= 3 || H.length <= 4) return true;
    if (c.deck === 'cldredge') return l >= 1 && l <= 4 && H.some(x => DREDGERS.includes(x.name)) && any('Careful Study', 'Breakthrough', 'Putrid Imp', 'Tireless Tribe', 'Cephalid Coliseum') || q.count >= 2 && l >= 1;
    if (c.deck === 'cltes') { const m = H.filter(x => ['Lotus Petal', 'Chrome Mox', "Lion's Eye Diamond", 'Dark Ritual', 'Rite of Flame'].includes(x.name)).length, d = H.filter(x => ['Ponder', 'Brainstorm', 'Burning Wish', 'Infernal Tutor', 'Ad Nauseam', 'Empty the Warrens'].includes(x.name)).length; return l + H.filter(x => x.name === 'Lotus Petal').length >= 1 && l <= 4 && m + d >= 3 && d >= 1; }
    if (c.deck === 'cllands') return l >= 2 && any('Life from the Loam', 'Manabond', 'Exploration', 'Gamble', 'Intuition') || q.count >= 2 && l >= 2;
  }

  const was = { ...PM.pilot };
  Object.assign(PM.pilot, {
    old: c => { if (!c.G.cl) return was.old(c); const t = TRICK[c.deck], early = c.deck === 'cltes' && t(c); return early || before(c) || t && t(c) || was.old(c); }, own: c => c.G.cl && own(c) || was.own(c), answer: c => c.G.cl && answer(c) || was.answer(c),
    moreCounters: (c, t, d) => [...(c.G.cl ? counters(c, t, d) : []), ...was.moreCounters(c, t, d)], oldChoose: (c, q, cs, by) => choose(c, q, cs, by) || was.oldChoose(c, q, cs, by), oldYes: (c, q) => yes(c, q) ?? was.oldYes(c, q), oldNumber: (c, q) => number(c, q) ?? was.oldNumber(c, q), oldMode: (c, q) => mode(c, q) ?? was.oldMode(c, q),
    aim: (c, q) => { const x = aim(c, q); return x === undefined ? was.aim(c, q) : x; }, stackUp, naming, ground, opening,
  });
})(typeof window !== 'undefined' ? window : globalThis);
