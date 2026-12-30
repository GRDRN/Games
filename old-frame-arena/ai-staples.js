// How the computer plays the cards of staples.js: what they are worth, when to cast them, and what Academy Rector and Pattern of Rebirth should look for. They turn up only in decks from the builder.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isLand, isBasic, isCreature, legal, kwOf, colorsOf, landSubs } = PM, K = PM.aiKit, T = PM.pilot.tables, { worth, top } = K, { V, WHEN } = T, R = PM.RULES;
  const type = (n, t) => CARDS[n].types.includes(t), land = n => type(n, 'Land'), sum = (l, f) => l.reduce((s, x) => s + f(x), 0), list = s => s.split('; '), all = () => ({});
  const scale = s => Object.fromEntries(list(s).map(x => { const i = x.lastIndexOf(' '); return [x.slice(0, i), +x.slice(i + 1)]; })), add = (t, s) => { for (const [n, v] of Object.entries(scale(s))) if (t[n] === undefined) t[n] = v; };
  const left = (G, x) => pt(G, x)[1] - x.damage, swamps = c => c.lands.filter(x => R.landSubs(c.G, x).includes('Swamp')).length, field = c => c.turn && !c.top && c.G.step.startsWith('main'), waiting = (c, x) => c.G.stack.some(s => s.target === x.oid);

  const VALUES = "Academy Rector 8; Pattern of Rebirth 7.5; Nantuko Husk 7; Phyrexian Ghoul 7; Symbiotic Wurm 6.5; Ivory Mask 5; Pandemonium 6; Saproling Burst 8.5; Confiscate 7; Decree of Pain 6.5; Form of the Dragon 6.5; Cataclysm 7; Soltari Monk 7.5; Bad Moon 6.5; Carnophage 8; Sarcomancy 7.5; Bottle Gnomes 5.5; Emerald Charm 4.5; Druid Lyrist 5; Elvish Lyrist 5; Elvish Scrapper 5; Flametongue Kavu 8.5; Firebolt 6.5; Eladamri's Call 7; River Boa 7; Dauthi Slayer 8; Dauthi Horror 7.5; Absorb 7.5; Undermine 7.5; Dismiss 6.5; Merfolk Looter 7.5; Akroma's Vengeance 7; Thieving Magpie 7.5; Mutilate 6.5; Corrupt 6; Windborn Muse 6.5; Light of Day 4; Jet Medallion 6; Ruby Medallion 6; Tithe 7; Dread of Night 4; Zombie Infestation 6; Astral Slide 7.5; Lightning Rift 8; Renewed Faith 5.5; Slice and Dice 6; Starstorm 6.5; Moment's Peace 5; Fire Diamond 6; Molten Rain 6; Wildfire 7; Nightscape Familiar 6; Elvish Archers 6; Longbow Archer 6; Jungle Lion 6.5; Raging Goblin 4.5; Yavimaya Barbarian 6", FRESHEST = Object.keys(scale(VALUES)); add(V, VALUES);
  add(K.WORTH, "Academy Rector 2; Pattern of Rebirth 2; Nantuko Husk 4; Phyrexian Ghoul 4; Symbiotic Wurm 9; Ivory Mask 5; Pandemonium 5; Saproling Burst 9; Confiscate 5; Form of the Dragon 8; Soltari Monk 4.5; Bad Moon 4.5; Carnophage 3.5; Sarcomancy 1; Bottle Gnomes 2.5; Druid Lyrist 2.5; Elvish Lyrist 2.5; Elvish Scrapper 2.5; Flametongue Kavu 4.5; River Boa 4.5; Dauthi Slayer 5; Dauthi Horror 4.5; Merfolk Looter 5; Thieving Magpie 5.5; Windborn Muse 5.5; Light of Day 3; Jet Medallion 4; Ruby Medallion 4; Dread of Night 3; Zombie Infestation 4.5; Astral Slide 7; Lightning Rift 7.5; Fire Diamond 3; Nightscape Familiar 3");
  add(K.LANDS, 'Grand Coliseum 3; Phyrexian Tower 4; Svyelunite Temple 3; Wirewood Lodge 4');
  add(T.FEAR, "Academy Rector 6.5; Pattern of Rebirth 7; Saproling Burst 9; Form of the Dragon 9; Decree of Pain 9; Cataclysm 9; Akroma's Vengeance 8; Wildfire 9; Mutilate 7; Corrupt 6; Flametongue Kavu 6.5; Confiscate 7; Molten Rain 5.5; Eladamri's Call 5; Slice and Dice 6; Starstorm 6");
  T.HURT.push(['Firebolt', 2]); T.FACE.Firebolt = 2;
  for (const n of list("Absorb; Undermine; Dismiss; Emerald Charm; Firebolt; Decree of Pain; Akroma's Vengeance; Mutilate; Starstorm; Slice and Dice; Moment's Peace; Corrupt; Cataclysm; Wildfire; Renewed Faith")) T.NOT.add(n);
  for (const n of list('Bad Moon; Jet Medallion; Ruby Medallion; Fire Diamond; Sarcomancy; Lightning Rift; Dread of Night; Confiscate; Pattern of Rebirth; Saproling Burst')) T.TWICE.add(n);
  Object.assign(T.HOLD, { Absorb: 3, Undermine: 3, Dismiss: 4 }); Object.assign(T.FIRST, scale('Jet Medallion 4; Ruby Medallion 4; Fire Diamond 3; Bad Moon 1; Carnophage 1; Merfolk Looter 1'));

  // ---------- what to look for ----------
  const OUT = ['Nantuko Husk', 'Phyrexian Ghoul', 'Phyrexian Tower', 'High Market', 'Goblin Bombardment', 'Altar of Dementia'], outlet = c => OUT.find(n => c.mine.some(x => x.name === n)), flood = b => b * (b - 1) / 2;
  // How good this enchantment would be on our side of the table right now.
  function prize(c, n) {
    const { G } = c, own = n => c.has(n), threat = sum(c.their, x => Math.max(0, pt(G, x)[0])), low = c.P.life <= Math.max(6, threat * 2);
    const v = { 'Pattern of Rebirth': c.my.length && outlet(c) && big(c) ? 8.5 : 1, Confiscate: Math.max(0, ...c.theirs.map(x => worth(G, x))) + .5, 'Saproling Burst': own('Pandemonium') && c.O.life <= 21 ? 20 : 9, Pandemonium: own('Saproling Burst') && c.O.life <= flood((own('Saproling Burst') || {}).counters || 0) ? 20 : own('Saproling Burst') || c.P.lib.some(x => x.name === 'Saproling Burst') ? 6 : 4,
      'Parallax Wave': 5 + Math.min(4, c.their.length * 1.3), Worship: c.my.length ? low ? 9 : 6 : 2, 'Form of the Dragon': c.O.life <= 5 ? 20 : c.P.life <= 5 || low ? 9 : c.O.life <= 10 ? 7 : 5, 'Pernicious Deed': sum(c.their, x => worth(G, x)) > sum(c.my, x => worth(G, x)) + 4 ? 8 : 5, Humility: threat > 5 && c.their.length > c.my.length ? 8.5 : 4, 'Solitary Confinement': low && c.P.hand.length > 1 ? 7 : 3,
      'Decree of Silence': 8, 'Phyrexian Arena': c.P.life > 8 ? 6.5 : 2, Moat: 8, 'Ivory Mask': 4, 'Circle of Protection: Red': c.foe === 'sligh' ? 8 : 2 }[n] ?? (CARDS[n].subs.includes('Aura') ? 1 : K.WORTH[n] ?? Math.min(7, CARDS[n].mv + 1)); return v - (own(n) && !T.TWICE.has(n) ? 4 : 0);
  }
  const brawn = (c, n) => { const d = CARDS[n].pt || [0, 0]; return Math.max(K.WORTH[n] || 0, (+d[0] || 0) + (+d[1] || 0) * .5 + (CARDS[n].kw.includes('haste') ? 2 : 0) + (CARDS[n].kw.includes('flying') ? 1.5 : 0)) - (n === 'Phyrexian Dreadnought' ? 20 : 0) - (type(n, 'Legendary') && c.has(n) ? 9 : 0); }, big = c => c.P.lib.some(x => type(x.name, 'Creature') && brawn(c, x.name) >= 6);
  const find1 = (cs, f, least) => { const x = top(cs, f, least); return x ? [x.oid] : []; }, hoard = c => c.P.lib.some(x => type(x.name, 'Enchantment') && prize(c, x.name) >= 4.5);

  Object.assign(WHEN, {
    'Pattern of Rebirth': c => { const t = big(c) && top(c.my.filter(x => !OUT.includes(x.name) && legal(c.G, 'creature', c.p, 'Pattern of Rebirth').includes(x.oid)), x => -worth(c.G, x)); return t && (outlet(c) || worth(c.G, t) <= 3) && { target: t.oid }; },
    Confiscate: c => { const l = legal(c.G, 'permanent', c.p, 'Confiscate'), t = top(c.theirs.filter(x => l.includes(x.oid)), x => worth(c.G, x), 5); return t && { target: t.oid }; }, Pandemonium: c => (c.has('Saproling Burst') || c.held('Saproling Burst') || c.my.length + c.P.hand.filter(x => type(x.name, 'Creature')).length >= c.their.length + 1) && {},
    'Form of the Dragon': c => (c.P.life <= 8 || c.O.life <= 10 || c.their.length > c.my.length + 1) && {}, 'Flametongue Kavu': c => { const t = top(c.their.filter(x => legal(c.G, 'creature', c.p, 'Flametongue Kavu').includes(x.oid)), x => worth(c.G, x) + (left(c.G, x) <= 4 ? 5 : 0)); return t && { target: t.oid }; },
    'Molten Rain': WHEN['Stone Rain'], "Eladamri's Call": c => c.P.lib.some(x => type(x.name, 'Creature')) && {}, 'Ivory Mask': all, 'Bad Moon': c => sum(c.my, x => colorsOf(c.G, x).includes('B') ? 1 : 0) >= sum(c.their, x => colorsOf(c.G, x).includes('B') ? 1 : 0) && {}, 'Light of Day': c => sum(c.their, x => colorsOf(c.G, x).includes('B') ? 1 : 0) > sum(c.my, x => colorsOf(c.G, x).includes('B') ? 1 : 0) && {},
    'Dread of Night': c => sum(c.their, x => colorsOf(c.G, x).includes('W') ? 1 : 0) > sum(c.my, x => colorsOf(c.G, x).includes('W') ? 1 : 0) && {}, Tithe: c => c.lands.length < c.tlands.length && {}, 'Windborn Muse': all, 'Saproling Burst': all,
  });

  // ---------- plays ----------
  // Sweepers: cast one when it costs them clearly more than us.
  function sweep(c) {
    const { G } = c, gain = f => sum(c.theirs, x => f(x) ? worth(G, x) : 0) - sum(c.mine, x => f(x) ? worth(G, x) : 0), body = x => isCreature(G, x), weak = n => x => body(x) && left(G, x) <= n && !x.regen, s = swamps(c);
    if (c.held('Cataclysm')) { const cut = p => { const l = G.bf.filter(x => x.ctrl === p), keep = new Set(); for (const f of [x => R.is(x, 'Artifact'), body, x => R.is(x, 'Enchantment'), isLand]) { const t = top(l.filter(f), x => worth(G, x)); if (t) keep.add(t); } return sum(l.filter(x => !keep.has(x)), x => worth(G, x) + (isLand(x) ? 1 : 0)); }; if (cut(c.o) - cut(c.p) >= 5) return c.cast('Cataclysm'); }
    for (const [n, f, least] of [["Akroma's Vengeance", x => body(x) || !isLand(x), 7], ['Decree of Pain', body, 4], ['Mutilate', weak(s), 6], ['Slice and Dice', weak(4), 6]]) if (c.held(n) && gain(f) >= least) { const a = c.get('cast', n); if (a) return c.go(a); }
    if (c.held('Wildfire') && c.tlands.length >= 3 && gain(weak(4)) + (c.tlands.length <= 4 ? 5 : 2) - (c.lands.length <= 5 ? 1 : 0) >= 3) { const a = c.cast('Wildfire'); if (a) return a; }
    const st = c.get('cast', 'Starstorm'); if (st) { const x = top([1, 2, 3, 4, 5, 6].filter(x => x <= c.open - 2).map(x => ({ x, v: gain(weak(x)) - x * .3 })), y => y.v, 5); if (x) return c.go(st, { x: x.x }); }
  }
  // Something for a sacrifice outlet: Academy Rector, a creature wearing Pattern of Rebirth, or everything when that wins the fight.
  function feed(c) {
    const { G } = c, n = outlet(c); if (!n || c.top) return; const out = c.mine.find(x => x.name === n), eat = o => { const l = legal(G, 'any', c.p, n), a = c.use(n, l.includes(c.face) ? c.face : undefined); if (a) c.mind.plan.sac = o; return a; };
    if (field(c)) { const x = c.my.find(x => x.name === 'Academy Rector' && x !== out && hoard(c)) || c.my.find(x => x !== out && big(c) && G.bf.some(a => a.on === x.oid && a.name === 'Pattern of Rebirth') && worth(G, x) < 6); if (x) { const a = eat(x.oid); if (a) return a; } }
    if (c.turn && G.step === 'block' && G.combat && ['Nantuko Husk', 'Phyrexian Ghoul'].includes(n)) { const go = G.combat.att.filter(x => !x.blocked).map(x => find(G, x.a)).filter(Boolean), me = go.find(x => x.name === n), dmg = sum(go, x => Math.max(0, pt(G, x)[0])), rest = c.my.filter(x => !go.includes(x)); if (me && dmg < c.O.life && dmg + 2 * rest.length >= c.O.life) { const a = c.acts.find(y => y.k === 'abil' && y.c === me.oid); if (a) return c.go(a, { sac: rest.sort((x, y) => worth(G, x) - worth(G, y))[0].oid }); } }
  }
  function plays(c) {
    const { G } = c; let a; if (c.top) return; if (a = feed(c)) return a; const end = !c.turn && G.step === 'end', burst = c.has('Saproling Burst');
    if (field(c)) {
      if (burst && burst.counters > 0) { const boom = c.has('Pandemonium') && flood(burst.counters) >= c.O.life; if ((boom || burst.counters > 3) && (a = c.use('Saproling Burst'))) return a; }
      if (a = sweep(c)) return a; if (c.held('Emerald Charm')) { const l = legal(G, 'plainEnch', c.p, 'Emerald Charm'), t = top(c.theirs.filter(x => l.includes(x.oid) && !waiting(c, x)), x => worth(G, x), 4.5); if (t && (a = c.get('cast', 'Emerald Charm'))) return c.go(a, { mode: 1, target: t.oid }); }
      for (const [n, spec, art] of [['Druid Lyrist', 'enchantment'], ['Elvish Lyrist', 'enchantment'], ['Elvish Scrapper', 'artifact']]) { const l = legal(G, spec, c.p, n), t = top(c.theirs.filter(x => l.includes(x.oid) && !waiting(c, x)), x => worth(G, x), 4.5); if (t && (a = c.use(n, t.oid))) return a; }
      if (c.held('Corrupt')) { const s = swamps(c), l = legal(G, 'any', c.p, 'Corrupt'), t = top(c.their.filter(x => l.includes(x.oid) && left(G, x) <= s && !x.regen), x => worth(G, x), 4.5), to = c.O.life <= s || !t && s >= 6 && c.P.life <= 12 ? c.face : t && t.oid; if (to && l.includes(to) && (a = c.cast('Corrupt', to))) return a; }
      const again = c.get('cast', 'Firebolt', 'flash'); if (again && G.step === 'main2') { const l = legal(G, 'any', c.p, 'Firebolt'), t = top(c.their.filter(x => l.includes(x.oid) && left(G, x) <= 2 && !x.regen), x => worth(G, x), 2.5); if (t || l.includes(c.face)) return c.go(again, { target: t ? t.oid : c.face }); }
      if (c.held('Renewed Faith') && c.P.life <= 8 && (a = c.cast('Renewed Faith'))) return a;
    }
    if ((end || field(c) && G.step === 'main2') && (a = c.use('Merfolk Looter'))) return a;
    if (end) { const junk = c.P.hand.filter(x => T.DUMP[x.name] || land(x.name) && c.lands.length >= 4 || K.keep(c, x) < 3); if (junk.length >= 2 && (a = c.use('Zombie Infestation'))) return a; }
    // Cycling, when something rewards it or the card is out of reach.
    if (end || field(c) && (c.has('Lightning Rift') || c.has('Astral Slide') && c.their.length)) for (const x of c.acts) if (x.k === 'cycle') { const n = c.name(x); if (end ? CARDS[n].mv > c.lands.length + 1 || land(n) && c.lands.length >= 5 || c.has('Lightning Rift') || c.has('Astral Slide') : c.open >= 3) return c.go(x); }
    if (!c.turn && G.combat && G.step === 'attack') { const dmg = sum(G.combat.att, x => { const y = find(G, x.a); return y ? Math.max(0, (pt(G, y) || [0])[0]) : 0; }); if (dmg >= c.P.life - 2 || dmg >= 7) { if (a = c.cast("Moment's Peace") || c.get('cast', "Moment's Peace", 'flash')) return a.k ? c.go(a) : a; } }
    if (!c.turn && G.combat && G.step === 'block' && c.hit >= c.P.life && (a = c.use('Bottle Gnomes'))) return a;
  }

  // ---------- answers to questions ----------
  // Damage from Pandemonium and its like: finish the player, kill something good, or hit the player.
  function shot(c, q, n) { const { G } = c, kill = c.O.life > n && top(c.their.filter(x => q.options.includes(x.oid) && left(G, x) <= n && !x.regen), x => worth(G, x), 3); return kill ? kill.oid : q.options.includes(c.face) ? c.face : (top(c.their.filter(x => q.options.includes(x.oid)), x => worth(G, x)) || {}).oid; }
  function answer(c, q) {
    const { G } = c, foe = typeof q.about === 'number' ? (find(G, q.about) || {}).ctrl === c.o : q.about === c.face, cs = q.from && q.from.map(o => PM.card(G, o));
    if (q.kind === 'choose') switch (q.why) {
      case 'rector': return find1(cs, x => prize(c, x.name)); case 'pattern': return find1(cs, x => brawn(c, x.name)); case 'spare': return find1(cs, x => worth(G, x) + (x.tapped ? 0 : .1));
      case 'aura': if (q.src === 'Pattern of Rebirth') return find1(cs, x => (x.ctrl === c.p ? 9 : -9) - worth(G, x)); if (q.src === 'Confiscate') return find1(cs, x => (x.ctrl === c.o ? 9 : -9) + worth(G, x)); return;
    }
    if (q.kind === 'yesno') switch (q.why) {
      case 'rector': return hoard(c); case 'carnophage': return c.P.life > 4; case 'pandemonium': case 'rift': return foe; case 'slide': return foe && (c.turn ? G.step === 'main1' : !['main2', 'end'].includes(G.step) || (find(G, q.about) || {}).token);
      case 'dice': return sum(c.their, x => left(G, x) <= 1 ? worth(G, x) : 0) > sum(c.my, x => left(G, x) <= 1 ? worth(G, x) : 0);
    }
    if (q.kind === 'target') switch (q.src) {
      case 'Pandemonium': { const t = G.trig.concat(G.stack).filter(x => x.name === 'Pandemonium').pop(), x = c.my.reduce((m, y) => y.oid > (m ? m.oid : 0) ? y : m, null); return shot(c, q, x ? pt(G, x)[0] : 1); } case 'Lightning Rift': return shot(c, q, 2); case 'Form of the Dragon': return shot(c, q, 5);
      case 'Astral Slide': { const t = top(c.their.filter(x => q.options.includes(x.oid)), x => worth(G, x) + (x.token ? 8 : 0)); return t && t.oid; } case 'Wirewood Lodge': { const t = top(c.my.filter(x => q.options.includes(x.oid) && x.tapped), x => worth(G, x)); return t && t.oid; }
    }
  }
  const was = { think: PM.ai.think, old: PM.pilot.old };
  const NEW = new Set(['rector', 'pattern', 'spare', 'carnophage', 'pandemonium', 'rift', 'slide', 'dice']), SRC = new Set(['Pandemonium', 'Lightning Rift', 'Form of the Dragon', 'Astral Slide', 'Wirewood Lodge', 'Pattern of Rebirth', 'Confiscate']);
  // A deck of yours that is close to a built-in one is played by that deck's own plan, which knows none of these cards. So they get their turn when that plan passes.
  const BUILT = new Set(Object.keys(PM.DECKS).filter(k => !PM.DECKS[k].own)), FRESH = [...FRESHEST], fresh = new Set(FRESH);
  function extra(deck, G, p, q, mind) {
    if (!G.p[p].hand.some(x => fresh.has(x.name)) && !G.bf.some(x => x.ctrl === p && fresh.has(x.name)) && !G.p[p].gy.some(x => fresh.has(x.name))) return; const t = 't' + G.turn; if (mind.freshTurn !== t) { mind.freshTurn = t; mind.fresh = 0; } if (mind.fresh > 25) return;
    const c = PM.ai.look(G, p, deck, q.actions || [], mind); let a = plays(c);
    if (!a && field(c)) { if (c.held('Firebolt')) { const l = legal(G, 'any', p, 'Firebolt'), t = top(c.their.filter(x => l.includes(x.oid) && left(G, x) <= 2 && !x.regen), x => worth(G, x), 2.5); if (t || G.step === 'main2' && l.includes(c.face)) a = c.cast('Firebolt', t ? t.oid : c.face); } a = a || PM.pilot.spend(c, FRESH); }
    if (a && a.k !== 'pass') { mind.fresh++; return a; }
  }
  PM.ai.think = (deck, G, p, q, mind) => { if (NEW.has(q.why) || SRC.has(q.src) && ['target', 'choose'].includes(q.kind)) { const c = PM.ai.look(G, p, deck, [], mind); if (q.kind === 'target' && mind.plan && q.options.includes(mind.plan.target) && !['Pandemonium', 'Lightning Rift', 'Astral Slide', 'Form of the Dragon'].includes(q.src)) return mind.plan.target; const a = answer(c, q); if (a !== undefined) return a; } const r = was.think(deck, G, p, q, mind); return q.kind === 'priority' && r && r.k === 'pass' && !G.stack.length && FRESH.length && BUILT.has(deck) ? extra(deck, G, p, q, mind) || r : r; };
  PM.pilot.old = c => plays(c) || was.old(c);
})(typeof window !== 'undefined' ? window : globalThis);
