// Your own decks: what each format allows, reading and writing lists, saving them, and which known deck one of yours plays like.
(function (root) {
  const PM = root.PM, { CARDS, DECKS } = PM, KEY = 'premodern-duel-mine', FLAGS = { premodern: {}, prefire: { old: true, cl: true, mo: true, pf: true }, vintage: { old: true, cl: true, vt: true }, modern15: { old: true, cl: true, mo: true }, oldschool: { old: true }, aaa: { old: true, aaa: true }, classic: { old: true, cl: true }, middle: { old: true, cl: true, ms: true }, ninetyfive: { old: true, cl: true, nf: true } };
  const count = l => l.reduce((n, x) => n + x[1], 0), basic = n => /^Basic/.test(CARDS[n].type), real = n => Object.hasOwn(CARDS, n) && !CARDS[n].token && !CARDS[n].half, ALL = Object.keys(CARDS).filter(real);
  const law = {}; for (const f in PM.LEGAL) { const L = PM.LEGAL[f], set = s => new Set(s.split('|')), yes = L.yes && set(L.yes), no = L.no && set(L.no); law[f] = { ok: n => yes ? yes.has(n) : !no.has(n), one: set(L.one || '') }; }
  // How many copies a format allows, main deck and sideboard together.
  const limit = (f, n) => !real(n) || !law[f].ok(n) ? 0 : basic(n) ? 250 : law[f].one.has(n) ? 1 : 4;
  const pool = f => ALL.filter(n => law[f].ok(n));
  const total = (d, n) => [...d.main, ...d.side].reduce((s, x) => s + (x[0] === n ? x[1] : 0), 0);
  // What keeps a deck from being played, in words.
  function problems(d) {
    const out = [], m = count(d.main), s = count(d.side); if (m < 60) out.push(`The main deck needs ${60 - m} more card${60 - m === 1 ? '' : 's'}.`); if (m > 250) out.push('The main deck can hold 250 cards at most.'); if (s > 15) out.push(`The sideboard has ${s - 15} too many.`);
    for (const n of new Set([...d.main, ...d.side].map(x => x[0]))) { const l = limit(d.fmt, n), t = total(d, n); if (!l) out.push(`${n} isn't allowed in this format.`); else if (t > l) out.push(l === 1 ? `Only one ${n} is allowed.` : `${n}: ${t} copies, and ${l} is the most.`); }
    return out;
  }
  // Only what a deck should hold, in a fixed order. Used on saved decks and on a friend's.
  const tidy = l => { const o = new Map(); for (const x of Array.isArray(l) ? l.slice(0, 300) : []) if (Array.isArray(x) && real(x[0]) && Number.isInteger(x[1]) && x[1] > 0 && x[1] <= 250) o.set(x[0], Math.min(250, (o.get(x[0]) || 0) + x[1])); return [...o].sort((a, b) => a[0] < b[0] ? -1 : 1); };
  const clean = d => { if (!d || typeof d !== 'object' || !Object.hasOwn(FLAGS, d.fmt)) return null; return { name: String(d.name || 'My deck').replace(/[\u0000-\u001f]/g, '').slice(0, 40) || 'My deck', fmt: d.fmt, main: tidy(d.main), side: tidy(d.side), face: real(d.face) ? d.face : '', ...(Array.isArray(d.miss) && d.miss.length ? { miss: d.miss.slice(0, 40).map(x => String(x).slice(0, 60)) } : {}) }; };

  // ---------- known decks ----------
  // The first card worth looking at stands for the deck until you pick a cover.
  const front = d => { if (d.face) return d.face; const l = d.main.filter(x => !CARDS[x[0]].types.includes('Land')).sort((a, b) => CARDS[b[0]].types.includes('Creature') - CARDS[a[0]].types.includes('Creature') || b[1] - a[1] || CARDS[b[0]].mv - CARDS[a[0]].mv)[0] || d.main[0]; return l ? l[0] : 'Plains'; };
  const caches = PM.caches = PM.caches || [];
  const show = (k, d) => { for (const c of caches) delete c[k]; delete near[k]; DECKS[k] = { name: d.name, own: true, fmt: d.fmt, ...FLAGS[d.fmt], face: CARDS[front(d)].art, by: '', main: d.main.map(x => x.slice()), side: d.side.map(x => x.slice()) }; };
  // The built-in deck that yours shares most of its spells with. The computer then plays yours the same way.
  const near = {}, BUILT = Object.keys(DECKS), FMT = PM.formatOf = d => d.pf ? 'prefire' : d.mo ? 'modern15' : d.vt ? 'vintage' : d.nf ? 'ninetyfive' : d.ms ? 'middle' : d.cl ? 'classic' : d.aaa ? 'aaa' : d.old ? 'oldschool' : 'premodern';
  function like(k) {
    if (!DECKS[k] || !DECKS[k].own) return k; if (near[k]) return near[k]; const spells = l => l.filter(x => !CARDS[x[0]].types.includes('Land')), mine = spells(DECKS[k].main), have = new Map(mine), n = count(mine); let best = k, top = .6;
    for (const b of BUILT) { if (FMT(DECKS[b]) !== DECKS[k].fmt) continue; const l = spells(DECKS[b].main), s = l.reduce((t, x) => t + Math.min(x[1], have.get(x[0]) || 0), 0) / Math.max(n, count(l), 1); if (s > top) { top = s; best = b; } }
    return near[k] = best;
  }
  // The rules a match needs. A deck of yours can bring cards that no built-in deck of its format has, so it gets the rules of every card.
  const usual = {}, common = f => usual[f] = usual[f] || new Set(BUILT.filter(k => FMT(DECKS[k]) === f).flatMap(k => [...DECKS[k].main, ...DECKS[k].side].map(x => x[0])));
  function rules(f, lists) { const old = f === 'oldschool' || f === 'aaa'; if (f === 'classic' || f === 'vintage' || f === 'modern15' || f === 'prefire') return { old: true, cl: true }; if (f === 'middle') return { old: true, cl: true, ms: true, burn: true }; if (f === 'ninetyfive') return { old: true, cl: true, burn: true }; return lists.some(l => [...l.main, ...l.side].some(x => !common(f).has(x[0]))) ? { old: true, cl: true, ...(old ? { burn: true } : {}) } : old ? { old: true } : {}; }

  // ---------- lists as text ----------
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[Ææ]/g, 'ae').toLowerCase().replace(/\s*\/+\s*/g, ' // ').replace(/[’‘`´]/g, "'").replace(/[^a-z0-9/' ]+/g, ' ').replace(/'/g, '').replace(/\s+/g, ' ').trim(), index = new Map(); for (const n of ALL) { index.set(plain(n), n); if (n.includes('//')) index.set(plain(n.split('//')[0]), n); }
  const named = s => index.get(plain(s));
  const HEAD = /^(main ?deck|main ?board|main|deck|decklist|sideboard|side ?board|side|sb|maybeboard|considering|tokens?|companion|commander)\s*(\(?\d+\)?)?\s*:?$/i;
  // Reads what other apps copy or save: "4 Name", "4x Name (SET) 12", "SB: 2 Name", headings, a blank line before the sideboard, .csv and .dek files.
  function parse(text) {
    const out = { main: new Map(), side: new Map(), miss: new Map(), name: '', fmt: '' }, put = (to, raw, q) => { q = Math.max(1, Math.min(250, q)); const n = named(raw); if (n) out[to].set(n, Math.min(250, (out[to].get(n) || 0) + q)); else { const r = raw.trim().slice(0, 50); if (r) out.miss.set(r, (out.miss.get(r) || 0) + q); } };
    text = String(text).slice(0, 60000).replace(/^\ufeff/, '').replace(/\r\n?/g, '\n'); const done = () => ({ name: out.name, ...(out.fmt ? { fmt: out.fmt } : {}), main: [...out.main], side: [...out.side], miss: [...out.miss].map(([n, q]) => `${q} ${n}`) });
    if (/<Cards\b/.test(text)) { const un = s => s.replace(/&(apos|quot|lt|gt|amp|#39);/g, (_, k) => ({ apos: "'", '#39': "'", quot: '"', lt: '<', gt: '>', amp: '&' })[k]); for (const [t] of text.matchAll(/<Cards\b[^>]*>/g)) { const a = k => (t.match(new RegExp(`\\b${k}="([^"]*)"`, 'i')) || [])[1] || ''; put(/true/i.test(a('Sideboard')) ? 'side' : 'main', un(a('Name')), parseInt(a('Quantity')) || 1); } return done(); }
    const lines = text.split('\n').map(l => l.trim()), cells = l => [...l.matchAll(/("(?:[^"]|"")*"|[^,;\t]*)(?:[,;\t]|$)/g)].map(m => m[1].replace(/^"|"$/g, '').replace(/""/g, '"').trim());
    const top = cells(lines.find(Boolean) || '').map(x => x.toLowerCase()), iN = top.findIndex(x => /^(card )?name$|^card$/.test(x)), iQ = top.findIndex(x => /^(quantity|qty|count|amount)$/.test(x)), iS = top.findIndex(x => /^(section|board|sideboard|zone|deck section)$/.test(x));
    if (iN >= 0 && iQ >= 0) { for (const l of lines.slice(lines.findIndex(Boolean) + 1)) { if (!l) continue; const c = cells(l); put(iS >= 0 && /side|true|^sb$/i.test(c[iS] || '') ? 'side' : 'main', c[iN] || '', parseInt(c[iQ]) || 1); } return done(); }
    // Lines first, then decide where the sideboard starts.
    const rows = []; let to = 'main', heads = false, block = 0, skip = false, about = false;
    for (let l of lines) {
      if (!l) { block++; about = false; continue; } if (/^about$/i.test(l)) { about = true; continue; } const nm = l.match(/^(?:name|deck name|title)\s*:?\s+(.+)$/i); if (nm && (about || /:/.test(l) || !named(l))) { out.name = nm[1].slice(0, 40); continue; }
      if (/^(\/\/|#)/.test(l)) { l = l.replace(/^(\/\/|#)+\s*/, '');
        // What mtgtop8's files say about themselves.
        const say = l.match(/^(name|format)\s*:\s*(.+)$/i); if (say) { if (/^n/i.test(say[1])) out.name = say[2].slice(0, 40); else out.fmt = (Object.entries({ prefire: /pre[ -]?fire/i, modern15: /(^|[^e])modern/i, vintage: /old ?frame ?(vintage)?/i, middle: /middle ?school/i, ninetyfive: /old ?school (19)?95|^95$/i, premodern: /premodern/i, classic: /classic legacy/i, oldschool: /old ?school/i, aaa: /^aaa\b|alliances/i }).find(x => x[1].test(say[2])) || [''])[0]; continue; } if (!HEAD.test(l)) continue; }
      if (HEAD.test(l)) { const h = l.toLowerCase(); skip = /^(maybe|consid|token|comp|comm)/.test(h); to = /^s/.test(h) ? 'side' : 'main'; if (to === 'side') heads = true; continue; }
      if (skip) continue; const sb = l.match(/^sb:?\s+(?=\d)/i); if (sb) { l = l.slice(sb[0].length); heads = true; }
      const m = l.match(/^(\d+)\s*[x×]?\s+(.+)$/i) || l.match(/^(\d+)[x×](.+)$/i); let q = 1, n = l; if (m) { q = +m[1]; n = m[2]; } else { const e = l.match(/^(.+?)\s+[x×](\d+)$/i); if (e) { n = e[1]; q = +e[2]; } }
      if (!named(n)) { let s = n.replace(/^\[[^\]]*\]\s*/, ''); for (const cut of [/\s*\*[A-Za-z]+\*\s*$/, /\s*#.*$/, /\s+\[[^\]]*\].*$/, /\s+\([^()]*\)\s*[\w★-]*\s*$/, /\s*<[^>]*>.*$/, /\s+\$[\d.]+$/]) s = s.replace(cut, '').trim(); if (named(s) || m) n = s; }
      if (!m && !named(n)) { if (q === 1) continue; }
      rows.push({ to: sb ? 'side' : to, n, q, block });
    }
    if (!heads) { const ids = [...new Set(rows.map(r => r.block))], last = ids[ids.length - 1], tail = rows.filter(r => r.block === last).reduce((s, r) => s + r.q, 0), before = rows.reduce((s, r) => s + r.q, 0) - tail; if (ids.length > 1 && tail <= 15 && (before >= 60 || ids.length === 2 && before + tail !== 60)) for (const r of rows) if (r.block === last) r.to = 'side'; }
    for (const r of rows) put(r.to, r.n, r.q); return done();
  }
  const write = d => { const l = x => x.map(([n, q]) => `${q} ${n}`).join('\n'); return `${l(d.main)}${d.side.length ? `\n\nSideboard\n${l(d.side)}` : ''}\n`; };

  // Fills a deck up to 60 with basic lands, in step with the colors its spells ask for.
  const LAND = { W: 'Plains', U: 'Island', B: 'Swamp', R: 'Mountain', G: 'Forest' };
  function lands(d) {
    const left = 60 - count(d.main); if (left <= 0) return 0; const need = {}; for (const [n, q] of d.main) if (!CARDS[n].types.includes('Land')) for (const ch of CARDS[n].cost.replace(/[^WUBRG]/g, '')) need[ch] = (need[ch] || 0) + q;
    const ink = Object.keys(need); if (!ink.length) return 0; const all = ink.reduce((s, c) => s + need[c], 0), part = ink.map(c => { const x = left * need[c] / all; return { c, n: Math.floor(x), r: x % 1 }; }); let gap = left - part.reduce((s, x) => s + x.n, 0); part.sort((a, b) => b.r - a.r).forEach(x => { if (gap > 0) { x.n++; gap--; } });
    for (const x of part) if (x.n) add(d, 'main', LAND[x.c], x.n); return left;
  }
  function add(d, to, n, q = 1) { const l = d[to], x = l.find(y => y[0] === n); if (x) x[1] += q; else if (q > 0) l.push([n, q]); d[to] = l.filter(y => y[1] > 0); }

  // ---------- saving ----------
  const mine = {}; try { const o = JSON.parse(root.localStorage.getItem(KEY)); for (const k in o) if (/^my-[a-z0-9]{1,16}$/.test(k)) { const d = clean(o[k]); if (d) { mine[k] = d; show(k, d); } } } catch { }
  // False if the device would not store it.
  const store = () => { try { root.localStorage.setItem(KEY, JSON.stringify(mine)); return true; } catch { return false; } };
  function put(k, d) { mine[k] = d; show(k, d); return store(); }
  function make(d) { let k; do k = 'my-' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); while (mine[k]); put(k, clean(d)); return k; }
  function drop(k) { delete mine[k]; delete DECKS[k]; for (const c of caches) delete c[k]; delete near[k]; store(); }
  const of = f => Object.keys(mine).filter(k => mine[k].fmt === f), ready = k => !mine[k] || !problems(mine[k]).length;
  PM.mine = { decks: mine, of, put, make, drop, clean, problems, ready, limit, pool, total, count, basic, parse, write, lands, add, like, rules, show, front, LAND };
})(typeof window !== 'undefined' ? window : globalThis);
