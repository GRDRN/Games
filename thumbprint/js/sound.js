// Everything heard here is played by code: a tired music box, the house, and a wet thumb on a plate.
export class Sound {
  constructor(v) { this.v = v; }
  start() {
    if (this.c) { this.c.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.c = new C(); this.m = c.createGain(); this.fx = c.createGain();
    const len = c.sampleRate * 2.4, ir = c.createBuffer(2, len, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    this.rv = c.createConvolver(); this.rv.buffer = ir; const w = c.createGain(); w.gain.value = .34; this.out = c.createDynamicsCompressor(); this.rv.connect(w).connect(this.out); this.out.connect(c.destination); for (const g of [this.m, this.fx]) { g.connect(this.out); g.connect(this.rv); } this.vol(this.v);
    const nb = this.nb = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = nb.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = b * .985 + (Math.random() * 2 - 1) * .015; d[i] = b * 5; }
    const wind = c.createBufferSource(); wind.buffer = nb; wind.loop = true; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 260; f.Q.value = 1.1; const g = c.createGain(); g.gain.value = .10; wind.connect(f).connect(g).connect(this.fx); wind.start(); const lf = c.createOscillator(), lg = c.createGain(); lf.frequency.value = .09; lg.gain.value = 120; lf.connect(lg).connect(f.frequency); lf.start();
    this.dr = c.createGain(); this.dr.gain.value = 0; this.dr.connect(this.m); for (const [q, t] of [[55, 'sine'], [58.3, 'sine'], [82.6, 'triangle']]) { const o = c.createOscillator(); o.type = t; o.frequency.value = q; const k = c.createGain(); k.gain.value = t === 'sine' ? .22 : .05; o.connect(k).connect(this.dr); o.start(); }
    this.step = 0; this.next = c.currentTime + .4;
  }
  vol(v) { this.v = v; if (this.c) { this.m.gain.value = v.music * .9; this.fx.gain.value = v.fx * .95; } }
  hush(b) { if (this.c) b ? this.c.suspend() : this.c.resume(); }
  pluck(f, t, g = .12, to = this.m, d = 1.7) { const c = this.c; for (const [h, a, k] of [[1, 1, 1], [2.756, .34, .45], [5.4, .12, .2]]) { const o = c.createOscillator(), e = c.createGain(); o.frequency.value = f * h * (1 + (Math.random() - .5) * .004); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g * a, t + .004); e.gain.exponentialRampToValueAtTime(.0001, t + d * k); o.connect(e).connect(to); o.start(t); o.stop(t + d * k + .05); } }
  // An original waltz, in a minor key, wound down unevenly. danger thins it out and drops a drone under it.
  music(danger) {
    const c = this.c; if (!c || c.state !== 'running') return; this.dr.gain.setTargetAtTime(danger ? .55 : .10, c.currentTime, 1.4);
    const M = [69, 0, 72, 76, 75, 0, 72, 0, 69, 68, 0, 71, 74, 0, 71, 65, 0, 69, 72, 71, 0, 68, 0, 64, 69, 0, 76, 77, 76, 0, 74, 72, 0, 71, 0, 68, 65, 69, 0, 68, 71, 0, 69, 0, 0, 0, 0, 0], B = [45, 45, 40, 40, 41, 40, 45, 45, 38, 40, 41, 40, 45, 45, 45, 45];
    while (this.next < c.currentTime + .3) { const i = this.step % 48, bar = Math.floor(this.step / 3) % 16, hz = n => 440 * 2 ** ((n - 69) / 12), slow = .335 + .018 * Math.sin(this.step * .21) + (i > 44 ? .07 : 0); const t = Math.max(this.next, c.currentTime + .01);
      if (!danger) { if (M[i] && Math.random() > .04) this.pluck(hz(M[i] + 12), t, .085); if (i % 3 === 0) this.pluck(hz(B[bar] + 12), t, .07, this.m, 2.4); else if (this.step % 96 > 47) this.pluck(hz(B[bar] + 24 + (i % 3 === 1 ? 3 : 7)), t, .03); }
      else if (i % 6 === 0) { this.pluck(hz([81, 80, 77, 80][i / 6 % 4]), t, .05, this.m, 2.6); }
      this.next = t + slow * (danger ? 1.12 : 1); this.step++; }
  }
  noise(t, d, f, q, g, type = 'bandpass', f2) { const c = this.c; if (!c) return; const s = c.createBufferSource(); s.buffer = this.nb; s.playbackRate.value = 1; const b = c.createBiquadFilter(); b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; const e = c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + Math.min(.02, d * .2)); e.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(b).connect(e).connect(this.fx); s.start(t, Math.random() * 2, d + .05); }
  // wet thumb round a plate: stick-slip, so a wobbling squeak that rises and catches
  squeak(near = 1) { const c = this.c; if (!c) return; const t = c.currentTime, g = [0, .035, .07, .12][near]; for (let k = 0; k < 2; k++) { const s = t + k * .85, o = c.createOscillator(), a = c.createOscillator(), ag = c.createGain(), e = c.createGain(), f = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(520 + k * 60, s); o.frequency.linearRampToValueAtTime(900 + k * 90, s + .38); o.frequency.linearRampToValueAtTime(690, s + .62); a.frequency.value = 37; ag.gain.value = 95; a.connect(ag).connect(o.frequency); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 3.2; e.gain.setValueAtTime(0, s); e.gain.linearRampToValueAtTime(g, s + .08); e.gain.setValueAtTime(g * .8, s + .45); e.gain.linearRampToValueAtTime(0, s + .66); o.connect(f).connect(e).connect(this.fx); o.start(s); a.start(s); o.stop(s + .7); a.stop(s + .7); } }
  creak(dn) { const c = this.c; if (!c) return; const t = c.currentTime; for (let i = 0; i < 26; i++) { const q = t + i * .045 + Math.random() * .02; this.noise(q, .05, (dn ? 420 : 300) + i * (dn ? -7 : 9) + Math.random() * 60, 14, .55); } }
  foot() { const c = this.c; if (!c) return; const t = c.currentTime; this.noise(t, .09, 190 + Math.random() * 70, 1.2, .55, 'lowpass'); this.noise(t + .012, .05, 1500, 1, .05); }
  glide() { const c = this.c; if (c) this.noise(c.currentTime, .5, 900, .6, .10, 'bandpass', 500); }
  match() { const c = this.c; if (!c) return; this.noise(c.currentTime, .6, 2600, .5, .5, 'bandpass', 700); this.pluck(880, c.currentTime + .25, .05, this.fx); }
  squelch() { const c = this.c; if (c) this.noise(c.currentTime, .22, 300 + Math.random() * 300, 5, .8, 'bandpass', 900); }
  clink() { const c = this.c; if (!c) return; for (let i = 0; i < 4; i++) this.pluck(1500 + i * 330, c.currentTime + i * .07, .05, this.fx, .6); }
  clunk() { const c = this.c; if (!c) return; for (const d of [0, .22]) { this.noise(c.currentTime + d, .16, 220, 3, 1.1); this.pluck(196, c.currentTime + d, .10, this.fx, .9); } }
  sting() { const c = this.c; if (!c) return; const t = c.currentTime; for (const n of [440, 466, 622, 659, 932]) { const o = c.createOscillator(), e = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(n * .97, t); o.frequency.linearRampToValueAtTime(n * 1.03, t + 1.2); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(.09, t + .03); e.gain.exponentialRampToValueAtTime(.0001, t + 1.7); o.connect(e).connect(this.fx); o.start(t); o.stop(t + 1.8); } }
  heart() { const c = this.c; if (!c) return; for (const d of [0, .2]) { const o = c.createOscillator(), e = c.createGain(), t = c.currentTime + d; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(38, t + .14); e.gain.setValueAtTime(d ? .30 : .42, t); e.gain.exponentialRampToValueAtTime(.001, t + .18); o.connect(e).connect(this.fx); o.start(t); o.stop(t + .2); } }
}
