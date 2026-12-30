// The table: turns, dice, the character sheet and the front door.
{
  const $ = id => document.getElementById(id), body = document.body, cls = body.classList;
  let C = null, sample = null, asked = false, ctl = null, rolling = false, pref = Store.pref(), stopped = null, micSend = false;
  pref = { voice: true, narrator: 'rounded', rate: 1, air: .5, deep: false, labels: {}, ...pref }; const WEB = window.SAINT_WEB; if (WEB) pref.labels = { ...WEB.labels, ...pref.labels };
  const keep = () => Store.pref(pref);
  const el = (tag, c, t) => { const e = document.createElement(tag); if (c) e.className = c; if (t !== undefined) e.textContent = t; return e; };
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function note(t, act, fn) { $('note').textContent = t || ''; if (act) { const b = el('button', '', act); b.type = 'button'; b.onclick = () => { note(''); fn(); }; $('note').append(b); } }

  // ---- story text
  function rich(p, t) { for (const [i, s] of t.split(/\*([^*\n]+)\*/).entries()) p.append(i % 2 ? el('em', '', s) : s); return p; }
  const ICON = { play: 'M8 5l11 7-11 7z', pause: 'M8 5v14M16 5v14', again: 'M5 12a7 7 0 1 0 2.3-5.2M5 4v4.5h4.5' };
  let spk = null; // the reply being read aloud
  function face(b, icon, word) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS(s.namespaceURI, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', ICON[icon]); s.append(p); b.replaceChildren(s, word); }
  function hear(a, from) {
    if (Voice.listening) return; const m = a === spk ? Voice.mode : 'idle'; if (!from && m === 'speaking') return Voice.pause(); if (!from && m === 'paused') return Voice.resume();
    note(''); Air.wake(); spk = a; Voice.play(a.said, !a.live); faces();
  }
  function controls(a) { const d = el('div', 'hear'), p = el('button', 'play'), r = el('button', 'replay'); p.type = r.type = 'button'; p.onclick = () => hear(a, false); r.onclick = () => hear(a, true); face(p, 'play', 'Play'); face(r, 'again', 'Replay'); d.append(p, r); return d; }
  // the pinned pair works on whatever is being read, or else the newest reply
  const deck = () => { const l = $('log').querySelectorAll('.dm'); return spk && spk.isConnected && Voice.mode !== 'idle' ? spk : [...l].reverse().find(a => a.said); };
  function faces() { const pm = Voice.mode === 'speaking'; face($('play'), pm ? 'pause' : 'play', pm ? 'Pause' : 'Play'); for (const a of $('log').querySelectorAll('.dm')) if (a.ctrl) { const m = a === spk ? Voice.mode : 'idle'; face(a.ctrl.firstChild, m === 'speaking' ? 'pause' : 'play', m === 'speaking' ? 'Pause' : 'Play'); } }
  function fill(a, t) {
    a.said = t; a.ctrl ??= controls(a);
    const met = a.met && new Set(a.met), ps = t.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean).map(s => {
      const m = Voice.split(s), p = el('p'); if (m) { const id = faceOf(m.name), first = met && met.has(m.name); if (id !== undefined) { p.className = first ? 'said first' : 'said'; p.append(picture(id, m.name, 'face-of')); if (first) met.delete(m.name); } p.append(el('span', 'who', m.name)); } return rich(p, m ? m.text : s);
    });
    const row = el('div', 'met'); if (met) for (const n of met) if (faceOf(n) !== undefined) { const f = el('figure'); f.append(picture(faceOf(n), n, 'face-of'), el('figcaption', '', n)); row.append(f); }
    a.replaceChildren(...ps, ...(row.children.length ? [row] : []), a.ctrl);
  }
  // ratings are matches: struck for what you have, spent for what you don't
  const matches = (n, of) => { const m = el('span', 'matches'); m.setAttribute('role', 'img'); m.ariaLabel = `${n} of ${of}`; for (let i = 0; i < of; i++) m.append(el('i', i < n ? 'lit' : '')); return m; };
  const rated = (name, n, of, more) => { const d = el('div', 'rated'); d.append(el('span', '', name), matches(n, of)); if (more) d.append(el('p', 'small', more)); return d; };
  function numbers(y, full) {
    const f = document.createDocumentFragment(), g = el('div', 'groups'); for (const [n, l] of Object.entries(DM.GROUPS)) { const d = el('section'); d.append(el('h4', '', n), ...l.map(k => rated(cap(k), y.stats[k], 5))); g.append(d); } f.append(g);
    const part = (h, l) => { if (l.length) { const d = el('div', 'part'); d.append(el('h4', '', h), ...l); f.append(d); } };
    part('Skills', y.skills.map(k => rated(k.name, k.level, 4))); part('Gifts', y.gifts.map(k => rated(k.name, k.level, 3, k.does)));
    const w = [['Vow', y.vow], ['Flaw', y.flaw], ['Ties', y.ties.join('. ')], ...(full ? [] : [['Carrying', y.carry.join(', ')]])].filter(x => x[1]); if (w.length) { const d = el('dl'); for (const [h, t] of w) d.append(el('dt', '', h), el('dd', '', t)); f.append(d); }
    const m = [rated('Mettle', y.mettle, 6)]; if (y.pull || y.gifts.length) m.push(rated('Pull', y.pull, 5)); if (full) m.push(rated('Harm', y.harm, 5), rated('Lamps', y.lamps, 7)); part('Holding on', m); return f;
  }
  // faces: the player's own, and one for everyone the DM has described
  function myFace() {
    const y = C && C.S.you; if (!y || !y.look) return null; const l = y.look, k = `${l.sex}|${l.roots}|${l.uncanny || ''}`; if (C.me && C.me.k === k && !l.repaint) return C.me.id;
    delete l.repaint; const near = C.me && C.me.k === k ? [...(C.me.not || []), C.me.id] : []; C.me = { k, not: near, id: Art.match(Art.player(y), near, Object.values(C.faces || {})) }; return C.me.id;
  }
  function meet(text) { // returns who has just been given a face
    const F = C.faces ??= {}, met = []; for (const p of text.split(/\n\s*\n/)) { const m = Voice.split(p.trim()), w = m && m.as.match(/^\s*was\s+(.+)$/i); if (w) { const o = w[1].trim().toLowerCase(), n = m.name.toLowerCase(); if (F[o] !== undefined && F[n] === undefined) F[n] = F[o]; } }
    for (const p of C.S.people) { const n = p.name.toLowerCase(); if (!p.face || F[n] !== undefined) continue; const c = Object.keys(C.cast || {}).find(k => k.toLowerCase() === n); F[n] = Art.match(Art.other(p.face, p.who, c ? C.cast[c].as : ''), C.me ? [C.me.id] : [], Object.values(F)); met.push(p.name); } return met;
  }
  const faceOf = n => C && C.faces ? C.faces[n.toLowerCase()] : undefined;
  function picture(id, name, c) { const b = el('button', c), i = el('img'); b.type = 'button'; i.src = Art.url(id); i.alt = ''; i.decoding = 'async'; b.ariaLabel = `See ${name}`; b.append(i); b.onclick = () => { const f = el('figure'), g = el('img'); g.src = i.src; g.alt = `Portrait of ${name}`; f.append(g, el('figcaption', '', name)); $('seen').replaceChildren(f); $('seen').showModal(); }; return b; }
  const Face = { into(box, id, name) { box.replaceChildren(); box.hidden = id === null || id === undefined; if (box.hidden) return; const i = el('img'); i.src = Art.url(id); i.alt = `Portrait of ${name || 'your character'}`; i.width = 660; i.height = 880; box.append(i); } };
  function badge() { const id = C ? myFace() : null; $('me').hidden = id === null; $('more').classList.toggle('faced', id !== null); if (id !== null && !$('me').src.endsWith(Art.url(id))) $('me').src = Art.url(id); }
  function character(y) { const c = el('section', 'card'), f = el('div', 'face'), h = el('div', 'head'); Face.into(f, y.pic ?? myFace(), y.name); h.append(el('h3', '', y.name || 'Your character'), el('p', '', y.what)); if (y.kind) h.append(el('p', 'small', cap(y.kind))); c.append(f, h, numbers(y), el('p', 'small', 'Want something different, on the sheet or in the picture? Just tell the DM.')); return c; }
  function entry(e) {
    const a = el('article', e.r === 'dm' ? 'dm' : e.r);
    if (e.r === 'dm') { a.met = e.met; fill(a, e.t); if (e.card) a.append(character(DM.upgrade({ you: e.card }).you)); } else if (e.r === 'you') a.textContent = e.t;
    else { const o = e.o; a.append(`${cap(o.stat || o.trait)}${o.skill ? ' and ' + o.skill : ''}: ${o.a} + ${o.b} ${o.t < 0 ? '- ' + -o.t : '+ ' + o.t}${o.lamp ? ` + ${o.k} black` : ''} = ${o.sum} against ${o.target}. ${o.again ? 'One mettle spent. ' : ''}`, el('b', '', o.sum >= o.target ? (o.sum - o.target >= 4 ? 'Clean success.' : 'Success.') : o.target - o.sum >= 4 ? 'Bad failure.' : 'Failure.')); if (o.dark) a.append(' ', el('span', 'dark', 'The dark notices.')); }
    $('log').append(a); return a;
  }
  const show = a => { $('log').scrollTo({ top: a.offsetTop - $('log').offsetTop - 44, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

  // ---- everything around the story
  function flames() { const n = C.S.you.lamps; $('flames').ariaLabel = `${n} of 7 lamps lit`; $('flames').title = `${n} of your 7 lamps are lit`; if (!$('flames').children.length) for (let i = 0; i < 7; i++) $('flames').append(el('i', 'flame')); [...$('flames').children].forEach((f, i) => f.classList.toggle('out', i >= n)); }
  function table() {
    const S = C.S; $('place').textContent = S.place; $('hour').textContent = S.time; flames(); Scene.set({ ...S.scene, lamps: S.you.lamps }); Air.scene(S.scene.kind, S.scene.weather, S.you.lamps);
    const r = C.roll; $('dice').hidden = !r; $('dice').classList.remove('fell'); $('fell').textContent = ''; $('bones').classList.remove('toss'); $('second').hidden = true; badge();
    if (r) { const p = DM.adds(S.you, r), w = [`${cap(r.stat)} ${p.stat}`, p.skill ? `${p.name} ${p.skill}` : '', p.hurt ? `less ${p.hurt} for your wounds` : ''].filter(Boolean).join(', '); $('ask').replaceChildren(el('b', '', cap(r.stat) + (p.skill ? ' and ' + p.name : '')), ` ${r.for ? 'to ' + r.for.replace(/^to /i, '') : ''}. You need ${r.target}, and you add ${p.total} (${w}).`); $('snuff').disabled = S.you.lamps < 1; }
    $('words').placeholder = C.ended ? 'The story is over. You can still talk to the DM.' : r ? 'Roll, or change your mind' : 'Say or do anything';
  }
  function sheet() {
    const S = C.S, y = S.you; $('who').textContent = y.name || 'Nobody yet'; $('what').textContent = y.what || 'Tell the DM who you are and this page fills itself in.';
    Face.into($('face'), myFace(), y.name); $('redraw').hidden = !y.look; $('traits').replaceChildren(numbers(y, true));
    $('state').textContent = `${['Unhurt', 'Scraped', 'Hurt', 'Badly hurt', 'Barely standing', 'Dying'][y.harm]}. ${y.lamps} of 7 lamps lit.${y.marks ? ` ${y.marks} mark${y.marks > 1 ? 's' : ''} to spend: tell the DM what you want to get better at.` : ''}`;
    const L = [['Carrying', y.carry], ['People', S.people.map(p => [p.name, p.who, faceOf(p.name)])], ['Unfinished business', S.threads], ['The story so far', C.chron.slice(-40)]];
    $('lists').replaceChildren(...L.filter(x => x[1].length).flatMap(([h, v]) => { const u = el('ul'); for (const i of v) { const l = el('li'); Array.isArray(i) ? (i[2] !== undefined && (l.className = 'known', l.append(picture(i[2], i[0], 'face-of'))), l.append(el('span', '')), l.lastChild.append(el('b', '', i[0]), i[1] ? ': ' + i[1] : '')) : l.textContent = i; u.append(l); } return [el('h3', '', h), u]; }));
    const cast = Object.keys(C.cast || {}); if (cast.length && Voice.canSpeak) {
      const u = el('ul', 'cast'); for (const n of cast) { const l = el('li'), s = el('select'); s.ariaLabel = `Voice for ${n}`; for (const v of Voice.names) { const o = el('option', '', vname(v)); o.value = v; s.append(o); } s.value = C.cast[n].voice; s.onchange = () => { C.cast[n].voice = s.value; C.cast[n].hand = true; Store.save(C); Voice.sample(s.value, `This is how ${n} sounds.`, C.cast[n].rate); }; l.append(el('span', '', n), s); u.append(l); }
      $('lists').append(el('h3', '', 'Who sounds like what'), u);
    }
    $('lines').value = S.lines.join('\n'); $('undo').disabled = !!ctl || rolling || !C.log.some(e => e.snap); $('deep').checked = pref.deep; $('narrator').value = pref.narrator; $('rate').value = pref.rate; $('air').value = pref.air;
    $('voices').hidden = !Voice.canSpeak; $('novoice').textContent = [Voice.canSpeak ? '' : "This app can't read aloud. Open the page in Chrome to hear the DM.", Voice.canListen ? '' : "To talk instead of typing here, tap the text box and use the microphone on your keyboard, or open the page in Chrome for a microphone button."].join(' ').trim();
    $('saved').textContent = Store.synced ? 'Saved privately to your account as you play. Nobody else can open it, and you can pick it up on any device.' : 'Saved in this browser as you play. Other players have their own stories and cannot open yours.';
  }
  const vname = v => cap(v) + (pref.labels[v] && pref.labels[v] !== 'either' ? ` (${pref.labels[v]})` : '');
  function voicesPanel() {
    $('four').replaceChildren(...Voice.names.map(v => { const l = el('li'), b = el('button', 'hearit'); b.type = 'button'; face(b, 'play', cap(v)); b.onclick = () => Voice.sample(v, 'You are out late. So is everybody else on this street.');
      const g = el('div', 'pick'); for (const k of ['man', 'woman', 'either']) { const o = el('button', '', cap(k)); o.type = 'button'; o.setAttribute('aria-pressed', pref.labels[v] === k); o.onclick = () => { pref.labels[v] = k; keep(); for (const x of g.children) x.setAttribute('aria-pressed', x === o); Voice.set({ labels: pref.labels }); if (C) { Voice.recast(); Store.save(C); } speaker(); }; g.append(o); } l.append(b, g); return l; }));
    $('casting').showModal();
  }
  function speaker() {
    const set = Voice.names.every(v => pref.labels[v]); $('cast1').hidden = !Voice.canSpeak || set; for (const o of $('narrator').options) o.textContent = vname(o.value); const s = $('speaker'); s.hidden = !Voice.canSpeak || Voice.owned; s.setAttribute('aria-pressed', Voice.on); s.ariaLabel = Voice.on ? 'Turn the DM\'s voice off' : 'Turn the DM\'s voice on'; $('slot').hidden = !Voice.owned; $('mic').hidden = !Voice.canListen; }

  // ---- turns
  const ERR = { rate_limited: 'Claude needs a breather: you have reached a usage limit for now. Your story is saved.', refused: 'The DM would not take that one. Try putting it another way.', session_expired: 'You have been signed out. Sign in to Claude again and carry on.', upstream_error: 'The line went dead for a moment.', empty_completion: 'The DM lost the thread for a moment.', too_fast: 'One thing at a time. Give the DM a moment.', too_long: 'That is more than the DM can hold at once. Try saying it shorter.',
    get spent() { const d = new Date(); d.setUTCHours(24, 0, 0, 0); return `The table is closed for tonight. Everyone's free turns are used up, and more arrive at ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}. Your story is saved.`; } };
  const GONE = { not_granted: 1, closed: 1, sampling_disabled: 1, not_declared: 1, capability_disabled: 1, capability_removed: 1 };
  async function turn(e) {
    if (ctl) return; const me = C; note(''); e.snap = JSON.stringify({ S: C.S, chron: C.chron, roll: C.roll, ended: C.ended }); if (e.after) C.S = e.after; delete e.after;
    C.log.push(e); for (const x of C.log.filter(x => x.snap).slice(0, -6)) delete x.snap; C.roll = null;
    const mine = entry(e), a = el('article', 'dm'), w = el('p', 'wait', ['The DM looks at you for a moment', 'The DM turns a page', 'The rain fills the gap', 'The DM lights a match'][C.log.length % 4]); a.append(w); $('log').append(a); table(); show(mine);
    ctl = new AbortController(); const my = ctl; cls.add('busy'); $('send').ariaLabel = 'Stop'; Voice.begin(); spk = a; a.live = true; let at = false, raw = '';
    try {
      sample ??= await window.claude?.use?.('sample') ?? null; if (!sample) throw { code: 'not_granted' };
      const r = await sample(DM.messages(C, !!WEB), { cache: false, signal: my.signal, modelTier: pref.deep ? 'complex' : 'default', onText: ({ text }) => { raw = text; const v = DM.visible(text); if (!v || me !== C) return; fill(a, v); if (!at) { at = true; show(mine); } Voice.feed(v, /@@TABLE/.test(text)); } });
      raw = r.text; a.live = false; if (me !== C) return; const { text, table: t } = DM.parse(raw); if (!text) throw { code: 'empty_completion' };
      const before = DM.whole(C.S.you); Voice.meet(text); Voice.feed(text, true); C.S = DM.apply(C.S, t); myFace(); a.met = meet(text); fill(a, text); const made = !before && DM.whole(C.S.you) ? { ...JSON.parse(JSON.stringify(C.S.you)), pic: myFace() ?? undefined } : undefined; if (made) a.append(character(made)); C.log.push({ r: 'dm', t: text, raw, ...(a.met.length && { met: a.met }), ...(made && { card: made }) }); for (const x of C.log.filter(x => x.raw).slice(0, -8)) delete x.raw; C.roll = C.ended ? null : DM.roll(t);
      C.chron.push(t && t.log ? String(t.log).slice(0, 400) : text.split(/(?<=[.!?])\s/)[0].slice(0, 200)); if (t && t.end || C.S.you.lamps === 0 && t) C.ended = true; 
      if (C.S.you.lamps < JSON.parse(e.snap).S.you.lamps) Air.toll(); ctl = null; table(); show(mine); Store.save(C); tidy(me);
    } catch (x) {
      if (me !== C) return; const code = x && x.code; ctl = null; Voice.hush(); back(true);
      if (code === 'cancelled') { if (e.r === 'you') $('words').value = e.t; }
      else if (GONE[code]) { if (e.r === 'you') $('words').value = e.t; note(WEB ? 'The DM is not at the table yet. Come back soon.' : 'The DM runs on your Claude account, and this page is not allowed to use it yet. Allow it when Claude asks, or from the page\'s Permissions menu, then send again.'); }
      else { const redo = JSON.stringify(e.kept || null), again = () => turn(e.r === 'you' ? { r: 'you', t: e.t } : { r: 'roll', t: e.t, o: e.o, after: JSON.parse(redo), kept: JSON.parse(redo) }); if (e.r === 'roll') $('dice').hidden = true; if (e.r === 'you' && code === 'refused') { $('words').value = e.t; note(ERR.refused); } else note(ERR[code] || ERR.upstream_error, 'Try again', again); }
      if (!code) console.error(x); grow();
    } finally { if (ctl === my) ctl = null; if (!ctl) { cls.remove('busy'); $('send').ariaLabel = 'Send'; } }
  }
  // undoes the newest turn, whether it failed or the player asked
  function back(failed) {
    let i = C.log.length - 1; while (i >= 0 && !C.log[i].snap) i--; if (i < 0) return null; const e = C.log[i], s = JSON.parse(e.snap); C.log.length = i; Object.assign(C, { S: DM.upgrade(s.S), chron: s.chron, roll: s.roll, ended: s.ended });
    draw(); if (!failed) Store.save(C); return e;
  }
  async function tidy(me) { // keep a long story's notes short enough to send
    const [full, take] = WEB ? [50, 30] : [90, 50]; if (C.chron.length < full || !sample) return; const old = C.chron.slice(0, take);
    try { const { text } = await sample(DM.condense(old), { cache: false }); const l = text.split('\n').map(s => s.replace(/^[-*\d.\s]+/, '').trim()).filter(Boolean); if (me === C && l.length > 2 && C.chron[0] === old[0]) { C.chron.splice(0, take, ...l); if (!ctl) Store.save(C); } } catch {}
  }
  function draw() { $('log').replaceChildren(); C.log.forEach(entry); table(); const l = [...$('log').children]; if (l.length) requestAnimationFrame(() => { const you = l.length > 1 ? l[l.length - 2] : l[0]; $('log').scrollTop = l.length > 1 ? you.offsetTop - $('log').offsetTop - 44 : 0; }); }

  // ---- dice
  const d10 = () => { const b = new Uint32Array(1); do crypto.getRandomValues(b); while (b[0] >= 4294967290); return b[0] % 10 + 1; };
  let choose = null; const nap = t => new Promise(f => setTimeout(f, t));
  async function toss(D, v, which) { // which: the dice in the air
    $('bones').classList.remove('toss'); D.forEach((d, i) => d.classList.toggle('still', !which.includes(i))); void $('bones').offsetWidth; $('bones').classList.add('toss'); Air.wake(); Air.knock(which.length * 2 + 1);
    const spin = setInterval(() => which.forEach(i => D[i].textContent = 1 + Math.random() * 10 | 0), 70); await nap(800); clearInterval(spin); v.forEach((n, i) => D[i].textContent = n);
  }
  async function cast(lamp) {
    if (ctl || rolling || !C.roll) return; rolling = true; const me = C, r = C.roll, p = DM.adds(C.S.you, r), t = p.total, k = d10(), v = [d10(), d10(), k], D = [...$('bones').children]; let again = 0;
    const S = JSON.parse(JSON.stringify(C.S)), sum = () => v[0] + v[1] + t + (lamp ? k : 0), dark = () => k > v[0] && k > v[1], won = () => sum() >= r.target, say = () => $('fell').textContent = `${sum()} against ${r.target}. ${won() ? 'You have it.' : 'Not enough.'}${dark() ? ' The dark notices.' : ''}`;
    $('dice').classList.add('fell'); await toss(D, v, [0, 1, 2]); say();
    if (!won() && S.you.mettle > 0 && me === C) {
      const low = v[0] <= v[1] ? 0 : 1; $('spend').firstChild.textContent = `Throw the ${v[low]} again`; $('spend').lastChild.textContent = `spends 1 of ${S.you.mettle} mettle`; $('second').hidden = false;
      const yes = await new Promise(f => choose = f); choose = null; $('second').hidden = true; if (yes && me === C) { S.you.mettle--; again = v[low]; v[low] = d10(); $('fell').textContent = ''; await toss(D, v, [low]); say(); await nap(1500); }
    } else await nap(1500);
    rolling = false; if (me !== C) return; if (lamp) S.you.lamps = Math.max(0, S.you.lamps - 1); const [a, b] = v, T = sum();
    turn({ r: 'roll', o: { stat: r.stat, skill: p.name, target: r.target, a, b, k, t, sum: T, lamp, dark: dark(), again }, after: S, kept: S, t: `${r.stat}${p.name ? ' + ' + p.name : ''} (${r.for}): ${a} + ${b} ${t < 0 ? '-' : '+'} ${Math.abs(t)}${lamp ? ` + ${k} from the black die, one lamp snuffed` : ''} = ${T} against ${r.target}. ${won() ? 'SUCCESS' : 'FAILURE'} by ${Math.abs(T - r.target)}.${again ? ` They spent one mettle to throw a ${again} again.` : ''} Black die ${k}: ${dark() ? 'THE DARK NOTICES.' : 'the dark does not stir.'}${lamp && !S.you.lamps ? ' That was their last lamp.' : ''}` });
  }

  // ---- coming and going
  function sitDown(c, fresh) {
    C = c; DM.upgrade(C.S); if (C.roll && !C.roll.stat) C.roll = DM.roll({ roll: C.roll }); asked = false; cls.remove('door'); note(''); $('words').value = ''; grow(); Voice.cast(C.cast ??= {}); draw(); spk = null; Air.wake(); Air.scene(C.S.scene.kind, C.S.scene.weather, C.S.you.lamps);
    if (fresh) { spk = $('log').lastChild; Voice.read(DM.OPENING); if (Voice.owned && !Voice.on) note('Tap the speaker above to hear the DM.'); } $('log').focus({ preventScroll: true });
  }
  $('sit').onclick = () => { const S = DM.fresh(); sitDown({ id: 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), updated: 0, S, chron: [], roll: null, cast: {}, log: [{ r: 'dm', t: DM.OPENING }] }, true); };
  function shelf() {
    $('sit').textContent = Store.list.length ? 'Start a new story' : 'Sit down at the table';
    $('shelf').replaceChildren(...Store.list.map(s => {
      const li = el('li'), o = el('button'), x = el('button', 'drop', 'Remove'); o.type = x.type = 'button';
      o.append(s.name || 'Nobody yet', el('small', '', `${s.ended ? 'Finished' : s.title || s.place}, ${new Date(s.updated).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}, ${s.lamps} of 7 lamps`));
      o.onclick = async () => { o.disabled = true; try { const c = await Store.open(s.id); if (!c) throw 0; sitDown(c); } catch { o.disabled = false; $('tip').textContent = 'That story could not be reached just now. Try again in a moment.'; } };
      x.onclick = () => { if (x.dataset.sure) { Store.drop(s.id); shelf(); } else { x.dataset.sure = 1; x.textContent = 'Remove for good?'; setTimeout(() => { delete x.dataset.sure; x.textContent = 'Remove'; }, 4000); } };
      li.append(o, x); return li;
    }));
  }
  function leave() { ctl?.abort(); ctl = null; cls.remove('busy'); Voice.hush(); C = null; choose?.(false); $('sheet').close(); cls.add('door'); shelf(); Scene.set({ kind: 'street', weather: 'rain', figure: 1, lamps: 7 }); }

  // ---- hands
  function grow() { const w = $('words'); w.style.height = 'auto'; w.style.height = w.scrollHeight + 'px'; }
  function send() { const t = $('words').value.trim(); if (!t || ctl || rolling || !C) return; $('words').value = ''; grow(); turn({ r: 'you', t }); }
  $('say').onsubmit = e => { e.preventDefault(); Air.wake(); if (ctl) { ctl.abort(); return; } if (Voice.listening) { $('mic').click(); return; } send(); };
  $('words').oninput = () => { grow(); window.claude?.hot?.snapshot(() => ({ id: C && C.id, draft: $('words').value })); };
  $('words').onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing && matchMedia('(pointer: fine)').matches) { e.preventDefault(); if (!ctl) send(); } };
  $('mic').onclick = async () => {
    if (ctl) return; if (Voice.listening) { micSend = true; const t = await Voice.finish(); if (t) $('words').value = t; micSend = false; send(); return; }
    note(''); Voice.listen($('words').value).catch(e => note({ not_granted: 'The microphone is turned off for this page. You can still type, or allow it in ' + (WEB ? 'your browser\'s settings for this site.' : 'the Permissions menu.'), dismissed: '', stopped: '', rate_limited: 'The microphone is busy. Try again in a moment.' }[e.code] ?? 'The microphone would not start. You can still type.'));
  };
  $('throw').onclick = () => cast(false); $('snuff').onclick = () => cast(true); $('spend').onclick = () => choose?.(true); $('stand').onclick = () => choose?.(false);
  $('redraw').onclick = () => { const l = C.S.you.look; if (C.me && (C.me.not || []).length > 11) C.me.not = []; l.repaint = true; Face.into($('face'), myFace(), C.S.you.name); Store.save(C); badge(); };
  $('speaker').onclick = () => { const b = !Voice.on; Voice.turnOn(b); pref.voice = b; keep(); speaker(); if (b) { note(''); const l = C && !ctl && $('log').querySelector('.dm:last-of-type'); if (l) hear(l, true); } };
  $('more').onclick = () => { sheet(); $('sheet').showModal(); $('sheet').scrollTop = 0; };
  $('seen').onclick = () => $('seen').close(); $('shut').onclick = () => $('sheet').close(); $('sheet').onclick = e => { if (e.target === $('sheet') && e.clientX < $('sheet').getBoundingClientRect().left) $('sheet').close(); };
  $('sheet').onclose = () => { if (!C) return; const l = $('lines').value.split('\n').map(s => s.trim()).filter(Boolean); if (l.join('\n') !== C.S.lines.join('\n')) { C.S.lines = l; Store.save(C); } };
  $('undo').onclick = () => { $('lines').value = C.S.lines.join('\n'); Voice.hush(); const e = back(); $('sheet').close(); if (e && e.r === 'you') { $('words').value = e.t; grow(); $('words').focus(); } };
  $('copy').onclick = async () => { const t = `${C.S.title || 'Saint Orrin After Dark'}\n\n` + C.log.map(e => e.r === 'dm' ? e.t.split('\n').map(s => { const m = Voice.split(s); return m ? `${m.name}: ${m.text}` : s; }).join('\n') : e.r === 'you' ? '> ' + e.t : `[${e.t}]`).join('\n\n'); try { await navigator.clipboard.writeText(t); $('copy').textContent = 'Copied'; } catch { $('copy').textContent = 'Could not copy'; } setTimeout(() => $('copy').textContent = 'Copy the story', 2000); };
  face($('play'), 'play', 'Play'); face($('again'), 'again', 'Replay'); $('play').onclick = () => { const a = deck(); if (a) hear(a, false); }; $('again').onclick = () => { const a = deck(); if (a) hear(a, true); };
  $('leave').onclick = leave; $('cast1').onclick = $('cast2').onclick = voicesPanel; $('done').onclick = () => { Voice.hush(); $('casting').close(); if ($('sheet').open) sheet(); };
  $('deep').onchange = () => { pref.deep = $('deep').checked; keep(); };
  $('narrator').onchange = () => { pref.narrator = $('narrator').value; keep(); Voice.set({ narrator: pref.narrator }); }; $('try').onclick = () => { const was = Voice.on; if (!Voice.owned) Voice.turnOn(true); Voice.read('Saint Orrin, a little after two. The last tram is late, and there is someone already on it.'); if (!was && !Voice.owned) { pref.voice = true; keep(); speaker(); } };
  $('rate').oninput = () => { pref.rate = +$('rate').value; keep(); Voice.set({ rate: pref.rate }); }; $('air').oninput = () => { pref.air = +$('air').value; keep(); Air.level(pref.air); };

  // ---- opening the doors
  Scene.start($('view')); Scene.set({ figure: 1 }); Air.level(pref.air); Voice.set({ narrator: pref.narrator, rate: pref.rate, labels: pref.labels }); Voice.turnOn(pref.voice); shelf();
  Voice.start({
    ready: speaker, sound: speaker, gone: speaker, note, speaking: m => { Air.duck(m === 'speaking'); faces(); },
    words: t => { $('words').value = t; grow(); $('words').scrollTop = 1e5; },
    listening: (s, why) => { const on = s === 'listening' || s === 'starting'; $('mic').classList.toggle('hot', on); $('mic').ariaLabel = on ? 'Finish and send' : 'Speak'; Air.duck(on); $('words').placeholder = s === 'listening' ? 'Listening. Tap the microphone again to send.' : 'Say or do anything'; if (why === 'viewer_stopped' && !micSend && $('words').value) note('Send it when you are ready.'); },
  }, $('slot'));
  // ten seconds without a tap: ring the seat at the table, the dice, or after a longer read the line you answer on
  import('./nexthint.js').then(m => { const f = m.firstOf, h = m.idleHint(() => $('sheet').open ? null : cls.contains('door') ? f('#shelf button', '#sit') : cls.contains('busy') || rolling ? null : !$('dice').hidden ? f('#throw', '#spend') : h.t > 25 && !$('words').value ? $('say') : null); $('point').checked = h.on; $('point').onchange = () => { h.on = $('point').checked; }; }).catch(() => {});
  Store.start(note, () => { if (cls.contains('door')) shelf(); });
  const boot = async d => { await Store.ready; if (d && d.id && !C && Store.list.some(s => s.id === d.id)) Store.open(d.id).then(c => { if (c) { sitDown(c); $('words').value = d.draft || ''; grow(); } }).catch(() => {}); };
  window.claude?.hot?.ready ? window.claude.hot.ready(boot) : 0;
}
