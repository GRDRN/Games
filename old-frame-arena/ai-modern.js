// How the computer plays the Modern cards and decks. Like ai-vintage.js, it fills the tables of pilot.js and ai.js and adds the plays they lack.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isLand, isBasic, isCreature, legal, kwOf, cost, plan, colorsOf, base, subsOf, abilsOf } = PM, K = PM.aiKit, T = PM.pilot.tables, { worth, top, best } = K, { V, WHEN } = T;
  // Decks of PreFIRE Modern that play like one of these.
  const KIN = { pburn: 'mburn', ptron: 'mtron', pscales: 'maffinity', ptwin: 'mtwin', ppod: 'mcompany', ptitan: 'mscape', pjund: 'mjund' }, kin = c => KIN[c.deck] || c.deck;
  const type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land'), sum = (l, f) => l.reduce((s, x) => s + f(x), 0), list = s => s.split('; '), all = () => ({});
  const scale = s => Object.fromEntries(list(s).map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; }));
  const add = (t, s) => { for (const [n, v] of Object.entries(scale(s))) if (t[n] === undefined) t[n] = v; };

  // In hand, and on the table.
  add(V, "Olivia Voldaren 8.5; Scavenging Ooze 7.5; Tasigur, the Golden Fang 7.5; Abrupt Decay 7; Inquisition of Kozilek 7; Kolaghan's Command 7; Maelstrom Pulse 7; Terminate 7; Liliana of the Veil 8.5; Huntmaster of the Fells 8; Kitchen Finks 7.5; Night of Souls' Betrayal 6; Nihil Spellbomb 4; Slaughter Pact 6; Deceiver Exarch 8; Pestermite 8; Snapcaster Mage 8; Electrolyze 6.5; Remand 6.5; Roast 6; Serum Visions 6.5; Twisted Image 3.5; Splinter Twin 8.5; Jace, Architect of Thought 7; Keranos, God of Storms 7.5; Negate 6; Rending Volley 5; Teferi, Mage of Zhalfir 6.5; Eidolon of the Great Revel 8; Monastery Swiftspear 8.5; Vexing Devil 7.5; Atarka's Command 7; Boros Charm 7.5; Searing Blaze 6; Shard Volley 6; Skullcrack 6.5; Deflecting Palm 5; Destructive Revelry 5.5; Electrickery 4.5; Grafdigger's Cage 4; Kor Firewalker 7");
  add(V, "Arcbound Ravager 8.5; Etched Champion 7.5; Memnite 5; Ornithopter 5.5; Signal Pest 7; Spellskite 6; Steel Overseer 8.5; Vault Skirge 7.5; Galvanic Blast 7; Cranial Plating 9; Mox Opal 7; Springleaf Drum 6; Dismember 6; Whipflare 5; Sakura-Tribe Elder 7.5; Anger of the Gods 6; Compulsive Research 6; Peer Through Depths 6; Repeal 5; Scapeshift 8.5; Search for Tomorrow 7; Combust 5; Creeping Corrosion 5; Firespout 6; Fracturing Gust 5.5; Obstinate Baloth 7; Sowing Salt 5; Anafenza, Kin-Tree Spirit 7.5; Cartel Aristocrat 7; Eternal Witness 7.5; Fiend Hunter 7; Melira, Sylvok Outcast 7; Murderous Redcap 7; Varolz, the Scar-Striped 7.5; Voice of Resurgence 8; Chord of Calling 7.5; Collected Company 9; Burrenton Forge-Tender 6; Eidolon of Rhetoric 6; Fulminator Mage 6; Linvala, Keeper of Silence 8; Orzhov Pontiff 6; Reveillark 7");
  add(V, "Master of Waves 8.5; Master of the Pearl Trident 8.5; Kira, Great Glass-Spinner 7; Tidebinder Mage 6.5; Spreading Seas 6.5; Vapor Snag 5.5; Unified Will 6; Siege Rhino 9; Lingering Souls 8; Damnation 6.5; Dromoka's Command 6; Leyline of Sanctity 5; Leyline of the Void 4; Sigarda, Host of Herons 8.5; Delver of Secrets 9; Gurmag Angler 7; Young Pyromancer 8; Gitaxian Probe 6; Thought Scour 6; Dragon's Claw 5; Flashfreeze 6; Izzet Staticaster 6; Shattering Spree 5; Emrakul, the Aeons Torn 4; Wurmcoil Engine 8.5; Ancient Stirrings 7.5; Sylvan Scrying 7.5; Chromatic Star 6; Expedition Map 8; Karn Liberated 9; Oblivion Stone 7; Ugin, the Spirit Dragon 8; Boil 5; Feed the Clan 5; Nature's Claim 5; Blighted Agent 9; Glistener Elf 8.5; Apostle's Blessing 6; Become Immense 7.5; Groundswell 7; Might of Old Krosa 7; Mutagenic Growth 6.5; Piracy Charm 4.5; Vines of Vastwood 7; Carrion Call 6; Necropede 6; Viridian Corrupter 6.5; Burning-Tree Emissary 7.5; Experiment One 8; Flinthoof Boar 7.5; Ghor-Clan Rampager 7.5; Chained to the Rocks 7; Kataki, War's Wage 6; Geist of Saint Traft 9; Restoration Angel 8.5; Aven Mindcensor 6.5; Counterflux 7; Stony Silence 6; Timely Reinforcements 6; Wear // Tear 5; Kird Ape 7.5; Shatterstorm 5");
  add(K.WORTH, "Olivia Voldaren 9; Scavenging Ooze 5; Tasigur, the Golden Fang 7; Liliana of the Veil 9; Huntmaster of the Fells 6; Ravager of the Fells 7; Kitchen Finks 4; Night of Souls' Betrayal 5; Nihil Spellbomb 2; Deceiver Exarch 5; Pestermite 5; Snapcaster Mage 2.8; Splinter Twin 8; Jace, Architect of Thought 8; Keranos, God of Storms 8; Teferi, Mage of Zhalfir 6; Eidolon of the Great Revel 6; Monastery Swiftspear 4; Vexing Devil 5.4; Grafdigger's Cage 3; Kor Firewalker 4; Arcbound Ravager 7; Etched Champion 5; Memnite 1.4; Ornithopter 1.5; Signal Pest 3; Spellskite 3.5; Steel Overseer 7.5; Vault Skirge 5; Cranial Plating 8.5; Mox Opal 4; Springleaf Drum 2.5; Sakura-Tribe Elder 1.8; Obstinate Baloth 5.6");
  add(K.WORTH, "Anafenza, Kin-Tree Spirit 5; Cartel Aristocrat 4.5; Eternal Witness 2.8; Fiend Hunter 5; Melira, Sylvok Outcast 5; Murderous Redcap 4; Varolz, the Scar-Striped 6; Voice of Resurgence 4; Burrenton Forge-Tender 2; Eidolon of Rhetoric 5; Fulminator Mage 3; Linvala, Keeper of Silence 7.5; Orzhov Pontiff 2; Reveillark 5; Master of Waves 8; Master of the Pearl Trident 7; Kira, Great Glass-Spinner 6; Tidebinder Mage 4.5; Spreading Seas 3; Siege Rhino 6; Leyline of Sanctity 5; Leyline of the Void 4; Sigarda, Host of Herons 8; Delver of Secrets 4; Insectile Aberration 6.5; Gurmag Angler 7; Young Pyromancer 6; Dragon's Claw 3; Izzet Staticaster 5; Emrakul, the Aeons Torn 20; Wurmcoil Engine 10; Chromatic Star 1.4; Expedition Map 4; Karn Liberated 10; Oblivion Stone 7; Ugin, the Spirit Dragon 11; Blighted Agent 7.5; Glistener Elf 6.5; Necropede 4; Viridian Corrupter 5; Burning-Tree Emissary 2.8; Experiment One 4; Flinthoof Boar 4; Ghor-Clan Rampager 5.6; Wild Nacatl 4.2; Chained to the Rocks 5; Kataki, War's Wage 4; Geist of Saint Traft 8; Restoration Angel 5.5; Aven Mindcensor 4; Stony Silence 5; Blood Moon 7");
  add(K.LANDS, "Urza's Tower 6; Urza's Mine 5; Urza's Power Plant 5; Valakut, the Molten Pinnacle 7; Inkmoth Nexus 7; Blinkmoth Nexus 5; Celestial Colonnade 6; Raging Ravine 6; Stirring Wildwood 5; Gavony Township 6.5; Eye of Ugin 6; Cavern of Souls 4; Darksteel Citadel 2; Glimmervoid 4; Tectonic Edge 3; Desolate Lighthouse 4; Urborg, Tomb of Yawgmoth 3.5; Pendelhaven 3; Dryad Arbor 2");
  add(T.FEAR, "Splinter Twin 10; Scapeshift 10; Karn Liberated 9.5; Ugin, the Spirit Dragon 9.5; Collected Company 8; Chord of Calling 7.5; Cranial Plating 8; Liliana of the Veil 8.5; Become Immense 7; Lingering Souls 6; Kolaghan's Command 5.5; Terminate 5; Abrupt Decay 5; Inquisition of Kozilek 4.5; Boros Charm 5.5; Atarka's Command 5; Skullcrack 4.5; Lava Spike 4; Expedition Map 5; Sylvan Scrying 5; Ancient Stirrings 4.5; Search for Tomorrow 4; Serum Visions 3; Gitaxian Probe 2; Thought Scour 2; Remand 4; Anger of the Gods 6; Damnation 8; Oblivion Stone 7; Compulsive Research 5; Electrolyze 5; Siege Rhino 7; Blighted Agent 7; Glistener Elf 6; Vines of Vastwood 5; Groundswell 5; Might of Old Krosa 5; Shatterstorm 7; Creeping Corrosion 7; Fracturing Gust 7");
  for (const n of list("Abrupt Decay; Kolaghan's Command; Maelstrom Pulse; Terminate; Slaughter Pact; Electrolyze; Remand; Roast; Twisted Image; Splinter Twin; Negate; Rending Volley; Atarka's Command; Boros Charm; Searing Blaze; Shard Volley; Skullcrack; Deflecting Palm; Destructive Revelry; Electrickery; Galvanic Blast; Dismember; Whipflare; Anger of the Gods; Repeal; Scapeshift; Combust; Creeping Corrosion; Firespout; Fracturing Gust; Sowing Salt; Chord of Calling; Vapor Snag; Unified Will; Damnation; Dromoka's Command; Flashfreeze; Shattering Spree; Boil; Feed the Clan; Nature's Claim; Apostle's Blessing; Become Immense; Groundswell; Might of Old Krosa; Mutagenic Growth; Piracy Charm; Vines of Vastwood; Chained to the Rocks; Counterflux; Wear // Tear; Shatterstorm; Reveillark; Karn Liberated; Peer Through Depths")) T.NOT.add(n);
  for (const n of ['Reveillark', 'Karn Liberated']) T.NOT.delete(n);
  for (const n of list("Mox Opal; Night of Souls' Betrayal; Nihil Spellbomb; Leyline of Sanctity; Leyline of the Void; Grafdigger's Cage; Stony Silence; Liliana of the Veil; Karn Liberated; Ugin, the Spirit Dragon; Keranos, God of Storms; Jace, Architect of Thought; Blood Moon; Aether Vial; Expedition Map")) T.TWICE.delete(n);
  for (const n of list("Springleaf Drum; Chromatic Star; Chromatic Sphere; Cranial Plating; Spreading Seas; Expedition Map; Dragon's Claw")) T.TWICE.add(n);
  Object.assign(T.FIRST, scale("Mox Opal 12; Springleaf Drum 7; Memnite 9; Ornithopter 9; Signal Pest 3; Expedition Map 5; Chromatic Star 3; Ancient Stirrings 3; Delver of Secrets 3; Serum Visions 1; Gitaxian Probe 6; Inquisition of Kozilek 3; Burning-Tree Emissary 3; Experiment One 1.5; Monastery Swiftspear 4; Aether Vial 6; Sylvan Scrying 2; Steel Overseer 2; Cranial Plating 1; Glistener Elf 4; Blighted Agent 3; Arcbound Ravager 1; Liliana of the Veil 1.5; Voice of Resurgence 1; Search for Tomorrow 2; Sakura-Tribe Elder 2"));
  Object.assign(T.HOLD, { Remand: 2 });
  Object.assign(T.WANT, Object.fromEntries(Object.entries({
    mjund: 'Tarmogoyf; Dark Confidant', mtwin: 'Splinter Twin; Deceiver Exarch; Pestermite; Cryptic Command; Snapcaster Mage', maffinity: 'Cranial Plating; Arcbound Ravager; Steel Overseer', mscape: 'Scapeshift; Cryptic Command; Remand', mcompany: 'Melira, Sylvok Outcast; Kitchen Finks; Cartel Aristocrat; Murderous Redcap; Varolz, the Scar-Striped; Anafenza, Kin-Tree Spirit',
    mmerfolk: 'Lord of Atlantis; Master of the Pearl Trident; Merrow Reejerey', mabzan: 'Siege Rhino; Tarmogoyf', mdelver: 'Delver of Secrets; Young Pyromancer', mtron: "Karn Liberated; Wurmcoil Engine; Ugin, the Spirit Dragon; Oblivion Stone", minfect: 'Blighted Agent; Glistener Elf; Become Immense', mzoo: 'Tarmogoyf; Wild Nacatl', mjeskai: 'Geist of Saint Traft; Snapcaster Mage; Restoration Angel', mburn: 'Goblin Guide; Monastery Swiftspear; Eidolon of the Great Revel',
  }).map(([k, s]) => [k, list(s)])));
  Object.assign(K.wantLands, { mjund: 5, mtwin: 5, mburn: 3, maffinity: 3, mscape: 8, mcompany: 5, mmerfolk: 4, mabzan: 5, mdelver: 4, mtron: 6, minfect: 3, mzoo: 3, mjeskai: 6 });
  Object.assign(T.FACE, { 'Boros Charm': 4, Skullcrack: 3, 'Shard Volley': 3, Electrolyze: 2, 'Galvanic Blast': 2, "Atarka's Command": 3 });
  T.HURT.push(['Izzet Staticaster', 1, 'use'], ['Electrolyze', 2]);
  Object.assign(PM.ai.NAMES, { mjund: ['Liliana of the Veil', 'Tarmogoyf', 'Lightning Bolt', 'Dark Confidant'], mtwin: ['Splinter Twin', 'Deceiver Exarch', 'Lightning Bolt', 'Cryptic Command'], mburn: ['Boros Charm', 'Lightning Bolt', "Atarka's Command"], maffinity: ['Cranial Plating', 'Arcbound Ravager', 'Etched Champion', 'Galvanic Blast'], mscape: ['Scapeshift', 'Cryptic Command', 'Remand'], mcompany: ['Collected Company', 'Chord of Calling', 'Kitchen Finks'], mmerfolk: ['Master of Waves', 'Lord of Atlantis', 'Master of the Pearl Trident'], mabzan: ['Siege Rhino', 'Liliana of the Veil', 'Lingering Souls', 'Path to Exile'], mdelver: ['Lightning Bolt', "Kolaghan's Command", 'Snapcaster Mage'], mtron: ['Karn Liberated', 'Oblivion Stone', 'Wurmcoil Engine'], minfect: ['Become Immense', 'Vines of Vastwood', 'Blighted Agent'], mzoo: ["Atarka's Command", 'Ghor-Clan Rampager', 'Lightning Bolt'], mjeskai: ['Geist of Saint Traft', 'Lightning Bolt', 'Restoration Angel', 'Cryptic Command'] });

  const field = c => c.turn && c.G.step.startsWith('main'), left = (G, x) => pt(G, x)[1] - x.damage, waiting = (c, x) => c.G.stack.some(s => s.ctrl === c.p && (s.target === x.oid || s.two === x.oid)), value = (c, l) => sum(l, x => worth(c.G, x)), pow = (G, x) => Math.max(0, (pt(G, x) || [0])[0]);
  const arts = l => l.filter(x => !x.faceDown && type(x.name, 'Artifact')), handLands = c => c.P.hand.filter(x => land(x.name)), metal = c => arts(c.mine).length >= 3, rich = (c, n) => !!plan(c.G, c.o, cost(String(n))), has = (G, x, k) => kwOf(G, x).includes(k), foeHas = (c, f) => sum((PM.DECKS[c.foe] || { main: [] }).main, ([n, q]) => f(n) ? q : 0);
  const act = (c, x, i) => c.acts.find(a => a.k === 'abil' && a.c === x.oid && (i === undefined || a.i === i)), landed = c => c.P.landed === c.G.turn, poison = P => 10 - (P.poison || 0), sidOk = (c, spec, n, t) => legal(c.G, spec, c.p, n).includes(t.sid);
  // Cast it from hand, or from the graveyard once Snapcaster Mage has lent it flashback.
  const cast = (c, n, p, v) => { const a = v ? c.get('cast', n, v) : c.get('cast', n, 'normal') || c.get('cast', n, 'flash'); return a && c.go(a, p || {}); };
  // Phyrexian mana: the most life while life is plentiful, otherwise the most mana.
  const phy = (c, n, p) => { const l = c.acts.filter(a => a.k === 'cast' && a.v === 'normal' && c.name(a) === n); if (!l.length) return; const a = c.P.life > 8 && !/^[mp]burn$/.test(c.foe) ? l[l.length - 1] : l[0]; return a.pl && c.P.life - 2 * a.pl < 3 ? undefined : c.go(a, p || {}); };

  // ---------- removal ----------
  const lose = x => x.token ? 1 : 0;
  function targets(c, spec, n) { const l = legal(c.G, spec, c.p, n); return c.their.filter(x => l.includes(x.oid) && !waiting(c, x)); }
  // [name, targets, what it can kill, how good the target has to be]. Cheap and narrow ones come first.
  const dies = n => (c, x) => left(c.G, x) <= n && !x.regen, any = () => true;
  const KILL = [['Twisted Image', 'creature', (c, x) => pt(c.G, x)[0] <= 0, 1], ['Piracy Charm', 'creature', dies(1), 2.5], ['Rending Volley', 'whiteOrBlue', dies(4), 3], ['Combust', 'whiteOrBlue', dies(5), 3], ['Galvanic Blast', 'any', (c, x) => dies(metal(c) ? 4 : 2)(c, x), 4], ['Roast', 'ground', dies(5), 3.5], ['Lightning Bolt', 'any', dies(3), 3.5], ['Lightning Helix', 'any', dies(3), 3.5], ['Terminate', 'creature', any, 4], ['Abrupt Decay', 'cheap', any, 4], ['Dismember', 'creature', (c, x) => pt(c.G, x)[1] - x.damage <= 5, 4.5], ['Path to Exile', 'creature', any, 5], ['Slaughter Pact', 'nonblack', (c, x) => c.lands.length >= 3, 5], ['Vapor Snag', 'creature', any, 6], ['Maelstrom Pulse', 'nonland', any, 5]];
  // Which half of a card with a choice kills something.
  const HALF = { 'Piracy Charm': 1, 'Izzet Charm': 1, Abrade: 0, 'Lightning Axe': 0 }, PAID = ['Dismember', 'Gut Shot'];
  function zap(c, bar = 0) {
    const { G } = c; let a, t; bar -= c.hit * 3 >= c.P.life ? 2 : c.hit * 5 >= c.P.life || c.P.hand.length >= 6 ? 1 : 0;
    for (const [n, spec, f, least] of KILL) { if (!c.get('cast', n, 'normal') && !c.get('cast', n, 'flash')) continue; t = top(targets(c, spec, n).filter(x => f(c, x)), x => worth(G, x) - lose(x), least + bar); if (!t) continue; a = PAID.includes(n) ? phy(c, n, { target: t.oid }) : cast(c, n, { target: t.oid, mode: HALF[n] }); if (a) return a; }
    // Searing Blaze: with a land this turn it kills most of what it meets.
    if (c.get('cast', 'Searing Blaze', 'normal') && !(field(c) && !c.P.landPlayed && handLands(c).length)) { const n = landed(c) ? 3 : 1; if (t = top(targets(c, 'creature', 'Searing Blaze').filter(x => dies(n)(c, x)), x => worth(G, x), 2)) return cast(c, 'Searing Blaze', { target: c.face, blaze: t.oid }); }
    if (field(c) && c.get('cast', 'Chained to the Rocks') && (t = top(targets(c, 'theirCreature', 'Chained to the Rocks'), x => worth(G, x), 4 + bar))) { c.mind.chain = t.oid; return cast(c, 'Chained to the Rocks'); }
    if (a = command(c, bar)) return a;
  }
  // Kolaghan's Command and Dromoka's Command: the best two halves.
  function command(c, bar) {
    const { G } = c; let t, a;
    if (a = c.get('cast', "Kolaghan's Command", 'normal') || c.get('cast', "Kolaghan's Command", 'flash')) {
      const n = "Kolaghan's Command", l = legal(G, 'artifact', c.p, n), art = top(arts(c.theirs).filter(x => l.includes(x.oid) && !waiting(c, x)), x => worth(G, x)), hit = top(targets(c, 'any', n).filter(x => dies(2)(c, x)), x => worth(G, x)), back = top(c.P.gy.filter(x => type(x.name, 'Creature')), x => V[x.name] ?? 5), hand = c.O.hand.length;
      const v = [back ? 3.5 : -9, hand ? (hand <= 2 ? 3 : 2) : -9, art ? worth(G, art) : -9, hit ? worth(G, hit) : c.O.life <= 6 ? 2.5 : .8], pick = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], b = best([0, 1, 2, 3, 4, 5], i => v[pick[i][0]] + v[pick[i][1]] - (pick[i].includes(2) && pick[i].includes(3) && art === hit ? 5 : 0));
      if (b[1] >= 5.5 + bar || c.O.life <= 2) { const aims = { 0: back && back.oid, 1: c.face, 2: art && art.oid, 3: c.O.life > 2 && hit ? hit.oid : c.face }; return c.go(a, { mode: c.O.life <= 2 ? 4 : b[0], aims: (c.O.life <= 2 ? [1, 3] : pick[b[0]]).map(i => aims[i]) }); }
    }
    if (a = c.get('cast', "Dromoka's Command", 'normal')) {
      const n = "Dromoka's Command", mine = top(c.my.filter(x => legal(G, 'myCreature', c.p, n).includes(x.oid)), x => pt(G, x)[0]), foe = mine && top(targets(c, 'theirCreature', n).filter(x => left(G, x) <= pt(G, mine)[0] + 1), x => worth(G, x), 3.5 + bar), ench = c.theirs.filter(x => type(x.name, 'Enchantment')); if (foe) return c.go(a, ench.length === 1 && left(G, foe) <= pt(G, mine)[0] ? { mode: 4, aims: [c.face, mine.oid, foe.oid] } : { mode: 5, aims: [mine.oid, mine.oid, foe.oid] });
      if (mine && ench.length === 1 && worth(G, ench[0]) >= 5) return c.go(a, { mode: 3, aims: [c.face, mine.oid] });
    }
  }
  // Artifacts and enchantments.
  function wreck(c) {
    const { G } = c, l = c.theirs.filter(x => !x.faceDown && !isLand(x) && (type(x.name, 'Enchantment') || type(x.name, 'Artifact') || type(x.name, 'Planeswalker')) && !waiting(c, x)); let a, t; if (!l.length) return;
    const A = arts(l), mineA = arts(c.mine), gain = value(c, A) - value(c, mineA);
    if (gain >= 8) for (const n of ['Creeping Corrosion', 'Shatterstorm']) if (a = cast(c, n)) return a;
    if (value(c, l.filter(x => !type(x.name, 'Planeswalker'))) - value(c, c.mine.filter(x => type(x.name, 'Artifact') || type(x.name, 'Enchantment'))) >= 8 && (a = cast(c, 'Fracturing Gust'))) return a;
    if (field(c) && c.get('cast', 'Shattering Spree') && (t = top(A.filter(x => legal(G, 'artifact', c.p, 'Shattering Spree').includes(x.oid)), x => worth(G, x), 2))) return cast(c, 'Shattering Spree', { target: t.oid, copies: A.length - 1 });
    if (c.get('cast', 'Wear // Tear')) { const art = top(A.filter(x => legal(G, 'artifact', c.p, 'Wear').includes(x.oid)), x => worth(G, x), 3), en = top(l.filter(x => type(x.name, 'Enchantment') && x !== art && legal(G, 'enchantment', c.p, 'Tear').includes(x.oid)), x => worth(G, x), 3); if (art && en && (a = c.get('cast', 'Wear // Tear', 'both'))) return c.go(a, { aims: [art.oid, en.oid] }); if (art && worth(G, art) >= 4 && (a = c.get('cast', 'Wear // Tear', 'left'))) return c.go(a, { target: art.oid }); if (en && worth(G, en) >= 4 && (a = c.get('cast', 'Wear // Tear', 'right'))) return c.go(a, { target: en.oid }); }
    for (const [n, spec, least] of [["Nature's Claim", 'artOrEnch', 4.5], ['Destructive Revelry', 'artOrEnch', 3.5], ['Abrupt Decay', 'cheap', 5], ['Maelstrom Pulse', 'nonland', 5.5]]) { const ok = legal(G, spec, c.p, n); t = c.held(n) && top(l.filter(x => ok.includes(x.oid)), x => worth(G, x), least); if (t && (a = cast(c, n, { target: t.oid }))) return a; }
  }
  // Damage and destruction to the whole table.
  function sweep(c) {
    const { G } = c; if (!field(c)) return; let a; const net = f => value(c, c.their.filter(f)) - value(c, c.my.filter(f)), weak = n => x => left(G, x) <= n && !x.regen && !has(G, x, 'indestructible'), fly = x => has(G, x, 'flying'), need = c.hit * 3 >= c.P.life ? 3.5 : 6;
    if (net(weak(3)) >= need && (a = cast(c, 'Anger of the Gods'))) return a; if (net(x => true) >= need + 1.5 && (a = cast(c, 'Damnation'))) return a; if (net(x => weak(2)(x) && !type(x.name, 'Artifact')) >= need && (a = cast(c, 'Whipflare'))) return a;
    if (c.get('cast', 'Firespout')) { const b = best([0, 1, 2], i => net(x => weak(3)(x) && (i === 2 || fly(x) === (i === 1)))); if (b[1] >= need) return cast(c, 'Firespout', { mode: b[0] }); }
    if (value(c, c.their.filter(weak(1))) >= 3.5) { if (a = c.get('cast', 'Electrickery', 'over')) return c.go(a); const t = top(targets(c, 'theirCreature', 'Electrickery').filter(weak(1)), x => worth(G, x), 3); if (t && (a = cast(c, 'Electrickery', { target: t.oid }))) return a; }
    if (!c.has("Night of Souls' Betrayal") && net(weak(1)) >= 4 && (a = cast(c, "Night of Souls' Betrayal"))) return a; if (c.tlands.filter(x => PM.RULES.landSubs(G, x).includes('Island')).length - c.lands.filter(x => PM.RULES.landSubs(G, x).includes('Island')).length >= 2 && (a = cast(c, 'Boil'))) return a;
    const salt = top(c.tlands.filter(x => legal(G, 'nonbasic', c.p, 'Sowing Salt').includes(x.oid)), x => worth(G, x), 5); if (salt && (a = cast(c, 'Sowing Salt', { target: salt.oid }))) return a;
    // Oblivion Stone: when what they have outweighs what we lose.
    const st = c.has('Oblivion Stone'); if (st && (a = act(c, st, 1))) { const f = l => value(c, l.filter(x => !isLand(x) && !x.fate && x !== st)); if (f(c.theirs) - f(c.mine) >= (c.hit * 2 >= c.P.life ? 3 : 7)) return c.go(a); }
  }

  // ---------- when to cast what ----------
  const threat = c => ({ target: c.face }), once = n => c => !c.has(n) && {}, late = c => c.G.step === 'main2' && {}, dead = P => P.gy.length;
  Object.assign(WHEN, {
    'Inquisition of Kozilek': c => c.O.hand.length > 0 && threat(c), 'Liliana of the Veil': c => !c.has('Liliana of the Veil') && {}, "Night of Souls' Betrayal": () => null, 'Nihil Spellbomb': once('Nihil Spellbomb'), 'Olivia Voldaren': once('Olivia Voldaren'), 'Keranos, God of Storms': once('Keranos, God of Storms'), 'Jace, Architect of Thought': once('Jace, Architect of Thought'),
    'Deceiver Exarch': c => kin(c) !== 'mtwin' && {}, Pestermite: c => kin(c) !== 'mtwin' && {}, 'Teferi, Mage of Zhalfir': () => null, 'Aven Mindcensor': () => null, 'Restoration Angel': () => null, 'Snapcaster Mage': c => snapNow(c) && {}, 'Serum Visions': all, 'Thought Scour': c => ({ target: c.me }), 'Gitaxian Probe': c => (c.P.life > 6 || c.acts.some(a => a.k === 'cast' && !a.pl && c.name(a) === 'Gitaxian Probe')) && threat(c),
    "Grafdigger's Cage": once("Grafdigger's Cage"), 'Mox Opal': c => !c.has('Mox Opal') && {}, 'Springleaf Drum': c => c.count('Springleaf Drum') < 2 && {}, 'Cranial Plating': c => c.count('Cranial Plating') < 2 && {}, 'Compulsive Research': c => ({ target: c.me }), 'Search for Tomorrow': all, 'Collected Company': c => c.P.lib.length > 6 && c.G.step === 'main2' && !c.mine.some(x => x.name === 'Gavony Township') && false,
    'Spreading Seas': c => { const l = legal(c.G, 'land', c.p, 'Spreading Seas'), t = top(c.tlands.filter(x => l.includes(x.oid) && !PM.RULES.landSubs(c.G, x).includes('Island')), x => worth(c.G, x) + (isBasic(x) ? 0 : 1)); return t && { target: t.oid }; }, 'Lingering Souls': all, 'Leyline of Sanctity': once('Leyline of Sanctity'), 'Leyline of the Void': once('Leyline of the Void'), "Dragon's Claw": all, 'Stony Silence': c => !c.has('Stony Silence') && arts(c.mine).length < 2 && {},
    'Ancient Stirrings': all, 'Sylvan Scrying': all, 'Chromatic Star': all, 'Expedition Map': all, 'Karn Liberated': once('Karn Liberated'), 'Ugin, the Spirit Dragon': once('Ugin, the Spirit Dragon'), 'Oblivion Stone': c => !c.has('Oblivion Stone') && {}, 'Emrakul, the Aeons Torn': all, 'Carrion Call': () => null, 'Timely Reinforcements': c => (c.P.life < c.O.life) + (c.my.length < c.their.length) >= (c.P.life <= 8 ? 1 : 2) && {},
    'Fulminator Mage': all, 'Fiend Hunter': c => targets(c, 'creature', 'Fiend Hunter').some(x => worth(c.G, x) >= 3) && {}, 'Tidebinder Mage': c => (targets(c, 'theirRG', 'Tidebinder Mage').length > 0 || c.lands.length >= 4 || c.my.length < 2) && {}, 'Kira, Great Glass-Spinner': once('Kira, Great Glass-Spinner'), 'Melira, Sylvok Outcast': once('Melira, Sylvok Outcast'), 'Geist of Saint Traft': once('Geist of Saint Traft'), 'Tasigur, the Golden Fang': once('Tasigur, the Golden Fang'), 'Linvala, Keeper of Silence': once('Linvala, Keeper of Silence'),
    'Viridian Corrupter': c => (arts(c.theirs).some(x => legal(c.G, 'artifact', c.p, 'Viridian Corrupter').includes(x.oid)) || !arts(c.mine).length) && {}, 'Vexing Devil': all, 'Eternal Witness': c => (c.P.gy.length > 0 || c.my.length < 2) && {}, 'Dryad Arbor': all, 'Orzhov Pontiff': c => c.their.some(x => left(c.G, x) <= 1) && {}, 'Eidolon of the Great Revel': c => c.P.life > 4 && {}, 'Eidolon of Rhetoric': once('Eidolon of Rhetoric'), 'Reveillark': all,
  });
  { const was = WHEN['Blood Moon']; WHEN['Blood Moon'] = c => PM.DECKS[c.foe] && (PM.DECKS[c.deck] || {}).mo && c.G.cl ? !c.has('Blood Moon') && c.tlands.filter(x => !isBasic(x)).length >= 2 && {} : was ? was(c) : {}; const ed = WHEN['Engineered Explosives']; WHEN['Engineered Explosives'] = c => ed(c); }

  // ---------- Snapcaster Mage ----------
  const SNAP = { 'Lightning Bolt': 6, 'Lightning Helix': 6.5, Terminate: 6.5, 'Path to Exile': 6.5, "Kolaghan's Command": 7, Electrolyze: 6, 'Serum Visions': 4, 'Gitaxian Probe': 3.5, 'Thought Scour': 3, Remand: 1, 'Cryptic Command': 4, Roast: 6, 'Peer Through Depths': 5, 'Compulsive Research': 5.5, 'Spell Snare': 1, Dispel: 1, 'Twisted Image': 2 };
  function snapFor(c, mana) {
    const { G } = c, big = top(c.their, x => worth(G, x)), burn = n => c.O.life <= 6 || c.their.some(x => left(G, x) <= T.FACE[n] && worth(G, x) >= 3.5);
    return top(c.P.gy.filter(x => type(x.name, 'Instant') || type(x.name, 'Sorcery')), x => { const d = CARDS[x.name]; let v = SNAP[x.name] ?? 2; if (d.mv > mana) return 0; if (T.FACE[x.name] && !burn(x.name)) v -= 3; if (['Terminate', 'Path to Exile', 'Roast'].includes(x.name) && !(big && worth(G, big) >= 4)) v -= 5; if (!c.turn && type(x.name, 'Sorcery')) return 0; return v; });
  }
  const snapNow = c => { const x = snapFor(c, c.open - 2); return x && (SNAP[x.name] ?? 2) >= 3.5 && (c.lands.length >= 3 || c.open >= 2 + CARDS[x.name].mv) && c.open >= 2 + CARDS[x.name].mv; };

  // ---------- planeswalkers ----------
  function walkers(c) {
    const { G } = c; let w, a; const go = (x, i, p) => { const y = act(c, x, i); return y && c.go(y, p); }, threats = c.their.filter(x => pow(G, x) > 0);
    if (w = c.has('Liliana of the Veil')) {
      const v = c.their.map(x => worth(G, x)).sort((x, y) => x - y)[0]; if (w.counters >= 6 && c.theirs.length >= 4 && (a = go(w, 2, { target: c.face }))) return a; if (c.their.length && (c.their.length === 1 && v >= 2.5 || v >= 4) && w.counters >= 2 && (a = go(w, 1, { target: c.face }))) return a;
      if ((c.G.step === 'main2' || !c.P.hand.some(x => c.acts.some(y => y.c === x.oid))) && (c.O.hand.length || c.P.hand.length === 0 || w.counters < 6) && (a = go(w, 0))) return a;
    }
    if (w = c.has('Karn Liberated')) { const t = top(c.theirs.filter(x => legal(G, 'permanent', c.p, 'Karn Liberated').includes(x.oid)), x => worth(G, x) + (isLand(x) ? 1.5 : 0) + (isCreature(G, x) && !x.sick ? 1 : 0), w.counters > 3 ? 3 : 5); if (t && (threats.length || !c.O.hand.length || worth(G, t) >= 5) && (a = go(w, 1, { target: t.oid }))) return a; if (a = go(w, 0, { target: c.face })) return a; }
    if (w = c.has('Ugin, the Spirit Dragon')) {
      if (w.counters >= 10 && (a = go(w, 2))) return a; const col = l => l.filter(x => !x.faceDown && colorsOf(G, x).length && !isLand(x)), b = best([...Array(w.counters).keys()], x => value(c, col(c.theirs).filter(y => base(y).mv <= x)) - value(c, col(c.mine).filter(y => base(y).mv <= x)) - x * .4); if (b && b[1] >= 6 && (a = go(w, 1, { x: b[0] }))) return a;
      const t = top(targets(c, 'any', 'Ugin, the Spirit Dragon').filter(x => left(G, x) <= 3), x => worth(G, x), 2); return go(w, 0, { target: t && c.O.life > 3 ? t.oid : c.face });
    }
    if (w = c.has('Jace, Architect of Thought')) { if (w.counters >= 8 && (a = go(w, 2))) return a; if (threats.length <= c.my.length && w.counters >= 3 && c.P.lib.length > 6 && (a = go(w, 1))) return a; return go(w, 0); }
  }

  // ---------- creatures and lands with something to do ----------
  function skills(c) {
    const { G, P } = c, end = !c.turn && G.step === 'end', main = field(c), m2 = main && G.step === 'main2'; let a, x, t;
    // Scavenging Ooze eats creatures first, then whatever helps them.
    if ((x = c.has('Scavenging Ooze')) && (end || m2 && !c.P.hand.some(y => c.acts.some(z => z.k === 'cast' && z.c === y.oid) && !T.NOT.has(y.name)) || c.mind.eat) && legal(G, 'gyCard', c.p, 'Scavenging Ooze').length) { t = top([...c.O.gy, ...P.gy.filter(y => type(y.name, 'Creature') || CARDS[y.name].flash)].filter(y => legal(G, 'gyCard', c.p, 'Scavenging Ooze').includes(y.oid) && !G.stack.some(s => s.target === y.oid)), y => (type(y.name, 'Creature') ? 4 : y.owner === c.o && (c.has('Tarmogoyf') ? 0 : 1)) + (y.owner === c.o ? 1 : 0), 2); if (t && (a = c.use('Scavenging Ooze', t.oid))) return a; }
    if (x = c.has('Olivia Voldaren')) { t = top(targets(c, 'otherCreature', 'Olivia Voldaren').filter(y => left(G, y) <= 1), y => worth(G, y)) || (c.open >= 4 || end) && top(targets(c, 'otherCreature', 'Olivia Voldaren').filter(y => left(G, y) <= Math.floor(c.open / 2)), y => worth(G, y)); if (t && (a = act(c, x, 0))) return c.go(a, { target: t.oid }); if (main && (a = act(c, x, 1)) && (t = top(targets(c, 'vampire', 'Olivia Voldaren'), y => worth(G, y), 3))) return c.go(a, { target: t.oid }); }
    if (end && P.lib.length > 8 && (a = c.use('Tasigur, the Golden Fang'))) return a; if (end && P.lib.length > 4 && P.hand.some(y => K.keep(c, y) < 5) && (a = c.use('Desolate Lighthouse'))) return a;
    if (main && (x = c.has('Steel Overseer')) && c.my.filter(y => type(y.name, 'Artifact')).length >= 1 && (a = act(c, x))) return c.go(a);
    if (c.my.length >= 2 && (G.step === 'main1' && c.my.filter(y => !y.sick && !y.tapped).length >= 2 || end) && (a = c.use('Gavony Township'))) return a;
    // Fulminator Mage and Tectonic Edge look for a land worth it.
    const land1 = top(c.tlands.filter(y => legal(G, 'nonbasic', c.p, 'Tectonic Edge').includes(y.oid) && !waiting(c, y)), y => worth(G, y) + (c.tlands.length <= 3 ? 2 : 0) + (/^Urza's|Valakut|Nexus/.test(y.name) ? 3 : 0), 5); if (land1 && main && (a = c.use('Fulminator Mage', land1.oid) || c.lands.length >= 4 && (c.use('Tectonic Edge', land1.oid) || /^Urza's|Valakut|Nexus|Colonnade|Ravine/.test(land1.name) && c.use('Ghost Quarter', land1.oid)))) return a;
    // A chump-blocking Sakura-Tribe Elder leaves a land behind; so does one with nothing to block.
    if ((x = c.has('Sakura-Tribe Elder')) && (G.combat && G.step === 'block' && G.combat.att.some(y => y.by.includes(x.oid)) || end && !c.their.length || c.top && c.top.target === x.oid) && (a = act(c, x))) return c.go(a);
    if ((end || c.O.gy.length >= 4 && ['Tarmogoyf', 'Snapcaster Mage'].some(n => c.theirs.some(y => y.name === n))) && c.O.gy.length >= 3 && (a = c.use('Nihil Spellbomb', c.face))) return a;
    if (main && (a = drone(c))) return a;
  }
  // Tron's machinery, and Eye of Ugin.
  function drone(c) {
    const { G } = c; let a; if (!tronned(c) && (a = c.use('Expedition Map'))) return a; if (c.open >= 4 && (a = c.use('Expedition Map'))) return a; if (c.lands.length >= 6 && c.P.hand.every(x => land(x.name) || CARDS[x.name].mv > c.open) && (a = c.use('Eye of Ugin'))) return a;
    // Stars and Spheres turn colorless mana green, and into cards.
    if (c.P.lib.length > 4) for (const n of ['Chromatic Star', 'Chromatic Sphere']) { const green = c.P.hand.some(x => ['Ancient Stirrings', 'Sylvan Scrying', "Nature's Claim"].includes(x.name) && !c.acts.some(y => y.k === 'cast' && y.c === x.oid)), red = c.P.hand.some(x => x.name === 'Pyroclasm'); if ((green || G.step === 'main2') && c.open >= 1 && (a = c.use(n))) { c.mind.ink = green ? 4 : red ? 3 : 4; return a; } }
  }
  const TRON = ["Urza's Mine", "Urza's Power Plant", "Urza's Tower"], tronned = c => TRON.every(n => c.has(n)), missing = c => TRON.filter(n => !c.has(n) && !c.held(n));
  // Lands that turn into creatures attack when nothing good would stop them.
  const STIR = { 'Celestial Colonnade': [5, 4, 4, 1], 'Raging Ravine': [4, 3, 3], 'Stirring Wildwood': [3, 3, 4], 'Inkmoth Nexus': [1, 1, 1, 1], 'Blinkmoth Nexus': [1, 1, 1, 1] };
  function stir(c) {
    const { G } = c; if (!c.turn || G.step !== 'main1' || c.top) return;
    for (const n in STIR) { const [m, p, , fly] = STIR[n], x = c.mine.find(y => y.name === n && !y.ape && !y.tapped && !y.sick); if (!x || c.open < m + 1 || c.my.some(y => y.name === n && y.ape && y.tapped)) continue; const stop = c.their.some(y => !y.tapped && (fly ? has(G, y, 'flying') || has(G, y, 'reach') : true) && (pt(G, y)[1] >= p || pt(G, y)[0] >= STIR[n][2] && worth(G, y) < 5)); if (stop) continue; if (n === 'Inkmoth Nexus' && kin(c) === 'maffinity' && !c.has('Cranial Plating') && !(c.O.poison > 3) && c.my.length > 1) continue; const a = act(c, x, 0); if (a) return c.go(a); }
  }

  // ---------- plays with the cards of this format ----------
  function before(c) {
    const { G, P } = c, end = !c.turn && G.step === 'end', main = field(c), war = G.step === 'attack' && G.combat && !c.turn; let a, t; if (c.top) return;
    if (a = tricks(c)) return a;
    // Before a dangerous attack: tap the attackers.
    if (!c.turn && G.step === 'begincombat' && c.hit) {
      if ((c.hit * 2 >= P.life || c.hit >= 5 && c.their.length > 1) && (a = cast(c, 'Cryptic Command', { mode: 5 }))) return a;
      if (c.hit * 2 >= P.life) for (const n of ['Deceiver Exarch', 'Pestermite']) if (a = cast(c, n)) return a;
    }
    if (main) { if (a = walkers(c)) return a; }
    if (main || end || war && c.hit) { if (a = kin(c) === 'mburn' && main ? null : zap(c, war || main ? 0 : -.5)) return a; if ((main || end) && (a = wreck(c))) return a; }
    if (main && (a = sweep(c))) return a; if (a = skills(c)) return a;
    if (end) {
      for (const n of ['Restoration Angel', 'Aven Mindcensor', 'Teferi, Mage of Zhalfir']) if (!(n[0] === 'T' && c.has(n)) && (a = cast(c, n))) return a; if (kin(c) !== 'mtwin') for (const n of ['Pestermite', 'Deceiver Exarch']) if (a = cast(c, n)) return a;
      if (P.lib.length > 6 && (a = cast(c, 'Collected Company') || chord(c) || cast(c, 'Carrion Call') || cast(c, 'Peer Through Depths') || cast(c, 'Thought Scour', { target: c.me }))) return a; if (snapNow(c) && !['mdelver'].includes(kin(c)) && (a = cast(c, 'Snapcaster Mage'))) return a;
      // Spare burn at the end of their turn.
      if (P.hand.filter(x => !land(x.name)).length >= 4 && !c.their.length && (a = cast(c, 'Electrolyze', { target: c.face }))) return a;
      if (P.life <= 8 && (a = cast(c, 'Feed the Clan'))) return a; const r = targets(c, 'repeal', 'Repeal'); if ((t = top(r, x => x.token ? 5 : worth(G, x), 4)) && (a = cast(c, 'Repeal', { target: t.oid }))) return a;
    }
  }
  // Restoration Angel saves a creature that is about to die, and Teferi or Exarch come down whenever they can.
  const TRICK = { mtwin: twin, mburn: burn, maffinity: affinity, mscape: scape, mcompany: company, minfect: infect, mtron: tron, mzoo: zoo };
  function tricks(c) { const f = TRICK[kin(c)]; return pumpUp(c) || (f && f(c)); }

  // ---------- pump spells ----------
  // [name, how much, mana, variant]
  function boosts(c, x) {
    const out = [], n = m => c.P.hand.filter(y => y.name === m).length, gy = c.P.gy.length, push = (name, v, m, how) => { for (let i = 0; i < n(name); i++) if (c.get('cast', name, how || 'normal')) out.push({ n: name, v, m, how }); };
    push('Mutagenic Growth', 2, 0); push('Groundswell', landed(c) ? 4 : 2, 1); if (c.get('cast', 'Vines of Vastwood', 'kick')) push('Vines of Vastwood', 4, 2, 'kick'); push('Become Immense', 6, Math.max(1, 6 - gy)); push('Might of Old Krosa', 2, 1); push('Mutagenic Growth', 0, 0); const p = c.mine.find(y => y.name === 'Pendelhaven' && !y.tapped); if (p && (pt(c.G, x) || [1, 1]).join() === '1,1') out.push({ n: 'Pendelhaven', v: 1, m: 1, use: 1 }); return out.filter(y => y.v).sort((a, b) => b.v / (b.m + .5) - a.v / (a.m + .5));
  }
  const fit = (l, open) => { let m = open, v = 0; const out = []; for (const x of l) if (x.m <= m && !(x.n === 'Become Immense' && out.some(y => y.n === x.n))) { m -= x.m; v += x.v; out.push(x); } return { v, out }; };
  const doPump = (c, b, x) => b.use ? c.use(b.n, x.oid) : b.n === 'Mutagenic Growth' ? phy(c, b.n, { target: x.oid }) : cast(c, b.n, { target: x.oid }, b.how);
  function pumpUp(c) {
    const { G, O } = c; if (!c.turn || !G.combat || G.step !== 'block') return;
    const open = G.combat.att.filter(x => !x.by.length && !x.blocked && !x.at).map(x => find(G, x.a)).filter(x => x && isCreature(G, x) && legal(G, 'creature', c.p, 'Groundswell').includes(x.oid)), sick = open.filter(x => has(G, x, 'infect')), well = open.filter(x => !has(G, x, 'infect')); let a;
    for (const [l, need] of [[sick, poison(O)], [well, O.life]]) {
      if (!l.length) continue; const now = sum(l, x => pow(G, x) * (has(G, x, 'double strike') ? 2 : 1)); if (now >= need) return; const x = top(l, y => pow(G, y)), f = fit(boosts(c, x), c.open), rush = c.acts.find(y => y.k === 'abil' && c.name(y) === 'Ghor-Clan Rampager'), cmd = c.held("Atarka's Command") && c.get('cast', "Atarka's Command");
      if (now + f.v >= need) { for (const b of f.out) if (a = doPump(c, b, x)) return a; }
      if (l === well) { if (cmd && now + open.length + 3 >= need && c.open >= 2) return cast(c, "Atarka's Command", { mode: 4 }); if (rush && now + 4 >= need) return c.go(rush, { target: x.oid }); if (cmd && open.length >= 2) return cast(c, "Atarka's Command", { mode: 4 }); if (rush && c.lands.length < 4 && c.P.hand.length <= 3) return c.go(rush, { target: x.oid }); }
      // A good half of the poison now, when the rest can follow.
      if (l === sick && f.v && now + f.v >= need / 2 && c.P.hand.length >= 4 && f.out[0].n !== 'Vines of Vastwood') if (a = doPump(c, f.out[0], x)) return a;
    }
    // Bloodrush wins a fight.
    const rush = c.acts.find(y => y.k === 'abil' && c.name(y) === 'Ghor-Clan Rampager'); if (rush) for (const f of G.combat.att) { const x = find(G, f.a), l = f.by.map(o => find(G, o)).filter(Boolean); if (!x || !l.length || !legal(G, 'attacker', c.p, 'Ghor-Clan Rampager').includes(x.oid)) continue; const hit = sum(l, y => pow(G, y)), lost = hit >= left(G, x), kill = l.some(y => left(G, y) <= pow(G, x)); if ((lost && hit < left(G, x) + 4 || !kill) && pow(G, x) + 4 >= Math.min(...l.map(y => left(G, y))) && value(c, l) >= 3.5) return c.go(rush, { target: x.oid }); }
  }

  // ---------- Splinter Twin ----------
  const PAIR = ['Deceiver Exarch', 'Pestermite'];
  function twin(c) {
    const { G, O } = c, end = !c.turn && G.step === 'end'; let a; const wearer = c.my.find(x => PAIR.includes(x.name) && G.bf.some(y => y.on === x.oid && y.name === 'Splinter Twin'));
    if (field(c)) {
      if (wearer && G.step === 'main1' && !PM.confined(G, c.o)) { const n = c.my.filter(x => PAIR.includes(x.name) && x !== wearer && x.token), need = Math.min(34, Math.ceil(O.life / Math.max(1, pow(G, wearer))) + c.their.filter(x => !x.tapped).length); if (n.length < need) { const i = abilsOf(wearer, G).findIndex(y => /copy of this/i.test(y.label)), y = act(c, wearer, i); if (y) return c.go(y); } }
      if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a;
      if (!wearer && G.step === 'main1' && c.get('cast', 'Splinter Twin')) { const t = top(c.my.filter(x => PAIR.includes(x.name) && !x.sick && !x.tapped), x => x.name === 'Pestermite' ? 2 : 3); if (t) return cast(c, 'Splinter Twin', { target: t.oid }); }
    }
    // Under attack, one of them comes down early to block.
    if (!c.turn && G.step === 'attack' && G.combat && !c.top && c.hit * 3 >= c.P.life && (a = cast(c, 'Deceiver Exarch'))) return a;
    if (end) { const n = c.P.hand.filter(x => PAIR.includes(x.name)).length, on = c.my.some(x => PAIR.includes(x.name)); if (c.held('Splinter Twin') && !on || n > 1 || c.lands.length >= (on ? 6 : 4) || O.life <= 10) for (const x of PAIR) if (a = cast(c, x)) return a; }
  }

  // ---------- Burn ----------
  function burn(c) {
    const { G, P, O } = c, me = c.me; let a; if (!field(c)) { if (!c.turn && G.step === 'end' && legal(G, 'any', c.p, 'Lightning Bolt').includes(c.face) && P.hand.filter(x => !land(x.name)).length >= 3) for (const [n, p] of BURNS) if (type(n, 'Instant') && (a = cast(c, n, { target: c.face, ...p }))) return a; return; }
    if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a; for (const n of ['Goblin Guide', 'Monastery Swiftspear', 'Vexing Devil', 'Eidolon of the Great Revel', 'Grim Lavamancer', 'Kor Firewalker']) if (!(n[0] === 'E' && P.life <= 4) && (a = cast(c, n))) return a; if (a = zap(c, 1)) return a;
    if (G.step === 'main1' && c.my.some(x => x.name === 'Monastery Swiftspear' && !x.sick || x.name === 'Monastery Swiftspear') || G.step === 'main2') { if (a = c.use('Rift Bolt')) return a; if (!legal(G, 'any', c.p, 'Lightning Bolt').includes(c.face)) return; for (const [n, p] of BURNS) if (!(type(n, 'Instant') && G.step === 'main1' && O.life > 6) && !(n === 'Shard Volley' && O.life > 6) && !(n === "Atarka's Command" && c.my.length > 1 && O.life > 7 && G.step === 'main1') && (a = cast(c, n, { target: c.face, ...p }))) return a; }
  }
  const BURNS = [['Lava Spike'], ['Boros Charm', { mode: 0 }], ['Rift Bolt'], ['Skullcrack'], ["Atarka's Command", { mode: 0 }], ['Lightning Bolt'], ['Lightning Helix'], ['Shard Volley']];

  // ---------- Affinity ----------
  function affinity(c) {
    const { G, O } = c; let a; const n = arts(c.mine).length, rav = c.has('Arcbound Ravager');
    if (field(c)) {
      if (a = K.playLand(c)) return a; for (const x of ['Memnite', 'Ornithopter', 'Mox Opal', 'Springleaf Drum', 'Signal Pest', 'Cranial Plating', 'Arcbound Ravager', 'Steel Overseer', 'Vault Skirge']) if (!(x === 'Mox Opal' && c.has(x)) && (a = cast(c, x))) return a;
      if (G.step === 'main1') {
        // Cranial Plating goes on whoever will connect.
        const score = x => (x.sick && !has(G, x, 'haste') || x.tapped ? -9 : 0) + (has(G, x, 'flying') ? 4 : 0) + (x.name === 'Etched Champion' && metal(c) ? 4.5 : 0) + (has(G, x, 'infect') ? 5 : 0) + (c.their.some(y => !y.tapped && PM.canBlock(G, y, x)) ? 0 : 4) + (has(G, x, 'lifelink') ? 1.5 : 0) - (x.name === 'Steel Overseer' ? 3 : 0);
        for (const p of c.mine.filter(x => x.name === 'Cranial Plating')) { const ok = legal(G, 'myCreature', c.p, 'Cranial Plating'), t = top(c.my.filter(x => ok.includes(x.oid)), score, 0), on = find(G, p.on); if (!t || t === on || on && score(t) < score(on) + 2) continue; if ((a = act(c, p, 1) || act(c, p, 0))) return c.go(a, { target: t.oid }); }
      }
      return;
    }
    // Arcbound Ravager eats everything when that wins.
    if (rav && c.turn && G.step === 'block' && G.combat && act(c, rav)) { const free = G.combat.att.filter(x => !x.by.length && !x.blocked && !x.at).map(x => find(G, x.a)).filter(Boolean), dmg = sum(free, x => has(G, x, 'infect') ? 0 : pow(G, x)); if (free.includes(rav) && dmg < O.life && dmg + n - 1 - sum(free, x => x === rav ? 0 : 0) >= O.life) { const spare = arts(c.mine).filter(x => !free.includes(x) && !G.bf.some(y => y === x && y.on && free.some(f => f.oid === y.on))); if (dmg + spare.length >= O.life) return c.go(act(c, rav)); } }
  }

  // ---------- Scapeshift ----------
  const peak = n => CARDS[n].subs.includes('Mountain'), VAL = 'Valakut, the Molten Pinnacle';
  // What to sacrifice and find for the most damage: { dmg, kill: lands to sacrifice, val, mts }.
  function shift(c) {
    const { P } = c, L = c.lands, vals = L.filter(x => x.name === VAL).length, mts = L.filter(x => peak(x.name)), rest = L.filter(x => x.name !== VAL && !peak(x.name)), lv = P.lib.filter(x => x.name === VAL).length, lm = P.lib.filter(x => peak(x.name)).length; let win = { dmg: 0 };
    for (let k = 0; k <= mts.length; k++) for (let v = 0; v <= lv; v++) { const n = rest.length + k, m = Math.min(lm, n - v); if (m < 1) continue; const others = mts.length - k + m - 1, dmg = others >= 5 ? 3 * m * (vals + v) : 0; if (dmg > win.dmg) win = { dmg, kill: [...rest, ...mts.slice(0, k)], val: v, mts: m }; } return win;
  }
  function scape(c) {
    const { G, P, O } = c; let a; if (field(c)) {
      const s = c.get('cast', 'Scapeshift') && shift(c); if (s && s.dmg >= O.life && !(rich(c, 2) && O.hand.length && c.open < 6 && c.hit * 2 < P.life && c.lands.length < 9 && G.turn < 14)) { c.mind.shift = s; return cast(c, 'Scapeshift'); }
      if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a; if (a = c.use('Search for Tomorrow')) return a; if (s && s.dmg >= O.life) { c.mind.shift = s; return cast(c, 'Scapeshift'); }
    } else if (!c.turn && G.step === 'end' && P.lib.length > 8 && (a = cast(c, 'Peer Through Depths'))) return a;
  }

  // ---------- Abzan Company ----------
  const PERSIST = ['Kitchen Finks', 'Murderous Redcap'], CORE = ['Melira, Sylvok Outcast', 'Anafenza, Kin-Tree Spirit'], OUTLET = ['Cartel Aristocrat', 'Viscera Seer', 'Varolz, the Scar-Striped'];
  const pieces = c => { const on = l => l.some(n => c.has(n)); return { p: on(PERSIST), k: on(CORE), o: on(OUTLET) }; };
  // How much a creature is wanted now by Chord of Calling, Collected Company and the rest.
  function wish(c, n) {
    const s = pieces(c); let v = V[n] ?? 5; if (c.has(n) && type(n, 'Legendary')) return 0; if (c.count(n)) v -= .7; if (kin(c) !== 'mcompany') return v;
    if (CORE.includes(n) && !s.k) v += s.p && s.o ? 12 : s.p || s.o ? 3 : 1; if (OUTLET.includes(n) && !s.o) v += s.p && s.k ? 12 : s.p || s.k ? 3 : 1; if (PERSIST.includes(n)) v += (s.k && s.o && !s.p ? 12 : 1) + (s.k && s.o && n === 'Murderous Redcap' ? 14 : 0) + (n === 'Kitchen Finks' && c.P.life < 9 ? 2 : 0);
    if (n === 'Fiend Hunter' && c.their.some(x => worth(c.G, x) >= 5)) v += 2; if (n === 'Eternal Witness' && c.P.gy.some(x => ['Collected Company', 'Chord of Calling'].includes(x.name))) v += 2; if (n === 'Orzhov Pontiff') v += value(c, c.their.filter(x => left(c.G, x) <= 1)) - 2; if (n === 'Qasali Pridemage' && c.theirs.some(x => (type(x.name, 'Artifact') || type(x.name, 'Enchantment')) && worth(c.G, x) >= 5)) v += 2.5; if (['Birds of Paradise', 'Noble Hierarch', 'Wall of Roots'].includes(n)) v -= c.lands.length >= 4 ? 4 : 2; return v;
  }
  function chord(c, least = 9) {
    const a = c.get('cast', 'Chord of Calling'); if (!a) return; const max = c.open + c.my.filter(x => !x.tapped && !CARDS[x.name].mana).length - 3, t = top(c.P.lib.filter(x => type(x.name, 'Creature') && CARDS[x.name].mv <= max), x => wish(c, x.name), least); return t && c.go(a, { x: CARDS[t.name].mv });
  }
  function company(c) {
    const { G, P, O } = c, s = pieces(c); let a;
    if (s.p && s.k && s.o && (field(c) || G.step === 'end' || G.step === 'attack' || G.step === 'block')) { const cap = c.has('Murderous Redcap') && !c.has('Melira, Sylvok Outcast') ? true : true, x = c.has('Murderous Redcap') || (P.life < 60 && c.has('Kitchen Finks')); if (x && cap && !(x.plus && x.plus[0] < 0)) for (const n of OUTLET) if (a = c.use(n)) { c.mind.plan.sac = x.oid; return a; } }
    // With two pieces out, Chord finds the third at once.
    if ((field(c) || G.step === 'end') && s.p + s.k + s.o === 2 && (a = chord(c, 15))) return a;
    if (field(c)) { if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a; if (G.step === 'main2' && P.lib.length > 8 && c.my.length < 2 && (a = cast(c, 'Collected Company'))) return a; }
  }

  // ---------- Infect ----------
  function infect(c) {
    const { G } = c; let a; if (!field(c)) return;
    // When this attack can win, the mana is kept for it.
    if (G.step === 'main1' && !(c.P.hand.some(y => land(y.name)) && !c.P.landPlayed)) {
      const clear = (y, fly) => !c.their.some(w => !w.tapped && (fly ? has(G, w, 'flying') || has(G, w, 'reach') : PM.canBlock(G, w, y))), ex = c.my.filter(y => y.name === 'Noble Hierarch').length, l = [...c.my.filter(y => has(G, y, 'infect') && !y.sick && !y.tapped && clear(y)), ...c.lands.filter(y => y.name === 'Inkmoth Nexus' && !y.ape && !y.tapped && !y.sick && clear(y, true))];
      for (const x of l) { const nex = isLand(x) && !x.ape, f = fit(boosts(c, x).filter(b => !(nex && b.n === 'Pendelhaven') && b.n !== 'Might of Old Krosa'), c.open - (nex ? 2 : 0)), all = fit(boosts(c, x), c.open - (nex ? 2 : 0)); if ((nex ? 1 : pow(G, x)) + ex + all.v < poison(c.O)) continue; if (nex) return c.go(act(c, x, 0) || { k: 'pass' }); if (pow(G, x) + ex + f.v >= poison(c.O)) return { k: 'pass' }; break; }
    } const inf = c.my.filter(x => has(G, x, 'infect')).length; if (!inf) { for (const n of ['Glistener Elf', 'Blighted Agent', 'Necropede', 'Viridian Corrupter']) { if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a; if (a = cast(c, n)) return a; } }
    // Might of Old Krosa is best before combat, on someone who can't be blocked.
    if (G.step === 'main1' && c.held('Might of Old Krosa')) { const x = top(c.my.filter(y => has(G, y, 'infect') && !y.sick && !y.tapped && !c.their.some(w => !w.tapped && PM.canBlock(G, w, y)) && legal(G, 'creature', c.p, 'Groundswell').includes(y.oid)), y => pow(G, y)); if (x) { const f = fit(boosts(c, x).filter(b => b.n !== 'Might of Old Krosa'), c.open - 1), ex = c.my.filter(y => y.name === 'Noble Hierarch').length; if (pow(G, x) + ex + 4 + f.v >= poison(c.O) && !(c.P.hand.some(y => land(y.name)) && !c.P.landPlayed)) return cast(c, 'Might of Old Krosa', { target: x.oid }); } }
  }

  // ---------- Tron ----------
  function tron(c) { const { G } = c; let a; if (!field(c)) return; if (a = K.playLand(c)) return a; if (!tronned(c)) { for (const n of ['Expedition Map', 'Sylvan Scrying', 'Ancient Stirrings']) if (a = (n === 'Expedition Map' && c.has(n) && c.use(n)) || cast(c, n)) return a; } for (const n of ['Emrakul, the Aeons Torn', 'Karn Liberated', 'Ugin, the Spirit Dragon', 'Wurmcoil Engine']) if (!(c.has(n) && type(n, 'Legendary')) && (a = cast(c, n))) return a; if (c.open >= 9 || c.open >= 4 && c.their.length) { const s = c.has('Oblivion Stone'); if (!s && (a = cast(c, 'Oblivion Stone'))) return a; } }

  // ---------- Zoo ----------
  function zoo(c) { const { G, O } = c; let a; if (field(c)) { if (a = K.playLand(c)) return a; if (a = K.crack(c)) return a; if (a = c.my.length < 6 && cast(c, 'Burning-Tree Emissary')) return a; } }

  // ---------- answers to spells ----------
  function counters(c, t, d) {
    const G = c.G, f = !t.faceDown && d, out = [], mv = t.mv || 0, snap = t.card && mv >= 2; if (!f) return [['Remand', 4]];
    out.push(['Negate', d.types.includes('Creature') ? 99 : 4], ['Flashfreeze', sidOk(c, 'redOrGreenSpell', 'Flashfreeze', t) ? 4 : 99], ['Unified Will', c.my.length > c.their.length ? 4 : 99], ['Remand', snap ? 4.5 : t.v === 'flash' ? 3.5 : 7]); if (G.stack.some(s => s.trig) || true) out.push(['Counterflux', 5]); for (const n of ['Remand', 'Spell Snare']) if (c.P.gy.some(x => x.name === n && x.lent === G.turn)) out.push([n, 5, 'flash']); return out;
  }
  function answer(c) {
    const { G } = c, t = c.top; if (!t || t.ctrl === c.p) return; let a; const spell = PM.spells(G).includes(t), d = spell && !t.faceDown && CARDS[t.name], hot = d && /R/.test(d.colors), x = [t.target, t.two].map(o => typeof o === 'number' && find(G, o)).find(y => y && y.ctrl === c.p);
    if (G.stack.some(s => s.ctrl === c.p && (s.target === t.sid || x && s.target === x.oid))) return;
    if (x && isCreature(G, x) && worth(G, x) >= 4 && !['Boros Charm'].includes(t.name)) {
      const hurts = T.FACE[t.name] || 3, burnt = hot && T.FACE[t.name] !== undefined, ok = legal(G, 'creature', c.p, 'Vines of Vastwood').includes(x.oid);
      if (burnt && ok && left(G, x) <= hurts && left(G, x) + 2 > hurts && (a = phy(c, 'Mutagenic Growth', { target: x.oid }))) return a;
      if (ok && (a = cast(c, 'Vines of Vastwood', { target: x.oid }))) return a; const hue = d ? [...(t.ink || d.colors)][0] : null; if (hue && legal(G, 'myArtOrCreature', c.p, "Apostle's Blessing").includes(x.oid) && (a = phy(c, "Apostle's Blessing", { target: x.oid, color: 'WUBRG'.indexOf(hue) }))) return a;
      if (!subsOf(G, x).includes('Angel') && !x.token && c.name && (a = cast(c, 'Restoration Angel'))) { c.mind.blink = x.oid; return a; }
      if (['Terminate', 'Lightning Bolt', 'Electrolyze', 'Lightning Helix', 'Abrupt Decay'].includes(t.name) && x.name === 'Sakura-Tribe Elder' && (a = act(c, x))) return c.go(a);
      const s = c.has('Spellskite'); if (s && x !== s && worth(G, x) > worth(G, s) && legal(G, 'onStack', c.p, 'Spellskite').includes(t.sid) && !(burnt && hurts >= 4)) { a = act(c, s, 0) || (c.P.life > 6 && act(c, s, 1)); if (a) return c.go(a, { target: t.sid }); }
      if (x.name === 'Kitchen Finks' || x.name === 'Murderous Redcap') return;
    }
    // Pump spells on an infecting attacker go to Spellskite too.
    const w = [t.target].map(o => typeof o === 'number' && find(G, o))[0]; if (w && w.ctrl === c.o && spell && ['Become Immense', 'Groundswell', 'Might of Old Krosa', 'Mutagenic Growth', 'Vines of Vastwood', 'Splinter Twin'].includes(t.name)) {
      const s = c.has('Spellskite'); if (s && t.name !== 'Vines of Vastwood' && (a = act(c, s, 0) || (c.P.life > 4 && act(c, s, 1)))) return c.go(a, { target: t.sid }); if (t.name !== 'Vines of Vastwood') return zap2(c, w);
    }
    // Burn that would finish us: Skullcrack stops lifegain, Palm turns damage back.
    if (d && T.FACE[t.name] && t.target === c.me && c.P.life <= T.FACE[t.name] + 2 && (a = cast(c, 'Deflecting Palm', { palm: t.name }))) return a;
  }
  // Kill this creature now, with anything.
  function zap2(c, x) { for (const [n, spec, f] of KILL) if (!type(n, 'Sorcery') && legal(c.G, spec, c.p, n).includes(x.oid) && f(c, x)) { const a = PAID.includes(n) ? phy(c, n, { target: x.oid }) : cast(c, n, { target: x.oid, mode: HALF[n] }); if (a) return a; } }
  // With Splinter Twin's copy ability or Twin itself on the stack, kill the creature.
  const shot = c => { const t = c.top; if (!t || t.ctrl === c.p) return; const x = t.name === 'Splinter Twin' ? find(c.G, t.target) : /copy of this creature/i.test(t.text || '') && t.oid && find(c.G, t.oid); return x && x.ctrl === c.o && !c.G.stack.some(s => s.ctrl === c.p && s.target === x.oid) ? zap2(c, x) : undefined; };

  // ---------- answers to questions ----------
  // What a library search or a look at the top cards should bring.
  function need(c, n) {
    const { P } = c, miss = missing(c), lands = c.lands.length + handLands(c).length; if (land(n)) { if (kin(c) === 'mtron') return miss.includes(n) ? 12 : n === 'Eye of Ugin' && tronned(c) && !c.has(n) ? 7 : TRON.includes(n) ? 2 : lands < 3 ? 6 : 3; if (n === VAL) return c.has(n) ? 3 : 6; return lands < (K.wantLands[c.deck] || 4) ? 6.5 : 2; }
    let v = V[n] ?? 5; if (kin(c) === 'mtron') { const big = tronned(c) || c.lands.length >= 6; if (n === 'Karn Liberated') return big ? (c.has(n) ? 6 : 10.5) : miss.length ? 7 : 9.5; if (n === 'Expedition Map') return miss.length ? 11 : 4; if (n === 'Oblivion Stone') return c.their.length >= 2 ? 10.8 : 6.5; if (n === 'Emrakul, the Aeons Torn') return c.lands.length >= 9 ? 12 : 1; if (n === 'Wurmcoil Engine') return big ? 10 : 6; return v; }
    if (n === 'Scapeshift') return c.held(n) ? 5 : c.lands.length >= 5 ? 12 : 8; if (P.hand.some(x => x.name === n)) v -= 1; const w = (T.WANT[c.deck] || []).indexOf(n); return w >= 0 ? v + Math.max(0, 1.5 - w * .2) : v;
  }
  function choose(c, q, cs, by) {
    const { G, P } = c, mind = c.mind.plan || {}, set = o => q.from.includes(o) ? [o] : undefined, named = (...l) => { for (const n of l) { const x = cs.find(y => y.name === n); if (x) return [x.oid]; } };
    // Targets in a graveyard are asked for as a choice of cards.
    if (q.why === 'raise') { const o = aim(c, { ...q, options: q.from }); if (q.from.includes(o)) return [o]; }
    switch (q.why) {
      case 'dig': { if (!q.delve) return; const keep = x => (type(x.name, 'Creature') && ['Snapcaster Mage', "Kolaghan's Command"].some(n => c.held(n)) ? 3 : 0) + (type(x.name, 'Instant') && kin(c) === 'mdelver' ? 2 : 0) + (CARDS[x.name].flash ? 5 : 0) + (V[x.name] ?? 2) * .1, spare = P.hand.some(x => !land(x.name) && x.name !== q.src && CARDS[x.name].mv <= 2) || kin(c) === 'minfect'; return by(x => -keep(x), spare ? q.max : q.min); }
      case 'sift': { const x = top(cs, y => need(c, y.name)); return x && q.max ? [x.oid] : []; } case 'tutor': if (!['Expedition Map', 'Sylvan Scrying', 'Eye of Ugin', 'Jace, Architect of Thought'].includes(q.src)) return; if (q.src === 'Eye of Ugin') return named(...(c.open >= 8 || c.lands.length >= 9 ? ['Emrakul, the Aeons Torn'] : []), 'Wurmcoil Engine', 'Emrakul, the Aeons Torn'); return by(x => need(c, x.name), 1);
      case 'chord': return by(x => wish(c, x.name), 1); case 'company': { const out = []; for (const x of cs.slice().sort((a, b) => wish(c, b.name) - wish(c, a.name))) if (out.length < q.max && !out.some(y => y.name === x.name && type(x.name, 'Legendary'))) out.push(x); return out.map(x => x.oid); }
      case 'shift': { const s = c.mind.shift = shift(c); return s.dmg ? s.kill.map(x => x.oid) : []; } case 'shifted': { const s = c.mind.shift || {}; const v = cs.filter(x => x.name === VAL).slice(0, s.val || 0), m = cs.filter(x => peak(x.name)).slice(0, q.max - v.length); return [...v, ...m].map(x => x.oid); }
      case 'research': return cs.length && (c.lands.length >= 4 || cs.length > 1) ? by(x => -K.keep(c, x), 1) : []; case 'landfall': return by(x => (worth(G, x) || 0), 1); case 'ravager': { const free = G.combat ? G.combat.att.map(x => x.a) : []; return by(x => (free.includes(x.oid) || G.bf.some(y => y === x && free.includes(y.on)) ? -20 : 0) - worth(G, x) - (x.name === 'Arcbound Ravager' ? 30 : 0) + (x.tapped ? 1 : 0), 1); }
      case 'fodder': return set(mind.sac) || by(x => (PERSIST.includes(x.name) ? 1 : 0) - worth(G, x), 1); case 'lark': return by(x => wish(c, x.name), q.max); case 'bolster': return by(x => (PERSIST.includes(x.name) ? 9 : 0) + worth(G, x), 1); case 'ravager2': return by(x => (left(G, x) <= 2 ? 10 : 0) + worth(G, x), 1);
      // For Tasigur they choose, so the least useful card.
      case 'tasigur': return by(x => -(V[x.name] ?? 5), 1); case 'ugin10': return by(x => CARDS[x.name].mv + (V[x.name] ?? 3), q.max).slice(0, q.max); case 'split6': case 'split3': { const v = x => q.why === 'split6' ? worth(G, x) : V[x.name] ?? 4, l = cs.slice().sort((a, b) => v(b) - v(a)), A = [], B = []; let a = 0, b = 0; for (const x of l) if (a <= b) { A.push(x.oid); a += v(x); } else { B.push(x.oid); b += v(x); } return A; }
      case 'bowl': if (q.src === 'Shard Volley') return by(x => (x.tapped ? 2 : 0) - worth(G, x), 1); return; case 'discard': if (q.src === 'Liliana of the Veil' || q.src === 'Karn Liberated') { const b = cs.find(x => x.name === 'Obstinate Baloth'); return b && q.src[0] === 'L' ? [b.oid] : by(x => -K.keep(c, x), 1); } return;
      case 'crew': return by(x => (x.sick ? 5 : 0) - worth(G, x), 1); case 'legend': return by(x => (x.counters || 0) + (x.tapped ? 0 : 1), 1);
    }
  }
  function yes(c, q) {
    const { G, P } = c, x = typeof q.about === 'number' && find(G, q.about);
    switch (q.why) {
      case 'shock': { if (P.life <= 3) return false; const n = c.open, use = P.hand.some(y => !land(y.name) && CARDS[y.name].mv === n + 1 && (!type(y.name, 'Instant') || c.their.length > 0 || ['Collected Company', 'Remand'].includes(y.name))); if (!c.turn) return false; return use && (P.life > 6 || c.hit * 2 >= P.life && P.life > 4); }
      case 'pact': return true; case 'valakut': case 'modular': return q.why === 'modular' ? !!x && x.ctrl === c.p : typeof q.about !== 'number' || !!x && x.ctrl === c.o; case 'wither': return !!x && x.ctrl === c.o; case 'vex': { const d = x || c.their.find(y => y.name === 'Vexing Devil'), shot = P.hand.some(y => ['Path to Exile', 'Terminate', 'Dismember', 'Abrupt Decay', 'Splinter Twin'].includes(y.name)); return P.life > 12 && !shot; }
      case 'twiddle': return !!x && (x.ctrl === c.p) === !!x.tapped; case 'witness': return true; case 'jail': return !!x && x.ctrl === c.o; case 'blink': return !!x && !(x.link && x.link.cards && x.link.cards.length); case 'delver': return true; case 'delverno': return false;
      case 'draw': if (q.src === 'Chromatic Star') return true; if (q.src === 'Jace, Architect of Thought') return true; return P.lib.length > 1;
    }
  }
  function mode(c, q) {
    const p = c.mind.plan || {}; if (q.why === 'pile6' || q.why === 'pile3') { const v = q.piles.map(l => sum(l, o => { const x = PM.card(c.G, o); return q.why === 'pile6' ? worth(c.G, x) : V[x.name] ?? 4; })); return (q.why === 'pile6' ? v[1] < v[0] : v[1] > v[0]) ? 1 : 0; }
    if (q.why === 'pontiff') return value(c, c.their.filter(x => left(c.G, x) <= 1)) >= 2 ? 1 : 0; if (q.why === 'mana' && ['Chromatic Star', 'Chromatic Sphere'].includes(q.src)) return c.mind.ink ?? 4;
    if (q.why === 'protect' && q.src === 'Cartel Aristocrat') return; if (q.why === 'protect' && p.color >= 0) return p.color;
    if (q.src === "Kolaghan's Command" && p.mode === undefined) return q.can[4] ? 4 : q.can.indexOf(true);
  }
  function number(c, q) { const p = c.mind.plan || {}; if (q.why === 'replicate') return Math.min(q.max, p.copies || 0); if (q.why === 'uginx') return Math.max(q.min, Math.min(q.max, p.x || 0)); }
  function aim(c, q) {
    const { G } = c, p = c.mind.plan || {}, perm = q.options.filter(x => typeof x === 'number').map(x => find(G, x)).filter(Boolean), foe = perm.filter(x => x.ctrl === c.o), own = perm.filter(x => x.ctrl === c.p);
    if (p.aims && p.aims.length) { const i = p.aims.findIndex(o => q.options.includes(o)); if (i >= 0) { const o = p.aims[i]; c.mind.plan = { ...p, aims: p.aims.filter((_, k) => k !== i) }; return o; } }
    if (q.why === 'blaze') return q.options.includes(p.blaze) ? p.blaze : (top(foe, x => worth(G, x)) || {}).oid ?? q.options[0];
    const best1 = (l, f, least) => { const t = top(l, f, least); return t ? t.oid : undefined; };
    switch (q.src) {
      case 'Snapcaster Mage': { const x = snapFor(c, c.open), l = q.options; return x && l.includes(x.oid) ? x.oid : l[0]; }
      case 'Deceiver Exarch': case 'Pestermite': { const w = own.find(x => x.tapped && G.bf.some(y => y.on === x.oid && y.name === 'Splinter Twin')); if (w) return w.oid; if (c.turn || G.step === 'begincombat') { const b = best1(foe.filter(x => isCreature(G, x) && !x.tapped), x => c.turn ? pt(G, x)[1] + 1 : pow(G, x)); if (b) return b; } else if (G.step === 'upkeep') return best1(foe.filter(x => !x.tapped), x => isLand(x) ? 5 : pow(G, x)); return best1(own.filter(x => x.tapped), x => worth(G, x)) ?? best1(foe.filter(x => !x.tapped), x => worth(G, x)); }
      case 'Restoration Angel': return own.some(x => x.oid === c.mind.blink) ? c.mind.blink : best1(own, x => ({ 'Snapcaster Mage': 6, 'Siege Rhino': 6, 'Kitchen Finks': 5, 'Vendilion Clique': 3 }[x.name] || 0) + (x.name === 'Kitchen Finks' && x.plus ? 4 : 0) - (x.token ? 20 : 0) - (x.sick ? 0 : .5));
      case 'Chained to the Rocks': return q.options.includes(c.mind.chain) ? c.mind.chain : best1(foe, x => worth(G, x)); case 'Fiend Hunter': case 'Tidebinder Mage': return best1(foe, x => worth(G, x) - lose(x)); case 'Eternal Witness': { const l = c.P.gy.filter(x => q.options.includes(x.oid)); return best1(l, x => K.keep(c, x) + (land(x.name) && c.lands.length < 4 && !handLands(c).length ? 3 : 0)); }
      case VAL: case 'Keranos, God of Storms': case 'Murderous Redcap': { const n = q.src === 'Murderous Redcap' ? 2 : 3, k = G.stack.filter(s => s.ctrl === c.p && s.name === q.src && s.target === c.face).length, more = q.src === VAL ? sum(G.stack, s => s.name === VAL ? 1 : 0) : 0; if (q.src === 'Murderous Redcap') { const s = pieces(c); if (s.k && s.o) return c.face; } if (q.options.includes(c.face) && ((k + 1) * n >= c.O.life || (c.mind.shift || {}).dmg >= c.O.life)) return c.face; return best1(foe.filter(x => isCreature(G, x) && left(G, x) <= n), x => worth(G, x), 3) ?? (q.options.includes(c.face) ? c.face : undefined); }
      case 'Arcbound Ravager': { const free = G.combat ? G.combat.att.filter(x => !x.by.length).map(x => x.a) : []; return best1(own, x => (free.includes(x.oid) ? 9 : 0) + (has(G, x, 'infect') ? 5 : 0) + (has(G, x, 'flying') ? 3 : 0) + worth(G, x) * .3) ?? undefined; } case 'Orzhov Pontiff': case 'Necropede': return best1(foe, x => (left(G, x) <= 1 ? 5 : 0) + worth(G, x)); case 'Viridian Corrupter': return best1(foe, x => worth(G, x)) ?? best1(own, x => -worth(G, x));
      case 'Varolz, the Scar-Striped': return best1(own, x => (x.sick ? 0 : 2) + (has(G, x, 'flying') || has(G, x, 'trample') ? 2 : 0) + worth(G, x) * .2);
    }
  }
  function name(c, q) {
    if (q.why === 'cavern') { const n = {}; for (const [x, k] of (PM.DECKS[c.deck] || { main: [] }).main) if (type(x, 'Creature')) for (const s of CARDS[x].subs) n[s] = (n[s] || 0) + k; return Object.keys(n).filter(s => q.types.includes(s)).sort((a, b) => n[b] - n[a])[0]; }
    if (q.why === 'palm') { const p = (c.mind.plan || {}).palm; if (q.types.includes(p)) return p; const s = c.top && c.top.ctrl === c.o && q.types.includes(c.top.name) && c.top.name; const x = !s && top(c.their.filter(y => q.types.includes(y.name)), y => pow(c.G, y)); return s || (x ? x.name : q.types[0]); }
  }
  // Which land to play: Tron pieces that are missing, and lands that do something once there are enough colors.
  function lay(c, n, src) {
    if (TRON.includes(n)) return c.has(n) ? 1 : 12; if (kin(c) === 'mtron') return n === 'Grove of the Burnwillows' || n === 'Forest' ? (c.lands.some(x => !TRON.includes(x.name)) ? 5 : 8) : 3; if (n === VAL) return src >= 4 ? 7 : c.held('Scapeshift') ? 0 : 1; if (['Inkmoth Nexus', 'Blinkmoth Nexus'].includes(n)) return kin(c) === 'maffinity' ? 6 : src ? (c.my.some(x => has(c.G, x, 'infect')) ? 2 : 7) : 3; if (n === 'Darksteel Citadel') return 5; if (n === 'Glimmervoid') return arts(c.mine).length ? 8 : -1; if (['Tectonic Edge', 'Gavony Township', 'Eye of Ugin', 'Desolate Lighthouse', 'Urborg, Tomb of Yawgmoth'].includes(n)) return src >= 3 ? 3 : -2; if (n === 'Pendelhaven') return src ? 4 : 5; if (n === 'Dryad Arbor') return src ? 1 : -1;
  }
  function opening(c, q, l) {
    if (!(PM.DECKS[c.deck] || {}).mo || q.count >= 3) return; const H = c.P.hand, h = (...a) => a.some(n => H.some(x => x.name === n)), n = f => H.filter(f).length;
    if (kin(c) === 'mtron') { const t = TRON.filter(x => h(x)).length, find1 = n(x => ['Expedition Map', 'Sylvan Scrying', 'Ancient Stirrings'].includes(x.name)); return l >= 1 && l <= 6 && t + find1 >= 2 || q.count >= 2 && l >= 1; }
    if (kin(c) === 'maffinity') { const f = n(x => !land(x.name) && CARDS[x.name].mv <= 1); return l >= 1 && l <= 4 && f + l >= 3 && n(x => !land(x.name)) >= 2; } if (kin(c) === 'minfect') return l >= 1 && l <= 4 && (h('Glistener Elf', 'Blighted Agent', 'Inkmoth Nexus', 'Necropede') || q.count > 0) && !(l === 1 && !h('Glistener Elf', 'Noble Hierarch'));
    if (['mburn', 'mzoo'].includes(kin(c))) return l >= 1 && l <= 3 && n(x => !land(x.name) && CARDS[x.name].mv <= (l === 1 ? 1 : 2)) >= 3 || l === 4 && n(x => !land(x.name)) >= 3 || q.count >= 1 && l >= 1 && l <= 4;
  }
  // Creatures with infect attack whenever the pump spells in hand make blocking a bad idea.
  function charge(c, me) {
    if (kin(c) !== 'minfect') return []; const { G } = c, n = c.P.hand.filter(x => ['Groundswell', 'Might of Old Krosa', 'Become Immense', 'Mutagenic Growth', 'Vines of Vastwood', "Apostle's Blessing"].includes(x.name)).length; return me.filter(x => has(G, x, 'infect') && (n >= 2 && c.open >= 1 || !c.their.some(w => !w.tapped && PM.canBlock(G, w, x))));
  }
  // Geist of Saint Traft attacks when his Angel is worth more than he risks.
  const brave = (c, me) => me.filter(x => x.name === 'Geist of Saint Traft' && (!c.their.some(w => !w.tapped && PM.canBlock(c.G, w, x) && pt(c.G, w)[0] >= left(c.G, x)) || c.O.life <= 4));

  PM.modernKit = { cast, phy, act, field, left, waiting, value, pow, arts, has, sum, targets, handLands, rich, zap, zap2, KILL, HALF, SNAP, snapFor, wish, pieces, CORE, OUTLET, PERSIST, TRICK, need, counters, walkers, STIR, foeHas };
  const was = { ...PM.pilot }, on = c => c.G.old && c.G.cl;
  Object.assign(PM.pilot, {
    old: c => on(c) && before(c) || was.old(c), last: c => (was.last && was.last(c)) || (on(c) ? stir(c) : undefined), answer: c => on(c) && (shot(c) || answer(c)) || was.answer(c), moreCounters: (c, t, d) => { const l = [...(on(c) ? counters(c, t, d) : []), ...was.moreCounters(c, t, d)]; return on(c) && !c.turn && c.G.step === 'main1' && c.hit >= c.P.life && c.open < 8 ? l.filter(x => x[0] !== 'Cryptic Command') : l; }, ground: (c, n, src) => { const v = on(c) ? lay(c, n, src) : undefined; return v === undefined ? was.ground(c, n, src) : v; },
    oldChoose: (c, q, cs, by) => on(c) && choose(c, q, cs, by) || was.oldChoose(c, q, cs, by), oldYes: (c, q) => (on(c) ? yes(c, q) : undefined) ?? was.oldYes(c, q), oldMode: (c, q) => (on(c) ? mode(c, q) : undefined) ?? was.oldMode(c, q), oldNumber: (c, q) => (on(c) ? number(c, q) : undefined) ?? was.oldNumber(c, q), aim: (c, q) => { const x = on(c) ? aim(c, q) : undefined; return x === undefined ? was.aim(c, q) : x; }, naming: (c, q) => name(c, q) || was.naming(c, q), opening: (c, q, l) => (on(c) ? opening(c, q, l) : undefined) ?? was.opening(c, q, l),
    charge: (c, me) => on(c) ? [...charge(c, me), ...brave(c, me)] : [],
  });
})(typeof window !== 'undefined' ? window : globalThis);
