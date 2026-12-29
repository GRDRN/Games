// How the computer plays the Old School 95 cards and decks. Like ai-middle.js, it fills the tables of pilot.js and ai.js and adds the plays they lack.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isLand, isBasic, isCreature, legal, kwOf, colorsOf, cost, plan } = PM, K = PM.aiKit, T = PM.pilot.tables, { worth, top } = K, { V, WHEN } = T;
  const type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land'), sum = (l, f) => l.reduce((s, x) => s + f(x), 0), list = s => s.split('; '), all = () => ({});
  const scale = s => Object.fromEntries(list(s).map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; }));
  const add = (t, s) => { for (const [n, v] of Object.entries(scale(s))) if (t[n] === undefined) t[n] = v; };

  // In hand, and on the table.
  add(V, "Lich 6; Fastbond 7; Dark Heart of the Wood 4; Avoid Fate 5; Mirror Universe 7.5; Glacial Chasm 4; Land Tax 8.5; Zuran Orb 6; Land's Edge 7; Zur's Weirding 5; Clairvoyance 5; Order of the White Shield 8; Deflection 5; Artifact Blast 4; Pyrotechnics 6; Juxtapose 5; Mystic Remora 6; Ray of Erasure 4.5; Transmute Artifact 6.5; Millstone 8; Moat 8.5; Headstone 3; Tormod's Crypt 4; Ankh of Mishra 8; Blinking Spirit 7; Sylvan Library 8.5; Portent 6; Incinerate 6.5; Knight of Stromgald 7.5; Nevinyrral's Disk 7");
  add(K.WORTH, "Lich 4; Fastbond 5; Dark Heart of the Wood 3; Mirror Universe 7; Land's Edge 7; Zur's Weirding 7; Mystic Remora 5; Millstone 7; Moat 9; Ankh of Mishra 6.5; Blinking Spirit 5.5; Order of the White Shield 5.5; Knight of Stromgald 5; Land Tax 6; Zuran Orb 4; Sylvan Library 6; Tormod's Crypt 1.5; Stormbind 8");
  add(K.LANDS, "Adarkar Wastes 3; Glacial Chasm 5; Tundra 3.5; Plateau 3.5; Bayou 3.5");
  add(T.FEAR, "Lich 9; Mirror Universe 9; Zur's Weirding 8; Land's Edge 7; Moat 9; Millstone 7; Ankh of Mishra 7; Fastbond 6; Transmute Artifact 6; Juxtapose 6; Pyrotechnics 6; Clairvoyance 2; Ray of Erasure 2; Headstone 2; Mystic Remora 6; Jokulhaups 9; Land Tax 6");
  T.HURT.push(['Pyrotechnics', 4]); Object.assign(T.FACE, { Pyrotechnics: 4 }); T.AIMED.push(['Juxtapose', 'theirCreature', 'none', 99]);
  Object.assign(T.GROW, { 'Order of the White Shield': [1, 0] });
  for (const n of list("Avoid Fate; Deflection; Artifact Blast; Pyrotechnics; Clairvoyance; Ray of Erasure; Headstone; Brainstorm; Lich; Dark Heart of the Wood")) T.NOT.add(n);
  for (const n of list("Millstone; Ankh of Mishra; Stormbind; Ivory Tower; Black Vise; Tormod's Crypt")) T.TWICE.add(n);
  Object.assign(T.FIRST, { 'Land Tax': 5, 'Black Vise': 3, 'Ankh of Mishra': 3, 'Fastbond': 1, 'Mystic Remora': 3, Millstone: 1 }); Object.assign(T.HOLD, { 'Order of the White Shield': 0 }); delete T.HOLD['Order of the White Shield'];
  Object.assign(T.WANT, Object.fromEntries(Object.entries({
    nflich: 'Necropotence; Lich; Mirror Universe; Black Lotus; Ancestral Recall; Zuran Orb; Time Walk', nfedge: "Land Tax; Land's Edge; Balance; Ancestral Recall; Ivory Tower; Mind Twist; The Abyss", nfuwr: 'Ancestral Recall; Time Walk; Wheel of Fortune', nfburn: 'Ancestral Recall; Mana Drain',
    nfmirror: 'Necropotence; Ancestral Recall; Black Lotus; Mind Twist; Balance; Mirror Universe; Time Walk', nfmill: 'Millstone; Ancestral Recall; Black Lotus; The Abyss; Sol Ring; City in a Bottle', nfatog: 'Ancestral Recall; Time Walk', nfhaups: 'Stormbind; Land Tax; Jokulhaups', nfblack: 'Necropotence; Hypnotic Specter; Hymn to Tourach; Order of the Ebon Hand',
  }).map(([k, s]) => [k, list(s)])));
  Object.assign(K.wantLands, { nflich: 6, nfedge: 4, nfuwr: 4, nfburn: 4, nfmirror: 5, nfmill: 5, nfatog: 4, nfhaups: 5, nfblack: 5 });

  const field = c => c.turn && c.G.step.startsWith('main'), value = (c, l) => sum(l, x => worth(c.G, x)), left = (G, x) => pt(G, x)[1] - x.damage, waiting = (c, x) => c.G.stack.some(s => s.target === x.oid);
  const things = l => l.filter(x => !isLand(x) && !x.faceDown), lands = c => c.P.hand.filter(x => land(x.name)), arts = l => l.filter(x => !x.faceDown && type(x.name, 'Artifact')), foeDeck = (c, f) => sum((PM.DECKS[c.foe] || { main: [] }).main, ([n, q]) => f(n) ? q : 0);

  // ---------- when to cast what ----------
  const feet = l => l.filter(x => type(x.name, 'Creature')), ground = (c, l) => l.filter(x => !kwOf(c.G, x).includes('flying'));
  Object.assign(WHEN, {
    'Land Tax': c => !c.has('Land Tax') && {}, Fastbond: c => !c.has('Fastbond') && lands(c).length >= 1 && {}, "Land's Edge": c => !c.has("Land's Edge") && {}, Millstone: all, 'Ankh of Mishra': c => (c.tlands.length <= 5 || c.O.life <= 6) && c.count('Ankh of Mishra') < 3 && {},
    Moat: c => !c.has('Moat') && value(c, ground(c, c.their)) >= value(c, ground(c, c.my)) && {}, 'Blinking Spirit': all, "Zur's Weirding": c => !c.has("Zur's Weirding") && c.P.life >= c.O.life && (c.has('Ivory Tower') || c.P.life >= 14) && value(c, things(c.theirs)) <= value(c, things(c.mine)) + Math.max(0, c.P.life - 16) * .6 && {},
    'Mystic Remora': c => c.G.turn <= 8 && !c.has('Mystic Remora') && {}, Juxtapose: c => { const b = (l, f) => top(l.filter(f), x => CARDS[x.name].mv), v = f => { const a = b(c.mine, f), o = b(c.theirs, f); return a && o ? worth(c.G, o) - worth(c.G, a) : 0; }; return v(x => isCreature(c.G, x)) + v(x => type(x.name, 'Artifact')) >= 3 && { target: c.face }; },
    'Transmute Artifact': c => !!prize(c) && {}, "Tormod's Crypt": c => c.has('Atog') ? {} : foeDeck(c, n => ['Regrowth', 'Recall', 'Animate Dead', 'Dance of the Dead', 'All Hallow\'s Eve'].includes(n)) >= 2 && !c.has("Tormod's Crypt") && {},
  });
  // Jokulhaups spares enchantments, so with Land Tax or Stormbind in play it can come sooner.
  { const was = WHEN.Jokulhaups; WHEN.Jokulhaups = c => { const own = c.mine.some(x => ['Land Tax', 'Stormbind', 'Fastbond'].includes(x.name)) && lands(c).length >= 1, f = l => value(c, l.filter(x => !type(x.name, 'Enchantment'))); return own ? f(c.theirs) - f(c.mine) >= 2.5 && {} : was(c); }; }
  // A Timetwister saves a library that is running out.
  { const was = WHEN.Timetwister; WHEN.Timetwister = c => c.P.lib.length < 8 ? {} : was(c); }
  // Dark Ritual for Necropotence or Lich, cast in the second main phase.
  { const was = WHEN['Dark Ritual'], can = (c, k) => !!plan(c.G, c.p, cost(k)); WHEN['Dark Ritual'] = c => was(c) || c.G.old && c.G.step === 'main2' && (!c.has('Necropotence') && c.held('Necropotence') && !can(c, 'BBB') && can(c, 'B') || c.held('Lich') && !can(c, 'BBBB') && can(c, 'BB') && ready(c)) && {}; }
  // Decks with hardly any creatures want The Abyss as soon as the other side plays them.
  const BARE = new Set(['nflich', 'nfedge', 'nfmirror', 'nfmill', 'nfhaups']);
  { const was = WHEN['The Abyss']; WHEN['The Abyss'] = c => BARE.has(c.deck) && !c.has('The Abyss') && !c.my.length && foeDeck(c, n => type(n, 'Creature')) >= 6 ? {} : was(c); }
  // Zuran Orb is a safety net: it waits for the lands it will eat.
  WHEN['Zuran Orb'] = c => !c.has('Zuran Orb') && {};
  // Transmute Artifact: what to give up, and what to fetch for it.
  const chaff = c => top(arts(c.mine).filter(x => !['Millstone', 'Black Lotus', 'Sol Ring'].includes(x.name)), x => -worth(c.G, x) + CARDS[x.name].mv * .8);
  function prize(c, from = c.P.lib, mv) {
    const g = mv === undefined ? chaff(c) : null; if (mv === undefined && !g) return null; const had = mv ?? CARDS[g.name].mv, spare = c.open - (mv === undefined ? 2 : 0);
    const v = x => { const d = CARDS[x.name]; if (d.mv - had > spare) return -9; if (x.name === 'Millstone') return 9 - c.count('Millstone') * 1.5; if (x.name === 'City in a Bottle') return WHEN['City in a Bottle'](c) ? 8 : 0; if (x.name === 'Black Lotus') return 7; if (x.name === 'Sol Ring') return 7.5; return Math.min(6, V[x.name] ?? 3); };
    return top(from.filter(x => type(x.name, 'Artifact')), v, 6.5);
  }

  // ---------- Lich ----------
  // Whether now is the time: the Mirror waits on the table or can follow, or Zuran Orb turns certain death into cards.
  function ready(c) { const M = c.has('Mirror Universe'), crowd = things(c.mine).length + c.lands.length; return !c.has('Lich') && (M && c.hit < crowd || !M && c.held('Mirror Universe') && c.lands.length >= 5 && c.hit < 3 || c.has('Zuran Orb') && c.hit >= c.P.life && c.lands.length >= 4); }
  function lich(c) {
    const { G, P } = c, L = c.has('Lich'), M = c.has('Mirror Universe'), main = field(c); let a;
    // Trading life totals at zero life kills them.
    if (c.turn && G.step === 'upkeep' && !c.top && (L || c.O.life - P.life >= 5 || c.O.life > P.life && P.life <= 5) && (a = c.use('Mirror Universe', c.face))) return a; if (c.top) return;
    if (main && G.step === 'main2' && ready(c) && (a = c.cast('Lich'))) return a;
    // As a Lich, Zuran Orb turns every land into two cards.
    if (L && P.lib.length > 8 && !M && (main && G.step === 'main2' || !c.turn && G.step === 'end') && P.hand.length <= 6) { const need = c.held('Mirror Universe') ? 6 : 3; if (c.lands.length > need && c.lands.some(x => x.tapped || c.lands.length > need + 1) && (a = c.use('Zuran Orb'))) return a; }
    if (L && !P.hand.length && P.lib.length > 4 && c.lands.length > 1 && !M && !c.turn && G.step === 'end' && (a = c.use('Zuran Orb'))) return a;
  }

  // ---------- plays with the cards of this format ----------
  function before(c) {
    const { G, P, O } = c, step = G.step, main = field(c), end = !c.turn && step === 'end', quiet = !c.top; let a, t; if ((c.has('Lich') || c.has('Mirror Universe') || c.held('Lich')) && (a = lich(c))) return a; if (!quiet) return;
    // Without creatures of their own, these decks can't wait for a better target.
    if (BARE.has(c.deck) && c.their.length && c.hit * 5 >= P.life && (main || end || !c.turn && step === 'attack') && (a = PM.pilot.remove(c, -2.6))) return a;
    // Lands thrown over the edge, two damage each.
    if (c.G.bf.some(x => x.name === "Land's Edge") && (main && step === 'main2' || end)) { const n = lands(c).length, spare = Math.max(0, 3 - c.lands.length), full = P.hand.length - 6, fed = c.has('Land Tax') && c.lands.length < c.tlands.length; if (n && (n * 2 >= O.life || fed && n > spare || full > 0 && n > spare) && (a = edge(c))) return a; }
    // Millstone every turn, as late as possible.
    if ((end || main && step === 'main2' && c.open >= 2 + (P.hand.some(x => T.HOLD[x.name]) && c.lands.length > 3 ? 2 : 0) || c.turn && step === 'upkeep' && c.O.lib.length <= 2) && (a = c.use('Millstone', c.face))) return a;
    if (end || main && step === 'main2' && P.hand.length <= 3) { if (P.lib.length > 4 && O.lib.length && (a = c.cast('Ray of Erasure', c.face) || (end || c.open >= 4) && c.cast('Clairvoyance', c.face))) return a; if (t = top(O.gy, x => (V[x.name] ?? 4) + (T.FAT.has(x.name) ? 5 : 0), 8.5)) if (a = c.cast('Headstone', t.oid)) return a; }
    if ((end || main) && P.lib.length > 4 && (P.hand.length <= 3 || lands(c).length >= 3 || !lands(c).length && c.lands.length < 4) && (a = c.cast('Brainstorm'))) return a;
    // Zuran Orb: when death is near, or to get below the other player's lands for Land Tax.
    if (c.has('Zuran Orb') && !c.has('Lich') && c.lands.length) {
      const near = !c.turn && step === 'block' && G.combat && open(c) >= P.life; if (near && (a = c.use('Zuran Orb'))) return a;
      if (end && c.has('Land Tax') && c.tlands.length >= 2 && c.lands.length >= c.tlands.length && c.lands.length - c.tlands.length < 2 && c.lands.length >= 3 && P.hand.length <= 5 && (a = c.use('Zuran Orb'))) return a;
      if (c.has('Necropotence') && end && P.life <= 5 && P.hand.length <= 3 && c.lands.length > 4 && (a = c.use('Zuran Orb'))) return a;
    }
    if (!c.turn && step === 'block' && G.combat && open(c) >= P.life && (a = c.use('Dark Heart of the Wood'))) return a;
    // Pyrotechnics shares its damage among small creatures.
    if (main && (a = c.get('cast', 'Pyrotechnics', 'normal'))) { const l = legal(G, 'any', c.p, 'Pyrotechnics'), got = []; let r = 4; for (const x of c.their.filter(y => l.includes(y.oid) && !y.regen).sort((x, y) => worth(G, y) / left(G, y) - worth(G, x) / left(G, x))) if (left(G, x) <= r) { got.push(x); r -= left(G, x); } if (value(c, got) >= 5) return c.go(a, { target: got[0].oid, more: got.slice(1).map(x => x.oid), shares: Object.fromEntries(got.map(x => [x.oid, left(G, x)])) }); if (O.life <= 4 && l.includes(c.face)) return c.go(a, { target: c.face, shares: { [c.face]: 4 } }); }
  }
  // Land's Edge may belong to either player.
  function edge(c) { const x = c.acts.find(a => a.k === 'abil' && (find(c.G, a.c) || {}).name === "Land's Edge"); return x && c.go(x, { target: c.face }); }
  // Damage from the attackers nobody blocks.
  const open = c => sum(c.G.combat.att.filter(x => !x.by.length).map(x => find(c.G, x.a)).filter(x => x && pt(c.G, x)), x => Math.max(0, pt(c.G, x)[0]));
  function counters(c, t, d) {
    const G = c.G, l = (spec, n) => legal(G, spec, c.p, n).includes(t.sid); return [['Avoid Fate', l('aimedAtMine', 'Avoid Fate') ? 4 : 99], ['Artifact Blast', !t.faceDown && d.types.includes('Artifact') ? 4 : 99], ['Deflection', l('aimedSpell', 'Deflection') ? 5 : 99]];
  }
  // Blinking Spirit steps out of the way of anything that would kill it.
  function duck(c) {
    const { G } = c, x = c.has('Blinking Spirit'), t = c.top; if (!x) return; const go = () => { const a = c.acts.find(y => y.k === 'abil' && y.c === x.oid); return a && c.go(a); };
    if (t) return t.ctrl === c.o && (t.target === x.oid || ['Jokulhaups', 'Wrath of God', 'Pyroclasm', "Nevinyrral's Disk", 'Earthquake', 'Balance'].includes(t.name)) ? go() : undefined;
    if (G.step === 'block' && G.combat) { const f = G.combat.att.find(y => y.a === x.oid || y.by.includes(x.oid)); if (f && (f.a !== x.oid || f.by.length)) { const foe = f.a === x.oid ? f.by.map(o => find(G, o)).filter(Boolean) : [find(G, f.a)].filter(Boolean); if (sum(foe, y => Math.max(0, pt(G, y)[0])) >= left(G, x) && !foe.some(y => left(G, y) <= pt(G, x)[0] && worth(G, y) > 5)) return go(); } }
    if (c.turn && G.step === 'main2' && c.held('Jokulhaups') && c.open >= 6 && WHEN.Jokulhaups(c)) return go();
  }

  // ---------- lands ----------
  // Ankh of Mishra and Fastbond make lands cost life; Land Tax wants fewer of them than the other player has.
  function lay(c, n, src) {
    const ankh = 2 * c.G.bf.filter(x => x.name === 'Ankh of Mishra').length, bond = c.has('Fastbond') && c.P.landPlayed ? 1 : 0, price = ankh + bond, have = c.lands.length, L = c.has('Lich');
    if (n === 'Glacial Chasm') return have >= 2 && c.hit >= c.P.life - 4 && c.hit && !c.has(n) ? 15 : -20; if (L && price) return -20; if (price && (c.P.life <= price + 2 || have >= 4 && c.P.life <= 8 || ankh && have >= 5)) return -20;
    if (bond && c.P.life <= 9 && have >= 4 && !c.has('Zuran Orb')) return -20;
    if (c.has('Land Tax') && have >= 3 && have >= c.tlands.length && c.tlands.length >= 2 && !c.P.hand.some(x => !land(x.name) && CARDS[x.name].mv > have && CARDS[x.name].mv <= have + 1)) return -20;
  }

  // ---------- answers to questions ----------
  function choose(c, q, cs, by) {
    const { G } = c, mind = c.mind.plan || {};
    switch (q.why) {
      case 'edge': return by(x => (land(x.name) ? 20 : 0) - K.keep(c, x), 1); case 'transmute': { const x = chaff(c); return x && q.from.includes(x.oid) ? [x.oid] : []; } case 'transmuted': { const x = prize(c, cs, 99) || top(cs, y => V[y.name] ?? 3); return x ? [x.oid] : []; }
      case 'juxtapose': return by(x => -worth(G, x), 1); case 'bowl': if (q.src !== 'Zuran Orb' && q.src !== 'Dark Heart of the Wood') return; return by(x => (x.tapped ? 4 : 0) - worth(G, x), 1);
      case 'giveup': if (q.src === 'Lich' || cs.some(x => x.name === 'Lich')) return by(x => (x.name === 'Lich' ? -99 : x.name === 'Mirror Universe' ? -30 : 0) + (isLand(x) && x.tapped ? 2 : 0) - worth(G, x), q.min); return;
      case 'elder': if (q.src === 'Land Tax' && c.has("Land's Edge")) return by(() => 1, q.max); return;
      case 'discard': if (c.has("Land's Edge") || c.has('Stormbind')) return by(x => -K.keep(c, x) - (land(x.name) ? 0 : 1), Math.max(1, q.min)); return;
    }
    if (q.why === 'more' && mind.more) { const l = mind.more.filter(o => q.from.includes(o)); if (l.length) return l.slice(0, q.max); }
  }
  function yes(c, q) {
    const { P, O } = c;
    switch (q.why) {
      // Zur's Weirding shows the card: two life keeps it from them.
      case 'zur': { const x = PM.card(c.G, q.about), n = x && x.name; if (P.life <= 4) return false; const v = n ? land(n) ? (c.tlands.length <= 2 ? 5 : 1) : V[n] ?? 5 : 5, tower = c.count('Ivory Tower'); return v >= (P.life > 16 || tower && P.life > 10 ? 4.5 : P.life > 10 ? 6.5 : 8); }
      case 'difference': return true; case 'remora': return c.open >= 6 || c.P.hand.length <= 1 && c.open >= 4; case 'fish': { const x = c.has('Mystic Remora'); return !!x && x.counters <= 2 && O.hand.length >= 2; }
      case 'chasm': return P.life - 2 * ((c.has('Glacial Chasm') || { counters: 1 }).counters) >= 3 && c.hit >= 3;
    }
    if (q.src === 'Mystic Remora') return P.lib.length > 3;
  }
  function number(c, q) { const m = c.mind.plan || {}; if (q.src === 'Pyrotechnics' && m.shares) return Math.max(q.min, Math.min(q.max, m.shares[q.about] || q.min)); }
  function aim(c, q) { const m = c.mind.plan || {}; if (q.src !== 'Pyrotechnics' || q.why !== 'more') return; const t = (m.more || []).find(o => q.options.includes(o)); return t ?? (q.options.includes(c.face) ? c.face : undefined); }
  function opening(c, q, l) { const H = c.P.hand, h = n => H.some(x => x.name === n); if ((c.deck === 'nfedge' || c.deck === 'nfhaups') && h('Land Tax') && H.some(x => /^Mox|Lotus/.test(x.name) || x.name === 'Plains' || x.name === 'City of Brass' || x.name === 'Savannah' || x.name === 'Plateau') && l <= 5) return true; }

  const was = { ...PM.pilot };
  Object.assign(PM.pilot, {
    old: c => { if (!c.G.old) return was.old(c); return duck(c) || before(c) || was.old(c); }, answer: c => c.G.old && duck(c) || was.answer(c), moreCounters: (c, t, d) => [...(c.G.old ? counters(c, t, d) : []), ...was.moreCounters(c, t, d)], ground: (c, n, src) => lay(c, n, src) ?? was.ground(c, n, src),
    oldChoose: (c, q, cs, by) => choose(c, q, cs, by) || was.oldChoose(c, q, cs, by), oldYes: (c, q) => yes(c, q) ?? was.oldYes(c, q), oldNumber: (c, q) => number(c, q) ?? was.oldNumber(c, q), aim: (c, q) => { const x = aim(c, q); return x === undefined ? was.aim(c, q) : x; }, opening: (c, q, l) => opening(c, q, l) ?? was.opening(c, q, l),
  });
})(typeof window !== 'undefined' ? window : globalThis);
