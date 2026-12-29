// What the Old School 95 cards do (Alpha to Homelands). Like classic.js, this fills the engine's tables, card by card.
// Lich, Fastbond and Zur's Weirding change the rules themselves, so parts of them are in engine.js (gain, damage, draw, settle, landDrops).
(function (root) {
  const PM = root.PM, R = PM.RULES, { CARDS, find, isCreature, isLand, creatures, legal, plan, cost, other, subsOf, kwOf, onBf, base, card } = PM;
  const { SPELL, ABIL, ENTERS, GONE, SEES, CASTS, HALT, UPKEEP, STATE, TARGETS } = R;
  const { is, log, ref, cap, move, enter, trigger, sacrifice, draw, mill, gain, lose, damage, shuffle, search, showHand, counter, later, pay, quit, landSubs } = R;
  const type = (n, t) => CARDS[n].types.includes(t), P$ = (G, p) => G.names[p], costs = R.costs, free = { ok: () => true, *pay() { } };
  // "Draw a card at the beginning of the next turn's upkeep."
  const slow = (G, it) => later(G, { at: 'upkeep', after: G.turn, ctrl: it.ctrl, src: { name: it.name }, text: 'Draw a card', *resolve() { yield* draw(G, it.ctrl, 1); } });

  Object.assign(TARGETS, {
    artifactSpell: G => PM.spells(G).filter(s => !s.faceDown && type(s.name, 'Artifact')).map(s => s.sid),
    // Instants and Auras aimed at something of yours.
    aimedAtMine: (G, p) => PM.spells(G).filter(s => !s.faceDown && (type(s.name, 'Instant') || CARDS[s.name].subs.includes('Aura')) && [s.target, s.two, ...(s.shares || []).map(x => x[0])].some(t => typeof t === 'number' && find(G, t) && find(G, t).ctrl === p)).map(s => s.sid),
  });

  Object.assign(SPELL, {
    'Avoid Fate': { target: 'aimedAtMine', *resolve(G, it) { counter(G, it.target); } }, 'Artifact Blast': { target: 'artifactSpell', *resolve(G, it) { counter(G, it.target); } }, Deflection: SPELL.Misdirection,
    Clairvoyance: { target: 'player', *resolve(G, it) { showHand(G, +it.target[1], it); slow(G, it); } },
    'Ray of Erasure': { target: 'player', *resolve(G, it) { mill(G, +it.target[1], 1); slow(G, it); } },
    Headstone: { target: 'gyCard', *resolve(G, it) { const c = card(G, it.target); log(G, `${c.name} is exiled from ${P$(G, c.owner)}'s graveyard.`, c.owner); move(G, c, 'exile'); slow(G, it); } },
    Pyrotechnics: { target: 'any',
      *pre(G, p, c, it) {
        it.shares = []; let left = 4, t = it.target;
        for (;;) {
          const l = legal(G, 'any', p, c.name).filter(o => o !== t && !it.shares.some(s => s[0] === o)), n = !l.length ? left : left === 1 ? 1 : yield { kind: 'number', p, min: 1, max: left, prompt: `Pyrotechnics: damage to ${PM.nameOf(G, t)}`, src: c.name, about: t, why: 'share', cancel: true };
          if (n === null) return false; it.shares.push([t, n]); left -= n; if (!left) return true;
          t = l.length === 1 ? l[0] : yield { kind: 'target', p, options: l, prompt: `Pyrotechnics: who takes ${left === 1 ? 'the last damage' : `the other ${left} damage`}?`, src: c.name, why: 'more', cancel: true }; if (t === null) return false;
        }
      },
      *resolve(G, it) { const l = legal(G, 'any', it.ctrl, it.name); for (const [o, n] of it.shares) if (l.includes(o)) damage(G, { name: it.name, ctrl: it.ctrl }, o, n); } },
    Juxtapose: { target: 'player', *resolve(G, it) {
      const p = it.ctrl, q = +it.target[1]; if (p === q) return;
      const best = function* (w, f, word) { const l = G.bf.filter(c => c.ctrl === w && f(c)); if (!l.length) return null; const m = Math.max(...l.map(c => base(c).mv)), t = l.filter(c => base(c).mv === m); return t.length === 1 ? t[0] : find(G, (yield { kind: 'choose', p: w, from: t.map(c => c.oid), min: 1, max: 1, prompt: `Which ${word} changes hands?`, src: it.name, why: 'juxtapose' })[0]); };
      for (const [f, word] of [[c => isCreature(G, c), 'creature'], [c => is(c, 'Artifact'), 'artifact']]) {
        const a = yield* best(p, f, word), b = a && (yield* best(q, f, word)); if (!a || !b) { log(G, `No ${word}s change hands.`, p); continue; }
        for (const [c, w] of [[a, q], [b, p]]) { c.got = w; c.gotAt = G.oid++; c.ctrl = w; c.sick = true; if (G.combat) quit(G, c); } log(G, `${P$(G, p)} and ${P$(G, q)} trade ${ref(a)} for ${ref(b)}.`, p);
      }
    } },
    'Transmute Artifact': { *resolve(G, it) {
      const p = it.ctrl, l = G.bf.filter(c => c.ctrl === p && is(c, 'Artifact')); if (!l.length) return;
      const [o] = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'Sacrifice an artifact to find another', src: it.name, why: 'transmute' }; if (o === undefined) return;
      const s = find(G, o), had = base(s).mv; sacrifice(G, s);
      const c = yield* search(G, p, d => d.types.includes('Artifact'), 'Find an artifact', it.name, 'transmuted'); log(G, `${P$(G, p)} finds ${c ? c.name : 'nothing'}.`, p);
      if (c) { const n = base(c).mv - had, k = cost(String(Math.max(0, n))); if (n > 0 && !(plan(G, p, k) && (yield { kind: 'yesno', p, src: it.name, prompt: `Pay {${n}} to put ${c.name} onto the battlefield?`, why: 'difference' }))) move(G, c, 'gy'); else { if (n > 0) pay(G, p, k); yield* enter(G, c, p); } }
      shuffle(G, G.p[p].lib);
    } },
  });

  const forests = (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c) && landSubs(G, c).includes('Forest'));
  Object.assign(ABIL, {
    'Dark Heart of the Wood': [{ label: 'Sacrifice a Forest: gain 3 life', ok: (G, p) => forests(G, p).length > 0, ...costs({ from: forests, prompt: 'Sacrifice a Forest', why: 'bowl', then: (G, c) => sacrifice(G, c) }), *resolve(G, it) { gain(G, it.ctrl, 3); } }],
    // Any player may use it.
    "Land's Edge": [{ label: 'Discard a card: a land deals 2 damage', all: true, target: 'player', ok: (G, p) => G.p[p].hand.length > 0,
      ...costs({ from: (G, p) => G.p[p].hand, prompt: 'Discard a card. A land deals 2 damage', why: 'edge', then: (G, x, p) => { log(G, `${P$(G, p)} discards ${x.name}.`, p); R.toss(G, p, x); } }),
      *resolve(G, it) { if (it.land) damage(G, { name: it.name, ctrl: it.src.ctrl, card: it.src.zone === 'bf' ? it.src : undefined }, it.target, 2); else log(G, "It wasn't a land: no damage.", it.ctrl); } }],
    Millstone: [{ label: 'Put two cards of a library into the graveyard', mana: '2', target: 'player', skipSelf: true, ok: (G, p, c) => PM.ready(G, c), *pay(G, p, c) { R.tapIt(G, c); }, *resolve(G, it) { mill(G, +it.target[1], 2); } }],
    'Blinking Spirit': [{ label: 'Return it to your hand', ...free, *resolve(G, it) { const c = find(G, it.oid); if (c) { log(G, `Blinking Spirit returns to ${P$(G, c.owner)}'s hand.`, c.owner); move(G, c, 'hand'); } } }],
  });
  // Whether the card was a land is settled as it is discarded.
  { const a = ABIL["Land's Edge"][0], own = a.pay; a.pay = function* (G, p, c, it) { it.land = type(card(G, it.paid[0]).name, 'Land'); yield* own(G, p, c, it); }; }

  // ---------- permanents ----------
  STATE["Land's Edge"] = STATE['The Abyss'];
  HALT.Moat = (G, o, c) => !kwOf(G, c).includes('flying');
  SEES['Ankh of Mishra'] = (G, o, c) => { if (!isLand(c) && !type(c.name, 'Land')) return; const p = c.ctrl; trigger(G, o.ctrl, o, `2 damage to ${P$(G, p)}`, { *resolve() { damage(G, { name: o.name, ctrl: o.ctrl }, 'p' + p, 2); } }); };
  CASTS['Mystic Remora'] = (G, c, it) => { if (it.ctrl === c.ctrl || !it.faceDown && type(it.name, 'Creature') || it.faceDown) return; const p = c.ctrl, q = it.ctrl, k = cost('4');
    trigger(G, p, c, `You may draw a card unless ${P$(G, q)} pays {4}`, { *resolve() {
      if (plan(G, q, k) && (yield { kind: 'yesno', p: q, src: 'Mystic Remora', prompt: `Pay {4} to keep ${P$(G, p)} from drawing a card?`, why: 'remora' })) { pay(G, q, k); return log(G, `${P$(G, q)} pays {4}.`, q); }
      if (yield { kind: 'yesno', p, src: 'Mystic Remora', prompt: 'Draw a card?', why: 'draw' }) yield* draw(G, p, 1); } }); };
  UPKEEP['Mystic Remora'] = ['Cumulative upkeep: pay {1} for each age counter', function* (G, p, c) { c.counters++; const n = c.counters, k = cost(String(n)); if (plan(G, p, k) && (yield { kind: 'yesno', p, src: c.name, prompt: `Pay {${n}} to keep Mystic Remora?`, why: 'fish', about: c.oid })) { pay(G, p, k); log(G, `${P$(G, p)} pays {${n}} for Mystic Remora.`, p); } else sacrifice(G, c); }];

  // Lich. gain, damage and settle in engine.js do the rest.
  ENTERS.Lich = function* (G, c, p) { const n = G.p[p].life; if (n > 0) { lose(G, p, n); log(G, `${P$(G, p)} loses ${n} life to become a Lich.`, p); } };
  GONE.Lich = (G, p, c) => trigger(G, p, c, `${P$(G, p)} loses the game`, { *resolve() { G.p[p].out = `${P$(G, p)}'s Lich went to the graveyard.`; } });
})(typeof window !== 'undefined' ? window : globalThis);
