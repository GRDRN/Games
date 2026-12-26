// Sound: one packed effects file, streamed music and ambience.
let ac, master, mus, sfx, bufs = {}, raw = null, cur = null, amb = null, want = [null, null]; export const vol = { m: .7, s: .9 };
export async function load() { try { raw = await (await fetch('a/snd.json')).json(); } catch (e) { raw = {}; } if (ac) decode(); }
export function unlock() { if (ac) { if (ac.state !== 'running') ac.resume(); return; } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); master = ac.createDynamicsCompressor(); master.connect(ac.destination); mus = ac.createGain(); sfx = ac.createGain(); mus.connect(master); sfx.connect(master); setVol(); if (raw) decode(); music(...want); }
export function setVol() { if (!ac) return; mus.gain.value = vol.m * .8; sfx.gain.value = vol.s; }
async function decode() { for (const k in raw) { const b = atob(raw[k]), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); try { ac.decodeAudioData(a.buffer).then(q => { bufs[k] = q; }); } catch (e) { } } raw = {}; }
const V = {}, last = {}; export const log = [];
export function play(n, v = 1, rate = 1, pan = 0) {
  log.push(n); if (log.length > 60) log.shift(); if (!ac || document.hidden) return; let k = n; if (!bufs[k]) { V[n] = ((V[n] || 0) + 1 + (Math.random() * 2 | 0)) % 3; for (let i = 0; i < 3 && !bufs[k]; i++) k = n + (1 + (V[n] + i) % 3); } const b = bufs[k]; if (!b) return; const t = ac.currentTime; if (last[n] && t - last[n] < .045) return; last[n] = t;
  const s = ac.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (n[0] === 'v' && n[1] === '_' ? 1 : .93 + Math.random() * .14); const g = ac.createGain(); g.gain.value = v; s.connect(g); if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = Math.max(-.7, Math.min(.7, pan)); g.connect(p); p.connect(sfx); } else g.connect(sfx); s.start(); return s;
}
const fade = (o, to) => { if (!o) return; const e = o; const a = e.volume; let i = 0; const t = setInterval(() => { i++; e.volume = Math.max(0, Math.min(1, a + (to - a) * i / 12)); if (i >= 12) { clearInterval(t); if (!to) e.pause(); } }, 50); };
export function music(m, a) { want = [m, a]; if (!ac) return; const mk = (n, v) => { const e = new Audio('a/m/' + n + '.mp3'); e.loop = true; e.volume = 0; e.n = n; e.play().then(() => fade(e, v)).catch(() => { }); return e; }; if (!cur || cur.n !== m) { fade(cur, 0); cur = m ? mk(m, vol.m * .75) : null; } if (!amb || amb.n !== a) { fade(amb, 0); amb = a ? mk(a, vol.s * .5) : null; } }
export function musVol() { if (cur) cur.volume = vol.m * .75; if (amb) amb.volume = vol.s * .5; setVol(); }
export function pauseAll(p) { for (const e of [cur, amb]) if (e) p ? e.pause() : e.play().catch(() => { }); }
