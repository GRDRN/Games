// Music and sound effects, each with a switch and a volume. Nothing plays before the first tap.
(function () {
  const KEY = 'premodern-duel-sound', NAMES = ['draw', 'play', 'tap', 'shuffle', 'fire', 'light', 'water', 'hit', 'hurt', 'turn', 'win', 'lose'], FADE = 4, TAIL = 7;
  const prefs = { music: true, fx: true, musicVol: .5, fxVol: .7 }; try { Object.assign(prefs, JSON.parse(localStorage.getItem(KEY))); } catch { }
  let fxOut = null, ctx = null, tracks = null, now = 0, bufs = {}, last = {}, ducked = 1;
  async function wake() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); fxOut = ctx.createGain(); fxOut.connect(ctx.destination); } catch { return; }
      NAMES.forEach(async n => { try { bufs[n] = await ctx.decodeAudioData(await (await fetch(PM.src(`snd/${n}.mp3`))).arrayBuffer()); } catch { } });
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => { }); loud(); tune();
  }
  // The track fades into a second copy of itself, so the loop has no gap. Its last TAIL seconds only ring out, so they are skipped.
  function tune() {
    if (!prefs.music || document.hidden) return tracks && tracks.forEach(t => t.pause());
    if (!tracks) { tracks = [0, 1].map(() => { const a = new Audio(PM.src('snd/music.mp3')); a.preload = 'auto'; a.level = v => { a.volume = a.now = v; };
      // iPhones and iPads ignore an audio element's volume, so the loudness is set on the way to the speaker instead.
      try { const g = ctx.createGain(); g.gain.value = 0; ctx.createMediaElementSource(a).connect(g).connect(ctx.destination); a.level = v => { g.gain.value = a.now = v; }; } catch { a.volume = 0; } return a; }); setInterval(mix, 120); }
    if (tracks[now].paused) tracks[now].play().catch(() => { });
  }
  function mix() {
    const a = tracks[now], b = tracks[1 - now]; if (a.paused) return; ducked += (1 - ducked) * .06;
    const left = a.duration - TAIL - a.currentTime, x = left < FADE ? Math.max(0, left / FADE) : 1, set = (t, v) => { t.level(Math.max(0, Math.min(1, v * prefs.musicVol * ducked))); };
    set(a, Math.min(x, a.currentTime / 1.5 + .02));
    if (left < FADE) { if (b.paused) { b.currentTime = 0; b.play().catch(() => { }); } set(b, 1 - x); if (left < .25 || a.ended) { now = 1 - now; a.pause(); a.currentTime = 0; } }
  }
  function play(n, delay = 0, gain = 1) {
    if (!prefs.fx || !prefs.fxVol || !ctx || ctx.state !== 'running' || !bufs[n] || document.hidden) return; const t = ctx.currentTime + delay; if (last[n] && t - last[n] < .09) return; last[n] = t;
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = bufs[n]; s.playbackRate.value = ['draw', 'play', 'tap', 'hit'].includes(n) ? .94 + Math.random() * .12 : 1; g.gain.value = gain; s.connect(g).connect(fxOut); s.start(t);
    PM.sound.heard.push(n); if (n === 'win' || n === 'lose') ducked = .25;
  }
  const set = (k, v) => { prefs[k] = v; try { localStorage.setItem(KEY, JSON.stringify(prefs)); } catch { } if (!ctx) return; if (k === 'music') tune(); if (k === 'musicVol' && tracks) mix(); if (k === 'fxVol') loud(); };
  const loud = () => { fxOut.gain.value = prefs.fxVol * 1.4; };
  for (const e of ['pointerup', 'keydown', 'click']) document.addEventListener(e, wake, true);
  document.addEventListener('visibilitychange', () => ctx && tune());
  PM.sound = { play, prefs, set, heard: [], get state() { return { ctx: ctx && ctx.state, loaded: Object.keys(bufs).length, playing: tracks && tracks.map(t => [!t.paused, +t.currentTime.toFixed(1), +(t.now || 0).toFixed(2)]) }; }, get tracks() { return tracks; } };
})();
