// The island in eight small places. Nothing here draws: it is the shape of the ground, what blocks you, what hides you,
// what happens where. x is to the left when you face the way forward (z). The rules (sim.js) and the picture (world.js) both read it.
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, hyp = Math.hypot, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export function seeded(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const roll = (x, z) => Math.sin(x * .13 + 1.3) * .35 + Math.cos(z * .11 - .4) * .3 + Math.sin(x * .41 + z * .29) * .12 + Math.sin(x * .9) * Math.cos(z * .83) * .035;

// where a point sits against the path: d sideways distance, w how wide the way is there, s how far along
export function along(P, x, z) { let b = 1e9, w = 0, s = 0, S = 0; for (let i = 0; i < P.length - 1; i++) { const [ax, az, aw] = P[i], [bx, bz, bw] = P[i + 1], ux = bx - ax, uz = bz - az, L = hyp(ux, uz), t = clamp(((x - ax) * ux + (z - az) * uz) / (L * L)), d = hyp(x - ax - ux * t, z - az - uz * t); if (d < b) { b = d; w = lerp(aw, bw, t); s = S + L * t; } S += L; } return { d: b, w, s, L: S }; }
export function atPath(P, s) { for (let i = 0; i < P.length - 1; i++) { const [ax, az] = P[i], [bx, bz] = P[i + 1], L = hyp(bx - ax, bz - az); if (s <= L || i === P.length - 2) { const t = s / L; return { x: lerp(ax, bx, t), z: lerp(az, bz, t), yaw: Math.atan2(bx - ax, bz - az) }; } s -= L; } }

function area(o) {
  const A = { trees: [], rocks: [], solids: [], cover: [], items: [], trig: [], foes: [], steps: [], plants: [], water: null, ...o }, P = A.path; A.R = seeded(o.seed || 7); if (P) { const xs = P.map(p => p[0]), zs = P.map(p => p[1]), m = A.margin ?? 34; A.box = [Math.min(...xs) - m, Math.min(...zs) - (A.back ?? m), Math.max(...xs) + m, Math.max(...zs) + (A.ahead ?? m)]; A.along = (x, z) => along(P, x, z); }
  return A;
}
// scatter things in a band beside the way
function band(A, n, d0, d1, f) { const R = A.R, P = A.path, L = along(P, P.at(-1)[0], P.at(-1)[1]).L; for (let i = 0; i < n; i++) { const c = atPath(P, R() * (L + 24) - 12), side = R() < .5 ? 1 : -1, d = d0 + R() * (d1 - d0), w = along(P, c.x, c.z).w, x = c.x + Math.cos(c.yaw) * side * (w + d), z = c.z - Math.sin(c.yaw) * side * (w + d), q = along(P, x, z); if (q.d < q.w + d0 - .01) continue; f(x, z, q.d - q.w, R); } }
const TR = { whiteoak: .46, redoak: .44, pine: .36, beech: .16, maple: .16, holly: .12, cedar: .14, dead: .42, tfern: .24 };
function tree(A, k, x, z, s, o = {}) { const r = TR[k] * s; if (!o.free) { for (const t of A.trees) if (hyp(t.x - x, t.z - z) < (t.r + r) * (o.gap ?? 2.4)) return null; for (const b of A.keep || []) if (hyp(b[0] - x, b[1] - z) < b[2] + r) return null; } const t = { k, v: A.R() * 7 | 0, x, z, s, r, yaw: A.R() * 6.283, h: 9 }; A.trees.push(t); A.solids.push(t); return t; }
function rock(A, x, z, s, o = {}) { for (const b of A.keep || []) if (hyp(b[0] - x, b[1] - z) < b[2] + s * .7) return; const t = { x, z, s, v: A.R() * 3 | 0, yaw: o.yaw ?? A.R() * 6.283, sy: o.sy || 1, sink: o.sink ?? .2, r: s * .78, h: s * .75 * (o.sy || 1) }; A.rocks.push(t); if (s > .5 && !o.soft) A.solids.push(t); return t; }
const box = (A, x, z, hx, hz, h = 3, a = 0, o = {}) => { const b = { x, z, hx, hz, h, a, ...o }; A.solids.push(b); return b; };

// what stands beyond the part you can walk: wooded hills and headlands, and the forest behind the forest. Nothing here blocks or hides anyone.
const lump = (x, z, s) => Math.sin(x * .061 + s) * .5 + Math.cos(z * .073 - s * 1.7) * .5 + Math.sin(x * .17 + z * .13 + s * 2.3) * .28 + Math.sin(x * .41 - z * .37 + s) * .12;
export function hillY(h, x, z) { const d = hyp((x - h.x) / h.rx, (z - h.z) / h.rz) + lump(x, z, h.s) * .13; return -4 + (h.h + 4) * (h.soft ? 1 - smooth(0, 1, d) : (1 - smooth(.66, .98, d)) * (1 - .32 * smooth(0, .8, d))) + lump(x * 2, z * 2, h.s) * h.h * .05; }
function hill(A, h, n, kinds, s0 = .8) { (A.hills ??= []).push(h); A.beyond ??= []; const R = seeded(h.s * 97 + 5), top = h.soft ? .9 : .74; for (let i = 0; i < n; i++) { const a = R() * 6.283, d = Math.sqrt(R()) * top, x = h.x + Math.sin(a) * d * h.rx, z = h.z + Math.cos(a) * d * h.rz, y = hillY(h, x, z); if (y < 1.5) continue; A.beyond.push({ k: kinds[R() * kinds.length | 0], v: R() * 6 | 0, x, z, y: y - .3, s: s0 + R() * .5, yaw: R() * 6.283 }); } }
function woods(A, n, ok, kinds, gap = 3, s0 = .8) { A.beyond ??= []; const R = seeded(A.seed * 31 + 1), [x0, z0, x1, z1] = A.box, L = [...A.trees], put = []; for (let i = 0; i < n * 6 && put.length < n; i++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (!ok(x, z) || put.some(t => hyp(t.x - x, t.z - z) < gap) || L.some(t => hyp(t.x - x, t.z - z) < gap)) continue; const t = { k: kinds[R() * kinds.length | 0], v: R() * 6 | 0, x, z, s: s0 + R() * .5, yaw: R() * 6.283 }; put.push(t); A.beyond.push(t); } }

const make = {};

// ------------------------------------------------------------------ the storm, and the end at sea: only for the film parts
make.open = () => area({ id: 'open', film: true, water: { y: 0, sea: true, big: 1.6 }, ground: () => -9, look: { el: .9, yaw: .6, sc: [.35, .5, .8], si: .5, sky: [.10, .15, .24], gnd: [.02, .03, .05], hi: 1.25, fog: [.034, .050, .070], sf: [.02, .03, .05], dens: .026, top: [.014, .021, .034], stars: 0, expo: 1.65, ray: 0, shade: [.80, .95, 1.18], light: [1.05, 1, .92], sat: .9, wind: 1.6, wet: 1, bloom: .24, cl: .9 } });
make.dawn = () => area({ id: 'dawn', film: true, water: { y: 0, sea: true, big: .5 }, ground: (x, z) => -9, look: { el: .085, yaw: .35, sc: [1, .62, .36], si: 2.6, sky: [.42, .43, .50], gnd: [.16, .14, .13], hi: 1.1, fog: [.33, .285, .275], sf: [.90, .44, .18], dens: .0082, top: [.155, .175, .235], stars: .1, expo: 1.05, ray: 0, shade: [.86, .96, 1.12], light: [1.06, 1, .92], wind: .5, bloom: .2, clr: 14, cap: .92, cl: .6 } });

// ------------------------------------------------------------------ 1. the beach at first grey light
make.beach = () => {
  const path = [[0, -4, 7], [0, 12, 8], [-3, 30, 7], [-1, 48, 6.5], [-8, 66, 5], [-20, 80, 3.6], [-30, 98, 3]];
  const A = area({ id: 'beach', name: 'Marigold Beach', seed: 21, path, margin: 46, water: { y: 0, sea: true, big: .45 }, start: { x: .4, z: 1, yaw: .15 }, surf: 'sand',
    ground(x, z) { const q = along(path, x, z), shore = 9 + Math.sin(z * .07) * 2.2 + Math.max(0, z - 60) * .35 - (z > 58 ? (z - 58) * .5 : 0), sea = smooth(shore - 7, shore + 26, x); let h = .75 + roll(x, z) * .55 - sea * 4.6; h += smooth(0, 14, q.d - q.w) * (1 - smooth(-2, 6, x - shore + 8)) * (3.4 + Math.sin(z * .2) * .8); h += smooth(58, 98, z) * 2.4; return h; },
    look: { el: .22, yaw: 1.05, sc: [1, .80, .60], si: 3.1, sky: [.40, .54, .70], gnd: [.20, .18, .16], hi: 1.0, fog: [.160, .222, .275], sf: [.23, .135, .072], dens: .0080, low: .7, clr: 18, cap: .90, halo: 15, cl: .62, top: [.085, .155, .25], expo: 1.04, ray: .075, shade: [.88, .98, 1.10], light: [1.03, 1, .95], sat: 1.04, wind: .7, wet: .6 } });
  A.keep = [[0, 2, 5], [0, 19, 4], [-3, 30, 3], [-1, 46, 4]];
  band(A, 70, 5, 24, (x, z, d, R) => { if (x > 3 && z < 70) return; tree(A, R() < .55 ? 'tfern' : 'pine', x, z, R() < .3 ? 1.25 : .8 + R() * .5); });
  band(A, 34, .4, 8, (x, z, d, R) => rock(A, x, z, .4 + R() * R() * 2.6)); for (let i = 0; i < 9; i++) rock(A, 16 + A.R() * 16, -20 + i * 11 + A.R() * 6, 1.4 + A.R() * 2.6, { sink: .3 });
  woods(A, 230, (x, z) => { const q = along(path, x, z); return q.d - q.w > 9 && (x < -10 || z > 100 && x < 6 && q.d > 14); }, ['pine', 'pine', 'whiteoak', 'tfern', 'maple'], 3.2);
  hill(A, { x: 52, z: 196, rx: 66, rz: 34, h: 24, s: 3 }, 130, ['pine', 'pine', 'whiteoak']); hill(A, { x: -66, z: 190, rx: 80, rz: 46, h: 40, s: 5, soft: 1 }, 170, ['pine', 'whiteoak', 'pine', 'maple']); hill(A, { x: -118, z: 60, rx: 60, rz: 90, h: 46, s: 8, soft: 1 }, 190, ['pine', 'whiteoak', 'maple']);
  A.lens = [[-3.4, 77, 3.4], [-2, 81, 3.2], [.5, 85, 3.4], [2.5, 89, 3.4], [-13, 66, 2.4], [-11, 68, 2.4]]; // the film cameras need a clear view of the herd
  A.stacks = [[74, 92, 9, 15, 1], [60, 118, 6, 10, 2], [92, 128, 10, 20, .4], [104, 70, 5, 7, 2.6], [58, 60, 3.2, 3.4, 4], [112, 150, 9, 12, 5]];
  box(A, -7.4, 19, 6.2, .5, 3.2, .06); box(A, 7.6, 18.6, 6, .5, 3, -.05); A.duck = { x: .1, z: 18.8, hx: 1.6, hz: .55, a: 0, low: 1, h: 3 }; A.solids.push(A.duck);
  box(A, 3.4, 33, .8, .6, 1.1, .4); box(A, -6.2, 41, .7, .7, 1.2, .2); box(A, -5, 6, 1.1, .6, .9, .9);
  A.items = [{ id: 'stones', kind: 'stone', x: -2.4, z: 28, r: 1.8, label: 'Take stones', n: 5 }, { id: 'note-1', kind: 'note', x: -21.6, z: 79, r: 2, label: 'Read the note' }];
  A.flock = { x: -5, z: 60, r: 6 }; A.gate = [{ id: 'flock', x: -6.2, z: 62.4, hx: 7, hz: .4, a: -.42, h: 2, ghost: 1 }];
  A.steps = [
    { id: 'walk', text: 'Get off the beach', tip: 'move', mark: [0, 15], done: S => S.near(0, 14, 5) },
    { id: 'duck', text: 'Get past the wreckage', tip: 'duck', mark: [.1, 19], done: S => S.p.z > 20.6, cp: 1 },
    { id: 'stones', text: 'Pick up something to throw', tip: 'stone', mark: [-2.4, 28], done: S => S.stones > 0 },
    { id: 'throw', text: 'They are on the road. Scare them off', tip: 'throw', mark: [-5, 58], done: S => S.f.flock, on: S => { S.open('flock'); } },
    { id: 'herd', text: 'Follow the old road', mark: [-9, 68], done: S => S.near(-8, 66, 6), cut: 'herd', cp: 1 },
    { id: 'exit', text: 'Follow the old road up to the station', mark: [-30, 97], done: S => S.near(-30, 97, 4), end: 1 }];
  return A;
};

// ------------------------------------------------------------------ 2. the forest at night
make.forest = () => {
  const path = [[0, -6, 4], [0, 8, 4], [6, 26, 4.6], [0, 44, 7], [7, 62, 11], [0, 84, 12], [-9, 104, 7], [-6, 122, 4]];
  const A = area({ id: 'forest', name: 'The Old Road', seed: 33, path, start: { x: 0, z: 0, yaw: .1 }, surf: 'leaf',
    ground(x, z) { const q = along(path, x, z), e = q.d - q.w; let h = roll(x, z) * 1.15 + z * .012; h += smooth(-1, 13, e) * 2.6 + smooth(8, 26, e) * 4.5; if (x > 0) h += smooth(4, 24, e) * smooth(24, 50, z) * smooth(96, 70, z) * 4; return h; },
    look: { el: .52, yaw: .42, sc: [.46, .68, 1], si: 2.1, sky: [.17, .27, .38], gnd: [.03, .05, .065], hi: 1.5, fog: [.024, .046, .070], sf: [.035, .075, .12], dens: .0125, low: 1.0, top: [.010, .024, .046], stars: .8, expo: 1.5, ray: .42, shade: [.80, .98, 1.18], light: [.96, 1.0, 1.04], sat: .95, wind: .35, bloom: .22, wet: .35, rim: .22, rimC: [.35, .6, 1], rimYaw: 2.4, clr: 9, cap: .93, cl: .42, halo: 8 } });
  A.keep = [[0, 0, 4], [6, 26, 3], [11, 68, 5.4], [0, 40, 3.4], [-7, 113, 3]];
  for (const [x, z, s] of [[4.6, 13, 1.5], [-5.5, 21, 1.7], [12.4, 33, 1.6], [-5, 52, 1.8], [2, 70, 1.35], [-8, 78, 1.6], [6.6, 88, 1.45], [-2.4, 97, 1.3], [-15.5, 100, 1.7]]) tree(A, 'whiteoak', x, z, s, { free: 1 });
  band(A, 230, .3, 30, (x, z, d, R) => { const u = R(); tree(A, u < .34 ? 'pine' : u < .55 ? 'whiteoak' : u < .66 ? 'redoak' : u < .82 ? 'tfern' : u < .92 ? 'beech' : 'holly', x, z, .85 + R() * .8, { gap: d < 8 ? 2.6 : 3.6 }); });
  band(A, 90, .2, 12, (x, z, d, R) => rock(A, x, z, .35 + R() * R() * 2.4));
  woods(A, 260, (x, z) => { const q = along(path, x, z); return q.d - q.w > 15; }, ['pine', 'whiteoak', 'whiteoak', 'redoak', 'dead', 'tfern'], 3.4, .9);
  for (const [x, z, r] of [[3, 53, 2.4], [10, 58, 2.6], [-1.5, 64, 2.6], [6.5, 75, 2.6], [-4.5, 86, 2.6], [3.5, 93, 2.3], [-10.6, 93, 2.6], [-6, 105, 2.2]]) A.cover.push({ x, z, r });
  A.logs = [{ x: -4.6, z: 47, s: 1.5, a: .5 }, { x: 4.6, z: 80, s: 1.5, a: -.35 }, { x: -11, z: 85, s: 1.4, a: 1.1 }]; for (const l of A.logs) box(A, l.x, l.z, 2.5 * l.s, .3 * l.s, .62 * l.s, l.a);
  A.hut = { x: 12, z: 69, a: -1.9 }; box(A, 13.4, 69.5, 1.5, 1.7, 3, -1.9); box(A, 11.2, 67.6, .4, .28, .9, .3); box(A, 10.6, 69.6, .3, .28, .9, -.2); 
  A.items = [{ id: 'flares', kind: 'flare', x: 11.2, z: 67.6, r: 2, label: 'Take the flares', n: 2 }, { id: 'note-2', kind: 'note', x: 10.6, z: 69.6, r: 1.7, label: 'Read the note' }, { id: 'fst', kind: 'stone', x: -2.6, z: 57, r: 1.7, label: 'Take stones', n: 5 }, { id: 'fst2', kind: 'stone', x: 5.4, z: 82, r: 1.7, label: 'Take stones', n: 5 }];
  A.foes = [{ id: 'c1', way: [[4, 67], [-4, 72], [-6, 60], [2, 57]] }, { id: 'c2', way: [[4, 86], [-5, 92], [-9, 84], [1, 77]] }, { id: 'c3', way: [[-9, 101], [-4, 99], [-11, 95], [-12, 104]] }];
  A.steps = [
    { id: 'road', text: 'Follow the old road', mark: [6, 24], done: S => S.p.z > 14, say: ['forest-01', 'forest-02', 'forest-03', 'forest-04'] },
    { id: 'eyes', text: 'Follow the old road', mark: [0, 42], done: S => S.p.z > 38, cut: 'eyes', cp: 1, on: S => S.wake() },
    { id: 'hut', text: 'Reach the watch hut without being seen', tip: 'hide', mark: [11, 67.6], done: S => S.got.flares || S.p.z > 92, cp: 1 },
    { id: 'gate', text: 'Slip past them to the marsh gate', tip: 'flare', mark: [-6, 119], done: S => S.near(-6, 119, 4.2), end: 1 }];
  return A;
};

// ------------------------------------------------------------------ 3. the marsh in fog
make.swamp = () => {
  const path = [[0, -9, 2.4], [0, 5, 2.8], [0, 14, 8], [-5, 32, 17], [4, 54, 19], [-4, 78, 13], [0, 98, 5], [0, 106, 3.4]];
  const mounds = [[-3, 20, 3.4], [8, 27, 3], [-14, 33, 4], [1, 37, 3], [-8, 46, 3.2], [12, 44, 3.4], [2, 52, 2.6], [-6, 60, 3.4], [15, 60, 3], [4, 68, 3], [-11, 72, 3.4], [1, 80, 3.4], [-5, 88, 3], [0, 97, 6]];
  const A = area({ id: 'swamp', name: 'Tidewater Marsh', seed: 45, path, back: 14, water: { y: 0, still: true }, start: { x: 0, z: -3.6, yaw: 0 }, surf: 'mud',
    ground(x, z) { const q = along(path, x, z), e = q.d - q.w; let h = -.42 + roll(x * 1.4, z * 1.4) * .16; for (const [a, b, r] of mounds) h = Math.max(h, .38 - Math.pow(hyp(x - a, z - b) / r, 2) * .55 + roll(x * 2, z * 2) * .06); h = Math.max(h, smooth(12, 5, z) * .75 + roll(x, z) * .05 - .3 * smooth(5, 12, z) * 2 - (z > 12 ? 9 : 0)); h += smooth(0, 9, e) * 1.6 + smooth(6, 20, e) * 2.5; h += smooth(92, 106, z) * 1.1; if (z < 8) h += smooth(1.6, 3.6, e) * 5; return h; },
    look: { el: .42, yaw: .18, sc: [.86, .95, .84], si: 2.6, sky: [.26, .38, .40], gnd: [.05, .07, .065], hi: 1.2, fog: [.072, .110, .110], sf: [.040, .056, .046], dens: .0135, low: 1.1, top: [.12, .18, .19], expo: 1.2, ray: .20, shade: [.82, 1.02, 1.08], light: [.98, 1.02, .97], sat: .98, wind: .12, bloom: .2, wet: 1, clr: 11, cap: .93, cl: .7 } });
  hill(A, { x: 4, z: 176, rx: 80, rz: 46, h: 30, s: 6, soft: 1 }, 170, ['pine', 'whiteoak', 'whiteoak']);
  A.mounds = mounds; A.keep = [[0, 6, 9], [10, 55, 7], [0, 97, 4]];
  for (const [x, z, s] of [[-4.6, 19, 1.0], [8.6, 28, 1.15], [-14.6, 34, 1.3], [1.6, 38, .95], [-8.8, 46, 1.2], [13, 45, 1.05], [-6, 61, 1.25], [15.6, 61, 1.1], [4.6, 69, 1.0], [-11.6, 73, 1.2], [2, 81, 1.1], [-5.8, 88, 1.0]]) tree(A, 'dead', x, z, s, { free: 1 });
  band(A, 90, 1, 24, (x, z, d, R) => { if (z < 10) return; tree(A, R() < .78 ? 'dead' : 'tfern', x, z, .7 + R() * .8, { gap: 3 }); }); band(A, 40, .2, 8, (x, z, d, R) => { if (z > 10) rock(A, x, z, .4 + R() * R() * 1.8); });
  woods(A, 260, (x, z) => { const q = along(path, x, z); return z > 14 && q.d - q.w > 7; }, ['whiteoak', 'whiteoak', 'pine', 'dead', 'tfern', 'maple'], 3.4, .85);
  A.logs = [{ x: -10, z: 25, s: 1.5, a: .7 }, { x: 7, z: 36, s: 1.4, a: -.6 }, { x: -13, z: 55, s: 1.6, a: 1.2 }, { x: 9, z: 74, s: 1.4, a: .2 }]; for (const l of A.logs) box(A, l.x, l.z, 2.5 * l.s, .3 * l.s, .6 * l.s, l.a);
  A.plane = { x: 11, z: 55, a: .7 }; box(A, 11, 55, 1.1, 4.6, 2.2, .7); A.cave = { z: 6 };
  A.items = [{ id: 'fuse', kind: 'fuse', x: 8.9, z: 53.4, r: 2.3, label: 'Take the fuse' }, { id: 'note-3', kind: 'note', x: 8.1, z: 56.6, r: 2.0, label: 'Read the note' }];
  A.stilt = { way: [[-2, 44], [9, 40], [15, 52], [4, 63], [-9, 58], [-13, 42]] };
  A.steps = [
    { id: 'cave', text: 'Cross the marsh', mark: [0, 12], done: S => S.p.z > 5.5, cut: 'stilt', cp: 1, on: S => { S.st.on = true; } },
    { id: 'fuse', text: 'Get a fuse from the seaplane', tip: 'still', mark: [8.9, 53.4], done: S => S.got.fuse, cp: 1, say: ['swamp-07'] },
    { id: 'out', text: 'Reach the station steps', mark: [0, 102], done: S => S.near(0, 102, 4), end: 1 }];
  return A;
};

// ------------------------------------------------------------------ 4. Kestrel Station
make.station = () => {
  const A = area({ id: 'station', name: 'Kestrel Station', seed: 57, inside: true, box: [-30, -14, 30, 62], start: { x: 0, z: -5, yaw: 0 }, surf: 'stone', ground(x, z) { return z < 0 ? roll(x, z) * .12 * smooth(0, -4, z) : 0; },
    look: { el: .92, yaw: .55, sc: [.62, .92, .96], si: 4.2, sky: [.24, .33, .35], gnd: [.10, .115, .10], hi: 2.5, fog: [.030, .050, .054], sf: [.03, .045, .045], dens: .009, low: .3, top: [.16, .25, .27], expo: 1.2, ray: .42, shade: [.80, 1.02, 1.12], light: [1.02, 1.02, .95], sat: .92, wind: .1, bloom: .26, wet: .3, clr: 8 } });
  const w = (x, z, hx, hz, h = 6) => box(A, x, z, hx, hz, h, 0, { wall: 1 });
  A.walls = [w(6.4, 0, 4.8, .25), w(-6.4, 0, 4.8, .25), w(11.2, 17, .25, 17.2), w(-11.2, 17, .25, 17.2), w(-3.7, 34, 7.6, .25), w(8.6, 34, 2.7, .25), w(2.6, 38, .2, 4), w(7.6, 38, .2, 4), w(2.2, 42, 2, .2), w(8.1, 42, 2, .2), w(.2, 47, .2, 5), w(10, 47, .2, 5), w(2.1, 52, 1.9, .2), w(8.1, 52, 1.9, .2)];
  w(-9, -7, .3, 7, 3); w(9, -7, .3, 7, 3); w(0, -13.8, 9, .3, 3);
  A.slabs = [{ x: -3.6, z: 16, r: 3.3, h: 2.6 }, { x: 3.4, z: 13.4, r: 1.5, h: 1.3 }, { x: -7.6, z: 20.5, r: 1.7, h: 1.6 }]; for (const s of A.slabs) A.solids.push(s);
  A.desks = [[6.6, 8, 1.7, .55, 0], [-7.4, 7.6, 1.7, .55, .2], [7, 19.4, 1.7, .55, -.15], [-7.6, 27.6, 1.8, .55, .1], [1.6, 27.6, 2.4, .5, 0]]; for (const [x, z, a, b, r] of A.desks) box(A, x, z, a, b, 1.12, r);
  A.cols = [[5.4, 10.6], [-5.4, 10.6], [5.4, 23.4], [-5.4, 23.4]]; for (const [x, z] of A.cols) A.solids.push({ x, z, r: .48, h: 6 });
  A.gate = [{ id: 'door', x: 5.2, z: 34, hx: .85, hz: .2, a: 0, h: 5, wall: 1 }, { id: 'rdoor', x: 5.1, z: 42, hx: 1, hz: .2, a: 0, h: 5, wall: 1 }, { id: 'win', x: 5.1, z: 52, hx: 1.2, hz: .2, a: 0, h: 5, wall: 1 }];
  A.items = [{ id: 'note-4', kind: 'note', x: 9.9, z: 4.4, r: 2, label: 'Read the board' }, { id: 'sst', kind: 'stone', x: -9, z: 11.4, r: 1.7, label: 'Take rubble', n: 5 }, { id: 'sst2', kind: 'stone', x: 9.6, z: 28.6, r: 1.7, label: 'Take rubble', n: 5 }, { id: 'box', kind: 'use', x: 10.2, z: 23.6, r: 2, label: 'Put in the fuse' }, { id: 'lever', kind: 'use', x: -10.2, z: 29.6, r: 2, label: 'Pull the door release', off: 1 }];
  A.foes = [{ id: 's1', way: [[-8, 13], [-9, 24], [-3, 30.6], [4, 30.6], [8, 25], [8.6, 14], [1.4, 19.6]] }, { id: 's2', way: [[8.6, 12.4], [2, 6], [-4, 9.6], [2, 20], [8.6, 16]], late: 1 }];
  A.steps = [
    { id: 'in', text: 'Go inside', mark: [0, 1.6], done: S => S.p.z > .8, cut: 'hall', cp: 1, on: S => S.wake('s1') },
    { id: 'fuse', text: 'Find the fuse box', tip: 'quiet', mark: [10.2, 23.6], done: S => S.f.box, cut: 'lights', cp: 1, on: S => { S.on('lever'); S.wake('s2'); S.noise(9, 21, 30); } },
    { id: 'lever', text: 'Pull the door release', tip: 'quiet2', mark: [-10.2, 29.6], done: S => S.f.lever, cp: 1, on: S => { S.open('door'); S.noise(-9, 29, 14); } },
    { id: 'radio', text: 'The far door is open. Find Odell', mark: [5.1, 36], done: S => S.p.z > 35.4, on: S => { S.shut('door'); S.sleep(); S.open('rdoor'); }, cp: 1 },
    { id: 'room', text: 'Open the radio room', mark: [5.1, 42], done: S => S.p.z > 40.6, cut: 'radio', on: S => { S.open('win'); }, cp: 1 },
    { id: 'out', text: 'Get out through the window', mark: [5.1, 52], done: S => S.p.z > 51.2, end: 1 }];
  return A;
};

// ------------------------------------------------------------------ 5. the ravine
make.ravine = () => {
  const path = [[0, -6, 4.4], [0, 10, 4.6], [4, 28, 5.4], [-3, 48, 6], [4, 70, 5.2], [-1, 92, 5], [-8, 114, 5.2], [0, 138, 5], [3, 158, 4.4], [0, 176, 4]];
  const A = area({ id: 'ravine', name: 'Harrow Cut', seed: 69, path, margin: 30, start: { x: 0, z: 0, yaw: 0 }, surf: 'dirt',
    ground(x, z) { const q = along(path, x, z), e = q.d - q.w; return roll(x, z) * .55 + smooth(-.4, 5, e) * 5.5 + smooth(3, 12, e) * 9 + Math.sin(z * .5 + x) * .5 * smooth(1, 6, e); },
    look: { el: .56, yaw: .30, sc: [1, .90, .76], si: 3.2, sky: [.46, .54, .60], gnd: [.20, .18, .15], hi: 1.15, fog: [.130, .168, .185], sf: [.145, .110, .075], dens: .0072, low: .9, top: [.20, .28, .35], expo: 1, ray: .11, shade: [.86, .98, 1.09], light: [1.05, 1, .93], sat: 1, wind: .4, clr: 20, cap: .92, cl: .6, halo: 9 } });
  A.keep = path.map(p => [p[0], p[1], 2.6]).concat([[4.6, 30, 4]]);
  band(A, 130, .6, 9, (x, z, d, R) => rock(A, x, z, 1.3 + R() * 3.4, { sink: .3, soft: d > 3, sy: 1 + R() * .7 })); band(A, 46, -1.4, .4, (x, z, d, R) => rock(A, x, z, .35 + R() * .5, { soft: 1 }));
  band(A, 70, 5, 18, (x, z, d, R) => tree(A, R() < .5 ? 'pine' : R() < .5 ? 'tfern' : 'whiteoak', x, z, .7 + R() * .6, { gap: 3 }));
  woods(A, 220, (x, z) => { const q = along(path, x, z); return q.d - q.w > 11; }, ['pine', 'pine', 'whiteoak', 'tfern', 'maple'], 3.4, .8); hill(A, { x: 4, z: 232, rx: 70, rz: 40, h: 44, s: 4, soft: 1 }, 150, ['pine', 'whiteoak', 'pine']);
  A.trucks = [{ x: 5.2, z: 27, a: .3, k: 0 }, { x: -5.4, z: 44, a: -.6, k: 1 }, { x: 6.2, z: 66, a: 1.2, k: 1 }, { x: -4, z: 84, a: .7, k: 2 }, { x: -5.4, z: 122, a: -.9, k: 1 }, { x: 4.6, z: 143, a: .5, k: 2 }]; for (const t of A.trucks) box(A, t.x, t.z, 1.15, 2.7, 2, t.a);
  // the wreck across the way, with just enough room under it
  A.under = { x: -5.4, z: 107 }; A.duck = { x: -5.4, z: 107, hx: 5.6, hz: 1.2, a: .33, low: 1, h: 3 }; A.solids.push(A.duck);
  A.items = [{ id: 'note-5', kind: 'note', x: 4.0, z: 24.2, r: 2.2, label: 'Read the note' }];
  A.harrow = { from: 40, wait: 1 };
  A.steps = [
    { id: 'walk', text: 'Go down to the boathouse', mark: [0, 42], done: S => S.p.z > 21, say: ['ravine-01'] },
    { id: 'meet', text: 'Go down to the boathouse', mark: [0, 48], done: S => S.p.z > 42, cut: 'harrow', cp: 1, on: S => S.hunt() },
    { id: 'run', text: 'Run!', tip: 'run', mark: [-5, 103], done: S => S.p.z > 97, on: S => { S.say('ravine-03'); } },
    { id: 'under', text: 'Slide under the wreck', tip: 'slide', mark: [-5.4, 107], done: S => S.p.z > 111, cp: 0 },
    { id: 'run2', text: 'Run for the boathouse', mark: [0, 172], done: S => S.p.z > 142, on: S => { S.say('ravine-04'); } },
    { id: 'end', text: 'Run for the boathouse', mark: [0, 172], done: S => S.p.z > 169, end: 1 }];
  return A;
};

// ------------------------------------------------------------------ 6. the boathouse
make.end = () => {
  const A = area({ id: 'end', name: 'The Boathouse', seed: 81, inside: true, box: [-40, -16, 40, 90], water: { y: -.55, still: true, sea: true, big: .16 }, start: { x: 0, z: 1, yaw: 0 }, surf: 'wood', ground(x, z) { if (z < 15) return roll(x, z) * .16 + smooth(6, 16, Math.abs(x)) * 2.4; const slip = Math.abs(x) < 2.6 && z > 23.4; return z > 38 || Math.abs(x) > 8 || slip ? -2.2 : 0; },
    look: { el: .12, yaw: .1, sc: [.95, .66, .48], si: 1.5, sky: [.26, .33, .44], gnd: [.10, .10, .11], hi: 1.0, fog: [.070, .090, .125], sf: [.24, .13, .07], dens: .0075, low: .6, top: [.045, .075, .14], stars: .35, expo: 1.2, ray: .30, shade: [.82, .97, 1.14], light: [1.05, 1, .93], wind: .3, bloom: .24, wet: .6, clr: 14, cap: .92, halo: 10, cl: .62 } });
  for (const q of [{ x: -74, z: 40, rx: 50, rz: 70, h: 34, s: 2, soft: 1 }, { x: 78, z: 30, rx: 52, rz: 66, h: 30, s: 7, soft: 1 }]) hill(A, q, 150, ['pine', 'pine', 'whiteoak', 'tfern']);
  const w = (x, z, hx, hz) => box(A, x, z, hx, hz, 5, 0, { wall: 1 }); w(4.6, 18, 3.6, .2); w(-4.6, 18, 3.6, .2); w(8.1, 28, .2, 10); w(-8.1, 28, .2, 10); w(12, 8, 1, 12); w(-12, 8, 1, 12); w(0, -8, 12, 1); w(10, 18, 2, .3); w(-10, 18, 2, .3);
  box(A, 0, 30.8, 2.7, 7.4, .3, 0, { slip: 1 }); w(0, 38.2, 8, .3); box(A, 6.6, 21, .9, 1.4, 1.1); box(A, -6.8, 25, .8, 2, 1.1); box(A, -5.6, 34, 1.4, .8, .9);
  A.gate = [{ id: 'bdoor', x: 0, z: 18, hx: 1, hz: .2, a: 0, h: 5, wall: 1 }];
  A.items = [{ id: 'note-6', kind: 'note', x: 6.9, z: 33, r: 1.9, label: 'Read the note', off: 1 }, { id: 'breaker', kind: 'use', x: 7.2, z: 35.4, r: 1.9, label: 'Throw the breaker', off: 1 }, { id: 'boat', kind: 'use', x: 0, z: 22.6, r: 2.2, label: 'Jump in the boat', off: 1 }];
  A.foes = [{ id: 'b1', way: [[0, 10]], late: 1 }, { id: 'b2', way: [[3, 6]], late: 1 }, { id: 'b3', way: [[-3, 4]], late: 1 }];
  A.steps = [
    { id: 'door', text: 'Get to the boathouse door', mark: [0, 17], done: S => S.near(0, 16.6, 2.2), cut: 'door', cp: 1, on: S => { S.put(1.6, 20.6, 0); S.on('note-6', 'breaker'); } },
    { id: 'break', text: 'Shut off the mayday', mark: [7.2, 35.4], done: S => S.f.breaker, cut: 'breaker', cp: 1, on: S => { S.on('boat'); S.f.rush = 2.6; } },
    { id: 'boat', text: 'Get in the boat!', mark: [0, 22.6], done: S => S.f.boat, end: 1 }];
  return A;
};
export const ORDER = ['beach', 'forest', 'swamp', 'station', 'ravine', 'end'];
export const getArea = id => { const A = make[id](); if (A.gate) for (const g of A.gate) A.solids.push(g); A.path ||= null; return A; };
