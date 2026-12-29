// How the computer attacks and blocks, for every deck. It tries out attacks on a simple model of the table: the best blocks against each one,
// then the best attack back at what it left at home. ai.js asks it for both answers; everything here uses only what is public and its own hand.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, isCreature, kwOf } = PM, { worth, grows } = PM.aiKit, T = PM.fightTune = { back: .9, push: 1, hit: 1 };
  const plain = (G, x) => !x.faceDown && !(isCreature(G, x) && PM.onBf(G, 'Humility').length), type = (n, t) => CARDS[n].types.includes(t), sum = (l, f) => l.reduce((s, x) => s + f(x), 0);

  // What it is worth to a creature's owner that it hits the other player, beyond the damage. Nobody's hidden cards are looked at: an opposing hand counts by its size.
  const mvOf = x => CARDS[x.name].mv;
  const HIT = {
    'Goblin Lackey': (c, x) => { const H = c.G.p[x.ctrl].hand; if (!H.length) return 0; if (x.ctrl !== c.p) return Math.min(8, 3 + H.length); return Math.max(0, ...H.filter(y => CARDS[y.name].subs.includes('Goblin') && !type(y.name, 'Instant') && !type(y.name, 'Sorcery')).map(y => 1.5 + mvOf(y))); },
    'Hypnotic Specter': (c, x) => c.G.p[1 - x.ctrl].hand.length ? 3.5 : 0, 'Shadowmage Infiltrator': () => 3, Ophidian: () => 3, 'Whirling Dervish': () => 1.6, 'Goblin Vandal': (c, x) => c.G.bf.some(y => y.ctrl !== x.ctrl && !y.faceDown && type(y.name, 'Artifact')) ? 3 : 0,
    'Trygon Predator': (c, x) => Math.max(0, ...c.G.bf.filter(y => y.ctrl !== x.ctrl && !y.faceDown && (type(y.name, 'Artifact') || type(y.name, 'Enchantment'))).map(y => worth(c.G, y))),
  };
  const WORN = { Curiosity: 3, 'Sword of Fire and Ice': 5, 'Sword of Light and Shadow': 3 };
  // What attacking does by itself, blocked or not.
  const CHARGE = { 'Geist of Saint Traft': 2.5, 'Primeval Titan': 6, 'Emrakul, the Aeons Torn': 25, 'Ulamog, the Ceaseless Hunger': 12, 'Raging Ravine': 1 };
  // Gone by the end of the turn anyway.
  const FLASH = new Set(['Ball Lightning', 'Hellspark Elemental', 'Ichorid']);
  const life = n => n <= 0 ? -1000 + 10 * n : 3 * Math.log2(n + .5);

  // A creature as the model sees it.
  function man(c, x) {
    const { G } = c, k = kwOf(G, x), s = pt(G, x) || [0, 0], g = grows(G, x), on = G.bf.filter(y => y.on === x.oid && !y.faceDown), real = plain(G, x), solid = k.includes('indestructible') || real && x.name === 'Phantom Nishoba';
    return { x, id: x.oid, ctrl: x.ctrl, p: Math.max(0, s[0]), g, t: solid || x.regen ? 999 : s[1] - x.damage + g, w: (real && FLASH.has(x.name) ? .3 : worth(G, x)) * (k.includes('persist') && !(x.plus && x.plus[0] < 0) ? .5 : 1), first: k.includes('first strike') || k.includes('double strike'), twice: k.includes('double strike'), trample: k.includes('trample'), touch: k.includes('deathtouch') || real && x.name === 'Stinkweed Imp', link: k.includes('lifelink') || real && x.name === 'Rhox War Monk', awake: k.includes('vigilance'), infect: !!G.cl && k.includes('infect'),
      hit: (real && HIT[x.name] ? HIT[x.name](c, x) : 0) + sum(on, y => WORN[y.name] || 0), any: sum(on, y => y.name === "Umezawa's Jitte" ? 5 : 0), go: real && CHARGE[x.name] || 0, pile: real && x.name === 'Goblin Piledriver', gob: PM.isGoblin(G, x) };
  }
  const force = m => m.p + m.g + (m.extra || 0), kills = (m, foe, n = force(m)) => n > 0 && foe.t < 900 && (m.touch || n >= foe.t);
  // One attacker against the creatures that block it: who dies, and what tramples over. The attacker's player deals its damage where it gains most.
  function clash(a, by) {
    const quick = by.filter(b => b.first), slow = by.filter(b => !b.first), deal = l => sum(l, b => force(b)), poison = l => l.some(b => b.touch && force(b) > 0);
    const early = !a.first && a.t < 900 && (deal(quick) >= a.t || poison(quick)); let left = early ? 0 : force(a) * (a.twice ? 2 : 1); const dead = [];
    for (const b of by.slice().sort((x, y) => y.w / Math.max(1, y.t) - x.w / Math.max(1, x.t))) { const need = a.touch ? 1 : b.t; if (left > 0 && b.t < 900 && left >= need) { dead.push(b); left -= need; } }
    const hits = a.first && !quick.length ? slow.filter(b => !dead.includes(b)) : by, gone = early || a.t < 900 && (deal(hits) >= a.t || poison(hits));
    return { gone, dead, over: a.trample ? Math.max(0, Math.min(left, force(a) - sum(by.filter(b => !dead.includes(b)), b => a.touch ? 1 : b.t > 900 ? 9 : Math.max(0, b.t)))) : 0 };
  }
  // How an attack turns out for the attacker's side when it is blocked this way. blocks: attacker id -> blockers.
  function outcome(c, att, blocks, him, me) {
    let dmg = 0, bad = 0, v = 0, gain = 0; const dead = new Set(), P = c.G.p[him];
    for (const a of att) {
      const by = blocks.get(a.id) || [], r = by.length ? clash(a, by) : { gone: false, dead: [], over: a.p + (a.extra || 0) }; v += a.go;
      if (r.gone) { dead.add(a.id); v -= a.w; } for (const b of r.dead) { dead.add(b.id); v += b.w; }
      if (r.over > 0) { const n = r.over * (a.twice && !by.length ? 2 : 1); if (a.infect) bad += n; else dmg += n; v += a.hit; } if (a.any && force(a) > 0) v += a.any; for (const b of by) if (b.any) v -= b.any;
      if (a.link) gain += by.length ? force(a) : r.over; for (const b of by) if (b.link) gain -= force(b);
    }
    const now = P.life, all = dmg + bad * now / Math.max(1, 10 - (P.poison || 0)), mine = c.G.p[me].life; v += (life(now) - life(now - all)) * (him === c.o ? T.push : 1); if (gain) v += life(Math.max(1, mine + gain)) - life(mine);
    return { v, dead, dmg: all };
  }
  // The blocks that hurt the attack most. can(b, a) says who may block whom.
  // On a crowded table it stops looking further after enough tries, so the player never waits long.
  let work = 0; const ENOUGH = 4e5;
  function bestBlocks(c, att, wall, can, him, me) {
    const blocks = new Map(att.map(a => [a.id, []])), at = new Map(); let now = outcome(c, att, blocks, him, me);
    const place = (b, a) => { const was = at.get(b); if (was) { const l = blocks.get(was.id); l.splice(l.indexOf(b), 1); } if (a) { blocks.get(a.id).push(b); at.set(b, a); } else at.delete(b); };
    for (let n = 0; n < 24; n++) {
      let win = null; const test = (moves) => { if (work > ENOUGH) return; work += att.length + wall.length; const was = moves.map(([b]) => [b, at.get(b)]); for (const [b, a] of moves) place(b, a); const r = outcome(c, att, blocks, him, me); for (const [b, a] of was) place(b, a); if (r.v < now.v - .01 && (!win || r.v < win.r.v)) win = { r, moves }; };
      for (const b of wall) { for (const a of att) if (at.get(b) !== a && can(b, a)) test([[b, a]]); if (at.get(b)) test([[b, null]]); }
      if (!win && wall.length <= 7) for (let i = 0; i < wall.length; i++) for (let j = i + 1; j < wall.length; j++) if (!at.get(wall[i]) && !at.get(wall[j])) for (const a of att) if (can(wall[i], a) && can(wall[j], a)) test([[wall[i], a], [wall[j], a]]);
      if (!win) break; for (const [b, a] of win.moves) place(b, a); now = win.r;
    }
    return { ...now, blocks };
  }
  // Removal in hand that could be cast now, and the most toughness it handles.
  function answers(c) {
    const l = []; for (const x of c.P.hand) {
      const d = CARDS[x.name]; if (!type(x.name, 'Instant') && !type(x.name, 'Sorcery') || !PM.plan(c.G, c.p, PM.cost(d.cost, 1))) continue; const t = d.text || '', m = /deals (\d+) damage to (any target|target creature)/i.exec(t);
      if (m) l.push(+m[1]); else if (/(destroy|exile) target (attacking |nonblack |nonartifact, nonblack )?creature/i.test(t)) l.push(99);
    } return l.sort((a, b) => b - a);
  }
  const memo = (c, f) => { const seen = new Map(); return (b, a) => { const k = b.id * 1e5 + a.id; let v = seen.get(k); if (v === undefined) seen.set(k, v = f(b, a)); return v; }; };
  // Who could attack in the other player's next turn, once everything of theirs has untapped.
  function risers(c) { const { G } = c, was = c.their.map(x => [x, x.tapped, x.sick]); for (const x of c.their) { x.tapped = !!(x.tapped && (x.stiff || x.numb)); x.sick = false; } try { return new Set(PM.canAttack(G, c.o).map(x => x.oid)); } finally { for (const [x, t, s] of was) { x.tapped = t; x.sick = s; } } }
  const dress = (c, att) => { const gob = att.filter(a => a.gob).length, lone = att.length === 1 ? c.G.bf.filter(x => x.ctrl === att[0].ctrl && plain(c.G, x) && ['Noble Hierarch', 'Qasali Pridemage'].includes(x.name)).length : 0, pest = c.G.cl ? att.filter(a => a.x.name === 'Signal Pest').length : 0; for (const a of att) a.extra = (a.pile ? 2 * (gob - 1) : 0) + lone + (pest ? pest - (a.x.name === 'Signal Pest' ? 1 : 0) : 0); };

  // first: the attack the quick rules in ai.js would make. free: the creatures that may be sent at all.
  function attack(c, q, first, free) {
    work = 0; const { G } = c, us = c.my.map(x => man(c, x)), them = c.their.map(x => man(c, x)), by = new Map([...us, ...them].map(m => [m.id, m])), wall = them.filter(m => !m.x.tapped), rise = risers(c), can = memo(c, (b, a) => { const t = b.x.tapped; b.x.tapped = false; try { return PM.canBlock(G, b.x, a.x); } finally { b.x.tapped = t; } });
    const kill = answers(c), safe = PM.confined(G, c.p), cache = new Map(), must = q.must || [];
    const judge = ids => {
      const key = ids.slice().sort((a, b) => a - b).join(); if (cache.has(key)) return cache.get(key); const att = ids.map(o => by.get(o)); dress(c, att);
      const r = att.length ? bestBlocks(c, att, wall, can, c.o, c.p) : { v: 0, dead: new Set() }; let v = r.v; for (const a of att) a.extra = 0;
      if (v < 900 && !safe) {
        // Now their turn: they send what does them good at whoever stayed home.
        const home = us.filter(m => !r.dead.has(m.id) && (!ids.includes(m.id) ? !m.x.tapped : m.awake)); let come = them.filter(m => rise.has(m.id) && !r.dead.has(m.id) && (m.p + m.g > 0));
        // Removal in hand takes out the worst of them first.
        const fear = m => m.hit + m.any + m.p + m.w * .1; for (const n of kill) { const x = come.filter(m => m.t <= n).sort((a, b) => fear(b) - fear(a))[0]; if (x) come = come.filter(m => m !== x); }
        v -= T.back * reply(c, come, home, can);
      }
      cache.set(key, v); return v;
    };
    free = free.filter(o => { const m = by.get(o); return force(m) > 0 || m.go || m.pile || m.x.name === 'Signal Pest' || m.x.name === 'Xantid Swarm'; });
    let go = [...new Set([...must, ...first])].slice(0, q.max), v = judge(go); const tries = [must.slice(), [...new Set([...must, ...free])].slice(0, q.max)]; for (const t of tries) { const w = judge(t); if (w > v + .01) { go = t; v = w; } }
    for (let n = 0; n < 20; n++) {
      let win = null; const test = l => { if (work > ENOUGH) return; const w = judge(l); if (w > v + .05 && (!win || w > win.w)) win = { l, w }; };
      for (const o of free) if (go.includes(o)) { if (!must.includes(o)) test(go.filter(y => y !== o)); } else if (go.length < q.max) test([...go, o]);
      if (!win) break; go = win.l; v = win.w;
    }
    return go;
  }
  // What their best attack is worth to them.
  function reply(c, come, home, can) {
    if (!come.length) return 0; const worthIt = l => { if (!l.length) return 0; dress(c, l); const r = bestBlocks(c, l, home, can, c.p, c.o); for (const a of l) a.extra = 0; return r.v; };
    let go = come.slice(), v = worthIt(go); const calm = come.filter(a => !home.some(b => can(b, a) && kills(b, a))), w = worthIt(calm); if (w > v) { go = calm; v = w; } if (v < 0) { go = []; v = 0; }
    for (let n = 0; n < 6; n++) { let win = null; for (const a of come) { const l = go.includes(a) ? go.filter(x => x !== a) : [...go, a], w = worthIt(l); if (w > v + .05 && (!win || w > win.w)) win = { l, w }; } if (!win) break; go = win.l; v = win.w; }
    return v;
  }
  function block(c, q) {
    work = 0; const { G } = c, att = q.attackers.map(o => man(c, find(G, o))), wall = q.options.map(o => ({ ...man(c, find(G, o.b)), can: o.can })), foes = new Set(G.combat.att.filter(x => x.at).map(x => x.a));
    // What goes for a planeswalker costs that instead of life.
    for (const a of att) if (foes.has(a.id)) { a.hit = 1.2 * a.p; a.p = 0; a.g += a.hit / 1.2; }
    for (const b of wall) if (b.x.name === 'Gamekeeper' && !b.x.faceDown) b.w = -2;
    const r = bestBlocks(c, att, wall, (b, a) => b.can.includes(a.id), c.p, c.o), out = []; for (const [a, l] of r.blocks) for (const b of l) out.push([b.id, a]); return out;
  }
  PM.fight = { attack, block, man, clash, bestBlocks };
})(typeof window !== 'undefined' ? window : globalThis);
