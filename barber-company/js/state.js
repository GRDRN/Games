// Shared state and small helpers.
export const G = { atlas: null, img: {}, W: 1280, H: 720, hero: null, foes: [], bodies: [], gibs: [], shots: [], items: [], objs: [], fires: [], cam: 0, zoom: 1, zx: 0, zy: 0, t: 0, freeze: 0, slow: 0, slowK: 1, shake: 0, run: null, stage: null, play: false, cine: 0 };
export const TOP = 512, BOT = 690, K = 1 / 1.1; // K: sprite pixels to world units
export const R = Math.random, rnd = (a, b) => a + (b - a) * R(), clamp = (v, a, b) => v < a ? a : v > b ? b : v, pick = a => a[Math.floor(R() * a.length)];
let timers = [];
export const later = (t, fn) => timers.push({ t, fn });
export const clearTimers = () => { timers = []; };
export function stepTimers(dt) { for (const t of timers) t.t -= dt; const due = timers.filter(t => t.t <= 0); if (due.length) { timers = timers.filter(t => t.t > 0); for (const t of due) t.fn(); } }
export function frameOf(art, an, i) { const A = G.atlas[art], a = A.an[an]; return A.f[a[0] + clamp(i, 0, a[1] - 1)]; }
export const has = (art, an) => !!G.atlas[art].an[an];
