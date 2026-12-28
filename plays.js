// Counts a play: once when someone opens a game, and not again on the same device for half an hour.
// It sends only the game's folder name. The totals live in a small Cloudflare counter (see README.md), and a count that
// can't be sent is dropped, so a game never waits for this. The home page loads it too, and counts when Play is pressed.
(() => {
  const API = 'https://games-play-counter.grdrn-games.workers.dev/', KEY = 'grdrn.plays', GAP = 30 * 60e3;
  const here = /^\/Games\/([a-z0-9-]+)\/(?:index\.html)?$/.exec(location.pathname);
  function count(slug) {
    if (location.hostname !== 'grdrn.github.io' || navigator.webdriver) return; // not from test copies or automated browsers
    try {
      const last = JSON.parse(localStorage.getItem(KEY) || '{}'), now = Date.now();
      if (now - last[slug] < GAP) return;
      last[slug] = now; localStorage.setItem(KEY, JSON.stringify(last));
    } catch { /* storage is off or full: count it anyway */ }
    try { navigator.sendBeacon(API + slug); } catch { /* no count */ }
  }
  if (here) count(here[1]);
  window.PLAYS = { API, count };
})();
