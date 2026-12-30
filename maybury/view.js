// Turns cards into HTML: the full card, and the smaller tile used on the table.
(function () {
  const E = BR, { CARDS } = E;
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const GLYPH = { // mountain, wave, moon, leaf, bell, standing stone
    R: '<path d="M1 21 9.500 4l3.400 6.600L15.500 7 23 21zM9.500 8.500 7 13.500l2.200-.9 1.500 1.700 1.300-1.900z" fill-rule="evenodd"/>',
    U: '<path d="M2 21c-1-9 4-17 12-17 5 0 8 4 8 8-2-3-5-4-7-2.500-2.500 2-1 5.500 3 5.500 1.500 0 3-.4 4-1v7z"/>',
    B: '<path d="M16 2.500A10 10 0 1 0 21.500 16 8.200 8.200 0 0 1 16 2.500z"/>',
    G: '<path d="M21 2C9 2 3 8 4 16l-2.500 5 2.200 1L6 18.500C15 19.500 21 13 21 2zM7 15.500C9 11 12 8 16.500 6 13 9.500 10 12.500 7 15.500z" fill-rule="evenodd"/>',
    W: '<path d="M10.500 1.500h3v2.200c3.800.8 5 4 5.200 7.800.2 3 1.200 4.700 2.800 6v1.500h-19V17.500c1.600-1.300 2.600-3 2.800-6 .2-3.800 1.400-7 5.200-7.800zM9.300 20.300h5.400a2.700 2.700 0 0 1-5.400 0z"/>',
    C: '<path d="M8 22 6.500 9 10 2.500l5 1 2.500 7L16.500 22z"/>',
  };
  const WORD = { W: 'white', U: 'blue', B: 'black', R: 'red', G: 'green', C: 'colorless' };
  const sym = s => s === 'T' ? '<span class="m T" aria-label="tap"><svg viewBox="0 0 24 24"><path d="M4 21C4 11 8 7 14 7V2l8 8-8 8v-5c-5 0-8 2-10 8z"/></svg></span>' : `<span class="m ${/\d/.test(s) ? 'n' : s}" aria-label="${WORD[s] || s + ' of any color'}">${GLYPH[s] ? `<svg viewBox="0 0 24 24">${GLYPH[s]}</svg>` : s}</span>`;
  const syms = t => t.replace(/\{(\w+)\}/g, (_, s) => sym(s));
  const pips = str => E.parseCost(str).map(sym).join('');
  const frame = c => c.colors.length > 1 ? 'fM' : 'f' + (c.colors || 'C');
  const pic = f => ` style="background-image:url(art/${f}.webp)"`;
  const artOf = n => pic(CARDS[n].art);
  const HELP = { Rise: 'While this is a land, pay this at any time to turn it face up. It can’t pay for itself.', Refrain: 'You may cast this from your graveyard for this cost. Then exile it.', Drift: 'Pay this and discard this card from your hand: Draw a card.' };
  const strip = d => (d.colors || 'C').split('').map(k => `${sym(k)} ${E.LAND[k]}`).join(' or ');
  function card(n) {
    const c = CARDS[n], help = c.text.length < 150;
    const rules = c.text.split('\n').map(l => { const k = /^(Rise|Refrain|Drift) /.exec(l); return `<div>${k ? '<b>' + syms(esc(l)) + '</b>' + (help ? ` <i>(${HELP[k[1]]})</i>` : '') : syms(esc(l))}</div>`; }).join(''), len = c.text.length + (help && /Rise|Refrain|Drift/.test(c.text) ? 95 : 0);
    return `<div class="card ${frame(c)}" role="img" aria-label="${esc(`${n}. Cost ${c.cost}. ${c.type}. ${c.text}. Plays as ${E.landName({ name: n })}.`)}"><div class="art"${artOf(n)}></div><div><div class="top${n.length > 18 ? ' long' : ''}">${esc(n)}</div><span class="costs">${pips(c.cost)}</span><div class="low"><div class="type${c.type.length > 26 ? ' long' : ''}">${esc(c.type)}</div>${c.pt ? `<div class="pt">${c.pt[0]}/${c.pt[1]}</div>` : ''}<div class="rules${len > 230 ? ' xs' : len > 130 ? ' s' : ''}">${rules}</div><div class="strip">Plays as ${strip(c)}</div></div></div></div>`;
  }
  // o: { cls, pt, count, flag, act, k, cost, dis }. A face-down card shows its land; its owner also sees its name.
  function tile(c, o = {}) {
    const d = CARDS[c.name], name = o.name ?? c.name;
    if (c.buried) { const L = E.landColors(c); return `<button class="tile bur ${o.cls || ''}" data-a="${o.act || ''}"${o.k ? ` data-k="${o.k}"` : ''} aria-label="${esc(E.landName(c) + (name ? ', ' + name : '') + (c.tapped ? ', tapped' : ''))}"><span class="pic"${pic('land-' + L[0])}></span>${L[1] ? `<span class="pic half2"${pic('land-' + L[1])}></span>` : ''}<span class="gl">${[...L].map(sym).join('')}</span>${name ? `<span class="nm${d.rise ? ' rises' : ''}">${esc(name)}</span>` : ''}${o.flag ? `<span class="fl">${esc(o.flag)}</span>` : ''}</button>`; }
    return `<button class="tile ${frame(d)} ${o.cls || ''}" data-a="${o.act || ''}"${o.k ? ` data-k="${o.k}"` : ''}><span class="pic"${artOf(c.name)}></span><span class="nm${c.name.length > 14 ? ' long' : ''}">${esc(c.name)}</span>${o.cost && d.cost ? `<span class="cs">${pips(d.cost)}</span>` : ''}${o.flag ? `<span class="fl">${esc(o.flag)}</span>` : ''}${o.mod ? `<span class="md${o.mod.includes('−') ? ' down' : ''}">${o.mod}</span>` : ''}${o.pt ? `<span class="bp${o.ptc || ''}">${o.pt}</span>` : ''}${o.count ? `<span class="ct">${o.count}</span>` : ''}</button>`;
  }
  const hand = (n, o) => `<button class="hc ${o.cls || ''}" data-a="${o.act}" data-k="${o.k}">${card(n)}</button>`;
  Object.assign(E, { esc, sym, syms, pips, cardHTML: card, tileHTML: tile, handHTML: hand, artOf, strip });
})();
