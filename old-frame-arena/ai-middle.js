// How the computer plays the Middle School cards and decks. Like ai-classic.js, it fills the tables of pilot.js and ai.js and adds the plays they lack.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isLand, isBasic, isCreature, legal, kwOf, cost, plan, colorsOf, subsOf, isGoblin } = PM, K = PM.aiKit, T = PM.pilot.tables, { worth, top, best, inOrder } = K, { V, WHEN } = T;
  const type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land'), sum = (l, f) => l.reduce((s, x) => s + f(x), 0), list = s => s.split('; '), all = () => ({});
  const scale = s => Object.fromEntries(list(s).map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; }));
  // Values for cards that older decks already use stay as they were: only cards without one get one here.
  const add = (t, s) => { for (const [n, v] of Object.entries(scale(s))) if (t[n] === undefined) t[n] = v; };

  // In hand.
  add(V, "Argothian Enchantress 9; Enchantress's Presence 8.5; Earthcraft 7.5; Sacred Mesa 7; Squirrel Nest 6; Fertile Ground 5.5; Wild Growth 5.5; Solitary Confinement 7; Goblin Bombardment 5; Abundance 4; Sterling Grove 5.5; City of Solitude 5; Enlightened Tutor 6.5; Land Tax 8.5; Scroll Rack 6.5; Sea Drake 8; Voidmage Prodigy 6; Morphling 9; Prophetic Bolt 6.5; Urza's Rage 6; Volcanic Hammer 6; Exclude 6; Repulse 6; Miscalculation 6; Nevinyrral's Disk 6.5; Rolling Earthquake 6.5; Hibernation 4; Strategic Planning 6.5; Sleight of Hand 6; Entomb 7; Spinning Darkness 5.5; Undead Gladiator 4; Nether Spirit 2; Spiritmonger 9; Phyrexian Plaguelord 7.5; Veteran Explorer 5.5; Phyrexian Negator 8; Rancor 5.5; Thornscape Apprentice 5.5; Granger Guildmage 6; Anurid Brushhopper 8; Kamahl, Fist of Krosa 5; Sylvan Messenger 6.5; Caller of the Claw 5; Yavimaya Granger 5.5; Elvish Champion 7; Spike Feeder 6.5; Cabal Interrogator 6; Living Death 6; Goblin Pyromancer 4; Dralnu's Crusade 6; Haunting Echoes 6; Gigapede 4; Withered Wretch 5.5; Uktabi Orangutan 5; Jackal Pup 7; Seal of Fire 6; Replenish 8; Opalescence 6; Attunement 7; Decree of Silence 2; Seal of Removal 5; Sphere of Law 6; Warmth 5; Chill 6; Circle of Protection: Red 6; Cursed Totem 5; Illumination 5; Goblin Sharpshooter 7");
  // On the table.
  add(K.WORTH, "Earthcraft 7; Sacred Mesa 7.5; Squirrel Nest 5; Fertile Ground 3; Goblin Bombardment 5; Abundance 4; City of Solitude 5; Land Tax 6; Scroll Rack 5; Sea Drake 6; Voidmage Prodigy 5; Morphling 10; Spiritmonger 10; Phyrexian Plaguelord 7; Phyrexian Negator 7; Veteran Explorer 1.5; Thornscape Apprentice 4; Granger Guildmage 4; Anurid Brushhopper 6; Kamahl, Fist of Krosa 8; Elvish Champion 6; Spike Feeder 4; Cabal Interrogator 4; Nether Spirit 3; Undead Gladiator 3; Dralnu's Crusade 5; Seal of Removal 3; Rancor 3; Ivory Tower 4; Squirrel Token 1.5; Pegasus Token 1.8");
  add(K.LANDS, "Volrath's Stronghold 5; Shivan Gorge 3; Tainted Wood 2.5");
  add(T.FEAR, "Living Death 9; Entomb 5; Haunting Echoes 7; Rolling Earthquake 6; Prophetic Bolt 6; Urza's Rage 5; Strategic Planning 4; Enlightened Tutor 4");
  T.HURT.push(['Volcanic Hammer', 3], ["Urza's Rage", 3], ['Prophetic Bolt', 4], ['Granger Guildmage', 1, 'use']);
  Object.assign(T.FACE, { 'Volcanic Hammer': 3, "Urza's Rage": 3, 'Prophetic Bolt': 4 });
  T.AIMED.push(['Spinning Darkness', 'nonblack', 'free', 4], ['Repulse', 'creature', 'normal', 4]);
  for (const n of list("Miscalculation; Exclude; Repulse; Illumination; Rolling Earthquake; Spinning Darkness; Crumble; Shattering Pulse; Hull Breach; Overload; Disenchant; Caller of the Claw")) T.NOT.add(n);
  for (const n of list("Wild Growth; Fertile Ground; Rancor; Dralnu's Crusade; Seal of Removal; Enchantress's Presence")) T.TWICE.add(n);
  Object.assign(T.HOLD, { Miscalculation: 2, Exclude: 3 });
  Object.assign(T.FIRST, scale("Land Tax 4; Veteran Explorer 2; Thornscape Apprentice 1"));
  Object.assign(T.DUMP, { 'Nether Spirit': 8, 'Undead Gladiator': 6, 'Decree of Silence': 4 });
  Object.assign(T.WANT, Object.fromEntries(Object.entries({
    msdrake: 'Land Tax; Scroll Rack; Winter Orb; Mox Diamond', mslandstill: "Humility; Standstill; Seal of Cleansing; Powder Keg", msstifle: 'Phyrexian Dreadnought; Seal of Cleansing; Lotus Petal', msenchantress: "Enchantress's Presence; Earthcraft; Sacred Mesa",
    mselves: 'Priest of Titania; Deranged Hermit; Squee, Goblin Nabob; Kamahl, Fist of Krosa; Masticore; Wirewood Symbiote; Anger; Sylvan Messenger', msrock: 'Spiritmonger; Deranged Hermit; Ravenous Baloth',
  }).map(([k, s]) => [k, list(s)])));
  Object.assign(K.wantLands, { mslandstill: 5, mselves: 4, mssligh: 4, msgoblins: 4, msoath: 5, mscounterburn: 6, msstifle: 4, msenchantress: 5, msnecro: 5, msrock: 5, msdrake: 3, msreplenish: 5, msgators: 4 });

  const field = c => c.turn && c.G.step.startsWith('main'), value = (c, l) => sum(l, x => worth(c.G, x)), left = (G, x) => pt(G, x)[1] - x.damage, waiting = (c, x) => c.G.stack.some(s => s.target === x.oid), size = n => { const d = CARDS[n].pt || [0, 0]; return Math.max(K.WORTH[n] || 0, (+d[0] || 0) + (+d[1] || 0) * .4); };
  const act = (c, x, i) => c.acts.find(a => a.k === 'abil' && a.c === x.oid && (i === undefined || a.i === i)), corpses = P => P.gy.filter(x => type(x.name, 'Creature')), foeList = c => (PM.DECKS[c.foe] || { main: [] }).main, junk = c => c.P.hand.filter(x => land(x.name) && c.lands.length >= (K.wantLands[c.deck] || 4) || T.DUMP[x.name]);

  // ---------- when to cast what ----------
  Object.assign(WHEN, {
    'Land Tax': c => !c.has('Land Tax') && {}, 'Scroll Rack': c => !c.has('Scroll Rack') && {}, 'Sea Drake': c => c.lands.length >= 2 && {}, Morphling: c => !c.has('Morphling') && c.open >= 5 && {},
    Entomb: c => (!corpses(c.P).some(x => x.name === 'Nether Spirit') && !c.has('Nether Spirit') || !c.P.gy.some(x => x.name === 'Roar of the Wurm')) && {}, 'Nether Spirit': c => c.lands.length >= 3 && {}, 'Undead Gladiator': c => c.lands.length >= 3 && {},
    'Living Death': c => sum(corpses(c.P), x => size(x.name)) - value(c, c.my) - sum(corpses(c.O), x => size(x.name)) + value(c, c.their) >= 8 && {},
    Rancor: c => { const l = c.my.filter(x => !x.sick && !x.tapped && !['Birds of Paradise'].includes(x.name) || kwOf(c.G, x).includes('flying')), t = c.G.step === 'main1' && top(l, x => pt(c.G, x)[0] + (kwOf(c.G, x).includes('flying') ? 2 : 0) + (x.sick ? -2 : 0)); return t && { target: t.oid }; },
    'Goblin Pyromancer': c => { const l = c.my.filter(x => isGoblin(c.G, x) && !x.tapped && !x.sick); return c.G.step === 'main1' && l.length >= 2 && sum(l, x => pt(c.G, x)[0] + 3) - 4 * c.their.filter(x => !x.tapped).length >= c.O.life && {}; },
    "Dralnu's Crusade": c => c.my.length >= 1 && {}, 'Phyrexian Negator': c => c.my.filter(x => x.name === 'Phyrexian Negator').length < 2 && {}, 'Volcanic Hammer': c => blast(c), "Urza's Rage": c => blast(c), 'Prophetic Bolt': c => blast(c), 'Goblin Bombardment': c => !c.has('Goblin Bombardment') && {}, 'City of Solitude': c => !c.has('City of Solitude') && {},
    Replenish: c => dead(c) >= 8 && {}, 'Strategic Planning': c => c.P.lib.length > 6 && {}, 'Ivory Tower': c => !c.has('Ivory Tower') && {}, Warmth: all, 'Sphere of Law': all, "Kamahl, Fist of Krosa": all, 'Haunting Echoes': c => c.O.gy.filter(x => !isBasic(x)).length >= 6 && { target: c.face },
  });
  // What Replenish would bring back: Opalescence turns the rest into creatures.
  const dead = c => { const l = c.P.gy.filter(x => type(x.name, 'Enchantment')), army = c.has('Opalescence') || l.some(x => x.name === 'Opalescence'); return sum(l, x => ({ Opalescence: 4, 'Parallax Wave': 4, 'Parallax Tide': 4, 'Decree of Silence': 5, Attunement: 2, 'Seal of Cleansing': 1 }[x.name] ?? K.WORTH[x.name] ?? 1) * (army ? 1 : .8)); };
  // Burn at the player: once the game is close, or when the hand is full of it.
  function blast(c) {
    const hot = c.P.hand.filter(x => T.FACE[x.name]), ok = legal(c.G, 'any', c.p, "Volcanic Hammer").includes(c.face); if (!ok || c.G.step !== 'main2') return null;
    return (c.deck === 'mssligh' ? !c.their.length || hot.length >= 3 || c.O.life <= 10 : c.O.life <= sum(hot, x => T.FACE[x.name]) + 3) && { target: c.face };
  }

  // ---------- combat damage on the stack ----------
  // A creature about to die still deals its damage, so it is used up first.
  function doomed(c) {
    const { G } = c, t = c.top; if (!t || !t.fight) return; const hurt = {}; for (const [, x, n] of t.hits) hurt[x] = (hurt[x] || 0) + n; const after = x => left(G, x) - (hurt[x.oid] || 0);
    const mon = c.has('Morphling'); if (mon && after(mon) <= 0 && pt(G, mon)[0] > 0) { const a = act(c, mon, 4); if (a) return c.go(a); }
    for (const x of c.my.filter(y => after(y) <= 0 && !y.regen).sort((a, b) => worth(G, b) - worth(G, a))) {
      const i = x.faceDown ? -1 : PM.abilsOf(x, G).findIndex(a => a.regen), r = i >= 0 && act(c, x, i); if (r) return c.go(r); if (i >= 0 && G.stack.some(s => s.oid === x.oid && s !== t)) continue;
      const shot = n => { const l = legal(G, 'any', c.p, n), y = top(c.their.filter(z => l.includes(z.oid) && after(z) === 1), z => worth(G, z)); return y ? y.oid : c.face; }; let a;
      if (x.name === 'Mogg Fanatic' && (a = act(c, x))) return c.go(a, { target: shot(x.name) }); if (a = c.use('Goblin Bombardment', shot('Goblin Bombardment'))) { c.mind.plan.sac = x.oid; return a; }
      if (isGoblin(G, x) && (a = c.use('Siege-Gang Commander', shot('Siege-Gang Commander')))) { c.mind.plan.sac = x.oid; return a; }
      if (c.has('Phyrexian Plaguelord')) { const own = x.name === 'Phyrexian Plaguelord' && !x.tapped, l = legal(G, 'creature', c.p, 'Phyrexian Plaguelord'), y = top(c.their.filter(z => l.includes(z.oid) && after(z) >= 1 && after(z) <= (own ? 4 : 1)), z => worth(G, z)); if (y && (a = c.use('Phyrexian Plaguelord', y.oid, own ? 0 : 1))) { c.mind.plan.sac = x.oid; return a; } }
      if (subsOf(G, x).includes('Beast') && (a = c.use('Ravenous Baloth')) || (a = c.use('High Market'))) { c.mind.plan.sac = x.oid; return a; }
      if (x.name === 'Spike Feeder' && (a = act(c, x, 1))) return c.go(a); if (subsOf(G, x).includes('Elf') && !x.token && (a = c.use('Wirewood Symbiote'))) { const w = c.my.find(y => y.tapped && y !== x) || x; return c.go(a, { elf: x.oid, target: w.oid }); }
      if (x.name === 'Anurid Brushhopper' && c.P.hand.length >= 2 && (a = act(c, x))) return c.go(a);
    }
  }
  // Morphling: untap to block, hits hard when nothing stops it.
  function morphling(c) {
    const { G } = c, x = c.has('Morphling'); if (!x || c.top) return; let a;
    if (c.turn && G.step === 'main1' && !x.sick && !x.tapped && c.open >= 1 && !kwOf(G, x).includes('flying') && c.their.some(y => !y.tapped) && !c.their.some(y => !y.tapped && kwOf(G, y).includes('flying')) && (a = act(c, x, 1))) return c.go(a);
    if (G.step === 'block' && G.combat) { const f = G.combat.att.find(y => y.a === x.oid || y.by.includes(x.oid)); if (f && pt(G, x)[1] > 1) { const foe = f.a === x.oid ? f.by.map(o => find(G, o)).filter(Boolean) : [find(G, f.a)], need = foe.length ? Math.max(...foe.map(y => left(G, y))) > pt(G, x)[0] : true, spare = c.open >= (foe.length ? 2 : 1); if (need && spare && (a = act(c, x, 3))) return c.go(a); } }
    if (!c.turn && x.tapped && G.step === 'main1' && c.their.length && (a = act(c, x, 0))) return c.go(a);
  }

  // ---------- plays with the cards of this format ----------
  function replenish(c) {
    if (!field(c) || c.top) return; let a; const { P } = c, lib = P.lib.length > 6, now = dead(c), got = c.held('Replenish'); if (now >= 8 && (a = c.cast('Replenish'))) return a;
    if (P.hand.filter(x => land(x.name)).length >= 2 && (a = c.cast('Mox Diamond'))) return a; if (a = K.playLand(c)) return a; if (lib && now < 8 && c.lands.length >= 2 && (a = c.cast('Strategic Planning'))) return a; if (lib && (a = c.cast('Frantic Search'))) return a;
    if (lib && c.has('Attunement') && c.mind.att !== c.G.turn && (now < 8 || !got) && P.hand.length >= 1 && (a = c.use('Attunement'))) { c.mind.att = c.G.turn; return a; } if (!c.has('Attunement') && (now < 8 || !got) && c.mind.att !== c.G.turn && (a = c.cast('Attunement'))) return a;
    if (got && now >= 4 && c.lands.length >= 4 && (P.hand.length <= 2 || c.hit * 3 >= P.life) && (a = c.cast('Replenish'))) return a;
  }
  function before(c) {
    const { G, P } = c, step = G.step, main = field(c), end = !c.turn && step === 'end', quiet = !c.top; let a, t; if (a = morphling(c)) return a; if (!quiet) return; if (c.deck === 'msreplenish' && (a = replenish(c))) return a;
    if (main || end) { if (a = smash(c)) return a; if (a = quake(c)) return a; if (t = c.has('Seal of Removal')) { const l = legal(G, 'creature', c.p, 'Seal of Removal'), y = top(c.their.filter(x => l.includes(x.oid) && !waiting(c, x)), x => worth(G, x) + (x.token ? 3 : 0), 6); if (y && (a = c.use('Seal of Removal', y.oid))) return a; } }
    // Tutors and engines at the last moment.
    if ((end || c.turn && step === 'upkeep') && T.WANT[c.deck] && P.lib.length > 5 && !(c.mind.tutor === G.turn) && (a = c.cast('Enlightened Tutor'))) { c.mind.tutor = G.turn; return a; }
    if (end) {
      if (c.deck !== 'msenchantress' && (a = c.use('Sacred Mesa'))) return a; if (a = c.cast('Entomb')) if (WHEN.Entomb(c)) return a;
      if (c.lands.length >= 4 && (t = top(corpses(P).filter(x => x.name !== 'Nether Spirit'), x => size(x.name), 5)) && P.hand.length <= 5 && (a = c.use("Volrath's Stronghold", t.oid))) return a;
      if (P.hand.length <= 1 && (a = c.use('Shivan Gorge'))) return a; if (P.hand.length >= 6 && (a = c.get('cast', 'Urza\'s Rage', 'normal')) && legal(G, 'any', c.p, "Urza's Rage").includes(c.face)) return c.go(a, { target: c.face });
    }
    if ((G.p[c.p].fell || 0) >= 2 && (a = c.cast('Caller of the Claw'))) return a; if (end && c.lands.length >= 5 && P.hand.length >= 4 && (a = c.cast('Caller of the Claw'))) return a;
    // Scroll Rack: spare lands and dead cards for fresh ones.
    if ((end || main && step === 'main2') && c.mind.rack !== G.turn && rack(c).length >= 2 && (a = c.use('Scroll Rack'))) { c.mind.rack = G.turn; return a; }
    if (c.turn && step === 'upkeep' && junk(c).length && c.open >= 4 && P.hand.length <= 5 && (a = c.use('Undead Gladiator'))) return a;
    if (main && step === 'main2') { if (c.O.hand.length && c.open >= 2 && (a = c.use('Cabal Interrogator', c.face))) { c.mind.plan.x = Math.min(c.open - 1, c.O.hand.length); return a; } if (c.lands.length >= 4 && P.hand.length <= 2 && (a = c.use('Shivan Gorge'))) return a; if (junk(c).some(x => x.name === 'Undead Gladiator') && corpses(P).length && c.lands.length >= 5 && (a = c.get('cycle', 'Undead Gladiator'))) return c.go(a); }
    if (main && step === 'main1' && c.open >= 5 && c.my.filter(x => !x.sick && !x.tapped).length >= 2 && (a = c.use('Kamahl, Fist of Krosa', undefined, 1))) return a;
    if (P.life <= c.hit + 2 && !c.turn && (step === 'attack' || step === 'block') && (a = c.use('Spike Feeder', undefined, 1))) return a;
    // Tap their best creature: on their turn before it attacks, on ours before we do.
    if (c.has('Thornscape Apprentice') && (!c.turn && step === 'upkeep' || main && step === 'main1' && c.my.length > 1)) { const l = legal(G, 'creature', c.p, 'Thornscape Apprentice'); t = top(c.their.filter(x => l.includes(x.oid) && !x.tapped && !(x.sick && !c.turn) && !waiting(c, x)), x => pt(G, x)[0], 2); if (t && (a = c.use('Thornscape Apprentice', t.oid, 1))) return a; }
  }
  // What Scroll Rack should put back: lands beyond need, and cards that do nothing now.
  const rack = c => { const fresh = c.has('Land Tax') || c.lands.some(x => CARDS[x.name].fetch) || c.P.hand.some(x => CARDS[x.name].fetch), spare = c.P.hand.filter(x => land(x.name)).slice(c.lands.length >= 3 ? 1 : 2); return fresh || spare.length >= 3 ? [...spare, ...c.P.hand.filter(x => !land(x.name) && K.keep(c, x) < 4.5)] : []; };
  function smash(c) {
    const l = c.theirs.filter(x => !x.faceDown && !isLand(x) && (type(x.name, 'Enchantment') || type(x.name, 'Artifact')) && !waiting(c, x)); if (!l.length) return; const find1 = (spec, n, least) => { const ok = legal(c.G, spec, c.p, n); return top(l.filter(x => ok.includes(x.oid)), x => worth(c.G, x), least); };
    if (c.held('Hull Breach')) { const x = find1('artifact', 'Hull Breach', 2), y = find1('enchantment', 'Hull Breach', 2), a = c.get('cast', 'Hull Breach'); if (a && x && y) return c.go(a, { mode: 2, target: x.oid, then: y.oid }); const z = x && worth(c.G, x) >= 5 ? x : y && worth(c.G, y) >= 5 ? y : null; if (a && z) return c.go(a, { mode: z === x ? 0 : 1, target: z.oid }); }
    for (const [n, least] of [['Crumble', 5], ['Overload', 4], ['Shattering Pulse', 4]]) { const t = c.held(n) && find1('artifact', n, least), a = t && c.cast(n, t.oid); if (a) return a; }
  }
  // Rolling Earthquake hits everything, flying or not.
  function quake(c) {
    if (!field(c) || !c.held('Rolling Earthquake')) return; const { G, P, O } = c, m = Math.min(c.open - 1, P.life - 1), dead = (l, n) => value(c, l.filter(x => left(G, x) <= n && !x.regen)), a = c.get('cast', 'Rolling Earthquake', 'normal'); if (!a || m < 1) return;
    if (m >= O.life && P.life > O.life) return c.go(a, { x: O.life }); const b = best([1, 2, 3, 4, 5, 6].filter(x => x <= m && x < P.life - 3), x => dead(c.their, x) - dead(c.my, x) - x * .4); if (b && b[1] >= 5) return c.go(a, { x: b[0] });
  }
  function counters(c, t, d) { const beast = t.faceDown || d.types.includes('Creature'), rich = n => !!plan(c.G, c.o, cost(String(n))); return [['Illumination', !t.faceDown && (d.types.includes('Artifact') || d.types.includes('Enchantment')) ? 3.5 : 99], ['Exclude', beast ? 3.5 : 99], ['Miscalculation', rich(2) ? 99 : 4]]; }
  // Voidmage Prodigy trades itself, or another Wizard, for a spell that matters.
  function answer(c) { const t = c.top; if (!t || t.ctrl === c.p || !PM.spells(c.G).includes(t) || c.G.stack.some(s => s.ctrl === c.p && s.target === t.sid) || !legal(c.G, 'spell', c.p, 'Voidmage Prodigy').includes(t.sid)) return; return PM.pilot.fear(c, t) >= 7 ? c.use('Voidmage Prodigy', t.sid) : undefined; }

  // ---------- Earthcraft Enchantress ----------
  // The basic land that carries every land enchantment.
  const hub = c => { const n = x => c.mine.filter(y => y.on === x.oid).length; return top(c.lands.filter(x => isBasic(x)), x => (c.mine.some(y => y.on === x.oid && y.name === 'Squirrel Nest') ? 20 : 0) + n(x) * 3 + (x.name === 'Forest' ? 1 : 0) + (x.tapped ? 0 : .5)); };
  function enchantress(c) {
    const { G, P, O } = c, main = field(c), step = G.step, engines = c.count('Argothian Enchantress') + c.count("Enchantress's Presence"), craft = c.has('Earthcraft'), h = hub(c), on = n => c.mine.some(y => y.on === (h || {}).oid && y.name === n), conf = c.has('Solitary Confinement'), lib = P.lib.length, spare = lib > engines * 3 + 6; let a;
    const crowd = c.my.filter(x => x.token), goal = Math.min(26, O.life + c.their.length + 2), idle = c.my.filter(x => !x.tapped && (x.token || x.name === 'Argothian Enchantress')), bomb = c.has('Goblin Bombardment'), shoot = legal(G, 'any', c.p, 'Goblin Bombardment').includes(c.face);
    if (bomb && shoot && crowd.length >= O.life && (a = c.use('Goblin Bombardment', c.face))) { c.mind.n = 0; c.mind.plan.sac = (crowd.find(x => x.tapped) || crowd[0]).oid; return a; }
    // A land that makes a creature, and a creature that untaps the land.
    const open = main || !c.turn && step === 'end'; if (open && !c.top && h && crowd.length < goal) {
      const nest = on('Squirrel Nest'), made = nest && !h.tapped && (!craft || (a = null, true)) && act(c, h); if (made && (craft || step === 'end' || step === 'main2')) { c.mind.n = Math.min(c.mind.n, 40); return c.go(made); }
      if (nest && craft && h.tapped && idle.length && (a = c.use('Earthcraft', h.oid))) { c.mind.n = Math.min(c.mind.n, 40); c.mind.plan.tap = idle.sort((x, y) => (y.sick ? 1 : 0) - (x.sick ? 1 : 0))[0].oid; return a; }
      if (c.has('Sacred Mesa') && craft && on('Fertile Ground')) { if (a = c.use('Sacred Mesa')) { c.mind.n = Math.min(c.mind.n, 40); return a; } if (h.tapped && idle.length && (a = c.use('Earthcraft', h.oid))) { c.mind.n = Math.min(c.mind.n, 40); c.mind.plan.tap = idle[0].oid; return a; } }
    }
    if (!c.turn) {
      if (step === 'end') { if (!engines && (a = c.cast('Enlightened Tutor'))) return a; if (a = c.use('Sacred Mesa')) return a; if (engines && !conf && !c.held('Solitary Confinement') && c.hit * 3 >= P.life && (a = c.use('Sterling Grove'))) return a; if (!engines && !c.held("Enchantress's Presence") && (a = c.use('Sterling Grove'))) return a; if (P.hand.length < 7 && (a = c.cast('Enlightened Tutor'))) return a; }
      return K.defend(c);
    }
    if (step === 'upkeep' && c.has('Sacred Mesa') && !c.my.some(x => x.name === 'Pegasus Token') && (a = c.use('Sacred Mesa'))) return a; if (!main) return;
    if (a = K.playLand(c) || K.crack(c) || K.smash(c, 5)) return a; const thick = P.hand.filter(x => type(x.name, 'Enchantment')).length;
    // Creatures that aren't going to fight pay for spells.
    if (craft && h && h.tapped && (P.hand.some(x => !land(x.name)) || c.has('Sacred Mesa'))) { const x = idle.find(y => y.name === 'Argothian Enchantress' || y.sick || step === 'main2'); if (x && (a = c.use('Earthcraft', h.oid))) { c.mind.plan.tap = x.oid; return a; } }
    if (a = inOrder(c, ['Argothian Enchantress', "Enchantress's Presence"])) { if (engines < 3 && spare || !engines) return a; }
    const danger = c.hit * 3 >= P.life || P.life <= 8; if (!conf && danger && engines && P.hand.length >= 3 && (a = c.cast('Solitary Confinement'))) return a; if (danger && (a = K.kill(c, 4) || c.cast('Elephant Grass'))) return a;
    if (spare && h) for (const n of ['Fertile Ground', 'Wild Growth']) if (a = c.get('cast', n)) return c.go(a, { target: h.oid });
    const lands = P.hand.filter(x => land(x.name)).length; if (spare && (engines || lands >= 2) && (a = c.cast('Exploration'))) return a;
    if (!craft && (a = c.cast('Earthcraft'))) return a; if (h && !on('Squirrel Nest') && (a = c.get('cast', 'Squirrel Nest'))) return c.go(a, { target: h.oid }); if (!c.has('Sacred Mesa') && (a = c.cast('Sacred Mesa'))) return a;
    if (!c.has('Sylvan Library') && (a = c.cast('Sylvan Library'))) return a; if (!bomb && (a = c.cast('Goblin Bombardment'))) return a; if (!c.has('Sterling Grove') && (a = c.cast('Sterling Grove'))) return a;
    if (sum(P.gy.filter(x => type(x.name, 'Enchantment')), x => K.WORTH[x.name] || 1) >= 11 && (a = c.cast('Replenish'))) return a; if (!conf && engines && c.their.length && P.hand.length >= 4 && (a = c.cast('Solitary Confinement'))) return a;
    if (spare && engines && step === 'main2' && (a = inOrder(c, ['Seal of Cleansing', 'City of Solitude', 'Sterling Grove', 'Elephant Grass', ...(conf ? [] : ['Abundance'])]))) return a; if (step === 'main2' && thick === 0 && (a = c.use('Sacred Mesa'))) return a;
  }
  K.DECK.msenchantress = enchantress; K.KEEP.msenchantress = { ...K.KEEP.enchantress, Earthcraft: 7.5, 'Sacred Mesa': 6.5, 'Squirrel Nest': 6, 'Fertile Ground': 5.5, 'Goblin Bombardment': 4, Abundance: 3 };

  // ---------- decks that play like their Premodern cousins ----------
  const both = (own, base) => c => (c.top ? undefined : before(c)) || own(c) || base(c);
  K.DECK.msgoblins = both(c => { if (!field(c)) return; const { G } = c; let a; if (WHEN['Living Death'](c) && (a = c.cast('Living Death'))) return a; if (WHEN['Goblin Pyromancer'](c) && (a = c.cast('Goblin Pyromancer'))) return a;
    if (c.O.hand.length && (a = c.get('cast', 'Cabal Therapy', 'normal')) && (c.lands.length >= 2 || !c.held('Goblin Lackey'))) return c.go(a, { target: c.face }); if (G.step === 'main2' && c.O.hand.length >= 2 && (a = c.get('cast', 'Cabal Therapy', 'flash'))) { const s = c.my.filter(x => worth(G, x) <= 2.6)[0]; if (s) return c.go(a, { target: c.face, sac: s.oid }); }
    if (G.step === 'main2' && c.lands.length >= 4 && wish(c) && (a = c.cast('Burning Wish'))) return a; }, K.DECK.goblins);
  K.EXTRA.msgoblins = ["Dralnu's Crusade", 'Duress', 'Pyrokinesis', "Chainer's Edict", 'Reanimate', "Tormod's Crypt"]; K.KEEP.msgoblins = { ...K.KEEP.goblins, 'Cabal Therapy': 6, 'Burning Wish': 5, 'Living Death': 3.5, 'Goblin Pyromancer': 3 };
  // What Goblins fetches with Burning Wish.
  function wish(c) { return WHEN['Living Death'](c) ? 'Living Death' : sum(c.theirs.filter(x => !isLand(x) && (type(x.name, 'Artifact') || type(x.name, 'Enchantment'))), x => worth(c.G, x)) >= 5 ? 'Hull Breach' : top(c.their, x => worth(c.G, x), 5) && c.their.length <= 2 ? "Chainer's Edict" : c.O.hand.length >= 2 ? 'Duress' : null; }
  // Parallax Replenish is played by the general rules, with Replenish timed by what lies in the graveyard.
  K.KEEP.msreplenish = { ...K.KEEP.replenish, 'Parallax Tide': 4, 'Strategic Planning': 7, 'Deep Analysis': 3 };
  Object.assign(PM.ai.NAMES, { msgoblins: PM.ai.NAMES.goblins, msreplenish: PM.ai.NAMES.replenish, msenchantress: ["Enchantress's Presence", 'Argothian Enchantress', 'Earthcraft', 'Sacred Mesa'], mssligh: ['Fireblast', 'Lightning Bolt', 'Cursed Scroll'], mselves: ['Survival of the Fittest', 'Priest of Titania', 'Tangle Wire'], msstifle: ['Phyrexian Dreadnought', 'Stifle', 'Force of Will'], msdrake: ['Sea Drake', 'Land Tax', 'Swords to Plowshares'], msoath: ['Terravore', 'Oath of Druids', 'Thermokarst'] });

  // ---------- answers to questions ----------
  function choose(c, q, cs, by) {
    const { G, P } = c, plan = c.mind.plan || {}, set = o => q.from.includes(o) ? [o] : undefined, named = (...l) => { for (const n of l) { const x = cs.find(y => y.name === n); if (x) return [x.oid]; } };
    switch (q.why) {
      case 'entomb': return named(...(corpses(P).length || c.has('Nether Spirit') ? [] : ['Nether Spirit']), 'Roar of the Wurm', 'Undead Gladiator', 'Nether Spirit') || by(x => T.DUMP[x.name] || 0, 1);
      case 'dig': return by(x => land(x.name) ? (c.lands.length + P.hand.filter(y => land(y.name)).length < (K.wantLands[c.deck] || 4) ? 7.5 : 2) : K.keep(c, x) + .5, 1);
      case 'negator': return by(x => -worth(G, x) + (x.tapped ? .5 : 0) - (x.name === 'Phyrexian Negator' ? 2 : 0), q.min); case 'mesa': { const x = cs.slice().sort((a, b) => (b.tapped ? 1 : 0) - (a.tapped ? 1 : 0))[0]; return x ? [x.oid] : []; }
      case 'rack': return rack(c).map(x => x.oid).filter(o => q.from.includes(o)).slice(0, q.max); case 'tapper': if (q.src === 'Earthcraft') return set(plan.tap) || by(x => (x.token ? 3 : 0) + (x.sick ? 2 : 0) - worth(G, x) * .2, 1); return;
      case 'elder': if (q.src === 'Land Tax' || q.src === 'Veteran Explorer') { const l = [], ink = new Set(c.lands.flatMap(x => (CARDS[x.name].mana || []).flatMap(m => [...m.add]))); for (const x of cs.slice().sort((a, b) => (ink.has(CARDS[a.name].mana[0].add) ? 1 : 0) - (ink.has(CARDS[b.name].mana[0].add) ? 1 : 0))) if (l.length < q.max && (l.length < 1 || !l.some(y => y.name === x.name) || cs.every(y => l.some(z => z.name === y.name)))) l.push(x); return l.map(x => x.oid); } return;
      case 'wizard': return by(x => -worth(G, x), 1); case 'take': return by(x => (V[x.name] ?? 5) - (land(x.name) ? 3 : 0), 1); case 'fuel': if (q.src === 'Anurid Brushhopper') return by(x => -K.keep(c, x), q.min); return;
      case 'wish': if (q.src === 'Burning Wish' && c.deck === 'msgoblins') return named(wish(c), 'Living Death', "Chainer's Edict", 'Duress'); return; case 'fodder': return set(plan.sac) || by(x => (x.token ? 3 : 0) - worth(G, x), q.min);
      case 'aura': if (['Squirrel Nest', 'Fertile Ground', 'Wild Growth', 'Rancor'].includes(q.src)) { const h = q.src === 'Rancor' ? null : hub(c); return set(plan.target) || h && set(h.oid) || undefined; } return;
      case 'discard': if (c.deck === 'msreplenish') { const got = n => P.gy.some(x => x.name === n); return by(x => type(x.name, 'Enchantment') && x.name !== 'Seal of Cleansing' ? (got(x.name) ? 7 : 12) : x.name === 'Deep Analysis' ? 8 : -K.keep(c, x), Math.max(1, q.min)); } return;
    }
  }
  function yes(c, q) { if (q.src === 'Nether Spirit') return true; }
  function mode(c, q) { if (q.why === 'abundance') { const n = c.lands.length + c.P.hand.filter(x => land(x.name)).length; return n < 4 ? 0 : 1; } }
  function aim(c, q) {
    const { G } = c, perm = q.options.filter(x => typeof x === 'number').map(x => find(G, x)).filter(Boolean); if (q.why === 'back') { const t = top(perm.filter(x => x.ctrl === c.p), x => (x.tapped ? 3 : 0) + (isBasic(x) ? 1 : 0) - worth(G, x) * .3); return t ? t.oid : undefined; }
    if (q.src === 'Sea Drake') { const t = top(perm, x => (x.tapped ? 3 : 0) + (isBasic(x) ? 1 : 0) - worth(G, x) * .3); return t ? t.oid : undefined; } if (q.why === 'breach') { const o = (c.mind.plan || {}).then; return q.options.includes(o) ? o : undefined; }
  }
  // Opening hands: Enchantress needs a way to start drawing.
  function opening(c, q, l) { const H = c.P.hand, h = (...a) => a.some(n => H.some(x => x.name === n)); if (q.count >= 3 || H.length <= 4) return true; if (c.deck === 'msenchantress') return l >= 2 && l <= 5 && (h('Argothian Enchantress', "Enchantress's Presence", 'Enlightened Tutor') || q.count >= 1 && h('Sterling Grove')) || q.count >= 2 && l >= 2; if (c.deck === 'msdrake') { const tax = h('Land Tax'), mox = h('Mox Diamond'); return l >= 1 && l <= 5 && (l >= 2 || tax || mox) && H.length - l >= 2; } }

  const was = { ...PM.pilot }, ms = c => c.G.ms;
  Object.assign(PM.pilot, {
    old: c => ms(c) && before(c) || was.old(c), own: c => ms(c) && doomed(c) || was.own(c), answer: c => ms(c) && (doomed(c) || answer(c)) || was.answer(c), moreCounters: (c, t, d) => [...(ms(c) ? counters(c, t, d) : []), ...was.moreCounters(c, t, d)],
    oldChoose: (c, q, cs, by) => ms(c) && choose(c, q, cs, by) || was.oldChoose(c, q, cs, by), oldYes: (c, q) => (ms(c) ? yes(c, q) : undefined) ?? was.oldYes(c, q), oldMode: (c, q) => (ms(c) ? mode(c, q) : undefined) ?? was.oldMode(c, q),
    aim: (c, q) => { const x = ms(c) ? aim(c, q) : undefined; return x === undefined ? was.aim(c, q) : x; }, opening: (c, q, l) => (ms(c) ? opening(c, q, l) : undefined) ?? was.opening(c, q, l),
  });
})(typeof window !== 'undefined' ? window : globalThis);
