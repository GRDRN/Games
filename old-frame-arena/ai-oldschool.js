// How the computer plays the Old School cards. pilot.js and ai.js make the decisions; this fills their tables and adds what they lack.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isLand, isBasic, isCreature, legal, colorsOf, kwOf, subsOf } = PM, K = PM.aiKit, T = PM.pilot.tables, { worth, top } = K, { V, WHEN } = T;
  const type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land'), sum = (l, f) => l.reduce((s, x) => s + f(x), 0);
  const scale = s => Object.fromEntries(s.split('; ').map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; }));

  // In hand.
  Object.assign(V, scale("Black Lotus 11; Sol Ring 11; Mox Pearl 10; Mox Sapphire 10; Mox Jet 10; Mox Ruby 10; Mox Emerald 10; Mana Vault 9; Fellwar Stone 7; Ancestral Recall 10; Time Walk 10; Demonic Tutor 9; Timetwister 7; Wheel of Fortune 7; Braingeyser 7; Mind Twist 8.5; Balance 7; Regrowth 6.5; Recall 5; Chaos Orb 8; Mana Drain 8; Power Sink 5.5; Flash Counter 5; Fork 4.5; Channel 3; Winds of Change 5; Howling Mine 7; Underworld Dreams 9; Juzám Djinn 9; Erhnam Djinn 9; Serendib Efreet 9; Serra Angel 9; Sengir Vampire 8.5; Shivan Dragon 8; Su-Chi 8.5; Tetravus 8.5; Copy Artifact 7; Sage of Lat-Nam 5; Atog 5; Chain Lightning 7; Fireball 7; Psionic Blast 7; Giant Growth 5; Control Magic 8; Paralyze 6.5; Oubliette 7; Terror 6.5; Sinkhole 7; Hymn to Tourach 7.5; The Abyss 7; Disrupting Scepter 6.5; Jayemdae Tome 6.5; Ivory Tower 6; Greed 6.5; Feldon's Cane 2; Shatter 5.5; Divine Offering 5.5; Dust to Dust 6; Crusade 7.5; White Knight 7.5; Order of Leitbur 7.5; Order of the Ebon Hand 7.5; Knight of Stromgald 7.5; Spectral Lynx 7; Thunder Spirit 8; Icatian Javelineers 6; Tundra Wolves 5.5; Preacher 7.5; Kird Ape 8; Scryb Sprites 6; Scavenger Folk 5.5; Argothian Pixies 6.5; Whirling Dervish 7; Royal Assassin 7.5; King Suleiman 5; Blood Moon 7; City in a Bottle 6; Energy Flux 6; Spirit Link 5; Karma 6; Deathgrip 6; Amnesia 7; Hurricane 5; Tsunami 6; Flashfires 6; Tranquility 5; Shatterstorm 6; Circle of Protection: Black 6.5"));
  // On the table.
  Object.assign(K.WORTH, scale("Black Lotus 5; Sol Ring 6; Mox Pearl 4.5; Mox Sapphire 4.5; Mox Jet 4.5; Mox Ruby 4.5; Mox Emerald 4.5; Mana Vault 4.5; Fellwar Stone 4; Chaos Orb 6; Howling Mine 4; Underworld Dreams 8.5; The Abyss 8; Disrupting Scepter 6; Jayemdae Tome 6; Ivory Tower 5; Greed 6; Crusade 7; Blood Moon 7; City in a Bottle 4; Energy Flux 6; Karma 7; Deathgrip 7; Circle of Protection: Black 6; Control Magic 7; Paralyze 4; Oubliette 6; Spirit Link 3; Royal Assassin 7.5; Preacher 7; King Suleiman 3; Sage of Lat-Nam 3; Atog 4; Scavenger Folk 3; Su-Chi 7; Tetravus 7.5; Kird Ape 4.5; Serendib Efreet 7; Juzám Djinn 8; Thunder Spirit 6; Shivan Dragon 9.5; Sengir Vampire 7; Serra Angel 8; Erhnam Djinn 7.5; Feldon's Cane 1; Icatian Javelineers 3"));
  Object.assign(K.LANDS, scale("Library of Alexandria 8; Mishra's Workshop 8; Maze of Ith 6.5; Strip Mine 4; Volcanic Island 3.5; Underground Sea 3.5; Tundra 3.5; Scrubland 3.5; Savannah 3.5; Tropical Island 3.5; Taiga 3.5; Badlands 3.5; Pendelhaven 3; Urborg 2; Hammerheim 2.5"));
  Object.assign(T.FEAR, scale("Ancestral Recall 8; Time Walk 7; Timetwister 7; Wheel of Fortune 7; Braingeyser 8; Mind Twist 10; Balance 9; Demonic Tutor 7; Regrowth 5; Recall 5; Fork 5; Channel 8; Winds of Change 4; Fireball 7; Chain Lightning 5; Psionic Blast 5; Control Magic 9; Paralyze 6; Oubliette 7; Terror 5; Sinkhole 5; Hymn to Tourach 6; Amnesia 8; Shatterstorm 7; Tsunami 7; Flashfires 7; Hurricane 6; Tranquility 6; Divine Offering 5; Shatter 5; Dust to Dust 7"));
  T.HURT.push(['Icatian Javelineers', 1, 'use'], ['Chain Lightning', 3], ['Psionic Blast', 4]); Object.assign(T.FACE, { 'Chain Lightning': 3, 'Psionic Blast': 4, 'Icatian Javelineers': 1 });
  T.AIMED.push(['Terror', 'shred', 'normal', 4.5]);
  Object.assign(T.GROW, { 'Shivan Dragon': [0], 'Order of Leitbur': [1, 0], 'Order of the Ebon Hand': [1, 0], 'Knight of Stromgald': [1, 0] }); Object.assign(T.HOLD, { 'Mana Drain': 2, 'Power Sink': 4 });
  // Two of these at once are fine.
  for (const n of "Mana Vault; Fellwar Stone; Howling Mine; Underworld Dreams; Oubliette; Paralyze; Control Magic; Crusade; Disrupting Scepter; Jayemdae Tome; Copy Artifact; Spirit Link; Ivory Tower".split('; ')) T.TWICE.add(n);
  // Cast only by the rules below, in answer to something, or as removal.
  for (const n of "Mana Drain; Power Sink; Flash Counter; Fork; Chain Lightning; Psionic Blast; Fireball; Giant Growth; Terror; Shatter; Divine Offering; Channel".split('; ')) T.NOT.add(n);
  // Free mana goes first.
  Object.assign(T.FIRST, scale("Black Lotus 14; Mox Pearl 14; Mox Sapphire 14; Mox Jet 14; Mox Ruby 14; Mox Emerald 14; Sol Ring 13; Mana Vault 11; Ancestral Recall 9; Fellwar Stone 4; Time Walk 3; Library of Alexandria 9; Kird Ape 2; Howling Mine 1"));
  Object.assign(T.WANT, Object.fromEntries(Object.entries({
    thedeck: 'Ancestral Recall; Black Lotus; Mind Twist; The Abyss; Balance; Time Walk; Sol Ring; Braingeyser; Jayemdae Tome', oldbw: 'Black Lotus; Mind Twist; Underworld Dreams; Juzám Djinn; Hypnotic Specter; Sol Ring', oldblack: 'Black Lotus; Mind Twist; Juzám Djinn; Hypnotic Specter; Sol Ring', dreams: 'Underworld Dreams; Ancestral Recall; Black Lotus; Wheel of Fortune; Timetwister; Howling Mine; Time Walk',
  }).map(([k, s]) => [k, s.split('; ')])));

  // ---------- when to cast what ----------
  // The biggest X that can be paid for.
  const most = (c, n) => { const st = PM.reach(c.G, c.p); let x = 0; while (x < 30 && PM.plan(c.G, c.p, PM.spellCost(c.G, c.p, CARDS[n], 'normal', x + 1), 0, st)) x++; return x; };
  const sort = (l, t) => l.filter(x => !x.faceDown && type(x.name, t)), arts = l => sort(l, 'Artifact'), subs = (c, l, s) => l.filter(x => isLand(x) && PM.RULES.landSubs(c.G, x).includes(s)).length, value = (c, l) => sum(l, x => worth(c.G, x));
  const foeHas = (c, f) => sum((PM.DECKS[c.foe] || { main: [] }).main, ([n, q]) => f(n) ? q : 0), dead = c => top(c.P.gy.filter(x => !land(x.name)), x => V[x.name] ?? 5, c.P.hand.length > 3 ? 8.5 : 7), fresh = c => c.P.lib.length > 9;
  const field = c => c.G.step.startsWith('main') && c.turn, refill = c => fresh(c) && (c.has('Underworld Dreams') || c.P.hand.length <= 3 && c.O.hand.length >= c.P.hand.length - 2) && {}, diff = (c, t) => value(c, sort(c.theirs, t)) - value(c, sort(c.mine, t));
  const prey = (c, n, least, more = () => true) => { const l = legal(c.G, 'creature', c.p, n), t = top(c.their.filter(x => l.includes(x.oid) && more(x) && !c.G.bf.some(a => a.on === x.oid && ['Paralyze', 'Spirit Link'].includes(a.name))), x => worth(c.G, x) - (x.token ? 2 : 0), least); return t && { target: t.oid }; };
  const drainNow = WHEN['Drain Life'];
  Object.assign(WHEN, {
    'Ancestral Recall': c => c.P.lib.length > 4 && { target: c.me }, 'Demonic Tutor': c => c.P.lib.length > 3 && {}, Timetwister: refill, 'Wheel of Fortune': refill, 'Winds of Change': c => (c.has('Underworld Dreams') && c.O.hand.length >= 3 || !c.P.hand.some(x => land(x.name)) && c.lands.length < 4 && c.P.hand.length >= 4) && fresh(c) && {},
    Braingeyser: c => { const x = most(c, 'Braingeyser'); if (x >= c.O.lib.length || c.has('Underworld Dreams') && x >= c.O.life) return { target: c.face, x }; return x >= 3 && c.P.lib.length > x + 3 && { target: c.me, x }; },
    'Mind Twist': c => { const n = c.O.hand.length, x = Math.min(n, most(c, 'Mind Twist')); return n && x >= Math.min(n, 3) && { target: c.face, x }; }, 'Hymn to Tourach': c => c.O.hand.length >= 2 && { target: c.face }, Amnesia: c => c.O.hand.length >= 3 && { target: c.face },
    Regrowth: c => { const t = dead(c); return t && { target: t.oid }; }, Recall: c => { const x = Math.min(2, most(c, 'Recall'), c.P.hand.length - 1); return x >= 1 && c.P.gy.filter(y => (V[y.name] ?? 5) >= 8).length >= x && { x }; },
    Balance: c => { const cut = (a, b) => a.map(x => worth(c.G, x)).sort((x, y) => x - y).slice(0, Math.max(0, a.length - b.length)).reduce((s, x) => s + x, 0), g = cut(c.their, c.my) - cut(c.my, c.their) + (cut(c.tlands, c.lands) - cut(c.lands, c.tlands)) * 1.2 + (Math.max(0, c.O.hand.length - c.P.hand.length + 1) - Math.max(0, c.P.hand.length - 1 - c.O.hand.length)) * 1.8; return g >= 6 && {}; },
    Sinkhole: c => { const l = legal(c.G, 'land', c.p, 'Sinkhole'), t = top(c.tlands.filter(x => l.includes(x.oid)), x => worth(c.G, x)); return t && (c.tlands.length <= 5 || worth(c.G, t) >= 5) && { target: t.oid }; },
    'The Abyss': c => { const l = x => type(x.name, 'Creature') && !type(x.name, 'Artifact'); return !c.has('The Abyss') && value(c, c.their.filter(l)) - value(c, c.my.filter(l)) >= (c.deck === 'thedeck' ? -1 : 5) && {}; },
    'Control Magic': c => prey(c, 'Control Magic', 6), Paralyze: c => prey(c, 'Paralyze', 4, x => !kwOf(c.G, x).includes('vigilance') || !x.tapped), Oubliette: c => prey(c, 'Oubliette', 5), 'Spirit Link': c => { const t = top(c.my, x => pt(c.G, x)[0], 3); return t ? { target: t.oid } : prey(c, 'Spirit Link', 6); },
    'Copy Artifact': c => arts(c.G.bf).some(x => worth(c.G, x) >= 4.4 && !isLand(x)) && {}, 'Blood Moon': c => !c.has('Blood Moon') && c.tlands.filter(x => !isBasic(x)).length > c.lands.filter(x => !isBasic(x)).length && {},
    'City in a Bottle': c => !c.has('City in a Bottle') && foeHas(c, n => PM.arabian(n)) >= 3 && value(c, c.mine.filter(x => PM.arabian(x.name))) < 6 && {}, 'Energy Flux': c => !c.has('Energy Flux') && arts(c.theirs).length >= arts(c.mine).length + 2 && {},
    Shatterstorm: c => diff(c, 'Artifact') >= 9 && {}, 'Dust to Dust': c => { const l = arts(c.theirs).sort((a, b) => worth(c.G, b) - worth(c.G, a)); return l.length > 1 && value(c, l.slice(0, 2)) >= 8.5 && { target: l[0].oid }; }, Tranquility: c => diff(c, 'Enchantment') >= 7 && {},
    Karma: c => !c.has('Karma') && foeHas(c, n => CARDS[n].subs.includes('Swamp')) >= 6 && {}, Deathgrip: c => !c.has('Deathgrip') && foeHas(c, n => CARDS[n].colors.includes('G')) >= 8 && {}, Tsunami: c => subs(c, c.theirs, 'Island') - subs(c, c.mine, 'Island') >= 3 && {}, Flashfires: c => subs(c, c.theirs, 'Plains') - subs(c, c.mine, 'Plains') >= 3 && {},
    Hurricane: c => { const fly = l => l.filter(x => kwOf(c.G, x).includes('flying')), m = most(c, 'Hurricane'); if (m >= c.O.life && c.P.life > c.O.life) return { x: c.O.life }; for (let x = 1; x <= Math.min(m, 5, c.P.life - 5); x++) if (value(c, fly(c.their).filter(y => pt(c.G, y)[1] - y.damage <= x)) - value(c, fly(c.my).filter(y => pt(c.G, y)[1] - y.damage <= x)) >= 6) return { x }; return null; },
    "Feldon's Cane": c => c.P.lib.length < 25 && {}, Greed: c => c.P.life > 8 && !c.has('Greed') && {}, 'Drain Life': c => { if (!c.G.old) return drainNow(c); const x = most(c, 'Drain Life'); if (x >= c.O.life) return { target: c.face, x }; const l = legal(c.G, 'any', c.p, 'Drain Life'), t = top(c.their.filter(y => l.includes(y.oid) && pt(c.G, y)[1] - y.damage <= x && !y.regen), y => worth(c.G, y), 4.5); return t ? { target: t.oid, x: pt(c.G, t)[1] - t.damage } : x >= 5 && c.G.step === 'main2' && { target: c.face, x }; },
    'Preacher': c => ({}), 'Circle of Protection: Black': c => !c.has('Circle of Protection: Black') && foeHas(c, n => CARDS[n].colors.includes('B')) >= 8 && {},
  });

  // ---------- plays that aren't a plain "cast it on your turn" ----------
  const cop = c => { // The Circles: one shield for each unblocked attacker, or for the spell on its way.
    const { G } = c; for (const [n, k] of [['Circle of Protection: Red', 'R'], ['Circle of Protection: Black', 'B']]) {
      if (!c.has(n)) continue; const a = c.get('abil', n); if (!a) continue; const left = name => c.P.shields.filter(s => s === name).length; let hit;
      if (c.top && c.top.ctrl === c.o && c.top.card && !c.top.faceDown && c.top.target === c.me && CARDS[c.top.name].colors.includes(k)) hit = left(c.top.name) ? null : c.top.name;
      else if (!c.top && !c.turn && G.step === 'block' && G.combat) { const l = G.combat.att.filter(x => !x.by.length).map(x => find(G, x.a)).filter(x => x && pt(G, x) && pt(G, x)[0] > 0 && !x.faceDown && colorsOf(G, x).includes(k)); hit = (l.find(x => l.filter(y => y.name === x.name).length > left(x.name)) || {}).name; }
      if (hit) return c.go(a, { name: hit });
    }
  };
  // Direct damage that wins now: every burn spell in hand, and the rest of the mana in one Fireball or Drain Life.
  function finish(c) {
    if (c.top || !legal(c.G, 'any', c.p, 'Fireball').includes(c.face)) return; const life = c.O.life;
    for (const n of ['Fireball', 'Drain Life', 'Braingeyser']) if (c.get('cast', n)) { if (n === 'Braingeyser' && !c.has('Underworld Dreams')) continue; const x = most(c, n); if (x >= life) return c.go(c.get('cast', n), { target: c.face, x: n === 'Braingeyser' ? Math.min(x, life) : x }); }
    // Channel: life for mana, only when it wins on the spot.
    const pay = c.get('channel'), ball = c.held('Fireball'); if (!ball) return; if (pay || c.acts.some(a => a.k === 'channel')) { const a = pay || c.acts.find(y => y.k === 'channel'), need = life - most(c, 'Fireball'); if (need > 0 && need < c.P.life) return c.go(a, { x: need }); return; }
    const ch = field(c) && c.get('cast', 'Channel'); if (ch && c.open >= 3 && c.open - 3 + c.P.life - 1 >= life && c.lands.some(x => !x.tapped && CARDS[x.name].mana && CARDS[x.name].mana.some(m => m.add === 'R'))) return c.go(ch);
  }
  function ball(c) {
    if (!c.get('cast', 'Fireball')) return; const m = most(c, 'Fireball'), l = legal(c.G, 'any', c.p, 'Fireball'), t = top(c.their.filter(x => l.includes(x.oid) && pt(c.G, x)[1] - x.damage <= m && !x.regen), x => worth(c.G, x) - (pt(c.G, x)[1] - x.damage) * .2, 4.5); if (t) return c.go(c.get('cast', 'Fireball'), { target: t.oid, x: pt(c.G, t)[1] - t.damage });
    if (c.G.step === 'main2' && c.O.life <= 10 && m >= 5) return c.go(c.get('cast', 'Fireball'), { target: c.face, x: m });
  }
  function old(c) {
    const shield = cop(c); if (shield) return shield; if (!c.G.old) return;
    const { G } = c, step = G.step, end = !c.turn && step === 'end', main = field(c), waiting = x => G.stack.some(s => s.target === x.oid), att = G.combat ? G.combat.att.map(x => ({ x: find(G, x.a), by: x.by })).filter(y => y.x && pt(G, y.x)) : [];
    const win = finish(c); if (win) return win;
    // Seven cards in hand: read in the Library.
    if (c.P.lib.length > 3 && c.P.hand.length === 7 && (!c.turn || main)) { const a = c.use('Library of Alexandria'); if (a) return a; }
    if (c.turn && step === 'block') {
      const open = att.filter(y => !y.by.length && y.x.ctrl === c.p).map(y => y.x), dmg = sum(open, x => Math.max(0, pt(G, x)[0]));
      if (open.length) { const g = c.get('cast', 'Giant Growth'); if (g && dmg < c.O.life && dmg + 3 * c.P.hand.filter(x => x.name === 'Giant Growth').length >= c.O.life) return c.go(g, { target: open[0].oid });
        for (const x of open) { const i = { 'Shivan Dragon': 0, 'Order of Leitbur': 1, 'Order of the Ebon Hand': 1, 'Knight of Stromgald': 1 }[x.name], a = i !== undefined && c.acts.find(y => y.k === 'abil' && y.c === x.oid && y.i === i); if (a) return c.go(a); if (pt(G, x).join() === '1,1') { const p = c.use('Pendelhaven', x.oid); if (p) return p; }
          if (x.name === 'Atog' && dmg < c.O.life && dmg + 2 * arts(c.mine).length >= c.O.life) { const a = c.use('Atog'); if (a) return a; } } }
    }
    const foes = att.filter(y => y.x.ctrl === c.o).map(y => y.x);
    if (foes.length && ['attack', 'block'].includes(step)) { const t = top(foes.filter(x => !waiting(x) && !x.maze), x => pt(G, x)[0], step === 'attack' ? 2 : 1), a = t && c.use('Maze of Ith', t.oid); if (a) return a; }
    // Creatures that destroy others by tapping.
    for (const [n, spec] of [['Royal Assassin', 'tapped'], ['King Suleiman', 'genie']]) if (c.has(n)) { const l = legal(G, spec, c.p, n), t = top(c.their.filter(x => l.includes(x.oid) && !waiting(x)), x => worth(G, x), 1.5), a = t && c.use(n, t.oid); if (a) return a; }
    if (c.their.length && (end || main && step === 'main1')) { const a = c.has('Preacher') && !c.has('Preacher').tapped && c.use('Preacher'); if (a) return a; }
    if (end || main) { const t = top(c.theirs.filter(x => !x.token && !waiting(x)), x => worth(G, x), 5.5), a = t && c.use('Chaos Orb'); if (a) return a; }
    if (end || main && step === 'main2') {
      if (c.P.lib.length > 4 && (end || c.P.hand.length <= 2)) { const a = c.use('Jayemdae Tome') || c.P.life > (c.hit >= 3 ? 11 : 7) && c.P.hand.length < 7 && c.use('Greed'); if (a) return a; }
      if (main && c.O.hand.length) { const a = c.use('Disrupting Scepter', c.face); if (a) return a; } if (c.P.lib.length < 6) { const a = c.use("Feldon's Cane"); if (a) return a; }
      const junk = arts(c.mine).filter(x => x.name === 'Mana Vault' && x.tapped && c.P.life < 12).concat(arts(c.mine).filter(waiting))[0]; if (junk && c.P.lib.length > 4) { const a = c.use('Sage of Lat-Nam'); if (a) { c.mind.plan.sac = junk.oid; return a; } }
      // Burn at the face once it is nearly over, or when the hand is full of it.
      const hot = c.P.hand.filter(x => T.FACE[x.name]); if (hot.length && !c.top && ((PM.DECKS[c.deck] || {}).mo ? sum(hot, x => T.FACE[x.name]) >= c.O.life * (c.deck === 'mzoo' ? .7 : .9) : sum(hot, x => T.FACE[x.name]) >= c.O.life * .6 || c.P.hand.length >= 7) && legal(G, 'any', c.p, 'Chain Lightning').includes(c.face)) for (const n of ['Chain Lightning', 'Lightning Bolt', 'Psionic Blast']) { if (n === 'Psionic Blast' && c.P.life <= 4) continue; const a = c.cast(n, c.face); if (a) return a; }
    }
    if (main) return ball(c) || K.smash(c, 4.4);
  }
  // Counterspells of this format, for the list pilot.js goes through.
  const COUNTER = (c, t, d) => { const quick = !t.faceDown && t.card && d.types.includes('Instant'), sink = c.held('Power Sink') ? most(c, 'Power Sink') : 0; return [['Flash Counter', quick ? 3.5 : 99], ['Mana Drain', 4], ['Power Sink', sink > 0 && !PM.plan(c.G, c.o, PM.cost(String(sink))) ? 4.5 : 99]]; };
  // What to do with an opposing spell besides countering it.
  function answer(c) {
    const { G } = c, t = c.top; const s = cop(c); if (s) return s; if (!G.old || !t || t.ctrl !== c.o) return; const d = CARDS[t.name];
    if (t.card && !t.faceDown && d.colors.includes('G') && PM.pilot.fear(c, t) >= 4) { const a = c.use('Deathgrip', t.sid); if (a) return a; }
    if (t.card && ['Ancestral Recall', 'Time Walk', 'Demonic Tutor', 'Braingeyser', 'Mind Twist', 'Hymn to Tourach', 'Fireball'].includes(t.name)) { const a = c.cast('Fork', t.sid); if (a) { c.mind.plan.then = ['Ancestral Recall', 'Braingeyser'].includes(t.name) ? c.me : c.face; return a; } }
    const x = typeof t.target === 'number' && find(G, t.target); if (x && x.ctrl === c.p && !x.faceDown && type(x.name, 'Artifact')) { if (x.name === 'Chaos Orb') { const a = c.use('Chaos Orb'); if (a) return a; } const a = c.use('Sage of Lat-Nam'); if (a) { c.mind.plan.sac = x.oid; return a; } }
  }

  // ---------- answers to questions ----------
  function choose(c, q, cs, by) {
    const { G } = c, plan = c.mind.plan || {}, set = o => q.from.includes(o) ? [o] : undefined;
    switch (q.why) {
      case 'aura': if (['Control Magic', 'Paralyze', 'Spirit Link'].includes(q.src)) return set(plan.target) || by(x => (x.ctrl === c.o ? 20 : 0) + worth(G, x), 1); return;
      case 'orbhit': return by(x => (x.ctrl === c.o ? 20 : 0) + (x.ctrl === c.o ? 1 : -1) * worth(G, x), 1); case 'scrap': return set(plan.sac) || by(x => -worth(G, x) + (x.tapped ? 1 : 0), 1); case 'copy': { const t = top(cs, x => worth(G, x), 4); return t ? [t.oid] : []; }
      case 'gather': return c.theirs.some(x => x.name === 'Crusade') ? q.from : []; case 'giveup': if (q.src === 'Balance') return by(x => -worth(G, x), q.min);
    }
  }
  function yes(c, q) {
    switch (q.why) { case 'relight': case 'tax': return true; case 'vault': return c.P.hand.length <= 1 || c.P.life <= 8 || c.open >= 8; case 'wakeup': { const x = find(c.G, (c.G.bf.find(a => a.name === 'Paralyze' && c.my.some(y => y.oid === a.on)) || {}).on); return !!x && worth(c.G, x) >= 5; } case 'unhand': { const x = find(c.G, q.about), h = x && x.hold && find(c.G, x.hold); return !(h && worth(c.G, h) >= 2); } }
  }
  // Tetravus breaks up only where many small fliers are better than one big one.
  function number(c, q) { if (q.why === 'scatter') return c.G.bf.some(x => x.name === 'The Abyss') || c.O.life <= 3 ? q.max : 0; if (q.why === 'channel') return Math.min(q.max, (c.mind.plan || {}).x || 0); }
  Object.assign(PM.pilot, { old, answer, moreCounters: COUNTER, oldChoose: choose, oldYes: yes, oldNumber: number });
})(typeof window !== 'undefined' ? window : globalThis);
