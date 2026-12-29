// Turns cards into HTML: the full card and the small tile.
(function () {
  const { CARDS } = PM;
  // Where a picture or sound is. The offline copy carries its files inside the page and lists them in OFFLINE.
  const src = p => (window.OFFLINE && window.OFFLINE[p]) || p;
  // Some paintings travel in bundles (packs.js). Those are drawn through a CSS variable that gets its picture once the bundle is here.
  const asked = {}, pack = i => asked[i] = asked[i] || fetch(`packs/${i}.json`).then(r => r.ok ? r.json() : Promise.reject()).then(o => { for (const k in o) document.documentElement.style.setProperty('--art-' + k, `url(${URL.createObjectURL(new Blob([Uint8Array.from(atob(o[k]), c => c.charCodeAt(0))], { type: 'image/webp' }))})`); }).catch(() => { setTimeout(() => { delete asked[i]; pack(i); }, 4000); });
  const url = p => { const k = p.slice(4, -5); if (window.OFFLINE || !PM.PACKS || !(k in PM.PACKS)) return `url(${src(p)})`; pack(PM.PACKS[k]); return `var(--art-${k})`; };
  // Cards whose painting isn't made yet, by picture name. They show their mana on a plain field until it is.
  const TODO = new Set((PM.UNPAINTED || '').split(' '));
  for (const c of Object.values(CARDS)) if (c.half && !c.back) c.art = CARDS[c.half].art; // each half of a split card shows the whole card's painting; a two-faced card has one on each side
  PM.PAINTED = new Set(Object.keys(CARDS).filter(n => !TODO.has(CARDS[n].art)));
  // The picture that stands for a deck: its namesake, or the first of its cards that has been painted.
  const covers = {}; try { Object.assign(covers, JSON.parse(localStorage.getItem('premodern-duel-covers'))); } catch { }
  const faceArt = k => { const D = PM.DECKS[k], own = CARDS[covers[k]]; if (own) return own.art; const named = Object.values(CARDS).find(c => c.art === D.face), has = n => PM.PAINTED.has(n); if (!named || !TODO.has(D.face)) return D.face; const n = D.main.map(x => x[0]).filter(n => has(n) && !CARDS[n].types.includes('Land')).sort((a, b) => CARDS[b].types.includes('Creature') - CARDS[a].types.includes('Creature'))[0] || D.main.map(x => x[0]).find(has); return CARDS[n].art; };
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const GLYPH = {
    W: '<circle cx="12" cy="12" r="4.6"/><path d="M12 1l1.7 5h-3.4zM12 23l1.7-5h-3.4zM1 12l5-1.700v3.400zM23 12l-5-1.700v3.400zM4 4l4.700 2.400-2.300 2.300zM20 20l-4.700-2.400 2.300-2.300zM20 4l-2.400 4.700-2.300-2.300zM4 20l2.400-4.700 2.300 2.300z"/>',
    U: '<path d="M1 10c4-6 7-6 11-2s7 3 11-2v5c-4 5-7 5-11 1.500S5 10 1 15zM1 18c4-6 7-5 11-2s7 3 11-2v4c-4 5-7 5-11 2S5 18 1 22z"/>',
    R: '<path d="M13 1c1 5 7 7 7 14a8 8 0 0 1-16 0c0-4 2-6 3-9 1 2 2 3 3 3 1-3 1-5 3-8zM12 21a4 4 0 0 0 4-4c0-3-3-4-4-7-1 3-4 4-4 7a4 4 0 0 0 4 4z" fill-rule="evenodd"/>',
    B: '<path d="M12 2a9 9 0 0 0-6 15v4h12v-4a9 9 0 0 0-6-15zM8.500 9a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600zm7 0a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z" fill-rule="evenodd"/>',
    G: '<path d="M21 3C9 2 3 8 4 17l-2 4 2 1 2-3c9 1 15-5 15-16zM7 16c2-5 5-7 9-9-3 3-5 5-7 10z" fill-rule="evenodd"/>',
    C: '<path d="M12 2l7 10-7 10L5 12zM12 7l-3.500 5 3.500 5 3.500-5z" fill-rule="evenodd"/>',
  };
  const sym = s => s === 'T' ? '<span class="m" aria-label="tap">↷</span>' : `<span class="m ${s}" aria-label="${s}">${GLYPH[s] ? `<svg viewBox="0 0 24 24" fill="#1d1410">${GLYPH[s]}</svg>` : s}</span>`;
  // Mana that can be paid with either of two colors.
  // {B/P} can also be paid with 2 life.
  const either = s => { const [a, b] = s.split('/'); if (b === 'P') return `<span class="m ${a} phy" aria-label="${a} or 2 life">φ</span>`; return `<span class="m either" style="--a:var(--b${a});--c:var(--b${b})" aria-label="${a} or ${b}"><i>${a}</i><i>${b}</i></span>`; };
  const syms = t => t.replace(/\{(\w+(?:\/\w)?)\}/g, (_, s) => s.includes('/') ? either(s) : sym(s));
  const cost = c => (c.show || PM.parseCost(c.cost)).map(s => s.includes('/') ? either(s) : sym(s)).join('');
  // A land takes the colour of the one kind of mana it makes.
  const landInk = c => { const s = new Set((c.mana || []).flatMap(m => [...m.add]).filter(x => !'CA'.includes(x))); return s.size === 1 ? 'f' + [...s][0] : s.size ? 'fM' : 'fL'; };
  const frame = c => c.types.includes('Land') ? landInk(c) : c.colors.length > 1 ? 'fM' : c.colors ? 'f' + c.colors : 'fC';
  // In the old border every land is brown stone, and its text box runs from one of its colours to the next. Legendary lands add a gold edge.
  const landBox = c => { if (!c.types.includes('Land')) return ''; const all = [...new Set(c.fetch ? c.fetch.map(t => ({ Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' })[t]) : (c.mana || []).flatMap(m => [...m.add]))].filter(x => !'CA'.includes(x)), k = !all.length ? ['C'] : all.length > 3 ? ['M'] : all;
    const v = p => (k.length > 1 ? k : [k[0], k[0]]).map((x, i, l) => `var(--${p}${x}) ${l.length === 2 ? 22 + i * 56 : 10 + i * 40}%`).join(','); return ` land${/Legendary/.test(c.type) ? ' leg' : ''}${/Basic/.test(c.type) ? ' basic' : ''}" style="--lb:linear-gradient(90deg,${v('b')});--le:linear-gradient(90deg,${v('e')})`; };
  const art = n => PM.PAINTED.has(n) ? ` style="background-image:${url(`art/${CARDS[n].art}.webp`)}"` : '';
  // Stand-in for a card that has no painting yet: the mana it costs or makes.
  const motif = c => c.mana ? [...new Set(c.mana.map(m => m.add).join(''))].slice(0, 3).map(sym).join('') : c.fetch ? sym('T') : c.colors ? c.colors.split('').map(sym).join('') : sym('C');
  const wide = (n, c) => { const k = n.length + PM.parseCost(c.cost).length * 3; return k > 27 ? ' vlong' : k > 21 ? ' long' : ''; };
  // The old border has a smaller text box, so its text size is picked by how many lines the rules take.
  const OLD = [5.6, 5.1, 4.7, 4.3, 3.95, 3.6, 3.3, 3], small = t => OLD.findIndex(s => { const wide = 73 / (s * .455); return t.split('\n').reduce((h, l) => h + Math.ceil(l.replace(/\{\w+\}/g, '##').length / wide) * s * 1.1 + s * .2, 0) < 33.2; });
  // top: only the name and the painting, for a card that lies under another one
  function card(n, top) {
    const c = CARDS[n], pt = c.pt || c.loyalty && [c.loyalty], len = c.text.length + (pt ? 45 : 0) + (/LEVEL/.test(c.text) ? 120 : 0);
    const rules = c.text.split('\n').map(l => `<div>${syms(esc(l)).replace(/\(([^)]*(?:\([^)]*\)[^)]*)*)\)/g, '<i>($1)</i>')}</div>`).join('');
    const done = PM.PAINTED.has(n);
    return `<div class="card ${frame(c)}${landBox(c)}" data-card="${esc(n)}" role="img" aria-label="${esc(`${n}. ${c.cost}. ${c.type}. ${c.text}`)}"><div class="art${done ? '' : ' noart'}"${art(n)}>${done ? '' : `<span>${motif(c)}</span>Painting to come`}</div><div><div class="top"><span class="name${wide(n, c)}">${esc(n)}</span>${c.cost ? `<span class="costs">${cost(c)}</span>` : ''}</div>${top ? '' : `<div class="low"><div class="type${c.type.length > 33 ? ' long' : ''}">${esc(c.type)}</div><div class="rules${len > 400 ? ' xs xxs' : len > 290 ? ' xs' : len > 150 ? ' s' : ''}${String(pt || '').replace(/<[^>]*>/g, '').length > 4 ? ' bigpt' : ''}" style="--os:${OLD.at(small(c.text))}cqw">${rules}</div>${pt ? `<div class="pt"${c.loyalty ? ' title="Loyalty"' : ''}>${pt.join('/')}</div>` : ''}</div>`}</div></div>`;
  }
  // A last check on each card as it appears: if its words still don't fit, as with a stand-in font, take them down a step at a time.
  function snug(cards) {
    // Sizes from the layout, which a tilted card in the hand doesn't change.
    const over = r => { const c = getComputedStyle(r), px = k => parseFloat(c[k]) || 0, l = [...r.children], H = r.closest('.low').parentNode.offsetHeight; return l.length && (l.reduce((h, e) => h + e.offsetHeight, px('rowGap') * (l.length - 1)) > r.clientHeight - px('paddingTop') - px('paddingBottom') + 1 || r.offsetHeight > H * .44); };
    let bad = cards.map(c => c.querySelector('.rules')).filter(r => r && over(r));
    for (let i = 0; bad.length && i < 14; i++) { for (const r of bad) r.style.fontSize = parseFloat(getComputedStyle(r).fontSize) * .94 + 'px'; bad = bad.filter(over); }
    const wide = e => e && e.scrollWidth > e.clientWidth + 1; let long = cards.flatMap(c => [...c.querySelectorAll('.name,.type')]).filter(wide);
    for (let i = 0; long.length && i < 10; i++) { for (const e of long) e.style.fontSize = parseFloat(getComputedStyle(e).fontSize) * .94 + 'px'; long = long.filter(wide); }
  }
  new MutationObserver(l => { const c = l.flatMap(m => [...m.addedNodes]).flatMap(n => n.nodeType !== 1 ? [] : n.matches('.card') ? [n] : [...n.querySelectorAll('.card')]); if (c.length) snug(c); }).observe(document.documentElement, { childList: true, subtree: true });
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => snug([...document.querySelectorAll('.card')]));
  // A little sign for each kind of counter, so it is told by more than its color.
  const SIGN = { loyalty: '<path d="M3 4h4l5 4 5-4h4v7c0 5-4 8-9 11-5-3-9-6-9-11z"/>', charge: '<path d="M13 1L4 14h6l-2 9 10-14h-6z"/>', level: '<path d="M12 3l9 9h-5v9H8v-9H3z"/>', time: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm-1.200 4h2.400v5.500l4 2.300-1.200 2-5.200-3z" fill-rule="evenodd"/>', shield: '<path d="M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z"/>', fade: '<path d="M15 2a10 10 0 1 0 7 15A9 9 0 0 1 15 2z"/>', age: '<path d="M5 2h14v3l-5 7 5 7v3H5v-3l5-7-5-7z"/>', mining: '<path d="M3 8C8 2 16 2 21 8l-2 1c-2-2-4-3-6-3v2l1 14h-4l1-14V6C9 6 7 7 5 9z"/>', depletion: '<path d="M12 2c4 6 7 9 7 13a7 7 0 0 1-14 0c0-4 3-7 7-13z"/>', soot: '<path d="M6 20a5 5 0 0 1 0-9 6 6 0 0 1 11-3 6 6 0 0 1 1 12z"/>', fuse: '<path d="M10 8a7 7 0 1 0 5 3l2-3 3 1 1-2-5-2-3 4z"/>' };
  const pip = k => SIGN[k] ? `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SIGN[k]}</svg>` : '';
  // o: { cls, tag, pt, counters, flag, act }
  function tile(n, o = {}) {
    const c = CARDS[n], f = o.faceDown ? 'fC' : frame(c) + (c.types.includes('Land') ? ' stone' + (/Basic/.test(c.type) ? ' basic' : '') : ''), nl = (o.faceDown ? 'Face down' + (o.mine ? ': ' + n : '') : n).length;
    return `<button class="tile ${f} ${o.cls || ''}"${o.faceDown && !o.mine ? '' : ` data-card="${esc(n)}"`} data-a="${o.act || ''}"${o.k ? ` data-k="${o.k}"` : ''}${o.dis ? ' disabled' : ''}><span class="pic"${o.faceDown ? ` style="background-image:url(${src('art/face-down.webp')})"` : art(n)}></span>${o.faceDown || PM.PAINTED.has(n) ? '' : `<span class="motif"><span>${motif(c)}</span></span>`}<span class="nm" style="--nl:${nl}">${o.faceDown ? 'Face down' + (o.mine ? ': ' + esc(n) : '') : esc(n)}</span>${o.cost && c.cost ? `<span class="cs">${cost(c)}</span>` : ''}${o.flag ? `<span class="fl">${esc(o.flag)}</span>` : ''}${o.pt ? `<span class="bp">${o.pt}</span>` : ''}${o.counters && o.counters.length ? `<span class="cts">${o.counters.map(x => `<span class="ct ${x.kind}" title="${x.say}" aria-label="${x.say}">${pip(x.kind)}<b>${x.t}</b>${SIGN[x.kind] ? `<i>${x.kind}</i>` : ''}</span>`).join('')}</span>` : ''}</button>`;
  }
  // A card held in the hand: exactly the full card, only smaller.
  const handCard = (n, o) => `<button class="hc ${o.cls || ''}" data-card="${esc(n)}" data-a="${o.act}" data-k="${o.k}">${card(n)}</button>`;
  Object.assign(PM, { src, url, faceArt, covers, pip, handHTML: handCard, esc, sym, syms, cardHTML: card, tileHTML: tile, artOf: art });
})();
