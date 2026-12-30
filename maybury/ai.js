// The computer player. It plays any deck: quick rules of thumb first, then, for main-phase plays and attacks, it copies
// the game, shuffles everything it can't see, and plays the next two turns out to compare its options.
(function (root) {
  const E = root.BR, { CARDS, def, other, find, card, creatures, lands, pt, has, legal, isLand } = E;
  const FACE = p => 'p' + other(p), sum = (l, f) => l.reduce((n, x) => n + f(x), 0), best = (l, f) => l.reduce((b, x) => { const v = f(x); return !b || v > b.v ? { x, v } : b; }, null);

  // ---------- what things are worth ----------
  const PERM = { 'Drought Year': 4, 'Held Breath': 2, "Debtor's Ledger": 5, 'Long Summer': 3, 'Threadbare Banner': 4, 'The Long Truce': 4, 'Old Spade': 2, 'Tallow Lantern': 2.5, 'Nail Effigy': 4, 'The Empty Granary': 4, 'Church Key': 1.2, 'The Ember Harvest': 4.5, 'Wayside Cairn': 3, 'The Great Dolmen': 1.5, 'Dry Well': 4, 'The Empty Dock': 4.5 };
  const body = (a, b, k) => Math.max(0, a) * 1.25 + b * .55 + (k('flying') ? 1 + a * .6 : 0) + (k('trample') ? a * .15 : 0) + (k('first strike') ? 1 : 0) - (k('noblock') ? 1 : 0);
  const PLUS = { Ashfletcher: 1.5, 'Riot Captain': 1, 'Glass Heron': 1, 'Bramble Child': 1.6, 'Barrow Wight': 1.5, 'Gutter Saint': 1.4, 'Furrow Beast': 1.2, 'Tidewall Abbot': 1, 'Pyre Dancer': 1, 'Road Warden': .8, 'Hearth-Mother': 1, 'Bell-Throated Horror': -1, 'Reel Dancer': 1, 'Squall Piper': .6, 'Fair-Day Fire-Eater': 1, 'Lightning Fiddler': 1.4, 'Candle-Monger': 1, 'Hungry Crucible': 1, 'Foundry Widow': 1, Ploughwright: 1.6, 'Sin-Eater of the Fen': 1.2, "The Sexton's Bride": 3, 'Parish Executor': 1 };
  const mvNow = (G, p, c) => { const k = E.price(G, p, c); return k.generic + sum(k.need, n => n); };
  const cv = (G, c) => { const [a, b] = pt(G, c); return body(a, b, k => has(G, c, k)) + (PLUS[c.name] || 0); };
  const PAPER = { 'Patchwork Hound': [4, 4], 'Hare-Courser': [3, 4], 'Tin Sexton': [2, 2], 'Brass Weathercock': [3, 2], 'Hungry Crucible': [3, 3] };
  const paper = n => { const d = CARDS[n]; return body(...(PAPER[n] || d.pt), k => d.kw.includes(k)) + (PLUS[n] || 0) + (d.comes || d.enters ? .7 : 0); };
  const worth = (G, c) => c.buried ? 1.6 + (def(c).rise ? .8 : 0) : def(c).pt ? cv(G, c) : PERM[c.name] || 2;
  const LAND_AT = [0, 2.8, 5.6, 8.2, 10.2, 11.7, 12.7, 13.3];
  const landSum = n => LAND_AT[Math.min(n, 7)] + Math.max(0, n - 7) * .25;
  const lifeSum = n => n <= 0 ? -50 : 5.2 * Math.sqrt(n) + n * .12;
  function side(G, p) {
    const P = G.p[p], L = lands(G, p); let v = lifeSum(P.life) + landSum(L.length) + Math.min(P.hand.length, 7) * 2.3 + sum(P.hand, c => keep(G, p, c) * .08);
    for (const c of G.bf) if (c.ctrl === p) v += c.buried ? (def(c).rise ? .5 : 0) - (c.tapped ? .05 : 0) : worth(G, c) - (c.frozen ? 1.5 : 0);
    if (L.length >= 5) v += sum(P.gy, c => def(c).refrain ? .7 : 0); return v;
  }
  const score = (G, p) => G.over ? G.winner === p ? 1000 - G.turn : G.winner < 0 ? 0 : -1000 + G.turn : side(G, p) - side(G, other(p));

  // How much a card in hand is worth holding on to
  const HOLD = { 'Spite Spark': 5, 'Scald the Wound': 5.5, 'Scorched Harvest': 4, 'Bring Down the Hill': 3.6, Slagfall: 4, 'Drought Year': 4.2, 'Dig in Anger': 3.6, 'Toll of the Deep': 4, 'Sink the Word': 5, Unsay: 5.4, Ebb: 3, 'Deep Soundings': 5, 'Sift the Silt': 3.2, 'Held Breath': 3.4, "Siren's Bargain": 5.6, 'Frozen Tide': 3.2, 'The Sea Takes All': 5, Disinter: 5.5, 'Long Wake': 4.6, 'Force the Shovel': 4, 'Grave Tithe': 4.3, 'Stop the Heart': 5.6, 'An Unkind Choice': 5, "Debtor's Ledger": 4.8, 'Plant the Body': 4, 'Winter Sickness': 4, 'Break New Ground': 3.6, 'All Things Rise': 4.6, 'Blood of the Stag': 3.4, 'Rust and Ruin': 2.4, 'Dig Through Loam': 3, 'Long Summer': 3, 'The Forest Closes': 4.4, 'Put Down the Sword': 5.8, 'Level the Field': 5.2, 'Fallow Year': 4, Requisition: 5.2, 'Unmake the Idol': 2.4, 'Threadbare Banner': 4.4, 'Muster the Fallen': 3.4, 'Stand Fast': 3, 'The Long Truce': 3.4, "Smuggler's Tide": 5, 'Old Spade': 2.4, 'Tallow Lantern': 3, 'Nail Effigy': 3.4, 'The Empty Granary': 3,
    'Patchwork Hound': 5.4, 'Hare-Courser': 5, 'Iron Congregation': 5.4, Ploughwright: 4.8, 'Half-Heard Word': 3.4, 'Spark the Thatch': 3.6, 'Dance Them Down': 4, 'Burn the Stores': 4.2, 'Rolling Fire': 4.8, 'Pile the Bonfire': 5, 'Runaway Tale': 5, 'Say It All Again': 4.8, 'Thousand Candles': 5.6, 'Church Key': 3.4, "Bell-Ringer's Grudge": 5, 'Parish Accounts': 4.6, 'Quartering Shot': 5.4, 'The Dead Come Home': 6, 'Turn Every Field': 5.6, 'The Ember Harvest': 5.6, "Gleaners' Hour": 4, 'Coin for the Crossing': 5.4, 'Low Water': 5, 'Wayside Cairn': 4.4, 'The Great Dolmen': 5, 'Dry Well': 4, 'Red Assize': 5.2, 'Swift Verdict': 5.6, 'The Empty Dock': 4.6, 'Strike from the Register': 5.8 };
  const RITUAL = ['Burn the Stores', 'Rolling Fire', 'Pile the Bonfire'], ONLY = ["Bell-Ringer's Grudge", 'Coin for the Crossing', 'Swift Verdict'], SWEEP = ['Level the Field', 'The Sea Takes All', 'Winter Sickness', 'Slagfall', 'Low Water', 'Red Assize', 'The Great Dolmen'];
  const DANCE = ['Reel Dancer', 'Squall Piper'], isSpell = c => /^(Instant|Sorcery)$/.test(def(c).type);
  const watchers = (G, p) => G.bf.filter(c => c.ctrl === p && !c.buried && def(c).onBury);
  const dead = (G, p) => G.p[p].gy.filter(c => def(c).pt);
  function keep(G, p, c) {
    const d = def(c), L = lands(G, p).length, o = other(p), P = G.p[p]; let v = HOLD[c.name] || (d.pt ? 2.6 + paper(c.name) * .42 : 3);
    v -= Math.max(0, mvNow(G, p, c) - L - 2) * .7;
    if (P.hand.some(x => x !== c && x.name === c.name && x.oid < c.oid)) v -= .6;
    if ((c.name === 'Rust and Ruin' || c.name === 'Unmake the Idol') && legal(G, 'artOrEnch', p).some(x => find(G, x).ctrl === o)) v += 3;
    const corpses = [...P.gy, ...lands(G, p)].filter(x => def(x).pt && def(x).mv >= 5).length;
    if (c.name === 'Disinter') v += corpses ? 2 : -.6; if (c.name === 'Long Wake') v += P.gy.some(x => def(x).pt && def(x).mv >= 4) ? 2 : -1;
    if (c.name === 'Fallow Year' && L > lands(G, o).length + 1) v -= 1; if (c.name === 'Muster the Fallen') v += P.gy.filter(x => def(x).pt && def(x).mv <= 2).length * 1.2 - 1.5;
    if (c.name === 'The Dead Come Home') v += Math.min(4, dead(G, p).length) * .8 - 1; if (c.name === 'Turn Every Field') v += Math.min(2, watchers(G, p).length) * 1.2 - .6; if (c.name === 'Runaway Tale' && L >= 2) v += .5;
    if (SWEEP.includes(c.name)) v += (creatures(G, o).length - creatures(G, p).length) * .9;
    return v;
  }
  // The best card to bury now, or null to hold.
  function buryPick(G, p, must, from) {
    const P = G.p[p], H = from || P.hand, L = lands(G, p), n = L.length; if (!H.length) return null;
    const have = new Set(L.flatMap(c => [...E.landColors(c)])), cols = {}; for (const c of [...P.hand, ...P.hand, ...L.filter(x => def(x).rise)]) for (const ch of parse(def(c).cost)) if (/[WUBRG]/.test(ch)) cols[ch] = (cols[ch] || 0) + 1;
    const raise = P.hand.some(c => c.name === 'Disinter' || c.name === 'All Things Rise'), kinds = L.concat(H).some(c => ['Patchwork Hound', 'Hare-Courser', 'Quartering Shot'].includes(c.name)) || G.bf.some(c => c.ctrl === p && !c.buried && ['Patchwork Hound', 'Hare-Courser'].includes(c.name));
    const v = c => { const d = def(c), rest = P.hand.filter(x => x !== c); let s = 7 - keep(G, p, c); for (const ch of E.landColors(c)) if (!have.has(ch)) s += ch === 'C' ? 0 : rest.some(x => def(x).colors.includes(ch)) ? 2.2 : kinds ? 1.6 : .3; else s += .25; if (E.landColors(c) === 'C') s -= 1.6; if (d.colors.length > 1) s += n < 2 ? .6 : 0; if (d.rise) s += 1.1; if (raise && d.pt && d.mv >= 5) s += 3.5; return s; };
    const b = best(H, v); if (must || n < 3) return b.x;
    const rest = P.hand.filter(x => x !== b.x), top = Math.max(0, ...rest.map(c => mvNow(G, p, c)), ...L.map(c => def(c).rise ? E.parseCost(def(c).rise).reduce((a, s) => a + (/\d/.test(s) ? +s : 1), 0) + 1 : 0)), spend = sum(rest, c => def(c).mv);
    if (E.up(G, 'Drought Year').length && n === 3 && top <= 3) return null;
    const banner = E.up(G, 'Threadbare Banner').some(c => c.ctrl === p) && n === 5; if (banner && creatures(G, p).length >= 2) return null;
    const want = top > n ? 2.2 : spend > n + 1 && n < 6 ? 1.2 : -.4; const tricks = watchers(G, p).length * 1.4 + (G.p[p].hand.some(c => c.name === 'Turn Every Field') ? 1.5 : 0);
    return want + tricks + v(b.x) - 2.6 - Math.max(0, n - 5) * .5 > 0 ? b.x : null;
  }
  const parse = E.parseCost;

  // ---------- targets ----------
  const DMG = { 'Spite Spark': (G, p) => lands(G, p).length <= 3 ? 3 : 2, 'Scald the Wound': () => 3, 'Kiln Rat': () => 1, Ashfletcher: () => 1, 'Smolder-Wyrm': () => 3, 'Moss-Backed Elder': () => 4, 'Nail Effigy': (G, p) => G.p[p].hand.length ? 1 : 2, 'The Forest Closes': (G, p) => lands(G, p).length, 'Scorched Harvest': () => 1, Slagfall: () => 2,
    'Fair-Day Fire-Eater': () => 2, 'Spark the Thatch': () => 1, 'Thousand Candles': (G, p) => 2 * G.p[p].casts - (G.stack.some(s => s.name === 'Thousand Candles') ? 2 : 0), 'Quartering Shot': (G, p) => 1 + E.kinds(G, p), 'The Ember Harvest': () => 1, 'The Hanging Judge': () => 2, "Bell-Ringer's Grudge": (G, p) => 1 + E.artifacts(G, p).length, 'Coin for the Crossing': () => 3, 'Swift Verdict': () => 4 };
  const left = (G, c) => pt(G, c)[1] - c.damage;
  const doomed = (G, c) => G.stack.some(s => s.target === c.oid && (DMG[s.name] ? DMG[s.name](G, s.ctrl) >= left(G, c) : ['Stop the Heart', 'Put Down the Sword', 'Ebb', 'Requisition', 'Strike from the Register'].includes(s.name)));
  const kill = (G, p, n) => (best(creatures(G, other(p)).filter(c => left(G, c) <= n && !doomed(G, c)), c => cv(G, c)) || {}).x;
  function pickTarget(G, p, name, opts) {
    const o = other(p), mineIsGood = ['Blood of the Stag', 'Stand Fast', 'Dance Them Down'].includes(name), cs = opts.filter(x => typeof x === 'number').map(x => card(G, x));
    if (name === 'Thousand Candles' && spree && opts.includes(FACE(p))) return FACE(p);
    if (DMG[name]) { const n = DMG[name](G, p), k = kill(G, p, n); if (G.p[o].life <= n && opts.includes(FACE(p))) return FACE(p); if (k && opts.includes(k.oid) && (cv(G, k) >= 1.6 || !opts.includes(FACE(p)))) return k.oid; if (opts.includes(FACE(p))) return FACE(p); }
    if (typeof opts[0] === 'string' && opts[0][0] === 's') { const s = opts.map(x => E.spell(G, x)).filter(s => s.ctrl === o); return s.length ? s[s.length - 1].sid : opts[0]; }
    if (mineIsGood) { const t = trick(G, p); if (t) return t.oid; const m = best(cs.filter(c => c.ctrl === p), c => cv(G, c)); return m ? m.x.oid : opts[0]; }
    if (name === 'Bring Down the Hill') return best(cs, c => (c.ctrl === o ? 10 : 0) + (c.open ? def(c).mv : 2.5) + (E.landColors(c).length > 1 ? 1 : 0)).x.oid;
    if (name === 'Disinter' || name === 'Long Wake') return best(cs, c => paper(c.name) - (name === 'Disinter' && 0)).x.oid;
    if (name === 'Dig Through Loam') return best(cs, c => keep(G, p, c)).x.oid;
    const foes = cs.filter(c => c.ctrl === o && !doomed(G, c)); return foes.length ? best(foes, c => worth(G, c)).x.oid : cs.length ? best(cs, c => -worth(G, c)).x.oid : opts[0];
  }
  // A pump spell that wins a fight or the game right now
  function trick(G, p) {
    if (!G.combat || G.step !== 'block') return null;
    for (const x of G.combat.att) {
      const a = find(G, x.a); if (!a || !E.isCreature(a)) continue; const by = x.by.map(b => find(G, b)).filter(c => c && E.isCreature(c));
      if (a.ctrl === p && !x.blocked && pt(G, a)[0] + 2 >= G.p[other(p)].life) return a;
      for (const b of by) { const me = a.ctrl === p ? a : b, foe = me === a ? b : a; const dies = pt(G, foe)[0] >= left(G, me), kills = pt(G, me)[0] >= left(G, foe); if ((dies && pt(G, foe)[0] < left(G, me) + 2 && cv(G, me) >= 2.5) || (!kills && pt(G, me)[0] + 2 >= left(G, foe))) return me; }
    }
    return null;
  }

  // ---------- plays ----------
  // Rough value of casting this now in a main phase; 0 or less means don't.
  function castValue(G, p, c, step) {
    const v = baseValue(G, p, c, step); if (def(c).pt || step === 'end') return v;
    const fair = step === 'main1' ? sum(creatures(G, p), x => DANCE.includes(x.name) && !x.tapped && (!x.sick || has(G, x, 'haste')) ? 1.3 : 0) : 0, next = G.p[p].casts === 1 ? sum(creatures(G, p), x => ['Fair-Day Fire-Eater', 'Lightning Fiddler'].includes(x.name) ? 2 : 0) : 0;
    return v > 0 ? v + fair + next : v === 0 && isSpell(c) && ['Half-Heard Word', 'Sift the Silt'].includes(c.name) ? fair + next : v;
  }
  function baseValue(G, p, c, step) {
    const o = other(p), P = G.p[p], O = G.p[o], d = def(c), n = c.name, L = lands(G, p).length, foes = creatures(G, o), mine = creatures(G, p), bestFoe = Math.max(0, ...foes.map(x => cv(G, x)));
    if (d.pt) return 2 + paper(n) + mvNow(G, p, c) * .2 + (n === 'Candle-Monger' ? -1 : 0) - (n === 'Comet Hound' && (step !== 'main1' || foes.filter(x => !x.tapped).length > 1) ? 6 : 0) - (n === 'Famished Squire' && P.hand.length > 1 ? 1 : 0) - (n === 'Bristle Boar' && L < 2 ? 4 : 0) - (n === 'Stray of the Hunt' ? 1 : 0);
    if (RITUAL.includes(n)) return 0; if (ONLY.includes(n)) { const k = kill(G, p, DMG[n](G, p)); return k ? cv(G, k) - 1.2 : 0; }
    if (DMG[n] && d.type === 'Instant') { const k = kill(G, p, n === 'The Forest Closes' ? L : DMG[n](G, p)); if (n === 'The Forest Closes') { const t = legal(G, 'intruder', p).map(x => find(G, x)).filter(x => x.ctrl === o && left(G, x) <= L); return t.length ? 5 : 0; }
      if (n === 'Scorched Harvest') return 1 + 2 * L >= O.life ? 50 : 0; if (DMG[n](G, p) >= O.life) return 50; return k && cv(G, k) >= 2 ? 3 + cv(G, k) * .6 : O.life <= 8 && P.hand.length > 1 ? 2 : P.hand.length >= 5 && L >= 3 ? 1.5 : 0; }
    switch (n) {
      case 'Bring Down the Hill': return lands(G, o).length <= 4 && lands(G, o).length ? 4 : lands(G, o).length ? 1.5 : 0;
      case 'Slagfall': return O.life <= 2 ? 50 : sum(foes.filter(x => left(G, x) <= 2), x => cv(G, x)) - sum(mine.filter(x => left(G, x) <= 2), x => cv(G, x)) + 1 - (O.life > 10 ? 2 : 0);
      case 'Low Water': case 'Red Assize': { const f = x => left(G, x) <= 3 ? cv(G, x) : 0; return sum(foes, f) - sum(mine, f) - 2; }
      case 'The Great Dolmen': { const f = x => E.isArtifact(x) ? 0 : cv(G, x) - 1.6; return sum(foes, f) - sum(mine, f) - 2.5; }
      case 'Half-Heard Word': return 0; case 'Spark the Thatch': return O.life <= 1 ? 50 : 1.8 + (kill(G, p, 1) ? 1.5 : 0); case 'Dance Them Down': return 0;
      case 'Runaway Tale': return 3 - (P.hand.length > 6 ? 2 : 0); case 'Say It All Again': return P.gy.filter(isSpell).length >= 3 && P.hand.length < 4 ? 2.5 : 0;
      case 'Thousand Candles': { const m = 2 * P.casts, k = m && kill(G, p, m); return m >= O.life ? 50 : k && cv(G, k) > 4 && P.hand.filter(x => x.name === n).length > 1 ? 2 : 0; }
      case 'Church Key': return E.artifacts(G, p).length ? 3 : 1.2; case 'Parish Accounts': return Math.floor(E.artifacts(G, p).length / 2) * 2.2 - 1;
      case 'The Dead Come Home': return sum(dead(G, p), x => paper(x.name)) + sum(foes, x => cv(G, x) - 1.6) - sum(mine, x => cv(G, x) - 1.6) - 6;
      case 'Turn Every Field': { const w = watchers(G, p), k = w.filter(x => x.name !== 'Furrow Beast' && x.name !== 'Long Summer').length * L; return k >= O.life ? 50 : k * .9 + w.filter(x => x.name === 'Furrow Beast').length * (step === 'main1' ? 2 : 0) - 1.5; }
      case 'The Ember Harvest': return 4; case "Gleaners' Hour": return L >= 2 ? 1 + watchers(G, p).length * 1.8 : 0;
      case 'Wayside Cairn': return 1.5 + P.hand.filter(x => x !== c && !def(x).colors).length; case 'Dry Well': return 2.5; case 'The Empty Dock': return mine.length ? 1.5 : 4;
      case 'Strike from the Register': { const t = best(legal(G, 'nonland', p).map(x => find(G, x)).filter(x => x.ctrl === o), x => worth(G, x)); return t ? t.v - 1.5 : 0; }
      case 'Winter Sickness': return sum(foes, x => left(G, x) <= 2 ? cv(G, x) : .3) - 1.5;
      case 'Level the Field': return sum(foes, x => cv(G, x)) - sum(mine, x => cv(G, x)) - 4;
      case 'The Sea Takes All': return sum(foes, x => cv(G, x) - 1.6) - sum(mine, x => cv(G, x) - 1.6) - 3.5;
      case 'Drought Year': return E.up(G, n).length ? 0 : L <= 3 || lands(G, o).length > L ? 5 : 0;
      case 'Threadbare Banner': return L <= 5 ? 1 + mine.length * 1.6 : 0;
      case "Siren's Bargain": return bestFoe * 2 - 4; case 'Requisition': { const t = best(legal(G, 'nonland', p).map(x => find(G, x)).filter(x => x.ctrl === o), x => worth(G, x)); return t ? t.v - 1.5 : 0; }
      case 'Put Down the Sword': return bestFoe - 3.4; case 'Stop the Heart': return P.life > 3 ? bestFoe - 2.4 : 0; case 'Ebb': return 0; case 'Frozen Tide': return 0;
      case 'An Unkind Choice': return foes.length === 1 ? bestFoe : foes.length ? Math.min(...foes.map(x => cv(G, x))) - 1 : O.hand.length ? 1.5 : 0;
      case 'Force the Shovel': return O.hand.length ? 3.5 : 0; case "Smuggler's Tide": return O.hand.length ? 5 : 0;
      case 'Grave Tithe': { const m = P.hand.length - 1; return O.hand.length >= 2 ? 3.5 + (P.hand.some(x => def(x).pt && def(x).mv >= 5) ? 2 : 0) - (m > 4 ? .5 : 0) : 0; }
      case 'Disinter': case 'Long Wake': { const l = legal(G, d.target, p); if (!l.length) return 0; const t = card(G, pickTarget(G, p, n, l)); return P.life - (n === 'Disinter' ? 3 : 0) < 2 ? 0 : paper(t.name) - 2.5; }
      case 'Plant the Body': return L >= 6 ? .5 : 3; case 'Break New Ground': return L >= 8 ? 0 : 4; case 'Long Summer': return E.up(G, n).some(x => x.ctrl === p) ? 0 : L <= 4 && P.hand.length >= 3 ? 3.5 : .5;
      case 'All Things Rise': { const l = lands(G, p).filter(x => def(x).pt); return sum(l, x => paper(x.name) - 1.2) - 5; }
      case 'Fallow Year': return (sum(mine, x => cv(G, x)) - sum(foes, x => cv(G, x))) * .6 + (lands(G, o).length - L) * 1.2 + (lands(G, o).length >= 4 ? 1 : -3);
      case 'Muster the Fallen': return sum(P.gy.filter(x => def(x).pt && def(x).mv <= 2), x => paper(x.name)) - 3.5;
      case 'The Long Truce': return E.up(G, n).length ? 0 : sum(foes.filter(x => pt(G, x)[0] >= 3), x => 2) - sum(mine.filter(x => pt(G, x)[0] >= 3), x => 3);
      case 'The Empty Granary': return E.up(G, n).length ? 0 : lands(G, o).length >= L && mine.length >= foes.length ? 3 : 0;
      case 'Rust and Ruin': case 'Unmake the Idol': { const t = best(legal(G, 'artOrEnch', p).map(x => find(G, x)).filter(x => x.ctrl === o), x => worth(G, x)); return t ? t.v : 0; }
      case 'Dig Through Loam': return P.gy.length >= 2 ? 1.5 + (P.buried ? 0 : .5) : 0; case 'Dig in Anger': return L >= 2 && P.hand.length <= 5 ? 2 : 0;
      case 'Sift the Silt': return L <= 2 ? 1.5 : 0; case 'Held Breath': return E.up(G, n).length ? 0 : foes.length <= mine.length && step === 'main2' ? 2.5 : 0;
      case 'Deep Soundings': case 'Blood of the Stag': case 'Stand Fast': return 0; case "Debtor's Ledger": return P.life > 7 ? 4 : 0; case 'Old Spade': return E.up(G, n).some(x => x.ctrl === p) ? 0 : 1.2; case 'Nail Effigy': return 3; case 'Tallow Lantern': return L <= 5 ? 3 : .5;
    }
    return ['Instant'].includes(d.type) ? 0 : 1;
  }
  const breath = (G, p) => { const b = E.up(G, 'Held Breath')[0]; return b ? b.counters : 0; };
  function spellThreat(G, p, s) { // an opponent's spell: how much we want it stopped
    const n = s.name, d = CARDS[n]; if (d.pt) return paper(n) + 1; if (d.type !== 'Instant' && d.type !== 'Sorcery') return (PERM[n] || 2) + 1.5;
    if (DMG[n]) return n === 'Thousand Candles' ? 9 : s.target === 'p' + p ? (G.p[p].life <= 6 ? 9 : 2.5) : 3.2; if (n === 'Scorched Harvest') return 6;
    if (n === 'Disinter' || n === 'Long Wake') { const t = card(G, s.target); return t ? paper(t.name) : 0; } if (n === 'The Dead Come Home' || n === 'Turn Every Field' || n === 'Say It All Again') return 8; if (RITUAL.includes(n)) return G.p[s.ctrl].casts >= 2 ? 4 : 3; return HOLD[n] || 3;
  }
  // Every play worth thinking about in a main phase, best guess first.
  function mainPlays(G, p, acts) {
    const out = [], hush = breath(G, p), step = G.step, foes = creatures(G, other(p)), L = lands(G, p).length;
    const seen = new Set();
    for (const a of acts) {
      const c = card(G, a.c); if (a.k === 'cast') { const key = c.name + (a.refrain || ''); if (seen.has(key)) continue; seen.add(key); const v = castValue(G, p, c, step) - hush * 1.6; if (v > 0) out.push({ a, v }); }
      if (a.k === 'rise') { const v = riseValue(G, p, c, false); if (v > 0) out.push({ a, v }); }
      if (a.k === 'abil') { const v = c.name === "Debtor's Ledger" ? (G.p[p].life > 8 && step === 'main2' ? 3 : G.p[p].life > 14 ? 3 : 0) : c.name === 'Nail Effigy' ? (kill(G, p, DMG[c.name](G, p)) ? 3 : step === 'main2' ? 1 : 0) : c.name === 'Hungry Crucible' ? (step === 'main1' && G.bf.some(x => x.ctrl === p && x.name === 'Church Key' && !x.buried) ? 1.1 : 0) : c.name === 'Dry Well' ? (step === 'main2' && L >= 6 ? .8 : 0) : c.name === 'Old Spade' ? (L >= 4 && step === 'main2' ? 1.2 : 0) : c.name === 'Gutter Saint' ? (step === 'main2' && G.bf.some(x => x.ctrl === p && x.buried && def(x).pt && def(x).mv >= 6 && G.p[p].hand.some(h => h.name === 'Long Wake')) ? 4 : step === 'main2' && L >= 7 ? 1 : 0) : 0; if (v > 0) out.push({ a, v }); }
    }
    return out.sort((x, y) => y.v - x.v);
  }
  function riseValue(G, p, c, theirEnd) {
    const n = c.name, L = lands(G, p).length, o = other(p), v = paper(n), foes = creatures(G, o);
    if (n === 'Voice in the Fog') return theirEnd && L >= 6 ? 1 : 0; if (n === 'Kiln Rat') { const k = kill(G, p, 1); return k && cv(G, k) >= 2 ? 3 : L >= 5 ? .5 : G.p[o].life <= 1 ? 50 : 0; }
    if (n === 'Comet Hound') return theirEnd || (G.step === 'main1' && !c.tapped) ? (foes.filter(x => !x.tapped).length <= 1 || G.p[o].life <= 5 ? 5 : 1.5) : 0;
    if (n === 'Moss-Backed Elder') return v + (kill(G, p, 4) ? 3 : 0) - 2; if (n === 'Sleeping Isle') return v + Math.min(2, foes.length) * 2 - 2; if (n === 'Smolder-Wyrm' && G.p[o].life <= 3) return 50;
    if (L <= 3 && v < 5) return n === 'Gate Sister' && L === 3 ? .8 : 0; return v - (L <= 5 ? 2.6 : 1.4) + (def(c).comes ? 1 : 0);
  }

  function prio(G, p, acts) {
    const o = other(p), P = G.p[p], O = G.p[o], pass = { k: 'pass' }, top = G.stack[G.stack.length - 1], mine = G.active === p, nm = a => card(G, a.c).name, get = (k, n) => acts.find(a => a.k === k && nm(a) === n);
    if (acts.every(a => a.k === 'mana')) return pass; if (top && top.ctrl === p) return pass;
    // Finish the game with fire if it reaches
    if (!top || O.life <= 6) { const f = ['Spite Spark', 'Scald the Wound', 'Quartering Shot', 'Spark the Thatch', 'Scorched Harvest'].map(n => get('cast', n)).filter(Boolean), L = lands(G, p).length;
      for (const a of f) { const n = nm(a), d = n === 'Scorched Harvest' ? 1 + 2 * L : DMG[n](G, p); if (d >= O.life) return a; } if (f.length > 1 && !top) { const two = sum(f.slice(0, 2), a => nm(a) === 'Scorched Harvest' ? 1 + 2 * Math.max(0, L) : DMG[nm(a)](G, p)); if (two >= O.life && f[0] && L >= sum(f.slice(0, 2), a => def(card(G, a.c)).mv)) return f[0]; } }
    if (top) {
      if (top.card) {
        const t = spellThreat(G, p, top), hush = breath(G, p) && top.ctrl !== p ? 0 : 0;
        const l = [['cast', 'Toll of the Deep', lands(G, o).length <= 2 ? 2.4 : 3.4], ['cast', 'Sink the Word', def(top.card).pt && def(top.card).rise ? 4.4 : 3.3], ['cast', 'Unsay', 3.3], ['rise', 'Voice in the Fog', 3.3]];
        for (const [k, n, min] of l) { const a = get(k, n); if (a && t >= min + hush) return a; }
      }
      const c = typeof top.target === 'number' && find(G, top.target);
      if (c && c.ctrl === p && E.isCreature(c)) { const a = get('cast', 'Stand Fast') || get('cast', 'Blood of the Stag'), n = DMG[top.name]; if (a && n && cv(G, c) > 2 && n(G, o) >= left(G, c) && n(G, o) < left(G, c) + 2) { hint = c.oid; return a; }
        const e = get('cast', 'Ebb'); if (e && cv(G, c) > 5 && (['Stop the Heart', 'Put Down the Sword', "Siren's Bargain", 'Requisition'].includes(top.name) || (n && n(G, o) >= left(G, c)))) { hint = c.oid; return e; } }
      return pass;
    }
    if (mine && (G.step === 'main1' || G.step === 'main2')) {
      const b = acts.filter(a => a.k === 'bury'); if (b.length) { const c = buryPick(G, p, false), a = c && b.find(x => x.c === c.oid); if (a) return a; }
      if (spree && spree.p === p && spree.turn === G.turn) return light(G, p, acts) || pass;
      const l = mainPlays(G, p, acts); if (l.length) return l[0].a; return G.step === 'main2' && drift(G, p, acts) || pass;
    }
    if (G.step === 'block' && G.combat) { const t = trick(G, p); if (t) { const a = get('cast', 'Stand Fast') || get('cast', 'Blood of the Stag'); if (a) { hint = t.oid; return a; } } }
    if (mine && G.step === 'block' && G.combat) { const a = swing(G, p, acts); if (a) return a; }
    if (!mine && (G.step === 'attack' || G.step === 'end')) {
      const danger = G.step === 'attack' && sum(G.combat ? G.combat.att.map(x => find(G, x.a)).filter(Boolean) : [], c => pt(G, c)[0]) >= P.life * .5;
      for (const n of ['The Forest Closes', 'Put Down the Sword', "Bell-Ringer's Grudge", 'Coin for the Crossing', 'Swift Verdict', 'Stop the Heart', 'Spite Spark', 'Scald the Wound', 'Quartering Shot']) { const a = get('cast', n); if (!a) continue; const v = castValue(G, p, card(G, a.c), 'end'); if (v - breath(G, p) * 1.6 > (danger ? -1 : .4) && (v > 0 || creatures(G, o).length)) return a; }
      if (danger) for (const n of ['Frozen Tide', 'Ebb']) { const a = get('cast', n); if (a) return a; }
    }
    if (!mine && G.step === 'end') {
      const r = best(acts.filter(a => a.k === 'rise'), a => riseValue(G, p, card(G, a.c), true)); if (r && r.v > 0) return r.x;
      { const w = get('abil', 'Dry Well'), d = drift(G, p, acts); if (w) return w; if (d) return d; }
      const save = P.hand.some(c => c.name === 'Thousand Candles') && lands(G, p).length >= 4 && P.hand.length < 8;
      if (!breath(G, p) && !save) for (const n of ['Deep Soundings', 'Half-Heard Word', 'Sift the Silt', 'Frozen Tide']) { const a = get('cast', n); if (a && (n !== 'Frozen Tide' || creatures(G, o).length)) return a; }
      const e = get('abil', 'Nail Effigy'); if (e) return e;
    }
    return pass;
  }
  // Drift a creature away when it can't be cast soon or is worth more in the graveyard
  function drift(G, p, acts) {
    const l = acts.filter(a => a.k === 'drift'), L = lands(G, p).length, H = G.p[p].hand; if (!l.length || L < 2 && H.length < 4) return null; const home = H.some(c => c.name === 'The Dead Come Home' || c.name === 'Long Wake');
    const b = best(l, a => { const c = card(G, a.c); return paper(c.name) * .3 + (home ? 3 : 0) + Math.max(0, def(c).mv - L) - 1; }); return b.v > 0 ? b.x : null;
  }
  // After blocks: pump whatever got through
  function swing(G, p, acts) {
    const free = G.combat.att.filter(x => !x.blocked).map(x => find(G, x.a)).filter(c => c && E.isCreature(c)); if (!free.length) return null; const life = G.p[other(p)].life, hit = sum(free, c => Math.max(0, pt(G, c)[0]));
    const d = acts.find(a => a.k === 'cast' && card(G, a.c).name === 'Dance Them Down'); if (d && hit < life) { hint = best(free, c => cv(G, c)).x.oid; return d; }
    const c = free.find(c => c.name === 'Hungry Crucible'), a = c && acts.find(a => a.k === 'abil' && a.c === c.oid), food = c ? G.bf.filter(x => x.ctrl === p && x !== c && (x.buried || E.isArtifact(x)) && !free.includes(x)).length : 0; return a && hit < life && hit + food >= life ? a : null;
  }
  // One enormous turn: the next spell of a Thousand Candles chain, or nothing if it has burned out
  let spree = null;
  function light(G, p, acts) {
    const P = G.p[p], life = G.p[other(p)].life, get = n => acts.find(a => a.k === 'cast' && card(G, a.c).name === n), end = get('Thousand Candles'); if (end && 2 * P.casts >= life) return end;
    const mana = c => { const k = E.price(G, p, c); return k.generic + sum(k.need, n => n); }, have = sum(P.pool, n => n) + G.bf.filter(c => c.ctrl === p && !c.tapped && (c.buried || (def(c).mana && !(c.sick && def(c).pt)))).length, tc = P.hand.find(c => c.name === 'Thousand Candles'), hold = tc ? mana(tc) : 0, fuel = P.gy.filter(isSpell).length;
    const V = { 'Candle-Monger': 9, 'Burn the Stores': 8.6, 'Pile the Bonfire': 8.5, 'Rolling Fire': 8.4, 'Runaway Tale': 7, 'Say It All Again': fuel >= 3 && P.casts >= 3 ? 6.8 : 0, 'Half-Heard Word': 6.5, 'Spark the Thatch': 6.4, 'Sift the Silt': 6, 'Deep Soundings': 5, 'Spite Spark': 4, 'Scald the Wound': 3.8, Slagfall: 2 };
    const b = best(acts.filter(a => a.k === 'cast' && !a.refrain || a.k === 'cast' && have >= 8), a => {
      const c = card(G, a.c), n = c.name; let v = V[n] || 0; if (!v) return 0; const m = mana(c), back = n === 'Burn the Stores' ? 4 : n === 'Pile the Bonfire' ? 5 : n === 'Rolling Fire' ? P.casts + 1 : 0;
      if (back && back < m) return 0; if (n === 'Rolling Fire' && back - m < 2 && P.hand.length > 3) v = 5.5; if (n === 'Candle-Monger' && have < 5) return 0; if (!back && have - m < hold) return n === 'Runaway Tale' && have - m >= 1 ? 1 : 0; return v; });
    return b && b.v > 0 ? b.x : null;
  }
  function trySpree(G, p, n) {
    const P = G.p[p], need = c => ['Thousand Candles', 'Runaway Tale', 'Say It All Again'].includes(c.name); if (!P.hand.some(need) || lands(G, p).length < 3 || P.hand.length < 3) return false; let w = 0; const keepIt = spree;
    for (let i = 0; i < n; i++) { const M = E.branch(G, G.turn * 577 + G.oid * 17 + i * 6007, H => hide(H, p)), t = G.turn; let k = 0; hint = null; spree = { p, turn: t }; while (M.req && k++ < 260 && M.G.turn === t && M.G.step === G.step) M.answer(quick(M.G, M.req.p, M.req)); if (M.G.over && M.G.winner === p) w++; }
    spree = keepIt; hint = null; const o = other(p), hit = sum(creatures(G, o), c => Math.max(0, pt(G, c)[0])) - sum(creatures(G, p), c => pt(G, c)[1]); return w / n >= (hit >= P.life ? .15 : hit * 2 >= P.life ? .4 : .6);
  }
  let hint = null; // the target a play was chosen for

  // ---------- combat ----------
  function attack(G, p, q) {
    const o = other(p), all = q.options.map(x => find(G, x)), walls = creatures(G, o).filter(c => !c.tapped && !has(G, c, 'noblock')), pow = c => Math.max(0, pt(G, c)[0]);
    if (!walls.length) { const back = sum(creatures(G, o), pow); if (back < G.p[p].life || sum(all, pow) >= G.p[o].life) return q.options; }
    const sorted = all.slice().sort((a, b) => pow(b) - pow(a)); if (sum(sorted.slice(walls.length), pow) + sum(sorted.filter(c => has(G, c, 'flying') && !walls.some(w => has(G, w, 'flying'))).slice(0, walls.length), pow) >= G.p[o].life) return q.options;
    let out = all.filter(a => { const bl = walls.filter(w => E.canBlock(G, w, a)); if (!bl.length || a.name === 'Comet Hound') return true; const [x, y] = pt(G, a), kills = bl.filter(w => pt(G, w)[0] >= y && !(has(G, a, 'first strike') && x >= left(G, w))); if (!kills.length) return true; if (kills.some(w => left(G, w) > x)) return false; return kills.every(w => cv(G, w) >= cv(G, a) - .4) && all.length >= walls.length; });
    // Leave enough at home not to die on the way back
    const danger = () => { const home = creatures(G, p).filter(c => (!c.tapped && !out.includes(c)) || has(G, c, 'vigilance')).length, hit = creatures(G, o).map(pow).sort((a, b) => b - a).slice(home); return sum(hit, x => x) >= G.p[p].life - 1; };
    out.sort((a, b) => cv(G, a) - cv(G, b)); while (out.length && danger()) { const i = out.findIndex(c => !has(G, c, 'vigilance') && !has(G, c, 'noblock')); if (i < 0) break; out.splice(i, 1); }
    return out.map(c => c.oid);
  }
  function block(G, p, q) {
    const att = q.attackers.map(x => find(G, x)).sort((a, b) => cv(G, b) - cv(G, a)), free = q.options.map(x => ({ ...x, c: find(G, x.b) })), out = [], life = G.p[p].life; let coming = sum(att, c => Math.max(0, pt(G, c)[0]));
    const take = (a, f) => { out.push([f.b, a.oid]); free.splice(free.indexOf(f), 1); coming -= Math.max(0, pt(G, a)[0]) - (has(G, a, 'trample') ? Math.max(0, pt(G, a)[0] - left(G, f.c)) : 0); };
    for (const a of att) {
      const [x] = pt(G, a), l = left(G, a), fs = has(G, a, 'first strike'), opts = free.filter(f => f.can.includes(a.oid)).map(f => { const [bx] = pt(G, f.c), bl = left(G, f.c), bf = has(G, f.c, 'first strike'); const kills = bx >= l && !(fs && !bf && x >= bl), dies = x >= bl && !(bf && !fs && bx >= l); return { f, v: (kills ? cv(G, a) : 0) - (dies ? cv(G, f.c) - (f.c.name === 'Barrow Wight' || f.c.name === 'Bramble Child' ? 2 : 0) : 0) + x * .25 }; });
      const b = best(opts, z => z.v); if (b && b.v > .45) take(a, b.x.f);
    }
    for (const a of att) if (coming >= life && !out.some(z => z[1] === a.oid)) { const b = best(free.filter(f => f.can.includes(a.oid)), f => -cv(G, f.c)); if (b) take(a, b.x); }
    // Gang up on something big when a second blocker finishes it
    for (const a of att) { const on = out.filter(z => z[1] === a.oid).map(z => find(G, z[0])); if (on.length === 1 && pt(G, on[0])[0] < left(G, a)) { const f = free.find(z => z.can.includes(a.oid) && pt(G, z.c)[0] + pt(G, on[0])[0] >= left(G, a)); if (f && cv(G, a) > 4) take(a, f); } }
    return out;
  }

  // Kill the best set of blockers the damage can reach; anything over goes on the best one still standing.
  function split(G, q) {
    const v = q.items.map(o => cv(G, find(G, o)) + .01); let top = 0, at = -1;
    for (let m = 0; m < 1 << Math.min(q.items.length, 10); m++) { let k = 0, w = 0; q.need.forEach((x, i) => { if (m >> i & 1) { k += x; w += v[i]; } }); if (k <= q.n && w > at) { at = w; top = m; } }
    const out = q.need.map((x, i) => top >> i & 1 ? x : 0), over = q.n - sum(out, x => x), rest = v.map((x, i) => i).filter(i => !(top >> i & 1)).sort((a, b) => v[b] - v[a]);
    out[rest.length ? rest[0] : 0] += over; return out;
  }

  // ---------- other choices ----------
  function choose(G, p, q) {
    const cs = q.from.map(o => card(G, o)), low = (f, n = q.max) => cs.slice().sort((a, b) => f(a) - f(b)).slice(0, n).map(c => c.oid), P = G.p[p], o = other(p), L = lands(G, p);
    switch (q.why) {
      case 'discard': case 'bottom': { const re = P.hand.some(c => ['Long Wake', 'Disinter', 'The Dead Come Home'].includes(c.name)); return low(c => q.why === 'discard' && (re || def(c).drift) && def(c).pt && def(c).mv >= 4 ? -2 : keep(G, p, c) + (def(c).refrain && q.why === 'discard' ? -1.5 : 0)); }
      case 'shovel': case 'smuggle': return low(c => -keep(G, o, c), 1);
      case 'bury': case 'burymust': { const c = buryPick(G, p, q.min > 0, cs); return c ? [c.oid] : []; }
      case 'look': return low(c => -keep(G, p, c), 1);
      case 'sac': return low(c => worth(G, c) + (c.buried ? (L.length <= 3 ? 1.5 : 0) - (c.tapped ? spree ? 4 : .4 : 0) - (def(c).pt && def(c).mv >= 6 && P.hand.some(h => h.name === 'Long Wake') ? 5 : 0) : 0), 1);
      case 'saclands': { const it = G.stack[G.stack.length - 1], n = Math.ceil((G.p[o].life - 1) / 2); if (it.target === FACE(p) && n <= cs.length) return low(c => c.tapped ? 0 : 1, Math.max(0, n)); const t = find(G, it.target); if (t && t.ctrl === o) return low(c => c.tapped ? 0 : 1, Math.min(cs.length, Math.max(0, Math.ceil((left(G, t) - 1) / 2)))); return []; }
      case 'toll': { const s = G.stack.find(x => x.name === q.about && x.ctrl === p); return s && (def(s.card).mv >= 3 || (def(s.card).mv === 2 && L.length >= 3) || L.length >= 6) ? low(c => (c.tapped ? 0 : 1) + (def(c).rise ? 1 : 0), 1) : []; }
      case 'keep': case 'untap': { const seen = new Set(), out = []; for (const c of cs.slice().sort((a, b) => E.landColors(b).length - E.landColors(a).length || (def(b).rise ? 1 : 0) - (def(a).rise ? 1 : 0))) if (![...E.landColors(c)].every(x => seen.has(x))) { out.push(c); [...E.landColors(c)].forEach(x => seen.add(x)); } for (const c of cs) if (!out.includes(c)) out.push(c); return out.slice(0, q.min).map(c => c.oid); }
      case 'dig': case 'swap': { const b = best(cs, c => keep(G, p, c) + (c.tapped ? 1.5 : 0)); return q.why === 'swap' && !(P.hand.length && b.v > Math.min(...P.hand.map(c => keep(G, p, c))) + 1.5) ? [] : [b.x.oid]; }
      case 'plant': { const re = P.hand.some(c => c.name === 'Disinter'), have = new Set(L.flatMap(c => [...E.landColors(c)])); return low(c => -((def(c).pt && def(c).mv >= 6 ? re ? 9 : 5 : 0) + (def(c).rise ? 2 : 0) + (def(c).colors.length > 1 ? 1.5 : 0) + ([...def(c).colors].some(x => !have.has(x)) ? 1 : 0)), 1); }
      case 'turn': return watchers(G, p).length || cs.length <= P.hand.length ? q.from.slice() : [];
      case 'replant': return low(c => keep(G, p, c));
      case 'again': { const R = ['Pile the Bonfire', 'Runaway Tale', 'Rolling Fire', 'Burn the Stores', 'Half-Heard Word', 'Spark the Thatch']; return low(c => spree ? (R.indexOf(c.name) + 1 || 9) : -keep(G, p, c)); }
      case 'back': return low(c => -paper(c.name), 1);
      case 'bounce': return low(c => c.ctrl === o ? -cv(G, c) : 99).filter(x => find(G, x).ctrl === o);
    }
    return low(() => 0, q.min);
  }
  let planned = null; // the play the current hint belongs to
  function quick(G, p, q) {
    switch (q.kind) {
      case 'mulligan': { if (q.count >= 2) return true; const H = G.p[p].hand, cheap = H.filter(c => (def(c).mv <= 3 || c.name === 'Iron Congregation') && !(c.name === 'Disinter')).length; return cheap >= 2; }
      case 'priority': return planned = prio(G, p, q.actions);
      case 'target': { const h = hint; hint = null; return h && q.options.includes(h) ? h : pickTarget(G, p, q.src, q.options); }
      case 'choose': return choose(G, p, q);
      case 'damageorder': return q.items.slice().sort((a, b) => left(G, find(G, a)) - left(G, find(G, b)));
      case 'split': return split(G, q);
      case 'attack': return attack(G, p, q); case 'block': return block(G, p, q);
    }
  }

  // ---------- thinking ahead ----------
  function hide(H, p) { // forget what this player can't know
    const o = other(p), O = H.p[o], pool = [...O.hand, ...O.lib]; const names = pool.map(c => c.name); E.shuffle(H, names); pool.forEach((c, i) => { c.name = names[i]; });
    for (const c of H.bf) if (c.buried && c.ctrl === o && !c.open) { const t = O.lib.filter(x => def(x).colors === def(c).colors); if (t.length) { const x = t[Math.floor(H.rand() * t.length)]; [x.name, c.name] = [c.name, x.name]; } }
    E.shuffle(H, H.p[p].lib);
  }
  function outlook(G, p, first, seed) {
    const M = E.branch(G, seed, H => hide(H, p)), H = M.G, stop = G.turn + 2; let n = 0; const keep = [hint, planned]; hint = null;
    first(M); while (M.req && n++ < 400 && !(H.turn >= stop && H.step === 'main1')) M.answer(quick(H, M.req.p, M.req)); [hint, planned] = keep; return score(H, p);
  }
  // The target a play was chosen for has to survive until the game asks for it, one question later.
  let aim = null;
  function think(G, p, q, o) {
    const kept = aim; aim = null; const a = ponder(G, p, q, o, q.kind === 'target' && kept && kept.p === p && kept.turn === G.turn ? kept.oid : null);
    if (q.kind === 'priority' && a === planned && a.k === 'cast' && hint) aim = { p, turn: G.turn, oid: hint }; hint = null; return a;
  }
  function ponder(G, p, q, o = {}, target = null) {
    const samples = o.samples ?? 4; hint = target;
    const quiet = !G.stack.length && !G.trig.length && G.active === p && !G.p[p].pool.some(x => x);
    if (spree && spree.turn !== G.turn) spree = null;
    if (quiet && !spree && q.kind === 'priority' && (G.step === 'main1' || G.step === 'main2') && G.p[p].hand.some(c => c.name === 'Thousand Candles')) { const land = quick(G, p, q); if (land.k === 'bury') return land; if (trySpree(G, p, 10)) spree = { p, turn: G.turn }; }
    if (!samples || !quiet || (spree && spree.p === p)) return quick(G, p, q);
    const judge = (cands, run) => { if (cands.length < 2) return cands[0]; const t0 = Date.now(), tot = cands.map(() => 0); let s = 0; for (; s < samples && (s < 1 || Date.now() - t0 < (o.ms || 700)); s++) cands.forEach((c, i) => { tot[i] += outlook(G, p, M => run(M, c), G.turn * 977 + G.oid * 31 + s * 7919); }); let b = 0; tot.forEach((v, i) => { if (v / s > tot[b] / s + (i ? .05 : 0)) b = i; }); return cands[b]; };
    if (q.kind === 'priority' && (G.step === 'main1' || G.step === 'main2')) {
      const first = quick(G, p, q); if (first.k === 'bury') return first;
      const l = mainPlays(G, p, q.actions).slice(0, 6).map(x => x.a), extra = q.actions.filter(a => a.k === 'cast' && !l.some(x => card(G, x.c).name === card(G, a.c).name) && !['Instant'].includes(def(card(G, a.c)).type) && !RITUAL.includes(card(G, a.c).name)).slice(0, 2);
      const c = [first, ...[...l, ...extra].filter(a => a !== first)]; if (first.k !== 'pass') c.push({ k: 'pass' });
      const at = a => a.k === 'pass' ? a : { k: a.k, c: a.c, i: a.i, refrain: a.refrain }; return judge(c, (M, a) => M.answer(at(a)));
    }
    if (q.kind === 'attack') {
      const h = attack(G, p, q), sets = [h, [], q.options.slice()]; for (const x of q.options.slice(0, 6)) sets.push(h.includes(x) ? h.filter(y => y !== x) : [...h, x]);
      const seen = new Set(), c = sets.filter(s => { const k = s.slice().sort().join(); return seen.has(k) ? false : seen.add(k); }); return judge(c, (M, a) => M.req && M.req.kind === 'attack' && M.answer(a));
    }
    return quick(G, p, q);
  }
  E.ai = { think, quick, score, keep, cv, buryPick };
})(typeof window !== 'undefined' ? window : globalThis);
