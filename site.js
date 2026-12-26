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

  const sheet = $('#sheet');
  games.forEach(g => $('.how', g).addEventListener('click', () => {
    $('#sh').textContent = $('h2', g).textContent;
    $('#sb').replaceChildren($('template', g).content.cloneNode(true));
    const from = $('.play', g), play = $('.play', sheet);
    play.href = from.href; play.target = from.target; play.rel = from.rel;
    sheet.showModal();
  }));
  sheet.addEventListener('click', e => { if (e.target === sheet || e.target.closest('.how')) sheet.close(); });
})();
