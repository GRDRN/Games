// Who is speaking: plays a line's recording, moves the right mouth, shows the words.
import { opt } from './gfx.js';
import { snd } from './audio.js';
import { clamp } from './areas.js';
let D = null, q = [], cur = []; export const talk = { cap: null, clock: 0 };
export const loadTalk = () => fetch('s/lines.json').then(r => r.json()).then(j => D = j);
const file = id => D.copy[id] || id; export const dur = id => D.env[file(id)][0], text = id => D.text[id]?.[1];
const NAME = { tess: 'Tess', odell: 'Odell', mayday: 'Radio', caller: '' };
// some of these are spoken in the scene and some come out of the little radio
export function say(id, o = {}) { const f = file(id), who = D.text[id][0], h = snd.play(f, { v: (o.v ?? 1) * opt.voice, at: o.at, ref: 4 }), c = { id, who, f, t: 0, d: D.env[f][0], h, e: D.env[f][1] }; cur = cur.filter(x => x.who !== who); cur.push(c); const n = who === 'caller' ? (/^forest-0[24]|^swamp|station-02/.test(id) ? 'Odell' : '???') : NAME[who]; talk.cap?.(n, text(id), c.d + .7, who); return c.d; }
export const mouth = who => { const c = cur.find(x => x.who === who); if (!c) return 0; const i = c.t * 25, a = c.e.charCodeAt(i | 0) - 48, b = c.e.charCodeAt((i | 0) + 1) - 48; return clamp(((a || 0) + ((b || 0) - (a || 0)) * (i % 1)) / 9 * 1.15); };
export const later = (...a) => { for (const x of a) q.push(typeof x === 'string' ? { id: x } : x); };
export const hush = () => { q = []; for (const c of cur) c.h?.stop(.08); cur = []; talk.cap?.('', '', 0); };
export const busy = () => cur.length > 0 || q.length > 0;
let gap = 0, wait = null; export function talkTick(dt) { for (const c of cur) c.t += dt; cur = cur.filter(c => c.t < c.d); if (!cur.length && q.length) { gap += dt; if (gap > (q[0].gap ?? .38)) { gap = 0; const x = q.shift(); say(x.id, x); x.on?.(); } } }
