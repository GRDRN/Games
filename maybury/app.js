// The page: front screen, deck builder, table, questions, saving and undo.
(function () {
  const E = BR, { CARDS, DECKS, esc, syms, sym, cardHTML, tileHTML, handHTML, find, pt, isCreature, def, stage } = E;
  const $ = q => document.querySelector(q), app = $('#app'), sheet = $('#sheet');
  const HOME = document.documentElement.dataset.home; // set only in the copy on the Games site
  const KEY = 'barrowrise-1', PREF = 'barrowrise-prefs', ME = 0, AI = 1, KEYS = Object.keys(DECKS);
  const STEP = { mulligan: 'Opening hands', untap: 'Untap', upkeep: 'Upkeep', draw: 'Draw', main1: 'First main phase', begincombat: 'Beginning of combat', attack: 'Attackers', block: 'Blockers', damage: 'Combat damage', main2: 'Second main phase', end: 'End step', cleanup: 'Cleanup' };
  // S is the saved match: its setup plus the list of answers given so far.
  let S = null, M = null, page = 'front', timer = 0, sel = [], pairs = [], picked = null, view = null, lastLife = [20, 20], endTurn = -1, shown = -1, beat = null, held = null, prev = null, logAt = 0, turnAt = 0, told = new Set(), met = new Map(), filter = 'all', edit = null;
  const pref = { mine: 'cinder', foe: 'random', full: false, hold: false, fast: false, tap: false, music: true, sound: true, wins: {}, decks: [], told: false };
  const read = k => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, write = (k, v) => { try { v ? localStorage.setItem(k, JSON.stringify(v)) : localStorage.removeItem(k); } catch { } };
  Object.assign(pref, read(PREF)); const keep = () => { stage.snd.music = pref.music; stage.snd.effects = pref.sound; stage.music(); write(PREF, pref); }; keep();
  const save = () => write(KEY, S && { ...S, answers: M ? M.answers : S.answers });
  const G = () => M.G, cardBy = oid => E.card(G(), oid), foe = () => DECKS[S.foe];
  const deckOf = k => DECKS[k] || pref.decks.find(d => d.id === k), size = l => l.reduce((n, x) => n + x[1], 0), ready = d => d && size(d.main) >= 60;
  const colorsOf = d => [...'WUBRG'].filter(c => d.main.some(([n]) => CARDS[n] && CARDS[n].colors.includes(c))).join('');

  // ---------- match ----------
  // A match is best of three. S.score counts the games each side has won; a drawn game counts for neither.
  const matchOver = s => Math.max(...s.score) > 1;
  function begin() {
    const mine = ready(deckOf(pref.mine)) ? pref.mine : 'cinder', l = KEYS.filter(k => k !== mine), f = pref.foe === 'random' ? l[Math.floor(Math.random() * l.length)] : pref.foe;
    S = { mine, foe: f, score: [0, 0], game: 1, phase: 'game', setup: { seed: Math.floor(Math.random() * 2 ** 31), names: ['You', DECKS[f].who], lists: [deckOf(mine).main, DECKS[f].main].map(x => x.map(y => y.slice())), first: Math.random() < .5 ? 0 : 1, split: true } };
    page = 'match'; M = E.start(S.setup); reset(); next();
  }
  function nextGame(first) { S = { ...S, game: S.game + 1, phase: 'game', last: null, setup: { ...S.setup, split: true, seed: Math.floor(Math.random() * 2 ** 31), first } }; M = E.start(S.setup); reset(); next(); }
  // A duel saved before matches were best of three carries on as the first game of one.
  const upgrade = s => s.score ? s : { ...s, game: 1, score: s.phase === 'over' ? [ME, AI].map(p => s.last.w === p ? 2 : 0) : [0, 0] };
  function reset() { sel = []; pairs = []; picked = null; view = null; endTurn = -1; shown = -1; beat = null; held = null; prev = null; if (M) { lastLife = G().p.map(P => P.life); logAt = G().log.length; turnAt = G().turn; told = new Set(G().stack.map(s => s.sid)); if (!G().turn) met.clear(); } }
  function gameOver() { if (S.phase !== 'game') return; const w = G().winner; S.phase = 'over'; view = 'end'; const blow = G().log.filter(l => (l.k === 'hit' || l.k === 'life') && l.p === 1 - w).pop(); S.last = { w, why: G().why, how: G().p[1 - w] && G().p[1 - w].life <= 0 && blow ? blow.text : '', turns: G().turn }; if (w === ME || w === AI) S.score = S.score.map((n, p) => n + (p === w)); if (w === ME && matchOver(S)) { const k = S.mine + '>' + S.foe; pref.wins[k] = (pref.wins[k] || 0) + 1; keep(); } save(); }

  // ---------- the flow of questions ----------
  // Would stopping here give the player something worth doing?
  function useful(q) {
    const g = G(), foes = E.creatures(g, AI).length; return q.actions.some(a => {
      if (a.k === 'mana' || a.k === 'bury') return false; const c = cardBy(a.c), n = c.name; if (a.k === 'rise') return n !== 'Voice in the Fog' || g.step === 'end'; if (a.k === 'abil') return ['Nail Effigy', 'Gutter Saint', 'Dry Well'].includes(n) || (n === 'Hungry Crucible' && !!g.combat); if (a.k === 'drift') return g.step === 'end';
      const t = def(c).target; if (['Burn the Stores', 'Rolling Fire'].includes(n)) return false; if (t === 'creature') return n === 'Ebb' || foes > 0 || g.combat; if (t === 'spell') return false; if (t === 'artOrEnch') return E.legal(g, t, ME).some(x => find(g, x).ctrl === AI); return true;
    });
  }
  function stops(q) {
    const g = G(), top = g.stack[g.stack.length - 1], mine = g.active === ME; if (pref.full) return true;
    if (top) {
      if (top.ctrl === ME) return pref.hold && useful(q);
      return q.actions.some(a => { if (a.k === 'mana' || a.k === 'bury' || a.k === 'drift') return false; const c = cardBy(a.c), t = def(c).target, own = typeof top.target === 'number' && find(g, top.target); if (top.card && (t === 'spell' || (a.k === 'rise' && c.name === 'Voice in the Fog'))) return true; return own && own.ctrl === ME && (t === 'creature' || own === c); });
    }
    if (mine) { if (endTurn === g.turn) return false; return g.step === 'main1' || g.step === 'main2' || (g.step === 'block' && g.combat && useful(q)); }
    return (g.step === 'attack' || g.step === 'block' || g.step === 'end') && useful(q);
  }
  function answer(a) { sel = []; pairs = []; picked = null; view = null; M.answer(a); next(); }
  function next() {
    clearTimeout(timer); beat = held = null;
    for (let n = 0; n < 500; n++) {
      beat = tell(); if (beat) { save(); render(); if (!beat.wait) pause(() => { }, beat.ms); return; }
      const q = M.req; if (!q || G().over) { gameOver(); break; }
      if (q.p === ME) {
        if (q.kind === 'priority' && !stops(q)) { M.answer({ k: 'pass' }); continue; }
        if (q.kind === 'attack' && endTurn === G().turn && !q.must.length) { M.answer([]); continue; }
        break;
      }
      const easy = q.kind === 'priority' && (G().active === ME || !['main1', 'main2'].includes(G().step) || G().stack.length); // answers itself without thinking ahead
      if (easy || !['priority', 'attack'].includes(q.kind)) { const a = E.ai.think(G(), AI, q, { samples: 0 }); if ((q.kind === 'priority' && a.k === 'pass') || q.kind !== 'priority' && q.kind !== 'block') { M.answer(a); continue; } pause(() => M.answer(a), 500); break; }
      pause(() => M.answer(E.ai.think(G(), AI, q, { samples: 6, ms: 450 })), 320); break;
    }
    save(); render();
  }
  // Goes on after a pause, unless something is open to be read; then it waits until that is closed.
  function pause(f, ms) { const go = () => { if (view) { held = go; return; } held = null; f(); next(); }; timer = setTimeout(go, pref.fast ? ms * .5 : ms); }

  // ---------- telling the player what happens, and why ----------
  // A beat is one thing to take in: a spell or ability being announced, or what it did. Each stays up long enough to read.
  const QUIET = ['enter', 'mana', 'draw', 'land+'], ALONE = ['hit', 'gone', 'life', 'discard', 'rule', 'fizz', 'back', 'pump'];
  const reading = (t, base, most) => Math.min(most, base + t.length * 30);
  const whoIs = p => p === ME ? 'You' : foe().who, whose1 = p => p === ME ? 'Your' : foe().who + '’s';
  function about(it) { // what a spell or ability is, who it belongs to and what set it off
    return { sid: it.sid, name: it.name, ctrl: it.ctrl, oid: it.src && it.src.zone === 'bf' ? it.src.oid : 0, kick: it.card ? `${whoIs(it.ctrl)} cast${it.ctrl === ME ? '' : 's'}` : it.trig ? `${whose1(it.ctrl)} card triggers` : `${whoIs(it.ctrl)} use${it.ctrl === ME ? '' : 's'}`,
      why: it.because || '', does: it.text || '', at: it.target ? E.nameOf(G(), it.target) : '' };
  }
  function tell() {
    const g = G(), news = g.log.slice(logAt).filter(l => !l.head), top = g.stack[g.stack.length - 1]; logAt = g.log.length;
    const lines = news.filter(l => l.k === 'cast' || l.k === 'enter' && !l.by ? false : l.by ? true : ['attack', 'block', 'rise', 'land'].includes(l.k) ? l.p === AI : ALONE.includes(l.k));
    const say = (o, ms) => ({ ...o, ms, wait: pref.tap && !!o.name }), text = lines.map(l => l.text).join(' ');
    if (lines.length) {
      const by = (lines.find(l => l.by) || {}).by, kinds = new Set(lines.map(l => l.k)), own = by ? by.ctrl === ME : lines[0].p === ME;
      if (by && !by.trig && lines.every(l => QUIET.includes(l.k))) return say({ note: text }, own ? 450 : 1000);
      if (by) return say({ ...about(by), at: '', lines }, reading(text, 1300, own ? 3600 : 5000));
      if (kinds.has('land') && lines.length === 1) return say({ note: text }, 1100);
      if (kinds.has('attack')) return say({ name: lines[0].name, kick: 'Attack', pics: g.combat ? g.combat.att.map(x => find(g, x.a).name) : [], lines }, reading(text, 1400, 4200));
      if (kinds.has('block')) return say({ name: lines[0].name, kick: 'Blocks', pics: lines.map(l => l.name), lines }, reading(text, 1200, 4200));
      if (kinds.has('hit')) return say({ name: lines[0].name, kick: 'Combat damage', pics: [...new Set(lines.filter(l => l.k === 'hit').map(l => l.name))], lines }, reading(text, 1200, 5000));
      const l = lines[0]; return say({ name: l.name || top && top.name || '', kick: kinds.has('rise') ? `${foe().who} turns a land face up` : kinds.has('gone') ? `${whose1(l.p)} card is lost` : STEP[g.step], lines }, reading(text, 1500, 4500));
    }
    if (top && !told.has(top.sid)) {
      told.add(top.sid); const a = about(top), seen = met.get(top.name) || 0; met.set(top.name, seen + 1); stage.cue();
      if (!top.trig && top.ctrl === ME) return say({ note: `${a.kick} ${top.name}${a.at ? `, targeting ${a.at}` : ''}.` }, 500);
      const t = top.card ? CARDS[top.name].text + a.at : a.why + a.does + a.at; return say(a, seen > 1 ? 1500 : reading(t, 1700, seen ? 2600 : 5200));
    }
    if (g.turn !== turnAt) { turnAt = g.turn; if (g.active === AI && g.turn) return say({ note: `${foe().who} begins turn ${g.turn}.` }, 950); }
    return null;
  }
  const lineHTML = l => `<li class="k-${l.k || ''}">${esc(l.text)}</li>`;
  function sayHTML() {
    if (!beat || !beat.name) return ''; const b = beat, more = b.lines ? b.lines.length - 7 : 0, same = $('#say') && $('#say').dataset.s === String(b.sid);
    return `<div id="say" data-a="skip" data-s="${b.sid || ''}" class="${b.ctrl === AI || (!b.sid && (b.kick === 'Blocks' ? G().active === ME : b.kick === 'Combat damage' ? G().active === AI : b.lines[0].p === AI)) ? 'opp' : ''}${same ? ' same' : ''}${b.lines && b.lines.length > 2 && !b.pics ? ' long' : ''}" role="status"><div class="txt">${b.pics ? `<div class="pics">${b.pics.slice(0, 5).map(n => `<span${E.artOf(n)}></span>`).join('')}</div>` : `<div class="cardbox">${cardHTML(b.name)}</div>`}<small>${esc(b.kick)}</small>${b.pics ? '' : `<h3>${esc(b.name)}</h3>`}${b.why ? `<p class="why"><b>Why</b> ${esc(b.why)}.</p>` : ''}${b.does && !(b.lines && b.why) ? `<p>${syms(esc(b.does))}${/[.!]$/.test(b.does) ? '' : '.'}</p>` : ''}${b.at ? `<p class="at"><b>Target</b> ${esc(b.at === 'you' ? 'You' : b.at)}</p>` : ''}${b.lines ? `<ul>${b.lines.slice(0, more > 0 ? 6 : 7).map(l => lineHTML(b.sid ? { ...l, text: ['from', 'after', 'by', 'to'].reduce((t, w) => l.k === 'gone' ? t.replace(` ${w} ${b.name}`, '') : t, l.text) } : l)).join('')}${more > 0 ? `<li>And ${more + 1} more, in the game log</li>` : ''}</ul>` : ''}</div><button data-a="skip" class="main">Next</button>${b.wait ? '' : `<i class="run" style="animation-duration:${pref.fast ? b.ms * .5 : b.ms}ms"></i>`}</div>`;
  }
  // Back to the player's previous decision
  function undo() {
    const old = M.answers.slice(); if (!old.length) return; clearTimeout(timer);
    if (S.phase === 'over') { if (S.last.w === ME && matchOver(S)) { pref.wins[S.mine + '>' + S.foe]--; keep(); } S.score = S.score.map((n, p) => n - (p === S.last.w)); S.phase = 'game'; }
    const R = E.start(S.setup), at = [], was = M;
    for (let i = 0; i < old.length; i++) { M = R; const q = R.req; if (q.p === ME && (q.kind !== 'priority' ? !(q.kind === 'attack' && !old[i].length) : (old[i] && old[i].k !== 'pass') || (stops(q) && !G().stack.length))) at.push(i); R.answer(old[i]); }
    if (!at.length) { M = was; return; }
    M = E.replay(S.setup, old.slice(0, at[at.length - 1])); reset(); save(); render();
  }

  // ---------- drawing the table ----------
  const asked = k => !beat && M.req && M.req.p === ME && S.phase === 'game' && M.req.kind === k;
  const targetable = t => asked('target') && M.req.options.includes(t);
  function permTile(c) {
    const g = G(), q = M.req, body = isCreature(c); let cls = c.buried ? 'land' : '', flag = '', p = body && pt(g, c);
    if (c.tapped) cls += ' tap'; if (beat && beat.oid === c.oid) cls += ' src'; if (targetable(c.oid)) cls += ' tgt';
    if (asked('attack')) { if (sel.includes(c.oid)) { cls += ' pick'; flag = 'Attacking'; } else if (q.options.includes(c.oid)) cls += ' can'; }
    if (asked('block')) { const pr = pairs.find(x => x[0] === c.oid); if (picked === c.oid) cls += ' pick'; else if (pr) { cls += ' pick'; flag = 'Blocks'; } else if (q.options.some(o => o.b === c.oid)) cls += ' can'; if (picked && q.options.find(o => o.b === picked).can.includes(c.oid)) cls += ' tgt'; }
    if (asked('priority') && c.ctrl === ME && q.actions.some(a => a.c === c.oid && a.k !== 'mana')) cls += ' can';
    if (g.combat) { const x = g.combat.att.find(y => y.a === c.oid), y = g.combat.att.find(z => z.by.includes(c.oid)); if (x) { cls += ' red'; flag = x.blocked ? 'Blocked' : 'Attacking'; } if (y) flag = 'Blocking'; }
    if (!flag && body && c.frozen) flag = 'Frozen'; if (!flag && body && c.sick && c.ctrl === g.active && !E.has(g, c, 'haste')) flag = 'New';
    const b = body && def(c).pt, ptc = body && (c.damage ? ' hurt' : p[0] > b[0] || p[1] > b[1] ? ' big' : '');
    const up = body ? E.changes(g, c).filter(x => x.temp).reduce((s, x) => [s[0] + x.a, s[1] + x.b], [0, 0]) : [0, 0];
    return tileHTML(c, { mod: up[0] || up[1] ? `${sign(up[0])}/${sign(up[1])}` : '', cls, name: c.buried && c.ctrl !== ME && !c.open ? '' : c.name, pt: p && `${p[0]}/${p[1] - c.damage}`, ptc, count: c.counters, flag, act: 'perm:' + c.oid, k: stage.key(c) });
  }
  function half(p) {
    const all = G().bf.filter(c => c.ctrl === p), stacks = new Map();
    for (const c of all.filter(c => c.buried)) { const k = E.landColors(c) + (c.tapped ? 1 : 0); stacks.set(k, [...(stacks.get(k) || []), c]); }
    const L = `<div class="lane">${[...stacks.values()].map(s => `<div class="stackof">${s.map(permTile).join('')}</div>`).join('')}</div>`, R = `<div class="lane">${all.filter(c => !c.buried).map(permTile).join('')}</div>`;
    return `<div class="half ${p === ME ? 'me' : ''}">${p === ME ? R + L : L + R}</div>`;
  }
  function bar(p) {
    const g = G(), P = g.p[p], hurt = P.life < lastLife[p], pool = P.pool.map((n, i) => sym(E.COLORS[i]).repeat(n)).join('');
    const heap = z => { const top = P[z][P[z].length - 1]; return `<button class="pile" data-a="zone:${p}:${z}" data-pile="${p}:${z}"><span class="pc"${top ? E.artOf(top.name) : ''}><b>${P[z].length}</b></span>${z === 'gy' ? 'Grave' : 'Exile'}</button>`; };
    return `<div class="bar ${p === ME ? 'me' : 'opp'}${g.active === p ? ' live' : ''}"><button class="who${targetable('p' + p) ? ' tgt' : ''}" data-a="face:${p}"><span class="ava" style="background-image:url(art/face-${p === ME ? 'you' : S.foe}.webp)"><span class="life${hurt ? ' hurt' : ''}" aria-label="Life">${P.life}</span></span><span class="tx"><b>${esc(g.names[p])}</b><span class="won" role="img" aria-label="Games won: ${S.score[p]} of 2">${[1, 2].map(n => `<i class="${S.score[p] >= n ? 'on' : ''}"></i>`).join('')}</span>${pool ? `<span class="pool">${pool}${g.active === p && P.casts > 1 ? `<em>${P.casts} spells</em>` : ''}</span>` : p === AI ? `<span class="backs" aria-label="${P.hand.length} cards in hand">${P.hand.map((_, i) => `<i style="rotate:${(i - (P.hand.length - 1) / 2) * 6}deg"></i>`).join('')}<em>${P.hand.length}</em></span>` : `<span class="soft">${!g.turn ? 'Opening hand' : g.active === ME ? E.buriesLeft(g, ME) > 0 ? 'You can play a land' : P.casts > 1 ? `${P.casts} spells this turn` : 'Land played' : 'Their turn'}</span>`}</span></button>
    ${heap('gy')}${P.exile.length ? heap('exile') : `<span data-pile="${p}:exile"></span>`}<span class="pile" data-pile="${p}:lib"><span class="pc back"><b>${P.lib.length}</b></span>Library</span>${p === AI ? '<button class="gear" data-a="menu" aria-label="Menu"><i></i><i></i><i></i></button>' : ''}</div>`;
  }
  const PIPS = ['upkeep', 'draw', 'main1', 'attack', 'main2', 'end'];
  const whose = g => g.active === ME ? 'Your' : 'Their';
  function stackHTML() {
    const g = G(), at = PIPS.indexOf(['begincombat', 'block', 'damage'].includes(g.step) ? 'attack' : g.step === 'cleanup' ? 'end' : g.step);
    if (!g.stack.length || S.phase === 'over') return `<span class="pips" aria-hidden="true">${PIPS.map((_, i) => `<i class="${i === at ? 'on' : ''}"></i>`).join('')}</span><span>${g.turn ? `Turn ${g.turn}. ${whose(g)} ${STEP[g.step].toLowerCase()}` : STEP.mulligan}</span>${g.turn ? '<button class="recap" data-a="log">What happened</button>' : ''}`;
    return `<div class="stk">${g.stack.slice().reverse().map(s => `<button class="${s.ctrl === AI ? 'opp' : ''}${targetable(s.sid) ? ' tgt' : ''}" data-a="stack:${s.sid}" data-k="${stage.key(s)}"><span class="pic"${E.artOf(s.name)}></span><span><b>${esc(s.name)}</b>${s.target ? `, targeting ${esc(E.nameOf(g, s.target))}` : ''}${s.text ? `<br><span class="soft">${s.because ? esc(s.because) + ': ' : ''}${syms(esc(s.text))}</span>` : ''}</span></button>`).join('')}</div>`;
  }
  const B = (a, t, cls = '') => `<button data-a="${a}" class="${cls}">${t}</button>`;
  function askHTML() {
    const q = M.req, g = G(), top = g.stack[g.stack.length - 1];
    if (S.phase === 'over') {
      const w = S.last.w, [a, b] = S.score, done = matchOver(S), who = w === ME ? 'You win' : `${esc(foe().who)} wins`, tally = `${Math.max(a, b)} to ${Math.min(a, b)}`;
      const head = done ? `${who} the match, ${tally}.` : w === ME || w === AI ? `${who} game ${S.game}.` : `Game ${S.game} is a draw.`;
      // The loser chooses who starts the next game. The computer always plays first; after a draw the same side starts again.
      const go = done ? B('quit', 'Decks') + B('again', 'New match', 'main') : w === AI ? B('next:1', 'Draw first') + B('next:0', 'Play first', 'main') : B('next:' + (w === ME ? AI : S.setup.first), 'Next game', 'main');
      return `<p><b>${head}</b> ${esc(S.last.why)}${done ? '' : a === b ? ` The match is tied ${tally}.` : ` ${a > b ? 'You lead' : 'They lead'} ${tally}.`}</p><div class="btns">${B('undo', 'Undo', 'quiet')}${go}</div>`;
    }
    if (beat) return `<p>${esc(beat.note || '')}</p>${beat.name ? '' : `<div class="btns">${B('skip', 'Next')}</div>`}`;
    if (!q || q.p !== ME) return `<p class="soft">${esc(foe().who)} is thinking.</p>`;
    if (q.kind === 'priority') {
      let t, b; const mine = g.active === ME;
      if (top) { t = top.ctrl === ME ? 'Yours is waiting. Add to it, or let it resolve.' : `Respond to ${esc(top.name)}?`; b = B('pass', top.ctrl === ME ? 'Resolve' : 'No response', 'main'); }
      else if (mine) { const main1 = g.step === 'main1', atk = main1 && E.canAttack(g, ME).length; t = main1 || g.step === 'main2' ? E.buriesLeft(g, ME) > 0 && g.p[ME].hand.length ? 'Play a card as a land, or cast.' : 'Cast, or move on.' : `${STEP[g.step]}.`; b = main1 ? atk ? B('endturn', 'End turn') + B('pass', 'Attack', 'main') : B('endturn', 'End turn', 'main') : B('pass', g.step === 'main2' ? 'End turn' : 'Continue', 'main'); }
      else { t = `${g.step === 'end' ? 'Their turn is ending' : g.step === 'attack' ? 'They attack' : 'Blocks are set'}. Do anything?`; b = B('pass', 'No, continue', 'main'); }
      return `<p>${t}</p><div class="btns">${M.answers.length ? B('undo', 'Undo', 'quiet') : ''}${b}</div>`;
    }
    if (q.kind === 'target') return `<p>${q.because ? `<b>${esc(q.because)}.</b> ${esc(q.src)}: ${syms(esc(q.does[0].toLowerCase() + q.does.slice(1)))}` : esc(q.prompt)}. ${inPiles(q) ? '' : `Tap it on the table${q.options.some(o => String(o)[0] === 'p') ? ', or tap a player' : ''}.`}</p><div class="btns">${q.cancel ? B('cancel', 'Cancel') : ''}${inPiles(q) ? B('open', 'Choose', 'main') : ''}</div>`;
    if (q.kind === 'attack') return `<p>Tap the creatures that attack.${E.up(g, 'The Long Truce').length ? ' The Long Truce holds back power 3 or more.' : ''}</p><div class="btns">${B('all', 'All')}${B('attack', sel.length ? `Attack with ${sel.length}` : 'No attack', 'main')}</div>`;
    if (q.kind === 'block') return `<p>${picked ? 'Now tap the attacker it blocks.' : 'Tap one of your creatures, then the attacker it blocks.'}</p><div class="btns">${B('block', pairs.length ? `Block with ${pairs.length}` : 'No blocks', 'main')}</div>`;
    if (q.kind === 'mulligan') return `<p>Game ${S.game}. ${g.active === ME ? 'You play first.' : 'They play first.'} ${q.count ? `If you keep, ${q.count} go${q.count > 1 ? '' : 'es'} to the bottom.` : 'Keep this hand?'}</p><div class="btns">${B('mull', 'Mulligan')}${B('keep', 'Keep', 'main')}</div>`;
    return `<p>${esc(q.prompt)}</p><div class="btns">${B('open', 'Choose', 'main')}</div>`;
  }
  const inPiles = q => q.options.some(o => typeof o === 'number' && !find(G(), o));
  function render() {
    if (page !== 'match' || !S) return ({ front, cards: gallery, build: builder }[page] || front)();
    const g = G(), q = M.req, scroll = $('.field') && $('.field').scrollTop, old = stage.before();
    app.innerHTML = `<div class="table${S.phase === 'over' ? '' : g.stack.length ? ' busy' : ''}${beat && beat.name ? ' told' : ''}"><svg id="lines" aria-hidden="true"></svg>${bar(AI)}<div class="field">${half(AI)}<div class="mid">${stackHTML()}</div>${half(ME)}</div>${bar(ME)}<div class="ask">${askHTML()}</div><div class="hand">${g.p[ME].hand.map(c => handHTML(c.name, { act: 'hand:' + c.oid, k: stage.key(c), cls: asked('priority') && q.actions.some(a => a.c === c.oid && (a.k === 'cast' || a.k === 'drift')) ? 'can' : '' })).join('')}</div>${sayHTML()}</div>`;
    layout(); if (scroll) $('.field').scrollTop = scroll;
    stage.after(g, old, pref.fast); lastLife = g.p.map(P => P.life);
    if (S.phase === 'game' && !beat && q && q.p === ME && !view && shown !== M.answers.length && (['choose', 'damageorder', 'split'].includes(q.kind) || (q.kind === 'target' && inPiles(q)))) { view = 'q'; shown = M.answers.length; }
    drawSheet();
  }
  function layout() { stage.fit(); stage.fan(); stage.floor(); aim(); const t = $('#say .txt'); if (t) for (let z = parseFloat(getComputedStyle(t).fontSize); z > 12.5 && t.scrollHeight > t.clientHeight + 1;) t.style.fontSize = (z -= .75) + 'px'; }
  function aim() {
    if (!M || !$('.table')) return; const g = G(), at = t => String(t)[0] === 'p' ? `[data-a="face:${t[1]}"]` : typeof t === 'string' ? `[data-a="stack:${t}"]` : `[data-a="perm:${t}"]`;
    const l = g.stack.filter(s => s.target).map(s => [`[data-a="stack:${s.sid}"] .pic`, at(s.target), s.ctrl === AI ? 'opp' : 'mine']);
    if (g.combat) for (const x of g.combat.att) for (const b of x.by) l.push([at(b), at(x.a), g.active === ME ? 'opp' : 'mine']);
    for (const [b, a] of pairs) l.push([at(b), at(a), 'mine']); stage.arrows(l);
  }

  // ---------- sheets ----------
  const panel = (title, body, foot) => { sheet.hidden = false; sheet.innerHTML = `<div class="panel" role="dialog" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2></header><div class="body">${body}</div><footer>${foot}</footer></div>`; };
  const RULES = `<ul class="rules"><li><b>There are no land cards.</b> Once each turn, play any card from your hand face down as a land. It becomes a land of its color: red makes a Mountain, blue a Shore, black a Mire, green a Grove, white a Field.</li><li>A two-color card makes a land that taps for either color, but it comes in tapped. </li><li><b>Paying:</b> a number in a cost, such as ${sym('2')}, can be paid with mana of any color. An artifact has only a number, so any lands can cast it. Played face down, an artifact makes a Waste. A Waste gives colorless mana ${sym('C')}, which pays for numbers but not for colored symbols.</li><li>Only you know what your face-down cards are. If a land is destroyed, that card goes to the graveyard for all to see.</li><li><b>Rise:</b> some creatures can be turned face up again from the ground, at any time, for their rise cost. That uses up the land.</li><li><b>Refrain:</b> some spells can be cast once more from your graveyard.</li><li><b>Drift:</b> pay a small cost and discard the card from your hand to draw another.</li><li>The rest plays the way 1990s card duels did: 20 life, seven cards, a stack you can respond on, creatures that attack players and may be blocked. If several creatures block one attacker, its player splits the damage among them freely.</li><li><b>Best of three:</b> the first to win two games wins the match. Whoever loses a game chooses who plays first in the next one.</li></ul>`;
  function drawSheet() {
    sheet.className = ''; if (!view) { sheet.hidden = true; sheet.innerHTML = ''; if (held) { const f = held; held = null; clearTimeout(timer); timer = setTimeout(f, 250); } return; } if (view === 'end') return ending(); if (view === 'q') return question();
    const [k, a, b] = view.split(':'); if (k === 'card') return zoom(a, +b);
    if (k === 'zone') { const l = G().p[a][b].slice().reverse(); return panel(`${+a === ME ? 'Your' : 'Their'} ${b === 'gy' ? 'graveyard' : 'exile'}`, l.length ? `<div class="grid">${l.map(c => tileHTML(c, { act: `peek:${c.name}:${c.oid}`, cost: true, flag: c.fate || '', cls: asked('priority') && M.req.actions.some(x => x.c === c.oid) ? 'can' : '' })).join('')}</div>` : '<p>No cards here.</p>', B('close', 'Close', 'main')); }
    if (k === 'log') { panel('What happened', `<div class="log">${logHTML()}</div>`, B('close', 'Close', 'main')); return $('.panel .body').scrollTo(0, 1e6); }
    if (k === 'rules') return panel('How it plays', RULES, B('close', 'Close', 'main'));
    if (k === 'menu') { const sw = (id, t) => `<label class="sw"><input type="checkbox" id="o-${id}" ${pref[id] ? 'checked' : ''}>${t}</label>`; return panel('Menu', `<p>${esc(deckOf(S.mine) ? deckOf(S.mine).name : 'Your deck')} against ${esc(foe().name)}. Game ${S.game}, best of three. You have won ${S.score[ME]} and they have won ${S.score[AI]}.</p>${sw('full', 'Stop at every step of every turn')}${sw('hold', 'Let me respond to my own spells')}${sw('tap', 'Wait for my tap after each event')}${sw('fast', 'Shorter pauses')}${sw('point', 'Point the way after 10 seconds')}${sw('music', 'Music')}${sw('sound', 'Sound effects')}<p class="soft">Lands are tapped for you, saving cards that could rise. Tap a land yourself to choose.</p><div class="go">${B('rules', 'How it plays')}${B('log', 'What happened')}${S.phase === 'game' ? B('concede', 'Concede this game') : ''}${B('quit', 'Leave the table')}</div>`, B('close', 'Back to the table', 'main')); }
  }
  // The whole game so far: every line sits under the card that caused it.
  function logHTML() {
    let out = '', by = null, cast = null; const pic = n => CARDS[n] ? `<button class="lp" data-a="peek:${esc(n)}:0"${E.artOf(n)} aria-label="${esc(n)}"></button>` : '<i class="lp"></i>';
    for (const l of G().log) {
      if (l.head) { out += `<h3>${esc(l.text)}</h3>`; by = null; continue; }
      if (l.by) { if (l.by !== by) { by = l.by;  if (by.trig || (by.card ? cast !== by.name : false)) out += `<div class="ev ${by.ctrl === AI ? 'opp' : ''}">${pic(by.name)}<span><b>${esc(by.name)}</b>${by.because ? ` <small>${esc(by.because)}.</small>` : ''}</span></div>`; } out += `<div class="so">${esc(l.text)}</div>`; }
      else { by = null; cast = l.k === 'cast' ? l.name : null; out += l.k === 'gone' ? `<div class="so">${esc(l.text)}</div>` : `<div class="ev ${(l.k === 'hit' ? 1 - l.p : l.p) === AI ? 'opp' : ''}">${pic(l.name)}<span>${esc(l.text)}</span></div>`; }
    }
    return out;
  }
  // The end of a game, and of the match
  function ending() {
    const { w, why, how, turns } = S.last, [a, b] = S.score, done = matchOver(S), won = w === ME, draw = w !== ME && w !== AI, face = p => `<span class="pf ${w === p ? 'win' : draw ? '' : 'lost'}" style="background-image:url(art/face-${p === ME ? 'you' : S.foe}.webp)"><b>${S.score[p]}</b></span>`;
    const head = done ? won ? 'Victory' : 'Defeat' : draw ? 'Draw' : `Game ${won ? 'won' : 'lost'}`, mine = deckOf(S.mine);
    const line = done ? won ? `You beat ${foe().who} ${a} to ${b}.` : `${foe().who} beats you ${b} to ${a}.` : `Game ${S.game} of the match. ${a === b ? `It is tied ${a} to ${b}` : `${a > b ? 'You lead' : 'They lead'} ${Math.max(a, b)} to ${Math.min(a, b)}`}.`;
    const go = done ? B('quit', 'Decks') + B('again', 'New match', 'main') : w === AI ? B('next:1', 'Draw first') + B('next:0', 'Play first', 'main') : B('next:' + (won ? AI : S.setup.first), 'Next game', 'main');
    sheet.hidden = false; sheet.className = `end ${done ? 'match' : ''} ${won ? 'won' : draw ? '' : 'lost'}`;
    sheet.innerHTML = `<div class="rays"></div>${done ? `<div class="motes">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37 + 9) % 100}%;animation-delay:${-(i * 0.73 % 5)}s;animation-duration:${3.6 + i % 5 * .7}s"></i>`).join('')}</div>` : ''}<div class="endbox" role="dialog" aria-label="${head}"><h1>${head}</h1><div class="duo">${face(ME)}<em>${done ? 'Match' : 'Game ' + S.game}</em>${face(AI)}</div><p class="big">${esc(line)}</p><p>${how ? esc(how) + ' ' : ''}${esc(how ? '' : why)}${turns ? ` The game took ${turns} turns.` : ''}</p>${mine ? `<p class="soft">${esc(mine.name)} against ${esc(foe().name)}</p>` : ''}<div class="btns">${go}</div><div class="btns">${B('close', 'See the table', 'quiet')}${B('log', 'What happened', 'quiet')}</div></div>`;
  }
  // Why a creature's numbers differ from the ones printed on its card
  const sign = x => (x < 0 ? '−' : '+') + Math.abs(x);
  function sizeOf(c) {
    const g = G(), b = def(c).pt, p = pt(g, c), l = E.changes(g, c); if (!l.length && !c.damage) return '';
    const own = l.map(x => `<li><b>${sign(x.a)}/${sign(x.b)}</b> ${x.n > 1 ? 'in all ' : ''}from ${esc(x.name)}${x.n > 1 && x.temp ? ` (${x.n === 2 ? 'twice' : x.n + ' times'})` : x.n > 1 ? ` (${x.n} of them)` : ''}${x.temp ? ', until end of turn' : ''}</li>`).join('');
    return `<div class="size"><b>${p[0]}/${p[1] - c.damage} right now.</b> The card says ${b[0]}/${b[1]}.<ul>${own}${c.damage ? `<li><b>${c.damage} damage</b> this turn${c.hurt ? ` from ${esc(c.hurt)}` : ''}</li>` : ''}</ul></div>`;
  }
  // Why a card in your hand can't be cast right now, in one line.
  function whyNot(c) {
    const g = G(), d = def(c), k = E.price(g, ME, c), n = k.generic + k.need.reduce((a, b) => a + b, 0), have = g.p[ME].pool.reduce((a, b) => a + b, 0) + g.bf.filter(x => x.ctrl === ME && !x.tapped && E.makes(x)).length;
    const any = d.colors ? '' : ' Mana of any color pays for it.';
    if (d.type !== 'Instant' && g.active !== ME) return `You can cast this on your own turn.${any}`;
    if (have < n) return `It costs ${E.pips(E.priceText(k))} and you have ${have || 'no'} mana to spend.${any}`;
    if (!E.plan(g, ME, k)) return 'You have enough lands, but not in the right colors.';
    return '';
  }
  function zoom(name, oid) {
    const q = M && page === 'match' && M.req, c = oid && M && cardBy(oid), acts = c && asked('priority') ? q.actions.map((a, i) => ({ a, i })).filter(x => x.a.c === oid) : [];
    const lab = a => a.k === 'cast' ? `${a.refrain ? 'Refrain' : 'Cast'} ${E.pips(costNow(c, a.refrain ? CARDS[name].refrain : CARDS[name].cost))}` : a.k === 'drift' ? `Drift ${E.pips(CARDS[name].drift)}` : a.k === 'rise' ? `Rise ${E.pips(CARDS[name].rise)}` : a.k === 'bury' ? `Play as ${E.strip(CARDS[name])}` : syms(esc(a.label));
    sheet.hidden = false; sheet.innerHTML = `<div class="zoom">${cardHTML(name)}</div><div class="tell">${c && c.fate && (c.zone === 'gy' || c.zone === 'exile') ? `<p class="fate">${esc(c.fate)}</p>` : ''}${c && c.buried ? `<p>Face down as a ${E.landName(c)}${c.ctrl === ME && !c.open ? '. Only you can see what it is.' : '.'}</p>` : ''}${c && c.zone === 'hand' && c.owner === ME && !acts.some(x => x.a.k === 'cast') && whyNot(c) ? `<p class="why">${whyNot(c)}</p>` : ''}${c && c.zone === 'bf' && isCreature(c) ? sizeOf(c) : ''}<div class="acts">${acts.map(({ a, i }) => B('do:' + i, lab(a), a.k === 'mana' ? '' : a.k === 'bury' || a.k === 'drift' ? 'earth' : 'main')).join('')}${B('close', 'Close')}</div></div>`;
  }
  function question() {
    const q = M.req, hide = B('close', 'See the table');
    if (q.kind === 'target') return panel(q.prompt, `<div class="grid">${q.options.map(o => cardBy(o)).map(c => tileHTML({ name: c.name }, { act: 'aim:' + c.oid, cost: true, flag: c.zone === 'bf' ? 'Your land' : 'Graveyard' })).join('')}</div>`, `${hide}${q.cancel ? B('cancel', 'Cancel') : ''}`);
    if (q.kind === 'choose') {
      let cs = q.from.map(cardBy); if (q.sorted) cs = cs.slice().sort((a, b) => def(a).colors.localeCompare(def(b).colors) || def(a).mv - def(b).mv || a.name.localeCompare(b.name));
      const okd = sel.length >= q.min && sel.length <= q.max, know = c => c.zone !== 'bf' || !c.buried || c.ctrl === ME || c.open;
      return panel(q.src ? `${q.src}: ${q.prompt[0].toLowerCase() + q.prompt.slice(1)}` : q.prompt, `<div class="grid">${cs.map(c => tileHTML(c.zone === 'bf' && c.buried ? know(c) ? { name: c.name } : c : { name: c.name }, { name: know(c) ? c.name : '', act: 'pick:' + c.oid, cost: true, cls: sel.includes(c.oid) ? 'pick' : '', flag: c.zone === 'bf' ? (c.tapped ? 'Tapped' : c.buried ? E.landName(c) : '') : '' })).join('')}</div>`, `${hide}<button class="main" data-a="confirm" ${okd ? '' : 'disabled'}>${sel.length || q.min ? `Confirm ${sel.length}${q.max === q.min ? ' of ' + q.max : ''}` : 'Decline'}</button>`);
    }
    if (q.kind === 'split') {
      if (sel.length !== q.items.length) sel = q.items.map(() => 0); const left = q.n - sel.reduce((n, v) => n + v, 0);
      return panel(q.prompt, `<p class="soft">Its blockers can take it in any split. ${left ? `<b>${left} left to deal.</b>` : 'All of it is dealt.'}</p><div class="rowlist split">${q.items.map((o, i) => { const c = cardBy(o), k = q.need[i]; return `<div><button class="lp" data-a="peek:${esc(c.name)}:${o}"${E.artOf(c.name)} aria-label="Read ${esc(c.name)}"></button><span>${esc(c.name)}<small class="${sel[i] >= k ? 'dies' : ''}">${sel[i] >= k ? 'Dies' : `${k - sel[i]} more to kill`}</small></span><button data-a="deal:${i}:-1" aria-label="One less" ${sel[i] ? '' : 'disabled'}>−</button><b>${sel[i]}</b><button data-a="deal:${i}:1" aria-label="One more" ${left ? '' : 'disabled'}>+</button></div>`; }).join('')}</div>`, `${hide}<button class="main" data-a="confirm" ${left ? 'disabled' : ''}>Deal the damage</button>`);
    }
    return panel(q.prompt, `<div class="rowlist">${q.items.map((o, i) => `<div><span>${esc(cardBy(o).name)}</span>${sel.includes(i) ? `<b>${sel.indexOf(i) + 1}</b>` : B('ord:' + i, 'Next')}</div>`).join('')}</div>`, `${hide}${B('ordclear', 'Start over')}<button class="main" data-a="ordok" ${sel.length === q.items.length ? '' : 'disabled'}>Confirm</button>`);
  }

  // ---------- pages around the game ----------
  const costNow = (c, str) => E.priceText(E.price(G(), ME, c, str)) || str;
  const offTable = () => { $('#board').hidden = true; stage.clean(); };
  const ALL = Object.keys(CARDS);
  const shownCards = () => ALL.filter(n => { const c = CARDS[n].colors; return filter === 'all' || (filter === 'M' ? c.length > 1 : filter === 'C' ? !c : c === filter); });
  const tabs = () => `<div class="tabs">${[['all', 'All'], ...[...'WUBRG'].map(c => [c, sym(c)]), ['M', 'Two colors'], ['C', 'Artifacts']].map(([k, t]) => `<button data-a="filter:${k}" class="${filter === k ? 'on' : ''}" aria-label="${k}">${t}</button>`).join('')}</div>`;
  function front() {
    offTable(); const s = read(KEY), live = s && (s.phase === 'game' || (s.score && !matchOver(s))), won = k => KEYS.filter(f => pref.wins[k + '>' + f] > 0).length;
    const pick = (k, side) => { const d = deckOf(k), n = won(k), ok = ready(d); return `<button class="deck${pref[side] === k ? ' on' : ''}" data-a="${side}:${k}"><span class="face" style="background-image:url(art/${DECKS[k] ? 'face-' + k : d.main.length ? CARDS[d.main[0][0]].art : 'back'}.webp)"></span><span><b>${esc(side === 'foe' ? d.who : d.name)}</b><span class="cl">${[...colorsOf(d)].map(sym).join('')}</span><small>${side === 'foe' ? esc(d.name) : ok ? esc(d.blurb || 'Your own deck') : `${size(d.main)} of 60 cards`}${side === 'mine' && n ? ` <em>Beaten ${n} of ${KEYS.length}</em>` : ''}</small></span></button>`; };
    const groups = side => ['Aggro', 'Combo', 'Control'].map(t => `<h3>${t}</h3><div class="decks">${KEYS.filter(k => DECKS[k].kind === t).map(k => pick(k, side)).join('')}</div>`).join('');
    app.innerHTML = `<div class="front"><header>${HOME ? `<a class="site" href="${HOME}">‹ Games</a>` : ""}<h1>${esc(document.title)}</h1><p>A card duel with no land cards. Play any spell face down and it becomes the land you need. Matches are best of three.</p><div class="go">${live ? B('resume', 'Continue your match', 'main') : ''}${B('play', live ? 'New match' : 'Play', live ? '' : 'main')}${B('rules', 'How it plays')}</div></header>
    <section><h2>Your deck</h2>${groups('mine')}${pref.decks.length ? `<h3>Your own</h3><div class="decks">${pref.decks.map(d => pick(d.id, 'mine')).join('')}</div>` : ''}<div class="go">${B('newdeck', `Build from ${esc(deckOf(pref.mine).name)}`)}${DECKS[pref.mine] ? '' : B('editdeck', 'Edit this deck')}${B('cards', 'See all ${ALL.length} cards')}</div></section>
    <section class="dark"><h2>Your opponent</h2><div class="decks"><button class="deck${pref.foe === 'random' ? ' on' : ''}" data-a="foe:random"><span class="face" style="background-image:url(art/back.webp)"></span><span><b>Whoever comes</b><small>A random opponent</small></span></button></div>${groups('foe')}<div class="go">${B('play', 'Play', 'main')}</div></section></div>`;
    drawSheet();
  }
  function gallery() { offTable(); app.innerHTML = `<div class="front"><section><div class="go">${B('home', 'Back')}</div><h1>The cards</h1>${tabs()}<div class="show">${shownCards().map(n => `<button data-a="peek:${esc(n)}:0">${cardHTML(n)}</button>`).join('')}</div></section></div>`; drawSheet(); }
  function builder() {
    offTable(); const n = size(edit.main), has = x => (edit.main.find(y => y[0] === x) || [0, 0])[1], curve = [1, 2, 3, 4, 5, 6].map(v => edit.main.reduce((s, [c, k]) => s + (Math.min(6, CARDS[c].mv) === v ? k : 0), 0)), top = Math.max(1, ...curve);
    app.innerHTML = `<div class="front"><section><div class="go">${B('home', 'Done', 'main')}${B('deldeck', 'Delete deck')}</div><label for="dname">Deck name</label><input id="dname" maxlength="28" value="${esc(edit.name)}"><div class="count"><b>${n}</b> ${n < 60 ? `cards. Add ${60 - n} more to play it.` : 'cards. Ready to play.'}</div><div class="curve" aria-label="Cards by cost">${curve.map((v, i) => `<div><i style="height:${v / top * 48}px"></i><b>${v}</b><span>${i + 1}${i === 5 ? '+' : ''}</span></div>`).join('')}</div>
    <h2>In the deck</h2><div class="rowlist">${edit.main.filter(x => x[1]).sort((a, b) => CARDS[a[0]].mv - CARDS[b[0]].mv).map(([c, k]) => `<div><b>${k}</b><button class="link" data-a="peek:${esc(c)}:0">${esc(c)}</button><span class="cl">${E.pips(CARDS[c].cost)}</span>${B('less:' + c, '−')}<button data-a="more:${esc(c)}" ${k > 3 ? 'disabled' : ''}>+</button></div>`).join('')}</div>
    <h2>Add cards</h2><p class="soft">Up to four of each. Tap a card to add one.</p>${tabs()}<div class="show">${shownCards().map(c => `<button data-a="more:${esc(c)}" ${has(c) > 3 ? 'disabled' : ''}>${cardHTML(c)}${has(c) ? `<em>${has(c)}</em>` : ''}</button>`).join('')}</div></section></div>`; drawSheet();
  }

  // ---------- taps ----------
  const toggle = (l, x) => l.includes(x) ? l.filter(y => y !== x) : [...l, x], again = () => { const y = scrollY; render(); scrollTo(0, y); };
  const DO = {
    play() { if (!ready(deckOf(pref.mine))) { edit = deckOf(pref.mine); page = 'build'; return render(); } begin(); }, again() { S = { ...S }; pref.mine = S.mine; begin(); }, next(p) { nextGame(+p); },
    mine(k) { pref.mine = k; keep(); again(); }, foe(k) { pref.foe = k; keep(); again(); }, home() { page = 'front'; edit = null; keep(); render(); scrollTo(0, 0); }, cards() { page = 'cards'; render(); scrollTo(0, 0); }, filter(k) { filter = k; again(); },
    newdeck() { const d = deckOf(pref.mine); edit = { id: 'own' + Date.now(), name: `My ${d.name}`.slice(0, 28), main: d.main.map(x => x.slice()) }; pref.decks.push(edit); pref.mine = edit.id; keep(); page = 'build'; render(); scrollTo(0, 0); },
    editdeck() { edit = deckOf(pref.mine); page = 'build'; render(); scrollTo(0, 0); }, deldeck() { pref.decks = pref.decks.filter(d => d !== edit); pref.mine = 'cinder'; DO.home(); },
    more(c) { const x = edit.main.find(y => y[0] === c); x ? x[1] = Math.min(4, x[1] + 1) : edit.main.push([c, 1]); keep(); again(); }, less(c) { const x = edit.main.find(y => y[0] === c); x[1]--; edit.main = edit.main.filter(y => y[1] > 0); const i = pref.decks.findIndex(d => d.id === edit.id); pref.decks[i] = edit; keep(); again(); },
    quit() { clearTimeout(timer); save(); page = 'front'; M = null; S = null; view = null; try { sessionStorage.removeItem('barrow-on'); } catch { } render(); scrollTo(0, 0); },
    resume() { const s = read(KEY); if (!s) return; S = upgrade(s); page = 'match'; try { M = E.replay(s.setup, s.answers); } catch { M = E.start(s.setup); S.phase = 'game'; } reset(); if (S.phase === 'over') { view = 'end'; render(); } else next(); },
    skip() { clearTimeout(timer); beat = null; next(); }, undo() { view = null; undo(); }, menu() { view = 'menu'; drawSheet(); }, rules() { view = 'rules'; drawSheet(); }, log() { prev = view === 'end' ? view : null; view = 'log'; drawSheet(); }, close() { if (prev) { view = prev; prev = view === 'log' && S && S.phase === 'over' ? 'end' : null; return drawSheet(); } view = view && view.startsWith('card') && M && page === 'match' && asked('choose') ? 'q' : null; drawSheet(); }, open() { view = 'q'; drawSheet(); },
    concede() { view = null; clearTimeout(timer); const g = G(); g.over = true; g.winner = AI; g.why = 'You conceded.'; gameOver(); render(); },
    pass() { answer({ k: 'pass' }); }, endturn() { endTurn = G().turn; answer({ k: 'pass' }); }, cancel() { answer(null); }, keep() { answer(true); }, mull() { answer(false); },
    all() { sel = M.req.options.slice(); render(); }, attack() { answer(sel); }, block() { answer(pairs); }, confirm() { answer(sel); }, aim(v) { answer(+v); },
    pick(v) { const q = M.req; sel = q.max === 1 && !sel.includes(+v) ? [+v] : toggle(sel, +v); if (sel.length > q.max) sel.shift(); const y = $('.panel .body').scrollTop; question(); $('.panel .body').scrollTop = y; },
    deal(v) { const [i, d] = v.split(':'); sel[+i] += +d; question(); }, ord(v) { sel.push(+v); question(); }, ordclear() { sel = []; question(); }, ordok() { const q = M.req; answer(sel.map(i => q.items[i])); },
    do(v) { const a = M.req.actions[+v]; view = null; answer(a); }, peek(v) { prev = view && /^(log|zone)/.test(view) ? view : null; view = 'card:' + v; drawSheet(); }, zone(v) { view = 'zone:' + v; drawSheet(); }, hand(v) { view = `card:${cardBy(+v).name}:${v}`; drawSheet(); },
    face(p) { if (targetable('p' + p)) answer('p' + p); }, stack(s) { if (targetable(s)) return answer(s); const it = E.spell(G(), s); view = `card:${it.name}:0`; drawSheet(); },
    perm(v) {
      const o = +v, q = M.req; if (targetable(o)) return answer(o);
      if (asked('attack') && q.options.includes(o)) { sel = toggle(sel, o); return render(); }
      if (asked('block')) { if (picked && q.options.find(x => x.b === picked).can.includes(o)) { pairs.push([picked, o]); picked = null; return render(); } if (q.options.some(x => x.b === o)) { pairs = pairs.filter(x => x[0] !== o); picked = picked === o ? null : o; return render(); } }
      const c = find(G(), o); if (c.buried && !c.open && c.ctrl !== ME) return; view = `card:${c.name}:${o}`; drawSheet();
    },
  };
  document.addEventListener('click', e => {
    // The browser sends its own click after a touch on the hand; the fan has dealt with that touch already.
    if (e.detail && stage.justHeld(e)) return; const b = e.target.closest('[data-a]'); if (!b) { if (e.target === sheet && view && view !== 'q' && view !== 'end') DO.close(); return; }
    const [k, ...r] = b.dataset.a.split(':'); if (DO[k]) DO[k](r.join(':'));
  });
  // The fan reports taps, and cards dragged onto one of these spots.
  stage.on.tap = v => DO.hand(v.split(':')[1]); stage.on.play = i => DO.do(i);
  stage.on.spots = v => { const o = +v.split(':')[1]; return asked('priority') ? M.req.actions.map((a, i) => ({ a, i })).filter(x => x.a.c === o && x.a.k !== 'mana').sort((x, y) => (y.a.k === 'bury') - (x.a.k === 'bury')).map(({ a, i }) => ({ i, html: a.k === 'bury' ? `Play as<br>${E.strip(def(cardBy(o)))}` : a.k === 'drift' ? `Drift<br>${E.pips(def(cardBy(o)).drift)}` : `Cast<br>${E.pips(costNow(cardBy(o), def(cardBy(o)).cost))}` })) : []; };
  let rs = 0; addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => $('.table') && layout()); });
  document.addEventListener('scroll', e => { if (e.target.classList && e.target.classList.contains('field')) aim(); }, true);
  document.addEventListener('change', e => { const m = e.target.id; if (m === 'o-point' && window.__hint) window.__hint.on = e.target.checked; if (m.startsWith('o-')) { pref[m.slice(2)] = e.target.checked; keep(); } }); document.addEventListener('input', e => { if (e.target.id === 'dname') { edit.name = e.target.value || 'My deck'; keep(); } });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && view && view !== 'q') DO.close(); });
  // Press and hold the announcement to keep it up; letting go moves on.
  document.addEventListener('pointerdown', e => { const b = e.target.closest('#say'); if (b && beat) { clearTimeout(timer); b.classList.add('kept'); } });
  document.addEventListener('pointercancel', e => { if (beat && e.target.closest && e.target.closest('#say')) pause(() => { }, 2500); });
  // After a reload in the middle of a duel, sit back down at the table.
  addEventListener('pagehide', () => { try { page === 'match' && S ? sessionStorage.setItem('barrow-on', '1') : sessionStorage.removeItem('barrow-on'); } catch { } });
  // ten seconds without a tap: ring a card you can use now, or the button that moves the game on
  pref.point = true; import('./nexthint.js').then(m => { const f = m.firstOf, h = m.idleHint(() => { if (sheet.offsetWidth) return f('#sheet .main', '#sheet .tgt', '#sheet .can', '#sheet .go button', '#sheet button'); if (!$('.table')) return f('.front .main'); const q = M && M.req; if (!q || q.p !== ME || beat) return f('.ask .main', '.ask [data-a=skip]', '.told .main'); if (G().turn > 4 && h.t < 25) return null; /* a player who knows the way gets time to think */ return q.kind === 'priority' && !G().stack.length && G().active === ME ? f('.hand .can', E.buriesLeft(G(), ME) > 0 ? '.hand>*' : '.hand .can', '.ask .main') : q.kind === 'target' ? f('.table .tgt', '.ask .main') : f('.ask .main', '.ask button'); }); pref.point = h.on; }).catch(() => {});
  window.__br = { answer, get beat() { return beat; }, get S() { return S; }, get M() { return M; }, pref, act: v => { const [k, ...r] = v.split(':'); DO[k](r.join(':')); } };
  let back = null; try { back = sessionStorage.getItem('barrow-on'); } catch { } back && read(KEY) ? DO.resume() : render(); if (!S) render();
})();
