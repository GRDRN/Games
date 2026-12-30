// Saves on this device at once and, on claude.ai, to the person's own private row so other devices see the same dragon.
import { merge, sane } from './sim.js';
const KEY = 'little-smolder-1'; let doc = null, timer = 0, busy = false, again = false, S, onNew;
export const load = () => { try { return sane(JSON.parse(localStorage.getItem(KEY))); } catch { return null; } };
export const status = { cloud: false, local: true };
export function save(state) { S = state; S.rev = Math.max(Date.now(), S.rev + 1); local(); clearTimeout(timer); timer = setTimeout(push, 700); }
const local = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); status.local = true; } catch { status.local = false; } };
async function push() { if (!doc || !S?.hatched) return; if (busy) { again = true; return; } busy = true; try { const r = await doc.get(); const far = r.exists ? sane(JSON.parse(r.data().json)) : null; if (far) take(far); if (!far || JSON.stringify(far) != JSON.stringify(S)) await doc.set({ json: JSON.stringify(S), rev: S.rev }); local(); status.cloud = true; } catch { status.cloud = false; } busy = false; if (again) { again = false; push(); } }
function take(far) { const m = merge(S, far); if (JSON.stringify(m) != JSON.stringify(S)) { S = m; local(); onNew(m); } }
export async function connect(state, cb) { S = state; onNew = cb; try { const c = window.claude; if (!c?.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); const id = await user?.id(); if (!db || !id) return; doc = db.doc('data/users/' + id + '/smolder'); const r = await doc.get(); const far = r.exists ? sane(JSON.parse(r.data().json)) : null; if (far) take(far); await push(); status.cloud = true; doc.onSnapshot(r => { try { if (r.exists && !r.metadata?.fromCache && !r.metadata?.hasPendingWrites) { const far = sane(JSON.parse(r.data().json)); if (far) take(far); } } catch { } }); } catch { doc = null; } }
