// Saved stories: this browser at once, and the player's own private space on their account when there is one.
// Each player has their own shelf. In the browser it is kept under their account id, so two people sharing a browser
// don't see each other's stories; `:g` is the shelf for someone whose account the page can't see.
// On the account it is data/users/<id>/, which nobody else can read, the game's owner included.
const Store = (() => {
  const KEY = 'saint-orrin', PAGE = 24; let K = KEY + ':g', known = false, fresh = []; let db = null, uid = null, idx = [], q = Promise.resolve(), pend = null, ready, note = () => {};
  const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { localStorage.removeItem(k); } catch {} } };
  const limit = (p, ms) => new Promise((a, b) => { const t = setTimeout(() => b({ code: 'timeout' }), ms); p.then(v => { clearTimeout(t); a(v); }, e => { clearTimeout(t); b(e); }); });
  const card = C => ({ id: C.id, updated: C.updated, name: C.S.you.name || '', title: C.S.title || '', place: C.S.place, lamps: C.S.you.lamps, ended: !!C.ended, turns: C.log.length });
  const doc = id => db.doc(`data/users/${uid}/${id}`);
  function remember(C) { idx = [card(C), ...idx.filter(x => x.id !== C.id)].sort((a, b) => b.updated - a.updated); ls.set(K + ':list', idx); }
  // The account is known: turn to its shelf, taking along what was begun on this page while we waited. Stories from
  // before shelves were kept apart belong to the owner, the only one who could open the game then.
  function settle(id, owner) {
    const from = K, waiting = ls.get(from + ':list') || []; K = KEY + ':u:' + id; idx = ls.get(K + ':list') || [];
    const take = (list, base) => { const left = []; for (const x of list) { const C = ls.get(base + ':' + x.id); if (!idx.some(y => y.id === x.id)) { if (C && !ls.set(K + ':' + x.id, C)) { left.push(x); continue; } idx.push(x); } ls.del(base + ':' + x.id); } return left; };
    ls.set(from + ':list', [...take(waiting.filter(x => fresh.includes(x.id)), from), ...waiting.filter(x => !fresh.includes(x.id))]);
    if (owner) { const old = ls.get(KEY + ':list'); if (old) { const left = take(old, KEY); left.length ? ls.set(KEY + ':list', left) : ls.del(KEY + ':list'); } }
    idx.sort((a, b) => b.updated - a.updated); ls.set(K + ':list', idx);
  }
  async function push(C) {
    const n = Math.ceil(C.log.length / PAGE), from = Math.max(0, n - 2, 0), first = C.sent === undefined ? 0 : Math.min(from, C.sent);
    for (let i = first; i < n; i++) await doc(C.id).collection('log').doc('p' + i).set({ e: C.log.slice(i * PAGE, i * PAGE + PAGE).map(({ snap, ...e }) => e) });
    await doc(C.id).set({ ...card(C), S: C.S, chron: C.chron, roll: C.roll || null, cast: C.cast || {}, me: C.me || null, faces: C.faces || {} });
  }
  return {
    get list() { return idx; }, get synced() { return !!db; }, get ready() { return ready; },
    start(onNote, onList) {
      note = onNote; idx = ls.get(K + ':list') || [];
      const user = window.claude?.use('user'), data = window.claude?.use('db');
      ready = (async () => {
        try { const u = await user, id = u && await u.id(); if (id) { uid = id; settle(id, await u.isOwner?.()); } } catch {}
        known = true; onList();
      })();
      ready.then(async () => {
        try {
          const d = await data; if (!d || !uid) return;
          const s = await limit(d.collection('data/users/' + uid).get(), 10000); db = d;
          for (const x of s.docs) { const v = x.data(), m = idx.find(y => y.id === x.id); if (!v || !v.S) continue; if (!m || m.updated < v.updated) idx = [{ id: x.id, updated: v.updated, name: v.name, title: v.title, place: v.place, lamps: v.lamps, ended: v.ended, turns: v.turns, remote: true }, ...idx.filter(y => y.id !== x.id)]; }
          idx.sort((a, b) => b.updated - a.updated); onList();
        } catch {}
      }); return ready;
    },
    async open(id) {
      const m = idx.find(x => x.id === id), mine = ls.get(K + ':' + id); if (mine && !(m && m.remote)) return mine; if (!db) return mine;
      const h = (await limit(doc(id).get(), 10000)).data(), s = await limit(doc(id).collection('log').get(), 10000);
      const log = s.docs.slice().sort((a, b) => a.id.slice(1) - b.id.slice(1)).flatMap(x => x.data().e).slice(0, h.turns).map(e => ({ ...e }));
      return JSON.parse(JSON.stringify({ id, updated: h.updated, S: h.S, chron: h.chron, roll: h.roll, cast: h.cast, me: h.me || undefined, faces: h.faces || {}, ended: h.ended, log }));
    },
    save(C) {
      C.updated = Date.now(); if (!known && !fresh.includes(C.id)) fresh.push(C.id); remember(C); const ok = ls.set(K + ':' + C.id, C); if (!db) { if (!ok) note('This browser would not save the story. Copy it from the menu before you close the page.'); return; }
      const run = pend === null; pend = C; if (run) q = q.then(async () => { const c = pend; pend = null; try { await push(c); c.sent = Math.max(0, Math.ceil(c.log.length / PAGE) - 2); } catch (e) { if (/denied|forbidden|not_granted|unauthori/i.test(e?.code || '')) db = null; if (!ok || e.code === 'quota_exceeded') note('The story could not be saved to your account. It is still on this device.'); } });
    },
    async drop(id) { idx = idx.filter(x => x.id !== id); ls.set(K + ':list', idx); ls.del(K + ':' + id); if (db) try { const s = await doc(id).collection('log').get(); for (const x of s.docs) await doc(id).collection('log').doc(x.id).delete(); await doc(id).delete(); } catch {} },
    pref(v) { if (v) { ls.set(KEY + ':prefs', v); return v; } return ls.get(KEY + ':prefs') || {}; },
  };
})();
