// The computer's Sligh player. It looks only at its own hand and at what is public.
// think(G, p, req, mind) returns an answer; mind carries a chosen target from one question to the next.
(function (root) {
  const PM = root.PM, { CARDS, find, pt, creatures, isLand, isBasic, other, base } = PM;
  const FACE = p => 'p' + other(p);
  const BURN = { 'Lightning Bolt': 3, Incinerate: 3, Fireblast: 4, 'Seal of Fire': 2, 'Mogg Fanatic': 1, 'Barbarian Ring': 2, 'Grim Lavamancer': 2 };
  const nm = (G, p, a) => (find(G, a.c) || G.p[p].hand.find(c => c.oid === a.c) || {}).name;
  const lands = (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c));
  const openMana = (G, p) => lands(G, p).filter(c => !c.tapped && CARDS[c.name].mana).length + G.p[p].pool.reduce((a, b) => a + b, 0);
  const lockedByDecree = (G, p) => G.bf.some(c => c.ctrl !== p && !c.faceDown && c.name === 'Decree of Silence');
  const pillar = G => PM.onBf(G, 'Pyrostatic Pillar').length;

  // Most damage to the face right now, and the order to send it in (free sacrifices last).
  function reachFace(G, p) {
    const P = G.p[p], names = P.hand.map(c => c.name), out = [], acts = PM.actions(G, p), has = (k, n) => acts.some(a => a.k === k && nm(G, p, a) === n);
    let mana = openMana(G, p), dmg = 0, own = 0; const decree = lockedByDecree(G, p);
    const add = (n, c) => { if (mana < c) return; mana -= c; dmg += BURN[n]; out.push(n); };
    if (!P.abeyance) for (const c of G.bf) if (c.ctrl === p && !c.faceDown) {
      if (c.name === 'Grim Lavamancer' && has('abil', c.name)) add(c.name, 1);
      if (c.name === 'Barbarian Ring' && has('abil', c.name) && mana >= 2) add(c.name, 2);
    }
    if (!decree) {
      for (const n of names) if (n === 'Lightning Bolt' && has('cast', n)) { add(n, 1); own += 2 * pillar(G); }
      for (const n of names) if (n === 'Incinerate' && has('cast', n)) { add(n, 2); own += 2 * pillar(G); }
    }
    if (!P.abeyance) for (const c of G.bf) if (c.ctrl === p && !c.faceDown && (c.name === 'Seal of Fire' || c.name === 'Mogg Fanatic')) { dmg += BURN[c.name]; out.push(c.name); }
    if (!decree) { let m = PM.mountains(G, p).length; for (const n of names) if (n === 'Fireblast' && has('cast', n) && m >= 2) { m -= 2; dmg += 4; out.push(n); } }
    return { dmg, order: out, safe: own < P.life };
  }
  const threat = (G, c) => c.faceDown ? 9 : c.name === 'Exalted Angel' ? 10 : c.name === 'Meddling Mage' ? 6 : c.name === 'Parallax Wave' ? 5 : c.name === 'Attunement' ? 3 : 2;
  function killTarget(G, p, n) {
    return creatures(G, other(p)).filter(c => pt(G, c)[1] - c.damage <= n && pt(G, c)[1] > 0 && threat(G, c) >= 6).sort((a, b) => threat(G, b) - threat(G, a))[0];
  }
  const landValue = c => ({ 'Ancient Tomb': 5, 'Skycloud Expanse': 4, 'Adarkar Wastes': 3, 'Flooded Strand': 1 })[c.name] || 2;

  function prio(G, p, acts, mind) {
    const o = other(p), P = G.p[p], O = G.p[o], face = FACE(p), top = G.stack[G.stack.length - 1], mine = G.active === p;
    const get = (k, n, v) => acts.find(a => a.k === k && nm(G, p, a) === n && (!v || a.v === v));
    const go = (a, target) => { mind.target = target; return a; };
    const cast = (n, target) => { const a = get('cast', n, n === 'Fireblast' ? 'free' : 'normal'); return a && go(a, target); };
    const pass = { k: 'pass' };
    const use = (n, target) => get('abil', n) ? go(get('abil', n), target) : cast(n, target);
    if (top && top.ctrl === p) return pass;

    // Enough burn to win: send it, spells that need mana first.
    const r = reachFace(G, p);
    if (r.dmg >= O.life && r.safe) for (const n of r.order) { const a = use(n, face); if (a) return a; }

    if (top) {
      const blue = top.card && !top.faceDown && CARDS[top.name].colors.includes('U');
      if (blue && ['Attunement', 'Intuition', 'Frantic Search', 'Decree of Silence', 'Meddling Mage'].includes(top.name)) { const a = cast('Red Elemental Blast', top.sid); if (a) return a; }
      const t = top.target;
      if ((top.name === 'Abeyance' || top.name === "Orim's Chant") && t === 'p' + p && !lockedByDecree(G, p)) {
        for (const n of ['Lightning Bolt', 'Incinerate']) { const k = killTarget(G, p, 3), a = cast(n, k ? k.oid : face); if (a) return a; }
        if (top.name === 'Abeyance') { const a = get('abil', 'Grim Lavamancer'); if (a) return go(a, face); }
      }
      const c = typeof t === 'number' && find(G, t);
      if (c && c.ctrl === p && !c.faceDown && ['Mogg Fanatic', 'Seal of Fire', 'Grim Lavamancer', 'Cursed Scroll', 'Barbarian Ring'].includes(c.name) && !G.stack.some(s => s.src === c && s.ctrl === p)) {
        const a = acts.find(x => x.k === 'abil' && x.c === c.oid), k = killTarget(G, p, BURN[c.name] || 2); if (a) return go(a, k ? k.oid : face);
      }
      return pass;
    }

    // A creature of ours about to die in combat gets used up first.
    if (G.step === 'block' && G.combat) for (const x of G.combat.att) {
      const pairs = x.by.map(b => [find(G, x.a), find(G, b)]).filter(q => q[0] && q[1]);
      for (const [a, b] of pairs) { const us = a.ctrl === p ? a : b, them = us === a ? b : a; if (us.name === 'Mogg Fanatic' && !us.faceDown && PM.isCreature(G, them) && pt(G, them)[0] >= 1) { const act = acts.find(y => y.k === 'abil' && y.c === us.oid); if (act) return go(act, pt(G, them)[1] - them.damage <= 1 ? them.oid : face); } }
    }

    const removal = () => {
      for (const [n, d] of [['Seal of Fire', 2], ['Grim Lavamancer', 2], ['Lightning Bolt', 3], ['Incinerate', 3]]) { const k = killTarget(G, p, d); if (k) { const a = use(n, k.oid); if (a) return a; } }
      const angel = creatures(G, o).find(c => !c.faceDown && c.name === 'Exalted Angel');
      if (angel) { const parts = [['Seal of Fire', 2], ['Lightning Bolt', 3], ['Incinerate', 3], ['Grim Lavamancer', 2]].filter(([n]) => use(n)); const left = 5 - angel.damage; if (parts.reduce((s, x) => s + x[1], 0) >= left && (left < 5 || openMana(G, p) >= 2)) { const a = use(parts[0][0], angel.oid); if (a) return a; } if (left <= 4) { const a = cast('Fireblast', angel.oid); if (a) return a; } }
      const bl = G.bf.find(c => c.ctrl === o && !c.faceDown && (c.name === 'Meddling Mage' || c.name === 'Decree of Silence')); if (bl) { const a = cast('Red Elemental Blast', bl.oid); if (a) return a; }
    };

    if (mine && (G.step === 'main1' || G.step === 'main2')) {
      // Land
      const hl = acts.filter(a => a.k === 'land').map(a => ({ a, n: nm(G, p, a) }));
      if (hl.length) {
        const red = lands(G, p).filter(c => c.name !== 'Wasteland').length, targets = lands(G, o).some(c => !isBasic(c));
        const val = n => n === 'Wasteland' ? (red >= 2 && targets ? 9 : red >= 3 ? 4 : 1) : n === 'Mountain' ? 6 : n === 'Barbarian Ring' ? (red ? 3 : 2) : 7;
        return hl.sort((x, y) => val(y.n) - val(x.n))[0].a;
      }
      for (const n of ['Bloodstained Mire', 'Wooded Foothills']) { const a = get('abil', n); if (a && P.life > 1) return go(a); }
      const rem = removal(); if (rem) return rem;
      const eq = acts.find(a => a.k === 'cast' && nm(G, p, a) === 'Earthquake'); if (eq) { const x = openMana(G, p) - 1; if (x >= O.life && P.life > O.life) { mind.x = O.life; return eq; } }
      if (G.step === 'main1' || !P.hand.length || true) {
        const walls = creatures(G, o).filter(c => !c.tapped);
        const order = [];
        if (G.step === 'main1') { if (walls.reduce((s, c) => s + pt(G, c)[1], 0) < 5) order.push('Ball Lightning'); order.push('Jackal Pup', 'Grim Lavamancer', 'Mogg Fanatic', 'Goblin Vandal'); }
        else order.push('Grim Lavamancer', 'Jackal Pup', 'Mogg Fanatic', 'Goblin Vandal');
        if (!PM.onBf(G, 'Sulfuric Vortex').length && P.life > 6) order.unshift('Sulfuric Vortex');
        if (!pillar(G) && P.life >= O.life - 4 && P.life > 6) order.unshift('Pyrostatic Pillar');
        order.push('Cursed Scroll', 'Seal of Fire');
        const hurt = 2 * pillar(G);
        for (const n of order) { if (hurt && P.life - hurt <= 4) break; if (n === 'Cursed Scroll' && G.bf.filter(c => c.ctrl === p && c.name === n).length > 1) continue; const a = cast(n); if (a) return a; }
      }
      // Wasteland, once it isn't needed for mana
      const w = get('abil', 'Wasteland');
      if (w && lands(G, p).length >= 3 && lands(G, o).length <= 5) { const t = lands(G, o).filter(c => !isBasic(c)).sort((a, b) => landValue(b) - landValue(a))[0]; if (t) return go(w, t.oid); }
      if (G.step === 'main2' && (P.hand.length <= 2 || openMana(G, p) >= 5)) { const s = get('abil', 'Cursed Scroll'); if (s && P.hand.length) { const k = killTarget(G, p, 2); return go(s, k ? k.oid : face); } }
      if (G.step === 'main2' && (P.hand.length > 6 || O.life <= 8) && !lockedByDecree(G, p)) for (const n of ['Lightning Bolt', 'Incinerate']) { const a = cast(n, face); if (a && P.life > 2 * pillar(G) + 2) return a; }
      return pass;
    }
    if (!mine && G.step === 'end') {
      const rem = removal(); if (rem) return rem;
      const s = get('abil', 'Cursed Scroll'); if (s && P.hand.length) return go(s, face);
      const l = get('abil', 'Grim Lavamancer'); if (l) return go(l, face);
      if (!lockedByDecree(G, p) && P.life > 2 * pillar(G) + 2) for (const n of ['Incinerate', 'Lightning Bolt']) { const a = cast(n, face); if (a) return a; }
      const ring = get('abil', 'Barbarian Ring'); if (ring && lands(G, p).length >= 5) return go(ring, face);
      return pass;
    }
    if (!mine && (G.step === 'attack' || G.step === 'main1')) { const k = creatures(G, o).find(c => c.faceDown); if (k) { const rem = removal(); if (rem) return rem; } }
    return pass;
  }

  function attack(G, p, req) {
    const o = other(p), walls = creatures(G, o).filter(c => !c.tapped), back = creatures(G, o).reduce((s, c) => s + pt(G, c)[0], 0);
    const all = req.options.map(x => find(G, x));
    if (!walls.length) return req.options;
    const power = all.reduce((s, c) => s + pt(G, c)[0], 0), big = walls.length ? Math.max(...walls.map(c => pt(G, c)[0])) : 0;
    return all.filter(a => {
      if (a.name === 'Ball Lightning' && !a.faceDown) return true;
      if (back >= G.p[p].life) return false;
      const [x, y] = pt(G, a), eaten = walls.some(w => pt(G, w)[0] >= y && pt(G, w)[1] > x), trade = walls.some(w => pt(G, w)[0] >= y);
      if (a.name === 'Mogg Fanatic') return walls.length < all.length || G.p[o].life <= 6;
      if (a.name === 'Grim Lavamancer') return !trade;
      if (a.name === 'Jackal Pup' && big >= G.p[p].life - 2) return false;
      return !eaten || (all.length > walls.length + 1 && power >= G.p[o].life);
    }).map(c => c.oid);
  }
  function block(G, p, req) {
    const att = req.attackers.map(x => find(G, x)).sort((a, b) => pt(G, b)[0] - pt(G, a)[0]), free = req.options.map(q => ({ ...q, c: find(G, q.b) })), out = [];
    let coming = att.reduce((s, c) => s + pt(G, c)[0], 0); const life = G.p[p].life;
    const take = (a, f) => { out.push([f.b, a.oid]); free.splice(free.indexOf(f), 1); coming -= pt(G, a)[0]; };
    for (const a of att) {
      const [x, y] = pt(G, a), can = free.filter(f => f.can.includes(a.oid));
      const good = can.find(f => pt(G, f.c)[0] >= y - a.damage && pt(G, f.c)[1] > x) || can.find(f => pt(G, f.c)[0] >= y - a.damage && base(a).mv >= base(f.c).mv) || can.find(f => pt(G, f.c)[1] > x && f.c.name !== 'Jackal Pup');
      if (good) take(a, good);
    }
    for (const a of att) if (coming >= life && !out.some(q => q[1] === a.oid)) { const f = free.filter(q => q.can.includes(a.oid)).sort((q, w) => (q.c.name === 'Jackal Pup') - (w.c.name === 'Jackal Pup'))[0]; if (f) take(a, f); }
    return out;
  }

  function choose(G, p, req) {
    const all = [...G.p[0].lib, ...G.p[1].lib, ...G.p[0].hand, ...G.p[1].hand, ...G.p[p].gy, ...G.bf], cs = req.from.map(o => all.find(c => c.oid === o)), sort = f => cs.slice().sort((a, b) => f(a) - f(b)).slice(0, req.max).map(c => c.oid);
    if (req.why === 'fetch') return sort(c => c.name === 'Mountain' ? 0 : 1);
    if (req.why === 'fireblast') return sort(c => c.tapped ? 0 : 1);
    if (req.why === 'lavamancer') return sort(c => CARDS[c.name].types.includes('Land') ? 0 : 1);
    if (req.why === 'intuition') {
      const pile = cs.filter(c => CARDS[c.name].types.includes('Enchantment')).length + G.p[other(p)].gy.filter(c => CARDS[c.name].types.includes('Enchantment')).length;
      const v = { Replenish: pile ? 20 : 4, 'Parallax Wave': 7, Opalescence: 6, 'Swords to Plowshares': 5, Attunement: 5, Abeyance: 4, 'Frantic Search': 4, 'Exalted Angel': 9, 'Decree of Silence': 1 };
      return sort(c => v[c.name] || 3);
    }
    // Discarding and bottoming: spare lands first, then the clumsiest cards.
    const L = cs.filter(c => CARDS[c.name].types.includes('Land')), keep = req.why === 'bottom' ? 3 : Math.max(0, 4 - lands(G, p).length), spare = new Set(L.slice().sort((a, b) => (a.name === 'Wasteland' ? 0 : 1) - (b.name === 'Wasteland' ? 0 : 1)).slice(0, Math.max(0, L.length - keep)));
    const v = { 'Goblin Vandal': 2, 'Seal of Fire': 5, 'Cursed Scroll': 3, 'Ball Lightning': 5, Overload: 1, Earthquake: 2, 'Mogg Fanatic': 5 };
    return sort(c => spare.has(c) ? 0 : L.includes(c) ? 9 : v[c.name] || 7);
  }

  function think(G, p, req, mind) {
    switch (req.kind) {
      case 'mulligan': {
        const H = G.p[p].hand, l = H.filter(c => CARDS[c.name].types.includes('Land')).length, red = H.filter(c => ['Mountain', 'Barbarian Ring', 'Bloodstained Mire', 'Wooded Foothills'].includes(c.name)).length, cheap = H.filter(c => CARDS[c.name].mv === 1 && !CARDS[c.name].types.includes('Land')).length;
        if (req.count >= 3) return true; if (req.count === 2) return l >= 1 && l <= 6;
        return red >= 1 && ((l >= 2 && l <= 4) || (l === 5 && cheap >= 1) || (l === 1 && cheap >= 4 && G.active !== p));
      }
      case 'priority': return prio(G, p, req.actions, mind);
      case 'target': return req.options.includes(mind.target) ? mind.target : req.options.includes(FACE(p)) ? FACE(p) : req.options.find(x => { const c = find(G, x); return c && c.ctrl !== p; }) || req.options[0];
      case 'choose': return choose(G, p, req);
      case 'name': { const n = {}; G.p[p].hand.forEach(c => { n[c.name] = (n[c.name] || 0) + 1; }); return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || 'Mountain'; }
      case 'number': return Math.min(req.max, mind.x || req.max);
      case 'yesno': return true;
      case 'order': return req.items.map((_, i) => i);
      case 'damageorder': return req.items.slice().sort((a, b) => pt(G, find(G, a))[1] - pt(G, find(G, b))[1]);
      case 'attack': return attack(G, p, req);
      case 'block': return block(G, p, req);
    }
  }
  // Sideboarding against Replenish

  PM.sligh = { think, reachFace };
})(typeof window !== 'undefined' ? window : globalThis);
