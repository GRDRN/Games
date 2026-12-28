(() => {
  const $ = (s, r = document) => r.querySelector(s), games = [...document.querySelectorAll('.g')], tabs = [...document.querySelectorAll('nav a')];

  // The genre lives in the address (#/racing), so the back button works and a filtered list can be shared
  function filter() {
    const want = location.hash.replace(/^#\/?/, ''), tab = tabs.find(a => a.dataset.g === want) || tabs[0], genre = tab.dataset.g;
    tabs.forEach(a => { a.classList.toggle('on', a === tab); a === tab ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    let n = 0;
    games.forEach(g => { g.hidden = !!genre && g.dataset.genre !== genre; if (!g.hidden) n++; });
    $('#count').textContent = `${n} ${genre ? (tab.dataset.n || tab.textContent) + ' ' : ''}${n === 1 ? 'game' : 'games'}`;
    const nav = tab.parentNode; nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
  }
  addEventListener('hashchange', () => { filter(); scrollTo(0, 0); });
  filter();

  // Most played first, and games with equal plays by what was added or updated last. The order in index.html is only the
  // stand-in for when the counter can't be reached. The last answer is kept, so a return visit starts in the right order.
  const main = $('main'), sorts = [...document.querySelectorAll('.sort button')], KEEP = 'grdrn.counts';
  const read = (box, k) => { try { return box.getItem(k); } catch { return null; } }, keep = (box, k, v) => { try { box.setItem(k, v); } catch { /* not kept */ } };
  let info = {}, by = read(sessionStorage, 'grdrn.sort') === 'new' ? 'new' : 'plays', touched = false;
  try { info = JSON.parse(read(localStorage, KEEP)) || {}; } catch { /* none yet */ }
  const of = g => info[g.id] || [0, 0, 0], day = t => new Date(t * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(new Date(t * 1000).getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
  games.forEach(g => { const p = document.createElement('p'); p.className = 'stat'; $('h2', g).after(p); });
  function show(order) {
    games.forEach(g => {
      const [n, updated, added] = of(g), bits = [];
      if (n) bits.push(`<b>${n.toLocaleString('en-US')}</b> ${n === 1 ? 'play' : 'plays'}`);
      if (updated) bits.push(`${updated - added > 86400 ? 'Updated' : 'Added'} ${day(updated)}`);
      $('.stat', g).innerHTML = bits.map(b => `<span>${b}</span>`).join('');
    });
    sorts.forEach(b => b.setAttribute('aria-pressed', b.dataset.s === by));
    if (order) [...games].sort((a, b) => (by === 'plays' && of(b)[0] - of(a)[0]) || of(b)[1] - of(a)[1]).forEach(g => main.append(g));
  }
  const ready = () => document.documentElement.classList.remove('wait');
  // New numbers never move the cards under someone who has started looking around
  ['pointerdown', 'keydown', 'wheel', 'scroll'].forEach(e => addEventListener(e, () => { touched = true; }, { passive: true }));
  const load = () => fetch(PLAYS.API).then(r => r.ok ? r.json() : Promise.reject()).then(j => { info = j; keep(localStorage, KEEP, JSON.stringify(j)); show(!touched); }).catch(() => {}).finally(ready);
  sorts.forEach(b => b.addEventListener('click', () => { by = b.dataset.s; keep(sessionStorage, 'grdrn.sort', by); show(true); }));
  show(true); if (Object.keys(info).length) ready(); else setTimeout(ready, 1500);
  load(); addEventListener('pageshow', e => { if (e.persisted) load(); });

  const sheet = $('#sheet');
  let open = '';
  games.forEach(g => g.addEventListener('click', e => { if (e.target.closest('a')) PLAYS.count(g.id); }));
  $('.play', sheet).addEventListener('click', () => PLAYS.count(open));
  games.forEach(g => $('.how', g).addEventListener('click', () => {
    open = g.id;
    $('#sh').textContent = $('h2', g).textContent;
    $('#sb').replaceChildren($('template', g).content.cloneNode(true));
    const from = $('.play', g), play = $('.play', sheet);
    play.href = from.href; play.target = from.target; play.rel = from.rel;
    sheet.showModal();
  }));
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.how')) sheet.close(); });
})();
