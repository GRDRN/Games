(() => {
  const $ = (s, r = document) => r.querySelector(s), games = [...document.querySelectorAll('.g')], tabs = [...document.querySelectorAll('nav a')];

  // The front page shows only the featured games (listed on <main> in index.html) and a tile for each category in the menu
  const main = $('main'), cats = $('.cats'), featured = main.dataset.featured.split(' ').map(id => games.find(g => g.id === id)).filter(Boolean);
  const genres = tabs.filter(a => a.dataset.g && a.dataset.g !== 'all'), inGenre = a => games.filter(g => g.dataset.genre === a.dataset.g);
  $('#cats').append(...genres.filter(a => inGenre(a).length).map(a => {
    const list = inGenre(a), pic = $('.cover img', list.find(g => !featured.includes(g)) || list[0]).cloneNode(), tile = document.createElement('a'), name = document.createElement('b'), n = document.createElement('span');
    tile.href = a.getAttribute('href'); tile.className = 'cat'; tile.dataset.genre = a.dataset.g;
    name.textContent = a.textContent; n.textContent = `${list.length} ${list.length === 1 ? 'game' : 'games'}`;
    tile.append(pic, name, n);
    return tile;
  }));
  $('.all', cats).textContent = `See all ${games.length} games`;

  // The page lives in the address (#/racing), so the back button works and a category can be shared
  let view = '';
  function go() {
    const want = location.hash.replace(/^#\/?/, ''), tab = tabs.find(a => a.dataset.g === want) || tabs[0];
    view = tab.dataset.g;
    tabs.forEach(a => { a.classList.toggle('on', a === tab); a === tab ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    let n = 0;
    games.forEach(g => { g.hidden = view ? view !== 'all' && g.dataset.genre !== view : !featured.includes(g); if (!g.hidden) n++; });
    // An odd number of featured games gives the first one the whole row
    featured.forEach((g, i) => g.classList.toggle('lead', !view && !i && featured.length % 2 === 1));
    cats.hidden = !!view; $('.sort').hidden = !view || n < 2;
    $('#title').textContent = view === 'all' ? 'All games' : view ? tab.textContent : 'Featured';
    if (!view) n = games.length;
    $('#count').textContent = `${n} ${genres.includes(tab) ? (tab.dataset.n || tab.textContent) + ' ' : ''}${n === 1 ? 'game' : 'games'}`;
    const nav = tab.parentNode; nav.scrollLeft = tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2;
  }
  // Going back returns to the same spot on the page, and opening a category starts at its top
  history.scrollRestoration = 'manual';
  const spot = () => scrollTo(0, history.state?.y || 0);
  addEventListener('click', e => { if (e.target.closest('a')) history.replaceState({ y: scrollY }, ''); }, true);
  addEventListener('hashchange', () => { go(); show(true); spot(); });
  go();

  // In a category: most played first, and games with equal plays by what was added or updated last. The order in index.html is only the
  // stand-in for when the counter can't be reached. The last answer is kept, so a return visit starts in the right order.
  const sorts = [...document.querySelectorAll('.sort button')], KEEP = 'grdrn.counts';
  const read = (box, k) => { try { return box.getItem(k); } catch { return null; } }, keep = (box, k, v) => { try { box.setItem(k, v); } catch { /* not kept */ } };
  let info = {}, by = read(sessionStorage, 'grdrn.sort') === 'new' ? 'new' : 'plays', touched = false;
  try { info = JSON.parse(read(localStorage, KEEP)) || {}; } catch { /* none yet */ }
  const of = g => info[g.id] || [0, 0, 0], day = t => new Date(t * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(new Date(t * 1000).getFullYear() !== new Date().getFullYear() && { year: 'numeric' }) });
  games.forEach(g => { const p = document.createElement('p'); p.className = 'stat'; $('h2', g).after(p); });
  // The badge on a thumbnail: New for two days after a game is added, Updated for two days after it changes. The counter leaves the dates
  // alone when most of the games change at once, so upkeep across the site puts no badge on anything
  const DAYS = 2, fresh = t => t && Date.now() / 1000 - t < DAYS * 86400;
  games.forEach(g => { const b = document.createElement('span'); b.className = 'badge'; b.hidden = true; $('.cover', g).append(b); });
  function show(order) {
    games.forEach(g => {
      const [n, updated, added] = of(g), bits = [];
      if (n) bits.push(`<b>${n.toLocaleString('en-US')}</b> ${n === 1 ? 'play' : 'plays'}`);
      if (updated) bits.push(`${updated - added > 86400 ? 'Updated' : 'Added'} ${day(updated)}`);
      const badge = $('.badge', g), is = fresh(added) ? 'New' : fresh(updated) ? 'Updated' : '';
      badge.hidden = !is; badge.textContent = is; badge.classList.toggle('new', is === 'New');
      $('.stat', g).innerHTML = bits.map(b => `<span>${b}</span>`).join('');
    });
    sorts.forEach(b => b.setAttribute('aria-pressed', b.dataset.s === by));
    if (order) (view ? [...games].sort((a, b) => (by === 'plays' && of(b)[0] - of(a)[0]) || of(b)[1] - of(a)[1]) : featured).forEach(g => cats.before(g));
  }
  const ready = () => { const el = document.documentElement; if (el.className) { el.classList.remove('wait'); spot(); } };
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
    sheet.showModal(); sheet.scrollTop = 0;
  }));
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.how')) sheet.close(); });
})();
