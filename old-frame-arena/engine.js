// Rules engine. The whole game is one generator: it yields a question ({kind, p, ...}) whenever a
// player must decide, and is resumed with the answer. Same seed + same answers = same game, which is
// how undo, saving and the tests work.
(function (root) {
  const { CARDS, parseCost } = root.PM;
  const other = p => 1 - p;
  const COLORS = 'WUBRGC';

  // ---------- characteristics ----------
  const FACE_DOWN = { name: 'Face-down creature', types: ['Creature'], subs: [], kw: [], colors: '', mv: 0, pt: [2, 2], text: 'A face-down 2/2 creature.', cost: '' };
  const base = c => c.faceDown ? FACE_DOWN : CARDS[c.name];
  const is = (c, t) => base(c).types.includes(t) || t === 'Enchantment' && c.real === 'Copy Artifact' || !!c.ape && (t === 'Creature' || t === 'Artifact' && !!c.ape.artifact);
  const find = (G, oid) => G.bf.find(c => c.oid === oid);
  const animated = (G, c) => c.zone === 'bf' && !c.faceDown && CARDS[c.name].types.includes('Enchantment') && !CARDS[c.name].subs.includes('Aura') && G.bf.some(o => o !== c && !o.faceDown && o.name === 'Opalescence');
  // Living Plane: every land is a 1/1 creature as well.
  const alivePlane = (G, c) => !!G.old && c.zone === 'bf' && !c.faceDown && CARDS[c.name].types.includes('Land') && G.bf.some(o => o.name === 'Living Plane' && !o.faceDown);
  // Keranos and his kin are creatures only while their controller's mana symbols are many enough.
  const symbols = (G, p, inks) => G.bf.reduce((n, c) => c.ctrl !== p || c.faceDown ? n : n + (CARDS[c.name].show || parseCost(CARDS[c.name].cost)).filter(s => [...inks].some(i => s.split('/').includes(i))).length, 0);
  const DORMANT = {}, asleep = (G, c) => !!G.cl && c.zone === 'bf' && !c.faceDown && !!DORMANT[c.name] && DORMANT[c.name](G, c);
  const isCreature = (G, c) => is(c, 'Creature') && !asleep(G, c) || animated(G, c) || alivePlane(G, c);
  // Humility: creatures have no abilities. Anything a land or artifact became afterwards stays.
  const humble = (G, c) => { if (!isCreature(G, c)) return false; let h = 0; for (const o of G.bf) if (o.name === 'Humility' && !o.faceDown) h = Math.max(h, o.oid); return h > 0 && !(c.ape && c.ape.stamp > h); };
  // Permanents with this name whose text counts.
  const onBf = (G, name) => G.bf.filter(c => !c.faceDown && c.name === name && !humble(G, c));
  const CHANGELING = ['Mistform Ultimus'];
  // Creature types, colours and keywords as they are right now.
  const kind = c => { const l = c.faceDown ? [] : c.ape ? c.ape.subs : is(c, 'Creature') ? CARDS[c.name].subs : []; return c.kin ? [...l, ...c.kin] : l; };
  // Dralnu's Crusade: Goblins are black, and Zombies as well.
  const crusading = (G, c) => !!G.cl && kind(c).includes('Goblin') && onBf(G, "Dralnu's Crusade").length > 0;
  const subsOf = (G, c) => { const l = kind(c); return crusading(G, c) && !l.includes('Zombie') ? [...l, 'Zombie'] : l; };
  const isGoblin = (G, c) => subsOf(G, c).includes('Goblin');
  const colorsOf = (G, c) => c.ink || (crusading(G, c) ? 'B' : c.ape ? c.ape.colors : base(c).colors);
  // Blood Moon makes every nonbasic land a Mountain and nothing else.
  const MOON = ['Mountain'], moon = G => !!G.old && G.bf.some(o => o.name === 'Blood Moon' && !o.faceDown);
  // Evil Presence makes the land it is on a Swamp and nothing else. Of it and Blood Moon, the newer one counts.
  const BOG = ['Swamp'], SEA = ['Island'], newest = (G, f) => G.bf.reduce((m, o) => !o.faceDown && f(o) ? Math.max(m, o.oid) : m, 0);
  // Spreading Seas does the same with an Island.
  const ownSubs = (G, c) => { const l = CARDS[c.name].subs; const bog = G.old ? newest(G, o => (o.name === 'Evil Presence' || o.name === 'Spreading Seas') && o.on === c.oid) : 0, wet = () => find(G, bog).name === 'Spreading Seas' ? SEA : BOG; if (bog && bog > newest(G, o => o.name === 'Blood Moon')) return wet(); if (!CARDS[c.name].types.includes('Basic') && moon(G)) return MOON; if (bog) return wet(); return G.shift && l.includes(G.shift[0]) ? [G.shift[1]] : l; };
  // Urborg, Tomb of Yawgmoth makes every land a Swamp as well, which takes nothing away.
  const mired = (G, c) => !!G.cl && G.bf.some(o => o.name === 'Urborg, Tomb of Yawgmoth' && !o.faceDown && !moon(G) && ownSubs(G, o) === CARDS[o.name].subs && !G.bf.some(a => a.on === c.oid && a.oid > o.oid && (a.name === 'Evil Presence' || a.name === 'Spreading Seas')));
  const landSubs = (G, c) => { const l = ownSubs(G, c); return !l.includes('Swamp') && mired(G, c) ? [...l, 'Swamp'] : l; };
  const threshold = (G, p) => G.p[p].gy.length >= 7;
  const controls = (G, p, sub) => G.bf.some(c => c.ctrl === p && isLand(c) && landSubs(G, c).includes(sub));
  // Bonuses that some permanents give to others: [keywords, power, toughness].
  const LORD = {
    'Goblin Warchief': (G, o, c) => o.ctrl === c.ctrl && isGoblin(G, c) && [['haste'], 0, 0],
    'Goblin King': (G, o, c) => o !== c && isGoblin(G, c) && [['mountainwalk'], 1, 1],
    'Sterling Grove': (G, o, c) => o !== c && o.ctrl === c.ctrl && is(c, 'Enchantment') && [['shroud'], 0, 0],
    'Engineered Plague': (G, o, c) => subsOf(G, c).includes(o.named) && [[], -1, -1],
  };
  // Incarnations work from the graveyard: [land type they need, keyword].
  const INCARNATION = { Anger: ['Mountain', 'haste'], Wonder: ['Island', 'flying'], Filth: ['Swamp', 'swampwalk'], Brawn: ['Forest', 'trample'] };
  const lords = G => G.bf.filter(o => !o.faceDown && LORD[o.name] && !humble(G, o));
  function kwOf(G, c) {
    const h = humble(G, c), k = h ? [] : c.ape && !is({ ...c, ape: null }, 'Creature') ? [] : base(c).kw.slice();
    if (c.ape) k.push(...c.ape.kw);
    for (const o of lords(G)) { const b = LORD[o.name](G, o, c); if (b) k.push(...b[0]); }
    if (isCreature(G, c)) for (const x of G.p[c.ctrl].gy) { const n = INCARNATION[x.name]; if (n && controls(G, c.ctrl, n[0])) k.push(n[1]); }
    if (c.gain) k.push(...c.gain); if (c.vow) k.push('forestwalk'); if (!h && GAINS[c.name] && !c.faceDown) k.push(...GAINS[c.name](G, c)); for (const a of G.bf) if (a.on === c.oid && WEARS[a.name]) k.push(...WEARS[a.name]);
    if (G.cl && k.includes('infect') && onBf(G, 'Melira, Sylvok Outcast').some(o => o.ctrl !== c.ctrl)) return k.filter(x => x !== 'infect' && !(c.lost || []).includes(x));
    return c.lost ? k.filter(x => !c.lost.includes(x)) : k;
  }
  // Keywords that depend on the table, and those an Aura gives.
  const GAINS = {}, WEARS = {};
  // Power and toughness that depend on the table.
  const SIZE = {
    Terravore: G => { const n = G.p.reduce((n, P) => n + P.gy.filter(x => CARDS[x.name].types.includes('Land')).length, 0); return [n, n]; },
  };
  const BONUS = {
    'Phantom Nishoba': (G, c) => [c.counters, c.counters],
    'Nimble Mongoose': (G, c) => threshold(G, c.ctrl) ? [2, 2] : [0, 0],
    Werebear: (G, c) => threshold(G, c.ctrl) ? [3, 3] : [0, 0],
  };
  function pt(G, c) {
    if (!isCreature(G, c)) return null;
    const h = humble(G, c); let [p, t] = c.ape ? c.ape.pt : is(c, 'Creature') ? base(c).pt : isLand(c) ? [1, 1] : [base(c).mv, base(c).mv];
    if (!c.faceDown && !c.ape && !h && SIZE[c.name]) [p, t] = SIZE[c.name](G, c);
    if (h && !(animated(G, c) && onBf(G, 'Opalescence').concat(G.bf.filter(o => o.name === 'Opalescence')).some(o => o.oid > Math.max(...G.bf.filter(x => x.name === 'Humility').map(x => x.oid))))) p = t = 1;
    const add = b => { if (b) { p += b[0]; t += b[1]; } };
    if (!c.faceDown && !h && BONUS[c.name]) add(BONUS[c.name](G, c)); else if (h && G.v >= 10 && !c.faceDown && c.name === 'Phantom Nishoba') add([c.counters || 0, c.counters || 0]); // counters outlast Humility
    for (const o of lords(G)) { const b = LORD[o.name](G, o, c); if (b) add([b[1], b[2]]); }
    for (const a of G.bf) if (a.on === c.oid && WEAR[a.name]) add(WEAR[a.name](G, a, c));
    add(c.plus); for (const w of c.wilt || []) add([w.p, w.t]); p += c.boost || 0; t += c.tough || 0; if (c.twist) [p, t] = [t, p];
    return [p, t];
  }
  // What an Aura gives the creature it is on: [power, toughness].
  const WEAR = {};
  // Can this permanent use an ability with {T} in its cost?
  const ready = (G, c) => !c.tapped && !(isCreature(G, c) && c.sick && !kwOf(G, c).includes('haste'));
  const able = (G, c) => G.v >= 7 ? ready(G, c) : !c.tapped;
  // A nonbasic land under Blood Moon, wherever it is.
  const blank = (G, c) => !c.faceDown && CARDS[c.name].types.includes('Land') && !CARDS[c.name].types.includes('Basic') && moon(G);
  const muted = (G, c) => isCreature(G, c) && (onBf(G, 'Cursed Totem').length > 0 || humble(G, c) || !!G.cl && onBf(G, 'Linvala, Keeper of Silence').some(o => o.ctrl !== c.ctrl)) || isLand(c) && ownSubs(G, c) !== CARDS[c.name].subs;
  // Null Rod and Stony Silence.
  const rodded = G => onBf(G, 'Null Rod').length > 0 || onBf(G, 'Stony Silence').length > 0;
  const confined = (G, p) => onBf(G, 'Solitary Confinement').some(c => c.ctrl === p);
  const creatures = (G, p) => G.bf.filter(c => isCreature(G, c) && (p === undefined || c.ctrl === p));
  const isLand = c => !c.faceDown && CARDS[c.name].types.includes('Land');
  const isBasic = c => CARDS[c.name].types.includes('Basic');
  const isPerm = n => !['Instant', 'Sorcery'].some(t => CARDS[n].types.includes(t));

  // ---------- log and zones ----------
  const log = (G, text, p) => { G.log.push({ text, p, turn: G.turn }); };
  const shuffle = (G, a) => { for (const c of a) c.known = false; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(G.rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } };
  const ref = c => c.faceDown ? 'a face-down creature' : c.name;

  function leave(G, c) {
    const l = c.zone === 'bf' ? G.bf : c.zone === 'stack' ? null : G.p[c.owner][c.zone];
    if (l) { const i = l.indexOf(c); if (i >= 0) l.splice(i, 1); }
    if (c.zone === 'bf' && !c.faceDown && LEAVE[c.name] && !humble(G, { ...c, zone: 'bf' })) LEAVE[c.name](G, c);
  }
  // What happens when a permanent leaves the battlefield.
  const LEAVE = {
    'Mesmeric Fiend'(G, c) {
      const link = c.link;
      trigger(G, c.ctrl, c, 'Return the card exiled with Mesmeric Fiend', { *resolve() { for (const o of link.cards) if (o.c.zone === 'exile' && o.c.oid === o.oid) { move(G, o.c, 'hand'); log(G, `${o.c.name} returns to ${G.names[o.c.owner]}'s hand.`, o.c.owner); } } });
    },
    'Parallax Wave'(G, c) {
      const link = c.link;
      trigger(G, c.ctrl, c, 'Return the cards exiled with Parallax Wave', { ltb: 1, *resolve() {
        const back = link.cards.filter(o => o.c.zone === 'exile' && o.c.oid === o.oid).map(o => o.c);
        for (const x of back) { log(G, `${x.name} returns from Parallax Wave.`, x.owner); yield* enter(G, x, x.owner); }
      } });
    },
  };
  const CLEAN = { tapped: false, damage: 0, faceDown: false, named: null, counters: 0, link: null, sick: false, ape: null, boost: 0, tough: 0, plus: null, ink: null, gain: null, used: null, regen: 0, noRegen: false, on: null, echo: false, held: false, away: false, guard: '', lent: 0, meal: null, pinned: false, full: false, x: 0, known: false, maze: false, vow: null, lost: null, hold: 0, holdAt: 0, jail: 0, bled: null, got: null, borrow: null, numb: false, stiff: 0, aegis: 0, puffs: 0, ghost: false, grip: 0, gripAt: 0, gripBy: 0, fresh: false, veil: false, gotAt: 0, kin: null, twist: false, safe: 0, aimed: 0, doom: false, ash: false, grips: null, haunt: null, fate: 0, quick: false, wilt: null, brand: null, phantasm: false, risen: false };
  // wilt: -X/-Y until a player's next turn. brand: who burns its controller if it dies this turn (Searing Blood). phantasm: a Phantasmal Image's copy. risen: it came from its owner's graveyard.
  // kin: creature types it was given (Olivia Voldaren). twist: power and toughness switched this turn. safe: 1 or 2 for each player whose opponents can't target it this turn. aimed: the turn it was last a target (Kira). doom: hurt by deathtouch. ash: exiled if it would die this turn. grips: creatures Olivia keeps. haunt: cards haunting it. fate: fate counters.
  // got: who it entered under, or who took it for good (since gotAt), where that isn't its owner. borrow: who has it until the turn ends. numb: Deep Spawn skips an untap. stiff: paralyzation counters. aegis: damage to be prevented this turn. puffs: how often Dragon Whelp breathed this turn.  fresh: it began the turn untapped. veil: set aside face down by Necropotence.
  // ghost: unearthed, so it is exiled when it would leave. grip: the creature a Sower of Temptation keeps, since when and for whom.
  // maze: no combat damage to or from it this turn. vow: players whose Erhnam Djinn gave it forestwalk. lost: keywords it lost this turn. hold: the creature a tapped Preacher keeps. jail: the Oubliette it is in. bled: what damaged it this turn.
  // c.known: the other player knows this card in its owner's hand (or on top of the library). For showing only, never for the rules.
  // Yawgmoth's Will, for the rest of the turn: the graveyard can be played from, and nothing more goes there.
  const willed = (G, p) => !!G.turn && G.p[p].will === G.turn;
  // When a card leaves a hand unseen, one of each known name could be the one that left, so one of each is unknown again.
  function blur(G, p, had, name, may = () => true) { const l = G.p[p].hand.filter(c => c.known && may(c)); for (const n of new Set(l.map(c => c.name))) if (!had || n !== name) l.find(c => c.name === n).known = false; }
  function move(G, c, zone, where) {
    if (c.zone === 'bf') G.p[c.ctrl].left = G.turn;
    if (zone === 'gy' && G.cl && onBf(G, 'Rest in Peace').length) { zone = 'exile'; where = undefined; }
    if (zone === 'gy' && !c.token && (willed(G, c.owner) || G.cl && onBf(G, 'Leyline of the Void').some(o => o.ctrl !== c.owner))) { zone = 'exile'; where = undefined; }
    // Exiled instead of dying: an unearthed creature, or one that Anger of the Gods burned.
    if (G.v >= 7 && c.zone === 'bf' && (c.ghost && zone !== 'exile' || c.ash && zone === 'gy')) { zone = 'exile'; where = undefined; }
    const from = c.zone, by = c.ctrl, was = c.name, had = c.known, died = from === 'bf' && zone === 'gy' && isCreature(G, c), quiet = c.faceDown || from === 'bf' && humble(G, c), old = died && { oid: c.oid, name: was, pt: pt(G, c), subs: subsOf(G, c), colors: colorsOf(G, c), bled: c.bled, plus: c.plus, brand: c.brand, haunt: c.haunt, link: c.link, kw: G.cl ? kwOf(G, c) : [] };
    if (from === 'bf' && (c.ghost && zone !== 'exile' || c.ash && zone === 'gy')) { zone = 'exile'; where = undefined; } // an unearthed creature
    if (from === 'bf') for (const it of [...G.trig, ...G.stack]) if (it.eye === c.oid) it.pow = (pt(G, c) || [0])[0]; // its power as it left, for a trigger that waits
    leave(G, c);
    if (from === 'bf' && G.combat) quit(G, c);
    if (c.token) { c.zone = 'gone'; if (died) onDeath(G, c, by, old, quiet); return c; }
    Object.assign(c, CLEAN, { zone, oid: G.oid++, ctrl: c.owner }); if (c.real) { c.name = c.real; c.real = null; }
    if (zone === 'gy') G.p[c.owner].dumped = (G.p[c.owner].dumped || 0) + 1;
    if (zone === 'gy' && BURIED[c.name]) BURIED[c.name](G, c);
    if (from === 'lib' && zone === 'gy' && c.name === "Gaea's Blessing") trigger(G, c.owner, c, 'Shuffle your graveyard into your library', { *resolve() { const P = G.p[c.owner]; while (P.gy.length) move(G, P.gy[0], 'lib'); shuffle(G, P.lib); log(G, `${G.names[c.owner]} shuffles their graveyard into their library.`, c.owner); } });
    if (from === 'lib' && zone === 'gy' && MILLED[c.name]) MILLED[c.name](G, c);
    if (zone === 'hand' && from !== 'lib') c.known = true; if (from === 'hand' && zone === 'lib') blur(G, c.owner, had, c.name, x => !G.maybe || G.maybe.includes(x.oid));
    if (zone !== 'stack') { const l = G.p[c.owner][zone]; where === 'bottom' ? l.push(c) : zone === 'lib' ? l.unshift(c) : l.push(c); }
    if (died) onDeath(G, c, by, old, quiet); else if (from === 'bf' && zone === 'gy' && GONE[was] && !quiet) GONE[was](G, by, c);
    if (from === 'gy' || zone === 'gy') mimic(G);
    if (zone === 'gy') {
      if (CARDS[c.name].colors.includes('B')) for (const o of onBf(G, 'Compost')) if (o.ctrl !== c.owner) trigger(G, o.ctrl, o, 'You may draw a card', { *resolve() { if (yield { kind: 'yesno', p: o.ctrl, src: o.name, prompt: 'Draw a card?', why: 'draw' }) yield* draw(G, o.ctrl, 1); } });
      if (from === 'bf' && CARDS[c.name].types.includes('Land') && G.now && G.now.ctrl !== c.owner) for (const o of onBf(G, 'Sacred Ground')) if (o.ctrl === c.owner) { const oid = c.oid; trigger(G, o.ctrl, o, `Return ${c.name} to the battlefield`, { *resolve() { if (c.zone === 'gy' && c.oid === oid) yield* enter(G, c, c.owner); } }); }
    }
    return c;
  }
  // Cards that do something when they go from library to graveyard.
  const MILLED = {}, BURIED = {}; // BURIED: from anywhere
  // Volrath's Shapeshifter is a copy of the creature card on top of its controller's graveyard.
  function mimic(G) {
    for (const c of G.bf) if (!c.faceDown && (c.real === "Volrath's Shapeshifter" || c.name === "Volrath's Shapeshifter")) {
      const g = G.p[c.ctrl].gy, t = g[g.length - 1], n = t && CARDS[t.name].types.includes('Creature') ? t.name : "Volrath's Shapeshifter";
      if (n !== c.name) { c.real = "Volrath's Shapeshifter"; c.name = n; if (n !== c.real) log(G, `Volrath's Shapeshifter is now ${n}.`, c.ctrl); else c.real = null; }
    }
  }
  const quit = (G, c) => { G.combat.att = G.combat.att.filter(x => x.a !== c.oid); for (const x of G.combat.att) x.by = x.by.filter(o => o !== c.oid); };
  // When a creature dies: what it does itself, and what others do. GONE: any permanent put into a graveyard from the battlefield.
  const DIES = { Gamekeeper(G, by, c) { const oid = c.oid; trigger(G, by, c, 'You may exile it to reveal cards until you find a creature', { *resolve() { yield* gamekeeper(G, by, c, oid); } }); } };
  const MOURN = { 'Goblin Sharpshooter'(G, o) { const oid = o.oid; trigger(G, o.ctrl, o, 'Untap Goblin Sharpshooter', { *resolve() { const x = find(G, oid); if (x) x.tapped = false; } }); } }, GONE = {};
  // Cards in a graveyard that watch creatures die.
  const WAKES = {};
  function onDeath(G, c, by, old, quiet) {
    G.dead = (G.dead || 0) + 1; if (!c.token) G.p[c.owner].fell = (G.p[c.owner].fell || 0) + 1;
    if (!quiet && DIES[old.name]) DIES[old.name](G, by, c, old); if (!quiet && GONE[old.name]) GONE[old.name](G, by, c, old);
    // Persist: back with a -1/-1 counter, unless it had one.
    if (!quiet && !c.token && old.kw.includes('persist') && !(old.plus && old.plus[0] < 0)) { const oid = c.oid; trigger(G, by, c, 'Persist: return it with a -1/-1 counter', { *resolve() { if (c.zone !== 'gy' || c.oid !== oid) return; log(G, `${c.name} persists.`, c.owner); yield* enter(G, c, c.owner); if (c.zone === 'bf') shrink(G, c, 1); } }); }
    for (const h of old.haunt || []) HAUNTS(G, h);
    for (const b of old.brand || []) trigger(G, b, { name: 'Searing Blood' }, `3 damage to ${G.names[by]}`, { *resolve() { damage(G, { name: 'Searing Blood', ctrl: b }, 'p' + by, 3); } });
    for (const o of G.bf) if (!o.faceDown && MOURN[o.name] && !humble(G, o)) MOURN[o.name](G, o, c, old, by);
    if (G.cl) for (const P of G.p) for (const o of P.gy) if (WAKES[o.name]) WAKES[o.name](G, o, c);
  }
  function* gamekeeper(G, p, c, oid) {
    if (c.zone !== 'gy' || c.oid !== oid) return log(G, 'Gamekeeper is no longer in the graveyard.', p);
    if (!(yield { kind: 'yesno', p, src: c.name, prompt: 'Exile Gamekeeper to reveal cards until you find a creature?' })) return;
    move(G, c, 'exile'); const L = G.p[p].lib, seen = []; let hit = null;
    for (const x of L) { if (CARDS[x.name].types.includes('Creature')) { hit = x; break; } seen.push(x); }
    log(G, `${G.names[p]} reveals ${[...seen, hit].filter(Boolean).map(x => x.name).join(', ') || 'nothing'}.`, p);
    if (hit) yield* enter(G, hit, p); for (const x of seen) move(G, x, 'gy');
  }
  // -1/-1 counters, which cancel out +1/+1 counters.
  function shrink(G, c, n) { if (!c || n <= 0) return; if (onBf(G, 'Melira, Sylvok Outcast').some(o => o.ctrl === c.ctrl)) return log(G, `Melira keeps -1/-1 counters off ${ref(c)}.`, c.ctrl); c.plus = [(c.plus ? c.plus[0] : 0) - n, (c.plus ? c.plus[1] : 0) - n]; }
  function poison(G, p, n) { if (onBf(G, 'Melira, Sylvok Outcast').some(o => o.ctrl === p)) return log(G, `Melira keeps poison from ${G.names[p]}.`, p); const P = G.p[p]; P.poison = (P.poison || 0) + n; G.fx.push({ t: 'poison', p, n }); log(G, `${G.names[p]} gets ${n} poison counter${n > 1 ? 's' : ''} (${P.poison} of 10).`, p); }
  // Orzhov Pontiff's haunt; rules in modern.js.
  const HAUNTED = {}, HAUNTS = (G, h) => { if (h.c.zone === 'exile' && h.c.oid === h.oid && HAUNTED[h.c.name]) HAUNTED[h.c.name](G, h.c); };
  function token(G, p, name) { const c = { id: 't' + G.oid, name, owner: p, token: true, zone: 'bf', ...CLEAN, oid: G.oid++, ctrl: p, sick: true }; G.bf.push(c); seen(G, c); return c; }
  // Choices made as a permanent enters; a result of false means it goes to the graveyard instead.
  const ENTERS = {
    *'Mox Diamond'(G, c, p) {
      const l = G.p[p].hand.filter(x => x !== c && CARDS[x.name].types.includes('Land'));
      const [o] = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Discard a land card, or Mox Diamond goes to the graveyard', src: c.name, why: 'mox' } : [];
      if (o === undefined) { log(G, 'Mox Diamond goes to the graveyard.', p); return false; }
      const x = l.find(y => y.oid === o); log(G, `${G.names[p]} discards ${x.name}.`, p); toss(G, p, x);
    },
    *'Engineered Plague'(G, c, p) { return { named: yield { kind: 'name', p, src: c.name, prompt: 'Engineered Plague: choose a creature type', types: PM_TYPES() } }; },
    *'Meddling Mage'(G, c, p) { return { named: yield { kind: 'name', p, src: c.name, prompt: 'Meddling Mage: choose a nonland card name', nonland: true } }; },
  };
  // What an Aura may be put on; every other Aura here goes on a land.
  const AURA = {};
  // put: an Aura put onto the battlefield targets nothing, so shroud doesn't stop it. Protection still does.
  const hosts = (G, n, p, put) => { if (!put || G.v < 8) return (AURA[n] || (G => G.bf.filter(isLand)))(G, p); G.untold = true; try { return (AURA[n] || (G => G.bf.filter(isLand)))(G, p); } finally { delete G.untold; } };
  // Grafdigger's Cage: creature cards stay in graveyards and libraries.
  const caged = (G, c) => !!G.cl && (c.zone === 'gy' || c.zone === 'lib') && CARDS[c.name].types.includes('Creature') && onBf(G, "Grafdigger's Cage").length > 0;
  function* enter(G, c, ctrl, { faceDown, tapped, on, kicked, x, haste } = {}) {
    const data = CARDS[c.name]; let set = {};
    if (caged(G, c)) return void log(G, `${c.name} can't leave the ${c.zone === 'gy' ? 'graveyard' : 'library'}: Grafdigger's Cage.`, c.owner);
    // Blood Moon and Humility count before a permanent enters: it has no text that says how it does.
    const dull = G.v >= 7 && !faceDown && (blank(G, c) || humble(G, { ...c, ...CLEAN, zone: 'bf', ctrl }));
    if (!faceDown && !dull && ENTERS[c.name]) { const a = yield* ENTERS[c.name](G, c, ctrl, tapped); if (a === false) { if (c.zone !== 'gy') move(G, c, 'gy'); return; } set = a || {}; }
    if (!faceDown && data.subs.includes('Aura') && !on) {
      const l = hosts(G, c.name, ctrl, true); if (!l.length) { if (G.v >= 9 ? c.zone === 'stack' : c.zone !== 'gy') move(G, c, 'gy'); else if (G.v >= 9) log(G, `${c.name} stays where it is: there is nothing to put it on.`, ctrl); return; }
      on = l.length === 1 ? l[0].oid : (yield { kind: 'choose', p: ctrl, from: l.map(x => x.oid), min: 1, max: 1, prompt: `Choose ${l[0].zone === 'gy' ? 'a creature card' : isLand(l[0]) ? 'a land' : 'a creature'} for ${c.name}`, src: c.name, why: 'aura' })[0];
    }
    const wasGy = c.zone === 'gy', wasCast = c.zone === 'stack' && c.from; c.from = null; leave(G, c);
    const slow = !faceDown && (data.types.includes('Artifact') || data.types.includes('Land')) && onBf(G, 'Root Maze').length > 0;
    Object.assign(c, CLEAN, { zone: 'bf', oid: G.oid++, ctrl, got: ctrl === c.owner ? null : ctrl, tapped: !!tapped || slow || (!faceDown && !dull && !!data.tapped), faceDown: !!faceDown, named: null, sick: true, on: on || null, x: x || 0 }, set);
    if (haste) c.gain = ['haste'];
    if (!faceDown) setUp(c, dull); c.risen = wasGy || wasCast === 'flash'; swell(G, c);
    G.bf.push(c); if (wasGy) mimic(G); if (c.name === "Volrath's Shapeshifter") mimic(G);
    arrive(G, c, ctrl, kicked, faceDown); seen(G, c);
  }
  // What a permanent does as it enters.
  function arrive(G, c, ctrl, kicked, faceDown) {
    if (!faceDown && ETB[c.name] && !humble(G, c) && !(G.v >= 7 && blank(G, c))) for (const [text, target, resolve, when, always] of Array.isArray(ETB[c.name][0]) ? ETB[c.name] : [ETB[c.name]]) if (!when || when(G, c, kicked)) trigger(G, ctrl, c, text, { target, oid: c.oid, link: c.link, kicked, resolve, always });
  }
  // A token that is a copy of another permanent.
  function clone(G, p, o) { const c = { id: 't' + G.oid, name: o.name, owner: p, token: true, zone: 'bf', ...CLEAN, oid: G.oid++, ctrl: p, sick: true }; setUp(c, G.v >= 7 && humble(G, c)); if (o.phantasm) { c.phantasm = true; c.kin = o.kin; } swell(G, c); G.bf.push(c); arrive(G, c, p); seen(G, c); return c; }
  // +1/+1 counters: Hardened Scales adds one for each copy, and SWELLS lists what watches them being put on something.
  const SWELLS = {}, scales = (G, c) => G.cl && isCreature(G, { ...c, zone: 'bf' }) ? onBf(G, 'Hardened Scales').filter(o => o.ctrl === c.ctrl).length : 0;
  const swelled = (G, c) => { if (G.cl) for (const o of G.bf) if (SWELLS[o.name] && !o.faceDown) SWELLS[o.name](G, o, c); };
  function swell(G, c) { if (!c.plus || c.plus[0] <= 0) return; const n = scales(G, c); c.plus = [c.plus[0] + n, c.plus[1] + n]; swelled(G, c); }
  function grow(G, c, n = 1) { if (!c) return; if (n > 0) n += scales(G, c); c.plus = [(c.plus ? c.plus[0] : 0) + n, (c.plus ? c.plus[1] : 0) + n]; if (n > 0) swelled(G, c); }
  // Permanents that watch others enter.
  const SEES = {}, JOINS = {}; // JOINS: from a graveyard
  // G.wave: permanents entering together, which all see each other.
  function seen(G, c) { if (G.wave) return void G.wave.push(c); if (isLand(c)) G.p[c.ctrl].landed = G.turn;
    if (isCreature(G, c) && base(c).mv >= 6) for (const P of G.p) for (const a of P.gy) if (a.name === 'Dragon Breath') { const oid = a.oid, on = c.oid; trigger(G, a.owner, a, `You may return it attached to ${ref(c)}`, { *resolve() { if (a.zone === 'gy' && a.oid === oid && find(G, on) && (yield { kind: 'yesno', p: a.owner, src: a.name, prompt: `Return Dragon Breath attached to ${ref(find(G, on))}?`, why: 'breath' })) yield* enter(G, a, a.owner, { on }); } }); }
    if (G.cl) for (const P of G.p) for (const a of P.gy.slice()) if (JOINS[a.name]) JOINS[a.name](G, a, c);
    for (const o of G.bf) if (!o.faceDown && SEES[o.name] && !humble(G, o)) SEES[o.name](G, o, c); }
  // Counters and links a permanent starts with.
  const START = { 'Phantom Nishoba': c => { c.counters = 7; }, 'Parallax Wave': c => { c.link = { cards: [] }; }, 'Parallax Tide': c => { c.link = { cards: [] }; }, 'Mesmeric Fiend': c => { c.link = { cards: [] }; } };
  // dull: Humility or Blood Moon took the text that gives it counters.
  const setUp = (c, dull) => { const d = CARDS[c.name]; if (d.fade) c.counters = d.fade; if (d.mine) c.counters = d.mine; if (d.echo) c.echo = true; if (d.loyalty) c.counters = d.loyalty; if (START[c.name]) START[c.name](c); if (dull) { c.counters = 0; c.plus = null; } };
  const PM_TYPES = () => [...new Set(Object.values(CARDS).filter(c => c.types.includes('Creature')).flatMap(c => c.subs))].sort();
  const toGrave = (G, c) => move(G, c, 'gy');
  // Cards that do something when an opponent's spell or ability makes you discard them.
  const TOSSED = {};
  // Necropotence exiles what its controller discards. Cards discarded together make one trigger.
  function banish(G, p, o, c) { const last = G.trig[G.trig.length - 1], x = { c, oid: c.oid }; if (last && last.banish && last.src === o) { last.banish.push(x); return; } trigger(G, p, o, 'Exile what you discarded', { banish: [x], *resolve(G, it) { for (const y of it.banish) if (y.c.zone === 'gy' && y.c.oid === y.oid) move(G, y.c, 'exile'); } }); }
  // Discard one card. Madness: it is exiled, and its owner may cast it for its madness cost.
  function toss(G, p, c, by) {
    if (G.now && G.now.ctrl !== p) for (const o of onBf(G, 'Spiritual Focus')) if (o.ctrl === p) trigger(G, p, o, 'Gain 2 life and you may draw a card', { *resolve() { gain(G, p, 2); if (yield { kind: 'yesno', p, src: o.name, prompt: 'Draw a card?', why: 'draw' }) yield* draw(G, p, 1); } });
    if (TOSSED[c.name] && G.now && G.now.ctrl !== p) TOSSED[c.name](G, p, c);
    if (!CARDS[c.name].madness) { move(G, c, 'gy'); if (G.old) for (const o of onBf(G, 'Necropotence')) if (o.ctrl === p) banish(G, p, o, c); return c; }
    move(G, c, 'exile'); const oid = c.oid;
    trigger(G, p, c, `Madness: cast ${c.name} or put it into your graveyard`, { *resolve() {
      if (c.zone !== 'exile' || c.oid !== oid) return; const k = CARDS[c.name].madness;
      const S = SPELL[c.name] || {}, ok = plan(G, p, spellCost(G, p, CARDS[c.name], 'mad')) && !barred(G, p, c.name) && (!S.target || legal(G, S.target, p, c.name).length);
      if (ok && (yield { kind: 'yesno', p, src: c.name, prompt: `You discarded ${c.name}${by === 'Hand size' ? ' down to seven cards' : by ? ` for ${by}` : ''}. Cast it now for its madness cost, ${k === '0' ? 'free' : k.replace(/\d+|[A-Z]/g, '{$&}')}?`, why: 'madness' }) && (yield* perform(G, p, { k: 'cast', c: oid, v: 'mad' }))) return;
      if (c.zone === 'exile') move(G, c, 'gy');
    } });
    return c;
  }
  const isSpell = it => !!it.card || !!it.copy;
  // A spell card leaving the stack: flashback cards are exiled.
  const offStack = (G, it, done) => it.card && it.card.zone === 'stack' && move(G, it.card, it.flash || it.exiles ? 'exile' : it.back && done ? 'hand' : 'gy');
  // Sigarda: opponents' spells and abilities can't make you sacrifice.
  const sheltered = (G, p) => !!G.cl && !!G.now && G.now.ctrl !== p && onBf(G, 'Sigarda, Host of Herons').some(c => c.ctrl === p);
  const steel = (G, c) => !!G.cl && kwOf(G, c).includes('indestructible');
  // SACKED: permanents that watch others being sacrificed.
  const SACKED = {};
  function sacrifice(G, c) { log(G, `${G.names[c.ctrl]} sacrifices ${ref(c)}.`, c.ctrl); if (G.v >= 7) for (const o of G.bf) if (o !== c && !o.faceDown && SACKED[o.name] && !humble(G, o)) SACKED[o.name](G, o, c); toGrave(G, c); }
  // by: the player whose spell or ability does it (Karmic Justice cares); hard: it can't be regenerated.
  function destroy(G, c, by, hard, watch) {
    if (!c || c.zone !== 'bf') return;
    if (steel(G, c)) return void (G.probe || log(G, `${cap(ref(c))} is indestructible.`, c.ctrl));
    if (G.probe) { if (!hard && !c.noRegen && !c.regen) G.probe.add(c.oid); return; }
    if (c.regen > 0 && !hard && !c.noRegen) { c.regen--; c.tapped = true; c.damage = 0; c.doom = false; if (G.combat) quit(G, c); log(G, `${cap(ref(c))} regenerates.`, c.ctrl); return; }
    const kj = by !== undefined && by !== c.ctrl && !isCreature(G, c) ? (watch || onBf(G, 'Karmic Justice')).filter(o => o.name === 'Karmic Justice' && (watch ? watch.owner.get(o) : o.ctrl) === c.ctrl) : [];
    const p = c.ctrl; log(G, `${cap(ref(c))} is destroyed.`, p); toGrave(G, c);
    for (const o of kj) trigger(G, p, o, 'You may destroy a permanent they control', { target: 'theirs', *resolve(G, it) { if (yield { kind: 'yesno', p, src: 'Karmic Justice', prompt: `Destroy ${nameOf(G, it.target)}?`, about: it.target }) destroy(G, find(G, it.target), p); } });
  }
  function destroyAll(G, list, by) { const w = onBf(G, 'Karmic Justice'); w.owner = new Map(w.map(o => [o, o.ctrl])); list = G.v >= 7 ? [...list.filter(c => c.name !== 'Pattern of Rebirth'), ...list.filter(c => c.name === 'Pattern of Rebirth')] : list.slice(); for (const c of list) destroy(G, c, by, false, w); }
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const DRAWS = {};
  // Dredge: mill that many cards and take the card back instead of drawing.
  function* dredge(G, p) {
    const P = G.p[p], l = P.gy.filter(c => CARDS[c.name].dredge && CARDS[c.name].dredge <= P.lib.length); if (!l.length) return false;
    const [o] = yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: 'You would draw a card. Dredge one of these instead, or draw', src: 'Dredge', why: 'dredge' }, c = l.find(x => x.oid === o); if (!c) return false;
    mill(G, p, CARDS[c.name].dredge); if (c.zone === 'gy' && c.oid === o) { move(G, c, 'hand'); log(G, `${G.names[p]} dredges ${c.name}.`, p); } return true;
  }
  // Abundance: instead of drawing, name land or nonland and take the first such card. The rest go to the bottom.
  function* abundance(G, p) {
    if (!onBf(G, 'Abundance').some(c => c.ctrl === p)) return false;
    const k = yield { kind: 'mode', p, options: ['Take the next land', 'Take the next nonland card', 'Draw as usual'], prompt: 'You would draw a card. Use Abundance?', src: 'Abundance', why: 'abundance' }; if (k === 2) return false;
    const L = G.p[p].lib, seen = []; let hit = null; for (const c of L) { if (CARDS[c.name].types.includes('Land') === (k === 0)) { hit = c; break; } seen.push(c); }
    log(G, `${G.names[p]} reveals ${[...seen, hit].filter(Boolean).map(c => c.name).join(', ') || 'nothing'}.`, p); if (hit) move(G, hit, 'hand').known = true; for (const c of seen) move(G, c, 'lib', 'bottom'); return true;
  }
  function* draw(G, p, n) {
    let k = 0;
    for (; n > 0; n--) { if (G.cl && (yield* abundance(G, p)) || (yield* dredge(G, p))) continue; const c = G.p[p].lib[0]; if (!c) { G.p[p].drewEmpty = true; break; }
      // Zur's Weirding: everyone sees the card, and the other player may pay to bury it.
      if (onBf(G, "Zur's Weirding").length) { const q = other(p); c.known = true; log(G, `${G.names[p]} reveals ${c.name}.`, p); if (G.p[q].life >= 2 && (yield { kind: 'yesno', p: q, src: "Zur's Weirding", prompt: `${G.names[p]} would draw ${c.name}. Pay 2 life to put it into the graveyard?`, why: 'zur', about: c.oid })) { lose(G, q, 2); log(G, `${G.names[q]} pays 2 life (${G.p[q].life}).`, q); move(G, c, 'gy'); continue; } }
      const had = c.known; move(G, c, 'hand'); c.known = had; G.p[p].drawn.push(c.oid); k++; for (const o of G.bf) if (!o.faceDown && DRAWS[o.name] && !humble(G, o)) DRAWS[o.name](G, o, p); emblem(G, p, 'draw'); }
    if (k) log(G, `${G.names[p]} draws ${k === 1 ? 'a card' : k + ' cards'}.`, p);
  }
  function mill(G, p, n) { const l = G.p[p].lib.slice(0, n); l.forEach(c => move(G, c, 'gy')); if (l.length) log(G, `${G.names[p]} puts ${l.map(c => c.name).join(', ')} into the graveyard.`, p); return l; }
  function lose(G, p, n) { if (n > 0) G.p[p].ouch = G.turn; G.p[p].life -= n; G.fx.push({ t: 'life', p, n: -n }); }
  // Lich: its controller draws instead of gaining life (settle does the drawing), stays in the game at 0 life, and pays for damage with permanents.
  const lich = (G, p) => onBf(G, 'Lich').find(c => c.ctrl === p);
  function gain(G, p, n) {
    if (n <= 0) return; if (G.turn && G.p[p].bitter === G.turn) return log(G, `${G.names[p]} can't gain life this turn.`, p);
    if (onBf(G, 'Sulfuric Vortex').length) return log(G, `${G.names[p]} gains no life because of Sulfuric Vortex.`, p);
    if (lich(G, p)) { G.owed = [...(G.owed || []), [p, n]]; return log(G, `Lich: ${G.names[p]} draws ${n === 1 ? 'a card' : n + ' cards'} instead of gaining ${n} life.`, p); }
    G.p[p].life += n; G.fx.push({ t: 'life', p, n }); log(G, `${G.names[p]} gains ${n} life (${G.p[p].life}).`, p);
  }
  // src: { name, card?, oid?, ctrl }
  // GUARD: colors that Equipment protects its wearer from.
  // SHELL: colors a permanent is protected from under some condition. A stands for artifacts.
  const SHELL = {}, tints = (G, c) => colorsOf(G, c) + (!c.faceDown && is(c, 'Artifact') ? 'A' : ''), tintsOf = n => CARDS[n].colors + (CARDS[n].types.includes('Artifact') ? 'A' : '');
  const GUARD = {}, protects = (G, c, ink) => { const k = (c.guard || '') + (!c.faceDown && SHELL[c.name] && !humble(G, c) ? SHELL[c.name](G, c) : '') + (G.cl ? G.bf.reduce((s, a) => a.on === c.oid && GUARD[a.name] ? s + GUARD[a.name] : s, '') : '') + (!c.faceDown && !humble(G, c) && CARDS[c.name].prot || ''); return !!k && [...ink].some(x => k.includes(x)); };
  function damage(G, src, target, n, fight) {
    if (n <= 0) return 0; if (G.turn && G.raw === G.turn && !src.sure) src = { ...src, sure: true };
    if (!src.sure && (!fight && G.now && G.now.mute || (G.quiet || []).includes(src.name))) { log(G, `${n} damage from ${src.name} is prevented.`, src.ctrl); return 0; }
    const ink = src.card ? tints(G, src.card) : CARDS[src.name] ? tintsOf(src.name) : '', keen = G.cl && src.card && !src.card.faceDown ? kwOf(G, src.card.zone === 'bf' ? src.card : { ...src.card, ctrl: src.ctrl }) : [], on = src.card && !src.card.faceDown && !humble(G, src.card);
    if (fight && src.card && src.card.maze) return 0;
    if (target === 'p0' || target === 'p1') {
      const p = +target[1], P = G.p[p]; if (!src.sure && confined(G, p)) { log(G, `Solitary Confinement prevents ${n} damage to ${G.names[p]}.`, p); return 0; }
      if (G.cl && !src.sure && onBf(G, 'Glacial Chasm').some(c => c.ctrl === p && !stripped(G, c))) { log(G, `Glacial Chasm prevents ${n} damage to ${G.names[p]}.`, p); return 0; }
      if (fight && G.fog && !src.sure) return 0;
      const s = src.sure ? -1 : (P.shields || []).findIndex(x => x === src.name || x === '*' + src.name || x === '!' + src.name); if (s >= 0) { const [x] = P.shields.splice(s, 1); log(G, `${n} damage from ${src.name} is prevented.`, p); if (x[0] === '!') damage(G, { name: 'Deflecting Palm', ctrl: p }, 'p' + src.ctrl, n); return 0; }
      if (keen.includes('infect')) { poison(G, p, n); log(G, `${src.name} deals ${n} damage to ${G.names[p]}.`, p); if (keen.includes('lifelink')) gain(G, src.ctrl, n); if (on && HITS[src.name]) HITS[src.name](G, src, target, n, fight); if (fight) for (const a of G.bf) if (a.on === src.card.oid && CARRIES[a.name]) CARRIES[a.name](G, a, src, target, n); return n; }
      if (ink.includes('R') && !src.sure) { const k = 2 * onBf(G, 'Sphere of Law').filter(c => c.ctrl === p).length; if (k) { log(G, `Sphere of Law prevents ${Math.min(k, n)} damage.`, p); n -= k; if (n <= 0) return 0; } }
      if (onBf(G, 'Crumbling Sanctuary').length) { const l = P.lib.slice(0, n); l.forEach(c => move(G, c, 'exile')); log(G, `Crumbling Sanctuary: ${G.names[p]} exiles ${l.length} card${l.length === 1 ? '' : 's'} instead of taking ${n} damage.`, p); return 0; }
      const dealt = n; if (P.life - n < 1 && P.life > 0 && creatures(G, p).length && onBf(G, 'Worship').some(c => c.ctrl === p)) { n = P.life - 1; log(G, `Worship keeps ${G.names[p]} at 1 life.`, p); }
      if (n) lose(G, p, n); n = dealt; log(G, `${src.name} deals ${n} damage to ${G.names[p]} (${P.life}).`, p); if (src.ctrl !== p) P.hurt = (P.hurt || 0) + n;
      const o = lich(G, p); if (o) trigger(G, p, o, `Sacrifice ${n} nontoken permanent${n > 1 ? 's' : ''}`, { *resolve() {
        const l = G.bf.filter(c => c.ctrl === p && !c.token); if (l.length < n) { P.out = `${G.names[p]} couldn't sacrifice enough permanents to Lich.`; return; }
        const a = l.length === n ? l.map(c => c.oid) : yield { kind: 'choose', p, from: l.map(c => c.oid), min: n, max: n, prompt: `Sacrifice ${n} permanent${n > 1 ? 's' : ''}`, src: 'Lich', why: 'giveup' };
        for (const x of a) { const c = find(G, x); if (c) sacrifice(G, c); } } });
    } else if (walks(G, target)) {
      const c = find(G, target); if (fight && G.fog && !src.sure) return 0; c.counters = Math.max(0, c.counters - n); G.fx.push({ t: 'hit', oid: c.oid, n }); log(G, `${src.name} deals ${n} damage to ${c.name} (${c.counters} loyalty left).`, c.ctrl);
    } else {
      const c = find(G, target); if (!c || !isCreature(G, c)) return 0; if (fight && (G.fog || c.maze) && !src.sure) return 0;
      if (!src.sure && !c.faceDown && WARD[c.name] && !humble(G, c) && WARD[c.name](G, c, src)) { log(G, `${c.name} takes no damage from ${src.name}.`, c.ctrl); return 0; }
      if (c.aegis > 0 && !src.sure) { const k = Math.min(c.aegis, n); c.aegis -= k; n -= k; log(G, `${k} damage to ${c.name} is prevented.`, c.ctrl); if (n <= 0) return 0; }
      if (!src.sure && protects(G, c, ink)) { log(G, `${c.name} has protection: ${src.name} deals it no damage.`, c.ctrl); return 0; }
      if (!src.sure && !c.faceDown && c.name === 'Phantom Nishoba' && !humble(G, c)) { if (!(G.batch && G.batch.has(c.oid))) { if (c.counters > 0) c.counters--; if (G.batch) G.batch.add(c.oid); log(G, `Phantom Nishoba prevents the damage and is now ${pt(G, c).join('/')}.`, c.ctrl); } return 0; }
      if (keen.includes('infect')) shrink(G, c, n); else c.damage += n; if (keen.includes('deathtouch')) c.doom = true;
      G.fx.push({ t: 'hit', oid: c.oid, n }); log(G, `${src.name} deals ${n} damage to ${ref(c)}.`, c.ctrl);
      if (!c.faceDown && HURT[c.name] && !humble(G, c)) HURT[c.name](G, c, n);
    }
    if (keen.includes('lifelink') && !HITS[src.name]) gain(G, src.ctrl, n);
    if (on && HITS[src.name]) HITS[src.name](G, src, target, n, fight);
    if (G.cl && fight && src.card) for (const a of G.bf) if (a.on === src.card.oid && CARRIES[a.name]) CARRIES[a.name](G, a, src, target, n);
    if (G.old && src.card && target === 'p' + other(src.card.ctrl)) for (const a of G.bf) if (a.on === src.card.oid && a.name === 'Curiosity' && target === 'p' + other(a.ctrl)) trigger(G, a.ctrl, a, 'You may draw a card', { *resolve() { if (yield { kind: 'yesno', p: a.ctrl, src: a.name, prompt: 'Draw a card?', why: 'draw' }) yield* draw(G, a.ctrl, 1); } });
    if (G.old && src.card) for (const a of G.bf) if (a.on === src.card.oid && a.name === 'Spirit Link') drain(G, { ctrl: a.ctrl, card: a }, target, n);
    return n;
  }
  // Planeswalkers keep their loyalty in counters. CARRIES: Equipment whose wearer dealt combat damage.
  const walks = (G, oid) => { const c = typeof oid === 'number' && find(G, oid); return !!c && !c.faceDown && is(c, 'Planeswalker'); }, CARRIES = {};
  // A land that Blood Moon or Evil Presence has robbed of its text.
  const stripped = (G, c) => isLand(c) && ownSubs(G, c) !== CARDS[c.name].subs;
  // Creatures that take no damage from some sources.
  const WARD = {};
  // Creatures that do something when they deal damage (HITS) or are dealt damage (HURT).
  const drain = (G, src, target, n) => trigger(G, src.ctrl, src.card, `Gain ${n} life`, { *resolve() { gain(G, src.ctrl, n); } });
  const HURT = { 'Jackal Pup'(G, c, n) { const p = c.ctrl; trigger(G, p, c, `${n} damage to ${G.names[p]}`, { *resolve() { damage(G, { name: 'Jackal Pup', ctrl: p }, 'p' + p, n); } }); } };
  const HITS = {
    'Exalted Angel': drain, 'Phantom Nishoba': drain,
    'Goblin Lackey'(G, src, target) { if (typeof target !== 'string') return; trigger(G, src.ctrl, src.card, 'You may put a Goblin from your hand onto the battlefield', { *resolve() {
      const q = src.ctrl, l = G.p[q].hand.filter(x => CARDS[x.name].subs.includes('Goblin') && isPerm(x.name)); if (!l.length) return;
      const [o] = yield { kind: 'choose', p: q, from: l.map(x => x.oid), min: 0, max: 1, prompt: 'Put a Goblin onto the battlefield', src: 'Goblin Lackey', why: 'lackey' };
      const x = l.find(y => y.oid === o); if (x) { log(G, `${G.names[q]} puts ${x.name} onto the battlefield.`, q); yield* enter(G, x, q); }
    } }); },
  };

  // ---------- mana ----------
  const total = a => a.reduce((x, y) => x + y, 0);
  function cost(str, x = 0) { const o = { generic: 0, need: [0, 0, 0, 0, 0, 0] }; for (const s of parseCost(str)) { if (s === 'X') o.generic += x; else if (/\d/.test(s)) o.generic += +s; else o.need[COLORS.indexOf(s)]++; } return o; }
  const addCost = (a, b) => ({ generic: a.generic + b.generic, need: a.need.map((n, i) => n + b.need[i]) });
  // Mishra's Workshop mana (A, a seventh place in the pool) pays only for artifact spells.
  // So does Food Chain's (w, u, b, r and g, places 7 to 11) for creature spells.
  // Cavern of Souls' (0 to 4, places 12 to 16) pays only for creature spells of the type it names, and so does Unclaimed Territory's (5 to 9, places 17 to 21).
  const slot = ch => ch === 'A' ? 6 : ch <= '9' ? 12 + +ch : ch >= 'a' ? 7 + 'wubrg'.indexOf(ch) : COLORS.indexOf(ch), fed = pool => pool.length > 7 ? (pool[7] || 0) + (pool[8] || 0) + (pool[9] || 0) + (pool[10] || 0) + (pool[11] || 0) : 0, drip = (pool, ch) => { const i = slot(ch); pool[i] = (pool[i] || 0) + 1; };
  const deep = (pool, a = 12, b = 22) => { let n = 0; for (let i = a; i < pool.length && i < b; i++) n += pool[i] || 0; return n; }, sum = pool => { let n = 0; for (let i = 0; i < pool.length; i++) n += pool[i] || 0; return n; };
  const covers = (pool, k) => pool.length > 7 ? k.need.every((n, i) => pool[i] + (k.crea && i < 5 ? pool[7 + i] || 0 : 0) + (k.cave && i < 5 ? pool[12 + i] || 0 : 0) + (k.terr && i < 5 ? pool[17 + i] || 0 : 0) >= n) && sum(pool) - (k.art ? 0 : pool[6] || 0) - (k.crea ? 0 : fed(pool)) - (k.cave ? 0 : deep(pool, 12, 17)) - (k.terr ? 0 : deep(pool, 17)) >= total(k.need) + k.generic
    : k.need.every((n, i) => pool[i] >= n) && total(pool) - (k.art ? 0 : pool[6] || 0) >= total(k.need) + k.generic;
  // Mana that depends on the table: how many (PER), or which kinds (MAKES).
  const PER = { artifact: (G, c) => G.bf.filter(o => o.ctrl === c.ctrl && !o.faceDown && is(o, 'Artifact')).length, enchantment: (G, c) => G.bf.filter(o => o.ctrl === c.ctrl && !o.faceDown && is(o, 'Enchantment')).length }, MAKES = {};
  // City of Solitude: spells and abilities, mana abilities too, only in your own turn.
  const alone = (G, p) => !!G.cl && p !== G.active && onBf(G, 'City of Solitude').length > 0;
  // Fertile Ground adds one mana of any color for each copy: every way to pick them, in the colors the deck can use.
  const extras = (G, c) => { const n = G.cl && isLand(c) ? G.bf.filter(o => o.on === c.oid && o.name === 'Fertile Ground').length : 0, ink = G.p[c.ctrl].cols || 'WUBRG'; let l = ['']; for (let i = 0; i < n; i++) l = [...new Set(l.flatMap(a => [...ink].map(b => [...a, b].sort().join(''))))]; return l; };
  // What each mana ability of a permanent makes right now, or null where it makes nothing.
  // Damping Sphere: a land tapped for two or more mana makes {C} instead.
  const damp = (G, c, l) => G.cl && isLand(c) && l.some(m => m && m.add.length > 1) && onBf(G, 'Damping Sphere').length ? l.map(m => m && m.add.length > 1 ? { ...m, add: 'C' } : m) : l;
  function makes(G, c) {
    const l = damp(G, c, tapMana(G, c)); if (!G.cl || c.faceDown) return l;
    // Under Urborg a land also makes black mana. Convoke: a creature may be tapped for its colors or {C} to help cast that spell.
    if (isLand(c) && ready(G, c) && !alone(G, c.ctrl) && !ownSubs(G, c).includes('Swamp') && mired(G, c)) l.push({ add: 'B' });
    return G.conv === c.ctrl + 1 && !c.tapped && isCreature(G, c) ? [...l, ...[...(colorsOf(G, c) || 'C')].map(add => ({ add, conv: 1 }))] : l;
  }
  function tapMana(G, c) {
    const d = CARDS[c.name]; if (c.faceDown || alone(G, c.ctrl)) return []; const ls = isLand(c) ? ownSubs(G, c) : d.subs, mana = ls !== d.subs ? [{ add: { Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' }[ls[0]] }] : MAKES[c.name] ? MAKES[c.name](G, c) : d.mana;
    if (!mana || G.cl && is(c, 'Artifact') && rodded(G) || (mana === d.mana && muted(G, c)) || isCreature(G, c) && muted(G, c) || (d.mine && !c.counters) || !(d.stays ? !(c.used || []).includes('mana') : d.anytime && !(isCreature(G, c) && humble(G, c)) || ready(G, c))) return [];
    const more = isLand(c) ? 'G'.repeat(G.bf.filter(o => o.on === c.oid && o.name === 'Wild Growth').length) : '';
    const plus = extras(G, c); return mana.flatMap(m => { const n = m.per ? PER[m.per](G, c) : 1; return plus.map(x => n > 0 ? { ...m, add: m.add.repeat(n) + more + x } : null); });
  }
  // The most mana of each color one payment for this card can ask for: its cost plus the dearest ability on it.
  const thirst = {}, MOST = n => thirst[n] || (thirst[n] = (() => { const c = CARDS[n], count = t => [...'WUBRGC'].map(ch => t.split(ch).length - 1), top = (c.text.match(/(\{[^}]+\}[,\s]*)+/g) || []).map(count); return count(c.cost || '').map((q, i) => q + Math.max(0, ...top.map(t => t[i]))); })());
  // Springleaf Drum taps a creature too: one that isn't needed for its own mana, best one that can't attack.
  function crew(G, p, steps, no) { const used = new Set(steps.flatMap(s => s[2] > 5 ? [s[0], s[2]] : [s[0]])); return creatures(G, p).filter(c => !c.tapped && !used.has(c.oid) && !(no && no(c))).sort((a, b) => makes(G, a).some(Boolean) - makes(G, b).some(Boolean) || !a.sick - !b.sick || pt(G, a)[0] - pt(G, b)[0])[0]; }
  // Every pool reachable by tapping for mana, with the least painful way to reach it. skip: an oid, or a test for sources to leave alone.
  function reach(G, p, skip) {
    const no = typeof skip === 'function' ? skip : c => c.oid === skip, cols = G.p[p].cols, barbs = G.old ? onBf(G, 'Manabarbs').length : 0, scald = G.cl ? onBf(G, 'Scald').length : 0;
    const src = G.bf.filter(c => c.ctrl === p && !no(c)).map(c => ({ c, l: makes(G, c) })).filter(x => x.l.some(Boolean));
    const last = x => { const m = x.l.find(Boolean); return m.crew ? 3 : m.conv ? 2 : m.cost || x.l.some(m => m && m.cost) ? 1 : 0; }; src.sort((a, b) => last(a) - last(b));
    // Classic Legacy decks reach twenty lands of every color. Mana beyond what any card could ask for counts as alike there, which keeps the list short.
    const caps = G.cl && !src.some(x => x.l.some(m => m && m.cost)) && G.bf.reduce((l, c) => c.ctrl === p && c.owner !== p ? l.map((q, i) => Math.max(q, MOST(c.name)[i])) : l, G.p[p].caps || (G.p[p].caps = [...new Set([...G.p[p].lib, ...G.p[p].hand, ...G.p[p].gy, ...G.p[p].exile, ...G.p[p].side, ...G.bf.filter(c => c.owner === p)].map(c => c.name))].reduce((l, n) => l.map((q, i) => Math.max(q, MOST(n)[i])), [0, 0, 0, 0, 0, 0])));
    const poolKey = caps ? a => { let k = 0, t = a[6] || 0; for (let i = 0; i < 6; i++) { t += a[i]; k = k * 12 + Math.min(a[i], caps[i]); } return a.length > 7 ? k * 64 + t + '|' + a.slice(7) : k * 64 + t; } : a => a.join(',');
    let states = new Map([[poolKey(G.p[p].pool), { pool: G.p[p].pool, w: 0, pain: 0, steps: [] }]]);
    for (const { c, l } of src) {
      const next = new Map(states), data = CARDS[c.name], flex = data.lose ? 14 : data.stays ? 5 : data.mine ? (c.counters === 1 ? 9 : 6) : isBasic(c) ? 3 : c.ape ? 8 : data.types.includes('Creature') ? 4.2 : l.find(Boolean).cost ? 3.5 : l.find(Boolean).add.length > 2 ? 6 : 4;
      const put = s => { const k = poolKey(s.pool), o = next.get(k); if (!o || s.w < o.w) next.set(k, s); };
      const use = l.map((m, i) => ({ m, i })).filter(x => x.m && (l.length < 5 || !cols || x.m.add.length > 1 || cols.includes(x.m.add[0] <= '9' ? COLORS[x.m.add[0] % 5] : x.m.add[0].toUpperCase())));
      for (const s of states.values()) use.forEach(({ m, i }) => {
        const sting = (barbs && isLand(c) ? barbs : 0) + (scald && isLand(c) && landSubs(G, c).includes('Island') ? scald : 0), pain = s.pain + (m.pain || 0) + (m.life || 0) + sting, w = s.w + flex + (m.lose ? 12 : 0) + (m.alms ? 1 : 0) + (m.conv ? c.sick ? .5 : 1.4 : 0) + ((m.pain || m.hurts || 0) + sting) * 2 + (pain >= G.p[p].life && !confined(G, p) ? 1000 : 0);
        const give = pool => { pool = pool.slice(); for (const ch of m.add) drip(pool, ch); return pool; };
        if (m.free) return;
        if (m.crew) { const o = crew(G, p, s.steps, no); if (o) put({ pool: give(s.pool), w: w + (o.sick ? 0 : pt(G, o)[0] * .4) + (makes(G, o).some(Boolean) ? 1 : 0), pain, steps: [...s.steps, [c.oid, i, o.oid]] }); return; }
        if (!m.cost) put({ pool: give(s.pool), w, pain, steps: [...s.steps, [c.oid, i]] });
        else for (let q = 0; q < 6; q++) if (s.pool[q] && (m.cost.length ? m.cost.includes(COLORS[q]) : true)) { const a = s.pool.slice(); a[q]--; put({ pool: give(a), w, pain, steps: [...s.steps, [c.oid, i, q]] }); }
      });
      states = next;
    }
    return [...states.values()];
  }
  function plan(G, p, k, skip, states) {
    let best = null;
    for (const s of states || reach(G, p, skip)) if (covers(s.pool, k)) { const w = s.w + (sum(s.pool) - total(k.need) - k.generic) * (G.old && !G.cool ? 1.6 : .5) - (k.cave && s.pool.length > 12 ? .6 * deep(s.pool, 12, 17) : 0) - (k.terr ? .6 * deep(s.pool, 17) : 0) - (k.crea && s.pool.length > 7 ? .6 * fed(s.pool) : 0); if (!best || w < best.w) best = { ...s, w }; }
    return best && best.w < 1000 ? best : null;
  }
  // Tap a permanent. City of Brass stings whenever it becomes tapped.
  function tapIt(G, c) { if (c.tapped) return; c.tapped = true; if (c.name === 'City of Brass' && !c.faceDown && !(G.old && moon(G))) { const p = c.ctrl; trigger(G, p, c, `1 damage to ${G.names[p]}`, { *resolve() { damage(G, { name: 'City of Brass', ctrl: p }, 'p' + p, 1); } }); } }
  function tapFor(G, p, oid, i, input) {
    const c = find(G, oid), m = makes(G, c)[i], P = G.p[p];
    P.pool = P.pool.slice(); if (m.cost) P.pool[input]--; if (m.crew) tapIt(G, find(G, input)); if (m.alms) gain(G, other(p), m.alms); if (m.conv) { tapIt(G, c); for (const ch of m.add) drip(P.pool, ch); return; }
    if (CARDS[c.name].stays) { c.used = [...(c.used || []), 'mana']; c.plus = [c.plus ? c.plus[0] : 0, (c.plus ? c.plus[1] : 0) - 1]; } else tapIt(G, c); if (G.old && isLand(c)) for (const o of [...onBf(G, 'Manabarbs'), ...(G.cl && landSubs(G, c).includes('Island') ? onBf(G, 'Scald') : [])]) { const last = G.trig.find(t => t.oid === o.oid && t.barbs === p); if (last) { last.n++; last.text = `${last.n} damage to ${G.names[p]}`; } else trigger(G, o.ctrl, o, `1 damage to ${G.names[p]}`, { oid: o.oid, barbs: p, n: 1, *resolve(G, it) { for (let i = 0; i < it.n; i++) damage(G, { name: o.name, ctrl: o.ctrl, card: o }, 'p' + p, 1); } }); }
    if (CARDS[c.name].away) c.away = true; for (const ch of m.add) drip(P.pool, ch);
    if (m.pain) damage(G, { name: c.name, ctrl: p }, 'p' + p, m.pain); if (m.life) { lose(G, p, m.life); log(G, `${G.names[p]} pays ${m.life} life for ${c.name} (${P.life}).`, p); }
    if (CARDS[c.name].mine && --c.counters <= 0 || CARDS[c.name].lose || m.lose) sacrifice(G, c);
  }
  function pay(G, p, k, skip) {
    const s = plan(G, p, k, skip); if (!s) throw Error('cannot pay');
    // Lands that copy other lands' mana go first, while those lands are still there.
    // Before all others, lands that count permanents: the count may include a Lotus Petal about to go.
    // Volrath's Shapeshifter is early too, which would change if a spent Gemstone Mine landed on top of the graveyard.
    const early = ([o]) => { const c = find(G, o); return (CARDS[c.name].mana || []).some(m => m.per) ? 3 : c.real ? 2 : MAKES[c.name] ? 1 : 0; }; s.steps.sort((a, b) => early(b) - early(a));
    for (const [oid, i, q] of s.steps) tapFor(G, p, oid, i, q);
    const pool = G.p[p].pool = G.p[p].pool.slice(), was = pool.slice();
    if (k.cave && pool.length > 12) k = { ...k, need: k.need.map((n, i) => { const m = i < 5 ? Math.min(n, pool[12 + i] || 0) : 0; if (m) pool[12 + i] -= m; return n - m; }) };
    if (k.terr && pool.length > 17) k = { ...k, need: k.need.map((n, i) => { const m = i < 5 ? Math.min(n, pool[17 + i] || 0) : 0; if (m) pool[17 + i] -= m; return n - m; }) };
    if (k.crea && pool.length > 7) k = { ...k, need: k.need.map((n, i) => { const m = i < 5 ? Math.min(n, pool[7 + i] || 0) : 0; if (m) pool[7 + i] -= m; return n - m; }) };
    k.need.forEach((n, i) => pool[i] -= n);
    const want = COLORS.split('').map(ch => G.p[p].hand.filter(c => CARDS[c.name].cost.includes(ch)).length);
    let owe = k.generic; if (k.art) while (owe > 0 && pool[6]) { pool[6]--; owe--; } if (k.cave) for (let i = 12; i < Math.min(17, pool.length); i++) while (owe > 0 && pool[i]) { pool[i]--; owe--; } if (k.terr) for (let i = 17; i < pool.length; i++) while (owe > 0 && pool[i]) { pool[i]--; owe--; } if (k.crea) for (let i = 7; i < Math.min(12, pool.length); i++) while (owe > 0 && pool[i]) { pool[i]--; owe--; }
    for (let g = owe; g > 0; g--) { let b = -1; for (const i of [5, 0, 1, 2, 3, 4]) if (pool[i] && (b < 0 || (i !== 5 && b !== 5 && want[i] < want[b]))) b = i; pool[b]--; }
    return { cave: deep(was, 12, 17) > deep(pool, 12, 17) };
  }

  // ---------- targets ----------
  const inPlay = (G, f) => G.bf.filter(f).map(c => c.oid), landOid = G => inPlay(G, isLand);
  const colored = (n, ch) => CARDS[n].colors.includes(ch);
  const spells = G => G.stack.filter(isSpell), abilities = G => G.stack.filter(s => !isSpell(s) && !s.fight);
  const inkNow = (G, c) => G.v < 4 ? base(c).colors : colorsOf(G, c), colorBf = (G, ch) => G.bf.filter(c => inkNow(G, c).includes(ch)).map(c => c.oid);
  const colorSp = (G, ch) => spells(G).filter(s => !s.faceDown && (s.ink ? s.ink.includes(ch) : colored(s.name, ch))).map(s => s.sid);
  const walkers = G => G.cl ? inPlay(G, c => walks(G, c.oid)) : [];
  const TARGETS = {
    any: G => ['p0', 'p1', ...creatures(G).map(c => c.oid), ...walkers(G)],
    face: G => ['p0', 'p1', ...walkers(G)],
    creature: G => creatures(G).map(c => c.oid),
    player: () => ['p0', 'p1'],
    opponent: (G, p) => ['p' + other(p)],
    artOrEnch: G => G.bf.filter(c => is(c, 'Artifact') || is(c, 'Enchantment')).map(c => c.oid),
    artifact: G => G.bf.filter(c => is(c, 'Artifact')).map(c => c.oid),
    theirArtifact: (G, p) => G.bf.filter(c => c.ctrl !== p && is(c, 'Artifact')).map(c => c.oid),
    nonbasic: G => G.bf.filter(c => isLand(c) && !isBasic(c)).map(c => c.oid),
    spell: G => spells(G).map(s => s.sid),
    blue: G => [...colorSp(G, 'U'), ...colorBf(G, 'U')],
    red: G => [...colorSp(G, 'R'), ...colorBf(G, 'R')],
    enchantment: G => inPlay(G, c => is(c, 'Enchantment')),
    land: landOid,
    big: G => creatures(G).filter(c => pt(G, c)[0] >= 4).map(c => c.oid),
    nonblack: G => creatures(G).filter(c => !colorsOf(G, c).includes('B')).map(c => c.oid),
    shred: G => creatures(G).filter(c => !colorsOf(G, c).includes('B') && !is(c, 'Artifact')).map(c => c.oid),
    theirs: (G, p) => inPlay(G, c => c.ctrl !== p),
    gyCard: G => G.p.flatMap(P => P.gy.map(c => c.oid)),
    anything: G => [...spells(G).map(s => s.sid), ...G.bf.map(c => c.oid)],
    ability: G => abilities(G).map(s => s.sid),
    permanent: G => G.bf.map(c => c.oid),
    nonland: G => inPlay(G, c => !isLand(c)),
    myGyCreature: (G, p) => G.p[p].gy.filter(c => CARDS[c.name].types.includes('Creature')).map(c => c.oid),
    gyCreature: G => G.p.flatMap(P => P.gy.filter(c => CARDS[c.name].types.includes('Creature')).map(c => c.oid)),
    theirCreature: (G, p) => creatures(G, other(p)).map(c => c.oid),
  };
  const inGy = spec => /gy/i.test(spec);
  // src: the name of the spell or ability's source, for protection from its colour.
  // BLANK: creatures protected from some spells.
  const BLANK = {};
  const legal = (G, spec, p, src) => TARGETS[spec](G, p).filter(t => {
    if (t === 'p0' || t === 'p1') return !confined(G, +t[1]) && !(G.cl && +t[1] !== p && onBf(G, 'Leyline of Sanctity').some(c => c.ctrl === +t[1])) && !onBf(G, 'True Believer').some(c => c.ctrl === +t[1]) && !onBf(G, 'Ivory Mask').some(c => c.ctrl === +t[1]); if (typeof t !== 'number' || inGy(spec)) return true;
    const c = find(G, t), k = G.untold ? [] : kwOf(G, c); return !k.includes('shroud') && !(c.ctrl !== p && k.includes('hexproof')) && !(c.safe && c.safe !== p + 1 && !G.untold) && !(src && CARDS[src] && (protects(G, c, tintsOf(src)) || BLANK[c.name] && !humble(G, c) && BLANK[c.name](CARDS[src])));
  });
  const card = (G, oid) => { for (const P of G.p) for (const z of ['hand', 'gy', 'exile', 'lib', 'side']) { const c = P[z].find(x => x.oid === oid); if (c) return c; } return find(G, oid) || (G.stack.find(s => s.card && s.card.oid === oid) || {}).card; };
  const nameOf = (G, t) => t === 'p0' || t === 'p1' ? G.names[+t[1]] : String(t)[0] === 's' ? (G.stack.find(s => s.sid === t) || { name: 'a spell' }).name : ref(card(G, t) || { name: 'something' });
  // to: 'hand' for Remand.
  function counter(G, sid, to) {
    const i = G.stack.findIndex(s => s.sid === sid); if (i < 0) return false; if ((CARDS[G.stack[i].name] || {}).firm || G.stack[i].firm) { log(G, `${G.stack[i].name} can't be countered.`, G.stack[i].ctrl); return false; }
    const [s] = G.stack.splice(i, 1); log(G, `${s.name} is countered.`, s.ctrl); G.fx.push({ t: 'counter', name: s.name }); if (s.card) { if (to && !s.flash) move(G, s.card, to); else offStack(G, s); } return true;
  }
  // Counter a spell unless its controller pays n more.
  function* counterTax(G, it, n) {
    const s = G.stack.find(x => x.sid === it.target); if (!s) return; const k = cost(String(n));
    if (plan(G, s.ctrl, k) && (yield { kind: 'yesno', p: s.ctrl, src: it.name, prompt: `Pay {${n}} to keep ${it.name} from countering ${s.name}?`, why: 'tax' })) { pay(G, s.ctrl, k); log(G, `${G.names[s.ctrl]} pays {${n}}.`, s.ctrl); } else counter(G, s.sid);
  }
  const blast = ch => function* (G, it) {
    const t = it.target;
    if (String(t)[0] === 's') { const s = G.stack.find(x => x.sid === t); if (!s.faceDown && (s.ink ? s.ink.includes(ch) : colored(s.name, ch))) counter(G, t); else log(G, `${it.name} does nothing: the spell isn't ${ch === 'R' ? 'red' : 'blue'}.`); }
    else { const c = find(G, t); if (inkNow(G, c).includes(ch)) destroy(G, c, it.ctrl); else log(G, `${it.name} does nothing: ${ref(c)} isn't ${ch === 'R' ? 'red' : 'blue'}.`); }
  };
  const burn = n => ({ target: 'any', *resolve(G, it) { damage(G, { name: it.name, ctrl: it.ctrl }, it.target, n); } });

  // ---------- spells ----------
  function* discard(G, p, n, src) {
    const H = G.p[p].hand; n = Math.min(n, H.length); if (!n) return;
    const pick = yield { kind: 'choose', p, from: H.map(c => c.oid), min: n, max: n, prompt: src === 'Hand size' ? `Your turn ends with ${H.length} cards in hand. Discard ${n} to keep seven` : `Discard ${n} card${n > 1 ? 's' : ''}`, src, why: 'discard' };
    const cs = pick.map(o => H.find(c => c.oid === o)); log(G, `${G.names[p]} discards ${cs.map(c => c.name).join(', ')}${src === 'Hand size' ? ' down to seven cards' : src ? ` for ${src}` : ''}.`, p); cs.forEach(c => toss(G, p, c, src)); return cs;
  }
  // Aven Mindcensor: an opponent looks only at the top four cards.
  const reachLib = (G, p) => G.cl && onBf(G, 'Aven Mindcensor').some(o => o.ctrl !== p) ? G.p[p].lib.slice(0, 4) : G.p[p].lib;
  // Look through your library for up to one card; returns it, still in the library.
  function* search(G, p, ok, prompt, src, why) {
    const l = reachLib(G, p).filter(c => ok(CARDS[c.name])), [o] = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt, src, why, sorted: true } : [];
    return l.find(c => c.oid === o);
  }
  function* toHand(G, p, ok, prompt, src, why) { const c = yield* search(G, p, ok, prompt, src, why); log(G, c ? `${G.names[p]} finds ${c.name}.` : `${G.names[p]} finds nothing.`, p); if (c) move(G, c, 'hand').known = true; shuffle(G, G.p[p].lib); }
  function* toTop(G, p, ok, prompt, src) { const c = yield* search(G, p, ok, prompt, src, 'tutor'); log(G, c ? `${G.names[p]} puts ${c.name} on top of their library.` : `${G.names[p]} finds nothing.`, p); shuffle(G, G.p[p].lib); if (c) move(G, c, 'lib').known = true; }
  // Returns a note for the page: who saw which hand. The caller adds the cards that then left it.
  const showHand = (G, p, it) => { const H = G.p[p].hand, note = { t: 'seen', p, by: it.ctrl, src: it.name, cards: H.map(c => ({ oid: c.oid, name: c.name })), gone: [] }; G.p[p].seen = H.map(c => c.oid); H.forEach(c => { c.known = true; }); G.fx.push(note); log(G, H.length ? `${G.names[p]} reveals ${H.map(c => c.name).join(', ')}.` : `${G.names[p]} has no cards in hand.`, p); return note; };
  const wreck = (target, hard) => ({ target, *resolve(G, it) { destroy(G, find(G, it.target), it.ctrl, hard); } });
  const wipe = f => ({ *resolve(G, it) { destroyAll(G, G.bf.filter(c => f(G, c)), it.ctrl); } });
  // Shuffle up to n cards from the target player's graveyard back into their library.
  const recycle = (n, after) => ({ target: 'player',
    *pre(G, p, c, it) { const l = G.p[+it.target[1]].gy; it.cards = l.length ? yield { kind: 'choose', p, from: l.map(x => x.oid), min: 0, max: Math.min(n, l.length), prompt: `Choose up to ${n} cards to shuffle in`, src: c.name, why: 'recycle', cancel: true } : []; return !!it.cards; },
    *resolve(G, it) { const p = +it.target[1], l = G.p[p].gy.filter(c => it.cards.includes(c.oid)); l.forEach(c => move(G, c, 'lib')); shuffle(G, G.p[p].lib); log(G, l.length ? `${G.names[p]} shuffles in ${l.map(c => c.name).join(', ')}.` : 'No cards are shuffled in.', p); if (after) yield* after(G, it); } });
  // What a Wish may take: cards of your sideboard, and in Middle School your own cards in exile too.
  const outside = (G, p, ok) => [...G.p[p].side, ...(G.ms ? G.p[p].exile.filter(c => !c.veil) : [])].filter(c => ok(CARDS[c.name]));
  const wished = (G, p, c) => { if (!c) return log(G, `${G.names[p]} takes nothing.`, p); const from = c.zone === 'exile' ? 'exile' : 'their sideboard'; move(G, c, 'hand'); log(G, `${G.names[p]} takes ${c.name} from ${from}.`, p); };
  function* pickCreature(G, p, src, why, goblin, cancel) {
    if (why === 'edict' && sheltered(G, p)) { log(G, `Sigarda keeps ${G.names[p]} from sacrificing.`, p); return null; }
    const l = creatures(G, p).filter(c => !goblin || isGoblin(G, c)); if (!l.length) return null;
    const a = l.length === 1 && !cancel ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: `Sacrifice a ${goblin ? 'Goblin' : 'creature'}`, src, why, cancel }; return a && a[0];
  }
  const SPELL = {
    Naturalize: wreck('artOrEnch'), Disenchant: wreck('artOrEnch'), 'Ray of Revelation': wreck('enchantment'), Reprisal: wreck('big', true),
    Vendetta: { target: 'nonblack', *resolve(G, it) { const c = find(G, it.target), n = pt(G, c)[1]; destroy(G, c, it.ctrl, true); if (n > 0) { lose(G, it.ctrl, n); log(G, `${G.names[it.ctrl]} loses ${n} life (${G.p[it.ctrl].life}).`, it.ctrl); } } },
    Pyroblast: { target: 'anything', resolve: blast('U') },
    Anarchy: wipe((G, c) => colorsOf(G, c).includes('W')), Armageddon: wipe((G, c) => isLand(c)),
    'Tranquil Domain': wipe((G, c) => is(c, 'Enchantment') && !CARDS[c.name].subs.includes('Aura')),
    Pyroclasm: { *resolve(G, it) { for (const c of creatures(G)) damage(G, { name: 'Pyroclasm', ctrl: it.ctrl }, c.oid, 2); } },
    'Wild Growth': { target: 'land' },
    'Enlightened Tutor': { *resolve(G, it) { yield* toTop(G, it.ctrl, d => d.types.includes('Artifact') || d.types.includes('Enchantment'), 'Find an artifact or enchantment', it.name); } },
    'Rampant Growth': { *resolve(G, it) { const p = it.ctrl, c = yield* search(G, p, d => d.types.includes('Basic'), 'Find a basic land', it.name, 'fetch'); log(G, c ? `${G.names[p]} finds ${c.name}.` : `${G.names[p]} finds nothing.`, p); if (c) yield* enter(G, c, p, { tapped: true }); shuffle(G, G.p[p].lib); } },
    'Call of the Herd': { *resolve(G, it) { token(G, it.ctrl, 'Elephant Token'); log(G, `${G.names[it.ctrl]} creates a 3/3 Elephant.`, it.ctrl); } },
    'Krosan Reclamation': recycle(2), "Gaea's Blessing": recycle(3, function* (G, it) { yield* draw(G, it.ctrl, 1); }),
    Duress: { target: 'opponent', *resolve(G, it) {
      const p = +it.target[1]; showHand(G, p, it); const l = G.p[p].hand.filter(c => !['Creature', 'Land'].some(t => CARDS[c.name].types.includes(t))); if (!l.length) return;
      const [o] = yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 1, max: 1, prompt: `Choose a card for ${G.names[p]} to discard`, src: it.name, why: 'take' }, c = l.find(x => x.oid === o); log(G, `${G.names[p]} discards ${c.name}.`, p); toss(G, p, c);
    } },
    'Cabal Therapy': { target: 'player', *resolve(G, it) {
      const p = +it.target[1], n = yield { kind: 'name', p: it.ctrl, src: it.name, prompt: 'Cabal Therapy: choose a nonland card name', nonland: true, about: it.target };
      const note = showHand(G, p, it), l = G.p[p].hand.filter(c => c.name === n); note.named = n; note.gone = l.map(c => c.oid); l.forEach(c => toss(G, p, c)); if (l.length) log(G, `${G.names[p]} discards ${l.map(c => c.name).join(', ')}.`, p);
    } },
    'Innocent Blood': { *resolve(G, it) { const out = []; for (const p of [G.active, other(G.active)]) { const o = yield* pickCreature(G, p, it.name, 'edict'); if (o) out.push(o); } out.forEach(o => sacrifice(G, find(G, o))); } },
    'Living Wish': { *resolve(G, it) {
      const p = it.ctrl, l = outside(G, p, d => ['Creature', 'Land'].some(t => d.types.includes(t))); it.exiles = true;
      const [o] = l.length ? yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 1, prompt: `Take a creature or land from your sideboard${G.ms ? ' or from exile' : ''}`, src: it.name, why: 'wish', sorted: true } : [];
      wished(G, p, l.find(x => x.oid === o));
    } },
    'Lightning Bolt': burn(3), Fireblast: burn(4),
    Incinerate: { target: 'any', *resolve(G, it) { const c = typeof it.target === 'number' && find(G, it.target); damage(G, { name: it.name, ctrl: it.ctrl }, it.target, 3); if (c) c.noRegen = true; } },
    'Swords to Plowshares': { target: 'creature', *resolve(G, it) { const c = find(G, it.target), n = pt(G, c)[0], p = c.ctrl; log(G, `${cap(ref(c))} is exiled.`, p); move(G, c, 'exile'); gain(G, p, n); } },
    Replenish: { *resolve(G, it) { const l = G.p[it.ctrl].gy.filter(c => is(c, 'Enchantment')); log(G, l.length ? `Replenish returns ${l.map(c => c.name).join(', ')}.` : 'Replenish returns nothing.', it.ctrl); for (const c of l) yield* enter(G, c, it.ctrl); } },
    Abeyance: { target: 'player', *resolve(G, it) { const p = +it.target[1]; G.p[p].abeyance = true; log(G, `${G.names[p]} can't cast instants or sorceries or use abilities this turn, except for mana.`, p); yield* draw(G, it.ctrl, 1); } },
    "Orim's Chant": { target: 'player', *resolve(G, it) { const p = +it.target[1]; G.p[p].chant = true; log(G, `${G.names[p]} can't cast spells this turn.`, p); if (it.kicked) { G.noAttack = true; log(G, "Creatures can't attack this turn."); } } },
    'Frantic Search': { *resolve(G, it) {
      const p = it.ctrl; yield* draw(G, p, 2); yield* discard(G, p, 2, it.name);
      const l = G.bf.filter(c => isLand(c) && c.tapped && c.ctrl === p); if (!l.length) return;
      const pick = l.length <= 3 && l.every(c => c.ctrl === p) ? l.map(c => c.oid) : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 0, max: 3, prompt: 'Untap up to three lands', src: it.name, why: 'untap' };
      pick.forEach(o => { find(G, o).tapped = false; });
    } },
    Intuition: { target: 'opponent', *resolve(G, it) {
      const p = it.ctrl, L = G.p[p].lib, n = Math.min(3, L.length); if (!n) return;
      const pick = (yield { kind: 'choose', p, from: L.map(c => c.oid), min: n, max: n, prompt: 'Search for three cards', src: it.name, why: 'search', sorted: true }).map(o => L.find(c => c.oid === o));
      log(G, `${G.names[p]} reveals ${pick.map(c => c.name).join(', ')}.`, p);
      const opp = +it.target[1];
      const [give] = yield { kind: 'choose', p: opp, from: pick.map(c => c.oid), min: 1, max: 1, prompt: `Choose the card ${G.names[p]} puts into hand`, src: it.name, why: 'intuition' };
      const g = pick.find(c => c.oid === give); log(G, `${G.names[opp]} gives ${G.names[p]} ${g.name}. The rest go to the graveyard.`, opp);
      for (const c of pick) move(G, c, c === g ? 'hand' : 'gy').known = c === g; shuffle(G, L);
    } },
    Earthquake: { x: true, *resolve(G, it) { const s = { name: 'Earthquake', ctrl: it.ctrl }; for (const c of creatures(G)) if (!kwOf(G, c).includes('flying')) damage(G, s, c.oid, it.x); damage(G, s, 'p0', it.x); damage(G, s, 'p1', it.x); } },
    Overload: { target: 'artifact', *resolve(G, it) { const c = find(G, it.target); if (base(c).mv <= (it.kicked ? 5 : 2)) destroy(G, c, it.ctrl); else log(G, `${ref(c)} costs too much for Overload.`); } },
    'Red Elemental Blast': { target: 'blue', resolve: blast('U') },
    'Blue Elemental Blast': { target: 'red', resolve: blast('R') },
    Hydroblast: { target: 'anything', resolve: blast('R') },
  };

  // ---------- when a permanent enters: [text, target, what it does] ----------
  const ETB = {
    'Goblin Ringleader': ['Reveal four cards and keep the Goblins', null, function* (G, it) { const p = it.ctrl, l = G.p[p].lib.slice(0, 4); log(G, `${G.names[p]} reveals ${l.map(c => c.name).join(', ') || 'nothing'}.`, p); for (const c of l) CARDS[c.name].subs.includes('Goblin') ? move(G, c, 'hand').known = true : move(G, c, 'lib', 'bottom'); }],
    'Goblin Matron': ['You may search for a Goblin', null, function* (G, it) { yield* toHand(G, it.ctrl, d => d.subs.includes('Goblin'), 'Find a Goblin card', it.name, 'matron'); }],
    'Siege-Gang Commander': ['Create three 1/1 Goblins', null, function* (G, it) { for (let i = 0; i < 3; i++) token(G, it.ctrl, 'Goblin Token'); log(G, `${G.names[it.ctrl]} creates three 1/1 Goblins.`, it.ctrl); }],
    'Bone Shredder': ['Destroy a nonartifact, nonblack creature', 'shred', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }],
    'Monk Realist': ['Destroy an enchantment', 'enchantment', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }],
    'Uktabi Orangutan': ['Destroy an artifact', 'artifact', function* (G, it) { destroy(G, find(G, it.target), it.ctrl); }],
    'Mesmeric Fiend': ['Exile a nonland card from their hand', 'opponent', function* (G, it) {
      const p = +it.target[1]; showHand(G, p, it); const l = G.p[p].hand.filter(c => !CARDS[c.name].types.includes('Land')); if (!l.length) return;
      const [o] = yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 1, max: 1, prompt: `Choose a card from ${G.names[p]} to exile`, src: it.name, why: 'take' }, c = l.find(x => x.oid === o); move(G, c, 'exile'); it.link.cards.push({ c, oid: c.oid }); log(G, `${c.name} is exiled.`, p);
    }],
    "Rith's Grove": ['Return a non-Lair land, or sacrifice it', null, function* (G, it) {
      const me = find(G, it.oid), l = G.bf.filter(c => c.ctrl === it.ctrl && isLand(c) && !CARDS[c.name].subs.includes('Lair'));
      const [o] = l.length ? yield { kind: 'choose', p: it.ctrl, from: l.map(c => c.oid), min: 0, max: 1, prompt: "Return a land to your hand, or sacrifice Rith's Grove", src: it.name, why: 'lair' } : [];
      const c = l.find(x => x.oid === o); if (c) { log(G, `${G.names[it.ctrl]} returns ${c.name} to hand.`, it.ctrl); move(G, c, 'hand'); } else if (me) sacrifice(G, me);
    }],
  };

  // ---------- activated abilities ----------
  // A land or artifact becomes a creature until end of turn.
  const rise = (G, c, pt, subs, colors, kw, artifact) => { c.ape = { pt, subs, colors, kw, artifact, stamp: G.oid++ }; };
  const sac = { ok: () => true, *pay(G, p, c) { sacrifice(G, c); } };
  const tapSac = { ok: ready, *pay(G, p, c) { c.tapped = true; sacrifice(G, c); } }, tap = { ok: (G, p, c) => ready(G, c), *pay(G, p, c) { tapIt(G, c); } };
  tapSac.ok = tap.ok; const exileGy = function* (G, it) { const c = card(G, it.target); log(G, `${c.name} is exiled from the graveyard.`, c.owner); move(G, c, 'exile'); };
  const sacGoblin = { ok: (G, p) => creatures(G, p).some(c => isGoblin(G, c)), *pre(G, p, c, it) { it.sac = yield* pickCreature(G, p, c.name, 'goblin', true, true); return !!it.sac; }, *pay(G, p, c, it) { sacrifice(G, find(G, it.sac)); } };
  const ABIL = {
    'Parallax Wave': [{ label: 'Remove a counter: exile a creature', target: 'creature', ok: (G, p, c) => c.counters > 0, *pay(G, p, c, it) { c.counters--; it.link = c.link; }, *resolve(G, it) { const c = find(G, it.target); log(G, `Parallax Wave exiles ${ref(c)}.`, c.ctrl); move(G, c, 'exile'); it.link.cards.push({ c, oid: c.oid }); } }],
    Attunement: [{ label: 'Return it: draw 3, discard 4', ok: () => true, *pay(G, p, c) { move(G, c, 'hand'); log(G, `${G.names[p]} returns Attunement to hand.`, p); }, *resolve(G, it) { yield* draw(G, it.ctrl, 3); yield* discard(G, it.ctrl, 4, 'Attunement'); } }],
    'Seal of Cleansing': [{ label: 'Sacrifice: destroy artifact or enchantment', ...sac, ...wreck('artOrEnch') }],
    'Aura of Silence': [{ label: 'Sacrifice: destroy artifact or enchantment', ...sac, ...wreck('artOrEnch') }],
    'Goblin Tinkerer': [{ label: 'Destroy an artifact', mana: 'R', target: 'artifact', ...tap, *resolve(G, it) { const c = find(G, it.target), n = base(c).mv; destroy(G, c, it.ctrl); damage(G, { name: c.name, ctrl: c.ctrl }, it.oid, n); } }],
    'Siege-Gang Commander': [{ label: 'Sacrifice a Goblin: 2 damage', mana: '1R', ...sacGoblin, ...burn(2) }],
    'Skirk Prospector': [{ label: 'Sacrifice a Goblin: add {R}', now: true, ...sacGoblin, *resolve(G, it) { const P = G.p[it.ctrl]; P.pool = P.pool.slice(); P.pool[3]++; } }],
    'Goblin Sharpshooter': [{ label: 'Tap: 1 damage', ...tap, ...burn(1) }],
    'Rishadan Port': [{ label: 'Tap a land', mana: '1', skipSelf: true, target: 'land', ...tap, *resolve(G, it) { tapIt(G, find(G, it.target)); } }],
    "Tormod's Crypt": [{ label: "Sacrifice: exile a player's graveyard", target: 'player', ...tapSac, *resolve(G, it) { const p = +it.target[1], P = G.p[p]; log(G, `${G.names[p]}'s graveyard is exiled.`, p); while (P.gy.length) move(G, P.gy[0], 'exile'); } }],
    'Phyrexian Furnace': [{ label: "Exile the bottom card of a player's graveyard", target: 'player', ...tap, *resolve(G, it) { const c = G.p[+it.target[1]].gy[0]; if (c) { log(G, `${c.name} is exiled from the graveyard.`, c.owner); move(G, c, 'exile'); } } },
      { label: 'Sacrifice: exile a card from a graveyard, draw a card', mana: '1', target: 'gyCard', ...sac, *resolve(G, it) { yield* exileGy(G, it); yield* draw(G, it.ctrl, 1); } }],
    'Withered Wretch': [{ label: 'Exile a card from a graveyard', mana: '1', target: 'gyCard', ok: () => true, *pay() { }, resolve: exileGy }],
    'Sterling Grove': [{ label: 'Sacrifice: put an enchantment on top of your library', mana: '1', ...sac, *resolve(G, it) { yield* toTop(G, it.ctrl, d => d.types.includes('Enchantment'), 'Find an enchantment', it.name); } }],
    'Weathered Wayfarer': [{ label: 'Search for a land', mana: 'W', ...tap, ok: (G, p, c) => ready(G, c) && G.bf.filter(x => isLand(x) && x.ctrl !== p).length > G.bf.filter(x => isLand(x) && x.ctrl === p).length, *resolve(G, it) { yield* toHand(G, it.ctrl, d => d.types.includes('Land'), 'Find a land card', it.name, 'wayfarer'); } }],
    'Treetop Village': [{ label: 'Becomes a 3/3 Ape with trample this turn', mana: '1G', skipSelf: true, ok: () => true, *pay() { }, *resolve(G, it) { const c = find(G, it.oid); if (c) { rise(G, c, [3, 3], ['Ape'], 'G', ['trample']); log(G, 'Treetop Village becomes a 3/3 Ape.', c.ctrl); } } }],
    'High Market': [{ label: 'Sacrifice a creature: gain 1 life', ok: (G, p, c) => ready(G, c) && creatures(G, p).length > 0, *pre(G, p, c, it) { it.sac = yield* pickCreature(G, p, c.name, 'market', false, true); return !!it.sac; }, *pay(G, p, c, it) { c.tapped = true; sacrifice(G, find(G, it.sac)); }, *resolve(G, it) { gain(G, it.ctrl, 1); } }],
    'Dust Bowl': [{ label: 'Sacrifice a land: destroy a nonbasic land', mana: '3', skipSelf: true, ok: tap.ok, ...wreck('nonbasic'),
      *pre(G, p, c, it) { const a = yield { kind: 'choose', p, from: G.bf.filter(x => x.ctrl === p && isLand(x)).map(x => x.oid), min: 1, max: 1, prompt: 'Sacrifice a land', src: c.name, why: 'bowl', cancel: true }; it.sac = a && a[0]; return !!it.sac; }, *pay(G, p, c, it) { c.tapped = true; const x = find(G, it.sac); if (x) sacrifice(G, x); } }],
    Masticore: [{ label: '1 damage to a creature', mana: '2', target: 'creature', ok: () => true, *pay() { }, *resolve(G, it) { damage(G, { name: 'Masticore', ctrl: it.ctrl }, it.target, 1); } }, { label: 'Regenerate', regen: true, mana: '2', ok: () => true, *pay() { }, *resolve(G, it) { const c = find(G, it.oid); if (c) { c.regen++; log(G, `${cap(ref(c))} will regenerate the next time it would be destroyed this turn.`, it.ctrl); } } }],
    'Pernicious Deed': [{ label: 'Sacrifice: destroy everything of mana value X or less', x: true, ...sac, *resolve(G, it) { destroyAll(G, G.bf.filter(c => (is(c, 'Artifact') || is(c, 'Enchantment') || isCreature(G, c)) && base(c).mv <= it.x), it.ctrl); } }],
    'Seal of Fire': [{ label: 'Sacrifice: 2 damage', ...sac, ...burn(2) }],
    'Mogg Fanatic': [{ label: 'Sacrifice: 1 damage', ...sac, ...burn(1) }],
    Wasteland: [{ label: 'Sacrifice: destroy a nonbasic land', ...tapSac, ...wreck('nonbasic') }],
    'Barbarian Ring': [{ label: 'Sacrifice: 2 damage', mana: 'R', skipSelf: true, ok: (G, p, c) => able(G, c) && G.p[p].gy.length >= 7, *pay(G, p, c) { c.tapped = true; sacrifice(G, c); }, ...burn(2) }],
    'Grim Lavamancer': [{ label: 'Exile two cards from graveyard: 2 damage', mana: 'R', ok: (G, p, c) => ready(G, c) && G.p[p].gy.length >= 2,
      *pre(G, p, c, it) { const g = G.p[p].gy; it.exile = g.length === 2 ? g.map(x => x.oid) : yield { kind: 'choose', p, from: g.map(x => x.oid), min: 2, max: 2, prompt: 'Exile two cards from your graveyard', src: c.name, why: 'lavamancer', cancel: true }; return !!it.exile; },
      *pay(G, p, c, it) { c.tapped = true; for (const o of it.exile) move(G, G.p[p].gy.find(x => x.oid === o), 'exile'); }, ...burn(2) }],
    'Cursed Scroll': [{ label: 'Name a card: maybe 2 damage', mana: '3', target: 'any', ok: (G, p, c) => able(G, c), *pay(G, p, c) { c.tapped = true; }, *resolve(G, it) {
      const p = it.ctrl, H = G.p[p].hand, named = yield { kind: 'name', p, src: 'Cursed Scroll', prompt: 'Cursed Scroll: choose a card name' };
      if (!H.length) return log(G, `${G.names[p]} names ${named} but has no cards to reveal.`, p);
      const c = H[Math.floor(G.rand() * H.length)]; log(G, `${G.names[p]} names ${named} and reveals ${c.name}.`, p); c.known = true;
      if (c.name === named) damage(G, { name: 'Cursed Scroll', ctrl: p }, it.target, 2);
    } }],
  };
  for (const n of Object.keys(CARDS).filter(n => CARDS[n].fetch)) {
    const want = CARDS[n].fetch;
    ABIL[n] = [{ label: `Pay 1 life: find ${want[0] === 'Island' ? 'an' : 'a'} ${want.join(' or ')}`, ok: (G, p, c) => able(G, c) && G.p[p].life >= 1, *pay(G, p, c) { c.tapped = true; lose(G, p, 1); sacrifice(G, c); }, *resolve(G, it) {
      const L = G.p[it.ctrl].lib, opts = reachLib(G, it.ctrl).filter(c => CARDS[c.name].subs.some(s => want.includes(s)));
      const [o] = opts.length ? yield { kind: 'choose', p: it.ctrl, from: opts.map(c => c.oid), min: 0, max: 1, prompt: `Find a ${want.join(' or ')}`, src: n, why: 'fetch', sorted: true } : [];
      const c = opts.find(x => x.oid === o); if (c) { log(G, `${G.names[it.ctrl]} finds ${c.name}.`, it.ctrl); yield* enter(G, c, it.ctrl); } else log(G, `${G.names[it.ctrl]} finds nothing.`, it.ctrl);
      shuffle(G, L);
    } }];
  }

  // ---------- triggers and the stack ----------
  function trigger(G, ctrl, src, text, o) { G.trig.push({ ctrl, name: src.name, src, text, trig: true, ...o }); }
  // Kira: a creature's first time as a target each turn counters what targets it.
  const targetsOf = it => [it.target, it.two, ...(it.shares || []).map(s => s[0]), ...(it.aims || []).map(a => a[1])].filter(t => typeof t === 'number');
  function quash(G, sid) { const i = G.stack.findIndex(s => s.sid === sid), s = G.stack[i]; if (!s) return; if (isSpell(s)) return void counter(G, sid); G.stack.splice(i, 1); log(G, `${s.name}'s ability is countered.`, s.ctrl); G.fx.push({ t: 'counter', name: s.name }); if (s.madCard) move(G, s.madCard, 'gy'); }
  function mark(G, it, only) { if (!G.cl) return; for (const t of only ? [only] : new Set(targetsOf(it))) { const c = find(G, t); if (!c || !isCreature(G, c)) continue; const first = c.aimed !== G.turn; c.aimed = G.turn; if (c.phantasm && !humble(G, c)) { const oid = c.oid; trigger(G, c.ctrl, c, 'Sacrifice it: it became a target', { *resolve() { const x = find(G, oid); if (x) sacrifice(G, x); } }); } const k = first && !humble(G, c) && onBf(G, 'Kira, Great Glass-Spinner').find(o => o.ctrl === c.ctrl); if (k) trigger(G, c.ctrl, k, `Counter ${it.name}`, { about: it.sid, *resolve() { quash(G, it.sid); } }); } }
  // Permanents whose trigger has two targets of the same kind.
  const SECOND = {};
  function* putTriggers(G) {
    const all = G.trig; G.trig = [];
    for (const p of [G.active, other(G.active)]) {
      let mine = all.filter(t => t.ctrl === p);
      if (mine.length > 1 && ((new Set(mine.map(t => t.name)).size > 1 && new Set(mine.map(t => t.text)).size > 1) || mine.some(t => t.ltb))) {
        const order = yield { kind: 'order', p, items: mine.map(t => ({ name: t.name, text: t.text })), prompt: 'Put your triggers on the stack. The last one resolves first.' };
        mine = order.map(i => mine[i]);
      }
      for (const t of mine) {
        if (t.target) {
          G.skip = t.oid; if (!legal(G, t.target, p, t.name).length) { if (!t.always) continue; t.target = null; } else { t.spec = t.target; t.target = yield* chooseTarget(G, p, t.spec, t.name, true); if (SECOND[t.name]) { const l = legal(G, t.spec, p, t.name).filter(o => o !== t.target); if (!l.length) continue; t.two = l.length === 1 ? l[0] : yield { kind: 'target', p, options: l, prompt: `${t.name}: choose a second target`, src: t.name, why: 'back' }; } }
        }
        t.sid = 's' + G.sid++; G.stack.push(t); mark(G, t);
      }
    }
  }
  // Who controls each permanent, where Control Magic, a tapped Preacher and the like say so: the newest one counts.
  function steer(G) {
    for (const o of G.bf) if (o.hold && !o.tapped) o.hold = 0; let turned = false;
    for (const c of G.bf) {
      let want = c.got ?? c.owner, at = c.gotAt || 0; for (const o of G.bf) { if ((o.name === 'Control Magic' || o.name === 'Threads of Disloyalty' || o.name === 'Confiscate') && o.on === c.oid && o.oid > at) { want = o.ctrl; at = o.oid; } if (o.grip === c.oid && o.gripAt > at) { want = o.gripBy; at = o.gripAt; } if (o.grips) for (const g of o.grips) if (g.oid === c.oid && g.at > at) { want = o.ctrl; at = g.at; } if (o.hold === c.oid && o.holdAt > at) { want = o.ctrl; at = o.holdAt; } }
      if (c.borrow) want = c.borrow - 1;
      if (want !== c.ctrl) { turned = true; c.ctrl = want; c.sick = true; if (G.combat) quit(G, c); log(G, `${G.names[want]} controls ${ref(c)} now.`, want); }
    }
    if (turned && G.v >= 8) steer(G); // a Confiscate on a Confiscate
  }
  function* settle(G) {
    for (;;) {
      // Cards that come back the moment something leaves: [card, its oid, zone].
      while (G.back) { const l = G.back; G.back = null; for (const [c, o, z] of l) if (c.zone === 'exile' && c.oid === o) { if (z === 'hand') { move(G, c, 'hand'); log(G, `${c.name} returns to ${G.names[c.owner]}'s hand.`, c.owner); } else { log(G, `${c.name} returns to the battlefield.`, c.owner); yield* enter(G, c, c.owner); } } }
      while (G.owed) { const l = G.owed; G.owed = null; for (const [p, n] of l) yield* draw(G, p, n); }
      if (onBf(G, "Zur's Weirding").length) for (const P of G.p) for (const c of P.hand) c.known = true;
      if (G.old || G.v >= 7) steer(G);
      const dead = [0, 1].filter(p => G.p[p].life <= 0 && !lich(G, p) || G.p[p].poison >= 10 || G.p[p].drewEmpty || G.p[p].out);
      if (dead.length) { G.over = true; G.winner = dead.length === 2 ? -1 : other(dead[0]); G.why = dead.length === 2 ? 'Both players lost at the same time.' : G.p[dead[0]].out || (G.p[dead[0]].life <= 0 && !lich(G, dead[0])) ? G.p[dead[0]].out || `${G.names[dead[0]]} ended on ${G.p[dead[0]].life} life.` : G.p[dead[0]].poison >= 10 ? `${G.names[dead[0]]} has ten poison counters.` : `${G.names[dead[0]]} drew from an empty library.`; log(G, G.why); return; }
      const die = creatures(G).filter(c => { const t = pt(G, c)[1]; return t <= 0 || (c.damage >= t || c.doom) && !steel(G, c); });
      if (die.length) { die.forEach(c => { const z = c.zone === 'bf' && pt(G, c); if (z && z[1] <= 0) { log(G, `${cap(ref(c))} dies.`, c.ctrl); toGrave(G, c); } else destroy(G, c); }); continue; }
      const loose = G.bf.filter(c => !c.faceDown && CARDS[c.name].subs.includes('Aura') && !(c.held ? find(G, c.on) && isCreature(G, find(G, c.on)) && !protects(G, find(G, c.on), tintsOf(c.name)) : hosts(G, c.name, c.ctrl).some(x => x.oid === c.on && !protects(G, x, tintsOf(c.name))))); if (loose.length) { loose.forEach(c => { log(G, `${c.name} goes to the graveyard.`, c.ctrl); toGrave(G, c); }); continue; }
      const spent = G.cl && G.bf.find(c => walks(G, c.oid) && c.counters <= 0); if (spent) { log(G, `${spent.name} has no loyalty left.`, spent.ctrl); toGrave(G, spent); continue; }
      if (G.cl) for (const c of G.bf) if (c.on && !c.faceDown && CARDS[c.name].subs.includes('Equipment')) { const h = find(G, c.on); if (!h || !isCreature(G, h) || protects(G, h, tints(G, c))) c.on = null; }
      const twin = G.bf.find(c => !c.faceDown && CARDS[c.name].types.includes('Legendary') && G.bf.some(o => o !== c && o.ctrl === c.ctrl && !o.faceDown && o.name === c.name));
      if (twin) { const l = G.bf.filter(c => c.ctrl === twin.ctrl && c.name === twin.name && !c.faceDown), [o] = yield { kind: 'choose', p: twin.ctrl, from: l.map(c => c.oid), min: 1, max: 1, prompt: `Keep one ${twin.name}. The others go to the graveyard`, src: twin.name, why: 'legend' }; l.filter(c => c.oid !== o).forEach(c => { log(G, `${c.name} goes to the graveyard: a player can keep only one.`, c.ctrl); toGrave(G, c); }); continue; }
      const state = G.bf.find(c => !c.faceDown && STATE[c.name] && !humble(G, c) && STATE[c.name](G, c)); if (state) continue;
      if (!G.trig.length) return;
      yield* putTriggers(G);
    }
  }
  // Permanents that watch for a condition; the function returns true when it did something.
  const STATE = {};
  function* resolveTop(G) {
    const it = G.stack[G.stack.length - 1], spec = it.spec;
    const ok = spec && !it.always && legal(G, spec, it.ctrl, it.name), more = G.v < 4 ? [] : it.aims ? [] : it.shares ? it.shares.map(s => s[0]) : it.two ? [it.two] : [];
    // It does nothing only when every one of its targets has become illegal.
    if (ok && (it.aims ? !it.aims.some(([s, t]) => legal(G, s, it.ctrl, it.name).includes(t)) : ![it.target, ...more].some(t => ok.includes(t)))) { G.stack.pop(); log(G, `${it.name} has no legal target and does nothing.`, it.ctrl); offStack(G, it); return; }
    // The item stays on the stack while it resolves, so the page can show it.
    if (it.host && !hosts(G, it.name, it.ctrl).some(x => x.oid === it.target)) { G.stack.pop(); log(G, `${it.name} has nothing to go on.`, it.ctrl); offStack(G, it); return; }
    if (it.card && isPerm(it.card.name)) { G.stack.pop(); if (!it.faceDown) log(G, `${it.name} resolves.`, it.ctrl); yield* enter(G, it.card, it.ctrl, { faceDown: it.faceDown, on: it.target, kicked: it.kicked, x: it.x }); if (it.v === 'evoke' && it.card.zone === 'bf') { const c = it.card, oid = c.oid; trigger(G, c.ctrl, c, 'Evoke: sacrifice it', { *resolve() { const x = find(G, oid); if (x) sacrifice(G, x); } }); } return; }
    if (it.card) log(G, `${it.name} resolves.`, it.ctrl);
    G.now = it; yield* it.resolve(G, it); G.now = null;
    const i = G.stack.indexOf(it); if (i >= 0) G.stack.splice(i, 1);
    offStack(G, it, true);
  }
  // Permanents that watch spells being cast.
  const drawOne = (G, c, it) => { if (c.ctrl === it.ctrl && !it.faceDown && CARDS[it.name].types.includes('Enchantment')) trigger(G, c.ctrl, c, 'Draw a card', { *resolve() { yield* draw(G, it.ctrl, 1); } }); };
  const CASTS = {
    'Argothian Enchantress': drawOne, "Enchantress's Presence": drawOne,
    'Decree of Silence'(G, c, it) { if (c.ctrl === it.ctrl) return; const oid = c.oid; trigger(G, c.ctrl, c, `Counter ${it.name}`, { *resolve() { counter(G, it.sid); const d = find(G, oid); if (d) { d.counters++; if (d.counters >= 3) sacrifice(G, d); } } }); },
    'Pyrostatic Pillar'(G, c, it) { if (it.mv <= 3) trigger(G, c.ctrl, c, `2 damage to ${G.names[it.ctrl]}`, { *resolve() { damage(G, { name: 'Pyrostatic Pillar', ctrl: c.ctrl }, 'p' + it.ctrl, 2); } }); },
  };
  // Cards that do something as they are cast themselves.
  const SELF = {};
  // Emblems stay for the rest of the game: P.emb lists the planeswalkers that made them.
  const EMBLEM = { cast: {}, draw: {}, end: {} }, emblem = (G, p, at, ...a) => { for (const n of G.p[p].emb || []) if (EMBLEM[at][n]) EMBLEM[at][n](G, p, ...a); };
  function onCast(G, it) {
    if (!it.faceDown && /Instant|Sorcery/.test(CARDS[it.name].type)) G.p[it.ctrl].bolts = (G.p[it.ctrl].bolts || 0) + 1; emblem(G, it.ctrl, 'cast', it);
    for (const c of G.bf) if (!c.faceDown && CASTS[c.name] && !humble(G, c)) CASTS[c.name](G, c, it);
    if (it.card && !it.faceDown && SELF[it.name]) SELF[it.name](G, it);
    if (it.card && !it.faceDown && CARDS[it.name].storm) { const n = G.casts - 1, { ctrl, name, target, spec, resolve } = it;
      if (n) trigger(G, ctrl, it.card, `Storm: copy it ${n} time${n > 1 ? 's' : ''}`, { *resolve() { for (let i = 0; i < n; i++) yield* copySpell(G, { ctrl, name, target, spec, resolve }, i ? 0 : 1); log(G, `${name} is copied ${n} time${n > 1 ? 's' : ''}.`, ctrl); } }); }
  }
  // Put a copy of a spell on the stack; ask: its controller may choose a new target.
  function* copySpell(G, o, ask) {
    const it = { ...o, card: null, copy: true, sid: 's' + G.sid++, text: 'A copy' };
    if (ask && o.spec) { const l = legal(G, o.spec, o.ctrl, o.name); if (l.length > 1) it.target = o.target = yield { kind: 'target', p: o.ctrl, options: l, prompt: `${o.name} copy: choose a target`, src: o.name }; }
    G.stack.push(it); mark(G, it); return it;
  }

  // ---------- what a player may do ----------
  const sorcerySpeed = (G, p) => G.active === p && !G.stack.length && (G.step === 'main1' || G.step === 'main2');
  // Permanents that change what spells cost.
  const TAX = {
    'Aura of Silence': (G, o, p, c) => o.ctrl !== p && (c.types.includes('Artifact') || c.types.includes('Enchantment')) ? 2 : 0,
    'Goblin Warchief': (G, o, p, c) => o.ctrl === p && c.subs.includes('Goblin') ? -1 : 0,
  };
  // pl: how many Phyrexian mana symbols are paid with 2 life each.
  function spellCost(G, p, c, v, x, pl) {
    if (pl) { const k = spellCost(G, p, c, v, x); for (const ch of c.phy.slice(0, pl)) k.need[COLORS.indexOf(ch)]--; return k; }
    if (v === 'both') c = { ...c, halves: null };
    if (c.halves) c = CARDS[c.halves[v === 'right' ? 1 : 0]];
    const down = v === 'morph', k = down ? cost('3') : v === 'free' || v === 'aluren' || v === 'gift' ? cost('') : v === 'mad' ? cost(c.madness, x) : v === 'over' ? cost(c.over, x) : v === 'evoke' ? cost(c.evoke, x) : v === 'spec' ? cost(c.spectacle, x) : v === 'flash' ? cost(/^sac/.test(c.flash) ? '' : c.flash, x) : v === 'kick' ? addCost(cost(c.cost, x), cost(c.kicker)) : v === 'kick2' ? addCost(cost(c.cost), cost(c.kick2)) : v === 'kick3' ? addCost(addCost(cost(c.cost), cost(c.kicker)), cost(c.kick2)) : v === 'buy' ? addCost(cost(c.cost, x), cost(c.buyback)) : cost(c.cost, x);
    if (c.hybrid && !down && v !== 'free' && v !== 'gift') { const l = c.hybrid.map(s => spellCost(G, p, { ...c, hybrid: null, cost: s, ...(c.lent ? { flash: s } : {}) }, v, x)); return l.find(k => plan(G, p, k)) || l[0]; }
    let d = 0; const seen = down ? { types: ['Creature'], subs: [], colors: '', mv: 0 } : c;
    for (const o of G.bf) if (!o.faceDown && TAX[o.name] && !humble(G, o)) d += TAX[o.name](G, o, p, seen, v);
    if (c.inkX && x) { k.generic -= x; k.need[COLORS.indexOf(c.inkX)] += x; } k.generic = Math.max(0, k.generic + d); if (v === 'tint') { if (k.generic) { k.generic--; k.need[COLORS.indexOf(c.tint)]++; } else k.generic = 999; } if (!down && c.types.includes('Artifact')) k.art = true; if (down || c.types.includes('Creature')) k.crea = true; if (k.crea && !down && G.cl && G.bf.some(o => o.name === 'Cavern of Souls' && o.ctrl === p && c.subs.includes(o.named))) k.cave = true; if (k.crea && !down && G.cl && G.bf.some(o => o.name === 'Unclaimed Territory' && o.ctrl === p && c.subs.includes(o.named))) k.terr = true; return k;
  }
  // What an ability costs in mana. Gloom taxes white enchantments.
  const abilCost = (G, b, a, x) => { if (a.hybrid) { const l = a.hybrid.map(m => abilCost(G, b, { ...a, hybrid: null, mana: m }, x)); return l.find(k => plan(G, b.zone === 'bf' ? b.ctrl : b.owner, k)) || l[0]; } const k = cost(a.mana || '', x); if (b.zone === 'bf' && CARDS[b.name].types.includes('Enchantment') && colorsOf(G, b).includes('W')) k.generic += 3 * onBf(G, 'Gloom').length; return k; };
  // Fastbond lifts the limit.
  const landDrops = (G, p) => onBf(G, 'Fastbond').some(c => c.ctrl === p) ? 99 : 1 + onBf(G, 'Exploration').filter(c => c.ctrl === p).length;
  const mountains = (G, p) => G.bf.filter(c => c.ctrl === p && isLand(c) && landSubs(G, c).includes('Mountain'));
  const barred = (G, p, name) => !!G.cl && ((G.p[p].hush || []).some(h => h.name === name) || banned(G, p, CARDS[name]) || alone(G, p) && !CARDS[name].types.includes('Land')) || G.bf.some(c => c.name === 'Meddling Mage' && !c.faceDown && c.named === name && !humble(G, c)) || !!G.old && !!ARABIAN[name] && G.bf.some(c => c.name === 'City in a Bottle' && !c.faceDown);
  // BANS: permanents that stop some spells from being cast: (G, that permanent, the player, the card).
  const BANS = {}, banned = (G, p, d) => !d.types.includes('Land') && G.bf.some(o => !o.faceDown && BANS[o.name] && !humble(G, o) && BANS[o.name](G, o, p, d));
  // Null Rod and Pithing Needle stop abilities that aren't mana abilities. (Null Rod stops artifacts' mana too, in makes.)
  // A mana ability works at once. One that also draws has used the stack since the rulebook of August 2026 (605.1a), so `draws` marks it; matches from before version 6 keep the old way.
  const quick = (G, a) => !!a.now && !(a.draws && G.v >= 6);
  const stilled = (G, b, a) => !!G.cl && (alone(G, b.ctrl) || G.bf.some(o => o.name === 'Pithing Needle' && !o.faceDown && o.named === b.name) && !(a && quick(G, a)) || b.zone === 'bf' && is(b, 'Artifact') && rodded(G));
  // Cards first printed in Arabian Nights, which City in a Bottle keeps out.
  const ARABIAN = Object.fromEntries(['City in a Bottle', 'City of Brass', 'Erhnam Djinn', 'Juzám Djinn', 'King Suleiman', 'Kird Ape', 'Library of Alexandria', 'Oubliette', 'Serendib Efreet', 'Bazaar of Baghdad', 'Cuombajj Witches', 'Khabál Ghoul'].map(n => [n, 1]));
  // Other ways to pay for a spell: { label, ok, pre (choices, false to stop), pay }.
  const ALT = {
    Fireblast: { label: 'Sacrifice two Mountains', ok: (G, p) => mountains(G, p).length >= 2,
      *pre(G, p, c, it) { const m = mountains(G, p); it.give = m.length === 2 ? m.map(x => x.oid) : yield { kind: 'choose', p, from: m.map(x => x.oid), min: 2, max: 2, prompt: 'Sacrifice two Mountains', src: c.name, why: 'fireblast', cancel: true }; return !!it.give; },
      *pay(G, p, c, it) { it.give.forEach(o => sacrifice(G, find(G, o))); } },
  };
  // Abilities of a permanent, or of a card in hand or in a graveyard (those say so in from).
  const SHIFT = { label: 'Discard a card', mana: '2', ok: () => true, *pay() { }, *resolve(G, it) { yield* discard(G, it.ctrl, 1, "Volrath's Shapeshifter"); } };
  const THAW = { label: 'Remove a paralyzation counter', mana: '4', ok: () => true, *pay() { }, *resolve(G, it) { const c = find(G, it.oid); if (c && c.stiff > 0) c.stiff--; } };
  const REGROW = { label: 'Regenerate', regen: true, mana: 'B', ok: () => true, *pay() { }, *resolve(G, it) { const c = find(G, it.oid); if (c) { c.regen++; log(G, `${cap(ref(c))} will regenerate the next time it would be destroyed this turn.`, it.ctrl); } } };
  ABIL['Spectral Lynx'] = [REGROW]; MAKES['Tainted Field'] = (G, c) => CARDS[c.name].mana.filter(m => m.add === 'C' || G.bf.some(o => o.ctrl === c.ctrl && isLand(o) && landSubs(G, o).includes('Swamp')));
  // Abilities that an Aura gives to what it is on.
  const LENDS = {}, GRANTS = {};
  const abilsOf = (c, G) => { const l = ownAbils(c); if (G && G.cl && c.zone === 'gy' && CARDS[c.name].types.includes('Creature') && GRANTS.scavenge && onBf(G, 'Varolz, the Scar-Striped').some(o => o.ctrl === c.owner)) return [...l, GRANTS.scavenge(c)]; return !G || !G.old || c.zone !== 'bf' || c.faceDown ? l : [...l, ...(subsOf(G, c).includes('Zombie') && onBf(G, 'Zombie Master').some(o => o !== c) ? [REGROW] : []), ...(c.stiff > 0 ? [THAW] : []), ...(G.cl ? G.bf.filter(a => a.on === c.oid && LENDS[a.name]).map(a => LENDS[a.name]) : [])]; };
  const ownAbils = c => c.real === "Volrath's Shapeshifter" && c.zone === 'bf' ? [...(ABIL[c.name] || []), SHIFT] : ABIL[c.name] || [];
  const braces = k => k.replace(/\d+|[A-Z]/g, '{$&}');
  // Recoup lends a sorcery flashback for its own mana cost this turn.
  const faced = (G, h) => h.lent && h.lent === G.turn ? { ...CARDS[h.name], flash: CARDS[h.name].cost, lent: true } : CARDS[h.name];
  const fodder = c => +c.flash.slice(3) || 1;
  const conv = (G, p, f) => { G.conv = p + 1; try { return f(); } finally { G.conv = 0; } };
  const P1 = (G, p) => G.p[other(p)];
  function actions(G, p) {
    const P = G.p[p], out = [], sorc = sorcerySpeed(G, p), states = reach(G, p);
    const can = (k, skip) => !!plan(G, p, k, skip, skip ? null : states);
    // Teferi: your creatures have flash, and your opponents cast only when they could cast a sorcery.
    const teferi = G.cl ? onBf(G, 'Teferi, Mage of Zhalfir') : [], wily = teferi.some(o => o.ctrl === p), slowed = teferi.some(o => o.ctrl !== p) && !sorc, cage = !!G.cl && onBf(G, "Grafdigger's Cage").length > 0, rattle = !!G.cl && onBf(G, 'Rattlechains').some(o => o.ctrl === p);
    // Delve pays generic mana with cards from the graveyard, convoke with creatures. Then the ways to pay for Phyrexian mana.
    const canCast = (h, c, v, x) => { const k = spellCost(G, p, c, v, x); if (c.delve && v !== 'gift') k.generic -= Math.min(k.generic, P.gy.filter(y => y !== h).length); if (c.convoke) return conv(G, p, () => !!plan(G, p, k)); return can(k); };
    const offer = (h, c, v, label) => { if (canCast(h, c, v)) out.push({ k: 'cast', c: h.oid, v, label }); if (c.phy && G.cl) for (let i = 1; i <= c.phy.length; i++) if (P.life >= 2 * i && can(spellCost(G, p, c, v, 0, i))) out.push({ k: 'cast', c: h.oid, v, pl: i, label: `${label}: pay ${2 * i} life` }); };
    const uses = (b, zone) => abilsOf(b, G).forEach((a, i) => { if ((a.from || 'bf') === zone && !stilled(G, b, a) && (!P.abeyance || quick(G, a)) && (!a.slow || sorc) && !(a.once && b.used && b.used.includes(i)) && a.ok(G, p, b) && (!a.target || legal(G, a.target, p, b.name).length) && (!a.mana || can(abilCost(G, b, a), a.skipSelf && b.oid))) out.push({ k: 'abil', c: b.oid, i, label: a.label }); });
    for (const h of willed(G, p) ? [...P.hand, ...P.gy] : P.hand) {
      const c = CARDS[h.name], S = SPELL[h.name] || {}, held = h.zone === 'hand';
      if (c.types.includes('Land')) { if (sorc && P.landPlayed < landDrops(G, p) && !(G.old && barred(G, p, h.name))) out.push({ k: 'land', c: h.oid, label: 'Play land' }); if (held) { if (c.cycle && !P.abeyance && !stilled(G, h) && can(cost(c.cycle))) out.push({ k: 'cycle', c: h.oid, label: 'Cycle' }); uses(h, 'hand'); } continue; }
      if (c.halves) { c.halves.forEach((n, i) => { const h2 = CARDS[n], S2 = SPELL[n], fast = h2.types.includes('Instant'), v = i ? 'right' : 'left'; if ((fast || sorc) && !P.chant && !P.abeyance && !slowed && !barred(G, p, h.name) && !barred(G, p, n) && (!S2.target || legal(G, S2.target, p, n).length) && can(spellCost(G, p, c, v))) out.push({ k: 'cast', c: h.oid, v, label: 'Cast ' + n }); });
        if (c.fuse && !P.chant && !P.abeyance && !slowed && !barred(G, p, h.name) && c.halves.every(n => legal(G, SPELL[n].target, p, n).length) && can(spellCost(G, p, c, 'both'))) out.push({ k: 'cast', c: h.oid, v: 'both', label: 'Cast both' }); continue; }
      if (c.types.includes('Creature') && c.mv <= 3 && !P.chant && !barred(G, p, h.name) && onBf(G, 'Aluren').length && can(spellCost(G, p, c, 'aluren'))) out.push({ k: 'cast', c: h.oid, v: 'aluren', label: 'Cast free with Aluren' });
      const inst = c.types.includes('Instant'), now = !slowed && (inst || sorc || c.kw.includes('flash') || wily && c.types.includes('Creature') || rattle && c.subs.includes('Spirit')), noSpell = P.chant || (P.abeyance && (inst || c.types.includes('Sorcery')));
      if (now && !noSpell) {
        const ok = !barred(G, p, h.name) && (!S.target || legal(G, S.target, p, h.name).length) && (!S.ok || S.ok(G, p, h)) && (!S.modes || S.modes.some(m => (!m.ok || m.ok(G, p, h)) && (!m.target || legal(G, m.target, p, h.name).length) && (!m.aims || m.aims.every(s => legal(G, s, p, h.name).length)))) && (!c.subs.includes('Aura') || hosts(G, h.name, p).length);
        if (ok) {
          offer(h, c, 'normal', 'Cast');
          if (c.evoke && can(spellCost(G, p, c, 'evoke'))) out.push({ k: 'cast', c: h.oid, v: 'evoke', label: 'Evoke ' + braces(c.evoke) });
          if (c.spectacle && P1(G, p).ouch === G.turn && can(spellCost(G, p, c, 'spec'))) out.push({ k: 'cast', c: h.oid, v: 'spec', label: 'Spectacle ' + braces(c.spectacle) });
          for (const v of ['kick', c.kick2 && 'kick2', c.kick2 && 'kick3']) if (c.kicker && v && can(spellCost(G, p, c, v))) out.push({ k: 'cast', c: h.oid, v, label: c.kick2 ? 'Cast with ' + braces(v === 'kick' ? c.kicker : v === 'kick2' ? c.kick2 : c.kicker + c.kick2) + ' kicker' : 'Cast with kicker' });
          if (c.tint && can(spellCost(G, p, c, 'tint'))) out.push({ k: 'cast', c: h.oid, v: 'tint', label: `Cast with {${c.tint}}` });
          if (c.buyback && (!S.again || S.again(G, p)) && can(spellCost(G, p, c, 'buy'))) out.push({ k: 'cast', c: h.oid, v: 'buy', label: 'Cast with buyback' });
          const A = ALT[h.name]; if (A && A.ok(G, p, h) && can(spellCost(G, p, c, 'free'))) out.push({ k: 'cast', c: h.oid, v: 'free', label: A.label });
        }
        if (c.over && !barred(G, p, h.name) && can(spellCost(G, p, c, 'over'))) out.push({ k: 'cast', c: h.oid, v: 'over', label: 'Overload ' + braces(c.over) });
        if (c.morph && sorc && !(P.cast && G.cl && onBf(G, 'Arcane Laboratory').length) && can(spellCost(G, p, c, 'morph'))) out.push({ k: 'cast', c: h.oid, v: 'morph', label: 'Cast face down' });
      }
      if (!held) continue;
      if (c.cycle && !P.abeyance && !stilled(G, h) && can(cost(c.cycle))) out.push({ k: 'cycle', c: h.oid, label: 'Cycle' });
      uses(h, 'hand');
    }
    for (const h of P.gy) {
      const c = faced(G, h), S = SPELL[h.name] || {}; uses(h, 'gy'); if (cage && !(c.types.includes('Land'))) continue;
      if (G.cl && c.types.includes('Land')) { if (sorc && P.landPlayed < landDrops(G, p) && onBf(G, 'Crucible of Worlds').some(o => o.ctrl === p)) out.push({ k: 'land', c: h.oid, label: 'Play land' }); continue; }
      if (c.retrace && sorc && !P.chant && !P.abeyance && !barred(G, p, h.name) && P.hand.some(x => CARDS[x.name].types.includes('Land')) && legal(G, S.target, p, h.name).length && can(spellCost(G, p, c, 'retrace'))) out.push({ k: 'cast', c: h.oid, v: 'retrace', label: 'Retrace: discard a land' });
      if (P.chant || P.abeyance || slowed || !c.flash || barred(G, p, h.name) || !(sorc || c.types.includes('Instant'))) continue;
      if (S.target && !legal(G, S.target, p, h.name).length || S.ok && !S.ok(G, p, h, 'flash')) continue; if (/^sac/.test(c.flash) && creatures(G, p).length < fodder(c)) continue;
      offer(h, c, 'flash', /^sac/.test(c.flash) ? `Flashback: sacrifice ${fodder(c) > 1 ? 'three creatures' : 'a creature'}` : 'Flashback ' + braces(c.flash));
    }
    for (const b of G.bf) if (b.ctrl === p) {
      if (b.faceDown) { if (!(G.v >= 7 && humble(G, b)) && can(cost(CARDS[b.name].morph))) out.push({ k: 'unmorph', c: b.oid, label: 'Turn face up' }); continue; }
      if (!muted(G, b)) uses(b, 'bf');
      makes(G, b).forEach((m, i) => { if (!m || m.crew && !creatures(G, p).some(c => !c.tapped)) return;
        const lab = 'Tap for ' + m.add.split('').map(s => `{${s === 'A' ? 'C' : s <= '9' ? COLORS[s % 5] : s.toUpperCase()}}`).join('') + (m.add.includes('A') ? ' (artifact spells only)' : m.add[0] <= '9' ? ` (${b.named} spells only)` : m.add[0] >= 'a' ? ' (creature spells only)' : '') + (m.crew ? ' with a creature' : '');
        if (!m.cost) out.push({ k: 'mana', c: b.oid, i, label: lab }); else P.pool.forEach((n, q) => { if (n && q < 6 && (!m.cost.length || m.cost.includes(COLORS[q]))) out.push({ k: 'mana', c: b.oid, i, q, label: `Pay {${COLORS[q]}}, tap for ` + m.add.split('').map(s => `{${s}}`).join('') }); });
      });
    }
    // Abilities that any player may use (Land's Edge).
    for (const b of G.bf) if (b.ctrl !== p && !b.faceDown && (ABIL[b.name] || []).some(a => a.all) && !muted(G, b)) uses(b, 'bf');
    // Split second: only mana abilities, and turning a creature face up.
    if (G.cl && G.stack.some(s => s.card && (CARDS[s.name] || {}).hush)) return out.filter(a => a.k === 'mana' || a.k === 'unmorph' || a.k === 'abil' && quick(G, abilsOf(card(G, a.c), G)[a.i]));
    if (P.channel && P.life >= 1) out.push({ k: 'channel', label: 'Channel: pay life for {C}' });
    return out;
  }
  function* chooseTarget(G, p, spec, src, must) {
    const l = legal(G, spec, p, src); if (spec === 'opponent') return l[0];
    if (inGy(spec)) { const a = must && l.length === 1 ? l : yield { kind: 'choose', p, from: l, min: 1, max: 1, prompt: 'Choose a card in a graveyard', src, why: spec === 'gyCard' ? 'gyCard' : 'raise', cancel: !must }; return a && a[0]; }
    if (must && l.length === 1) return l[0];
    return yield { kind: 'target', p, options: l, prompt: `${src}: choose a target`, src, cancel: !must };
  }
  // What cycling a card does besides drawing.
  const CYCLE = {
    'Gempalm Incinerator': (G, p, c) => trigger(G, p, c, 'You may deal damage equal to the number of Goblins', { target: 'creature', *resolve(G, it) { const n = G.bf.filter(x => isGoblin(G, x)).length; if (yield { kind: 'yesno', p, src: c.name, prompt: `Deal ${n} damage to ${nameOf(G, it.target)}?`, about: it.target }) damage(G, { name: c.name, ctrl: p }, it.target, n); } }),
    'Decree of Silence': (G, p, c) => trigger(G, p, c, 'You may counter target spell', { target: 'spell', *resolve(G, it) { if (yield { kind: 'yesno', p, src: c.name, prompt: `Counter ${nameOf(G, it.target)}?`, about: it.target }) counter(G, it.target); } }),
  }, CYCLED = {}, FACEUP = {};
  // The largest X that can be paid for.
  function* chooseX(G, p, src, k, cap = 99, min = 0, help) { let max = min - 1; const most = () => { const st = reach(G, p); while (max < cap && plan(G, p, k(max + 1), 0, st)) max++; }; help ? conv(G, p, most) : most(); return yield { kind: 'number', p, min, max: Math.max(min, max), prompt: `${src}: choose X`, src, cancel: true }; }
  // Mana sources already promised as a sacrifice can't also be used up for mana.
  const spoken = (G, it, self) => c => c.oid === self || [it.paid, it.give, it.sac].flat().includes(c.oid) && !!CARDS[c.name].lose;
  function* perform(G, p, a) {
    const P = G.p[p];
    if (a.k === 'land') { const c = [...P.hand, ...P.gy].find(x => x.oid === a.c); if (P.landPlayed) for (const o of onBf(G, 'Fastbond')) if (o.ctrl === p) trigger(G, p, o, `1 damage to ${G.names[p]}`, { *resolve() { damage(G, { name: o.name, ctrl: p }, 'p' + p, 1); } }); P.landPlayed++; log(G, `${G.names[p]} plays ${c.name}.`, p); yield* enter(G, c, p); if (G.old) for (const o of onBf(G, 'Horn of Greed')) trigger(G, o.ctrl, o, `${G.names[p]} draws a card`, { *resolve() { yield* draw(G, p, 1); } });
      for (const t of onBf(G, 'City of Traitors')) if (t !== c && t.ctrl === p) { const oid = t.oid; trigger(G, p, t, 'Sacrifice City of Traitors', { *resolve() { const x = find(G, oid); if (x) sacrifice(G, x); } }); } return true; }
    if (a.k === 'mana') { if (makes(G, find(G, a.c))[a.i].crew) { const l = creatures(G, p).filter(c => !c.tapped), o = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(c => c.oid), min: 1, max: 1, prompt: 'Tap a creature for Springleaf Drum', src: 'Springleaf Drum', why: 'crew', cancel: true }; if (!o) return false; a = { ...a, q: o[0] }; } tapFor(G, p, a.c, a.i, a.q); return true; }
    if (a.k === 'channel') { const n = yield { kind: 'number', p, min: 0, max: P.life, prompt: 'Channel: pay how much life? You get that much {C}', src: 'Channel', why: 'channel', cancel: true }; if (!n) return false; lose(G, p, n); P.pool = P.pool.slice(); P.pool[5] += n; log(G, `${G.names[p]} pays ${n} life with Channel (${P.life}).`, p); return true; }
    if (a.k === 'unmorph') {
      const c = find(G, a.c), m = CARDS[c.name].morph; let x = 0; if (m.includes('X')) { x = yield* chooseX(G, p, c.name, n => cost(m, n)); if (x === null) return false; }
      pay(G, p, cost(m, x)); c.faceDown = false; log(G, `${G.names[p]} turns ${c.name} face up.`, p); if (FACEUP[c.name] && !humble(G, c)) FACEUP[c.name](G, p, c, x); return true;
    }
    if (a.k === 'cycle') {
      const c = P.hand.find(x => x.oid === a.c); pay(G, p, cost(CARDS[c.name].cycle)); log(G, `${G.names[p]} cycles ${c.name}.`, p); toss(G, p, c);
      G.stack.push({ sid: 's' + G.sid++, ctrl: p, name: c.name, text: 'Draw a card', *resolve() { yield* draw(G, p, 1); } });
      if (CYCLE[c.name]) CYCLE[c.name](G, p, c); for (const o of G.bf) if (!o.faceDown && CYCLED[o.name] && !humble(G, o)) CYCLED[o.name](G, o, p, c); return true;
    }
    if (a.k === 'cast') {
      const c = ([P.hand, P.gy, P.exile, P.lib].flat().find(x => x.oid === a.c) || a.v === 'gift' && card(G, a.c)), half = a.v !== 'both' && CARDS[c.name].halves && CARDS[c.name].halves[a.v === 'right' ? 1 : 0], d = half ? CARDS[half] : faced(G, c), S = a.v === 'morph' ? {} : SPELL[half || c.name] || {}, A = a.v === 'free' && ALT[c.name], v = a.v, pl = a.pl || 0;
      const it = { sid: 's' + G.sid++, ctrl: p, card: c, v, name: v === 'morph' ? 'Face-down creature' : half || c.name, faceDown: v === 'morph', kicked: /^(kick|tint)/.test(v) && v, flash: v === 'flash', back: v === 'buy', x: 0, resolve: v === 'over' ? S.over : S.resolve, spec: v === 'over' ? undefined : S.target };
      if (S.modes) {
        const can = S.modes.map(m => (!m.ok || m.ok(G, p, c)) && (!m.target || legal(G, m.target, p, c.name).length > 0) && (!m.aims || m.aims.every(s => legal(G, s, p, c.name).length > 0)) && (!m.cost || v === 'gift' || !!plan(G, p, spellCost(G, p, { ...d, hybrid: null, cost: m.cost, flash: m.cost }, v)))), i = can.filter(Boolean).length === 1 ? can.indexOf(true) : yield { kind: 'mode', p, options: S.modes.map(m => m.label), can, prompt: `${c.name}: choose one`, src: c.name, cancel: true };
        if (i === null) return false; it.mode = i; it.spec = S.modes[i].target; it.resolve = S.modes[i].resolve; it.pay = S.modes[i].cost;
        if (S.modes[i].aims && S.modes[i].aims.length) { it.aims = []; for (const s of S.modes[i].aims) { const t = yield* chooseTarget(G, p, s, c.name); if (t === null) return false; it.aims.push([s, t]); } [it.spec, it.target] = it.aims[0]; }
      }
      if (S.x && v !== 'gift') { const x = yield* chooseX(G, p, c.name, n => { const k = spellCost(G, p, d, v, n); if (d.delve) k.generic -= Math.min(k.generic, P.gy.filter(y => y !== c).length); return k; }, S.cap ? S.cap(G, p, c, v) : 99, 0, d.convoke); if (x === null) return false; it.x = x; }
      if (it.spec && !it.aims) { it.target = yield* chooseTarget(G, p, it.spec, c.name); if (it.target === null) return false; }
      else if (d.subs.includes('Aura') && v !== 'morph') { const l = hosts(G, c.name, p).map(x => x.oid); it.target = l.length === 1 ? l[0] : l.some(o => !find(G, o)) ? (yield { kind: 'choose', p, from: l, min: 1, max: 1, prompt: 'Choose a card in a graveyard', src: c.name, why: 'raise', cancel: true }) : yield { kind: 'target', p, options: l, prompt: `${c.name}: choose a target`, src: c.name, cancel: true }; if (Array.isArray(it.target)) it.target = it.target[0]; if (it.target === null) return false; it.spec = null; it.host = true; }
      if (S.pre && !(yield* S.pre(G, p, c, it))) return false; if (A && A.pre && !(yield* A.pre(G, p, c, it))) return false;
      if (v === 'retrace') { const l = P.hand.filter(x => CARDS[x.name].types.includes('Land')), o = l.length === 1 ? [l[0].oid] : yield { kind: 'choose', p, from: l.map(x => x.oid), min: 1, max: 1, prompt: `Discard a land to cast ${c.name} again`, src: c.name, why: 'fuel', cancel: true }; if (!o) return false; it.fuel = o[0]; }
      const k = spellCost(G, p, it.pay ? { ...d, hybrid: null, cost: it.pay, flash: it.pay } : d, v, it.x, pl), keep = spoken(G, it); if (S.more) for (const ch of S.more(it)) k.need[COLORS.indexOf(ch)]++;
      if (d.delve && v !== 'gift' && k.generic) { const g = P.gy.filter(x => x !== c), max = Math.min(g.length, k.generic); let min = 0; while (min < max && !plan(G, p, { ...k, generic: k.generic - min }, keep)) min++; const o = !max ? [] : min === g.length ? g.map(x => x.oid) : yield { kind: 'choose', p, from: g.map(x => x.oid), min, max, prompt: `Delve: exile up to ${max} cards from your graveyard. Each pays for {1}`, src: c.name, why: 'dig', delve: 1, cancel: true }; if (!o) return false; it.delve = o; k.generic -= o.length; }
      const pays = f => d.convoke ? conv(G, p, f) : f(); for (const ch of it.inks || '') { k.need[COLORS.indexOf(ch)]++; k.generic--; } if (S.extra) k.generic += S.extra(it); if (!pays(() => plan(G, p, k, keep)) || P.life < 2 * pl) { log(G, `${G.names[p]} can't pay for ${it.name}.`, p); return false; }
      if (it.flash && d.flash === 'sac') { const o = yield* pickCreature(G, p, c.name, 'therapy', false, true); if (!o) return false; it.sac = o; }
      if (it.flash && d.flash === 'sac3') { const l = creatures(G, p), n = fodder(d), o = l.length === n ? l.map(x => x.oid) : yield { kind: 'choose', p, from: l.map(x => x.oid), min: n, max: n, prompt: `Sacrifice three creatures for ${c.name}`, src: c.name, why: 'therapy', cancel: true }; if (!o) return false; it.sac = o; }
      if (pays(() => pay(G, p, k, keep)).cave) it.firm = true; if (pl) { lose(G, p, 2 * pl); log(G, `${G.names[p]} pays ${2 * pl} life for ${it.name} (${P.life}).`, p); } if (it.delve && it.delve.length) { log(G, `${G.names[p]} exiles ${it.delve.map(o => card(G, o).name).join(', ')}.`, p); it.delve.forEach(o => move(G, card(G, o), 'exile')); }
      if (it.fuel) { const x = P.hand.find(y => y.oid === it.fuel); log(G, `${G.names[p]} discards ${x.name}.`, p); toss(G, p, x); } if (it.flash && it.sac) for (const o of [it.sac].flat()) if (find(G, o)) sacrifice(G, find(G, o)); if (A) yield* A.pay(G, p, c, it); if (S.pay) yield* S.pay(G, p, c, it);
      it.mv = it.faceDown ? 0 : d.mv + it.x * (d.cost.match(/X/g) || []).length; it.text = it.faceDown ? 'A face-down 2/2 creature' : S.modes ? S.modes[it.mode].label : '';
      const had = c.known, held = c.zone === 'hand'; move(G, c, 'stack'); if (it.faceDown && held) blur(G, p, had, c.name, x => CARDS[x.name].morph); c.from = it.flash ? 'flash' : null; G.casts = (G.casts || 0) + 1; P.cast = (P.cast || 0) + 1; if (it.faceDown || !d.types.includes('Artifact')) P.plain = (P.plain || 0) + 1;
      G.stack.push(it); G.fx.push({ t: 'cast', p, name: it.name });
      log(G, `${G.names[p]} casts ${it.name}${it.kicked ? ' with kicker' : ''}${it.flash ? ' with flashback' : ''}${v === 'retrace' ? ' with retrace' : ''}${v === 'mad' ? ' with madness' : ''}${it.back ? ' with buyback' : ''}${S.x ? ` for ${it.x}` : ''}${it.target ? `, targeting ${nameOf(G, it.target)}` : ''}.`, p);
      onCast(G, it); mark(G, it); return true;
    }
    if (a.k === 'abil') {
      const c = card(G, a.c), A = abilsOf(c, G)[a.i], it = { sid: 's' + G.sid++, ctrl: p, name: c.name, src: c, oid: c.oid, x: 0, text: A.label, resolve: A.resolve, spec: A.target, always: A.always, by: a.by };
      if (A.x) { const x = yield* chooseX(G, p, c.name, n => abilCost(G, c, { mana: A.x === true ? 'X' : A.x }, n), 12, A.least || 0); if (x === null) return false; it.x = x; }
      if (A.target) { it.target = yield* chooseTarget(G, p, A.target, c.name); if (it.target === null) return false; }
      if (A.pre && !(yield* A.pre(G, p, c, it))) return false;
      const keep = spoken(G, it, A.skipSelf && c.oid), k = addCost(abilCost(G, c, A), A.x ? abilCost(G, c, { mana: A.x === true ? 'X' : A.x }, it.x) : cost('')); if (it.more) k.generic += it.more; if (!plan(G, p, k, keep)) { log(G, `${G.names[p]} can't pay for ${c.name}.`, p); return false; }
      if (A.once) c.used = [...(c.used || []), a.i];
      pay(G, p, k, keep);
      log(G, `${G.names[p]} uses ${c.name}${A.x ? ` for ${it.x}` : ''}${it.target ? `, targeting ${nameOf(G, it.target)}` : ''}.`, p);
      yield* A.pay(G, p, c, it); if (quick(G, A)) yield* A.resolve(G, it); else { G.stack.push(it); mark(G, it); } return true;
    }
  }
  // Play something out and put everything back afterwards. It only finds what G leads to: a waiting trigger must not change anything that only its own code still holds (test: PROBE=1, see test/table.js). Returns what run() returned, or null if it broke off.
  function sandbox(G, run) {
    const kept = new Map(), rand = G.rand; const keep = o => { if (!o || typeof o !== 'object' || kept.has(o)) return; kept.set(o, Array.isArray(o) ? o.slice() : { ...o }); for (const k of Object.keys(o)) keep(o[k]); };
    keep(G); G.rand = () => .5; let out = null; try { out = run(); } catch { }
    for (const [o, was] of kept) if (Array.isArray(o)) { o.length = was.length; for (let i = 0; i < was.length; i++) if (i in was) o[i] = was[i]; else delete o[i]; } else { for (const k of Object.keys(o)) if (!(k in was)) delete o[k]; for (const k of Object.keys(was)) o[k] = was[k]; }
    G.rand = rand; return out;
  }
  // The creatures run() would destroy that a regeneration could still save.
  const doomed = (G, run) => {
    const ends = new Set(); sandbox(G, () => { G.probe = ends; run(); for (const c of creatures(G)) { const t = pt(G, c)[1]; if (t > 0 && c.damage >= t && !c.regen && !c.noRegen) ends.add(c.oid); } });
    return [...ends];
  };
  // For the computer: p takes these actions, then nobody does anything more until what is on the stack now, or the fight, is over. Returns look()'s view of that.
  const trial = (G, p, plays, answer, look) => sandbox(G, () => {
    const drive = g => { let r = g.next(), n = 0; while (!r.done) { if (n++ > 200) throw 0; r = g.next(answer(r.value)); } return r.value; };
    const depth = G.stack.length, clear = d => { let n = 0; drive(settle(G)); while (G.stack.length > d && !G.over && n++ < 60) { drive(resolveTop(G)); drive(settle(G)); } };
    for (const a of plays) { if (!drive(perform(G, p, a))) return null; clear(depth); }
    if (depth) clear(depth - 1);
    else if (G.combat) {
      const quick = o => { const c = alive(G, o); return c && /first|double/.test(kwOf(G, c).join()); }, struck = new Set();
      for (const first of G.combat.att.some(x => [x.a, ...x.by].some(quick)) ? [true, false] : [false]) if (G.combat && !G.over) { strike(G, first, struck); clear(0); }
    }
    return look();
  });
  // Only in matches begun under rules versions 3 and 4: the last moment to pay for regeneration, just before something would destroy the creature. Since version 5 it is paid ahead, as the rulebook says.
  function* rescue(G, run, what, spared, waits) {
    const saver = c => c.zone === 'bf' && !c.regen && !c.noRegen && !c.faceDown && !spared.has(c.oid) && abilsOf(c, G).findIndex(a => a.regen);
    for (;;) {
      if (G.v < 3 || G.v > 4 || G.over || !G.bf.some(c => saver(c) >= 0 && saver(c) !== false)) return;
      const ends = doomed(G, run); let act = null;
      for (const c of G.bf) { const i = saver(c); if (i === false || i < 0 || !ends.includes(c.oid)) continue; act = actions(G, c.ctrl).find(a => a.k === 'abil' && a.c === c.oid && a.i === i); if (act) { act.p = c.ctrl; break; } }
      if (!act) return; const c = find(G, act.c); spared.add(c.oid);
      if (!(yield { kind: 'yesno', p: act.p, src: c.name, prompt: `${what} would destroy ${c.name}. Pay ${braces(abilsOf(c, G)[act.i].mana)} to regenerate it?`, why: 'regen', about: c.oid })) continue;
      yield* perform(G, act.p, { k: 'abil', c: act.c, i: act.i }); if (waits) return act.p; yield* priority(G);
    }
  }
  // A step ends: unspent mana is gone. In Old School it burns its owner (unless a test turned that off with G.cool). Returns whether something is left to deal with.
  function* spill(G) {
    let burnt = false;
    for (const [p, P] of G.p.entries()) { const n = G.old && !G.cool ? total(P.pool) : 0; P.pool = [0, 0, 0, 0, 0, 0]; if (n > 0) { burnt = true; lose(G, p, n); log(G, `Mana burn: ${G.names[p]} loses ${n} life for unspent mana (${P.life}).`, p); } }
    if (burnt) { yield* settle(G); return !G.over && G.stack.length > 0; }
    return false;
  }
  function* priority(G) {
    let cur = G.active, passes = 0;
    for (;;) {
      yield* settle(G); if (G.over) return;
      const a = yield { kind: 'priority', p: cur, actions: actions(G, cur) };
      if (!a || a.k === 'pass') {
        if (++passes < 2) { cur = other(cur); continue; }
        if (!G.stack.length) { if (yield* spill(G)) { passes = 0; cur = G.active; continue; } return; }
        const top = G.stack[G.stack.length - 1], paid = yield* rescue(G, () => { const r = resolveTop(G).next(); return r; }, top.name, top.spared = top.spared || new Set(), true); if (G.over) return;
        if (paid !== undefined) { passes = 0; cur = paid; continue; }
        yield* resolveTop(G); passes = 0; cur = G.active;
      } else if (yield* perform(G, cur, a)) passes = 0;
    }
  }

  // ---------- turn ----------
  const grass = (G, p) => [...onBf(G, 'Elephant Grass'), ...onBf(G, 'Propaganda'), ...onBf(G, 'Windborn Muse')].filter(c => c.ctrl === p).length;
  // Permanents that stop some creatures from attacking or blocking.
  const HALT = { 'Elephant Grass': (G, o, c) => o.ctrl !== c.ctrl && colorsOf(G, c).includes('B') }, STAY = {}, DODGE = {}, MUST = {};
  const canAttack = (G, p) => { if (G.noAttack) return []; const h = G.bf.filter(o => !o.faceDown && HALT[o.name] && !humble(G, o));
    return creatures(G, p).filter(c => ready(G, c) && !kwOf(G, c).includes('defender') && !c.pinned && !h.some(o => HALT[o.name](G, o, c))); };
  const walk = { mountainwalk: 'Mountain', islandwalk: 'Island', swampwalk: 'Swamp', forestwalk: 'Forest', plainswalk: 'Plains' };
  const canBlock = (G, b, a) => { const k = kwOf(G, a), m = kwOf(G, b); return !b.tapped && !b.pinned && !(colorsOf(G, b).includes('B') && onBf(G, 'Light of Day').length) && (!k.includes('flying') || m.includes('flying') || m.includes('reach')) && k.includes('shadow') === m.includes('shadow') && !(k.includes('fear') && !is(b, 'Artifact') && !colorsOf(G, b).includes('B')) && !k.includes('unblockable') && !Object.keys(walk).some(w => k.includes(w) && controls(G, b.ctrl, walk[w])) && !protects(G, a, tints(G, b)) && !(STAY[b.name] && !b.faceDown && !humble(G, b) && STAY[b.name](G, b, a)) && !(DODGE[a.name] && !a.faceDown && !humble(G, a) && DODGE[a.name](G, a, b)); };
  // Cards in the active player's graveyard that do something as combat begins.
  const FRAY = {};
  // Permanents that watch attacks being declared.
  const MARCH = {};
  const alive = (G, oid) => { const c = find(G, oid); return c && isCreature(G, c) ? c : null; };
  // When a creature attacks.
  const ATTACKS = {
    'Goblin Piledriver'(G, p, c) { const o = c.oid; trigger(G, p, c, '+2/+0 for each other attacking Goblin', { *resolve() { const x = find(G, o); if (x && G.combat) x.boost = (x.boost || 0) + 2 * G.combat.att.filter(y => y.a !== o && alive(G, y.a) && isGoblin(G, find(G, y.a))).length; } }); },
    'Xantid Swarm'(G, p, c) { trigger(G, p, c, `${G.names[other(p)]} can't cast spells this turn`, { target: G.v >= 7 ? undefined : 'opponent', *resolve(G) { G.p[other(p)].chant = true; log(G, `${G.names[other(p)]} can't cast spells this turn.`, p); } }); },
  };
  // When a creature blocks or becomes blocked, and when it attacks and isn't blocked.
  const BLOCKS = {}, FREE = {};
  // One round of combat damage: the first strikers, or everybody who hasn't struck yet. blows works out who hits whom for how much, deal does it.
  const strike = (G, first, struck) => deal(G, blows(G, first, struck));
  function deal(G, hits) { G.batch = new Set(); for (const h of hits) damage(G, ...h, true); G.batch = null; }
  function blows(G, first, struck) {
    const d = other(G.active), twice = c => !!G.cl && kwOf(G, c).includes('double strike'), quick = c => kwOf(G, c).includes('first strike') || twice(c), lethal = (a, b) => { const n = Math.max(0, pt(G, b)[1] - b.damage); return n && G.cl && kwOf(G, a).includes('deathtouch') ? 1 : n; };
    // What an attacker nobody blocked hits: the player, or the planeswalker it was sent at. A planeswalker that has left takes nothing.
    const at = x => x.at || 'p' + d;
    const hits = [], turnOf = c => first ? quick(c) : !struck.has(c.oid) || twice(c);
    for (const x of G.combat.att) {
      const a = alive(G, x.a), by = x.by.map(o => alive(G, o)).filter(Boolean);
      if (a && !x.noDamage && turnOf(a)) {
        let n = Math.max(0, pt(G, a)[0]); const src = { name: ref(a), card: a, ctrl: a.ctrl };
        if (!x.blocked) hits.push([src, at(x), n]);
        else if (G.v >= 4 && by.length) {
          const mine = x.split && x.split.n === n && x.split.for.join() === by.map(b => b.oid).join(), l = mine ? x.split.by : divide({ n, need: by.map(b => lethal(a, b)), trample: kwOf(G, a).includes('trample') });
          by.forEach((b, i) => { const k = l[i]; n -= k; if (k > 0) hits.push([src, b.oid, k]); }); if (n > 0) hits.push([src, at(x), n]);
        } else {
          const tr = kwOf(G, a).includes('trample');
          by.forEach((b, i) => { const need = Math.max(0, pt(G, b)[1] - b.damage), k = !tr && i === by.length - 1 ? n : Math.min(n, need); if (k > 0) hits.push([src, b.oid, k]); n -= k; });
          if (tr && n > 0) hits.push([src, at(x), n]);
        }
        if (first) struck.add(a.oid);
      }
      if (a) for (const b of by) if (turnOf(b)) { hits.push([{ name: ref(b), card: b, ctrl: b.ctrl }, a.oid, pt(G, b)[0]]); if (first) struck.add(b.oid); }
    }
    return hits;
  }
  // An attacker blocked by several creatures: its controller divides the damage among them as they like. With trample, what is left after a lethal amount for each may go to the player.
  function* assign(G, first, struck) {
    const quick = c => /first|double/.test(kwOf(G, c).join());
    for (const x of G.combat ? G.combat.att : []) {
      x.split = null; const a = alive(G, x.a), by = x.by.map(o => alive(G, o)).filter(Boolean), n = a && pt(G, a)[0]; if (!a || by.length < 2 || n <= 0 || x.noDamage || G.fog || (first ? !quick(a) : struck.has(a.oid) && !kwOf(G, a).includes('double strike'))) continue;
      const need = by.map(b => { const n = Math.max(0, pt(G, b)[1] - b.damage); return n && G.cl && kwOf(G, a).includes('deathtouch') ? 1 : n; }), trample = kwOf(G, a).includes('trample'), items = by.map(b => b.oid);
      const l = yield { kind: 'assign', p: a.ctrl, a: a.oid, items, need, n, trample, prompt: `Divide ${ref(a)}'s ${n} damage among its blockers` };
      if (fair({ n, need, trample }, l)) x.split = { for: items, by: l, n };
    }
  }
  // Is this a legal way to divide the damage?
  const fair = (q, l) => { if (!Array.isArray(l) || l.length !== q.need.length || l.some(k => !Number.isInteger(k) || k < 0)) return false; const left = q.n - l.reduce((s, k) => s + k, 0); return left === 0 || left > 0 && q.trample && l.every((k, i) => k >= q.need[i]); };
  // The plain way to divide it: kill as many as possible, the easiest first. Without trample, what is left goes to the last one hit.
  const divide = q => { let left = q.n; const l = q.need.map(() => 0), by = q.need.map((_, i) => i).sort((a, b) => q.need[a] - q.need[b]); let last = by[0]; for (const i of by) { if (left <= 0) break; l[i] = Math.min(left, q.need[i]); left -= l[i]; last = i; } if (left > 0 && !q.trample) l[last] += left; return l; };
  // Every step of the turn is noted, so the page can announce it.
  const phase = (G, step) => { G.step = step; G.fx.push({ t: 'step', step, turn: G.turn, p: G.active }); };
  function* combat(G) {
    const p = G.active, d = other(p); G.combat = null;
    if (G.v < 2 && !canAttack(G, p).length) return; // matches saved before the rule was complete replay as they were played
    phase(G, 'begincombat'); if (G.cl) for (const c of G.p[p].gy.slice()) if (FRAY[c.name]) FRAY[c.name](G, p, c); yield* priority(G); if (G.over) return;
    const l = canAttack(G, p); if (!l.length) return;
    phase(G, 'attack');
    // Elephant Grass: each attacker costs {2} more. Attackers are tapped before the cost is paid, so they can't help pay it.
    const tax = 2 * grass(G, d), dry = c => isCreature(G, c); let max = l.length;
    if (tax) { const st = reach(G, p, dry); while (max && !plan(G, p, cost(String(tax * max)), 0, st)) max--; if (!max) return; }
    // Creatures that attack each combat if able go along whatever the answer is.
    const must = l.filter(c => !c.faceDown && MUST[c.name] && !humble(G, c)).map(c => c.oid).slice(0, max), go = yield { kind: 'attack', p, options: l.map(c => c.oid), max, tax, must, prompt: 'Choose attackers' };
    const att = [...must, ...go.filter(o => !must.includes(o))].slice(0, max); if (!att.length) return;
    G.combat = { att: att.map(o => ({ a: o, by: [], blocked: false })) }; for (const o of att) find(G, o).went = G.turn;
    if (G.cl) for (const w of G.bf.filter(c => c.ctrl === d && walks(G, c.oid))) { const free = G.combat.att.filter(x => !x.at); if (!free.length) break; const l = yield { kind: 'choose', p, from: free.map(x => x.a), min: 0, max: free.length, prompt: `Pick who attacks this planeswalker. The rest attack ${G.names[d]}`, src: w.name, why: 'siege', about: w.oid }; for (const x of free) if (l.includes(x.a)) x.at = w.oid; if (l.length) log(G, `${l.map(o => ref(find(G, o))).join(', ')} ${l.length > 1 ? 'go' : 'goes'} for ${w.name}.`, p); }
    att.forEach(o => { const c = find(G, o); if (!kwOf(G, c).includes('vigilance')) tapIt(G, c); }); if (tax) pay(G, p, cost(String(tax * att.length)), dry); log(G, `${G.names[p]} attacks with ${att.map(o => ref(find(G, o))).join(', ')}.`, p);
    for (const o of att) { const c = find(G, o); if (c && !c.faceDown && ATTACKS[c.name] && !humble(G, c)) ATTACKS[c.name](G, p, c, att); }
    for (const c of G.bf.slice()) if (!c.faceDown && MARCH[c.name] && !humble(G, c)) MARCH[c.name](G, c, att);
    if (RULES.VEER) RULES.VEER(G, att);
    yield* priority(G); if (G.over) return;
    phase(G, 'block'); const live = G.combat.att.filter(x => alive(G, x.a)), bl = creatures(G, d).filter(b => live.some(x => canBlock(G, b, find(G, x.a))));
    if (live.length && bl.length) {
      const ans = yield { kind: 'block', p: d, attackers: live.map(x => x.a), options: bl.map(b => ({ b: b.oid, can: live.filter(x => canBlock(G, b, find(G, x.a))).map(x => x.a) })), prompt: 'Choose blockers' };
      for (const [b, a] of ans) { const x = live.find(y => y.a === a); x.by.push(b); x.blocked = true; log(G, `${cap(ref(find(G, b)))} blocks ${ref(find(G, a))}.`, d); }
    }
    for (const x of live) {
      if (x.by.length > 1 && G.v < 4) x.by = yield { kind: 'damageorder', p, a: x.a, items: x.by, prompt: `Who takes damage from ${ref(find(G, x.a))} first?` };
      const c = find(G, x.a); if (!c) continue;
      if (x.blocked) for (const o of [x.a, ...x.by]) { const y = find(G, o); if (y && !y.faceDown && BLOCKS[y.name] && !humble(G, y)) BLOCKS[y.name](G, y, x); }
      if (!x.blocked && !c.faceDown && FREE[c.name] && !humble(G, c)) FREE[c.name](G, p, c, x);
      if (!x.blocked && !c.faceDown && c.name === 'Goblin Vandal' && !humble(G, c)) trigger(G, p, c, 'You may pay {R} to destroy target artifact', { target: 'theirArtifact', *resolve(G, it) {
        if (plan(G, p, cost('R')) && (yield { kind: 'yesno', p, src: c.name, prompt: `Pay {R} to destroy ${nameOf(G, it.target)}? Goblin Vandal deals no combat damage.` })) { pay(G, p, cost('R')); destroy(G, find(G, it.target), p); x.noDamage = true; }
      } });
    }
    yield* priority(G); if (G.over) return;
    phase(G, 'damage');
    // First strikers deal their damage first, if there are any.
    const quick = c => /first|double/.test(kwOf(G, c).join()), any = G.combat.att.some(x => [x.a, ...x.by].some(o => alive(G, o) && quick(find(G, o)))), struck = new Set();
    for (const first of any ? [true, false] : [false]) {
      if (G.v >= 4) yield* assign(G, first, struck);
      yield* rescue(G, () => strike(G, first, new Set(struck)), 'Combat damage', new Set()); if (G.over) return; if (!G.combat) break;
      // Middle School: combat damage waits on the stack, so players can act before it lands. It lands even if the creature dealing it is gone by then.
      if (G.ms) { const hits = blows(G, first, struck).filter(h => h[2] > 0); if (hits.length) G.stack.push({ sid: 's' + G.sid++, ctrl: p, name: 'Combat damage', fight: true, hits, text: hits.map(([s, t, n]) => `${cap(s.name)} deals ${n} to ${nameOf(G, t)}`).join('. '), *resolve(G, it) { deal(G, it.hits); } }); }
      else strike(G, first, struck);
      yield* priority(G); if (G.over) return;
    }
    if (G.v >= 4) { phase(G, 'endcombat'); delayed(G, 'endcombat'); yield* priority(G); }
    G.combat = null;
  }
  function* payOrSac(G, p, c, k, what) {
    if (plan(G, p, k) && (yield { kind: 'yesno', p, src: c.name, prompt: `Pay ${what} to keep ${c.name}?` })) { pay(G, p, k); log(G, `${G.names[p]} pays ${what} for ${c.name}.`, p); return; }
    sacrifice(G, c);
  }
  function* discardOrSac(G, p, c) {
    const H = G.p[p].hand, [o] = H.length ? yield { kind: 'choose', p, from: H.map(x => x.oid), min: 0, max: 1, prompt: `Discard a card, or ${c.name} is sacrificed`, src: c.name, why: 'upkeep' } : [];
    const x = H.find(y => y.oid === o); if (x) { log(G, `${G.names[p]} discards ${x.name}.`, p); toss(G, p, x); } else sacrifice(G, c);
  }
  // Put cards back on top of the library: the first one picked is drawn first.
  function* backOnTop(G, p, cs, src) {
    const order = cs.length > 1 ? yield { kind: 'order', p, top: true, items: cs.map(c => ({ name: c.name, text: '' })), prompt: `${src}: pick the card you want to draw first, then the next`, src } : cs.map((_, i) => i);
    for (const i of order.slice().reverse()) move(G, cs[i], 'lib');
  }
  function* sylvan(G, p) {
    if (!(yield { kind: 'yesno', p, src: 'Sylvan Library', prompt: 'Draw two extra cards? Then pay 4 life or put back for each of two cards.' })) return;
    yield* draw(G, p, 2); const P = G.p[p], l = P.hand.filter(c => P.drawn.includes(c.oid)), n = Math.min(2, l.length); if (!n) return;
    const pick = l.length === n ? l.map(c => c.oid) : yield { kind: 'choose', p, from: l.map(c => c.oid), min: n, max: n, prompt: 'Choose two cards drawn this turn', src: 'Sylvan Library', why: 'sylvan' }, back = [];
    for (const o of pick) { const c = P.hand.find(x => x.oid === o); if (P.life >= 4 && (yield { kind: 'yesno', p, src: 'Sylvan Library', prompt: `Pay 4 life to keep ${c.name}? Otherwise it goes on top of your library.`, about: o })) { lose(G, p, 4); log(G, `${G.names[p]} pays 4 life (${P.life}).`, p); } else back.push(c); }
    if (back.length) { G.maybe = P.drawn; yield* backOnTop(G, p, back, 'Sylvan Library'); G.maybe = null; log(G, `${G.names[p]} puts ${back.length} card${back.length > 1 ? 's' : ''} back on top.`, p); }
  }
  // At the beginning of your upkeep: [text, what it does]
  const UPKEEP = {
    'Elephant Grass': ['Cumulative upkeep {1}', function* (G, p, c) { c.counters++; yield* payOrSac(G, p, c, cost(String(c.counters)), `{${c.counters}}`); }],
    'Solitary Confinement': ['Sacrifice it unless you discard a card', discardOrSac],
    Masticore: ['Sacrifice it unless you discard a card', discardOrSac],
    "Mirri's Guile": ['Look at your top three cards and put them back in any order', function* (G, p) { const l = G.p[p].lib.slice(0, 3); if (l.length > 1) yield* backOnTop(G, p, l, "Mirri's Guile"); }, true],
  };
  // At the beginning of each player's upkeep: [text, what it does (p is that player), when, target chosen by that player].
  const EACH = { 'Sulfuric Vortex': ['2 damage to the player whose turn it is', function* (G, p, c) { damage(G, { name: 'Sulfuric Vortex', ctrl: c.ctrl }, 'p' + p, 2); }] };
  // Anything else that happens as a player's upkeep begins, and as their draw step does.
  const DAWN = {}, DRAWN = {};
  // At the beginning of your upkeep, from your graveyard: [text, what it does, target, when].
  const GRAVE = { Gigapede: ['You may discard a card to return it to your hand', function* (G, p, c) {
    const P = G.p[p]; if (!P.hand.length) return; const [o] = yield { kind: 'choose', p, from: P.hand.map(x => x.oid), min: 0, max: 1, prompt: 'Discard a card to return Gigapede to your hand?', src: c.name, why: 'gigapede' };
    const x = P.hand.find(y => y.oid === o); if (x) { log(G, `${G.names[p]} discards ${x.name} and returns Gigapede to hand.`, p); toss(G, p, x); move(G, c, 'hand'); }
  }] };
  // At the beginning of the first main phase, and of the end step.
  const MAIN = {}, ENDS = { 'Ball Lightning'(G, p, c) { const oid = c.oid; trigger(G, c.ctrl, c, 'Sacrifice Ball Lightning', { *resolve() { const b = find(G, oid); if (b) sacrifice(G, b); } }); } };
  // Cards that do something from a graveyard as an end step begins.
  const DUSK = {};
  // Things set up earlier that happen once: { at: 'upkeep' or 'end', ctrl, src, text, resolve }.
  const later = (G, o) => { (G.later = G.later || []).push(o); };
  function delayed(G, at) { const l = (G.later || []).filter(o => o.at === at && !(o.on !== undefined && o.on !== G.active) && !(o.after && G.turn <= o.after)); if (!l.length) return; G.later = G.later.filter(o => !l.includes(o)); for (const o of l) trigger(G, o.ctrl, o.src, o.text, { resolve: o.resolve }); }
  // Which permanents stay tapped: STUCK by a rule of another permanent, or by their own text (data.stuck).
  const STUCK = { "Tsabo's Web": (G, o, c) => isLand(c) && (!!ABIL[c.name] || !!CARDS[c.name].cycle) };
  function* untap(G, p) {
    if (G.v >= 4 && onBf(G, 'Stasis').length) { for (const c of G.bf) if (c.ctrl === p) c.sick = false; return log(G, `${G.names[p]} skips the untap step.`, p); }
    const gone = G.bf.filter(c => c.ctrl === p && !c.faceDown && CARDS[c.name].phasing);
    for (const c of (G.out || []).filter(c => c.ctrl === p && !c.jail && !(c.on && G.out.some(x => x.jail && x.oid === c.on)))) { G.out.splice(G.out.indexOf(c), 1); G.bf.push(c); log(G, `${ref(c)} phases in.`, p); for (const a of G.out.filter(a => a.on === c.oid)) { G.out.splice(G.out.indexOf(a), 1); G.bf.push(a); } }
    const mine = G.bf.filter(c => c.ctrl === p); for (const c of mine) c.sick = false;
    for (const c of gone) { G.bf.splice(G.bf.indexOf(c), 1); G.out = G.out || []; G.out.push(c); mine.splice(mine.indexOf(c), 1); log(G, `${c.name} phases out.`, p); }
    if (onBf(G, 'Stasis').length) return log(G, `${G.names[p]} skips the untap step.`, p);
    const by = G.bf.filter(o => !o.faceDown && STUCK[o.name] && !humble(G, o)); let l = mine.filter(c => c.tapped && !c.stiff && !c.numb && !(!c.faceDown && CARDS[c.name].stuck && !humble(G, c)) && !by.some(o => !c.faceDown && STUCK[o.name](G, o, c)));
    for (const [n, f, max] of [['Winter Orb', isLand, 1], ['Static Orb', () => true, 2]]) if (onBf(G, n).some(o => !o.tapped)) {
      const some = l.filter(f); if (some.length <= max) continue;
      const pick = yield { kind: 'choose', p, from: some.map(c => c.oid), min: G.v < 4 ? 0 : max, max, prompt: `${n}: untap ${max === 1 ? 'one land' : 'two permanents'}`, src: n, why: 'orb' }; l = l.filter(c => !f(c) || pick.includes(c.oid));
    }
    if (G.old) for (const c of l.slice()) if (c.hold && find(G, c.hold) && !(yield { kind: 'yesno', p, src: c.name, prompt: `Untap ${c.name}? Then ${ref(find(G, c.hold))} goes back.`, about: c.oid, why: 'unhand' })) l.splice(l.indexOf(c), 1);
    for (const c of l) c.tapped = false; if (G.old) for (const c of mine) c.numb = false;
    for (const c of mine) if (c.away) { log(G, `${c.name} returns to ${G.names[p]}'s hand.`, p); move(G, c, 'hand'); }
  }
  function* turn(G) {
    const p = G.active, P = G.p[p]; G.turn++; P.landPlayed = 0; for (const Q of G.p) Q.drawn = []; G.noAttack = false; phase(G, 'untap');
    log(G, `Turn ${G.turn}: ${G.names[p]}`, p); G.log[G.log.length - 1].head = true;
    G.last = G.p.map(Q => Q.cast || 0); G.casts = G.dead = 0; G.quiet = null; P.veer = 0; for (const c of G.bf) if (c.wilt) { c.wilt = c.wilt.filter(w => w.by !== p); if (!c.wilt.length) c.wilt = null; } for (const Q of G.p) if (Q.hush) Q.hush = Q.hush.filter(h => h.by !== p); for (const Q of G.p) { Q.cast = Q.hurt = Q.plain = Q.fell = Q.bolts = Q.dumped = 0; Q.shields = []; } for (const c of G.bf) c.used = null;
    for (const c of G.bf) c.fresh = !c.tapped;
    yield* untap(G, p);
    phase(G, 'upkeep');
    if (G.old) for (const c of G.bf) if (c.vow && c.vow.includes(p)) { c.vow = c.vow.filter(q => q !== p); if (!c.vow.length) c.vow = null; }
    for (const c of G.bf.slice()) {
      if (c.faceDown || humble(G, c)) continue; const oid = c.oid, d = CARDS[c.name];
      if (c.ctrl === p) {
        if (d.fade) trigger(G, p, c, 'Fading: remove a fade counter', { *resolve() { const w = find(G, oid); if (!w) return; if (w.counters > 0) { w.counters--; log(G, `${w.name} fades to ${w.counters}.`, p); } else sacrifice(G, w); } });
        if (c.echo) { if (G.v >= 4) c.echo = false; trigger(G, p, c, 'Echo ' + braces(d.echo), { *resolve() { const x = find(G, oid); if (x) { x.echo = false; yield* payOrSac(G, p, x, cost(d.echo), braces(d.echo)); } } }); }
        if (UPKEEP[c.name]) { const [text, resolve, gone] = UPKEEP[c.name]; trigger(G, p, c, text, { *resolve() { const x = find(G, oid); if (x || gone) yield* resolve(G, p, x || c); } }); }
      }
      if (DAWN[c.name]) DAWN[c.name](G, p, c);
      if (EACH[c.name]) { const [text, resolve, when, target] = EACH[c.name]; if (!when || when(G, p, c)) trigger(G, target ? p : c.ctrl, c, text, { target, *resolve(G, it) { yield* resolve(G, p, find(G, oid) || c, it, !!find(G, oid)); } }); }
    }
    for (const c of P.gy) if (GRAVE[c.name]) { const oid = c.oid, [text, resolve, target, when] = GRAVE[c.name]; if (!when || when(G, p, c)) trigger(G, p, c, text, { target, *resolve(G, it) { if (c.oid === oid && c.zone === 'gy') yield* resolve(G, p, c, it); } }); }
    delayed(G, 'upkeep');
    yield* priority(G); if (G.over) return;
    if (confined(G, p) || G.p[p].noDraw || onBf(G, 'Necropotence').some(c => c.ctrl === p) || G.v >= 4 && G.turn === 1) log(G, `${G.names[p]} skips the draw step.`, p);
    else {
      phase(G, 'draw'); if (G.turn > 1) yield* draw(G, p, 1);
      for (const c of G.bf.slice()) if (!c.faceDown && DRAWN[c.name] && !humble(G, c)) DRAWN[c.name](G, p, c);
      for (const c of onBf(G, 'Sylvan Library')) if (c.ctrl === p) trigger(G, p, c, 'You may draw two more, then pay 4 life or put back for each', { *resolve() { yield* sylvan(G, p); } });
      yield* priority(G); if (G.over) return;
    }
    phase(G, 'main1'); delayed(G, 'main'); for (const c of G.bf.slice()) if (!c.faceDown && MAIN[c.name] && !humble(G, c)) MAIN[c.name](G, p, c); yield* priority(G); if (G.over) return;
    yield* combat(G); G.combat = null; if (G.over) return;
    phase(G, 'main2'); delayed(G, 'main'); yield* priority(G); if (G.over) return;
    phase(G, 'end');
    for (const c of G.bf.slice()) if (!c.faceDown && ENDS[c.name] && !humble(G, c)) ENDS[c.name](G, p, c);
    emblem(G, p, 'end');
    for (const P of G.p) for (const c of P.gy.slice()) if (DUSK[c.name]) DUSK[c.name](G, P, c);
    delayed(G, 'end');
    yield* priority(G); if (G.over) return;
    do {
      G.step = 'cleanup'; if (G.old) delayed(G, 'cleanup');
      if (P.hand.length > 7) yield* discard(G, p, P.hand.length - 7, 'Hand size');
      for (const c of G.v < 4 ? G.bf : [...G.bf, ...(G.out || [])]) { c.damage = c.boost = c.tough = c.regen = 0; c.ape = c.ink = null; c.gain = c.quick ? ['haste'] : null; c.noRegen = c.pinned = c.maze = false; c.lost = c.bled = null; c.aegis = c.puffs = 0; c.twist = c.doom = c.ash = false; c.brand = null; c.safe = 0; if (c.borrow) { c.borrow = null; tapIt(G, c); } } for (const Q of G.p) { Q.abeyance = Q.chant = Q.channel = false; Q.shields = []; } G.shift = null; G.fog = false;
      for (const e of (G.loans || []).splice(0)) { const x = find(G, e.oid); if (x) { x.ctrl = e.to; x.sick = true; } }
      yield* settle(G); if (G.over) return;
      if (!G.stack.length) break; yield* priority(G); if (G.over) return;
    } while (true);
    G.noAttack = false; if (P.extra) P.extra--; else { G.active = other(p); const Q = G.p[G.active]; if (Q.skip) { Q.skip--; log(G, `${G.names[G.active]} skips a turn.`, G.active); G.active = p; } }
    // Time Vault: skip a turn to untap it.
    if (G.old) for (;;) {
      const q = G.active, v = onBf(G, 'Time Vault').find(c => c.ctrl === q && c.tapped); if (!v || !(yield { kind: 'yesno', p: q, src: 'Time Vault', prompt: 'Skip your next turn to untap Time Vault?', why: 'vault', about: v.oid })) break;
      v.tapped = false; log(G, `${G.names[q]} skips a turn and untaps Time Vault.`, q); if (G.p[q].extra) G.p[q].extra--; else G.active = other(q);
    }
  }
  function* game(G) {
    yield* opening(G); yield* play(G, turn);
  }
  // Shuffle, draw seven, and decide on mulligans.
  function* opening(G) {
    const need = [0, 0], done = [false, false];
    for (const P of G.p) { shuffle(G, P.lib); }
    const deal = p => { for (let i = 0; i < 7; i++) move(G, G.p[p].lib[0], 'hand'); };
    deal(0); deal(1);
    while (!done[0] || !done[1]) for (const p of [G.active, other(G.active)]) if (!done[p]) {
      const keep = need[p] >= 7 || (yield { kind: 'mulligan', p, count: need[p] });
      if (keep) { done[p] = true; log(G, `${G.names[p]} keeps ${7 - need[p]} cards.`, p); if (need[p]) { const b = yield { kind: 'choose', p, from: G.p[p].hand.map(c => c.oid), min: need[p], max: need[p], prompt: `Put ${need[p]} on the bottom`, why: 'bottom' }; b.forEach(o => move(G, G.p[p].hand.find(c => c.oid === o), 'lib', 'bottom')); } }
      else { need[p]++; log(G, `${G.names[p]} takes a mulligan.`, p); while (G.p[p].hand.length) move(G, G.p[p].hand[0], 'lib'); shuffle(G, G.p[p].lib); deal(p); }
    }
    // Leylines may begin the game on the battlefield.
    if (G.cl) for (const p of [G.active, other(G.active)]) for (const c of G.p[p].hand.filter(c => CARDS[c.name].leyline)) if (yield { kind: 'yesno', p, src: c.name, prompt: `Begin the game with ${c.name} on the battlefield?`, why: 'leyline' }) { log(G, `${G.names[p]} begins the game with ${c.name}.`, p); yield* enter(G, c, p); }
  }
  // Turns until the game ends. Karn Liberated can begin it again.
  function* play(G, step) {
    for (;;) {
      while (!G.over) yield* step(G);
      if (!G.again) return; const again = G.again; G.again = null; G.over = false; yield* again(G);
    }
  }
  // Karn: every other card goes back into its owner's library, and the game starts over with p first.
  function* restart(G, p, keep) {
    for (const c of G.bf.slice()) { G.bf.splice(G.bf.indexOf(c), 1); if (c.token) continue; const n = c.real || c.name; Object.assign(c, CLEAN, { zone: 'none', name: n, real: null, ctrl: c.owner }); G.p[c.owner].lib.push(c); }
    for (const c of (G.out || []).splice(0)) if (!c.token) { Object.assign(c, CLEAN); G.p[c.owner].lib.push(c); }
    for (const s of G.stack.splice(0)) if (s.card) G.p[s.card.owner].lib.push(s.card);
    G.p.forEach(P => { for (const z of ['hand', 'gy', 'exile']) for (const c of P[z].splice(0)) if (!keep.includes(c)) P.lib.push(c); for (const c of P.lib) { Object.assign(c, CLEAN, { zone: 'lib', oid: G.oid++ }); } Object.assign(P, { life: 20, poison: 0, extra: 0, skip: 0, pool: [0, 0, 0, 0, 0, 0], drewEmpty: false, will: 0, bitter: 0, veer: 0, landed: 0, hush: null, emb: null }); });
    for (const c of keep) G.p[c.owner].exile.push(c);
    G.trig = []; G.later = []; G.combat = null; G.now = null; G.turn = 0; G.active = p; log(G, 'The game starts again.'); yield* opening(G);
    G.wave = []; for (const c of keep) yield* enter(G, c, p); const w = G.wave; G.wave = null; for (const c of w) seen(G, c); if (keep.length) log(G, `${G.names[p]} begins with ${keep.map(c => c.name).join(', ')}.`, p);
  }

  // ---------- running a game ----------
  // Naming a card, picking a color or a number: said out loud, so it goes into the log, and into fx for the table to show.
  function aloud(G, q, a) {
    if (a === null || a === undefined || q.why === 'peek' || q.why === 'consult' && q.kind !== 'name') return;
    const t = q.kind === 'name' ? String(a).replace(/^!/, '') : q.kind === 'number' ? q.why === 'share' ? `${a} ${q.prompt.split(': ').pop()}` : String(a) : q.kind === 'mode' && !q.piles && q.options[a]; if (!t) return;
    G.fx.push({ t: 'call', by: q.p, kind: q.kind, src: q.src, what: t, about: q.about });
    if (q.why !== 'consult') log(G, `${G.names[q.p]} ${q.kind === 'name' ? 'names' : 'chooses'} ${t}${q.src ? ` (${q.src})` : ''}.`, q.p);
  }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // The colours a deck can spend, so any-colour mana is planned only in those.
  const inks = list => list.length ? [...new Set(list.map(([n]) => { const c = CARDS[n]; return c.cost + (c.madness || '') + (c.echo || '') + (c.buyback || '') + (c.kick2 || '') + (c.kicker || '') + (c.morph || '') + (c.cycle || '') + (c.flash && !/^sac/.test(c.flash) ? c.flash : '') + (c.hybrid || []).join('') + (c.tint || '') + (ABIL[n] || []).map(a => a.mana || '').join(''); }).join('').replace(/[^WUBRG]/g, ''))].join('') : '';
  // setup: { old (an Old School match: mana burn and that format's cards), cl (with old: a Classic Legacy match, without mana burn), burn (with cl: mana burn all the same, for Middle School and for a deck of the player's own in an older format), ms (Middle School: combat damage uses the stack, and Wishes reach cards in exile), v (the rules version a match began with), up, up4, up5, up6 (a match from before version 3, 4, 5 or 6 follows it after this many answers), seed, sides (the sideboards, for Living Wish), names:[a,b], lists:[[[name,count]..],..], first }. prep(G) lets a test arrange the table.
  function start(setup, prep) {
    const G = { v: setup.v || 1, old: !!setup.old, ...(setup.cl ? { cl: true, cool: !setup.burn } : {}), ...(setup.ms ? { ms: true } : {}), seed: setup.seed, names: setup.names, active: setup.first || 0, decks: setup.decks, turn: 0, step: 'mulligan', bf: [], stack: [], trig: [], log: [], fx: [], oid: 1, sid: 1, over: false, winner: null, rand: rng(setup.seed) };
    let id = 0;
    const cards = (list, p, zone) => (list || []).flatMap(([name, n]) => Array.from({ length: n }, () => ({ id: id++, name, owner: p, ctrl: p, zone, ...CLEAN, oid: G.oid++ })));
    G.p = [0, 1].map(p => ({ life: 20, pool: [0, 0, 0, 0, 0, 0], landPlayed: 0, hand: [], gy: [], exile: [], drawn: [], seen: [], side: [], cols: inks([...setup.lists[p], ...((setup.sides || [])[p] || [])]), lib: cards(setup.lists[p], p, 'lib') }));
    if (setup.sides) G.p.forEach((P, p) => { P.side = cards(setup.sides[p], p, 'side'); });
    const M = { G, req: null, answers: [] }; let gen;
    if (prep) { prep(G); gen = (function* () { yield* play(G, prep.run || turn); })(); } else gen = game(G);
    M.answer = a => { if (M.req) aloud(G, M.req, a); M.answers.push(a); if (M.answers.length > setup.up) G.v = 3; if (M.answers.length > setup.up4) G.v = 4; if (M.answers.length > setup.up5) G.v = 5; if (M.answers.length > setup.up6) G.v = 6; if (M.answers.length > setup.up7 && G.v < 7) { G.v = 7; for (const c of G.bf) if (c.ctrl !== c.owner && !c.got && !c.borrow) c.got = c.ctrl; } if (M.answers.length > setup.up8) G.v = 8; if (M.answers.length > setup.up9) G.v = 9; if (M.answers.length > setup.up10) G.v = 10; const r = gen.next(a); M.req = r.done ? null : r.value; return M.req; };
    M.req = gen.next().value || null;
    return M;
  }
  function replay(setup, answers) { const M = start(setup); for (const a of answers) M.answer(a); return M; }

  // Everything the card rules in rules.js build on.
  const RULES = { SPELL, ETB, ABIL, ALT, LORD, SIZE, BONUS, WEAR, LEAVE, DIES, MOURN, GONE, ENTERS, AURA, hosts, SEES, START, DRAWS, HITS, HURT, PER, MAKES, TARGETS, STATE, CASTS, TAX, CYCLE, CYCLED, FACEUP, HALT, STAY, DODGE, MUST, SACKED, able, TOSSED, DUSK, ATTACKS, MARCH, BLOCKS, FREE, GAINS, WEARS, UPKEEP, EACH, GRAVE, MAIN, ENDS, STUCK, DAWN, DRAWN, WARD, GUARD, MILLED, WAKES, JOINS, CARRIES, BANS, LENDS, SECOND, DORMANT, BURIED, HAUNTED, SHELL, BLANK, SELF, GRANTS, SWELLS, EMBLEM, FRAY, grow, walks, symbols, shrink, poison, clone, seen, sheltered, steel, tints, quash, mark, reachLib, restart, rodded, stripped, drain, slot, delayed,
    is, log, ref, cap, move, enter, trigger, token, sacrifice, destroy, destroyAll, draw, mill, lose, gain, damage, discard, toss, shuffle, search, toHand, toTop, showHand, pickCreature, counter, counterTax, copySpell, later, rise, chooseX, tapIt, addCost, pay, payOrSac, discardOrSac, backOnTop, landSubs, controls, colored, abilities, wreck, wipe, burn, sac, tap, tapSac, braces, alive, humble, protects, sorcerySpeed, quit, mimic, isSpell, colorBf, colorSp, total, inPlay, isPerm, PM_TYPES, reach, outside, wished };
  Object.assign(root.PM, { RULES, arabian: n => !!ARABIAN[n], barred, sorcerySpeed, subsOf, isGoblin, colorsOf, kwOf, threshold, ready, muted, confined, makes, spellCost, landDrops, grass, card, types: PM_TYPES, token, setUp, CLEAN, start, replay, find, base, pt, isCreature, isLand, isBasic, creatures, actions, legal, nameOf, reach, plan, cost, canBlock, canAttack, onBf, mountains, spells, SPELL, ABIL, abilsOf, other, COLORS, trial, divide, fair, _t: { priority, turn, enter, move, settle, perform } });
})(typeof window !== 'undefined' ? window : globalThis);
