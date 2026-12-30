// Rules of chapter one, no drawing: what is known, what can be done, and what happens next.
import { CLUES, ANSWER, START_WORDS, TALK, ORDERS, HINTS, SPOTS } from './data.js';
const KEY = 'tss-save-1';
export const fresh = () => ({ v: 1, step: 0, at: 'P', clue: {}, order: [], words: Object.fromEntries(START_WORDS.map(w => [w, 1])), chore: {}, topic: {}, met: {}, seen: {}, pick: {}, bake: 0, served: 0, neat: 0, decor: { cur: 0, flo: 0, por: 0 }, hearts: { verlene: 0, amos: 0, crane: 0, cricket: 0 }, radio: false, tries: 0 });
export function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return Object.assign(fresh(), s); } catch (e) {} return null; }
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
export function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} }
export const time = s => (s.step >= 7 ? 'eve' : 'morn');
export function spots(s, node = s.at) {
  return SPOTS.filter(p => p.node === node && s.step >= (p.from ?? 0) && s.step < (p.until ?? 99) && !(p.chore && s.chore[p.chore] && p.chore !== 'radio'));
}
export function addClue(s, id) { if (s.clue[id]) return false; s.clue[id] = 1; s.order.push(id); for (const w of CLUES[id].w) s.words[w] = 1; return true; }
export function enter(s, node) { s.at = node; if (s.step === 0 && node === 'S') { s.step = 1; return true; } return false; }
export function chore(s, id) { s.chore[id] = 1; if (id === 'radio') s.radio = !s.radio; if (s.step === 1 && ['sign', 'radio', 'kettle'].every(k => s.chore[k])) { s.step = 2; return true; } return false; }
export function foundGap(s) { if (s.step === 2) { s.step = 3; return true; } return false; }
export function topics(s, who) { return TALK[who].top.filter(t => !t.need || s.clue[t.need]); }
export function heard(s, who, id) {
  const t = TALK[who].top.find(q => q.id === id), was = s.topic[who + id]; s.topic[who + id] = 1;
  if (!was && TALK[who].top.every(q => s.topic[who + q.id])) s.hearts[who]++;
  return t.clue ? addClue(s, t.clue) : false;
}
export function check(s) {
  const n = Object.keys(ANSWER).filter(k => s.pick[k] === ANSWER[k]).length; s.tries++;
  if (n === 4 && s.step === 3) s.step = 4; return n;
}
export const full = s => Object.keys(ANSWER).every(k => s.pick[k]);
export function confessed(s) { if (s.step === 4) { s.step = 5; s.hearts.cricket++; s.hearts.verlene++; } }
export function baked(s) { if (s.step === 5) s.step = 6; }
export function serve(s, pie, drink) {
  const o = ORDERS[s.served]; if (!o) return null; const ok = o.pie === pie && o.drink === drink;
  if (ok) { s.hearts[o.who]++; s.served++; if (s.served >= ORDERS.length) s.step = 7; } return { ok, o, half: !ok && (o.pie === pie || o.drink === drink) };
}
export function decorated(s) { if (s.step === 7) s.step = 8; }
export function ended(s) { if (s.step === 8) s.step = 9; }
export const hint = s => HINTS.find(h => h[0](s))[1];
