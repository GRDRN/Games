// The page: front screen, table, questions, sideboarding, saving and undo.
(function () {
  const { CARDS, DECKS, esc, syms, sym, cardHTML, tileHTML, handHTML, find, pt, isCreature, isLand, base } = PM;
  const $ = q => document.querySelector(q), app = $('#app'), sheet = $('#sheet'), toast = $('#toast'), stage = PM.stage;
  const KEY = 'premodern-duel-1', PALS = 'premodern-duel-friend', STEP = { mulligan: 'Opening hands', untap: 'Untap', upkeep: 'Upkeep', draw: 'Draw', main1: 'First main phase', begincombat: 'Beginning of combat', attack: 'Attackers', block: 'Blockers', damage: 'Combat damage', endcombat: 'End of combat', main2: 'Second main phase', end: 'End step', cleanup: 'Cleanup' };
  // Which player sits at this screen. Against the computer always the first; the friend who joins a match is the second.
  let ME = 0, AI = 1;
  // S is everything that gets saved. A game is its setup plus the list of answers given so far.
  let S = null, M = null, mind = {}, timer = 0, sel = [], pairs = [], picked = null, view = null, lastLife = [20, 20], endTurn = -1, shown = -1, auto = false, paying = false, wide = false, seen = null, seenAt = 0, faceUp = new Set();
  // What is being announced: the step on show, how far the notes have been read, the turn being passed, the step to be asked about again, and the computer's pause for thought.
  let told = null, telling = false, toldAt = 0, skip = -1, again = '', musing = false, mused = -1, thought = -1;
  const opts = { full: false, hold: false, fast: false };
  const load = (key = KEY) => { try { return JSON.parse(localStorage.getItem(key)); } catch { return null; } };
  const save = () => { try { S ? localStorage.setItem(S.friend ? PALS : KEY, JSON.stringify({ ...S, answers: M ? M.answers : [], opts })) : localStorage.removeItem(KEY); } catch { } };
  // The name typed under Play a friend stays on the device and goes only to the friend. PM.talk.named keeps it to plain letters, so it is safe in the page.
  const WHO = 'premodern-duel-name', myName = () => { try { return PM.talk.named(localStorage.getItem(WHO) || ''); } catch { return ''; } }, buddy = () => S && S.friend ? S.friend.name || '' : pal && pal.name || '', bud = () => buddy() || 'your friend', Bud = () => buddy() || 'Your friend';
  const foe = () => S && S.friend ? Bud() : 'The computer', foeIn = () => S && S.friend ? bud() : 'the computer', foes = () => foe() + "'s";
  const G = () => M.G;
  const cardBy = oid => PM.card(G(), oid), names = Object.keys(DECKS).filter(k => !DECKS[k].own), kin = () => FORMATS[format].decks, deck = p => DECKS[S.decks[p]], copy = l => l.map(x => x.slice());
  // The decks picked on the front page, remembered for the next match
  // How the cards look, on this device: the old border, or borderless
  const LOOK = 'premodern-duel-look', dress = v => { document.documentElement.classList.toggle('old', v !== 'borderless'); }; let look = 'old'; try { look = localStorage.getItem(LOOK) || 'old'; } catch { } dress(look);
  // Full screen, where the browser allows it. The Android app already fills the screen, and iPhones don't offer it to pages.
  const D = document, root = D.documentElement, canFull = !!(root.requestFullscreen || root.webkitRequestFullscreen) && (D.fullscreenEnabled || D.webkitFullscreenEnabled) !== false && !!(D.fullscreenEnabled || D.webkitFullscreenEnabled), isFull = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
  const goFull = on => { try { let w = on ? (root.requestFullscreen || root.webkitRequestFullscreen).call(root, { navigationUI: 'hide' }) : (D.exitFullscreen || D.webkitExitFullscreen).call(D); if (on && phone()) w = Promise.resolve(w).then(turned); if (w && w.catch) w.catch(() => { }); } catch { } };
  // On a phone the match is played sideways. Where the browser allows it the screen turns by itself with full screen; otherwise a note asks for it.
  const phone = () => matchMedia('(pointer:coarse)').matches && Math.min(innerWidth, innerHeight) < 600, turned = () => { try { const w = screen.orientation.lock('landscape'); if (w && w.catch) w.catch(() => { }); } catch { } };
  let upright = false; const sideways = () => { if (canFull && phone()) { goFull(true); } };
  function turnNote() {
    const want = !upright && S && ['game', 'over'].includes(S.phase) && phone() && innerWidth < innerHeight * 1.25, on = $('#turn'); if (!want) { if (on) on.remove(); return; } if (on) return;
    const d = D.createElement('div'); d.id = 'turn'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Turn your phone sideways'); d.innerHTML = `<svg viewBox="0 0 64 64" width="92" height="92" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="8" width="22" height="40" rx="4" opacity=".45"/><rect x="18" y="34" width="40" height="22" rx="4"/><path d="M36 10c9 0 15 6 15 15M46 20l5 5 5-5"/></svg><h2>Turn your phone sideways</h2><p>The table is laid out for a wide screen.</p>${canFull ? '<button class="main" data-a="full">Turn it for me</button>' : '<p class="soft">If nothing happens, switch on auto-rotate in your phone\'s quick settings.</p>'}<button class="quiet" data-a="upright">Play upright anyway</button>`; D.body.append(d);
  }
  const fullBtn = cls => canFull ? `<button class="fsb ${cls}" data-a="full" aria-label="${isFull() ? 'Leave full screen' : 'Full screen'}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${isFull() ? 'M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6' : 'M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6'}"/></svg></button>` : '';
  const PICK = 'premodern-duel-decks'; FORMAT = 'premodern-duel-format';
  // The formats, each with its own decks and its own last picks. Decks only face others of the chosen format.
  const FORMATS = {
    premodern: { title: 'Premodern', pick: ['replenish', 'sligh'], key: PICK, has: k => PM.formatOf(DECKS[k]) === 'premodern', text: 'Fourth Edition to Scourge, 1995 to 2003. The 30 most played decks of 2026, numbered by their place, and one extra.' },
    oldschool: { title: 'Old School', pick: ['thedeck', 'erhnamgeddon'], key: PICK + '-old', has: k => PM.formatOf(DECKS[k]) === 'oldschool', text: 'Alpha to Fallen Empires, 1993 and 1994, with nine tournament decks from 2015 and 2016. Two rules differ: mana you leave unspent at the end of a phase burns you, and Chaos Orb destroys one permanent you choose.' },
    aaa: { title: 'AAA', pick: ['aaanecro', 'aaazoo'], key: PICK + '-aaa', has: k => PM.formatOf(DECKS[k]) === 'aaa', text: 'Alpha to Alliances, 1993 to 1996, with eleven tournament decks from 2023 to 2025. No cards are played for ante. Unspent mana burns you, and Chaos Orb destroys one permanent you choose.' },
    classic: { title: 'Classic Legacy', pick: ['clbant', 'clthreshold'], key: PICK + '-classic', has: k => PM.formatOf(DECKS[k]) === 'classic', text: 'Alpha to Rise of the Eldrazi, 1993 to 2010, with twelve tournament decks from 2020 to 2024. Spells from before planeswalkers and modern keywords meet Jace, storm, dredge and Tarmogoyf. Unspent mana is simply lost.' },
    middle: { title: 'Middle School', pick: ['mslandstill', 'msgoblins'], key: PICK + '-middle', has: k => PM.formatOf(DECKS[k]) === 'middle', text: 'Fourth Edition and Ice Age to Scourge, 1995 to 2003, with thirteen league and tournament decks. Like Premodern, but with Force of Will and Necropotence, and with the rules of the time: combat damage waits on the stack, so you can act before it lands, unspent mana burns you, and Wishes can fetch your exiled cards.' },
    ninetyfive: { title: 'Old School 95', pick: ['nfuwr', 'nfblack'], key: PICK + '-ninetyfive', has: k => PM.formatOf(DECKS[k]) === 'ninetyfive', text: 'Alpha to Homelands, 1993 to 1995, with nine tournament decks from 2018 and 2020. The power of Old School meets Ice Age: Necropotence, Zuran Orb, Land Tax and Incinerate. Unspent mana burns you, and Chaos Orb destroys one permanent you choose.' },
    vintage: { title: 'Old Frame Vintage', pick: ['vhulk', 'vrobots'], key: PICK + '-vintage', has: k => PM.formatOf(DECKS[k]) === 'vintage', text: 'Every old-border set, Alpha to Scourge, 1993 to 2003, with thirteen tournament decks. Eight of them are the top eight of the 2026 World Championship. The strongest cards ever printed are here, one copy each: the Moxes, Yawgmoth\'s Will, Tolarian Academy and Time Vault. Unspent mana is simply lost.' },
    modern15: { title: '2015 Modern', pick: ['mjund', 'mtwin'], key: PICK + '-modern15', has: k => PM.formatOf(DECKS[k]) === 'modern15', text: 'Eighth Edition to Magic Origins, 2003 to 2015, with thirteen tournament decks from 2015, most of them from Grand Prix Oklahoma City and the World Championship. Modern as it stood that summer: Splinter Twin, Liliana, infect and Urza lands. Unspent mana is simply lost.' },
    prefire: { title: 'PreFIRE Modern', pick: ['phumans', 'pphoenix'], key: PICK + '-prefire', has: k => PM.formatOf(DECKS[k]) === 'prefire', text: 'Eighth Edition to Ravnica Allegiance, 2003 to 2019, before Modern Horizons changed the format. Thirteen Modern tournament decks from 2014 to 2019 that PreFIRE\'s banned list still allows, most of them from the London Mythic Championship and Grands Prix: Humans, Izzet Phoenix, Death\'s Shadow, Dredge and Birthing Pod. Unspent mana is simply lost.' }
  };
  for (const f in FORMATS) { const F = FORMATS[f]; F.decks = names.filter(F.has); F.first = F.pick.slice(); try { const l = JSON.parse(localStorage.getItem(F.key)); if (l.length === 2 && l.every(k => Object.hasOwn(DECKS, k) && F.has(k))) F.pick = l; } catch { } }
  let format = 'premodern'; try { const f = localStorage.getItem(FORMAT); if (Object.hasOwn(FORMATS, f)) format = f; } catch { }
  let pick = FORMATS[format].pick;
  const setFormat = f => { format = f; pick = FORMATS[f].pick; try { localStorage.setItem(FORMAT, f); } catch { } }, home = k => { if (!FORMATS[format].has(k)) setFormat(Object.keys(FORMATS).find(f => FORMATS[f].has(k))); }, choose = (p, k) => { home(k); pick[p] = k; try { localStorage.setItem(FORMATS[format].key, JSON.stringify(pick)); } catch { } };
  // A line under a deck's name: its rank, or for Old School how it did.
  const standing = k => DECKS[k].own ? 'Your deck' : DECKS[k].old ? DECKS[k].by.split(', ')[1].replace(/^./, c => c.toUpperCase()) + (/^[^,]*, [^,]*, \d+(st|nd|rd|th) /.test(DECKS[k].by) ? ' at the ' : ', ') + DECKS[k].by.split(', ').slice(2).join(', ').replace(/ \(.*/, '') : DECKS[k].rank ? `No. ${DECKS[k].rank}` : 'Extra';

  // ---------- match ----------
  // A deck of your own goes into a match as a copy, under a name that belongs to its seat, so changing or deleting it later doesn't touch the match.
  const bring = (keys, defs) => { const own = keys.map((k, i) => { const d = defs ? defs[i] : PM.mine.decks[k]; return d ? PM.mine.clean(d) : null; }); return { decks: keys.map((k, i) => own[i] ? 'own' + i : k), ...(own.some(Boolean) ? { own } : {}) }; }, unpack = s => (s.own || []).forEach((d, i) => { if (d) PM.mine.show('own' + i, d); });
  function newMatch() {
    seat(0); if (pal) hangUp(); const raw = pick.find(k => !PM.mine.ready(k)); if (raw) { S = null; return open(raw); }
    const side = bring(pick); unpack(side); S = { ...side, score: [0, 0], lists: side.decks.map(k => ({ main: copy(DECKS[k].main), side: copy(DECKS[k].side) })), first: Math.random() < .5 ? 0 : 1, phase: 'game' };
    startGame();
  }
  // What the match text calls the players. Deck names stay hidden during a match: hold a player's picture to see one.
  let NAMES = ['You', 'Opponent'];
  function seat(p) { if (p === ME) return; ME = p; AI = 1 - p; NAMES = p ? ['Opponent', 'You'] : ['You', 'Opponent']; stage.seat(p); }
  // In the log a friend goes by their name.
  const callThem = n => { NAMES[AI] = n || 'Opponent'; if (M) { M.G.names = NAMES; S.setup.names = NAMES; } };
  function startGame() {
    S.lists.forEach(l => [...l.main, ...l.side].forEach(x => PM.artOf(x[0]))); S.phase = 'game'; S.hold = null; S.setup = { v: 10, ...PM.mine.rules(Object.keys(FORMATS).find(f => FORMATS[f].has(S.decks[ME])), S.lists), seed: S.friend ? S.friend.seed : Math.floor(Math.random() * 2 ** 31), names: NAMES, decks: S.decks, lists: S.lists.map(l => copy(l.main)), sides: S.lists.map(l => copy(l.side)), first: S.first };
    M = PM.start(S.setup); reset(); toldAt = 0; PM.sound.play('shuffle', .1); next();
  }
  function reset() { paying = wide = false; mind = {}; sel = []; pairs = []; picked = null; view = null; endTurn = -1; shown = -1; seen = told = null; telling = musing = false; mused = thought = skip = -1; again = ''; calling = null; hush(); seenAt = toldAt = calledAt = M ? G().fx.length : 0; if (M) lastLife = G().p.map(P => P.life); }
  function gameOver() {
    const w = G().winner; if (S.phase !== 'game') return; S.hold = null; holding = false;
    if (w >= 0) { S.score[w]++; S.first = 1 - w; }
    if (S.friend) S.friend.old = { g: S.friend.g, l: M.answers.slice() }; S.last = { w, why: G().why }; S.phase = 'over'; save(); tellPal(); if (w >= 0) PM.sound.play(w === ME ? 'win' : 'lose', .5);
  }
  // The plan written on the deck's page, or one worked out from the two lists.
  const planFor = (k, foe) => PM.written(k, foe) || PM.board(k, foe);
  const matchDone = () => S.score.includes(2);
  function toSide() {
    if (!S.boarded && !S.friend) { S.boarded = true; const l = S.lists[AI], P = planFor(S.decks[AI], S.decks[ME]); swap(l.main, l.side, P.out); swap(l.side, l.main, P.in); }
    S.phase = 'side'; M = null; view = null; save(); render();
  }
  function swap(from, to, plan) { for (const n in plan) for (let i = 0; i < plan[n]; i++) moveOne(from, to, n); }
  function moveOne(from, to, n) { const a = from.find(x => x[0] === n && x[1] > 0); if (!a) return; a[1]--; const b = to.find(x => x[0] === n); b ? b[1]++ : to.push([n, 1]); }
  const count = l => l.reduce((n, x) => n + x[1], 0);

  // ---------- the flow of questions ----------
  // Would stopping here give the player something worth doing?
  const set = t => new Set(t.split('; ')), KILL = set("Swords to Plowshares; Vendetta; Reprisal; Gempalm Incinerator; Parallax Wave; Goblin Sharpshooter; Mogg Fanatic; Seal of Fire; Masticore; Grim Lavamancer; Smother; Dominate; Diabolic Edict; Snuff Out; Ghastly Demise; Funeral Charm; Pyrokinesis; Volcanic Spray; Simoon; Hail Storm; Snap; Waterfront Bouncer; Hibernation; Cabal Pit; Thrashing Wumpus; Whipcorder; Triskelion; Ice; Terror; Psionic Blast; Royal Assassin; King Suleiman; Icatian Javelineers"), BREAK = set("Viashino Heretic; Rack and Ruin; Artifact Mutation; Seal of Cleansing; Naturalize; Disenchant; Aura of Silence; Ray of Revelation; Goblin Tinkerer; Overload; Tranquil Domain; Scour; Abolish; Shatter; Divine Offering; Scavenger Folk");
  // Cards nobody wants to be asked about on every opposing spell. LATE ones are offered at the end of the other turn instead.
  const NEVER = set("Food Chain; Voltaic Key; Time Vault; Trade Routes; Strip Mine; Feldon's Cane; Urborg; Hammerheim; Sage of Lat-Nam; Atog; Wasteland; Dust Bowl; Rishadan Port; Skirk Prospector; High Market; Phyrexian Furnace; Dark Ritual; Cabal Ritual; Putrid Imp; Zuran Orb; Dark Heart of the Wood; Hermit Druid; Yavimaya Elder; Phyrexian Devourer; Volrath's Shapeshifter; Quirion Ranger; Wirewood Symbiote; Cavern Harpy; Palinchron; Sylvan Safekeeper; Altar of Dementia; Ravenous Baloth"),
    LATE = set("Mystical Tutor; Vampiric Tutor; Memory Jar; Ancestral Recall; Millstone; Land's Edge; Clairvoyance; Ray of Erasure; Headstone; Jayemdae Tome; Library of Alexandria; Greed; Weathered Wayfarer; Enlightened Tutor; Worldly Tutor; Sterling Grove; Barren Moor; Tranquil Thicket; Secluded Steppe; Lonely Sandbar; Cloud of Faeries; Unearth; Krosan Tusker; Eternal Dragon; Withered Wretch; Cursed Scroll; Krosan Reclamation; Gaea's Blessing; Intuition; Decree of Silence; Decree of Justice; Opt; Impulse; Fact or Fiction; Accumulated Knowledge; Skeletal Scrying; Words of Wisdom; Meditate; Stroke of Genius; Tolarian Winds; Flash of Insight; Frantic Search; Cunning Wish; Gush; Hunting Pack; Mind Stone; Survival of the Fittest; Skyshroud Poacher; Phyrexian Processor; Rejuvenation Chamber; Jester's Cap; Cephalid Coliseum; Karn, Silver Golem; Vision Charm; Shallow Grave; Fling; Nevinyrral's Disk; Goblin Welder"),
    OUTLET = set("Giant Growth; Pendelhaven; Sage of Lat-Nam; Atog; High Market; Siege-Gang Commander; Skirk Prospector; Cavern Harpy; Palinchron; Quirion Ranger; Wirewood Symbiote; Altar of Dementia; Ravenous Baloth; Sylvan Safekeeper; Mother of Runes; Masticore; Yavimaya Elder; Fling; Zuran Orb"), LANDMEN = set("Treetop Village; Mishra's Factory; Faerie Conclave; Ghitu Encampment"),
    PUMP = set("Giant Growth; Pendelhaven; Shivan Dragon; Order of Leitbur; Order of the Ebon Hand; Knight of Stromgald; Nantuko Shade; Wild Mongrel; Basking Rootwalla; Psychatog; Dragon Breath; Mother of Runes; Kor Haven"), HOLDDOWN = set("Trickster Mage; Maze of Ith; Rishadan Port; Icy Manipulator; Mishra's Helix; Opposition; Mana Short; Tradewind Rider"), RED = set("Blue Elemental Blast; Hydroblast; Circle of Protection: Red"), BLUE = set("Red Elemental Blast; Pyroblast");
  const early = n => ["Orim's Chant", 'Abeyance'].includes(n);
  function useful(q) {
    const g = G(), foe = g.bf.filter(c => c.ctrl === AI), foeC = foe.some(c => isCreature(g, c)), foeAE = foe.some(c => base(c).types.some(t => t === 'Artifact' || t === 'Enchantment')), top = g.stack[g.stack.length - 1], theirs = top && top.ctrl === AI, end = g.step === 'end' && !top, fight = !top && (g.step === 'attack' || g.step === 'block');
    const aimed = theirs && typeof top.target === 'number' && find(g, top.target), mine = aimed && aimed.ctrl === ME && aimed, has = x => foe.some(c => PM.colorsOf(g, c).includes(x)), inFight = g.combat && g.combat.att.some(x => [x.a, ...x.by].some(o => { const c = find(g, o); return c && c.ctrl === ME; }));
    return q.actions.some(a => {
      if (a.k === 'mana' || a.k === 'channel') return false; const c = cardBy(a.c), n = c.name;
      if (mine && (mine === c || (OUTLET.has(n) && isCreature(g, mine)))) return true; if (a.v === 'aluren') return end;
      if (LANDMEN.has(n)) return !top && g.step === 'attack' && g.active === AI && !!g.combat && g.combat.att.length > 0 && !isCreature(g, c); if (n === 'Decree of Silence') return theirs || end;
      if (PUMP.has(n)) return !top && g.step === 'block' && (inFight || n === 'Kor Haven'); if (n === 'Survival of the Fittest' && theirs && top.target === c.oid) return true;
      if (HOLDDOWN.has(n)) return n !== 'Rishadan Port' && n !== 'Mana Short' && g.active === AI && (g.step === 'attack' && !top && foeC || g.step === 'end' && !top && n === 'Tradewind Rider');
      if (RED.has(n)) return theirs ? /R/.test(PM.colorsOf(g, top.card || top.src || {}) || '') : n[0] !== 'C' && !end ? fight && has('R') : end && n[0] !== 'C' && has('R'); if (BLUE.has(n)) return theirs || ((fight || end) && has('U'));
      if (NEVER.has(n) || (CARDS[n].fetch && !end) || (LATE.has(n) && !end)) return false; if (early(n)) return !theirs && (g.step === 'upkeep' || (n === 'Abeyance' && end));
      if (n === 'Parallax Tide') return top ? theirs || top.name === n : ['upkeep', 'end'].includes(g.step); if (n === 'Quicksand') return !top && g.step === 'attack' && g.active === AI && !!g.combat && PM.legal(g, 'afoot', ME, n).length > 0;
      if (n === 'Parallax Wave') return foeC || PM.onBf(g, 'Opalescence').length > 0; if (n === 'Seal of Cleansing') return foeAE || g.bf.some(x => x.name === 'Parallax Wave');
      if (end && ['Mogg Fanatic', 'Seal of Fire', 'Siege-Gang Commander', 'Attunement', 'Barbarian Ring', 'Fireblast', 'Pyrokinesis', 'Triskelion', 'Whipcorder', 'Funeral Charm'].includes(n)) return false;
      if (n === "Tormod's Crypt" || n === 'Coffin Purge') return theirs && g.p[AI].gy.length > 0; if (KILL.has(n)) return foeC; if (BREAK.has(n)) return foeAE;
      return true;
    });
  }
  // My own trigger or spell is waiting, and something of mine is meant to answer it.
  const COMBO = { 'Phyrexian Dreadnought': ['Stifle', 'Vision Charm', 'Fling', 'Altar of Dementia', "Volrath's Shapeshifter"], 'Phyrexian Devourer': ['Fling', 'Altar of Dementia', 'Stifle', "Volrath's Shapeshifter"] };
  const answers = (q, top) => (top.trig || !top.card) && (COMBO[top.name] || []).length > 0 && q.actions.some(a => COMBO[top.name].includes(cardBy(a.c).name)) || !top.trig && q.actions.some(a => a.k === 'mana' && cardBy(a.c).name === "Lion's Eye Diamond") && ['Infernal Contract', 'Meditate', 'Ill-Gotten Gains', 'Intuition', 'Cunning Wish', 'Burning Wish'].includes(top.name);
  // Where the game stops by itself when there is something to use: on your turn and on the computer's. The player can change it.
  const STEPS = [['upkeep', 'Upkeep'], ['draw', 'Draw'], ['main1', 'First main phase'], ['begincombat', 'Start of combat'], ['attack', 'After attackers'], ['block', 'After blockers'], ['damage', 'After damage'], ['endcombat', 'End of combat'], ['main2', 'Second main phase'], ['end', 'End step']], HALTS = 'premodern-duel-stops-2';
  const halts = { me: { main1: 1, attack: 1, block: 1, main2: 1 }, foe: { ...Object.fromEntries(STEPS.map(x => [x[0], 1])), endcombat: 0 } }; try { Object.assign(halts, JSON.parse(localStorage.getItem(HALTS))); } catch { }
  // Lands and rituals that could be used at nearly every moment don't hold up each of the computer's spells; the end of a step and "Let me respond" still offer them.
  const QUIET = set("Wasteland; Dust Bowl; Rishadan Port; Dark Ritual; Cabal Ritual; Strip Mine; Urborg; Hammerheim; Feldon's Cane; Atog"), usable = q => q.actions.some(a => { if (a.k === 'channel') return false; const n = cardBy(a.c).name; return a.k !== 'mana' && !QUIET.has(n) && (!CARDS[n].fetch || G().step === 'end' && !G().stack.length); });
  const FUEL = set("Dark Ritual; Cabal Ritual; Skirk Prospector"), able = q => q.actions.some(a => a.k !== 'mana' && a.k !== 'channel' && !FUEL.has(cardBy(a.c).name));
  let waitFor = false;
  function stops(q) { return waitFor || asks(q); }
  function asks(q) {
    const g = G(), top = g.stack[g.stack.length - 1], mine = g.active === ME, fight = ['attack', 'block', 'damage', 'endcombat'].includes(g.step); if (opts.full) return true;
    if (top && top.fight) return usable(q); if (top) return top.ctrl === ME ? answers(q, top) || (opts.hold || (/^Parallax/.test(top.name) && !top.trig)) && useful(q) : usable(q);
    const here = halts[mine ? 'me' : 'foe'][g.step] && (g.combat || !fight) && (g.step !== 'begincombat' || PM.canAttack(g, g.active).length > 0);
    // Before each step of the computer's turn ends, you may act if there is anything you could do.
    if (!mine) return !!here && (skip === g.turn ? fight && usable(q) : able(q));
    if (endTurn === g.turn) return false; if (g.step === 'main1' || g.step === 'main2') return true;
    // After blocks, the attacking player always gets to act before damage, even with nothing obvious to use.
    if (g.step === 'block' && here) return true;
    if (again === g.turn + g.step && able(q) || here && usable(q)) return true;
    return g.step === 'upkeep' ? q.actions.some(a => a.k === 'abil' && cardBy(a.c).name === 'Eternal Dragon') : false;
  }
  // What the attacking player reads once blocks are in.
  const blocked = g => { const n = g.combat ? g.combat.att.length : 0, k = g.combat ? g.combat.att.filter(x => x.blocked).length : 0; return `${!k ? 'No blocks.' : n === 1 ? 'Your attacker is blocked.' : k === n ? 'All your attackers are blocked.' : `${k} of ${n} attackers blocked.`} Act before damage?`; };
  function answer(a) { $('#note').hidden = true; const q = M.req, i = M.answers.length, h = q.kind === 'priority' && a.k !== 'pass' && a.k !== 'channel' ? checkOn(a, i) : null; if (q.kind === 'priority') agree(); waitFor = paying = wide = false; sel = []; pairs = []; picked = null; view = null; M.answer(a); if (h) S.hold = h; next(); }
  // ---------- "Did you mean that?" ----------
  // A spell or ability of yours waits for a yes before anyone can answer it. S.hold: the place of that action in the answers, and what the table looked like before.
  // A friend is told nothing from that place on until the yes, so taking it back never undoes something they saw.
  const ASK = 'premodern-duel-ask'; let askFirst = true, holding = false, heldAt = 0, agreed = ''; try { askFirst = localStorage.getItem(ASK) !== 'off'; } catch { }
  const picture = g => JSON.stringify([g.stack.map(x => x.sid), g.p.map(P => [P.life, P.landPlayed, P.pool, P.hand.map(c => c.oid), P.gy.map(c => c.oid)]), g.bf.map(c => [c.oid, c.tapped, c.faceDown])]), libs = g => g.p.map(P => P.lib.map(c => c.oid).join()).join('|');
  function checkOn(a, i) {
    // Lands can be taken back with Undo, except against a friend.
    if (!askFirst || a.k === 'land' && !S.friend) return null; const g = G(), c = cardBy(a.c); return { i, k: a.k, v: a.v, c: a.c, n: c.name, down: a.v === 'morph', sids: g.stack.map(x => x.sid), was: picture(g), libs: libs(g), key: a.k === 'abil' ? [g.turn, g.step, a.c, a.i, a.v].join() : '' };
  }
  const agree = () => { if (S.hold) agreed = S.hold.key; S.hold = null; holding = false; }, placed = () => G().stack.find(s => s.ctrl === ME && !S.hold.sids.includes(s.sid) && !s.trig) || G().stack.find(s => s.ctrl === ME && !S.hold.sids.includes(s.sid));
  // Whether the game stops here for that yes. Not after a cancel, not again for the same untargeted ability in one step, and not once a friend's game has shown you new cards.
  function mustAsk() {
    const h = S.hold, g = G(); if (!askFirst || g.over || picture(g) === h.was || S.friend && libs(g) !== h.libs) return false; if (h.k === 'mana') return !g.bf.some(c => c.oid === h.c);
    const s = placed(); return !(h.key && h.key === agreed && !(s && s.target));
  }
  function askText() {
    const h = S.hold, s = placed(), n = `<b>${esc(h.n)}</b>`, t = s && s.target; return `${h.k === 'cast' ? `Cast ${n}${h.down ? ' face down' : ''}` : h.k === 'cycle' ? `Cycle ${n}` : h.k === 'land' ? `Play ${n}` : h.k === 'unmorph' ? `Turn ${n} face up` : h.k === 'mana' ? `Use ${n} for mana` : `Use ${n}`}${s && s.x ? ` with X as ${s.x}` : ''}${t ? ` on ${t === 'p' + ME ? 'yourself' : t === 'p' + AI ? foeIn() : esc(PM.nameOf(G(), t))}` : ''}?`;
  }
  const said = () => S.hold ? S.hold.i : M.answers.length;
  function takeBack() { const h = S.hold; if (!h) return; clearTimeout(timer); M = PM.replay(S.setup, M.answers.slice(0, h.i)); S.hold = null; holding = false; auto = waitFor = false; reset(); note(`${h.n} taken back.`); save(); render(); }
  let noteT = 0; function note(t) { const e = $('#note'); e.textContent = t; e.hidden = false; clearTimeout(noteT); noteT = setTimeout(() => { e.hidden = true; }, 2200); }
  // How long each step stays on show when nobody stops there.
  const SHOW = { untap: 300, upkeep: 380, draw: 460, main1: 420, begincombat: 380, attack: 380, block: 380, damage: 460, endcombat: 260, main2: 380, end: 380 };
  // Announce the next step that hasn't been shown. True: wait for it before going on.
  function tell(q) {
    const l = G().fx; while (toldAt < l.length && l[toldAt].t !== 'step') toldAt++; if (toldAt >= l.length) return false;
    if (behind()) { toldAt = l.length; return false; } const e = l[toldAt++], more = l.slice(toldAt).some(f => f.t === 'step'); told = e; const ms = SHOW[e.step] * (opts.fast ? .35 : endTurn === e.turn ? .6 : 1);
    const mine = !more && q && q.p === ME && (q.kind === 'priority' ? stops(q) : !(q.kind === 'attack' && endTurn === G().turn)); stage.phase(e.p === ME ? 'Your turn' : "Opponent's turn", STEP[e.step], e.p !== ME, mine ? 900 : ms + 260);
    if (mine) return false; telling = true; timer = setTimeout(next, ms); save(); render(); return true;
  }
  // The computer sometimes stops to think. How often and how long comes only from what you can see: its open mana and colors, how many cards it holds, and what you did. Never from the cards themselves, so a pause gives nothing away.
  function ponder(q) {
    const g = G(), top = g.stack[g.stack.length - 1]; if (q.kind !== 'priority' || (top ? top.ctrl !== ME : g.active !== ME && !(g.step === 'block' && g.combat && g.combat.att.some(x => x.by.length))) || mused === M.answers.length) return 0; mused = M.answers.length;
    const open = g.bf.filter(c => c.ctrl === AI && !c.tapped && !c.faceDown && (CARDS[c.name].mana || isLand(c))), n = open.length, hand = g.p[AI].hand.length, blue = open.some(c => (CARDS[c.name].mana || []).some(m => m.add.includes('U'))), tricks = g.bf.some(c => c.ctrl === AI && !c.faceDown && !isLand(c) && (PM.ABIL[c.name] || []).length), mv = top && CARDS[top.name] ? CARDS[top.name].mv : 0;
    let p = 0; if (top) p = !hand ? (tricks && n ? .2 : 0) : n ? .3 + (n > 1 ? .12 : 0) + (blue ? .3 : 0) + .05 * mv : hand > 1 ? .12 : 0; else if (['main1', 'attack', 'block', 'end'].includes(g.step) && hand && n) p = blue ? .28 : .1;
    if (Math.random() >= Math.min(.92, p)) return 0; return ((top ? 700 : 500) + Math.random() * (top ? 1000 : 600) + (blue ? 150 : 0) + 40 * mv) * (opts.fast ? .45 : 1);
  }
  // The computer's answer; if its judgement fails, the plainest legal one, so a match can always go on.
  function decide(q) {
    try { return PM.ai.think(PM.mine.like(S.decks[AI]), G(), AI, q, mind); } catch (e) { console.error(e); }
    return { priority: () => ({ k: 'pass' }), choose: () => q.from.slice(0, q.min), target: () => q.options[0], attack: () => [], block: () => [], mulligan: () => true, yesno: () => true, number: () => q.max, mode: () => q.can ? Math.max(0, q.can.indexOf(true)) : 0, order: () => q.items.map((_, i) => i), damageorder: () => q.items, assign: () => PM.divide(q), name: () => (q.types || Object.keys(CARDS))[0] }[q.kind]();
  }
  // What the opponent just named or chose, held up long enough to read. True: wait before going on.
  let calling = null, calledAt = 0; const callBox = $('#call'), hush = () => { callBox.hidden = true; };
  function called() {
    const l = G().fx; let c = null; while (calledAt < l.length && !c) { const f = l[calledAt++]; if (f.t === 'call' && f.by === AI) c = f; } calling = c; if (!c) { hush(); return false; } if (behind()) { calling = null; calledAt = l.length; hush(); return false; }
    // Cabal Therapy looks at a hand at once, so what came of it can be told along with the name.
    const s = c.kind === 'name' && c.about === 'p' + ME && l.slice(calledAt).find(f => f.t === 'seen' && f.by === AI && f.named === c.what), end = s ? s.gone.length ? `You discard ${s.gone.length === 1 ? 'it' : s.gone.length + ' copies'}.` : 'You have none in hand.' : '', card = CARDS[c.what] ? c.what : CARDS[c.src] ? c.src : '';
    callBox.innerHTML = `${card ? `<i${PM.artOf(card)}></i>` : ''}<span><small>${c.src ? `${esc(c.src)}: ${foeIn()}` : foe()} ${c.kind === 'name' ? 'names' : 'chooses'}</small><b>${syms(esc(c.what))}</b>${end ? `<em>${end}</em>` : ''}</span>`; callBox.hidden = false; callBox.className = '';
    timer = setTimeout(next, (c.kind === 'name' ? 3400 : 2000) * (opts.fast ? .5 : 1)); save(); render(); return true;
  }
  function next() {
    clearTimeout(timer); auto = telling = musing = stuck = holding = false;
    for (let n = 0; n < 500; n++) {
      const q = M.req; if (S.hold && !(q && q.p === ME && q.kind !== 'priority')) { if (mustAsk()) { holding = true; heldAt = performance.now(); break; } if (!S.hold.key || S.hold.key !== agreed) agreed = ''; S.hold = null; }
      if (called()) return; if (saw(q)) break; if (!q || G().over) { gameOver(); break; } if (S.friend && q.p === ME && answered()) { const a = hear(q); if (a === LOST) break; M.answer(a); continue; } if (tell(q)) return;
      if (q.p === ME) {
        if (q.kind === 'priority' && !stops(q)) { const top = G().stack[G().stack.length - 1]; if (top && top.ctrl === AI && (top.card || q.actions.some(a => a.k !== 'mana'))) { auto = true; pause(() => M.answer({ k: 'pass' }), top.card ? 1100 : 800); break; } M.answer({ k: 'pass' }); continue; }
        if (q.kind === 'attack' && endTurn === G().turn) { M.answer([]); continue; }
        break;
      }
      if (S.friend && !answered()) { stuck = true; break; }
      const wait = S.friend ? 0 : ponder(q); if (wait) { thought = M.answers.length; musing = true; timer = setTimeout(next, wait); break; }
      const a = S.friend ? hear(q) : decide(q); if (a === LOST) break; const acts = q.kind === 'priority' && a.k !== 'pass'; if (acts && G().active === ME) { endTurn = -1; again = G().turn + G().step; }
      const quiet = (q.kind === 'priority' && a.k === 'pass') || ['mulligan', 'name', 'yesno', 'order', 'damageorder', 'assign', 'target', 'number', 'mode'].includes(q.kind) || (q.kind === 'choose' && q.why !== 'intuition') || (Array.isArray(a) && !a.length);
      if (quiet || S.friend && pal && behind()) { M.answer(a); continue; }
      pause(() => { M.answer(a); announce(a); }, acts && thought === M.answers.length ? 60 : a.k === 'land' ? 450 : 750); break;
    }
    save(); render(); tellPal();
  }
  // A look at the computer's hand stays up until it is closed, unless the next question shows that hand anyway.
  function saw(q) {
    const l = G().fx.slice(seenAt).filter(f => f.t === 'seen' && f.by === ME && f.p === AI); seenAt = G().fx.length;
    if (!l.length || !l[l.length - 1].cards.length || (q && q.p === ME && q.why === 'take')) return false; seen = l[l.length - 1]; view = 'seen'; return true;
  }
  function pause(f, ms) { timer = setTimeout(() => { f(); next(); }, opts.fast ? ms * .35 : ms); }
  let toastT = 0;
  function announce(a) {
    const top = G().stack[G().stack.length - 1];
    if (a.k !== 'cast' && a.k !== 'abil') return;
    const n = top && top.ctrl === AI ? top.name : null; if (!n || !CARDS[n]) return;
    toast.innerHTML = cardHTML(n); toast.className = 'on'; clearTimeout(toastT); toastT = setTimeout(() => { toast.className = ''; }, opts.fast ? 500 : 1100);
  }
  // Back to the player's previous decision
  function undo() {
    if (S.phase === 'game' && S.hold) return takeBack(); if (S.friend) return;
    const old = M.answers.slice(); if (!old.length) return; clearTimeout(timer); auto = waitFor = false;
    if (S.phase === 'over') { if (S.last.w >= 0) S.score[S.last.w]--; S.phase = 'game'; }
    const R = PM.start(S.setup), stopsAt = [], did = {}; let root = -1; const keep = M;
    for (let i = 0; i < old.length; i++) {
      // Targets and other choices made while casting go back together with the spell itself.
      M = R; const q = R.req; if (q.kind === 'priority') { root = q.p === ME && old[i] && old[i].k !== 'pass' ? i : -1; if (root === i && old[i].c) did[i] = (cardBy(old[i].c) || {}).name; }
      if (q.p === ME && (q.kind !== 'priority' ? !(q.kind === 'attack' && !old[i].length) : old[i] && old[i].k !== 'pass' || (stops(q) && G().stack.length === 0))) stopsAt.push(root >= 0 ? root : i); R.answer(old[i]);
    }
    if (!stopsAt.length) { M = keep; return; }
    const to = stopsAt[stopsAt.length - 1]; M = PM.replay(S.setup, old.slice(0, to)); reset(); note(did[to] ? `Back to before ${did[to]}.` : 'Back one decision.'); save(); render();
  }

  // ---------- playing a friend ----------
  // Both devices play the whole match from the same shuffle and tell each other only the answers they give. Each page keeps the other hand face down.
  // pal: the live connection. heard: the friend's answers by their place in the game. S.friend: what a match needs to find its way back.
  let pal = null, stuck = false; const LOST = {}, VER = '1.49', HOME = document.documentElement.dataset.home || '', ANSWERS = 3000;
  let chat = null; const chatBtn = cls => PM.talk.on() ? `<button class="sayb ${cls}" data-a="chat" aria-label="Chat${PM.talk.unread() ? `, ${PM.talk.unread()} new` : ''}">${PM.talk.ICON}${cls ? 'Chat' : ''}<em${PM.talk.unread() ? '' : ' hidden'}>${PM.talk.unread()}</em></button>` : '', chatBtns = () => { for (const b of document.querySelectorAll('.sayb')) { const e = b.querySelector('em'), n = PM.talk.unread(); e.textContent = n; e.hidden = !n; b.setAttribute('aria-label', n ? `Chat, ${n} new` : 'Chat'); } };
  const say = m => { if (pal && pal.link) pal.link.send(m); }, answered = () => pal && !pal.broken && pal.heard.has(M.answers.length);
  // Far behind the friend, as after a reload: go through what happened without the pauses.
  const behind = () => S.friend && pal && pal.heard.has(M.answers.length + 12);
  function hangUp() { PM.talk.end(); if (pal) { const l = pal.link; pal = null; if (l) l.close(); } }
  const forget = () => { try { localStorage.removeItem(PALS); } catch { } };
  function call(role, code, friend) {
    const me = pal = { role, code: code || '', up: false, heard: new Map(), sent: 0, theirs: null, ready: null, broken: '', fail: '', tok: friend ? friend.tok : PM.link.rand(10) };
    chat = PM.talk.begin({ send: say, up: () => !!(pal && pal.up), name: buddy }, friend && friend.chat, () => { chatBtns(); if (S) save(); }); if (friend) friend.chat = chat;
    const on = f => (...a) => { if (pal === me) { f(...a); if (!S) { if (view === 'friend') drawSheet(); } } };
    PM.link.ready().then(kind => {
      if (pal !== me) return; if (!kind) { me.fail = PM.link.inClaude() ? 'This page can\'t reach other players. You both need to be signed in to Claude, and the owner has to share the game with you.' : 'This device can\'t reach other players right now. Check your internet, then open the game again.'; me.link = null; return drawFriend(); }
      me.link = PM.link.open(kind, role, code, me.tok, {
        code: on(c => { me.code = c; }), msg: on(listen), fail: on(t => { me.fail = t; me.up = false; me.link = null; if (S) render(); }),
        open: on(() => { me.up = true; PM.talk.draw(); hello(); if (S) render(); }), quiet: on(q => { me.up = !q; PM.talk.draw(); if (S && S.friend && !view) render(); }),
      }, !!friend);
    });
  }
  const drawFriend = () => { if (S) render(); else if (view === 'friend') drawSheet(); };
  const hello = () => { const f = S && S.friend; say({ k: 'hello', v: VER, fmt: format, mid: f ? f.mid : '', g: f ? f.g : 0, phase: f ? S.phase : '', n: f && M ? said() : 0, c: PM.talk.got(), nm: myName() }); if (pal.ready) sayReady(); }, sayReady = () => say({ k: 'ready', deck: pal.ready, ...(pal.own ? { own: pal.own } : {}) });
  // A deck of the friend's own comes along as its list, and has to be a legal one.
  const theirDeck = m => { if (m.own) { const d = PM.mine.clean(m.own); return d && /^my-[a-z0-9]{1,16}$/.test(m.deck) && !PM.mine.problems(d).length ? { deck: m.deck, own: d } : null; } return Object.hasOwn(DECKS, m.deck) && names.includes(m.deck) ? { deck: m.deck, own: null } : null; };
  // Send answers of game g from place i on, in pieces small enough for any connection.
  function tellFrom(g, l, i) { while (i < l.length) { const part = []; let size = 0; const from = i; while (i < l.length && (size += JSON.stringify(l[i] ?? null).length + 1) < ANSWERS || !part.length) part.push(l[i++] ?? null); say({ k: 'a', g, i: from, l: part }); } }
  function tellPal() {
    if (!S || !S.friend || !pal || !M || !pal.up) return; const l = M.answers.slice(0, said()); while (pal.sent < l.length && pal.heard.has(pal.sent)) pal.sent++;
    if (pal.sent < l.length) { tellFrom(S.friend.g, l, pal.sent); pal.sent = l.length; }
  }
  // Only answers the rules allow at this moment get in.
  function lawful(q, a) {
    const ints = (l, ok) => Array.isArray(l) && l.every(ok) && new Set(l).size === l.length;
    if (a === null) return q.cancel ? null : LOST;
    if (q.kind === 'priority') { if (a.k === 'pass') return { k: 'pass' }; const m = q.actions.find(x => x.k === a.k && x.c === a.c && x.v === a.v && x.i === a.i); return !m ? LOST : a.by === undefined || !(typeof a.by === 'number' || Array.isArray(a.by) && a.by.every(Number.isInteger)) ? m : { ...m, by: a.by }; }
    const ok = { choose: () => ints(a, o => q.from.includes(o)) && a.length <= q.max && a.length >= q.min, target: () => q.options.includes(a), attack: () => ints(a, o => q.options.includes(o)), block: () => Array.isArray(a) && a.every(p => Array.isArray(p) && q.options.some(o => o.b === p[0] && o.can.includes(p[1]))),
      mulligan: () => typeof a === 'boolean', yesno: () => typeof a === 'boolean', number: () => Number.isInteger(a) && a >= q.min && a <= q.max, mode: () => Number.isInteger(a) && a >= 0 && a < (q.piles || q.options).length && !(q.can && !q.can[a]), order: () => ints(a, i => i >= 0 && i < q.items.length) && a.length === q.items.length, damageorder: () => ints(a, o => q.items.includes(o)) && a.length === q.items.length, assign: () => Array.isArray(a) && a.length === q.items.length && a.every(n => Number.isInteger(n) && n >= 0) && PM.fair(q, a), name: () => q.types ? q.types.includes(a) : Object.hasOwn(CARDS, a) }[q.kind];
    return ok && ok() ? a : LOST;
  }
  function hear(q) { let a = LOST; try { a = lawful(q, pal.heard.get(M.answers.length)); } catch { } if (a === LOST) { pal.broken = 'The two games no longer match, so this one can\'t go on. Leave the match and start a new one.'; console.error('friend answer', q.kind, pal.heard.get(M.answers.length)); } return a; }
  function listen(m) {
    const f = S && S.friend, me = pal; if (m.k === 'say') return PM.talk.hear(m); if (m.k === 'hello') { me.name = PM.talk.named(m.nm); if (f && m.mid === f.mid && me.name !== f.name) { f.name = me.name; callThem(f.name); save(); } PM.talk.draw(); }
    if (m.k === 'hello') {
      if (m.v !== VER) { me.fail = `You have version ${VER} and your friend has ${String(m.v).slice(0, 8)}. You both need the same version.`; me.link.close(); me.link = null; return S && render(); }
      if (f && m.mid !== f.mid) { me.broken = m.mid ? 'Your friend is in a different match now.' : 'Your friend\'s device no longer has this match. Leave it and start a new one.'; return render(); }
      PM.talk.again(m.c);
      if (!f) { me.theirs = me.theirs || { deck: '' }; if (me.role === 'join' && Object.hasOwn(FORMATS, m.fmt) && m.fmt !== format) { setFormat(m.fmt); const y = scrollY; front(); scrollTo(0, y); } return; }
      return catchUp(m);
    }
    if (m.k === 'ready' && !f) { const t = theirDeck(m); if (t && (t.own ? t.own.fmt === format : kin().includes(t.deck))) { me.theirs = t; begin(); } return; }
    if (m.k === 'ready') { const t = theirDeck(m); if (t) me.theirs = t; return; }
    if (m.k === 'unready') { if (me.theirs) me.theirs.deck = ''; return; }
    if (m.k === 'match' && !f && me.ready && me.theirs) return enterMatch(m);
    if (!f) return;
    if (m.k === 'side' && m.g === f.g && S.phase !== 'game') { const t = theirList(m.list); if (t) { f.sides = f.sides || {}; f.sides[AI] = t; save(); deal(); } return; }
    if (m.k === 'unside' && m.g === f.g) { if (f.sides) f.sides[AI] = null; return save(); }
    if (m.k === 'deal' && m.g === f.g + 1 && f.mine && theirList(m.list)) { f.sides = f.sides || {}; f.sides[ME] = f.mine; f.sides[AI] = m.list; return dealt(m.seed, m.first); }
    if (m.k === 'con' && m.g === f.g && S.phase === 'game') { clearTimeout(timer); view = null; const g = G(); g.over = true; g.winner = ME; g.why = `${Bud()} conceded.`; gameOver(); return render(); }
    if (m.k === 'a' && m.g === f.g && S.phase === 'game' && Array.isArray(m.l) && Number.isInteger(m.i)) { m.l.forEach((a, j) => { if (m.i + j >= M.answers.length) me.heard.set(m.i + j, a); }); if (stuck) next(); }
  }
  // After a break, tell the friend whatever they missed.
  function catchUp(m) {
    const f = S.friend; pal.sent = M ? said() : 0;
    if (m.g === f.g) { if (m.phase === 'game') { if (f.gave === f.g) say({ k: 'con', g: f.g }); else if (M && S.phase === 'game') tellFrom(f.g, M.answers.slice(0, said()), m.n); else if (f.old && f.old.g === f.g) tellFrom(f.g, f.old.l, m.n); } if (f.sides && f.sides[ME]) say({ k: 'side', g: f.g, list: f.sides[ME] }); }
    else if (m.g === f.g - 1 && f.was) { if (m.phase === 'game' && f.old) { if (f.gave === m.g) say({ k: 'con', g: m.g }); else tellFrom(m.g, f.old.l, m.n); } say({ k: 'side', g: m.g, list: f.was[ME] }); if (ME === 0) { say({ k: 'deal', g: f.g, seed: f.seed, first: S.first, list: f.was[ME] }); if (M) tellFrom(f.g, M.answers.slice(0, said()), 0); } }
    if (S.phase === 'game' && stuck) next(); else render();
  }
  // Both are ready: the one who made the game shuffles for both.
  function begin() {
    if (S || !pal.ready || !pal.theirs || !pal.theirs.deck || pal.role !== 'host') return;
    const m = { k: 'match', mid: PM.link.rand(12), decks: [pal.ready, pal.theirs.deck], seed: Math.floor(Math.random() * 2 ** 31), first: Math.random() < .5 ? 0 : 1 }; say(m); enterMatch(m);
  }
  function enterMatch(m) {
    const p = pal.role === 'host' ? 0 : 1; if (!Array.isArray(m.decks) || m.decks.length !== 2 || m.decks[p] !== pal.ready || !pal.theirs || m.decks[1 - p] !== pal.theirs.deck || !Number.isInteger(m.seed)) return;
    const defs = [null, null]; defs[p] = pal.own; defs[1 - p] = pal.theirs.own; const side = bring(m.decks, defs); if (!m.decks.every((k, i) => defs[i] ? defs[i].fmt === format : kin().includes(k))) return; unpack(side);
    clearTimeout(timer); trail = []; view = null; seat(p); S = { ...side, score: [0, 0], lists: side.decks.map(k => ({ main: copy(DECKS[k].main), side: copy(DECKS[k].side) })), first: m.first ? 1 : 0, phase: 'game', friend: { mid: String(m.mid), seat: p, role: pal.role, code: pal.code, tok: pal.tok, g: 1, seed: m.seed, chat, name: pal.name || '' } }; callThem(S.friend.name);
    pal.ready = pal.theirs = null; pal.heard.clear(); pal.sent = 0; scrollTo(0, 0); startGame();
  }
  // A sideboarded list has to be the same cards as before.
  function theirList(l) {
    try { const sum = (...x) => { const o = {}; for (const [n, c] of x.flat()) { if (!Number.isInteger(c) || c < 0) return ''; if (c) o[n] = (o[n] || 0) + c; } return JSON.stringify(Object.entries(o).sort()); }, D = DECKS[S.decks[AI]]; return sum(l.main, l.side) === sum(D.main, D.side) && count(l.main) >= 60 && count(l.side) <= 15 ? { main: copy(l.main), side: copy(l.side) } : null; } catch { return null; }
  }
  function sided() { const f = S.friend, l = S.lists[ME]; f.sides = f.sides || {}; f.sides[ME] = { main: copy(l.main), side: copy(l.side) }; f.mine = f.sides[ME]; save(); say({ k: 'side', g: f.g, list: f.sides[ME] }); deal(); render(); }
  function deal() { const f = S.friend; if (S.phase !== 'side' || ME !== 0 || !f.sides || !f.sides[0] || !f.sides[1]) return; const seed = Math.floor(Math.random() * 2 ** 31); say({ k: 'deal', g: f.g + 1, seed, first: S.first, list: f.sides[0] }); dealt(seed, S.first); }
  function dealt(seed, first) { const f = S.friend; f.was = f.sides; S.lists = [f.was[0], f.was[1]].map(l => ({ main: copy(l.main), side: copy(l.side) })); f.sides = f.mine = null; f.g++; f.seed = seed; S.first = first ? 1 : 0; pal.heard.clear(); pal.sent = 0; view = null; startGame(); }
  // Ready for the next game, waiting for the friend.
  function held() { app.innerHTML = `<div class="front" style="grid-template-rows:auto"><section style="margin:auto"><h1 style="font-size:40px">Ready for game ${S.score[0] + S.score[1] + 1}</h1><p>${pal && pal.broken ? esc(pal.broken) : pal && pal.up ? `${Bud()} is still sideboarding.` : 'Not connected to your friend. The next game starts by itself when you are both back.'}</p><div class="go">${pal && pal.link ? '' : B('redial', 'Connect again', 'main')}${B('unside', 'Change my deck')}${chatBtn('wide')}${B('quit', 'Leave match')}</div></section></div>`; drawSheet(); }
  function lobby() {
    const P = pal, mine = pick[0], note = t => `<p>${t}</p>`, tile = `<div class="slots one">${`<button class="slot" data-a="decks:0" style="background-image:linear-gradient(#0000 35%,#0c0911ee),${PM.url(`art/${PM.faceArt(mine)}.webp`)}"><span class="soft">You play</span><b>${esc(DECKS[mine].name)}</b><span class="chg">Change deck</span></button>`}</div>`;
    if (P && P.fail) return panel('Play a friend', note(esc(P.fail)), B('unfriend', 'Close') + B('retry', 'Try again', 'main'));
    if (!P) { const l = PM.link.waiting();
      return panel('Play a friend', `${note(`You each play on your own device and see only your own hand. The match uses ${FORMATS[format].title} decks.`)}<p class="named"><label for="myname">Your name</label><input id="myname" maxlength="16" autocomplete="nickname" spellcheck="false" placeholder="Your friend sees this" value="${myName()}"></p>${l.map(c => `<div class="open"><span>A game is waiting, code <b>${esc(c)}</b></span>${B('joincode:' + c, 'Join it', 'main')}</div>`).join('')}<div class="ways"><div><h3>Start a game</h3><p>You get a code to send to your friend.</p>${B('host', 'Get a code', l.length ? '' : 'main')}</div><div><h3>Join a game</h3><p><label for="code">Type the code your friend sent you.</label></p><div class="go"><input id="code" maxlength="5" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="ABCDE">${B('join', 'Join')}</div></div></div><p class="soft">${PM.link.inClaude() ? 'Your friend has to open this same page, signed in to Claude, after you share it with them. The offline copies connect only to each other.' : HOME ? 'Your friend opens this same page on their own device, taps Play a friend and types your code. You both need the internet.' : 'You both need the internet and the same version of the offline game. It does not connect to the claude.ai page.'}</p>`, B('close', 'Close')); }
    if (!P.up && !P.theirs) return panel('Play a friend', P.role === 'join' ? note('Connecting to your friend.') : P.code ? `${note('Send your friend this code. They tap Play a friend and type it in.')}<p class="code" aria-label="Code">${esc(P.code)}</p>${note('Waiting for them to join<span class="dots"><i>.</i><i>.</i><i>.</i></span>')}` : note('Getting a code.'), B('unfriend', 'Stop') + (P.code && P.role === 'host' && navigator.share ? B('sharecode', 'Send the code', 'main') : ''));
    const them = !P.up ? `${Bud()} dropped out. Waiting for them to come back.` : P.theirs && P.theirs.deck ? `${Bud()} is ready.` : `${Bud()} is choosing a deck.`;
    return panel('Play a friend', `${note(`Connected${buddy() ? ' to ' + buddy() : ''}. This is a ${FORMATS[format].title} match, best of three. ${them}`)}${tile}`, B('unfriend', 'Leave') + chatBtn('wide') + (P.ready ? B('unready', 'Not ready') + '<span class="soft">Waiting for ' + bud() + '</span>' : PM.mine.ready(mine) ? B('ready', 'Ready', 'main') : '<span class="soft">This deck isn\'t finished. Pick another one.</span>'));
  }

  // ---------- drawing the table ----------
  // Abilities that tap something light up only what is worth tapping: the other side's untapped cards. "Any card" shows every legal choice.
  const TAPS = set("Opposition; Icy Manipulator; Rishadan Port; Tradewind Rider"), legalNow = t => M.req && M.req.p === ME && M.req.kind === 'target' && M.req.options.includes(t);
  const worthIt = t => { const c = typeof t === 'number' && find(G(), t); return c && c.ctrl === AI && (!c.tapped || M.req.src === 'Tradewind Rider'); }, narrowed = () => !wide && M.req && M.req.kind === 'target' && TAPS.has(M.req.src) && M.req.options.some(worthIt), targetable = t => legalNow(t) && (!narrowed() || worthIt(t));
  // Abilities paid by tapping our creatures, and how many. The creatures are tapped first and the target comes after. paying: { oid of the source, n, got }.
  const CREW = { Opposition: 1, 'Tradewind Rider': 2 }, crew = a => a.k === 'abil' && CREW[cardBy(a.c).name] || 0, crewAct = oid => M.req && M.req.p === ME && M.req.kind === 'priority' && M.req.actions.find(a => a.k === 'abil' && a.c === oid);
  const opposes = () => M.req && M.req.p === ME && M.req.kind === 'priority' ? M.req.actions.findIndex(a => a.k === 'abil' && cardBy(a.c).name === 'Opposition') : -1, payers = (c, src) => c.zone === 'bf' && c.ctrl === ME && !c.tapped && isCreature(G(), c) && !(src && c.oid === src && cardBy(src).name === 'Tradewind Rider');
  function crewPick(o) { const y = paying; y.got = toggle(y.got, o); if (y.got.length < y.n) return render(); answer({ ...crewAct(y.oid), by: y.n === 1 ? o : y.got.slice() }); }
  // Counters on a permanent: how many, and which kind. Sizes from +1/+1 and -0/-1 counters are kept in c.plus; a token's own size there is no counter.
  const KIND = { 'Gemstone Mine': 'mining', 'Hickory Woodlot': 'depletion', 'Decree of Silence': 'depletion', 'Elephant Grass': 'age', Dystopia: 'age', 'Powder Keg': 'fuse', Smokestack: 'soot', 'Polar Kraken': 'age', 'Rasputin Dreamweaver': 'dream', 'Serrated Arrows': 'arrowhead', 'Jace, the Mind Sculptor': 'loyalty', 'Aether Vial': 'charge', "Umezawa's Jitte": 'charge', 'Chalice of the Void': 'charge', 'Engineered Explosives': 'charge', 'Coralhelm Commander': 'level', 'Keldon Marauders': 'time', 'Glacial Chasm': 'age', 'Search for Tomorrow': 'time', 'Thing in the Ice': 'ice', 'Pyromancer Ascension': 'quest', Shriekhorn: 'charge' };
  // On these, having no counters matters too.
  const EMPTY = set("Aether Vial; Chalice of the Void; Engineered Explosives");
  function countersOn(c) {
    if (c.faceDown) return []; const l = [], sign = n => (n < 0 ? '−' : '+') + Math.abs(n), n = c.counters, d = CARDS[c.name];
    if (n > 0 || n === 0 && EMPTY.has(c.name)) l.push(c.name === 'Phantom Nishoba' ? { t: `+${n}/+${n}`, kind: 'plus', say: `${n} +1/+1 counters` } : { t: n, kind: d.fade ? 'fade' : KIND[c.name] || (d.loyalty ? 'loyalty' : 'other'), say: `${n} ${d.fade ? 'fade' : KIND[c.name] || (d.loyalty ? 'loyalty' : '')} counter${n === 1 ? '' : 's'}` });
    if (c.regen) l.push({ t: c.regen, kind: 'shield', say: `Will regenerate ${c.regen === 1 ? 'once' : c.regen + ' times'} this turn` });
    if (c.plus && !d.token && (c.plus[0] || c.plus[1])) { const [a, b] = c.plus, t = `${a === 0 && b < 0 ? '−0' : sign(a)}/${sign(b)}`; l.push({ t, kind: a < 0 || b < 0 ? 'minus' : 'plus', say: `Counters: ${t} in all` }); }
    if (c.fate) l.push({ t: c.fate, kind: 'other', say: `${c.fate} fate counter${c.fate === 1 ? '' : 's'}: Oblivion Stone spares it` }); if (c.haunt && c.haunt.length) l.push({ t: c.haunt.length, kind: 'other', say: `Haunted by ${c.haunt.map(h => h.c.name).join(', ')}` });
    if (c.stiff) l.push({ t: c.stiff, kind: 'stiff', say: `${c.stiff} paralyzation counter${c.stiff === 1 ? '' : 's'}: it stays tapped until its controller pays {4} for each` });
    return l;
  }
  // Creatures that attack each turn if able.
  const forced = (q, o) => (q.must || []).includes(o);
  function permTile(c, extra = '') {
    const g = G(), q = M.req, p = pt(g, c), land = isLand(c); let cls = extra + (land && !p ? ' land' : ''), flag = '';
    if (c.tapped) cls += ' tap';
    if (targetable(c.oid) || paying && payers(c, paying.oid) && !paying.got.includes(c.oid)) cls += ' tgt'; if (paying && paying.got.includes(c.oid)) { cls += ' pick'; flag = 'Taps'; }
    if (q && q.p === ME) {
      if (q.kind === 'attack') { if (sel.includes(c.oid) || forced(q, c.oid)) { cls += ' pick'; flag = forced(q, c.oid) ? 'Must attack' : 'Attacking'; } else if (q.options.includes(c.oid)) cls += ' can'; }
      if (q.kind === 'block') { const pr = pairs.find(x => x[0] === c.oid); if (picked === c.oid) cls += ' pick'; else if (pr) { cls += ' pick'; flag = 'Blocks ' + (find(g, pr[1]).faceDown ? 'it' : find(g, pr[1]).name); } else if (q.options.some(o => o.b === c.oid)) cls += ' can'; if (picked && q.options.find(o => o.b === picked).can.includes(c.oid)) cls += ' tgt'; }
      if (q.kind === 'priority' && c.ctrl === ME && !paying && (q.actions.some(a => a.c === c.oid && a.k !== 'mana') || !c.tapped && isCreature(g, c) && tappers(q, c.oid).length)) cls += ' can';
    }
    if (g.combat) { const x = g.combat.att.find(y => y.a === c.oid), y = g.combat.att.find(z => z.by.includes(c.oid)); if (x) { cls += ' red'; flag = x.blocked ? 'Blocked' : x.at && find(g, x.at) ? 'At ' + find(g, x.at).name.split(',')[0] : ''; } if (y) flag = 'Blocking'; }
    if (c.named) flag = (c.name === 'Cavern of Souls' ? '' : 'No ') + c.named; if (!flag && p && c.sick && c.ctrl === g.active && !base(c).kw.includes('haste')) flag = 'New';
    return tileHTML(c.name, { cls, faceDown: c.faceDown, mine: c.ctrl === ME, pt: p && `${p[0]}/${p[1] - c.damage}`, counters: countersOn(c), flag, act: 'perm:' + c.oid, k: stage.key(c) });
  }
  // The lands that lie in one stack with this one, itself included.
  const twins = c => { const g = G(), solo = x => x.counters || x.on || g.bf.some(a => a.on === x.oid); return !isLand(c) || isCreature(g, c) || solo(c) ? [c] : g.bf.filter(x => x.name === c.name && x.ctrl === c.ctrl && isLand(x) && !isCreature(g, x) && !solo(x)); };
  function half(p) {
    // An Aura sits behind the permanent it is on, with its name showing above, and turns with it.
    const g = G(), host = c => c.on && find(g, c.on), worn = c => g.bf.filter(a => a.on === c.oid), all = g.bf.filter(c => host(c) ? false : c.ctrl === p), plain = c => isLand(c) && !isCreature(g, c), lands = new Map(); // Tapped and untapped ones share a stack, so that tapping and untapping move nothing.
    const show = c => { const l = worn(c); return l.length ? `<div class="worn${plain(c) ? ' onland' : ''}${c.tapped ? ' turned' : ''}" style="--n:${l.length}">${l.map((a, i) => `<div style="--i:${i}">${permTile(a, ' aura')}</div>`).join('')}${permTile(c)}</div>` : permTile(c); };
    for (const c of all.filter(plain)) { const k = c.name + (worn(c).length || c.counters ? c.oid : ''); lands.set(k, [...(lands.get(k) || []), c]); }
    // Creatures have the middle of the front row to themselves; the lands lie in stacks behind them.
    const lay = (l, cls) => `<div class="lane ${cls}">${l.join('')}</div>`, C = lay(all.filter(c => isCreature(g, c)).map(show), 'crs'), L = lay([...lands.values()].map(s => `<div class="stackof">${s.map((c, i) => `<div style="--i:${i}">${show(c)}</div>`).join('')}</div>`), 'lds');
    // Artifacts and enchantments overlap at the left, each a step lower and to the right, with every name showing.
    const top = c => CARDS[c.name].loyalty && !c.faceDown ? 1 : 0, rest = all.filter(c => !isLand(c) && !isCreature(g, c)).sort((a, b) => top(a) - top(b)).flatMap(c => [...worn(c), c]), cap = innerWidth >= innerHeight * 1.25 ? 4 : 6, cols = Math.ceil(rest.length / cap), per = Math.ceil(rest.length / cols) || 1;
    if (flat()) {
      // Small sideways screens: creatures face each other across the middle, lands lie behind them at the left and everything else at the right.
      const like = new Map(); for (const c of all.filter(c => !isLand(c) && !isCreature(g, c))) { const k = c.name + (worn(c).length || c.counters || c.named || c.faceDown || c.link ? c.oid : ''); like.set(k, [...(like.get(k) || []), c]); }
      const O = lay([...like.values()].map(s => `<div class="stackof">${s.map((c, i) => `<div style="--i:${i}">${show(c)}</div>`).join('')}</div>`), 'oth'), back = `<div class="back">${L}${O}</div>`;
      return `<div class="half ${p === ME ? 'me' : ''}"><div class="rows">${p === ME ? C + back : back + C}</div>${yard(p)}</div>`;
    }
    const A = Array.from({ length: cols }, (_, k) => `<div class="casc">${rest.slice(k * per, k * per + per).map((c, i, l) => `<div${i ? ` class="${l[i - 1].named ? 'more' : ''}"` : ''} style="--i:${i}">${permTile(c)}</div>`).join('')}</div>`).join('');
    return `<div class="half ${p === ME ? 'me' : ''}"><div class="arts">${A}</div><div class="rows">${p === ME ? C + L : L + C}</div>${yard(p)}</div>`;
  }
  // The library, with the graveyard fanned behind it and exile lying sideways underneath.
  function yard(p) {
    const P = G().p[p], q = M.req, glow = p === ME && q && q.p === ME && q.kind === 'priority' && P.gy.some(c => q.actions.some(a => a.c === c.oid)), n = P.gy.length, art = c => c ? c.veil ? ` style="background-image:${PM.url('art/face-down.webp')}"` : PM.artOf(c.name) : '', ex = P.exile[P.exile.length - 1];
    const lib = `<span class="pile lib${P.lib.length ? '' : ' none'}" data-pile="${p}:lib"><b>${P.lib.length}</b><em>Library</em></span>`;
    const old = P.gy.slice(-5, -1), grave = `<div class="gyx" style="--n:4"><button class="pile ex${ex ? '' : ' none'}" data-a="zone:${p}:exile"${ex && !ex.veil ? ` data-card="${esc(ex.name)}"` : ''} data-pile="${p}:exile" aria-label="Exile, ${P.exile.length} cards"${art(ex)}><span><b>${P.exile.length}</b><em>Exile</em></span></button>${old.map((c, i) => `<i style="--j:${old.length - i};${art(c).slice(8, -1)}"></i>`).join('')}<button class="pile gy${n ? '' : ' none'}${glow ? ' can' : ''}" data-a="zone:${p}:gy"${n ? ` data-card="${esc(P.gy[n - 1].name)}"` : ''} data-pile="${p}:gy"${art(P.gy[n - 1])}><b>${n}</b><em>Grave</em></button></div>`;
    return `<div class="yard">${p === ME ? lib + grave : grave + lib}</div>`;
  }
  // A phone held sideways has its own table: see "The small sideways table" in style.css.
  const flat = () => innerWidth >= innerHeight * 1.25 && innerHeight <= 520;
  // Poison counters: ten of them lose the game.
  const venom = p => G().p[p].poison ? `<em class="psn" title="Poison counters: ten lose the game" aria-label="${G().p[p].poison} poison counters of 10">☠${G().p[p].poison}</em>` : '';
  // Emblems: one star for each, with what they do on hold.
  const EMBLEMS = { 'Teferi, Hero of Dominaria': 'whenever they draw a card, exile a permanent of their opponent', 'Jace, Telepath Unbound': 'whenever they cast a spell, their opponent mills five cards', 'Liliana, the Last Hope': 'Zombies at each of their end steps', 'Chandra, Torch of Defiance': 'whenever they cast a spell, 5 damage to any target' };
  const crest = p => { const l = G().p[p].emb; if (!l || !l.length) return ''; const t = 'Emblem: ' + l.map(n => `${n.split(',')[0]}, ${EMBLEMS[n]}`).join('. '); return `<em class="emb" title="${esc(t)}" aria-label="${esc(t)}">${'★'.repeat(Math.min(3, l.length))}</em>`; };
  const badge = p => `<button class="badge ${p === ME ? 'me' : 'opp'}${G().active === p ? ' live' : ''}${targetable('p' + p) ? ' tgt' : ''}" data-a="face:${p}" aria-label="${NAMES[p]}, ${G().p[p].life} life"><span class="${G().p[p].life < lastLife[p] ? 'hurt' : ''}">${G().p[p].life}</span>${venom(p)}${crest(p)}</button>`;
  function bar(p) {
    const g = G(), P = g.p[p], hurt = P.life < lastLife[p], pool = P.pool.map((n, i) => (i > 16 ? n ? `<i class="art" title="Only for creatures of Unclaimed Territory's type">${sym('WUBRG'[i - 17]).repeat(n)}</i>` : '' : i > 11 ? n ? `<i class="art" title="Only for creatures of Cavern of Souls' type">${sym('WUBRG'[i - 12]).repeat(n)}</i>` : '' : i > 6 ? n ? `<i class="art" title="Only for creature spells">${sym('WUBRG'[i - 7]).repeat(n)}</i>` : '' : i > 5 ? `<i class="art" title="Only for artifact spells">${sym('C').repeat(n)}</i>` : sym(PM.COLORS[i]).repeat(n))).join('');
    return `<div class="bar ${p === ME ? 'me' : 'opp'}${g.active === p ? ' live' : ''}"><button class="who${targetable('p' + p) ? ' tgt' : ''}" data-a="face:${p}" aria-label="${NAMES[p]}, ${P.life} life, ${P.hand.length} cards in hand"><span class="ava" data-deck="${esc(deck(p).name)}" style="background-image:${PM.url(`art/${PM.faceArt(S.decks[p])}.webp`)}">${flat() ? '' : `<span class="life${hurt ? ' hurt' : ''}" aria-label="Life">${P.life}</span>${venom(p)}${crest(p)}`}</span><span class="tx">${pool ? `<span class="pool">${pool}</span>` : p === AI ? '' : `<span class="soft">${!g.turn ? 'Opening hand' : g.active === ME ? 'Your turn' : 'Their turn'}</span>`}</span></button>
    ${p === ME ? '' : chatBtn('') + fullBtn('') + '<button class="gear" data-a="menu" aria-label="Menu"><i></i><i></i><i></i></button>'}</div>`;
  }
  // The computer's hand along the top: a back for each card, turned face up once you know the card. Known ones come first.
  const byKnown = l => [...l.filter(c => c.known), ...l.filter(c => !c.known)];
  function theirs() {
    const H = byKnown(G().p[AI].hand), n = H.filter(c => c.known).length, was = faceUp; faceUp = new Set(H.filter(c => c.known).map(c => c.oid));
    return `<div class="foe-hand" role="group" aria-label="${foes()} hand: ${H.length} cards, you know ${n}"><div class="backs">${H.map(c => c.known ? `<button class="fc up${was.has(c.oid) ? '' : ' flip'}" data-a="theirs" data-card="${esc(c.name)}" aria-label="${esc(c.name)}"${PM.artOf(c.name)}><b>${esc(c.name.replace(/\w{10,}/g, w => w.replace(/(?<=\w{4})(?=[^aeiouy][aeiouy]\w)/g, '\u00ad')))}</b></button>` : '<button class="fc" data-a="theirs" aria-label="A card you have not seen" tabindex="-1"></button>').join('')}</div><em>${H.length}</em></div>`;
  }
  // Their whole hand as cards to look at. pickable: what may be taken; gone: what just left it.
  function handGrid(l, o = {}) {
    const open = l.filter(c => c.name && (!o.can || o.can(c))), rest = l.filter(c => c.name && !open.includes(c)), blind = l.filter(c => !c.name);
    return `<div class="grid theirs">${[...open, ...rest].map(c => { const no = rest.includes(c), gone = o.gone && o.gone.includes(c.oid); return tileHTML(c.name, { act: no ? 'none:' : o.act ? o.act(c) : 'peek:' + c.name, cost: true, cls: (no ? 'no' : '') + (gone ? 'gone' : '') + (sel.includes(c.oid) ? ' pick' : ''), flag: gone ? 'Discarded' : no ? o.why || "Can't take" : '' }); }).join('')}${blind.map(() => '<span class="tile blind" role="img" aria-label="A card you have not seen"></span>').join('')}</div>`;
  }
  // The turn from left to right, with the step it is in now lit up and named.
  const TRACK = [['untap', 'Untap'], ['upkeep', 'Upkeep'], ['draw', 'Draw'], ['main1', 'Main'], ['combat', 'Combat'], ['main2', 'Main 2'], ['end', 'End']];
  // What is known of a spell or ability beyond its name.
  function about(s) {
    const g = G(), t = s.target, arrow = t && (typeof t === 'string' || g.bf.some(c => c.oid === t)), join = l => l.filter(Boolean).join('. '), rest = join([s.kicked && 'Kicked', s.x && `X is ${s.x}`, t && !arrow && `Targets ${esc(PM.nameOf(g, t))}`, s.text && syms(esc(s.text))]), aim = arrow ? `Targets ${esc(PM.nameOf(g, t))}` : '';
    // Where an arrow already shows the target, small screens leave it out of the words.
    return rest || aim ? `<span class="ex${rest ? '' : ' plain'}">${aim ? `<span class="aim">${aim}${rest ? '. ' : ''}</span>` : ''}${rest}</span>` : '';
  }
  function stackHTML() {
    const g = G(), now = telling ? told.step : g.step, mine = (telling ? told.p : g.active) === ME, at = ['begincombat', 'attack', 'block', 'damage', 'endcombat'].includes(now) ? 'combat' : now === 'cleanup' ? 'end' : now;
    const track = `<div class="track${mine ? '' : ' opp'}" aria-hidden="true">${TRACK.map(([k, t]) => `<span${k === at ? ' class="on"' : ''}>${k === 'combat' && k === at ? { attack: 'Attackers', block: 'Blockers', damage: 'Damage', endcombat: 'Combat ends' }[now] || t : t}</span>`).join('')}</div>`;
    if (!g.stack.length) return `${track}<span class="now" role="status">Turn ${g.turn}. ${g.turn ? `${mine ? 'Your' : 'Their'} ${STEP[now].toLowerCase()}` : STEP.mulligan}</span>`;
    if (flat()) {
      // What resolves next is a card large enough to read; the rest wait under it by name.
      const [s, ...rest] = g.stack.slice().reverse(), at = s => `class="${s.ctrl === AI ? 'opp' : ''}${targetable(s.sid) ? ' tgt' : ''}" data-a="stack:${s.sid}"${CARDS[s.name] && !s.faceDown ? ` data-card="${esc(s.name)}"` : ''} data-k="${stage.key(s)}"`, more = rest.length > 3 ? rest.length - 2 : 0;
      return `${track}<div class="stk big" style="--n:${Math.min(3, rest.length)}"><button ${at(s)}><span class="pic">${CARDS[s.name] && !s.faceDown ? cardHTML(s.name) : `<b>${esc(s.name)}</b>`}</span>${s.card || s.fight ? '' : '<em>Ability</em>'}${about(s)}</button>${(more ? rest.slice(0, 2) : rest).map(s => `<button ${at(s)}><b>${esc(s.name)}</b></button>`).join('')}${more ? `<small>and ${more} more</small>` : ''}</div>`;
    }
    return `${track}<div class="stk">${g.stack.slice().reverse().map(s => `<button class="${s.ctrl === AI ? 'opp' : ''}${targetable(s.sid) ? ' tgt' : ''}" data-a="stack:${s.sid}"${CARDS[s.name] && !s.faceDown ? ` data-card="${esc(s.name)}"` : ''} data-k="${stage.key(s)}"><span class="pic"${CARDS[s.name] ? PM.artOf(s.name) : ''}></span><span><b>${esc(s.name)}</b>${about(s)}</span></button>`).join('')}</div>`;
  }
  // Decisions against a friend are final once they have been told.
  const U = (...x) => S.friend ? '' : B(...x);
  const B = (a, t, cls = '') => `<button data-a="${a}" class="${cls}">${t}</button>`;
  const back = () => M.answers.length ? U('undo', 'Undo', 'quiet') : '';
  function askHTML() {
    const q = M.req, g = G();
    if (S.phase === 'over') return `<p><b>${S.last.w === ME ? 'You win this game.' : S.last.w === AI ? `${foe()} wins this game.` : 'This game is a draw.'}</b> ${esc(S.last.why)}</p><div class="btns">${U('undo', 'Undo')}${B('result', matchDone() ? 'Match result' : 'Next game', 'main')}</div>`;
    if (holding && S.hold) return `<p class="sure">${askText()}</p><div class="btns">${B('back1', 'Take it back')}${B('yes1', 'Yes', 'main')}</div>`;
    if (calling) return `<p>${foe()} ${calling.kind === 'name' ? 'names' : 'chooses'} <b>${syms(esc(calling.what))}</b>.</p><div class="btns">${B('heard', 'Continue', 'main')}</div>`;
    if (seen) return `<p>${esc(seen.src)} shows you their hand.</p><div class="btns">${B('seen', 'Look')}${B('unseen', 'Continue', 'main')}</div>`;
    if (telling) return `<p><b>${told.p === ME ? 'Your' : 'Their'} ${STEP[told.step].toLowerCase()}</b></p><div class="btns">${back()}${waitFor ? '' : B('wait', 'Let me respond')}</div>`;
    if (!q || q.p !== ME) return `<p class="soft">${pal && pal.broken ? esc(pal.broken) : S.friend && (!pal || !pal.up) ? esc(pal && pal.fail || 'Not connected to your friend. The match waits here and goes on by itself when you are both back.') : waitFor ? 'You are next.' : stuck ? 'Waiting for ' + bud() + '<span class="dots"><i>.</i><i>.</i><i>.</i></span>' : musing ? 'Opponent is thinking<span class="dots"><i>.</i><i>.</i><i>.</i></span>' : g.active === AI ? 'Opponent is playing.' : 'One moment.'}</p>${S.friend && (!pal || !pal.link) ? `<div class="btns">${B('redial', 'Connect again', 'main')}</div>` : S.phase === 'game' && q && !waitFor && !(pal && (pal.broken || !pal.up)) ? `<div class="btns">${back()}${B('wait', 'Let me respond')}</div>` : ''}`;
    const n = sel.length;
    if (auto) { const s = G().stack[G().stack.length - 1]; return `<p>${s.card ? `${foe()} casts ${esc(s.name)}.` : `${esc(s.name)}: ${syms(esc(s.text || ''))}`}</p><div class="btns">${back()}${B('wait', 'Let me respond')}</div>`; }
    if (paying) return `<p>${paying.n === 1 ? 'Opposition: tap one of your creatures. Next you pick what it taps.' : `Tradewind Rider: tap ${paying.got.length ? 'one more' : 'two'} of your other creatures. Next you pick what it returns.`}</p><div class="btns">${B('unpay', 'Cancel')}</div>`;
    if (q.kind === 'priority') {
      const top = g.stack[g.stack.length - 1], mine = g.active === ME; let t, b;
      if (top) { t = top.fight ? 'Combat damage is waiting. Act before it lands, or let it happen.' : top.ctrl === ME ? 'Your spell or ability is waiting. Add to it, or let it resolve.' : `Respond to ${esc(top.name)}?`; b = B('pass', top.ctrl === ME || top.fight ? 'Resolve' : 'No response', 'main'); }
      else if (mine) { const atk = g.step === 'main1' && PM.canAttack(g, ME).length; t = g.step === 'main1' ? 'Your main phase.' : g.step === 'block' ? blocked(g) : g.step === 'main2' ? `${STEP[g.step]}.` : `${STEP[g.step]}. Use something, or continue.`; b = g.step === 'main1' ? (atk ? B('endturn', 'End turn') + B('pass', 'To combat', 'main') : B('endturn', 'End turn', 'main')) : B('pass', g.step === 'main2' ? 'End turn' : g.step === 'block' ? 'To damage' : 'Continue', 'main'); }
      else { t = `Their ${STEP[g.step].toLowerCase()} is about to end. Do anything?`; b = (skip === g.turn ? '' : B('skip', 'Pass turn')) + B('pass', 'Continue', 'main'); }
      const burn = S.setup.old && (!S.setup.cl || S.setup.burn) && !top ? g.p[ME].pool.reduce((x, y) => x + y, 0) : 0, chan = q.actions.some(a => a.k === 'channel') ? B('channel', 'Pay life for mana') : '';
      return `<p>${t}${burn ? ` <b>Unspent mana burns you for ${burn}.</b>` : ''}</p><div class="btns">${back()}${chan}${b}</div>`;
    }
    if (q.src === 'Tradewind Rider' && q.kind === 'target' && narrowed()) return `<p>Tradewind Rider: tap one of their cards to return it to hand.</p><div class="btns">${B('wide', 'Any card', 'quiet')}${B('cancel', 'Cancel')}</div>`;
    if (q.kind === 'target' && narrowed()) return `<p>${esc(q.src)}: now tap one of their glowing ${q.src === 'Rishadan Port' ? 'lands' : 'creatures, lands or artifacts'}.</p><div class="btns">${B('wide', 'Any card', 'quiet')}${q.cancel ? B('cancel', 'Cancel') : ''}</div>`;
    if (q.kind === 'target') return `<p>${esc(q.prompt)}. Tap it on the table${q.options.some(o => String(o)[0] === 'p') ? ', or tap a player' : ''}.</p><div class="btns">${q.cancel ? '' : back()}${q.cancel ? B('cancel', q.cancel === true ? 'Cancel' : q.cancel, q.cancel === true ? '' : 'main') : ''}</div>`;
    if (q.kind === 'attack') { const k = new Set([...sel, ...(q.must || [])]).size; return `<p>${q.tax ? `${G().bf.some(c => c.name === 'Propaganda' && c.ctrl === AI) ? 'Propaganda' : 'Elephant Grass'}: each attacker costs ${syms(`{${q.tax}}`)}, so at most ${q.max} can attack.` : 'Tap the creatures that attack.'}</p><div class="btns">${back()}${B('all', 'All')}${B('attack', k ? `Attack with ${k}` : 'No attack', 'main')}</div>`; }
    if (q.kind === 'block') return `<p>${picked ? 'Now tap the attacker it blocks.' : 'Tap one of your creatures, then the attacker it blocks.'}</p><div class="btns">${back()}${B('block', pairs.length ? `Block with ${pairs.length}` : 'No blocks', 'main')}</div>`;
    if (q.kind === 'mulligan') return `<p>${g.active === ME ? 'You play first.' : 'You draw first.'} ${q.count ? `If you keep, ${q.count} go${q.count > 1 ? '' : 'es'} to the bottom.` : 'Keep this hand?'}</p><div class="btns">${B('mull', 'Mulligan')}${B('keep', 'Keep', 'main')}</div>`;
    return `<p>${syms(esc(q.prompt))}</p><div class="btns">${back()}${B('open', 'Choose', 'main')}</div>`;
  }
  let wasFlat = false;
  function render() {
    turnNote();
    if (!S || S.phase === 'front') return front(); if (S.phase === 'side') return siding(); if (S.phase === 'done') return result();
    const g = G(), q = M.req, mineQ = q && q.p === ME && !telling && !calling && !holding, keepScroll = $('.field') && $('.field').scrollTop;
    const old = stage.before();
    wasFlat = flat(); app.innerHTML = `<div class="table${g.stack.length ? ' busy' : ''}${wasFlat ? ' flat' : ''}${wasFlat && mineQ && q.kind === 'mulligan' ? ' mull' : ''}"><svg id="lines" aria-hidden="true"></svg><p class="fmt${S.friend && S.friend.name ? ' vs' : ''}">${S.friend && S.friend.name ? `<b>${S.friend.name}</b>` : ''}${Object.values(FORMATS).find(F => F.has(S.decks[ME])).title}</p>${wasFlat ? badge(AI) + badge(ME) : ''}${bar(AI)}${theirs()}<div class="field">${half(AI)}<div class="mid">${stackHTML()}</div>${half(ME)}</div>${bar(ME)}<div class="ask">${askHTML()}</div><div class="hand">${g.p[ME].hand.map(c => handHTML(c.name, { act: 'hand:' + c.oid, k: stage.key(c), cls: mineQ && q.kind === 'priority' && q.actions.some(a => a.c === c.oid) ? 'can' : '' })).join('')}</div></div>`;
    layout(); if (keepScroll) $('.field').scrollTop = keepScroll;
    stage.after(g, old, opts.fast); lastLife = g.p.map(P => P.life);
    if (S.phase === 'game' && !seen && mineQ && !view && shown !== M.answers.length && ['choose', 'name', 'yesno', 'number', 'order', 'damageorder', 'assign', 'mode'].includes(q.kind)) { view = 'q'; shown = M.answers.length; }
    drawSheet();
  }

  function layout() { stage.backs(); stage.fit(); stage.fan(); stage.floor(); aim(); }
  function aim() {
    if (!M || !$('.table')) return; const g = G(), at = t => String(t)[0] === 'p' ? `[data-a="face:${t[1]}"]` : typeof t === 'string' ? `[data-a="stack:${t}"]` : `[data-a="perm:${t}"]`;
    const l = g.stack.filter(s => s.target).map(s => [`[data-a="stack:${s.sid}"] .pic`, at(s.target), s.ctrl === AI ? 'opp' : 'mine']);
    if (g.combat) for (const x of g.combat.att) if (x.at && find(g, x.at)) l.push([at(x.a), at(x.at), g.active === ME ? 'mine' : 'opp']);
    if (g.combat) for (const x of g.combat.att) for (const b of x.by) l.push([at(b), at(x.a), g.active === ME ? 'opp' : 'mine']);
    for (const [b, a] of pairs) l.push([at(b), at(a), 'mine']);
    stage.arrows(l);
  }

  // ---------- sheets ----------
  const panel = (title, body, foot) => { sheet.hidden = false; sheet.innerHTML = `<div class="panel" role="dialog" aria-label="${esc(title)}"><header><h2>${syms(esc(title))}</h2></header><div class="body">${body}</div><footer>${foot}</footer></div>`; };
  const soundRows = () => `<div class="snd" role="group" aria-label="Sound">${[['music', 'Music'], ['fx', 'Sound effects']].map(([k, t]) => { const v = Math.round(PM.sound.prefs[k + 'Vol'] * 100); return `<label class="sw"><input type="checkbox" id="s-${k}" ${PM.sound.prefs[k] ? 'checked' : ''}>${t}</label><input type="range" id="v-${k}" min="0" max="100" step="5" value="${v}" aria-label="${t} volume" style="--v:${v}%"${PM.sound.prefs[k] ? '' : ' class="off"'}><output for="v-${k}">${v}</output>`; }).join('')}</div>`;
  const lookRow = () => `<label class="sw"><input type="checkbox" id="o-old" ${look === 'old' ? 'checked' : ''}>Old-style card border</label>`;
  function drawSheet() {
    if (!view) { sheet.hidden = true; sheet.innerHTML = ''; return; }
    if (view === 'q') return question();
    const [k, a, b] = view.split(':');
    if (k === 'card') return zoom(a, +b);
    if (k === 'zone') { const l = G().p[a][b].slice().reverse(); return panel(`${+a === ME ? 'Your' : 'Their'} ${b === 'gy' ? 'graveyard' : 'exile'}`, l.length ? `<div class="grid">${l.map(c => { if (c.veil) return tileHTML(c.name, { faceDown: true }); const can = +a === ME && M.req && M.req.p === ME && M.req.kind === 'priority' && M.req.actions.some(x => x.c === c.oid); return tileHTML(c.name, { act: can ? 'hand:' + c.oid : 'peek:' + c.name, cost: true, cls: can ? 'can' : '', flag: b === 'exile' && c.counters && CARDS[c.name].types.includes('Sorcery') ? 'Cast next upkeep' : '' }); }).join('')}</div>` : '<p>No cards here.</p>', B('close', 'Close', 'main')); }
    if (k === 'seen') return panel(`${seen.src}: ${seen.named ? `you named ${seen.named}` : 'their hand'}`, `<p>${seen.named ? seen.gone.length ? `They discard ${seen.gone.length === 1 ? 'it' : seen.gone.length + ' copies'}. ` : 'It is not in their hand. ' : ''}This is the whole hand${seen.gone.length ? ' they showed' : ''}, ${seen.cards.length} card${seen.cards.length === 1 ? '' : 's'}.</p>${handGrid(seen.cards, { gone: seen.gone })}`, B('close', 'Continue', 'main'));
    if (k === 'twins') { const c = find(G(), +a), l = twins(c).filter(x => targetable(x.oid)), one = t => l.find(x => x.tapped === t); return panel(`Which ${c.name}?`, `<div class="grid">${[false, true].map(t => tileHTML(c.name, { act: 'twin:' + one(t).oid, cls: 'can', flag: t ? 'Tapped' : 'Untapped' })).join('')}</div>`, B('close', 'Close')); }
    if (k === 'theirs') { const H = byKnown(G().p[AI].hand), u = H.filter(c => !c.known).length; return panel(`Their hand, ${H.length} card${H.length === 1 ? '' : 's'}`, H.length ? `<p class="soft">${u ? u === H.length ? 'You have not seen any of these.' : `You know ${H.length - u}. The other ${u} you have not seen.` : 'You know every card.'}</p>${handGrid(H.map(c => c.known ? c : {}))}` : '<p>No cards.</p>', B('close', 'Close', 'main')); }
    if (k === 'decks') return panel(`${FORMATS[format].title}: ${+a === ME ? 'your deck' : "the computer's deck"}`, `${ownTiles(a)}<div class="decks">${deckTile(a, '?', 'Surprise me', '', `<span class="soft">Any deck</span>`)}${kin().map(n => deckTile(a, n, DECKS[n].name, PM.faceArt(n), `<span class="soft">${standing(n)}</span>`)).join('')}</div>`, `${pal ? '' : B('b-start', 'Build or import a deck')}${B('close', 'Close', 'main')}`);
    if (build.views[k]) return build.views[k](a, b);
    if (k === 'cover') { const D = DECKS[a], l = [...new Set([...D.main, ...D.side].map(x => x[0]))].filter(n => PM.PAINTED.has(n)), now = PM.faceArt(a); return panel(`Cover for ${D.name}`, `<div class="decks covers">${l.map(n => `<button data-a="setcover:${a}:${esc(n)}" data-card="${esc(n)}" aria-pressed="${CARDS[n].art === now}" style="background-image:linear-gradient(#0000 55%,#0c0911ee),${PM.url(`art/${CARDS[n].art}.webp`)}"><b>${esc(n)}</b></button>`).join('')}</div>`, `${PM.covers[a] ? B(`setcover:${a}:`, 'Use the first cover') : ''}${B('close', 'Close', 'main')}`); }
    if (k === 'friend') return lobby();
    if (k === 'log') return panel('Game log', `<div class="log">${G().log.map(l => l.head ? `<b>${esc(l.text)}</b>` : `<span>${esc(l.text)}</span>`).join('')}</div>`, B('close', 'Close', 'main')), $('.panel .body').scrollTo(0, 1e6);
    if (k === 'halts') return panel('Where the game stops', `<p class="soft">Every step is announced. Before it ends, the game stops here if you have something you could use. It always stops for the other side's spells and in your own main phases.</p><table class="halts"><tr><th></th><th>Your turn</th><th>Their turn</th></tr>${STEPS.map(([s, t]) => `<tr><td>${t}</td>${['me', 'foe'].map(w => `<td><label><input type="checkbox" data-halt="${w}:${s}" aria-label="${t}, ${w === 'me' ? 'your turn' : 'their turn'}" ${halts[w][s] ? 'checked' : ''} ${w === 'me' && s.startsWith('main') ? 'disabled' : ''}></label></td>`).join('')}</tr>`).join('')}</table>`, B('menu', 'Menu') + B('close', 'Back to the table', 'main'));
    if (k === 'menu') return panel('Menu', `<p>Match score: you ${S.score[ME]}, ${foeIn()} ${S.score[AI]}.</p>${soundRows()}${lookRow()}<label class="sw"><input type="checkbox" id="o-full" ${opts.full ? 'checked' : ''}>Stop at every step of every turn</label><label class="sw"><input type="checkbox" id="o-hold" ${opts.hold ? 'checked' : ''}>Keep priority after each of my spells</label><label class="sw"><input type="checkbox" id="o-ask" ${askFirst ? 'checked' : ''}>Ask before my spells and abilities go off</label><label class="sw"><input type="checkbox" id="o-fast" ${opts.fast ? 'checked' : ''}>Faster opponent</label><label class="sw"><input type="checkbox" id="g-point" ${window.__hint && window.__hint.on ? 'checked' : ''}>Point the way after 10 seconds</label><p class="soft">Parallax Wave always lets you keep priority, so you can stack its exiles. Tap one of your lands to add mana by hand; otherwise lands are tapped for you, avoiding damage where possible.</p><div class="go" style="margin-top:12px">${B('log', 'Game log')}${B('halts', 'Where the game stops')}${canFull ? B('full', isFull() ? 'Leave full screen' : 'Full screen') : ''}${U('undo', 'Undo last decision')}${S.phase === 'game' ? B('concede', 'Concede this game') : ''}${B('quit', 'Leave match')}</div>`, B('close', 'Back to the table', 'main'));
  }
  // A card with morph always shows both ways to play it, side by side, also when only one can be paid for now.
  const priced = k => `${k.generic || !k.need.some(Boolean) ? `{${k.generic}}` : ''}${k.need.map((n, i) => `{${'WUBRGC'[i]}}`.repeat(n)).join('')}`;
  function twoWays(name, acts) {
    const d = CARDS[name], g = G(), way = (v, head, tail, pain) => {
      const x = acts.find(y => y.a.k === 'cast' && y.a.v === v), k = PM.spellCost(g, ME, d, v), p = PM.plan(g, ME, k), why = !PM.sorcerySpeed(g, ME) ? 'Only in your main phase' : p ? 'Not possible right now' : 'Not enough mana';
      return `<button class="main" ${x ? `data-a="do:${x.i}"` : 'disabled'}><b>${head} ${syms(priced(k))}</b><small>${x ? tail + pain(x.a) : why}</small></button>`;
    };
    return pain => `<div class="two">${way('normal', 'Cast face up', `${d.pt.join('/')} ${esc(d.kw.length ? d.kw.join(', ') : 'creature')}`, pain)}${way('morph', 'Morph face down', `2/2, turn it up later for ${syms(d.morph.replace(/\d+|[A-Z]/g, '{$&}'))}`, pain)}</div>`;
  }
  // Opposition and Tradewind Rider are used from the creatures that pay for them, too.
  const tappers = (q, o) => { const by = new Map(); q.actions.forEach((a, i) => { if (crew(a) && a.c !== o && !by.has(cardBy(a.c).name)) by.set(cardBy(a.c).name, i); }); return [...by.values()]; };
  function zoom(name, oid) {
    const q = M && M.req, c = oid && M && cardBy(oid), acts = q && q.p === ME && q.kind === 'priority' && c ? q.actions.map((a, i) => ({ a, i })).filter(x => x.a.c === oid) : [];
    const have = c && c.zone === 'bf' ? countersOn(c) : [], ex = (have.length ? `<p class="has">${have.map(x => `<span class="ct ${x.kind}">${PM.pip(x.kind)}${x.t}</span> ${x.say}`).join('<br>')}</p>` : '') + (c && c.link && c.link.cards.length ? `<p>Holding: ${c.link.cards.map(x => esc(x.c.name)).join(', ')}</p>` : '');
    const idle = c && c.zone === 'bf' && c.ctrl === ME && !c.faceDown && !c.tapped && isCreature(G(), c) && q && q.p === ME && q.kind === 'priority' && !acts.length && /\{T\}/.test(CARDS[name].text) ? c.sick && !PM.kwOf(G(), c).includes('haste') ? 'It came in this turn, so you can use its tap ability from your next turn.' : name === 'Tradewind Rider' ? 'It needs two other untapped creatures of yours.' : '' : '';
    const pay = c && c.zone === 'bf' && c.ctrl === ME && !c.tapped && isCreature(G(), c) && q && q.p === ME && q.kind === 'priority' ? tappers(q, oid) : [];
    const pain = a => { if (a.k === 'mana' || a.v === 'free') return ''; const d = CARDS[name], k = a.k === 'cycle' ? PM.cost(d.cycle) : a.k === 'unmorph' ? PM.cost(d.morph) : a.k === 'cast' ? PM.spellCost(G(), ME, d, a.v) : null; const p = k && PM.plan(G(), ME, k); return p && p.pain ? ` (lands deal you ${p.pain})` : ''; };
    const both = c && c.zone === 'hand' && c.owner === ME && CARDS[name].morph && q && S.phase === 'game';
    sheet.hidden = false;
    sheet.innerHTML = `<div class="zoom">${cardHTML(name)}</div>${ex}${idle ? `<p class="has">${idle}</p>` : ''}<div class="acts">${both ? twoWays(name, acts)(pain) : ''}${acts.filter(x => !both || x.a.k !== 'cast' || !['normal', 'morph'].includes(x.a.v)).map(({ a, i }) => B('do:' + i, syms(esc(a.label) + (a.k === 'unmorph' ? ' ' + CARDS[name].morph.replace(/\d+|[A-Z]/g, '{$&}') : '')) + pain(a), a.k === 'mana' ? '' : 'main')).join('')}${pay.map(i => B(`tapfor:${i}:${oid}`, crew(q.actions[i]) === 1 ? 'Tap for Opposition, then choose what it taps' : 'Tap for Tradewind Rider, with one more', 'main')).join('')}${B('close', 'Close')}</div>`;
  }
  // How the player is dividing combat damage; it starts as the plain way.
  const spread = q => q.l = q.l || PM.divide(q);
  function question() {
    const q = M.req, hide = B('close', 'See the table');
    if (q.kind === 'choose' && q.why === 'take') {
      const H = G().p[cardBy(q.from[0]).owner].hand;
      return panel(`${q.src}: ${q.prompt[0].toLowerCase() + q.prompt.slice(1)}`, `<p class="soft">Their whole hand, ${H.length} card${H.length === 1 ? '' : 's'}.</p>${handGrid(H, { can: c => q.from.includes(c.oid), act: c => 'pick:' + c.oid })}`, `${hide}<button class="main" data-a="confirm" ${sel.length === 1 ? '' : 'disabled'}>${sel.length ? `Take ${esc(cardBy(sel[0]).name)}` : 'Pick a card'}</button>`);
    }
    if (q.kind === 'choose') {
      let cs = q.from.map(cardBy); if (q.sorted) cs = cs.slice().sort((a, b) => a.name.localeCompare(b.name));
      const okd = sel.length >= q.min && sel.length <= q.max;
      return panel(q.src ? `${q.src}: ${q.prompt[0].toLowerCase() + q.prompt.slice(1)}` : q.prompt, `<div class="grid">${cs.map(c => tileHTML(c.name, { faceDown: c.faceDown, mine: c.ctrl === ME, act: 'pick:' + c.oid, cost: true, cls: sel.includes(c.oid) ? 'pick' : '', flag: c.zone === 'bf' && c.tapped ? 'Tapped' : '' })).join('')}</div>`, `${hide}${q.cancel ? B('cancel', 'Cancel') : ''}<button class="main" data-a="confirm" ${okd ? '' : 'disabled'}>${q.max === q.min ? `Confirm ${sel.length} of ${q.max}` : `Confirm ${sel.length}`}</button>`);
    }
    if (q.kind === 'name') {
      const all = q.types ? q.types.slice() : Object.keys(CARDS).filter(n => !CARDS[n].token && !CARDS[n].half && (!q.nonland || !CARDS[n].types.includes('Land'))), list = [...deck(AI).main, ...deck(AI).side].map(x => x[0]), theirs = new Set(q.types ? G().bf.filter(c => c.ctrl === AI && isCreature(G(), c)).flatMap(c => PM.subsOf(G(), c)).concat(list.flatMap(n => CARDS[n].types.includes('Creature') ? CARDS[n].subs : [])) : list);
      const H = q.about === 'p' + AI ? byKnown(G().p[AI].hand) : [], know = H.some(c => c.known) ? `<p class="soft">What you know of their hand. Tap a card to name it.</p>${handGrid(H.map(c => c.known ? c : {}), { can: c => all.includes(c.name), act: c => 'name:' + c.name, why: 'Land' })}` : '';
      return panel(q.prompt, `${know}<input id="find" type="search" placeholder="Find a name" autocomplete="off" aria-label="Find a name"><div class="names">${all.sort((a, b) => theirs.has(b) - theirs.has(a) || a.localeCompare(b)).map(n => `<button data-a="name:${esc(n)}" class="${theirs.has(n) ? 'hot' : ''}"${CARDS[n] ? ` data-card="${esc(n)}"` : ''}>${esc(n)}</button>`).join('')}</div>`, `${hide}${q.cancel ? B('cancel', 'Cancel') : ''}`);
    }
    if (q.kind === 'mode') {
      const row = l => `<div class="grid">${l.map(o => tileHTML(cardBy(o).name, { act: 'peek:' + cardBy(o).name, cost: true })).join('')}</div>`, label = (t, i) => `<button class="${q.piles ? 'main' : ''}" data-a="ans:${i}" ${q.can && !q.can[i] ? 'disabled' : ''}>${q.piles ? `Take pile ${i + 1}` : syms(esc(t))}</button>`;
      return panel(q.src && !q.prompt.startsWith(q.src) ? `${q.src}: ${q.prompt}` : q.prompt, q.piles ? q.piles.map((l, i) => `<h3 class="pileh">Pile ${i + 1}</h3>${l.length ? row(l) : '<p class="soft">Empty</p>'}${label('', i)}`).join('') : `${q.show && q.show.length ? row(q.show) : ''}<div class="modes">${q.options.map(label).join('')}</div>`, `${hide}${q.cancel ? B('cancel', 'Cancel') : ''}`);
    }
    if (q.kind === 'yesno') return panel(q.prompt, `<p class="soft"${CARDS[q.src] ? ` data-card="${esc(q.src)}"` : ''}>${esc(q.src)}</p>`, `${hide}${B('ans:false', 'No')}${B('ans:true', 'Yes', 'main')}`);
    if (q.kind === 'number') return panel(q.prompt, `<div class="names">${Array.from({ length: q.max - q.min + 1 }, (_, i) => B('ans:' + (q.min + i), q.min + i)).join('')}</div>`, `${hide}${q.cancel ? B('cancel', 'Cancel') : ''}`);
    if (q.kind === 'assign') {
      const l = spread(q), left = q.n - l.reduce((s, k) => s + k, 0), who = o => ({ name: cardBy(o).faceDown ? 'Face-down creature' : cardBy(o).name, pt: PM.pt(G(), cardBy(o)) });
      return panel(q.prompt, `<p class="soft">Divide it any way you like.${q.trample ? ' Trample: once every blocker has enough to die, the rest hits the player.' : ''}</p><div class="rowlist share">${q.items.map((o, i) => { const w = who(o); return `<div${CARDS[w.name] ? ` data-card="${esc(w.name)}"` : ''}><span>${esc(w.name)} <span class="soft">${w.pt.join('/')}, ${l[i] >= q.need[i] ? 'dies' : `${q.need[i] - l[i]} more to die`}</span></span><button data-a="less:${i}" aria-label="One less" ${l[i] ? '' : 'disabled'}>−</button><b>${l[i]}</b><button data-a="more:${i}" aria-label="One more" ${left ? '' : 'disabled'}>+</button></div>`; }).join('')}<div><span>${q.trample ? 'To the player' : 'Left to give'}</span><b>${left}</b></div></div>`, `${hide}<button class="main" data-a="shareok" ${PM.fair(q, l) ? '' : 'disabled'}>Deal damage</button>`);
    }
    const secret = i => q.kind !== 'order' && cardBy(q.items[i]).faceDown && cardBy(q.items[i]).ctrl !== ME, nameAt = i => secret(i) ? 'Face-down creature' : q.kind === 'order' ? q.items[i].name : cardBy(q.items[i]).name, label = i => q.kind === 'order' && q.items[i].text ? `${q.items[i].name}: ${q.items[i].text}` : nameAt(i);
    return panel(q.prompt, `<div class="rowlist">${q.items.map((_, i) => `<div${CARDS[nameAt(i)] ? ` data-card="${esc(nameAt(i))}"` : ''}><span>${esc(label(i))}</span>${sel.includes(i) ? `<b>${sel.indexOf(i) + 1}</b>` : B('ord:' + i, 'Next')}</div>`).join('')}</div>`, `${hide}${B('ordclear', 'Start over')}<button class="main" data-a="ordok" ${sel.length === q.items.length ? '' : 'disabled'}>Confirm</button>`);
  }

  // ---------- pages around the game ----------
  const leaveTable = () => { $('#board').hidden = true; stage.clean(); };
  const deckTile = (p, k, name, art, sub) => `<button data-a="deck:${p}:${k}" aria-pressed="${pick[p] === k}"${art ? ` style="background-image:linear-gradient(#0000 25%,#0c0911ee),${PM.url(`art/${art}.webp`)}"` : ''}><b>${esc(name)}</b>${sub}</button>`;
  const unfinished = k => { const n = count(DECKS[k].main); return n < 60 ? `${n} of 60 cards` : 'Needs a fix'; };
  // Your own decks, above the built-in ones wherever a deck is picked.
  const ownTiles = p => { const l = PM.mine.of(format); return l.length ? `<h3>Your decks</h3><div class="decks own">${l.map(k => PM.mine.ready(k) ? deckTile(p, k, DECKS[k].name, PM.faceArt(k), `<span class="soft">${count(DECKS[k].main)} cards</span>`) : `<button ${pal ? 'disabled' : `data-a="page:${k}"`} class="raw" style="background-image:linear-gradient(#0c091166,#0c0911ee),${PM.url(`art/${PM.faceArt(k)}.webp`)}"><b>${esc(DECKS[k].name)}</b><span class="soft">${unfinished(k)}</span></button>`).join('')}</div><h3>Tournament decks</h3>` : ''; };
  // A deck laid out on the table: columns of overlapping cards, lands last, and the sideboard as its own staggered pile.
  const kind = n => { const t = CARDS[n].types; return t.includes('Land') ? 3 : t.includes('Creature') ? 0 : t.includes('Instant') || t.includes('Sorcery') ? 1 : 2; };
  function tally(k) { const main = DECKS[k].main; return `${count(main)} cards: ${[['creature', 0], ['instant or sorcery', 1, 'instants and sorceries'], ['artifact or enchantment', 2, 'artifacts and enchantments'], ['land', 3]].map(([w, i, many]) => { const c = count(main.filter(x => kind(x[0]) === i)); return c ? `${c} ${c === 1 ? w : many || w + 's'}` : ''; }).filter(Boolean).join(', ')}.`; }
  function decklist(k) {
    const sorted = l => l.map(x => x.slice()).sort((a, b) => kind(a[0]) - kind(b[0]) || CARDS[a[0]].mv - CARDS[b[0]].mv || a[0].localeCompare(b[0]));
    // Four to a column. Full sets get a column of their own, and the rest share without being split up.
    const stacks = l => { const full = [], rest = []; for (const [n, c] of l) { let left = c; for (; left >= 4; left -= 4) full.push([n, n, n, n]); if (left) rest.push([n, left]); }
      const cols = []; for (const [n, c] of rest.sort((a, b) => b[1] - a[1])) { const fit = cols.find(x => x.length + c <= 4), add = Array(c).fill(n); fit ? fit.push(...add) : cols.push(add); } return [...full, ...cols]; };
    const one = (n, i, l) => `<button data-a="peek:${esc(n)}" style="--i:${i}"${i < l.length - 1 ? ' class="under"' : ''}${n === l[i - 1] ? ' tabindex="-1"' : ''}>${cardHTML(n, i < l.length - 1)}</button>`, cols = l => stacks(l).map(c => `<div class="col">${c.map(one).join('')}</div>`).join('');
    const D = DECKS[k], main = sorted(D.main), side = sorted(D.side), all = side.flatMap(([n, c]) => Array(c).fill(n));
    return `<div class="spread"><div class="cards">${cols(main.filter(x => kind(x[0]) < 3))}${cols(main.filter(x => kind(x[0]) === 3))}</div>${all.length ? `<div class="sb"><h3>Sideboard, ${all.length}</h3><div class="zig" style="--n:${all.length}">${all.map((n, i) => `<button data-a="peek:${esc(n)}" style="--i:${i};--s:${i % 2}">${cardHTML(n, i < all.length - 2)}</button>`).join('')}</div><div class="cards">${cols(side)}</div></div>` : ''}</div>`;
  }
  const by = k => { const d = DECKS[k]; return d.url ? `<a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.by)}</a>` : esc(d.by); };
  const pageTile = (k, sub) => `<button data-a="page:${k}" style="background-image:linear-gradient(#0000 25%,#0c0911ee),${PM.url(`art/${PM.faceArt(k)}.webp`)}"><b>${esc(DECKS[k].name)}</b>${sub}</button>`;

  // A deck's own page. The pages you came through are remembered, so Back works like in a browser.
  let trail = [], other = {};
  const at = () => trail.length ? trail[trail.length - 1].k : null;
  function open(k) { const y = scrollY; trail.push({ k, y }); try { history.pushState({ guide: trail.length }, ''); } catch { } view = null; front(); scrollTo(0, 0); }
  function step(n) { let y = 0; while (trail.length > n) y = trail.pop().y; view = null; if (!S) { front(); scrollTo(0, y); } }
  addEventListener('popstate', e => { const n = (e.state && e.state.guide) || 0; if (n < trail.length) step(n); });
  const swaps = o => Object.entries(o).map(([n, c]) => `<button data-a="peek:${esc(n)}"><i>${c}</i>${esc(n)}</button>`).join('');
  const planBox = (head, P, why) => `<article class="plan">${head}<div class="io"><div class="o"><h4>Out</h4>${swaps(P.out)}</div><div class="n"><h4>In</h4>${swaps(P.in)}</div></div>${why ? `<p>${esc(why)}</p>` : ''}</article>`;
  const foeHead = (k, more = '') => `<button class="foe" data-a="page:${k}"><span style="background-image:${PM.url(`art/${PM.faceArt(k)}.webp`)}"></span><b>${esc(DECKS[k].name)}</b>${more}</button>`;
  function otherPlan(k) {
    const f = other[k]; if (!f) return ''; const P = PM.board(k, f);
    return planBox(foeHead(f), P, Object.keys(P.in).length ? 'Worked out by the game from the two lists, card by card. Use it as a starting point.' : 'The game finds nothing in the sideboard that is clearly better than the main deck here.');
  }
  const NONE = 'None written up among the decks of this format.';
  function guide(k) { leaveTable(); home(k); if (DECKS[k].own) return build.page(k);
    const D = DECKS[k], g = PM.GUIDES[k], m = PM.matchups(k, kin()), used = [...new Set([...g.src, ...m.good, ...m.bad, ...m.close].flatMap(x => x.src || [x]))], rest = kin().filter(n => n !== k && !PM.written(k, n));
    const list = (id, title, l, none) => `<h2 id="g-${id}">${title}</h2>${l.length ? `<div class="mus ${id}">${l.sort((a, b) => names.indexOf(a.foe) - names.indexOf(b.foe)).map(x => `<article>${foeHead(x.foe)}<p>${esc(x.text)}</p><small>${x.src.length ? 'Based on: ' + x.src.map(s => esc(PM.SOURCES[s][0].replace(/ \(.*/, ''))).join('; ') : "Claude's own reading of the two lists"}</small></article>`).join('')}</div>` : `<p>${none}</p>`}`;
    app.innerHTML = `<div class="front guide"><div class="pic" style="background-image:linear-gradient(#0c091166,#0000 40%,var(--ground)),${PM.url(`art/${PM.faceArt(k)}.webp`)}"><i class="face" style="background-image:${PM.url(`art/${PM.faceArt(k)}.webp`)}"></i>${B('back', '‹ Back', 'bk')}${B('cover:' + k, 'Change cover', 'cov')}<div><h1>${esc(D.name)}</h1><p>${esc(g.style)}. ${D.old ? standing(k) + '.' : D.rank ? `No. ${D.rank} in Premodern in 2026.` : 'An extra deck.'}</p></div></div><section>
    <div class="go">${B('use:0:' + k, 'Play this deck', 'main')}${B('use:1:' + k, 'Play against it')}${B('b-copy:' + k, 'Edit a copy')}</div>
    <nav class="jump">${[['play', 'Playstyle'], ['list', 'Decklist'], ['good', 'Good matchups'], ['bad', 'Bad matchups'], ['side', 'Sideboard plans']].map(([a, t]) => B('jump:' + a, t)).join('')}</nav>
    <h2 id="g-play">Playstyle</h2>${g.how.map(t => `<p>${esc(t)}</p>`).join('')}<h3>Playing it well</h3><ul>${g.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
    <h2 id="g-list">Decklist</h2><p class="soft">List: ${by(k)}. ${tally(k)} Tap a card to read it.</p>${decklist(k)}
    ${list('good', 'Good matchups', m.good, NONE)}${list('bad', 'Bad matchups', m.bad, NONE)}${m.close.length ? list('close', 'Close, or writers disagree', m.close, '') : ''}
    <h2 id="g-side">Sideboard plans</h2><p>These fit the exact 75 cards above. The Use a suggested plan button between games uses them too.</p>
    <div class="plans">${g.plans.filter(p => kin().includes(p.foe)).map(p => planBox(foeHead(p.foe), p, p.why)).join('')}</div>
    <h3>Against any other deck</h3><select id="g-other" aria-label="Choose the other deck"><option value="">Choose a deck</option>${rest.map(n => `<option value="${n}" ${other[k] === n ? 'selected' : ''}>${esc(DECKS[n].name)}</option>`).join('')}</select><div class="plans" id="g-plan">${otherPlan(k)}</div>
    <h2>Where this comes from</h2><p>${used.length ? `Playstyle and the marked matchups draw on what ${D.pf ? 'PreFIRE and Modern' : D.mo ? '2015 Modern' : D.vt ? 'Vintage' : D.nf ? 'Old School 95 and 1995 tournament' : D.ms ? 'Middle School and Premodern' : D.cl ? 'Legacy' : D.aaa ? 'AAA and Ice Age' : D.old ? 'Old School' : 'Premodern'} players have written, put in Claude's words. Players' lists differ from ours, so the card counts in the plans are Claude's, made for this exact list.` : `There is no written guide behind this page. It is Claude's own reading of the lists, so trust your own experience over it.`}</p>${used.length ? `<ul>${used.map(s => `<li><a href="${esc(PM.SOURCES[s][1])}" target="_blank" rel="noopener">${esc(PM.SOURCES[s][0])}</a></li>`).join('')}</ul>` : ''}</section></div>`;
    drawSheet();
  }
  function front() { seat(0); while (at() && !DECKS[at()]) trail.pop(); if (at()) return guide(at()); leaveTable(); build.tidy(); [0, 1].forEach(p => { if (!DECKS[pick[p]]) pick[p] = FORMATS[format].first[p]; });
    const f = load(PALS), pals = f && f.friend && !pal, s = load(), live = s && s.phase && s.phase !== 'front';
    const row = p => `<div class="seat"><button class="slot" data-a="decks:${p}" style="background-image:linear-gradient(#0000 35%,#0c0911ee),${PM.url(`art/${PM.faceArt(pick[p])}.webp`)}"><span class="soft">${p ? 'Computer plays' : 'You play'}</span><b>${esc(DECKS[pick[p]].name)}</b><span class="chg">Change deck</span></button>${B('page:' + pick[p], DECKS[pick[p]].own ? 'Edit deck' : 'Deck guide', 'cov')}</div>`;
    app.innerHTML = `<div class="front home"><div class="pic">${HOME ? `<a class="hub" href="${esc(HOME)}">‹ All games</a>` : ''}<h1>Old Frame Arena</h1></div><section>${HOME ? `<p class="fan"><a href="${esc(HOME)}">‹ All games</a><b>An unofficial, free fan game.</b> Not made, endorsed or sponsored by Wizards of the Coast.</p>` : ''}<div class="formats" role="group" aria-label="Format">${Object.entries(FORMATS).map(([f, d]) => `<button data-a="format:${f}" aria-pressed="${f === format}">${d.title}</button>`).join('')}</div><div class="slots">${row(ME)}${row(AI)}</div><div class="go start">${live ? B('resume', `Resume match (${s.score.join('–')})`, 'main') : ''}${B('new', live ? 'New match' : 'Start match', live ? '' : 'main')}${pals ? B('rejoin', `Resume with ${f.friend.name || 'your friend'} (${f.score[f.friend.seat]}–${f.score[1 - f.friend.seat]})`, live ? '' : 'main') : ''}${B('friend', 'Play a friend')}${fullBtn('wide')}</div><p class="about"><b>${kin().length} decks.</b> ${FORMATS[format].text}</p>${soundRows()}${lookRow()}
    <p>Best of three with sideboarding. The game enforces the rules, and it checks with you before a spell or ability goes off, and against the computer you can undo any decision.</p>
    <h2>Your ${FORMATS[format].title} decks</h2>${build.shelf(format)}
    <h2>${FORMATS[format].title} deck guides</h2><p>Every deck has its own page with how it plays, its list, good and bad matchups, sideboard plans and its cover picture.</p>
    <div class="decks guides">${kin().map(k => pageTile(k, `<span class="soft">${standing(k)}</span>`)).join('')}</div>
    <p class="soft">Version 1.49. ${HOME ? 'A fan-made practice tool, free, with no ads. The paintings and frames were made for it, and no official card pictures or logos are used.' : 'A private practice tool with its own card paintings and frame.'} Deck pictures are read on your device by Tesseract (Apache License 2.0). Card names and rules text belong to Wizards of the Coast, which has nothing to do with this game.</p></section></div>`;
    drawSheet();
  }
  function siding() { leaveTable();
    if (S.friend && S.friend.sides && S.friend.sides[ME]) return held();
    // Every card of the 75 keeps its place in one list, with how many are in the deck for the next game.
    const l = S.lists[ME], D = DECKS[S.decks[ME]], num = (L, n) => (L.find(x => x[0] === n) || [0, 0])[1], m = count(l.main), ok = m >= 60 && count(l.side) <= 15, all = [...new Set([...D.main, ...D.side, ...l.main, ...l.side].map(x => x[0]))].filter(n => num(l.main, n) + num(l.side, n)), order = L => L.sort((a, b) => kind(a) - kind(b) || CARDS[a].mv - CARDS[b].mv || a.localeCompare(b));
    const row = n => { const q = num(l.main, n), left = num(l.side, n), d = q - num(D.main, n); return `<div class="br sr${d ? d > 0 ? ' up' : ' dn' : ''}" data-card="${esc(n)}"><button class="bn" data-a="peek:${esc(n)}"><i style="background-image:${PM.url(`art/${CARDS[n].art}.webp`)}"></i><span>${esc(n)}</span></button><small>${d ? (d > 0 ? '+' : '−') + Math.abs(d) : ''}</small><div class="bs"><button data-a="out:${esc(n)}" aria-label="One ${esc(n)} less in the deck" ${q ? '' : 'disabled'}>−</button><b aria-label="${q} of ${q + left} in the deck">${q}</b><button data-a="in:${esc(n)}" aria-label="One more ${esc(n)} in the deck" ${left ? '' : 'disabled'}>+</button></div></div>`; };
    const need = ok ? m > 60 ? `${m} cards, ready` : '60 cards, ready' : m < 60 ? `${m} cards, add ${60 - m}` : `${m} cards, sideboard over 15`, was = document.activeElement && document.activeElement.dataset.a, why = PM.written(S.decks[ME], S.decks[AI]), group = (t, L) => `<div><h2>${t}</h2>${order(L).map(row).join('')}</div>`;
    app.innerHTML = `<div class="front" style="grid-template-rows:auto"><section class="siding"><h1>Sideboard for game ${S.score[0] + S.score[1] + 1}</h1><p>You ${S.score[ME]}, ${foeIn()} ${S.score[AI]}. ${S.first === ME ? 'You play first.' : foe() + ' plays first.'} ${S.friend ? 'They are sideboarding too.' : 'It has sideboarded too.'}</p>${why ? `<p>${esc(why.why)}</p>` : ''}
    <div class="go">${B('plan', 'Use a suggested plan')}${B('unplan', 'Back to the original 60')}${chatBtn('wide')}</div>
    <div class="sbar"><b class="${ok ? '' : 'no'}" aria-live="polite">${need}</b><button class="main" data-a="game" ${ok ? '' : 'disabled'}>Start game</button></div>
    <p class="soft">The number is how many are in your deck for this game.</p>
    <div class="cols">${group('Main deck', all.filter(n => num(D.main, n)))}${group('Sideboard', all.filter(n => !num(D.main, n)))}</div></section></div>`;
    if (was) { const e = [...app.querySelectorAll('[data-a]')].find(x => x.dataset.a === was); if (e) (e.disabled ? e.parentNode.querySelector('button:not([disabled])') || e : e).focus({ preventScroll: true }); }
    drawSheet();
  }
  function result() { leaveTable();
    const w = S.score[ME] === 2;
    app.innerHTML = `<div class="front"><div class="pic" style="background-image:linear-gradient(#0000 45%,var(--ground)),${PM.url(`art/${PM.faceArt(S.decks[w ? ME : AI])}.webp`)}"><h1>${w ? 'You win the match' : foe() + ' wins the match'}</h1></div><section><p>${esc(deck(ME).name)} against ${esc(deck(AI).name)}. Final score: you ${S.score[ME]}, ${foeIn()} ${S.score[AI]}.</p><div class="go">${S.friend ? B('again', 'Play again', 'main') : B('new', 'New match', 'main')}${B('home', 'Back to the decks')}${chatBtn('wide')}</div></section></div>`; sheet.hidden = true;
  }

  // Building your own decks: builder.js. It gets what it needs from this page.
  const build = PM.builder({ B, panel, app, sheet, open: k => open(k), back: () => DO.back(), front: () => front(), draw: () => drawSheet(), show: v => { view = v; drawSheet(); }, redraw: () => { const y = scrollY; front(); scrollTo(0, y); }, kind, tally, forms: () => FORMATS, format: () => format, home, tile: pageTile, unfinished });

  // ---------- taps ----------
  const toggle = (l, x) => l.includes(x) ? l.filter(y => y !== x) : [...l, x];
  const DO = {
    chat() { PM.talk.toggle(); }, heard() { if (calling) { clearTimeout(timer); next(); } },
    skip() { skip = G().turn; answer({ k: 'pass' }); },
    new() { sideways(); newMatch(); }, upright() { upright = true; turnNote(); }, format(f) { const y = scrollY; setFormat(f); front(); scrollTo(0, y); }, channel() { answer(M.req.actions.find(a => a.k === 'channel')); }, full() { goFull(!isFull()); }, decks(p) { view = 'decks:' + p; drawSheet(); const on = $('.decks [aria-pressed=true]'); if (on) on.scrollIntoView({ block: 'center' }); }, deck(v) { let [p, k] = v.split(':'); const y = scrollY; if (k === '?') { const l = kin(); k = l[Math.floor(Math.random() * l.length)]; } view = pal && !S ? 'friend' : null; if (pal && pal.ready) { pal.ready = null; say({ k: 'unready' }); } choose(p, k); front(); scrollTo(0, y); }, cover(k) { view = 'cover:' + k; drawSheet(); const on = $('.covers [aria-pressed=true]'); if (on) on.scrollIntoView({ block: 'center' }); },
    page(k) { if (k !== at()) open(k); }, back() { const n = trail.length; try { if (history.state && history.state.guide === n) return history.back(); } catch { } step(n - 1); }, jump(a) { document.getElementById('g-' + a).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); },
    use(v) { const [p, k] = v.split(':'), n = trail.length; choose(+p, k); trail = []; view = null; try { if (history.state && history.state.guide === n) history.go(-n); } catch { } front(); scrollTo(0, 0); },
    setcover(v) { const [k, ...r] = v.split(':'), n = r.join(':'), y = scrollY; if (n) PM.covers[k] = n; else delete PM.covers[k]; try { localStorage.setItem('premodern-duel-covers', JSON.stringify(PM.covers)); } catch { } view = null; front(); scrollTo(0, y); },
    home() { const f = S && S.friend; S = null; M = null; if (f) { forget(); hangUp(); } else save(); render(); }, quit() { clearTimeout(timer); save(); if (S && S.friend) hangUp(); S = null; M = null; view = null; render(); }, game() { S.friend ? sided() : startGame(); },
    resume() { sideways(); seat(0); const s = load(); unpack(s); Object.assign(opts, s.opts); S = s; if (!s.decks) { s.decks = ['replenish', 'sligh']; if (s.phase === 'game') return startGame(); if (s.phase === 'over') { if (!matchDone()) return toSide(); s.phase = 'done'; } } if (s.phase === 'game' || s.phase === 'over') { s.setup.names = NAMES; if ((s.setup.v || 1) < 3 && s.setup.up === undefined) s.setup.up = s.answers.length; if ((s.setup.v || 1) < 4 && s.setup.up4 === undefined) s.setup.up4 = s.answers.length; if ((s.setup.v || 1) < 5 && s.setup.up5 === undefined) s.setup.up5 = s.answers.length; if ((s.setup.v || 1) < 6 && s.setup.up6 === undefined) s.setup.up6 = s.answers.length;if ((s.setup.v || 1) < 7 && s.setup.up7 === undefined) s.setup.up7 = s.answers.length; if ((s.setup.v || 1) < 8 && s.setup.up8 === undefined) s.setup.up8 = s.answers.length; if ((s.setup.v || 1) < 9 && s.setup.up9 === undefined) s.setup.up9 = s.answers.length; if ((s.setup.v || 1) < 10 && s.setup.up10 === undefined) s.setup.up10 = s.answers.length; try { M = PM.replay(s.setup, s.answers); } catch { M = PM.start(s.setup); S.phase = 'game'; } if (S.hold && S.hold.i >= M.answers.length) S.hold = null; reset(); if (S.phase === 'over') return render(); next(); } else render(); },
    undo() { view = null; undo(); }, back1() { takeBack(); }, yes1() { if (performance.now() - heldAt < 350) return; agree(); next(); }, menu() { view = 'menu'; drawSheet(); }, log() { view = 'log'; drawSheet(); }, close() { if (view === 'seen') return DO.unseen(); if (seen && view && view.startsWith('card')) { view = 'seen'; return drawSheet(); } if (view && view.startsWith('decks') && pal && !S) { view = 'friend'; return drawSheet(); } if (view === 'friend') return DO.unfriend(); view = view && view.startsWith('card') && M && M.req && M.req.p === ME && ['choose', 'mode', 'name'].includes(M.req.kind) ? 'q' : null; drawSheet(); },
    theirs() { view = 'theirs'; drawSheet(); }, seen() { view = 'seen'; drawSheet(); }, unseen() { seen = null; view = null; next(); },
    open() { view = 'q'; drawSheet(); }, concede() { view = null; clearTimeout(timer); const g = G(); g.over = true; g.winner = AI; g.why = 'You conceded.'; if (S.friend) { S.friend.gave = S.friend.g; say({ k: 'con', g: S.friend.g }); } gameOver(); render(); },
    result() { if (matchDone()) { S.phase = 'done'; M = null; save(); render(); } else toSide(); },
    friend() { view = 'friend'; drawSheet(); PM.link.ready().then(k => { if (k === 'room' && !DO.watching) { DO.watching = true; PM.link.watch(() => { if (view === 'friend' && !pal && !S && !['code', 'myname'].includes(document.activeElement?.id)) drawSheet(); }); } }); },
    unfriend() { hangUp(); view = null; drawSheet(); }, retry() { hangUp(); drawSheet(); }, host() { call('host'); drawSheet(); }, join() { const c = PM.link.clean($('#code').value); if (!c) { $('#code').focus(); return; } DO.joincode(c); }, joincode(c) { call('join', c); drawSheet(); },
    sharecode() { navigator.share({ text: `Play me in Old Frame Arena. My code is ${pal.code}.` }).catch(() => { }); },
    ready() { sideways(); pal.ready = pick[0]; pal.own = PM.mine.decks[pal.ready] ? { ...PM.mine.clean(PM.mine.decks[pal.ready]), miss: undefined } : null; sayReady(); drawSheet(); begin(); }, unready() { pal.ready = null; say({ k: 'unready' }); drawSheet(); },
    redial() { const f = S.friend; hangUp(); call(f.role, f.code, f); pal.sent = M ? said() : 0; render(); },
    unside() { S.friend.sides[ME] = null; say({ k: 'unside', g: S.friend.g }); save(); render(); },
    // The same two people go again: back to choosing decks, still connected.
    again() { forget(); seat(0); S = null; M = null; front(); if (pal && pal.up) { pal.theirs = pal.theirs || { deck: '' }; view = 'friend'; } else hangUp(); drawSheet(); },
    rejoin() { sideways(); const s = load(PALS), f = s.friend; unpack(s); Object.assign(opts, s.opts); seat(f.seat); S = s; view = null; const k = S.decks[0]; home(k); if (s.phase === 'game' || s.phase === 'over') { NAMES[AI] = f.name || 'Opponent'; s.setup.names = NAMES; try { M = PM.replay(s.setup, s.answers); } catch { M = PM.start(s.setup); } } reset(); call(f.role, f.code, f); pal.sent = M ? said() : 0; if (s.phase === 'game') next(); else render(); },
    wait() { waitFor = true; if (auto) { clearTimeout(timer); auto = false; } render(); },
    halts() { view = 'halts'; drawSheet(); },
    pass() { answer({ k: 'pass' }); }, endturn() { endTurn = G().turn; answer({ k: 'pass' }); }, cancel() { answer(null); },
    keep() { answer(true); }, mull() { answer(false); },
    all() { sel = [...(M.req.must || []), ...M.req.options.filter(o => !forced(M.req, o))].slice(0, M.req.max); render(); }, attack() { answer(sel); }, block() { answer(pairs); },
    confirm() { answer(sel); }, ans(v) { answer(JSON.parse(v)); }, name(v) { answer(v); }, pick(v) { const q = M.req; sel = q.max === 1 && !sel.includes(+v) ? [+v] : toggle(sel, +v); if (sel.length > q.max) sel.shift(); const y = $('.panel .body').scrollTop; question(); $('.panel .body').scrollTop = y; },
    less(i) { spread(M.req)[+i]--; question(); }, more(i) { spread(M.req)[+i]++; question(); }, shareok() { answer(spread(M.req).slice()); },
    ord(v) { sel.push(+v); question(); }, ordclear() { sel = []; question(); }, ordok() { const q = M.req; answer(q.kind === 'order' ? sel : sel.map(i => q.items[i])); },
    tapfor(v) { const [i, o] = v.split(':'), a = M.req.actions[+i]; view = null; if (crew(a) > 1) { paying = { oid: a.c, n: crew(a), got: [+o] }; drawSheet(); return render(); } answer({ ...a, by: +o }); },
    do(v) { const a = M.req.actions[+v]; view = null; if (crew(a)) { paying = { oid: a.c, n: crew(a), got: [] }; drawSheet(); return render(); } answer(a); },
    unpay() { paying = false; render(); }, wide() { wide = true; render(); },
    peek(n) { view = `card:${n}:0`; drawSheet(); }, zone(v) { view = 'zone:' + v; drawSheet(); },
    hand(v) { view = `card:${cardBy(+v).name}:${v}`; drawSheet(); },
    face(p) { if (targetable('p' + p)) answer('p' + p); },
    stack(s) { if (targetable(s)) return answer(s); const it = G().stack.find(x => x.sid === s); if (CARDS[it.name]) { view = `card:${it.name}:0`; drawSheet(); } },
    perm(v) {
      const o = +v, q = M.req, mine = find(G(), o), pile = twins(mine);
      // A stack of lands can hold tapped and untapped ones: when both are targets, ask which.
      if (targetable(o)) { if (pile.some(c => c.tapped !== mine.tapped && targetable(c.oid))) { view = `twins:${o}`; return drawSheet(); } return answer(o); } const aimed = pile.find(c => targetable(c.oid)); if (aimed) return answer(aimed.oid);
      if (paying) { if (payers(mine, paying.oid)) crewPick(o); return; }
      // Tapping another creature of ours while Opposition waits for its target means: pay with this one.
      if (narrowed()) { if (q.src === 'Opposition' && q.p === ME && payers(mine)) { M.answer(null); const i = opposes(); if (i >= 0) return answer({ ...M.req.actions[i], by: o }); next(); } return; }
      if (q && q.p === ME && q.kind === 'attack' && q.options.includes(o)) { if (forced(q, o)) return; if (sel.includes(o) || sel.length < q.max) sel = toggle(sel, o); return render(); }
      if (q && q.p === ME && q.kind === 'block') {
        if (picked && q.options.find(x => x.b === picked).can.includes(o)) { pairs.push([picked, o]); picked = null; return render(); }
        if (q.options.some(x => x.b === o)) { pairs = pairs.filter(x => x[0] !== o); picked = picked === o ? null : o; return render(); }
      }
      // The front one of a stack may be tapped while one behind it can still be used.
      const does = x => q && q.p === ME && q.kind === 'priority' && q.actions.some(a => a.c === x.oid), c = !does(mine) && pile.find(does) || mine; if (c.faceDown && c.ctrl !== ME) return; view = `card:${c.name}:${c.oid}`; drawSheet();
    },
    twin(v) { view = null; answer(+v); },
    out(n) { moveOne(S.lists[ME].main, S.lists[ME].side, n); save(); render(); }, in(n) { moveOne(S.lists[ME].side, S.lists[ME].main, n); save(); render(); },
    unplan() { S.lists[ME] = { main: copy(deck(ME).main), side: copy(deck(ME).side) }; save(); render(); },
    plan() { DO.unplan(); const l = S.lists[ME], P = planFor(S.decks[ME], S.decks[AI]); swap(l.main, l.side, P.out); swap(l.side, l.main, P.in); save(); render(); },
  };
  Object.assign(DO, build.acts);
  document.addEventListener('click', e => {
    if (stage.justHeld()) return; const b = e.target.closest('[data-a]'), act = b && b.dataset.a; if (b && b.closest('.hc') && e.detail) return;
    // With a mouse, a click on a card waits a moment, in case it is the first half of a double-click.
    const other = b && !b.dataset.card && b.closest('[data-card]'), mouse = act && !other && stage.mouse() && e.detail && (b.dataset.card || b.querySelector('.card')); if (mouse) return stage.click(act, e.detail, run);
    stage.click(); if (!b) { if (e.target === sheet && view && view !== 'q' && view !== 'friend') DO.close(); return; }
    run(act);
  });
  function run(act) { const [k, ...r] = act.split(':'); if (DO[k]) DO[k](r.join(':')); }
  // The fan reports taps and cards dragged onto the table.
  const plays = v => { const q = M && M.req, o = +v.split(':')[1]; return q && q.p === ME && q.kind === 'priority' && S.phase === 'game' ? q.actions.filter(a => a.c === o && a.k !== 'mana') : []; };
  stage.on.tap = v => DO.hand(v.split(':')[1]); stage.on.can = v => plays(v).length > 0;
  stage.on.play = v => { const l = plays(v); l.length === 1 && !(l[0].k === 'cast' && CARDS[cardBy(l[0].c).name].morph) ? DO.do(M.req.actions.indexOf(l[0])) : DO.hand(v.split(':')[1]); };
  let rs = 0; addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => PM.talk.typing() || turnNote() || $('.table') && (wasFlat === flat() ? layout() : render())); });
  document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('field')) aim(); }, true);
  // Moving a volume slider is heard at once, and switches that sound on if it was off.
  document.addEventListener('input', e => { if (!/^v-/.test(e.target.id)) return; const k = e.target.id.slice(2), v = +e.target.value; e.target.style.setProperty('--v', v + '%'); e.target.nextElementSibling.textContent = v; PM.sound.set(k + 'Vol', v / 100); if (v && !PM.sound.prefs[k]) { PM.sound.set(k, true); $('#s-' + k).checked = true; e.target.classList.remove('off'); } });
  document.addEventListener('change', e => { if (e.target.id === 'o-ask') { askFirst = e.target.checked; try { localStorage.setItem(ASK, askFirst ? 'on' : 'off'); } catch { } return; } if (e.target.id === 'g-point') { if (window.__hint) window.__hint.on = e.target.checked; return; } if (e.target.id === 'g-other') { other[at()] = e.target.value; $('#g-plan').innerHTML = otherPlan(at()); return; } if (e.target.dataset.halt) { const [w, s] = e.target.dataset.halt.split(':'); halts[w][s] = e.target.checked ? 1 : 0; try { localStorage.setItem(HALTS, JSON.stringify(halts)); } catch { } return; } if (e.target.id === 'o-old') { look = e.target.checked ? 'old' : 'borderless'; try { localStorage.setItem(LOOK, look); } catch { } dress(look); return $('.table') && layout(); } if (e.target.id.startsWith('s-')) { const k = e.target.id.slice(2); $('#v-' + k).classList.toggle('off', !e.target.checked); return PM.sound.set(k, e.target.checked); } if (e.target.id === 'v-fx') return PM.sound.play('play'); const m = { 'o-full': 'full', 'o-hold': 'hold', 'o-fast': 'fast' }[e.target.id]; if (m) { opts[m] = e.target.checked; save(); } });
  document.addEventListener('input', e => { if (e.target.id === 'myname') try { localStorage.setItem(WHO, PM.talk.named(e.target.value)); } catch { } });
  document.addEventListener('input', e => { if (e.target.id !== 'find') return; const t = e.target.value.trim().toLowerCase(); for (const b of document.querySelectorAll('.names button')) b.hidden = !b.textContent.toLowerCase().includes(t); });
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { if (view === 'menu') return drawSheet(); if ($('.table')) return render(); const b = $('.fsb'); if (b) b.outerHTML = fullBtn(b.className.replace('fsb', '').trim()); });
  // On a keyboard: Enter or Space says yes, Escape or Ctrl+Z takes it back, and Ctrl+Z is Undo the rest of the time.
  document.addEventListener('keydown', e => {
    if (!S || !M || !$('.table') || e.target.closest('input,textarea') || !$('#chat').hidden || stage.unread() || e.repeat) return; const z = (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z';
    if (z) { e.preventDefault(); return DO.undo(); } if (!holding || view || !S.hold) return; if (e.key === 'Escape') { e.stopImmediatePropagation(); DO.back1(); } else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { e.preventDefault(); DO.yes1(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && stage.unread()) return; if (e.key === 'Escape' && view && view !== 'q') DO.close(); else if (e.key === 'Escape' && !S && at()) DO.back(); });
  // ten seconds without a tap: ring a card you can use now, or the button that moves the game on
  import('./nexthint.js').then(m => { const f = m.firstOf; const h = m.idleHint(() => { if (!$('#chat').hidden || stage.unread()) return null; if ($('#turn')) return f('#turn button'); if (sheet.offsetWidth) return f('#sheet .main', '#sheet .tgt', '#sheet .can', '#sheet .go button', '#sheet button'); if (!$('.table')) return f('#app .main'); const q = M && M.req; if (!q || q.p !== ME || calling || seen || telling || auto) return f('.ask .main'); if (G().turn > 4 && h.t < 25) return null; /* a player who knows the way gets time to think */ return paying || q.kind === 'target' ? f('.table .tgt', '.ask .main') : q.kind === 'priority' && !G().stack.length && G().active === ME ? f('.hand .can', '.ask .main') : f('.ask .main', '.ask button'); }); }).catch(() => {});
  window.__pd = { get holding() { return holding && S.hold; }, get S() { return S; }, get M() { return M; }, opts, answer, back: () => stage.unread() ? true : !$('#chat').hidden ? (PM.talk.close(), true) : view && view !== 'q' ? (DO.close(), true) : !S && at() ? (DO.back(), true) : false, act: v => { const [k, ...r] = v.split(':'); DO[k](r.join(':')); } };
  render();
})();
