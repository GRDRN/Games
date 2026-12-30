// The rules, with no drawing, so they can be tested alone. Embers, fire and growth are all worked out
// from the log of what was done, so two devices can be merged without losing or doubling anything.
import { SNACKS, WEAR, DECOR, COLORS, price } from './goods-list.js';
export const TUNE = { newDayHour: 4, bonus: 15, maxFire: 10, sizes: { 1: 10, 2: 20, 3: 30 }, stages: [['Hatchling', 0, 0], ['Whelp', 12, .22], ['Scamp', 40, .45], ['Young drake', 100, .72], ['Smolder-Wyrm', 220, 1]] };
export const IDEAS = [
  ['Make my bed', 'bed', 1, 0, 1], ['Brush my teeth', 'tooth', 1, 0, 1], ['Go to the gym', 'gym', 3, 0, 1], ['30 minutes with my favorite person', 'people', 2, 30, 1], ['30 minutes on my favorite hobby', 'hobby', 2, 30, 1],
  ['Drink a big glass of water', 'water', 1, 0], ['Go for a walk', 'walk', 2, 20], ['Read a few pages', 'book', 1, 10], ['Tidy one thing', 'tidy', 1, 0], ['Eat something green', 'leaf', 1, 0], ['Get some sun', 'sun', 1, 0], ['Write down one good thing', 'pen', 1, 0], ['Put my phone away for the night', 'phone', 2, 0], ['In bed on time', 'moon', 2, 0],
].map(([name, icon, size, mins, first]) => ({ name, icon, size, mins, first: !!first }));
const pad = n => String(n).padStart(2, '0');
export const dayKey = t => { const d = new Date(t - TUNE.newDayHour * 36e5); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const noon = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const addDays = (k, n) => { const d = noon(k); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
export const weekday = k => noon(k).getDay();
let nid = 0; export const newId = now => now.toString(36) + (nid++).toString(36) + Math.random().toString(36).slice(2, 5);
export const fresh = now => ({ v: 1, egg: newId(now), old: [], rev: 0, name: '', hatched: 0, born: dayKey(now), habits: [], log: {}, buys: [], wear: {}, den: [], hide: 'ember', seen: 0, sound: 1, timer: null });
export const makeHabit = (h, now) => ({ id: newId(now), name: String(h.name).trim().slice(0, 60), icon: h.icon || 'star', size: h.size || 1, mins: h.mins || 0, days: h.days || [0, 1, 2, 3, 4, 5, 6] });
export const dueOn = (S, k) => S.habits.filter(h => h.days.includes(weekday(k)));
export const isDone = (S, k, id) => (S.log[k]?.d[id]?.[1] || 0) > 0;
export const doneIds = (S, k) => Object.entries(S.log[k]?.d || {}).filter(([, v]) => v[1] > 0).map(([i]) => i);
export function share(S, k, today) {   // null = a rest day
  // once a list was finished it stays finished, even if something is added to it later the same day
  const r = S.log[k]; if (r?.full) return 1; const due = k == today || !r ? dueOn(S, k).map(h => h.id) : r.due || [], done = doneIds(S, k); if (!due.length) return done.length ? 1 : null;
  return Math.min(1, done.length / due.length);
}
const gain = s => s == null ? 0 : s >= 1 ? 1 : s >= .5 ? .5 : 0;
export function fire(S, now) {   // a full day adds one, half a day adds a half, some keeps it, an empty day cools it by one. Never out.
  const today = dayKey(now); let f = 1; for (let k = S.born, i = 0; k <= today && i < 4000; k = addDays(k, 1), i++) { const s = share(S, k, today); f += s === 0 ? (k == today || k == S.born ? 0 : -1) : gain(s); f = Math.max(1, Math.min(TUNE.maxFire, f)); } return f;
}
export const ticks = S => Object.values(S.log).reduce((n, d) => n + Object.values(d.d).filter(v => v[1] > 0).length, 0);
export function stage(S) { const n = ticks(S), T = TUNE.stages; let i = 0; while (i < T.length - 1 && n >= T[i + 1][1]) i++; const a = T[i], b = T[i + 1], u = b ? (n - a[1]) / (b[1] - a[1]) : 1; return { i, name: a[0], next: b?.[0], left: b ? b[1] - n : 0, u, n, grow: b ? a[2] + (b[2] - a[2]) * u * .6 : 1 }; }
const bonusOf = (S, k, today) => { const s = share(S, k, today); if (S.log[k]?.full) return TUNE.bonus; const n = (k == today ? dueOn(S, k) : S.log[k]?.due || []).length; return s === 1 && n >= 2 ? TUNE.bonus : 0; };
export function embers(S, now) { const t = dayKey(now); let n = 0; for (const k in S.log) { for (const v of Object.values(S.log[k].d)) n += v[1]; n += bonusOf(S, k, t); } for (const b of S.buys) n -= b[2]; return n; }
export const owns = (S, id) => id == 'c-ember' || S.buys.some(b => b[0] == id);
export function tick(S, id, now) {
  const k = dayKey(now), h = S.habits.find(x => x.id == id); if (!h) return { ok: 0 }; const r = S.log[k] ||= { d: {}, due: [] }, before = share(S, k, k), old = embers(S, now), on = !isDone(S, k, id);
  const was = r.d[id], full = r.full; if (!on) delete r.full; r.d[id] = [now, on ? TUNE.sizes[h.size] : 0]; r.due = dueOn(S, k).map(x => x.id);
  if (!on && embers(S, now) < 0) { r.d[id] = was; if (full) r.full = full; return { ok: 0, why: 'spent' }; }
  if (S.timer?.id == id) S.timer = null; const after = share(S, k, k); if (after === 1 && r.due.length >= 2) r.full = 1; return { ok: 1, on, got: embers(S, now) - old, all: after === 1 && before !== 1, half: after >= .5 && before < .5 };
}
export function buy(S, id, now) { const c = price(id); if (!c || (!SNACKS.some(s => s.id == id) && owns(S, id))) return false; if (embers(S, now) < c) return false; S.buys.push([id, now, c]); return true; }
export function touchDue(S, now) { const k = dayKey(now), r = S.log[k]; if (r) r.due = dueOn(S, k).map(x => x.id); }
export function streak(S, now) { const t = dayKey(now); let n = 0, k = t; for (let i = 0; i < 4000 && k >= S.born; i++, k = addDays(k, -1)) { const s = share(S, k, t); if (s === 0 && k != t) break; if (s > 0) n++; } return n; }
export const daysKept = S => Object.keys(S.log).filter(k => doneIds(S, k).length).length;
export function merge(a, b) {   // two copies of the same dragon: newest settings win, the logs and purchases are joined
  if (!a?.hatched) return b?.hatched ? structuredClone(b) : a || b; if (!b?.hatched) return a;
  // a different egg: one that was started over from the other wins, otherwise the dragon that hatched first is the real one
  if (a.egg != b.egg) return structuredClone(a.old?.includes(b.egg) ? a : b.old?.includes(a.egg) ? b : a.hatched <= b.hatched ? a : b);
  const [o, n] = a.rev >= b.rev ? [b, a] : [a, b], r = structuredClone(n); r.born = a.born < b.born ? a.born : b.born;
  for (const k in o.log) { const x = r.log[k] ||= { d: {}, due: o.log[k].due }; if (o.log[k].full && (o.log[k].due || []).every(i => (x.d[i] || o.log[k].d[i])?.[1] > 0)) x.full = 1; for (const id in o.log[k].d) if (!x.d[id] || x.d[id][0] < o.log[k].d[id][0]) x.d[id] = [...o.log[k].d[id]]; }
  const key = q => q[0] + q[1], have = new Set(r.buys.map(key)); for (const q of o.buys) if (!have.has(key(q))) r.buys.push([...q]); r.buys.sort((x, y) => x[1] - y[1]); return r;
}
export function sane(S) { try { return S && S.v == 1 && Array.isArray(S.habits) && S.log && Array.isArray(S.buys) ? { ...fresh(Date.now()), ...S } : null; } catch { return null; } }
