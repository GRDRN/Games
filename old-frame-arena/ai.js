// The computer's player for every deck but Sligh (ai-sligh.js). It looks only at its own hand and at what is public.
// PM.ai.think(deck, G, p, question, mind) returns an answer. mind carries choices from one question to the next within a game.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, creatures, isLand, isBasic, isCreature, base, kwOf, onBf, legal, isGoblin } = PM;
  const type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land');

  // What a permanent is worth to its owner, on one scale for every deck.
  const WORTH = {
    Opalescence: 8, 'Parallax Wave': 8, 'Parallax Tide': 7, 'Argothian Enchantress': 8, "Enchantress's Presence": 8, 'Solitary Confinement': 9, 'Sterling Grove': 5, 'Sylvan Library': 6, "Mirri's Guile": 3, Exploration: 3, 'Wild Growth': 2, 'Elephant Grass': 5, 'Seal of Cleansing': 3, 'Aura of Silence': 5, 'Karmic Justice': 4, Attunement: 5, 'Decree of Silence': 9,
    'Sulfuric Vortex': 8, 'Pyrostatic Pillar': 7, 'Seal of Fire': 3, 'Pernicious Deed': 7, 'Engineered Plague': 6, 'Cursed Scroll': 6, 'Mox Diamond': 4, 'Cursed Totem': 4, "Tsabo's Web": 2, "Tormod's Crypt": 2, 'Phyrexian Furnace': 2,
    'Goblin Warchief': 8, 'Goblin Lackey': 6, 'Goblin Piledriver': 8, 'Goblin King': 7, 'Goblin Sharpshooter': 8, 'Siege-Gang Commander': 7, 'Goblin Matron': 2, 'Goblin Ringleader': 3, 'Skirk Prospector': 2, 'Goblin Tinkerer': 3, 'Mogg Fanatic': 2.5, 'Goblin Vandal': 2, 'Jackal Pup': 4, 'Grim Lavamancer': 6, 'Ball Lightning': 5,
    'Exalted Angel': 10, 'Meddling Mage': 7, 'Weathered Wayfarer': 6, 'Xantid Swarm': 3, Gamekeeper: 1, 'Phantom Nishoba': 11, Masticore: 8, 'Mesmeric Fiend': 4, 'Bone Shredder': 3, 'Withered Wretch': 4, 'Monk Realist': 1.5, 'Uktabi Orangutan': 2.5, Gigapede: 6 };
  const LANDS = { "Serra's Sanctum": 9, 'Ancient Tomb': 6, 'Treetop Village': 6, 'City of Traitors': 5, 'Skycloud Expanse': 4, 'Rishadan Port': 4, 'High Market': 4, 'Dust Bowl': 4, "Rith's Grove": 4, 'Gemstone Mine': 3, 'Adarkar Wastes': 3, Brushland: 3, 'Llanowar Wastes': 3, 'Karplusan Forest': 3, 'Battlefield Forge': 3, 'Barbarian Ring': 3, Wasteland: 2 };
  function worth(G, c) {
    if (c.faceDown) return 9; const s = pt(G, c), v = WORTH[c.name]; if (isLand(c) && !s) return isBasic(c) ? 1.5 : LANDS[c.name] || 1;
    if (isLand(c) && !c.ape) return Math.max(isBasic(c) ? 3 : 3.2, LANDS[c.name] || 0);
    return Math.max(v === undefined ? 1 : v, s && c.name !== 'Gamekeeper' ? s[0] + s[1] * .4 : 0);
  }
  // How much a card in hand is wanted, by deck. Cards not listed count 5.
  const KEEP = {
    replenish: { Replenish: 10, Attunement: 8, Intuition: 8, 'Frantic Search': 7, 'Swords to Plowshares': 6, 'Seal of Cleansing': 4, Abeyance: 5, Opalescence: 3, 'Parallax Wave': 4, 'Decree of Silence': 1, 'Exalted Angel': 8, 'Meddling Mage': 7 },
    sligh: {},
    goblins: { 'Goblin Lackey': 6, 'Goblin Piledriver': 7, 'Goblin Warchief': 9, 'Goblin Ringleader': 8, 'Goblin Matron': 7, 'Siege-Gang Commander': 7.5, 'Gempalm Incinerator': 6, 'Mogg Fanatic': 5, 'Goblin King': 5, 'Goblin Sharpshooter': 6, 'Skirk Prospector': 3, 'Goblin Tinkerer': 3, Naturalize: 4 },
    enchantress: { 'Argothian Enchantress': 10, "Enchantress's Presence": 9, 'Enlightened Tutor': 8, 'Solitary Confinement': 7, Opalescence: 6, 'Parallax Wave': 6, 'Sylvan Library': 6, 'Sterling Grove': 6, Exploration: 5, 'Wild Growth': 5, "Mirri's Guile": 4, 'Seal of Cleansing': 4, Replenish: 5, 'Elephant Grass': 5, 'Swords to Plowshares': 6 },
    terrageddon: { Terravore: 9, Armageddon: 8, 'Call of the Herd': 7.5, 'Swords to Plowshares': 7, 'Nimble Mongoose': 6.5, Werebear: 6, 'Weathered Wayfarer': 6.5, 'Sylvan Library': 7, 'Mox Diamond': 4, Naturalize: 3, Disenchant: 3, 'Seal of Cleansing': 3 },
    gamekeeper: { Gamekeeper: 9, 'Pernicious Deed': 8, 'Call of the Herd': 8, 'Cabal Therapy': 7.5, 'Living Wish': 7, Duress: 6, 'Rampant Growth': 6, 'Innocent Blood': 6, Vendetta: 5.5, Naturalize: 3, 'Phantom Nishoba': 0 },
  };
  // The cards each deck fears losing most: what Cabal Therapy and Meddling Mage name when nothing is known.
  const NAMES = { replenish: ['Replenish', 'Attunement', 'Parallax Wave'], sligh: ['Fireblast', 'Lightning Bolt', 'Incinerate'], goblins: ['Goblin Warchief', 'Goblin Piledriver', 'Goblin Ringleader', 'Goblin Matron'], enchantress: ["Enchantress's Presence", 'Argothian Enchantress', 'Solitary Confinement'], terrageddon: ['Armageddon', 'Swords to Plowshares', 'Terravore', 'Call of the Herd'], gamekeeper: ['Pernicious Deed', 'Gamekeeper', 'Cabal Therapy'] };
  const TRIBE = { goblins: 'Goblin', sligh: 'Goblin', terrageddon: 'Mongoose', gamekeeper: 'Elf', enchantress: 'Druid', replenish: 'Wizard' };
  const wantLands = { replenish: 5, goblins: 4, enchantress: 4, terrageddon: 4, gamekeeper: 5, sligh: 4 };

  // The damage a creature does to the other player. Infect counts as the share of the ten poison counters that are left.
  const bite = (G, x, n = pt(G, x)[0]) => { if (n <= 0) return 0; if (!G.cl || !kwOf(G, x).includes('infect')) return n; const P = G.p[1 - x.ctrl]; return n * P.life / Math.max(1, 10 - (P.poison || 0)); };
  // Everything a decision needs to know.
  function look(G, p, deck, acts, mind) {
    const o = 1 - p, P = G.p[p], O = G.p[o], mine = G.bf.filter(c => c.ctrl === p), theirs = G.bf.filter(c => c.ctrl === o), foe = (G.decks || [])[o] || 'replenish';
    const c = { G, p, o, P, O, deck, foe, mind, acts, mine, theirs, my: creatures(G, p), their: creatures(G, o), lands: mine.filter(isLand), tlands: theirs.filter(isLand), top: G.stack[G.stack.length - 1], face: 'p' + o, me: 'p' + p, turn: G.active === p };
    c.name = a => (PM.card(G, a.c) || {}).name;
    c.hit = c.their.filter(x => !x.tapped || G.active === p).reduce((s, x) => s + bite(G, x), 0);
    // Nobody wants to be the one who breaks a Standstill, except when it is hurting them.
    if (G.bf.some(x => x.name === 'Standstill')) { const hit = c.hit + 2 * theirs.filter(x => x.name === "Mishra's Factory" && !x.ape).length, full = G.active === p && G.step === 'main2' && P.hand.length > 7; if (!(hit * 4 >= P.life && hit) && !full && P.life > 5) acts = c.acts = acts.filter(a => a.k !== 'cast'); }
    // A spell that a Chalice of the Void would counter stays in hand.
    if (G.cl) { const cups = G.bf.filter(x => x.name === 'Chalice of the Void'); if (cups.length) acts = c.acts = acts.filter(a => { const x = a.k === 'cast' && PM.card(G, a.c); return !x || a.v === 'morph' || CARDS[x.name].cost.includes('X') || !cups.some(y => y.counters === CARDS[x.name].mv); }); }
    c.has = n => mine.find(x => !x.faceDown && x.name === n); c.count = n => mine.filter(x => !x.faceDown && x.name === n).length; c.held = n => P.hand.find(x => x.name === n);
    c.open = c.lands.filter(x => !x.tapped).length + mine.filter(x => x.name === 'Mox Diamond' && !x.tapped).length + P.pool.reduce((a, b) => a + b, 0) + (G.old ? mine.reduce((s, x) => s + (x.tapped || isLand(x) || !CARDS[x.name].mana || x.sick && isCreature(G, x) ? 0 : CARDS[x.name].mana[0].add.length), 0) : 0);
    c.get = (k, n, v) => acts.find(a => a.k === k && c.name(a) === n && (!v || a.v === v));
    c.go = (a, plan = {}) => { mind.plan = plan; return a; };
    c.cast = (n, target, v, any) => { const a = c.get('cast', n, any ? undefined : v || 'normal') || (!v && c.get('cast', n, 'aluren')); return a && c.go(a, { target }); };
    c.use = (n, target, i) => { const a = acts.find(x => x.k === 'abil' && c.name(x) === n && (i === undefined || x.i === i)); return a && c.go(a, { target }); };
    return c;
  }
  const best = (l, f) => l.reduce((b, x) => { const v = f(x); return v > (b ? b[1] : -Infinity) ? [x, v] : b; }, null);
  const top = (l, f, least = -Infinity) => { const b = best(l, f); return b && b[1] >= least ? b[0] : null; };

  // ---------- plays every deck shares ----------
  const EMPTY = { k: 'pass' };
  // Lands to play, best first by what the hand needs.
  function playLand(c) {
    const l = c.acts.filter(a => a.k === 'land').map(a => ({ a, n: c.name(a) })); if (!l.length) return;
    const ink = new Set(c.mine.flatMap(x => (CARDS[x.name].mana || []).flatMap(m => [...m.add]))), want = new Set(c.P.hand.flatMap(x => [...CARDS[x.name].cost.replace(/[^WUBRG]/g, '')])), src = c.lands.filter(x => !['Wasteland', 'Rishadan Port', 'Strip Mine', 'Maze of Ith'].includes(x.name)).length;
    if (c.deck === 'terrageddon' && c.held('Armageddon') && c.lands.length >= 4 && c.my.length && l.length <= 2) return;
    const v = ({ n }) => {
      const d = CARDS[n], own = c.G.cl && PM.pilot.ground(c, n, src); if (own !== undefined && own !== false) return own; if (n === "Serra's Sanctum") return c.has(n) ? -9 : c.mine.filter(x => type(x.name, 'Enchantment')).length >= 2 ? 12 : src ? 1 : -1;
      if (d.subs.includes('Lair')) return c.lands.some(x => !CARDS[x.name].subs.includes('Lair') && x.tapped) ? 6 : -2;
      if (n === "Gaea's Cradle") return c.has(n) ? -9 : c.my.length >= 2 ? 11 : src ? c.my.length : -1;
      if (n === 'City of Traitors') return src >= 2 ? 3 : 1; if (d.fetch) return 8;
      const add = [...new Set((d.mana || []).flatMap(m => [...m.add]))]; let s = add.filter(x => want.has(x) && !ink.has(x)).length * 4 + add.filter(x => x !== 'C').length * .5;
      if (d.tapped) s += c.P.hand.some(x => !land(x.name) && CARDS[x.name].mv === c.open + 1) ? -2 : 3;
      if (['Wasteland', 'Rishadan Port', 'High Market', 'Dust Bowl', 'Strip Mine', 'Maze of Ith'].includes(n)) s += src >= 2 ? 2 : -3; if (isBasic({ name: n })) s += 1; if (n === 'Gemstone Mine') s -= 1; if (n === 'Library of Alexandria') s += c.P.hand.length >= 7 ? 9 : src ? 1 : -1; if (n === "Mishra's Workshop") s += c.P.hand.some(x => type(x.name, 'Artifact') && CARDS[x.name].mv > c.open) ? 6 : -2; return s;
    };
    const x = best(l, v); return x[1] > -5 ? c.go(x[0].a) : undefined;
  }
  function crack(c) { for (const n of ['Windswept Heath', 'Wooded Foothills', 'Flooded Strand', 'Bloodstained Mire', 'Polluted Delta', ...(c.G.cl ? ['Misty Rainforest', 'Scalding Tarn', 'Verdant Catacombs', 'Marsh Flats', 'Arid Mesa'] : [])]) { const a = c.P.life > 2 && c.use(n); if (a) return a; } }
  // Enchantments and artifacts of theirs worth a removal spell.
  function smash(c, least = 5) {
    const l = c.theirs.filter(x => !x.faceDown && !isLand(x) && (type(x.name, 'Enchantment') || type(x.name, 'Artifact')));
    const tools = [['use', 'Seal of Cleansing', 'artOrEnch'], ['use', 'Aura of Silence', 'artOrEnch', 1], ['cast', 'Ray of Revelation', 'enchantment'], ['flash', 'Ray of Revelation', 'enchantment'], ['cast', 'Naturalize', 'artOrEnch'], ['cast', 'Disenchant', 'artOrEnch'], ['use', 'Goblin Tinkerer', 'artifact'], ['cast', 'Uktabi Orangutan', 'artifact'], ['cast', 'Monk Realist', 'enchantment'], ['use', 'Scavenger Folk', 'artifact'], ['cast', 'Shatter', 'artifact'], ['cast', 'Divine Offering', 'artifact']];
    for (const [k, n, spec, more] of tools) {
      const ok = legal(c.G, spec, c.p, n), t = top(l.filter(x => ok.includes(x.oid) && !(c.mind.aimed || {})[x.oid]), x => worth(c.G, x), least + (more || 0)); if (!t) continue;
      const a = k === 'use' ? c.use(n, t.oid) : c.cast(n, t.oid, k === 'flash' ? 'flash' : 'normal'); if (a) { (c.mind.aimed = c.mind.aimed || {})[t.oid] = 1; return a; }
    }
    if (c.get('cast', 'Tranquil Domain') && l.filter(x => type(x.name, 'Enchantment')).length >= 2) return c.cast('Tranquil Domain');
    if (c.get('cast', 'Anarchy') && c.theirs.filter(x => PM.colorsOf(c.G, x).includes('W')).length >= 2) return c.cast('Anarchy');
  }
  // Creature removal.
  function kill(c, least = 5) {
    const spend = PM.DECKS && !DECK[c.deck] ? [] : [['Vendetta', 'nonblack', x => pt(c.G, x)[1] + 4 < c.P.life], ['Reprisal', 'big', () => true], ['Swords to Plowshares', 'creature', () => true], ['Bone Shredder', 'shred', () => true]];
    for (const [n, spec, ok] of spend) { const l = legal(c.G, spec, c.p, n), t = top(c.their.filter(x => l.includes(x.oid) && ok(x)), x => x.token && n !== 'Bone Shredder' ? worth(c.G, x) - 1 : worth(c.G, x), least), a = t && c.cast(n, t.oid); if (a) return a; }
    if (c.get('cast', 'Pyroclasm')) { const f = l => l.filter(x => pt(c.G, x)[1] - x.damage <= 2 && x.name !== 'Phantom Nishoba').reduce((s, x) => s + worth(c.G, x), 0); if (f(c.their) > f(c.my) + 4) return c.cast('Pyroclasm'); }
  }
  // Graveyard hate against decks that use theirs.
  function crypt(c, now) {
    const g = c.O.gy, gain = c.foe === 'replenish' || c.foe === 'enchantress' ? g.filter(x => type(x.name, 'Enchantment')).reduce((s, x) => s + (WORTH[x.name] || 1), 0) : g.filter(x => CARDS[x.name].flash).length * 4;
    if (now || gain >= 14) for (const n of ["Tormod's Crypt", 'Phyrexian Furnace']) { const a = c.use(n, c.face, 0); if (a) return a; }
  }
  function waste(c, need = 3) {
    const t = top(c.tlands, x => worth(c.G, x) + (c.tlands.length <= 3 ? 1.5 : 0), 3), s = top(c.tlands, x => worth(c.G, x) + (c.tlands.length <= 3 ? 2 : 0), 3); if (s && (worth(c.G, s) >= 6 || c.lands.length > need || c.tlands.length <= 3 && c.lands.length > 2)) { const a = c.use('Strip Mine', s.oid); if (a) return a; } if (!t || isBasic(t)) return;
    return (c.lands.length > need && c.use('Wasteland', t.oid)) || (c.lands.length > 5 && c.use('Dust Bowl', t.oid));
  }
  // Answers to what the other player has on the stack.
  function respond(c) {
    const s = PM.pilot.save(c); if (s && s.cheap) return s.take(); const help = PM.pilot.answer(c) || PM.pilot.counter(c) || (s && s.take()); if (help) return help;
    const t = c.top, d = t.card && !t.faceDown && CARDS[t.name];
    if (t.name === 'Replenish' && t.card) { const a = crypt(c, true); if (a) return a; } if (t.name === 'Gamekeeper' && t.trig) { const a = crypt(c, true); if (a) return a; }
    if (d && (WORTH[t.name] >= 5 || ['Replenish', 'Intuition', 'Armageddon', 'Anarchy', 'Pyroclasm', 'Fireblast', 'Frantic Search'].includes(t.name))) {
      if (d.colors.includes('U')) { const a = c.cast('Pyroblast', t.sid) || c.cast('Red Elemental Blast', t.sid); if (a) return a; }
      if (d.colors.includes('R')) { const a = c.cast('Hydroblast', t.sid) || c.cast('Blue Elemental Blast', t.sid); if (a) return a; }
      const cy = c.get('cycle', 'Decree of Silence'); if (cy && d.mv >= 2) return c.go(cy, { target: t.sid });
    }
    const x = typeof t.target === 'number' && find(c.G, t.target); if (!x || x.ctrl !== c.p || c.G.stack.some(s => s.src === x && s.ctrl === c.p)) return EMPTY;
    // Something of ours is about to go: get its value first.
    if (x.name === 'Pernicious Deed') { const a = deed(c, 2); if (a) return a; } if (x.name === 'Sterling Grove') { const a = c.use('Sterling Grove'); if (a) return a; }
    if (['Seal of Cleansing', 'Aura of Silence'].includes(x.name)) { const a = smash(c, 2); if (a) return a; }
    if (x.name === 'Mogg Fanatic') { const k = top(c.their.filter(y => pt(c.G, y)[1] - y.damage <= 1 && legal(c.G, 'any', c.p, x.name).includes(y.oid)), y => worth(c.G, y), 2); return c.use('Mogg Fanatic', k ? k.oid : c.face) || EMPTY; }
    if (isCreature(c.G, x) && c.has('Siege-Gang Commander') && isGoblin(c.G, x)) { const a = c.use('Siege-Gang Commander', c.face); if (a) { c.mind.plan.sac = x.oid; return a; } }
    if (isCreature(c.G, x)) { const a = c.use('High Market'); if (a) { c.mind.plan.sac = x.oid; return a; } }
    if (x.name === 'Masticore' && !x.regen && c.G.v < 3) { const a = c.use('Masticore', undefined, 1); if (a) return a; }
    if (x.name === 'Parallax Wave') return wave(c, true) || EMPTY; if (x.name === 'Attunement') return c.use('Attunement') || EMPTY;
    return EMPTY;
  }
  // Parallax Wave: exile what is attacking us, or what would block a good attack.
  function wave(c, all) { const l = legal(c.G, 'creature', c.p, 'Parallax Wave'), aimed = c.G.stack.filter(s => s.name === 'Parallax Wave').map(s => s.target), t = top(c.their.filter(x => l.includes(x.oid) && !aimed.includes(x.oid)), x => worth(c.G, x), all ? 0 : 2); return t && c.use('Parallax Wave', t.oid); }
  function defend(c) {
    if (c.G.step !== 'attack' || !c.G.combat) return; const att = c.G.combat.att.map(x => find(c.G, x.a)).filter(x => x && pt(c.G, x) && !c.G.stack.some(s => s.target === x.oid)), sum = att.reduce((s, x) => s + pt(c.G, x)[0], 0); if (!att.length || PM.confined(c.G, c.p)) return;
    const big = att.sort((a, b) => worth(c.G, b) - worth(c.G, a))[0], bad = sum >= c.P.life - 4;
    if ((pt(c.G, big)[0] >= 3 || bad) && legal(c.G, 'creature', c.p, 'Parallax Wave').includes(big.oid)) { const a = c.use('Parallax Wave', big.oid); if (a) return a; }
    const k = kill(c, bad ? 2 : 5); if (k) return k;
    const v = c.mine.find(x => x.name === 'Treetop Village' && !x.ape && !x.tapped); if (v && c.open >= 3 && att.some(x => pt(c.G, x)[1] <= 3 && pt(c.G, x)[0] < 3 && !kwOf(c.G, x).includes('flying'))) return c.use('Treetop Village');
  }
  function ape(c) {
    if (c.G.step !== 'main1' || c.my.some(x => x.name === 'Treetop Village' && !x.ape)) return; const v = c.mine.find(x => x.name === 'Treetop Village' && !x.ape && !x.tapped && !x.sick);
    if (v && c.open >= 3 && !c.their.some(x => !x.tapped && pt(c.G, x)[1] > 2 && pt(c.G, x)[0] > 1)) return c.use('Treetop Village');
  }
  // Pernicious Deed: the size that gains the most.
  function deed(c, least) {
    const a = c.get('abil', 'Pernicious Deed'); if (!a) return; let max = 0; const st = PM.reach(c.G, c.p); while (max < 8 && PM.plan(c.G, c.p, PM.cost(String(max + 1)), 0, st)) max++;
    const sum = (l, x) => l.filter(y => !(isLand(y) && !isCreature(c.G, y)) && base(y).mv <= x).reduce((s, y) => s + (y.name === 'Pernicious Deed' ? 0 : worth(c.G, y)), 0);
    const b = best([...Array(max + 1).keys()], x => sum(c.theirs, x) - sum(c.mine, x) - x * .1); return b && b[1] >= least ? c.go(a, { x: b[0] }) : undefined;
  }
  const inOrder = (c, l) => { for (const n of l) { const a = c.cast(n) || c.cast(n, undefined, 'flash'); if (a) return a; } };

  // ---------- one plan for each deck ----------
  const DECK = {
    goblins(c) {
      const { G } = c, gob = G.bf.filter(x => isGoblin(G, x)).length, main = c.turn && G.step.startsWith('main');
      const throws = Math.min(Math.floor(c.open / 2), c.my.filter(x => isGoblin(G, x)).length) * 2;
      if (!PM.confined(G, c.o)) { if (c.has('Siege-Gang Commander') && throws + c.count('Mogg Fanatic') >= c.O.life) { const a = c.use('Siege-Gang Commander', c.face); if (a) return a; } if (c.count('Mogg Fanatic') >= c.O.life) return c.use('Mogg Fanatic', c.face); }
      const can = (n, d, least) => { const l = legal(G, 'creature', c.p, n), t = top(c.their.filter(x => l.includes(x.oid) && pt(G, x)[1] - x.damage <= d && !G.stack.some(s => s.target === x.oid)), x => worth(G, x), least); return t; };
      const edge = c.has('Goblin Lackey') && main && G.step === 'main1' ? 1 : 3;
      let t = can('Goblin Sharpshooter', 1, 0); if (t) { const a = c.use('Goblin Sharpshooter', t.oid); if (a) return a; }
      t = can('Gempalm Incinerator', gob, edge + 1); if (t && (main || G.step === 'attack')) { const a = c.get('cycle', 'Gempalm Incinerator'); if (a) return c.go(a, { target: t.oid }); }
      t = can('Mogg Fanatic', 1, edge + .5); if (t) { const a = c.use('Mogg Fanatic', t.oid); if (a) return a; }
      if (!c.turn) {
        if (G.step === 'upkeep') { const l = top(c.tlands.filter(x => !x.tapped && !G.stack.some(s => s.target === x.oid)), x => worth(G, x)); if (l && c.tlands.length <= 5) return c.use('Rishadan Port', l.oid); }
        if (G.step === 'end') { const a = c.use('Goblin Sharpshooter', c.face); if (a && !PM.confined(G, c.o)) return a; const cy = c.get('cycle', 'Gempalm Incinerator'); if (cy && c.P.hand.length <= 2) return c.go(cy, {}); }
        return;
      }
      if (!main) return;
      const l = playLand(c) || crack(c) || smash(c); if (l) return l;
      const n = c.my.filter(x => isGoblin(G, x)).length, early = c.lands.length <= 2;
      return inOrder(c, [...(early ? ['Goblin Lackey'] : []), ...(c.has('Goblin Warchief') ? [] : ['Goblin Warchief']), ...(n ? ['Goblin Piledriver'] : []), 'Siege-Gang Commander', 'Goblin Ringleader', 'Goblin Matron', 'Goblin Sharpshooter', 'Goblin King', 'Goblin Warchief', 'Goblin Piledriver', 'Mogg Fanatic', 'Goblin Lackey', 'Goblin Tinkerer', 'Skirk Prospector', "Tormod's Crypt", ...(G.step === 'main2' && !c.P.hand.some(x => x !== c.held('Gempalm Incinerator') && !land(x.name)) ? ['Gempalm Incinerator'] : [])]) || (G.step === 'main2' && waste(c)) || undefined;
    },

    enchantress(c) {
      const { G } = c, main = c.turn && G.step.startsWith('main'), engines = c.count('Argothian Enchantress') + c.count("Enchantress's Presence"), ench = c.mine.filter(x => type(x.name, 'Enchantment')), opal = c.has('Opalescence'), fast = c.foe === 'goblins' || c.foe === 'sligh', danger = c.hit >= 3 || c.P.life <= 8 || fast, conf = c.has('Solitary Confinement');
      // Every enchantment cast draws, so near the end of the library only the ones that win are cast.
      const lib = c.P.lib.length, cast = c.cast; if (engines) c.cast = (n, t, v) => type(n, 'Enchantment') && (lib <= engines + 1 || lib <= engines * 3 + 8 && !['Opalescence', 'Solitary Confinement', 'Parallax Wave'].includes(n)) ? undefined : cast(n, t, v);
      const wg = lib > engines * 3 + 8;
      if (!c.turn) {
        if (G.step === 'end') { const need = !engines && !c.held("Enchantress's Presence") || engines && !conf && !c.held('Solitary Confinement') && danger && (c.P.hand.length > 1 || c.hit >= c.P.life / 2) || engines && ench.length >= 5 && !opal && !c.held('Opalescence'); if (need || c.count('Sterling Grove') > 1) { const a = c.use('Sterling Grove'); if (a) return a; } if (!engines) { const a = c.cast('Enlightened Tutor'); if (a) return a; } }
        return defend(c);
      }
      if (!main) return;
      const f = playLand(c) || crack(c) || kill(c, engines ? 5 : 6) || smash(c, 5); if (f) return f;
      const low = c.P.life <= c.hit * 2 + 3; if (fast && !conf && (engines && c.P.hand.length >= 2 || low)) { const a = inOrder(c, ['Solitary Confinement', 'Elephant Grass']); if (a) return a; }
      const e = inOrder(c, ['Argothian Enchantress', "Enchantress's Presence", ...(fast && !conf && c.their.length ? ['Elephant Grass'] : [])]); if (e) return e;
      if (opal && G.step === 'main1' && c.their.some(x => !x.tapped)) { const a = wave(c); if (a) return a; }
      const back = c.P.gy.filter(x => type(x.name, 'Enchantment')).reduce((s, x) => s + (WORTH[x.name] || 1), 0); if (back >= 12) { const a = c.cast('Replenish'); if (a) return a; }
      const g = c.get('cast', 'Wild Growth'); if (g && wg) { const t = top(c.lands, x => (isBasic(x) ? 3 : x.name === "Serra's Sanctum" ? 1 : 2) + (x.tapped ? 0 : 2)); if (t) return c.go(g, { target: t.oid }); }
      const list = [...(c.lands.length < 4 || engines ? ['Exploration'] : []), "Mirri's Guile", 'Sylvan Library', ...(danger && !c.has('Solitary Confinement') && c.P.hand.length >= 3 ? ['Solitary Confinement'] : []), ...(danger ? ['Elephant Grass'] : []), 'Sterling Grove'];
      const a = inOrder(c, list.filter(n => engines || !(c.has(n) && ["Mirri's Guile", 'Sylvan Library'].includes(n)))); if (a) return a;
      if (!engines && !c.held('Argothian Enchantress') && !c.held("Enchantress's Presence")) { const x = c.cast('Enlightened Tutor'); if (x) return x; }
      const glass = conf && !c.has('Sterling Grove'); const size = ench.filter(x => x.name !== 'Opalescence' && x.name !== 'Wild Growth').reduce((s, x) => s + CARDS[x.name].mv, 0);
      if (!opal && size >= (glass ? c.O.life : 5) || opal && c.count('Opalescence') < 2 && engines) { const x = c.cast('Opalescence'); if (x) return x; }
      const more = inOrder(c, ['Parallax Wave', 'Karmic Justice', 'Aura of Silence', ...(engines ? ['Seal of Cleansing', 'Elephant Grass', 'Exploration', "Tsabo's Web"] : ['Seal of Cleansing']), ...(engines && !c.has('Solitary Confinement') && c.P.hand.length >= 5 ? ['Solitary Confinement'] : []), 'Xantid Swarm', "Tormod's Crypt"]);
      return more || (back >= 5 && !engines && c.cast('Replenish')) || undefined;
    },

    replenish(c) {
      const { G } = c, main = c.turn && G.step.startsWith('main'), gy = c.P.gy.filter(x => type(x.name, 'Enchantment')), key = [...new Set(gy.map(x => x.name))].reduce((s, n) => s + ({ Opalescence: 4, 'Parallax Wave': 4, 'Decree of Silence': 5, Attunement: 1, 'Seal of Cleansing': 1 }[n] || 0), 0), opal = c.has('Opalescence');
      if (!c.turn) return defend(c); if (!main) return;
      const f = playLand(c) || crack(c); if (f) return f;
      if (key >= 8 && c.get('cast', 'Replenish')) { const chant = c.open >= 6 && c.cast('Abeyance', c.face); return chant || c.cast('Replenish'); }
      const k = kill(c, 5) || smash(c, 6); if (k) return k;
      if (opal && G.step === 'main1' && c.their.some(x => !x.tapped)) { const a = wave(c); if (a) return a; }
      if (c.has('Parallax Wave') && !opal) { const a = c.cast('Opalescence'); if (a) return a; }
      const at = c.has('Attunement'), room = c.P.lib.length > 5; if (c.get('cast', 'Intuition') && room) return c.cast('Intuition', c.face);
      if (at && room && (key < 8 || !c.held('Replenish')) && !(c.mind.att || {})[G.turn] && c.P.hand.length >= 2) { const a = c.use('Attunement'); if (a) { c.mind.att = { [G.turn]: 1 }; return a; } }
      const l = inOrder(c, [...(at ? [] : ['Attunement']), 'Meddling Mage', 'Parallax Wave', 'Opalescence', 'Frantic Search', 'Seal of Cleansing', "Tsabo's Web"]); if (l) return l;
      if (c.get('cast', 'Exalted Angel', 'morph') && !c.my.some(x => x.faceDown)) return c.cast('Exalted Angel', undefined, 'morph');
      const up = c.acts.find(a => a.k === 'unmorph'); if (up) return c.go(up);
      if (key >= 4 && c.lands.length >= 6) { const a = c.cast('Replenish'); if (a) return a; }
      if (G.step === 'main2' && c.open >= 4) return c.cast('Abeyance', c.face);
    },

    terrageddon(c) {
      const { G } = c, main = c.turn && G.step.startsWith('main'), pow = l => l.reduce((s, x) => s + pt(G, x)[0], 0);
      if (!c.turn) {
        if (G.step === 'end') { const a = c.use('Weathered Wayfarer'); if (a) return a; }
        if (G.step === 'upkeep') { const l = top(c.tlands.filter(x => !x.tapped && !G.stack.some(s => s.target === x.oid)), x => worth(G, x)); if (l && c.tlands.length <= 4 && !c.held('Swords to Plowshares')) { const a = c.use('Rishadan Port', l.oid); if (a) return a; } }
        return defend(c);
      }
      if (!main) return;
      const mox = c.held('Mox Diamond') && c.P.hand.filter(x => land(x.name)).length >= 2 && c.cast('Mox Diamond'); if (mox) return mox;
      const f = playLand(c) || crack(c) || kill(c, 5) || smash(c, 5); if (f) return f;
      const vore = c.has('Terravore'), ahead = pow(c.my.filter(x => !x.ape)) >= pow(c.their) + 2 || vore && !c.their.some(x => worth(G, x) >= 9);
      if (ahead && c.tlands.length >= 2) { const a = c.cast('Armageddon'); if (a) return a; }
      const lib = c.has('Sylvan Library') ? [] : ['Sylvan Library'], cheap = ['Weathered Wayfarer', 'Nimble Mongoose', 'Werebear'];
      const enough = G.p.reduce((n, P) => n + P.gy.filter(x => land(x.name)).length, 0) >= 1;
      const a = inOrder(c, [...(enough ? ['Terravore'] : []), ...(c.lands.length <= 2 ? [...cheap, ...lib] : ['Call of the Herd', ...lib, ...cheap]), 'Seal of Cleansing', 'Aura of Silence', 'Phyrexian Furnace', ...(c.foe === 'goblins' || c.foe === 'sligh' ? ['Cursed Totem'] : [])]) || ape(c); if (a) return a;
      if (c.tlands.length > c.lands.length) { const w = c.use('Weathered Wayfarer'); if (w) return w; } if (vore || c.lands.length >= 3) { const w = waste(c, 2); if (w) return w; }
      const cy = c.lands.length >= 4 && (c.get('cycle', 'Tranquil Thicket') || c.get('cycle', 'Secluded Steppe') || c.get('cycle', 'Forgotten Cave')); return cy ? c.go(cy) : undefined;
    },

    gamekeeper(c) {
      const { G } = c, main = c.turn && G.step.startsWith('main'), gk = c.has('Gamekeeper'), live = c.P.lib.some(x => x.name === 'Phantom Nishoba');
      const pings = () => { const l = legal(G, 'creature', c.p, 'Masticore'), t = top(c.their.filter(x => l.includes(x.oid) && pt(G, x)[1] - x.damage <= Math.floor(c.open / 2)), x => worth(G, x), 2); return t && c.use('Masticore', t.oid, 0); };
      if (gk && live) { const a = c.use('High Market'); if (a) { c.mind.plan.sac = gk.oid; return a; } }
      if (!c.turn) { if (G.step === 'end') return deed(c, 7) || (c.open >= 3 && pings()) || undefined; return (G.step === 'attack' && c.hit >= c.P.life - 3 && deed(c, 1)) || defend(c); }
      if (!main) return;
      const f = playLand(c) || crack(c); if (f) return f;
      if (gk && live && c.get('cast', 'Cabal Therapy', 'flash') && !PM.confined(G, c.o)) { const a = c.cast('Cabal Therapy', c.face, 'flash'); c.mind.plan.sac = gk.oid; return a; }
      if (c.get('cast', 'Innocent Blood') && c.their.length && (gk && live || !c.my.length) && Math.min(...c.their.map(x => worth(G, x))) >= (gk ? 0 : 3)) return c.cast('Innocent Blood');
      const d = deed(c, c.hit >= c.P.life - 5 ? 3 : 7); if (d) return d;
      const k = kill(c, 5) || smash(c, 5); if (k) return k;
      const hand = c.O.hand.length > 0; if (hand && c.get('cast', 'Duress')) return c.cast('Duress', c.face);
      if (hand && c.get('cast', 'Cabal Therapy') && (c.O.seen.length || c.lands.length >= 2 || c.foe !== 'sligh')) return c.cast('Cabal Therapy', c.face);
      if (c.lands.length < 5) { const a = c.cast('Rampant Growth'); if (a) return a; }
      const a = inOrder(c, [...(live && !gk ? ['Gamekeeper'] : []), ...(c.has('Pernicious Deed') ? [] : ['Pernicious Deed']), 'Call of the Herd', 'Living Wish', 'Masticore', 'Mesmeric Fiend', 'Withered Wretch', ...(TRIBE[c.foe] === 'Goblin' ? ['Engineered Plague'] : []), 'Phantom Nishoba', 'Gigapede', 'Pernicious Deed', 'Gamekeeper', 'Rampant Growth', "Tormod's Crypt", 'Bone Shredder']) || ape(c) || pings(); if (a) return a;
      return waste(c, 5) || (c.lands.length >= 5 && c.get('cycle', 'Barren Moor')) || undefined;
    },
  };

  // Cards the plans above don't mention, played by the general rules.
  const EXTRA = { goblins: ['Goblin Goon'], terrageddon: ['Wild Mongrel', 'Enlightened Tutor', 'Zuran Orb'], enchantress: ['Sacred Ground'], replenish: ['Aura of Silence'], gamekeeper: [] };
  function priority(c) {
    const m = c.mind, t = `${c.G.turn}`; if (m.turn !== t) { m.turn = t; m.n = 0; m.aimed = {}; }
    if (m.n > 70) return EMPTY;
    let a; if (c.top) { if (c.top.ctrl === c.p) return PM.pilot.own(c) || EMPTY; a = PM.pilot.flip(c) || respond(c); }
    else { a = PM.pilot.flip(c) || PM.pilot.fight(c) || crypt(c) || (DECK[c.deck] ? DECK[c.deck](c) || PM.pilot.pump(c) || (c.turn && c.G.step.startsWith('main') && EXTRA[c.deck] && (PM.pilot.remove(c) || PM.pilot.spend(c, EXTRA[c.deck]))) : PM.pilot.main(c)); }
    if (a && a.k !== 'pass') m.n++; return a || EMPTY;
  }

  // ---------- combat, for every deck ----------
  const STAY = new Set(['Argothian Enchantress', 'Weathered Wayfarer', 'Goblin Sharpshooter', 'Grim Lavamancer', 'Goblin Tinkerer', 'Withered Wretch', 'Skirk Prospector', 'Goblin Matron', 'Solitary Confinement', "Enchantress's Presence", 'Sterling Grove', 'Opalescence', 'Royal Assassin', 'Preacher', 'King Suleiman', 'Scavenger Folk', 'Sage of Lat-Nam', 'Icatian Javelineers', 'Dark Confidant', 'Stoneforge Mystic', 'Noble Hierarch']);
  // How much a creature could still grow this turn.
  const grows = (G, x) => { if (x.faceDown) return 0; const P = G.p[x.ctrl], free = G.bf.filter(y => y.ctrl === x.ctrl && isLand(y) && !y.tapped).length; return x.name === 'Psychatog' ? P.hand.length + Math.floor(P.gy.length / 2) : x.name === 'Wild Mongrel' ? Math.min(2, P.hand.length) : x.name === 'Nantuko Shade' ? free : x.name === 'Basking Rootwalla' && free >= 2 && !(x.used || []).includes(0) ? 2 : x.name === 'Shivan Dragon' ? free : G.cl ? 2 * G.bf.filter(y => y.on === x.oid && y.name === "Umezawa's Jitte").reduce((s, y) => s + y.counters, 0) : 0; };
  const tough = (G, x) => x.name === 'Phantom Nishoba' && !x.faceDown ? 99 : pt(G, x)[1] - x.damage + grows(G, x) + (x.regen ? 99 : 0);
  function attack(c, q) {
    const { G } = c, me = q.options.map(x => find(G, x)), gob = me.filter(x => isGoblin(G, x)).length, power = x => Math.max(0, pt(G, x)[0] + grows(G, x) + (x.name === 'Goblin Piledriver' && !x.faceDown ? 2 * (gob - 1) : 0)), walls = c.their.filter(x => !x.tapped), life = c.O.life, cap = l => l.slice().sort((a, b) => power(b) - power(a)).slice(0, q.max).map(x => x.oid);
    if (PM.confined(G, c.o)) return [];
    const open = me.filter(x => !walls.some(w => PM.canBlock(G, w, x))), shut = me.filter(x => !open.includes(x)).sort((a, b) => power(b) - power(a)), dmg = x => bite(G, x, power(x)), sure = open.reduce((s, x) => s + dmg(x), 0) + shut.slice(walls.length).reduce((s, x) => s + dmg(x), 0) + shut.slice(0, walls.length).reduce((s, x) => s + (kwOf(G, x).includes('trample') ? Math.max(0, power(x) - Math.max(...walls.map(w => pt(G, w)[1]))) : 0), 0);
    if (sure >= life) return cap(me);
    let go = me.filter(x => {
      if (x.name === 'Ball Lightning') return true; if (isLand(x) && !x.ape && walls.length) return false; if (x.name === 'Xantid Swarm') return c.foe !== 'goblins'; if (!power(x)) return false; const bl = walls.filter(w => PM.canBlock(G, w, x)); if (!bl.length) return !STAY.has(x.name) || !c.their.length;
      if (STAY.has(x.name)) return false; if (x.name === 'Gamekeeper') return true;
      const eat = bl.filter(w => pt(G, w)[0] + grows(G, w) >= tough(G, x)); if (!eat.length) return true;
      if (eat.every(w => power(x) >= tough(G, w) && worth(G, w) >= worth(G, x) - 1)) return true;
      return me.length >= walls.length * 2 + 1 && worth(G, x) <= 5 && me.reduce((s, y) => s + power(y), 0) >= life * .6;
    });
    // Stay back when they would win the race.
    const back = c.their.reduce((s, x) => s + bite(G, x), 0); if (back && !PM.confined(G, c.p)) {
      const mineClock = Math.ceil(life / Math.max(1, sure || go.reduce((s, x) => s + dmg(x), 0) / 2)), theirClock = Math.ceil(c.P.life / back);
      if (back >= c.P.life || theirClock < mineClock) { const home = c.my.filter(x => !x.tapped && !go.includes(x)).length; let need = c.their.length - home; go = go.sort((a, b) => power(b) - power(a)).filter(x => kwOf(G, x).includes('flying') || need-- <= 0); }
    }
    if (G.cl && PM.pilot.charge) for (const x of PM.pilot.charge(c, me)) if (!go.includes(x)) go.push(x);
    // Then the closer look: what they would do next (ai-combat.js).
    const may = me.filter(x => !STAY.has(x.name) || x.faceDown || !c.their.length);
    if (PM.fight) return PM.fight.attack(c, q, cap(go), may.map(x => x.oid));
    return cap(go);
  }
  function block(c, q) {
    if (PM.fight && !PM.confined(c.G, c.p)) return PM.fight.block(c, q);
    const { G } = c, free = q.options.map(x => ({ ...x, c: find(G, x.b) })), out = [], att = q.attackers.map(x => find(G, x)).sort((a, b) => pt(G, b)[0] - pt(G, a)[0]);
    if (PM.confined(G, c.p)) return []; let sum = att.reduce((s, x) => s + bite(G, x), 0); const w = x => x.name === 'Gamekeeper' ? -2 : worth(G, x);
    const take = (a, f) => { out.push([f.b, a.oid]); free.splice(free.indexOf(f), 1); sum -= bite(G, a); };
    for (const a of att) {
      const l = free.filter(f => f.can.includes(a.oid)), x = pt(G, a)[0] + grows(G, a), kills = f => pt(G, f.c)[0] + grows(G, f.c) >= tough(G, a), lives = f => tough(G, f.c) > x;
      const f = l.find(y => kills(y) && lives(y)) || l.filter(y => lives(y) && !(STAY.has(y.c.name) && c.P.life > 6)).sort((y, z) => tough(G, z.c) - tough(G, y.c))[0] || l.filter(y => kills(y) && w(a) >= w(y.c)).sort((y, z) => w(y.c) - w(z.c))[0] || l.find(y => y.c.name === 'Gamekeeper'); if (f) take(a, f);
    }
    for (const a of att) if (sum >= c.P.life && !out.some(o => o[1] === a.oid)) { const f = free.filter(y => y.can.includes(a.oid)).sort((y, z) => w(y.c) - w(z.c))[0]; if (f) take(a, f); }
    return out;
  }

  // ---------- choices ----------
  const mainColor = k => { const n = {}; for (const [x, i] of PM.DECKS[k].main) for (const ch of CARDS[x].cost.replace(/[^WUBRG]/g, '')) n[ch] = (n[ch] || 0) + i; return Object.keys(n).sort((a, b) => n[b] - n[a])[0]; };
  function keep(c, x) {
    const own = (KEEP[c.deck] || {})[x.name], v = own === undefined ? PM.pilot.keep(c, x) : own; const inHand = c.P.hand.filter(y => land(y.name)).length, total = c.lands.length + inHand;
    if (!land(x.name)) return (v === undefined ? 5 : v) - (c.P.hand.filter(y => y.name === x.name).indexOf(x) > 0 ? .6 : 0) - (c.has(x.name) && ["Mirri's Guile", 'Sylvan Library', 'Solitary Confinement', 'Pernicious Deed'].includes(x.name) ? 3 : 0);
    if (x.name === "Serra's Sanctum" && c.has(x.name)) return 0; return total <= 2 ? 11 : total <= (wantLands[c.deck] || 5) ? 7.2 : 1.5 + (LANDS[x.name] || 1) * .1;
  }
  function choose(c, q) {
    const { G, mind } = c, cs = q.from.map(x => PM.card(G, x)), plan = mind.plan || {}, by = (f, n = q.max) => cs.slice().sort((a, b) => f(b) - f(a)).slice(0, n).map(x => x.oid), own = G.old && PM.pilot.oldChoose(c, q, cs, by); if (own) return own;
    const name = (...l) => { for (const n of l) { const x = cs.find(y => y.name === n); if (x) return [x.oid]; } };
    if (!DECK[c.deck] && c.deck !== 'sligh' || !['search', 'untap', 'tutor', 'wish', 'survival'].includes(q.why)) { const x = PM.pilot.choose(c, q, cs, by); if (x) return x; }
    switch (q.why) {
      case 'fetch': { const ink = new Set(c.mine.flatMap(x => (CARDS[x.name].mana || []).flatMap(m => [...m.add]))), want = c.P.hand.flatMap(x => [...CARDS[x.name].cost]), main = { enchantress: 'G', terrageddon: 'G', goblins: 'R', gamekeeper: 'B', replenish: 'W' }[c.deck] || mainColor(c.deck); return by(x => { const m = CARDS[x.name].mana[0].add; return (ink.has(m) ? 0 : m === main ? 6 : 4) + want.filter(y => y === m).length * .5; }, 1); }
      case 'search': { const w = c.held('Replenish') ? ['Opalescence', 'Parallax Wave', 'Decree of Silence'] : ['Replenish', 'Replenish', 'Replenish'], out = []; for (const n of [...w, 'Replenish', 'Opalescence', 'Parallax Wave', 'Attunement']) { const x = cs.find(y => y.name === n && !out.includes(y.oid)); if (x && out.length < q.min) out.push(x.oid); } for (const x of cs) if (out.length < q.min && !out.includes(x.oid)) out.push(x.oid); return out; }
      case 'intuition': return by(x => -((c.O.gy.some(y => y.name === 'Opalescence' || y.name === 'Parallax Wave') ? { Replenish: 9 } : { Replenish: 4 })[x.name] || WORTH[x.name] || 3), 1);
      case 'untap': return by(x => (c.lands.includes(x) ? LANDS[x.name] || 2 : -1)).slice(0, 3);
      case 'matron': return name(...(c.their.some(x => worth(G, x) >= 6 && pt(G, x)[1] <= c.my.length + 1) ? ['Gempalm Incinerator'] : []), ...(c.theirs.some(x => type(x.name, 'Artifact') && worth(G, x) >= 5) ? ['Goblin Tinkerer'] : []), ...(c.has('Goblin Warchief') || c.held('Goblin Warchief') ? [] : ['Goblin Warchief']), ...(c.lands.length >= 4 ? ['Siege-Gang Commander', 'Goblin Ringleader'] : []), 'Goblin Piledriver', 'Goblin Ringleader', 'Goblin Warchief') || by(x => WORTH[x.name] || 1, 1);
      case 'lackey': return by(x => CARDS[x.name].mv + (x.name === 'Siege-Gang Commander' ? 3 : 0), 1);
      case 'tutor': { const eng = c.count('Argothian Enchantress') + c.count("Enchantress's Presence"); return name(...(eng ? [] : ["Enchantress's Presence"]), ...((c.hit >= c.P.life / 3 || c.foe === 'goblins' || c.foe === 'sligh') && !c.has('Solitary Confinement') && !c.held('Solitary Confinement') ? ['Solitary Confinement', 'Elephant Grass'] : []), ...(c.has('Opalescence') ? ['Parallax Wave'] : ['Opalescence']), "Enchantress's Presence", 'Parallax Wave') || by(x => WORTH[x.name] || 1, 1); }
      case 'wayfarer': return name(...(c.lands.length < 2 ? ['Windswept Heath', 'Gemstone Mine'] : []), 'Wasteland', 'Treetop Village', 'Rishadan Port', 'Windswept Heath') || by(() => 1, 1);
      case 'wish': { const t = c.their.some(x => worth(G, x) >= 5 && legal(G, 'shred', c.p).includes(x.oid)); return name(...(t ? ['Bone Shredder'] : []), ...(c.theirs.some(x => type(x.name, 'Enchantment') && worth(G, x) >= 7) && c.mine.some(x => (CARDS[x.name].mana || []).some(m => m.add === 'W')) ? ['Monk Realist'] : []), ...(c.theirs.some(x => type(x.name, 'Artifact') && worth(G, x) >= 6) ? ['Uktabi Orangutan'] : []), ...(c.has('Gamekeeper') || c.held('Gamekeeper') ? [] : ['Gamekeeper']), 'Masticore', 'Gigapede', 'Dust Bowl') || by(() => 1, 1); }
      case 'take': return by(x => (KEEP[c.foe] || {})[x.name] || PM.pilot.V[x.name] || WORTH[x.name] || 5, 1);
      case 'edict': case 'therapy': case 'market': case 'goblin': return plan.sac && q.from.includes(plan.sac) ? [plan.sac] : by(x => -(x.name === 'Gamekeeper' ? -5 : worth(G, x)) - (x.name === 'Siege-Gang Commander' ? 5 : 0), 1);
      case 'bowl': case 'lair': return by(x => -worth(G, x) + (x.tapped ? 2 : 0) - (q.why === 'lair' && x.name === 'Gemstone Mine' ? -3 : 0), 1);
      case 'aura': return by(x => (x.ctrl === c.p ? 5 : 0) + (isBasic(x) ? 2 : 0), 1); case 'legend': return by(x => x.tapped ? 0 : 1, 1);
      case 'mox': return by(x => -(CARDS[x.name].fetch ? 5 : LANDS[x.name] || 2), 1); case 'gyCard': return by(x => (x.owner === c.o ? 5 : 0) + (WORTH[x.name] || (CARDS[x.name].flash ? 6 : 1)), 1);
      case 'recycle': return c.top && c.top.target === c.face ? by(x => WORTH[x.name] || 1) : by(x => keep(c, x)); case 'lavamancer': return by(x => land(x.name) ? 1 : 0);
      case 'gigapede': { const w = best(c.P.hand, x => -keep(c, x)); return w && w[1] > -3 ? [w[0].oid] : []; }
      case 'upkeep': { if (q.src === 'Solitary Confinement' && c.P.hand.length < 2 && c.hit < 3 && !c.has('Argothian Enchantress')) return []; const w = best(c.P.hand, x => -keep(c, x)); return w ? [w[0].oid] : []; }
      case 'sylvan': return by(x => -keep(c, x));
      default: if (c.deck === 'replenish' && q.why === 'discard') { const got = n => c.P.gy.some(x => x.name === n); return by(x => type(x.name, 'Enchantment') && x.name !== 'Seal of Cleansing' ? (got(x.name) ? 7 : 12) : -keep(c, x)); } return by(x => -keep(c, x));
    }
  }
  function name(c, q) {
    if (c.G.cl) { const n = PM.pilot.naming(c, q); if (n) return n; } if (q.why === 'consult') return PM.pilot.consult(c) || q.types[0];
    if (q.types) { const l = {}; for (const x of c.their) if (pt(c.G, x)[1] <= 1) for (const s of PM.subsOf(c.G, x)) l[s] = (l[s] || 0) + 1; const b = Object.keys(l).sort((a, d) => l[d] - l[a])[0]; if (!q.types.includes('Goblin')) { const d = c.mind.plan && c.mind.plan.name; return q.types.includes(d) ? d : q.types[0]; } return TRIBE[c.foe] === 'Goblin' ? 'Goblin' : b || TRIBE[c.foe] || q.types[0]; }
    const known = c.O.seen.map(o => c.O.hand.find(x => x.oid === o)).filter(x => x && !land(x.name)); if (known.length) return best(known, x => ((KEEP[c.foe] || {})[x.name] || PM.pilot.V[x.name] || WORTH[x.name] || 5) + 3 * known.filter(y => y.name === x.name).length)[0].name;
    const l = NAMES[c.foe] || PM.pilot.NAME(c.foe), n = (c.mind.named = (c.mind.named || 0) + 1); return l[(n - 1) % l.length];
  }
  function yes(c, q) {
    const t = q.about !== undefined && typeof q.about === 'number' && find(c.G, q.about);
    const o = (c.G.old ? PM.pilot.oldYes(c, q) : undefined) ?? PM.pilot.yes(c, q); if (o !== undefined) return o;
    switch (q.src) {
      case 'Sylvan Library': if (q.about === undefined) return true; return c.P.life >= 14 && keep(c, PM.card(c.G, q.about)) >= 6 && c.P.hand.length <= 5 && c.hit < 4 && c.foe !== 'sligh';
      case 'Elephant Grass': return c.hit > 0 && (c.has('Elephant Grass') || {}).counters <= 4; case 'Bone Shredder': return c.lands.length >= 6;
      case 'Decree of Silence': { const s = c.G.stack.find(x => x.sid === q.about); return !!s && s.ctrl !== c.p; } case 'Gempalm Incinerator': return !!t && t.ctrl === c.o; case 'Gamekeeper': return c.P.lib.some(x => x.name === 'Phantom Nishoba') || c.P.lib.length > 25;
    } return true;
  }
  const curves = {}; (PM.caches = PM.caches || []).push(curves); const curve = k => curves[k] = curves[k] || (() => { const l = PM.DECKS[k].main.filter(x => !land(x[0])), n = l.reduce((s, x) => s + x[1], 0); return l.reduce((s, x) => s + x[1] * CARDS[x[0]].mv, 0) / n; })();
  function hold(c, q) {
    const H = c.P.hand, l = H.filter(x => land(x.name)).length, own = c.G.cl ? PM.pilot.opening(c, q, l) : undefined; if (own !== undefined) return own; const mox = H.filter(x => x.name === 'Mox Diamond' || c.G.old && /^Mox |^Black Lotus|^Sol Ring/.test(x.name)).length; if (q.count >= 3) return true; if (q.count === 2) return l >= 1 && l <= 6;
    const col = H.some(x => land(x.name) && (CARDS[x.name].fetch || (CARDS[x.name].mana || []).some(m => /[WUBRG]/.test(m.add)))); if (!col) return false;
    if (c.deck === 'enchantress' && q.count > 5 && !H.some(x => ['Argothian Enchantress', "Enchantress's Presence", 'Enlightened Tutor', 'Sterling Grove'].includes(x.name))) return false;
    const early = H.filter(x => !land(x.name) && CARDS[x.name].mv <= 3 && x.name !== 'Mox Diamond').length; return l >= 2 && l <= 5 && early >= 1 || l === 1 && early >= 4 && (mox > 0 || c.G.active !== c.p && curve(c.deck) < 1.9) || l >= 2 && mox > 0;
  }

  function think(deck, G, p, q, mind) {
    if (deck === 'sligh' && !['attack', 'block', 'mode', 'assign'].includes(q.kind) && !(q.kind === 'choose' && ['wire', 'giveup', 'raise', 'show', 'gains', 'piles', 'chain', 'elder'].includes(q.why))) return PM.sligh.think(G, p, q, mind);
    const c = look(G, p, deck, q.actions || [], mind), plan = mind.plan || {};
    switch (q.kind) {
      case 'mulligan': return hold(c, q); case 'priority': return priority(c); case 'choose': return choose(c, q); case 'name': return name(c, q); case 'yesno': return yes(c, q);
      case 'mode': return PM.pilot.mode(c, q); case 'number': { const m = G.old ? PM.pilot.oldNumber(c, q) : undefined; if (m !== undefined) return m; const n = PM.pilot.number(c, q); if (n !== undefined && plan.x === undefined) return n; } return Math.min(q.max, plan.x === undefined ? q.max : Math.max(q.min, plan.x));
      case 'target': {
        if (q.why === 'more') return null; const spot = G.old && PM.pilot.aim ? PM.pilot.aim(c, q) : undefined; if (spot !== undefined) return spot; if (q.options.includes(plan.target)) return plan.target; if (q.options.includes(plan.then)) return plan.then;
        // A new target in a graveyard: the best creature card there for us, the worst for them.
        const dead = G.p.flatMap(P => P.gy).filter(x => q.options.includes(x.oid)); if (dead.length) return top(dead, x => worth(G, x)).oid;
        const perm = q.options.filter(x => typeof x === 'number').map(x => find(G, x)).filter(Boolean), gob = G.bf.filter(x => isGoblin(G, x)).length;
        const foe = perm.filter(x => x.ctrl !== p), ok = q.src === 'Gempalm Incinerator' ? foe.filter(x => pt(G, x)[1] - x.damage <= gob) : foe, t = top(ok.length ? ok : foe, x => worth(G, x)); if (t) return t.oid;
        const s = q.options.find(x => String(x)[0] === 's' && G.stack.some(y => y.sid === x && y.ctrl !== p)); return s || (q.options.includes(c.face) ? c.face : perm.length ? top(perm, x => (['Mother of Runes', 'Sylvan Safekeeper', "Mishra's Factory"].includes(q.src) ? 1 : -1) * worth(G, x)).oid : q.options[0]);
      }
      case 'order': if (q.top) { const own = G.cl && PM.pilot.stackUp(c, q); if (own) return own; const short = c.lands.length + c.P.hand.filter(x => land(x.name)).length < (wantLands[deck] || 5); return q.items.map((x, i) => i).sort((a, b) => { const v = i => { const n = q.items[i].name; return land(n) ? (short ? 9.5 : 2) : (KEEP[deck] || {})[n] ?? PM.pilot.V[n] ?? 5; }; return v(b) - v(a); }); } return q.items.map((_, i) => i);
      case 'damageorder': return q.items.slice().sort((a, b) => tough(G, find(G, a)) - tough(G, find(G, b)));
      case 'assign': return PM.divide(q);
      case 'attack': return attack(c, q); case 'block': return block(c, q);
    }
  }
  PM.aiKit = { DECK, EXTRA, wantLands, grows, worth, top, best, keep, playLand, crack, kill, smash, crypt, waste, defend, deed, inOrder, KEEP, WORTH, LANDS };
  PM.ai = { think, worth, look, KEEP, WORTH, LANDS, NAMES };
})(typeof window !== 'undefined' ? window : globalThis);
