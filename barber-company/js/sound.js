// Recorded voices, gore and music, with a few synthesised ticks on top.
let ac, out, sG, mG, vG, nb; const buf = {}, wait = {}; export const snd = { on: true, music: true };
export function wake() {
  if (!ac) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
    sG = ac.createGain(); sG.gain.value = .62; sG.connect(out); vG = ac.createGain(); vG.gain.value = 1.15; vG.connect(out); mG = ac.createGain(); mG.gain.value = snd.music ? .30 : 0; mG.connect(out);
    nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    for (const n of SAMPLES) load(n); if (want) music(want, true); }
  if (ac.state === 'suspended') ac.resume().catch(() => {});
}
function load(n) { return wait[n] || (wait[n] = fetch('snd/' + n + '.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { buf[n] = b; return b; }).catch(() => { delete wait[n]; })); }
const SAMPLES = ['slice', 'chop', 'crunch', 'rip', 'pop', 'gush', 'pistol', 'shotgun', 'smg', 'boom', 'flame', 'saw', 'scream1', 'scream2', 'scream3', 'splat'].map(n => 's_' + n);
function play(n, vol = 1, rate = 1, dest) { if (!ac || !snd.on) return null; const b = buf[n]; if (!b) { return null; } const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g); g.connect(dest || sG); s.start(); return s; }
function tone(f0, f1, dur, type = 'square', vol = .3, at = 0) { const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(sG); o.start(t); o.stop(t + dur + .02); }
function noise(dur, f0, f1, vol = .4, q = 1, at = 0) { const t = ac.currentTime + at, s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; fl.type = 'bandpass'; fl.Q.value = q; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(fl); fl.connect(g); g.connect(sG); s.start(t, Math.random()); s.stop(t + dur + .02); }
const r = () => .9 + Math.random() * .22;
const S = {
  swing: () => noise(.13, 900, 2600, .26, 1.4), heavy: () => noise(.26, 400, 2200, .45, 1.2), jump: () => noise(.1, 500, 1200, .2), land: () => noise(.09, 320, 90, .5), step: () => noise(.05, 500, 200, .12),
  slash: () => { play('s_slice', .8, r()); }, chop: () => play('s_chop', .95, r()), blunt: () => { play('s_crunch', .8, r()); tone(150, 45, .14, 'square', .2); }, hit: () => { noise(.09, 2000, 400, .6, .8); tone(180, 55, .12, 'square', .3); },
  rip: () => play('s_rip', 1.2, r()), pop: () => play('s_pop', 1.1, r()), gush: () => play('s_gush', .7, r()), splat: () => play('s_splat', .5, r()),
  pistol: () => play('s_pistol', .8, r()), shotgun: () => play('s_shotgun', 1), smg: () => play('s_smg', .5, r()), boom: () => { play('s_boom', 1.2, r()); tone(90, 26, .6, 'sine', .8); }, flame: () => play('s_flame', .7, r()), saw: () => play('s_saw', .55, r()),
  scream: () => play('s_scream' + (1 + Math.floor(Math.random() * 3)), .7, r()), ping: () => { tone(1700, 1200, .1, 'square', .1); noise(.05, 5000, 3000, .3, 2); }, smash: () => { noise(.2, 1400, 200, .8, .8); noise(.12, 3000, 700, .4, 2, .05); },
  coin: () => { tone(1320, 1320, .06, 'square', .11); tone(1980, 1980, .16, 'square', .11, .06); }, pick: () => { tone(660, 660, .07, 'square', .13); tone(990, 990, .1, 'square', .13, .07); }, heal: () => [523, 659, 784].forEach((f, i) => tone(f, f, .22, 'triangle', .22, i * .06)),
  fury: () => { [196, 294, 392, 587].forEach((f, i) => tone(f, f * 1.01, .4, 'sawtooth', .16, i * .05)); noise(.5, 400, 3000, .5); }, daze: () => { tone(880, 860, .5, 'triangle', .2); tone(1320, 1290, .5, 'triangle', .12, .04); }, click: () => { tone(300, 200, .04, 'square', .15); },
  ui: () => { noise(.03, 5000, 7000, .25, 3); noise(.03, 4000, 6000, .25, 3, .07); }, no: () => tone(170, 130, .14, 'square', .16), go: () => { tone(784, 784, .09, 'square', .13); tone(1047, 1047, .16, 'square', .13, .1); }, aim: () => tone(1100, 1500, .1, 'square', .05),
};
const last = {}; export function sfx(n) { if (!snd.on || !ac || !S[n]) return; const t = ac.currentTime; if (last[n] && t - last[n] < .045) return; last[n] = t; S[n](); }
// one voice at a time; louder lines (pri) cut in on quieter ones
let talk = null, talkP = 0; export async function voice(n, pri = 1) { if (!ac || !snd.on) return; if (talk && talkP >= pri) return; const b = buf['v_' + n] || await load('v_' + n); if (!b || (talk && talkP >= pri)) return; if (talk) { try { talk.stop(); } catch (e) { } } const s = play('v_' + n, 1, 1, vG); if (!s) return; talk = s; talkP = pri; s.onended = () => { if (talk === s) { talk = null; talkP = 0; } }; }
export const warm = l => { if (ac) for (const n of l) load('v_' + n); };
let want = null, cur = null, curN = ''; export async function music(n, force) { want = n; if (!ac || (curN === n && !force)) return; curN = n; const old = cur; cur = null; if (old) { const g = old.g; g.gain.setTargetAtTime(0, ac.currentTime, .25); setTimeout(() => { try { old.s.stop(); } catch (e) { } }, 1200); } const b = buf[n] || await load(n); if (!b || curN !== n) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .05; s.loopEnd = b.duration - .1; g.gain.value = 1; s.connect(g); g.connect(mG); s.start(); cur = { s, g }; }
export function setMusic(on) { snd.music = on; if (mG) mG.gain.value = on ? .30 : 0; }
export function hush(on) { if (ac) on ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); }
