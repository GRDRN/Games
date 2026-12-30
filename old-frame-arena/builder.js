// The page where you build a deck: the cards of the format on one side, the deck on the other, and the window that reads a pasted list.
PM.builder = ui => {
  const { CARDS, DECKS, esc, sym, tileHTML, mine: my } = PM, { B, panel, app, kind } = ui, $ = q => document.querySelector(q);
  // What is on show: the deck, where new cards go, the filters, and which half a narrow screen shows.
  let k = null, to = 'main', tab = 'cards', shown = 0, sure = '', find = { q: '', ink: new Set(), type: '', mv: '' }, imp = null, note = '';
  const STEP = 48, TYPES = ['Creature', 'Instant', 'Sorcery', 'Enchantment', 'Artifact', 'Planeswalker', 'Land'], KINDS = ['Creatures', 'Instants and sorceries', 'Artifacts, enchantments and more', 'Lands'], D = () => my.decks[k], count = my.count;
  const inks = n => { const c = CARDS[n]; return c.types.includes('Land') ? [...new Set((c.fetch ? c.fetch.map(t => ({ Plains: 'W', Island: 'U', Swamp: 'B', Mountain: 'R', Forest: 'G' })[t]) : (c.mana || []).flatMap(m => [...m.add])).filter(x => 'WUBRG'.includes(x)))] : [...(c.colors || '')]; };
  const order = (a, b) => (kind(a) === 3) - (kind(b) === 3) || CARDS[a].mv - CARDS[b].mv || a.localeCompare(b), have = n => my.total(D(), n);
  function found() {
    const { q, ink, type, mv } = find, w = q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/\s+/).filter(Boolean), low = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    // A card fits the chosen colors if it needs no others. Colorless on its own shows only colorless cards.
    const l = my.pool(D().fmt).filter(n => { const c = CARDS[n], i = inks(n), hay = low(`${n} ${c.type} ${c.text}`); if (type && !c.types.includes(type) || mv !== '' && (kind(n) === 3 || (mv === '6' ? c.mv < 6 : c.mv !== +mv))) return false; if (ink.size && !(i.length ? i.every(x => ink.has(x)) || kind(n) === 3 && i.some(x => ink.has(x)) : ink.has('C'))) return false; return w.every(x => hay.includes(x)); });
    const near = n => w.length ? (low(n).startsWith(w.join(' ')) ? 0 : w.every(x => low(n).includes(x)) ? 1 : 2) : 0; return l.sort((a, b) => near(a) - near(b) || order(a, b));
  }

  // A real card that the search can't show: not in the game yet, or not allowed in this format. Only when no card on show has that name.
  const plainly = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '');
  function absent(l) {
    const q = plainly(find.q).trim().replace(/ +/g, ' '); if (q.length < 3) return ''; const w = q.split(' '), fits = n => { const t = plainly(n); return t.startsWith(q) || (' ' + t).includes(' ' + w[0]) && w.every(x => t.includes(x)); }, exact = n => plainly(n) === q; if (l.some(exact)) return '';
    const near = (a, b) => exact(b) - exact(a) || plainly(b).startsWith(q) - plainly(a).startsWith(q) || a.localeCompare(b), f = D().fmt, title = ui.forms()[f].title, out = (PM.ABSENT || []).filter(n => fits(n)), here = Object.keys(CARDS).filter(n => !CARDS[n].token && !CARDS[n].half && fits(n) && !my.limit(f, n));
    const no = n => f === 'premodern' && n[0] === '*', name = n => n.replace(/^\*/, ''); let gone = out.filter(n => !no(n)).map(name).sort(near), bad = [...out.filter(no).map(name), ...here].sort(near); if (l.some(fits) || l.length && q.length < 6) { gone = gone.filter(exact); bad = bad.filter(exact); }
    const say = (l, one, many) => l.length ? `<p><b>${l.slice(0, 5).map(esc).join('</b>, <b>')}</b>${l.length > 5 ? ` and ${l.length - 5} more` : ''} ${l.length > 1 ? many : one}</p>` : ''; return say(gone, "isn't in the game yet.", "aren't in the game yet.") + say(bad, `isn't allowed in ${esc(title)}.`, `aren't allowed in ${esc(title)}.`);
  }

  // ---------- the page ----------
  const steps = (n, where, l) => `<button data-a="b-less:${where}:${esc(n)}" aria-label="One ${esc(n)} less" ${l ? '' : 'disabled'}>−</button><b>${l}</b><button data-a="b-more:${where}:${esc(n)}" aria-label="One more ${esc(n)}" ${have(n) < my.limit(D().fmt, n) ? '' : 'disabled'}>+</button>`;
  const inTo = n => { const x = D()[to].find(y => y[0] === n); return x ? x[1] : 0; };
  const cell = n => `<div class="bc${have(n) ? ' in' : ''}" data-n="${esc(n)}">${tileHTML(n, { act: 'peek:' + n, cost: true, flag: my.limit(D().fmt, n) === 1 ? 'Only one allowed' : '' })}<div class="bs">${steps(n, to, inTo(n))}</div></div>`;
  function grid(more) {
    const l = found(), g = $('#b-grid'); shown = Math.min(l.length, (more ? shown : 0) + STEP); if (more) g.insertAdjacentHTML('beforeend', l.slice(g.children.length, shown).map(cell).join('')); else g.innerHTML = l.slice(0, shown).map(cell).join('');
    const not = absent(l); $('#b-not').innerHTML = not; $('#b-more').innerHTML = !l.length ? not ? '' : '<p>No card fits. Try fewer filters.</p>' : shown < l.length ? B('b-show', `Show more (${l.length - shown} left)`) : ''; $('#b-found').textContent = `${l.length} card${l.length === 1 ? '' : 's'}`;
  }
  function list() {
    const d = D(), curve = Array(8).fill(0); for (const [n, q] of d.main) if (kind(n) < 3) curve[Math.min(7, CARDS[n].mv)] += q; const top = Math.max(1, ...curve), spells = curve.reduce((a, b) => a + b, 0), avg = spells ? d.main.reduce((s, [n, q]) => s + (kind(n) < 3 ? CARDS[n].mv * q : 0), 0) / spells : 0;
    const row = ([n, q], where) => { const bad = have(n) > my.limit(d.fmt, n); return `<div class="br${bad ? ' bad' : ''}"><button class="bn" data-a="peek:${esc(n)}"><i style="background-image:${PM.url(`art/${CARDS[n].art}.webp`)}"></i><span>${esc(n)}</span><em>${PM.parseCost(CARDS[n].cost).map(s => s.includes('/') ? s : sym(s)).join('')}</em></button><div class="bs">${steps(n, where, q)}</div><button class="mv" data-a="b-move:${where}:${esc(n)}" aria-label="Move one ${esc(n)} to the ${where === 'main' ? 'sideboard' : 'main deck'}">${where === 'main' ? 'Side' : 'Main'}</button></div>`; };
    const group = (l, where) => KINDS.map((t, i) => { const x = l.filter(y => kind(y[0]) === i && !(i === 3 && where === 'main' && my.basic(y[0]) && Object.values(my.LAND).includes(y[0]))).sort((a, b) => order(a[0], b[0])); return x.length ? `<h4>${t} <span>${count(x)}</span></h4>${x.map(y => row(y, where)).join('')}` : ''; }).join('');
    const basics = Object.entries(my.LAND).map(([c, n]) => { const x = d.main.find(y => y[0] === n), q = x ? x[1] : 0; return `<div class="bl"><button data-a="b-less:main:${n}" aria-label="One ${n} less" ${q ? '' : 'disabled'}>−</button><span>${sym(c)}<b>${q}</b></span><button data-a="b-more:main:${n}" aria-label="One more ${n}">+</button></div>`; }).join(''), bad = my.problems(d), m = count(d.main), s = count(d.side), spare = 60 - m;
    return `${bad.length ? `<div class="why">${bad.slice(0, 5).map(t => `<p>${esc(t)}</p>`).join('')}${bad.length > 5 ? `<p>And ${bad.length - 5} more.</p>` : ''}</div>` : '<div class="why fine"><p>Ready to play.</p></div>'}
      ${d.miss ? `<div class="why miss"><p><b>Not in the game yet:</b> ${d.miss.map(esc).join(', ')}.</p>${B('b-nomiss', 'Dismiss', 'quiet')}</div>` : ''}
      <h3>Main deck <span>${m}</span></h3>${group(d.main, 'main') || '<p class="soft">Tap + on a card to add it.</p>'}
      <h4>Basic lands <span>${count(d.main.filter(x => my.basic(x[0])))}</span></h4><div class="bls">${basics}</div>${spare > 0 && d.main.some(x => CARDS[x[0]].colors) ? `<div class="go">${B('b-lands', `Fill the last ${spare} with basic lands`)}</div>` : ''}
      <h3>Sideboard <span>${s} of 15</span></h3>${group(d.side, 'side') || '<p class="soft">Optional. Pick Sideboard above the cards, then tap +.</p>'}
      <h3>Mana curve</h3>${spells ? `<div class="curve" role="img" aria-label="${curve.map((n, i) => `${n} at ${i}${i === 7 ? ' or more' : ''}`).join(', ')}">${curve.map((n, i) => `<div><b>${n || ''}</b><i style="height:${n / top * 62}px"></i><span>${i}${i === 7 ? '+' : ''}</span></div>`).join('')}</div><p class="soft">${ui.tally(k)} Average cost ${avg.toFixed(1)}.</p>` : '<p class="soft">Shows once the deck has spells.</p>'}`;
  }
  const size = () => { const d = D(), m = count(d.main), s = count(d.side); return `<b>${m}</b>${m < 60 ? ' of 60' : ''}${s ? ` + ${s}` : ''}`; };
  // After a change only the counts and the list are drawn again, so nothing jumps.
  function fresh(names) {
    const el = $('#b-list'), y = el.scrollTop; el.innerHTML = list(); el.scrollTop = y; const ok = my.ready(k); for (const e of document.querySelectorAll('.b-size')) e.innerHTML = size(); $('#b-play').disabled = !ok;
    for (const c of document.querySelectorAll('#b-grid .bc')) if (!names || names.includes(c.dataset.n)) { c.classList.toggle('in', !!have(c.dataset.n)); c.querySelector('.bs').innerHTML = steps(c.dataset.n, to, inTo(c.dataset.n)); }
  }
  function changed(names) { sure = ''; note = my.put(k, D()) ? '' : 'This device isn\'t saving decks. Copy your list before you leave.'; const n = $('#b-note'); n.textContent = note; n.hidden = !note; fresh(names); }
  function page(key) {
    if (k !== key) { k = key; to = 'main'; sure = ''; find = { q: '', ink: new Set(), type: '', mv: '' }; tab = count(D().main) ? 'deck' : 'cards'; }
    const d = D(), opt = (l, v) => l.map(([a, t]) => `<option value="${a}"${String(a) === v ? ' selected' : ''}>${t}</option>`).join('');
    app.innerHTML = `<div class="build" data-tab="${tab}"><header>${B('back', '‹<span> Done</span>', 'bk')}<input id="b-name" maxlength="40" value="${esc(d.name)}" aria-label="Deck name" autocomplete="off" spellcheck="false"><span class="fm">${ui.forms()[d.fmt].title}</span><button data-a="b-menu" class="dots" aria-label="More">More</button><button id="b-play" class="main" data-a="use:0:${k}">Play</button></header>
      <p id="b-note" ${note ? '' : 'hidden'}>${note}</p>
      <nav>${[['cards', 'Cards'], ['deck', 'Deck']].map(([t, w]) => `<button data-a="b-tab:${t}" aria-pressed="${tab === t}">${w}${t === 'deck' ? ` <span class="b-size">${size()}</span>` : ''}</button>`).join('')}</nav>
      <div class="halves"><section class="pool" aria-label="Cards"><div class="filt"><input id="b-q" type="search" placeholder="Name, type or rules text" value="${esc(find.q)}" aria-label="Search cards" autocomplete="off" spellcheck="false"><div class="inks" role="group" aria-label="Colors">${[...'WUBRGC'].map(c => `<button data-a="b-ink:${c}" aria-pressed="${find.ink.has(c)}" aria-label="${{ W: 'White', U: 'Blue', B: 'Black', R: 'Red', G: 'Green', C: 'Colorless' }[c]}">${sym(c)}</button>`).join('')}</div>
        <select id="b-type" aria-label="Type">${opt([['', 'Any type'], ...TYPES.filter(t => t !== 'Planeswalker' || d.fmt === 'classic').map(t => [t, t])], find.type)}</select><select id="b-mv" aria-label="Cost">${opt([['', 'Any cost'], ...[0, 1, 2, 3, 4, 5].map(n => [n, `Cost ${n}`]), ['6', 'Cost 6+']], find.mv)}</select>
        <div class="into" role="group" aria-label="Add to">${[['main', 'Main deck'], ['side', 'Sideboard']].map(([t, w]) => `<button data-a="b-to:${t}" aria-pressed="${to === t}">${w}</button>`).join('')}</div><span id="b-found" class="soft" aria-live="polite"></span></div><div id="b-not" aria-live="polite"></div><div id="b-grid"></div><div id="b-more"></div></section>
        <section class="list" id="b-list" aria-label="Your deck"></section></div></div>`;
    grid(); fresh([]); ui.draw();
  }

  // ---------- windows ----------
  const readout = () => {
    const r = my.parse(imp.text), all = [...r.main, ...r.side], here = $('#i-out'); if (!here) return r; if (!all.length && !r.miss.length) { here.innerHTML = imp.text.trim() ? '<p>No cards found in this text.</p>' : ''; $('#i-ok').disabled = true; return r; }
    const no = f => [...new Set(all.map(x => x[0]))].filter(n => !my.limit(f, n)), bad = no(imp.fmt), other = bad.length && Object.keys(ui.forms()).filter(f => f !== imp.fmt && !no(f).length).map(f => ui.forms()[f].title);
    here.innerHTML = `<p><b>${count(r.main)} main deck, ${count(r.side)} sideboard.</b>${!r.miss.length && !bad.length ? ' Every card is in the game and allowed.' : ''}</p>${r.miss.length ? `<p class="warn">Not in the game yet, so left out: ${r.miss.map(esc).join(', ')}.</p>` : ''}${bad.length ? `<p class="warn">Not allowed in ${ui.forms()[imp.fmt].title}: ${bad.map(esc).join(', ')}.${other.length ? ` The whole list is allowed in ${other.join(' and ')}.` : ''}</p>` : ''}`; $('#i-ok').disabled = !all.length; return r;
  };
  // What a picture didn't show clearly: its title strip, the likeliest names and a box for another one.
  const unsure = () => {
    const here = $('#i-ask'); if (!here) return; const l = imp.doubt || []; here.innerHTML = l.length ? `<p class="warn"><b>${l.length === 1 ? 'One card' : `${l.length} cards`} in the picture could not be read.</b> Pick each name, or leave it out.</p><datalist id="i-names">${my.pool(imp.fmt).map(c => `<option value="${esc(c.name || c)}">`).join('')}</datalist>${l.map((d, i) => `<div class="iq">${d.pic ? `<img src="${d.pic}" alt="">` : `<code>${esc(d.text || '')}</code>`}<span>${d.main + d.side}×</span>${d.guess.filter(n => CARDS[n]).slice(0, 2).map(n => B(`b-is:${i}:${esc(n)}`, esc(n))).join('')}<input list="i-names" data-ask="${i}" placeholder="Another card" aria-label="Name of this card" autocomplete="off">${B(`b-is:${i}:`, 'Leave out')}</div>`).join('')}` : '';
  };
  const settleAsk = (i, n) => {
    const d = imp.doubt[i]; imp.doubt.splice(i, 1);
    if (n) { let [main, side = ''] = imp.text.split(/\n+Sideboard\n/); if (d.main) main += `\n${d.main} ${n}`; if (d.side) side += `${side ? '\n' : ''}${d.side} ${n}`; imp.text = main.trim() + (side ? `\n\nSideboard\n${side}` : ''); $('#i-text').value = imp.text; readout(); for (const o of imp.doubt) o.guess = [n, ...o.guess.filter(x => x !== n)]; } unsure();
  };
  let reading = 0;
  async function picture(f) {
    const me = ++reading, mine = imp, on = () => me === reading && imp === mine && $('#i-text'); tip('Opening the picture'); $('#i-ok').disabled = true;
    try {
      PM.reader.format = imp.fmt; const r = await PM.reader.read(f, t => on() && tip(t)); if (!on()) return; if (!r.cards) { readout(); return tip('No cards found in this picture. A sharper or larger one may work.'); }
      given(r.text, 'Deck from a picture'); imp.doubt = r.doubt; unsure(); tip('Done. Check the list against your picture.');
    } catch { if (on()) { readout(); tip('That picture can\'t be read.'); } } finally { if (me === reading) PM.reader.stop(); }
  }
  const halt = () => { if (reading++) PM.reader.stop(); };
  const tip = t => { const e = $('#i-tip'); if (e) e.textContent = t; }, given = (text, name) => { const r = my.parse(text); imp.text = text; name = r.name || name; if (name && (!imp.name || imp.name === imp.auto)) { imp.name = imp.auto = name; $('#i-name').value = name; } if (r.fmt) { imp.fmt = r.fmt; $('#i-fmt').value = r.fmt; } $('#i-text').value = text; tip(''); readout(); };
  // Older deck files aren't in UTF-8, which would spoil names such as Juzám Djinn.
  const words = b => { try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1252').decode(b); } };
  const views = {
    import() {
      imp = imp || { text: '', name: '', fmt: ui.format() };
      panel('Import deck', `<div class="imp"><div><label class="fl" for="i-text">Paste a list from any deck app or site, or open a picture of a deck.</label><textarea id="i-text" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="4 Wild Mongrel&#10;3 Wooded Foothills (ONS)&#10;&#10;2 Naturalize (ONS) 273">${esc(imp.text)}</textarea></div><div><div class="irow"><span id="i-tip" class="soft" role="status"></span>${B('b-pic', 'From picture')}${B('b-file', 'From file')}${B('b-paste', 'Paste')}</div><input id="i-file" type="file" hidden><input id="i-pic" type="file" accept="image/*" hidden><div id="i-out" aria-live="polite"></div><div id="i-ask"></div>
        <div class="two2"><label class="fl">Format<select id="i-fmt">${Object.entries(ui.forms()).map(([f, x]) => `<option value="${f}"${f === imp.fmt ? ' selected' : ''}>${x.title}</option>`).join('')}</select></label><label class="fl">Deck name<input id="i-name" maxlength="40" value="${esc(imp.name)}" placeholder="My deck" autocomplete="off"></label></div></div></div>`, B('b-cancel', 'Cancel') + '<button id="i-ok" class="main" data-a="b-ok" disabled>OK</button>'); readout(); unsure();
    },
    start() { panel(`New ${ui.forms()[ui.format()].title} deck`, `<div class="ways"><div><h3>Start empty</h3><p>Pick every card yourself.</p>${B('b-new', 'Build a deck', 'main')}</div><div><h3>Bring a list</h3><p>Paste it, or open a file or a picture.</p>${B('b-import', 'Import a deck')}</div></div><h3>Or start from a tournament deck</h3><div class="decks">${ui.forms()[ui.format()].decks.map(n => `<button data-a="b-copy:${n}" style="background-image:linear-gradient(#0000 25%,#0c0911ee),${PM.url(`art/${PM.faceArt(n)}.webp`)}"><b>${esc(DECKS[n].name)}</b></button>`).join('')}</div>`, B('close', 'Close')); },
    bmenu() { panel(D().name, `<div class="modes wide">${B('b-out', 'Copy the list as text')}${B('b-cover', 'Change cover')}${B('b-double', 'Make a copy of this deck')}${my.ready(k) ? B('use:1:' + k, 'Let the computer play it') : ''}${B('b-drop', sure ? 'Tap again to delete it for good' : 'Delete this deck', sure ? 'danger' : '')}</div><p id="i-tip" class="soft" role="status"></p><textarea id="b-text" readonly hidden></textarea>`, B('close', 'Close', 'main')); },
    bcover() { const l = [...new Set([...D().main, ...D().side].map(x => x[0]))]; panel(`Cover for ${D().name}`, l.length ? `<div class="decks covers">${l.sort(order).map(n => `<button data-a="b-face:${esc(n)}" data-card="${esc(n)}" aria-pressed="${CARDS[n].art === DECKS[k].face}" style="background-image:linear-gradient(#0000 55%,#0c0911ee),${PM.url(`art/${CARDS[n].art}.webp`)}"><b>${esc(n)}</b></button>`).join('')}</div>` : '<p>Add some cards first.</p>', B('close', 'Close', 'main')); },
  };
  async function copy(text) {
    if (window.Droid && Droid.copy) { Droid.copy(text); return true; } try { await navigator.clipboard.writeText(text); return true; } catch { }
    const t = $('#b-text'); t.hidden = false; t.value = text; t.focus(); t.select(); try { return document.execCommand('copy'); } catch { return false; }
  }
  const split = v => { const i = v.indexOf(':'); return [v.slice(0, i), v.slice(i + 1)]; }, fresher = d => { const n = my.make(d); imp = null; ui.show(null); ui.open(n); };
  const acts = {
    'b-start'() { ui.show('start'); }, 'b-new'() { fresher({ name: 'New deck', fmt: ui.format(), main: [], side: [] }); }, 'b-import'() { imp = null; ui.show('import'); }, 'b-cancel'() { halt(); imp = null; ui.show(null); },
    'b-copy'(n) { const d = DECKS[n], f = Object.keys(ui.forms()).find(f => ui.forms()[f].has(n)); const c = Object.values(CARDS).find(c => c.art === d.face && [...d.main, ...d.side].some(x => x[0] === c.name)); fresher({ name: `My ${d.name}`, fmt: f, main: d.main, side: d.side, face: c ? c.name : '' }); },
    'b-ok'() { const r = readout(); fresher({ name: $('#i-name').value.trim() || r.name || 'My deck', fmt: imp.fmt, main: r.main, side: r.side, miss: r.miss }); },
    'b-file'() { $('#i-file').click(); }, 'b-pic'() { $('#i-pic').click(); }, 'b-is'(v) { const [i, n] = split(v); settleAsk(+i, n); },
    async 'b-paste'() { let t = ''; try { t = window.Droid && Droid.paste ? Droid.paste() : await navigator.clipboard.readText(); } catch { } if (!imp || !$('#i-text')) return; if (t) return given(t); $('#i-text').focus(); tip(window.Droid ? 'There is no text to paste.' : 'Hold the box and choose Paste.'); },
    'b-tab'(t) { tab = t; $('.build').dataset.tab = t; for (const b of document.querySelectorAll('.build nav button')) b.setAttribute('aria-pressed', b.dataset.a === 'b-tab:' + t); },
    'b-ink'(c) { find.ink.has(c) ? find.ink.delete(c) : find.ink.add(c); $(`[data-a="b-ink:${c}"]`).setAttribute('aria-pressed', find.ink.has(c)); grid(); },
    'b-to'(t) { to = t; for (const b of document.querySelectorAll('.into button')) b.setAttribute('aria-pressed', b.dataset.a === 'b-to:' + t); fresh(); }, 'b-show'() { grid(true); },
    'b-more'(v) { const [w, n] = split(v); if (have(n) >= my.limit(D().fmt, n)) return; my.add(D(), w, n); changed([n]); }, 'b-less'(v) { const [w, n] = split(v); if (!D()[w].some(x => x[0] === n)) return; my.add(D(), w, n, -1); changed([n]); },
    'b-move'(v) { const [w, n] = split(v); my.add(D(), w, n, -1); my.add(D(), w === 'main' ? 'side' : 'main', n); changed([n]); },
    'b-lands'() { my.lands(D()); changed(Object.values(my.LAND)); }, 'b-nomiss'() { delete D().miss; changed([]); },
    'b-menu'() { sure = ''; ui.show('bmenu'); }, 'b-cover'() { ui.show('bcover'); }, 'b-face'(n) { D().face = n; my.put(k, D()); ui.show(null); },
    async 'b-out'() { const ok = await copy(my.write(D())); tip(ok ? 'Copied. Paste it anywhere, also into Import on another device.' : 'Select the text below and copy it.'); if (!ok) $('#b-text').hidden = false; },
    'b-double'() { fresher({ ...D(), name: (D().name + ' 2').slice(0, 40) }); },
    'b-drop'() { if (!sure) { sure = k; return ui.show('bmenu'); } my.drop(k); k = null; sure = ''; ui.show(null); ui.back(); },
  };
  document.addEventListener('input', e => {
    const t = e.target; if (t.id === 'b-q') { find.q = t.value; grid(); } else if (t.id === 'b-name') { D().name = t.value.trim().slice(0, 40) || 'My deck'; my.put(k, D()); } else if (t.id === 'i-text') { imp.text = t.value; readout(); } else if (t.id === 'i-name') imp.name = t.value;
  });
  document.addEventListener('change', e => {
    const t = e.target; if (t.id === 'b-type' || t.id === 'b-mv') { find[t.id.slice(2)] = t.value; grid(); } else if (t.id === 'i-fmt') { imp.fmt = t.value; readout(); }
    else if (t.dataset.ask) { const n = my.parse('1 ' + t.value).main[0]; if (n) settleAsk(+t.dataset.ask, n[0]); else if (t.value) tip('That card is not in the game.'); }
    else if ((t.id === 'i-file' || t.id === 'i-pic') && t.files[0]) { const f = t.files[0]; t.value = ''; if (/^image\//.test(f.type) || /\.(png|jpe?g|webp|gif|bmp|avif|heic)$/i.test(f.name)) return picture(f); if (f.size > 200000) return tip('That file is too big for a decklist.'); f.arrayBuffer().then(x => imp && given(words(x), f.name.replace(/(\.[a-z]{2,6}){1,2}$/i, '').replace(/_+/g, ' ').trim().slice(0, 40))).catch(() => tip('That file can\'t be read.')); }
  });
  document.addEventListener('paste', e => { const f = imp && $('#i-text') && [...(e.clipboardData || { files: [] }).files].find(f => /^image\//.test(f.type)); if (f) { e.preventDefault(); picture(f); } });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'b-name' || e.target.id === 'b-q')) e.target.blur(); });
  const shelf = f => `<p>Build your own from ${my.pool(f).length} cards, or import a list. They are saved on this device.</p><div class="decks own">${my.of(f).map(n => ui.tile(n, `<span class="soft">${my.ready(n) ? `${count(DECKS[n].main)} cards` : ui.unfinished(n)}</span>`)).join('')}<button class="plus" data-a="b-start"><b>Build a deck</b></button><button class="plus" data-a="b-import"><b>Import a deck</b></button></div>`;
  // A deck left without a single card is not kept.
  const tidy = () => { for (const n in my.decks) { const d = my.decks[n]; if (!d.main.length && !d.side.length && !d.miss) my.drop(n); } };
  return { page, views, acts, shelf, tidy };
};
