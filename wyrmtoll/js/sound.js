// All sound is synthesised here; there are no audio files.
let ac, out, mus, sfxG, nb; export const snd = { on: true, music: true };
export function wake() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    sfxG = ac.createGain(); sfxG.gain.value = .5; sfxG.connect(out); mus = ac.createGain(); mus.gain.value = .17; mus.connect(out);
    nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
function tone(f0, f1, dur, type = 'square', vol = .3, at = 0, dest) { if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(dest || sfxG); o.start(t); o.stop(t + dur + .02); }
function noise(dur, f0, f1, vol = .4, q = 1, type = 'bandpass', at = 0, dest) { if (!ac) return; const t = ac.currentTime + at, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(fl); fl.connect(g); g.connect(dest || sfxG); s.start(t, Math.random()); s.stop(t + dur + .02); }
function bell(f, vol = .3, dur = 2.4, at = 0) { [[1, 1], [2.0, .6], [2.4, .45], [3.0, .3], [4.5, .2], [.5, .5]].forEach(([m, v]) => tone(f * m, f * m * .998, dur / (.6 + m * .4), 'sine', vol * v, at)); }
const S = {
  swing: () => noise(.13, 900, 2600, .22, 1.4), heavy: () => noise(.24, 400, 2200, .4, 1.2),
  hit: () => { noise(.09, 2200, 500, .6, .8); tone(190, 60, .12, 'square', .3); }, slash: () => { noise(.12, 5200, 900, .5, .9); tone(260, 80, .1, 'sawtooth', .22); },
  big: () => { noise(.22, 1300, 120, .9, .7); tone(130, 34, .32, 'square', .5); }, block: () => { tone(1500, 1100, .12, 'square', .14); tone(2350, 1900, .18, 'triangle', .22); noise(.05, 5000, 3000, .4, 2); },
  parry: () => { tone(1800, 2600, .3, 'triangle', .3); bell(1240, .2, .8); }, jump: () => tone(210, 430, .13, 'triangle', .22), land: () => noise(.08, 320, 90, .4, 1), hurt: () => { tone(240, 120, .16, 'sawtooth', .22); noise(.1, 800, 300, .4); },
  die: () => { tone(300, 50, .42, 'sawtooth', .22); noise(.3, 600, 90, .3); }, coin: () => { tone(1320, 1320, .06, 'square', .12); tone(1980, 1980, .16, 'square', .12, .06); }, pick: () => { tone(660, 660, .07, 'square', .15); tone(990, 990, .07, 'square', .15, .07); tone(1320, 1320, .16, 'square', .15, .14); },
  heal: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .26, 'triangle', .2, i * .06)), level: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, f, .3, 'square', .14, i * .08)), fire: () => { noise(.5, 500, 1700, .5, .6); tone(120, 60, .4, 'sawtooth', .18); },
  boom: () => { noise(.6, 900, 60, 1, .5, 'lowpass'); tone(110, 26, .6, 'sine', .8); }, ice: () => { [2100, 2700, 3400, 1700].forEach((f, i) => tone(f, f * .8, .22, 'triangle', .13, i * .03)); noise(.2, 7000, 3000, .25, 3); }, bolt: () => { noise(.34, 6000, 300, .8, .5); tone(900, 60, .24, 'sawtooth', .3); },
  cast: () => { tone(300, 1200, .3, 'triangle', .2); tone(450, 1800, .3, 'sine', .15, .04); }, swap: () => { tone(900, 1300, .06, 'square', .12); noise(.06, 4000, 6000, .2, 4); }, arrow: () => noise(.16, 3200, 900, .35, 3), smash: () => { noise(.2, 1400, 200, .7, .8); noise(.12, 3000, 700, .4, 2, 'bandpass', .05); },
  bell: () => bell(196, .5, 3.4), ding: () => bell(520, .28, 1.4), roar: () => { for (let i = 0; i < 4; i++) { tone(95 + i * 13, 38 + i * 4, 1.5, 'sawtooth', .26); } noise(1.5, 700, 160, .9, .6); }, growl: () => { tone(110, 70, .3, 'sawtooth', .2); noise(.3, 400, 200, .3); }, wheel: () => tone(500, 760, .08, 'triangle', .15), ui: () => tone(700, 880, .05, 'square', .09), no: () => tone(170, 130, .14, 'square', .14), go: () => { tone(880, 880, .09, 'square', .13); tone(1175, 1175, .16, 'square', .13, .1); },
};
const last = {}; export function sfx(n) { if (!snd.on || !ac || !S[n]) return; const t = ac.currentTime; if (last[n] && t - last[n] < .035) return; last[n] = t; S[n](); }
// music: patterns in scale steps, sixteen to a bar. Minor with a lowered second, for bells and dread.
const N = (root, sc, d) => { const o = Math.floor(d / 7), i = ((d % 7) + 7) % 7; return root * 2 ** (o + sc[i] / 12); }; const DOR = [0, 2, 3, 5, 7, 9, 10], PHR = [0, 1, 3, 5, 7, 8, 10], MIN = [0, 2, 3, 5, 7, 8, 10];
const _ = null, TR = {
  march: { bpm: 122, root: 146.8, sc: MIN, bass: [0, 0, 5, 6, 0, 0, 3, 4], lead: [[0, _, _, 2, 4, _, 4, _, 5, _, 4, _, 2, _, 1, _], [0, _, _, 2, 4, _, 7, _, 6, _, 5, _, 4, _, _, _], [9, _, _, 8, 7, _, 5, _, 7, _, 5, _, 4, _, 2, _], [1, _, _, 2, 4, _, 2, _, 0, _, _, _, _, _, _, _]], drum: 'x..xs..xx.x.s..x' },
  wood: { bpm: 100, root: 130.8, sc: DOR, bass: [0, 6, 5, 4, 0, 3, 4, 4], lead: [[4, _, _, _, 6, _, 7, _, _, _, 6, _, 4, _, _, _], [3, _, _, _, 4, _, 2, _, _, _, _, _, 0, _, 1, _], [2, _, _, _, 4, _, 6, _, _, _, 8, _, 7, _, _, _], [6, _, 4, _, 3, _, 1, _, 0, _, _, _, _, _, _, _]], drum: 'x.....x.s..x..x.' },
  crypt: { bpm: 92, root: 110, sc: PHR, bass: [0, 0, 1, 1, 0, 0, 5, 4], lead: [[0, _, _, _, 4, _, _, _, 5, _, _, 4, _, _, _, _], [1, _, _, _, 0, _, _, _, _, _, _, _, 3, _, 1, _], [7, _, _, _, 5, _, _, _, 4, _, _, 5, _, _, _, _], [3, _, _, _, 1, _, _, _, 0, _, _, _, _, _, _, _]], drum: 'x.......s.....x.' },
  forge: { bpm: 132, root: 123.5, sc: PHR, bass: [0, 0, 1, 0, 0, 0, 5, 4], lead: [[0, _, 0, 3, _, 1, 0, _, 4, _, 3, _, 1, _, 0, _], [0, _, 0, 3, _, 4, 5, _, 4, _, 3, _, 4, _, _, _], [7, _, 7, 8, _, 7, 5, _, 4, _, 5, _, 4, _, 3, _], [1, _, 1, 3, _, 1, 0, _, _, _, _, _, 1, _, 3, _]], drum: 'x.x.s.x.x.xxs.xs' },
  boss: { bpm: 148, root: 130.8, sc: PHR, bass: [0, 0, 0, 1, 0, 0, 5, 6], lead: [[7, _, 5, 4, _, 5, 4, _, 3, _, 4, 3, 1, _, 0, _], [0, 1, 3, 4, _, 4, 5, _, 4, _, _, _, 3, _, 1, _], [7, _, 8, 7, _, 5, 7, _, 10, _, 8, _, 7, _, 5, _], [4, _, 5, 4, 3, _, 1, _, 0, _, _, _, 0, 1, 3, 4]], drum: 'x.xxs.x.xx.xs.xx' },
  camp: { bpm: 80, root: 146.8, sc: DOR, bass: [0, 3, 6, 4], lead: [[4, _, _, _, 7, _, _, _, 6, _, 4, _, 3, _, _, _], [2, _, _, _, 3, _, 4, _, _, _, _, _, _, _, _, _], [1, _, _, _, 3, _, _, _, 6, _, 5, _, 4, _, _, _], [2, _, 1, _, 0, _, _, _, _, _, _, _, _, _, _, _]], drum: '' },
};
let cur = null, step = 0, next = 0, tm;
export function music(n) { if (cur === n) return; cur = n; step = 0; if (ac) next = ac.currentTime + .1; if (!tm) tm = setInterval(tick, 60); }
function tick() { if (!ac || !cur || !snd.music || ac.state !== 'running') { if (ac) next = ac.currentTime + .1; return; } const T = TR[cur], dt = 15 / T.bpm; if (next < ac.currentTime - .5) next = ac.currentTime + .05;
  while (next < ac.currentTime + .22) { const at = next - ac.currentTime, bar = Math.floor(step / 16), s = step % 16, b = T.bass[bar % T.bass.length], soft = cur === 'camp';
    if (soft ? s % 4 === 0 : s % 2 === 0) { const f = N(T.root / 2, T.sc, b + (s % 8 === 6 ? 4 : 0)); tone(f, f, dt * 1.8, soft ? 'triangle' : 'sawtooth', soft ? .5 : .30, at, mus); }
    const d = T.lead[bar % T.lead.length][s]; if (d !== null && (bar % 16 < 12 || soft)) { const f = N(T.root * 2, T.sc, d); tone(f, f * .999, dt * 3.4, soft ? 'triangle' : 'square', soft ? .5 : .26, at, mus); tone(f * 1.004, f, dt * 3, 'triangle', .28, at, mus); if (bar % 8 > 3) { const h = N(T.root * 2, T.sc, d + 2); tone(h, h, dt * 2.4, 'triangle', .22, at, mus); } }
    if (s === 0 && bar % 4 === 0 && ac) { [1, 2.4, 3].forEach((m, i) => tone(T.root * m, T.root * m, 2, 'sine', .22 / (i + 1), at, mus)); }
    const c = T.drum[s]; if (c === 'x') { tone(120, 40, .16, 'sine', 1.0, at, mus); } if (c === 's') noise(.13, 1900, 900, .8, .7, 'bandpass', at, mus); if (T.drum && s % 4 === 2) noise(.03, 8000, 7000, .3, 2, 'highpass', at, mus);
    step++; next += dt; } }
