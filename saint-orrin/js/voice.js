// Speaking and listening. The DM is read aloud line by line as the reply arrives, each character in a voice of their own.
const Voice = (() => {
  const ALL = ['rounded', 'buttery', 'airy', 'glassy'];
  let tts = null, dict = null, own = false, ownOn = false, on = false, busy = false, mode = 'idle', turn = 0, blocked = 0, force = -1, heard = 0, cbs = {}, opts = { narrator: 'rounded', rate: 1 }, cast = {};
  let said = 0, head = '', live = '', lst = 'idle';
  const synth = () => !tts && window.speechSynthesis && !cbs.off;
  // "Name (woman, old, slow):: words" or "Name (was The nurse):: words"
  const SPOKE = /^([^:\n(]{1,48}?)\s*(?:\(([^)\n]{0,80})\))?\s*::\s*([\s\S]*)$/;
  function split(p) { const m = p.match(SPOKE); return m ? { name: m[1].trim(), as: m[2] || '', text: m[3] } : null; }
  const PACE = { slow: .86, even: 1, quick: 1.14, young: .04, grown: 0, old: -.07 };
  // Fits a person to one of four voices: man or woman first (as the player labelled them), then whoever has been used least.
  function audition(name, as) {
    const was = as.match(/^\s*(?:was|same (?:voice )?as)\s+(.+)$/i); if (was) { const k = Object.keys(cast).find(k => k.toLowerCase() === was[1].trim().toLowerCase()); if (k) return cast[name] = { ...cast[k] }; }
    const w = as.toLowerCase(), sex = /\bwoman\b|\bgirl\b|\bfemale\b/.test(w) ? 'woman' : /\bman\b|\bboy\b|\bmale\b/.test(w) ? 'man' : '', of = v => opts.labels?.[v];
    let pool = ALL; if (sex) { pool = ALL.filter(v => of(v) === sex); if (!pool.length) pool = ALL.filter(v => !of(v) || of(v) === 'either'); if (!pool.length) pool = ALL; }
    const others = pool.filter(v => v !== opts.narrator); if (others.length) pool = others;
    const uses = v => Object.values(cast).filter(c => c.voice === v).length, h = hash(name.toLowerCase()), low = Math.min(...pool.map(uses)); pool = pool.filter(v => uses(v) === low);
    const rate = (/slow/.test(w) ? PACE.slow : /quick/.test(w) ? PACE.quick : PACE.even) + (/young|girl|boy/.test(w) ? PACE.young : /old/.test(w) ? PACE.old : 0) + ((h >> 4) % 3 - 1) * .025;
    return cast[name] = { voice: pool[h % pool.length], rate, as: w };
  }
  const hash = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  // the same person always sounds the same, and never like the narrator
  function line(p) {
    const m = split(p), text = (m ? m.text : p).replace(/[*_]/g, '').trim(); if (!text) return null;
    if (!m) return { text, voice: opts.narrator, rate: opts.rate };
    const c = cast[m.name] || audition(m.name, m.as);
    return { text, voice: c.voice, rate: Math.max(.7, Math.min(1.5, c.rate * opts.rate)), gapBeforeMs: 180 };
  }
  const cut = l => l.text.length <= 1900 ? [l] : l.text.match(/[\s\S]{1,1800}(?:[.!?]["”]?\s|$)/g).map(text => ({ ...l, text }));
  const paras = t => t.split(/\n\s*\n/).map(s => s.trim()).filter(Boolean);
  function say(lines, first) {
    if (!lines.length) return; lines = lines.flatMap(cut); const me = turn;
    if (tts) { (first ? tts.speak(lines) : tts.add(lines)).catch(e => { if (me === turn) fail(e); }); return; }
    if (synth()) { if (first) speechSynthesis.cancel(); const vs = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); for (const l of lines) { const u = new SpeechSynthesisUtterance(l.text), k = ALL.indexOf(l.voice); if (vs.length) u.voice = vs[k % vs.length]; u.rate = l.rate; u.pitch = [.8, .95, 1.15, 1.05][k]; u.onstart = () => { if (me === turn) { heard = me; state('speaking'); } }; u.onend = u.onerror = () => { if (me === turn && !speechSynthesis.pending) state('idle'); }; speechSynthesis.speak(u); }
      if (first) setTimeout(() => { if (me === turn && heard !== me && blocked !== me) { blocked = me; speechSynthesis.cancel(); state('idle'); cbs.note?.(NOVOICE); } }, 4000); }
    else cbs.note?.(NOVOICE);
  }
  const NOVOICE = "This app can't read aloud. Open the game in Chrome to hear the DM.";
  function fail(e) { // stop feeding this reply; the words are on screen
    blocked = turn; if (e.code === 'stopped' || e.code === 'busy') return;
    if (e.code === 'not_granted' || e.code === 'unavailable') { on = false; cbs.gone?.(); }
    cbs.note?.({ rate_limited: 'The voice needs a rest. It will be back in a while; the story carries on in text.', no_gesture: 'Tap Play to hear this part.', not_granted: 'The voice is turned off for this page. You can turn it on again in its Permissions menu.' }[e.code] || 'The voice dropped out. The story carries on in text.');
  }
  function state(m) { if (m !== mode) { mode = m; busy = m !== 'idle'; cbs.speaking?.(m); } }
  return {
    get canSpeak() { return !!tts || !!synth(); }, get canListen() { return !!dict; }, get on() { return own ? ownOn : on; }, get owned() { return own; }, get speaking() { return busy; }, get listening() { return lst === 'listening' || lst === 'starting'; },
    set(o) { Object.assign(opts, o); tts?.setRate?.(opts.rate); }, get opts() { return opts; }, cast(c) { cast = c; },
    async start(c, slot) {
      cbs = c;
      const [a, b] = await Promise.all(['tts', 'dictation'].map(n => window.claude?.use ? window.claude.use(n).catch(() => null) : null));
      tts = a; dict = b;
      if (tts) { tts.onState(e => { if (e.state === 'idle' && e.reason === 'replaced') return; state(e.state === 'starting' ? 'speaking' : e.state); }); try { own = await (tts.soundButton?.(slot, { tone: 'dark' }) ?? false); } catch {} if (own) tts.onSound?.(e => { ownOn = !!e.on; cbs.sound?.(); }); else tts.soundButton?.(null).catch(() => {}); }
      if (dict) {
        dict.onPartial(e => { live = e.text; cbs.words?.(head + live); }); dict.onFinal(e => { head += head ? e.text : e.text.trimStart(); live = ''; cbs.words?.(head); });
        dict.onState(e => { lst = e.state; cbs.listening?.(e.state, e.reason); });
      }
      cbs.ready?.();
    },
    turnOn(b) { on = b; if (!b) this.hush(); },
    hush() { blocked = turn; tts?.stop().catch(() => {}); if (synth()) speechSynthesis.cancel(); state('idle'); },
    begin() { turn++; said = 0; if (busy) { tts?.stop().catch(() => {}); if (synth()) speechSynthesis.cancel(); } },
    // called with the whole reply so far; speaks each paragraph once it is complete
    feed(text, done) { if (!this.on && force !== turn || blocked === turn) return; const p = paras(text), n = done ? p.length : p.length - 1; if (n <= said) return; const L = p.slice(said, n).map(line).filter(Boolean), first = !said; said = n; say(L, first); },
    get mode() { return mode; }, split, names: ALL,
    meet(text) { for (const p of paras(text)) { const m = split(p); if (m && !cast[m.name]) audition(m.name, m.as); } },
    // labels changed: refit everyone the player has not cast by hand
    recast() { const old = { ...cast }; for (const k in cast) if (!cast[k].hand) delete cast[k]; for (const k in old) if (!cast[k]) audition(k, old[k].as || ''); },
    sample(v, text, rate = 1) { turn++; said = 9; force = turn; if (synth()) speechSynthesis.cancel(); say([{ text, voice: v, rate }], true); },
    // Play and Replay: from the top, even when automatic reading is off
    play(text, done = true) { turn++; said = 0; force = turn; if (synth()) speechSynthesis.cancel(); this.feed(text, done); },
    pause() { if (tts) tts.pause().catch(() => {}); else if (synth()) { speechSynthesis.pause(); state('paused'); } },
    resume() { if (tts) tts.resume().catch(() => {}); else if (synth()) { speechSynthesis.resume(); state('speaking'); } },
    read(text) { turn++; said = 0; this.feed(text, true); },
    listen(have) { // from a press, with nothing awaited first
      if (busy) { blocked = turn; tts?.stop().catch(() => {}); if (synth()) speechSynthesis.cancel(); }
      head = have ? have.trimEnd() + ' ' : ''; live = ''; return dict.start();
    },
    async finish() { try { await dict.stop(); } catch {} return (head + live).trim(); },
  };
})();

// Rain, a low hum and the dice, all made here, no recordings.
const Air = (() => {
  let ac, rain, hum, out, level = .5;
  function make() {
    ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
    const n = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = n.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = (b + .03 * w) / 1.03; d[i] = b * 2.2 + w * .1; }
    const s = ac.createBufferSource(); s.buffer = n; s.loop = true; const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600; rain = ac.createGain(); rain.gain.value = 0; s.connect(f).connect(rain).connect(out); s.start();
    hum = ac.createGain(); hum.gain.value = .05; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 220; lp.connect(hum); hum.connect(out);
    for (const [hz, t] of [[55, 'sawtooth'], [55.3, 'sawtooth'], [82.1, 'triangle'], [110.4, 'sine']]) { const o = ac.createOscillator(); o.type = t; o.frequency.value = hz; o.connect(lp); o.start(); }
  }
  const to = (p, v, s) => { p.cancelScheduledValues(ac.currentTime); p.setTargetAtTime(v, ac.currentTime, s); };
  return {
    wake() { try { if (!ac) make(); ac.resume(); to(out.gain, level, 1.5); } catch {} },
    level(v) { level = v; if (ac) to(out.gain, v, .3); },
    duck(b) { if (ac) to(out.gain, b ? level * .4 : level, .5); },
    scene(k, w, lamps) { if (!ac) return; const o = Scene.outdoors(k); to(rain.gain, w === 'storm' ? (o ? .5 : .18) : w === 'rain' ? (o ? .28 : .09) : .03, 2); to(hum.gain, .035 + (7 - lamps) * .012, 3); },
    knock(n = 5) { if (!ac || !level) return; for (let i = 0; i < n; i++) { const t = ac.currentTime + i * .085 + Math.random() * .04, o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(900 + Math.random() * 700, t); o.frequency.exponentialRampToValueAtTime(180, t + .05); g.gain.setValueAtTime(.16 * level, t); g.gain.exponentialRampToValueAtTime(.001, t + .07); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .08); } },
    toll() { if (!ac || !level) return; for (const [r, a] of [[1, .2], [2.01, .1], [2.76, .07], [5.4, .03]]) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = 98 * r; g.gain.setValueAtTime(a * level, t); g.gain.exponentialRampToValueAtTime(.0005, t + 3.5 / r + 1); o.connect(g).connect(ac.destination); o.start(); o.stop(t + 5); } },
  };
})();
