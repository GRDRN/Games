// Typed messages between two friends, in a panel of its own beside the table, so that drawing the game never disturbs what is being written.
// Each side numbers its messages. After a break the friend says how many arrived, and the rest are sent again.
(function () {
  const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), LONG = 200, KEEP = 200;
  const tidy = t => [...String(t).replace(/[\u0000-\u001f\u007f\u200b\u202a-\u202e\u2066-\u2069]+/g, ' ').trim()].slice(0, LONG).join('');
  // A name: letters, digits and simple marks, up to sixteen.
  const named = t => typeof t === 'string' ? [...t.normalize('NFC').replace(/[^\p{L}\p{M}\p{N} .'_-]/gu, '').replace(/'/g, '’').replace(/ +/g, ' ').trimStart()].slice(0, 16).join('').trim() : '';
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a1.6 1.6 0 0 1 1.6 1.6v9.8A1.6 1.6 0 0 1 20 17h-8.6L6 21.4V17H4a1.6 1.6 0 0 1-1.6-1.6V5.6A1.6 1.6 0 0 1 4 4z"/></svg>';
  const box = document.createElement('section'), pop = document.createElement('button'); box.id = 'chat'; box.hidden = true; box.setAttribute('aria-label', 'Chat with your friend'); pop.id = 'said'; pop.hidden = true; pop.setAttribute('aria-live', 'polite');
  box.innerHTML = `<header><h2>Chat</h2><button data-t="close" aria-label="Close chat">✕</button></header><div class="msgs" role="log"></div><p class="off" hidden>Not connected. Your friend gets this when you are both back.</p><form><input maxlength="${LONG}" autocomplete="off" enterkeyhint="send" aria-label="Message to your friend" placeholder="Message"><button class="main">Send</button></form>`;
  document.body.append(box, pop); const at = q => box.querySelector(q), field = at('input'), msgs = at('.msgs'); let now = null, link = null, unread = 0, popT = 0, told = () => { };
  // all: [mine, text]; sent and got: how many ever went each way.
  const blank = () => ({ all: [], sent: 0, got: 0 });
  const pass = (n, t) => link.send({ k: 'say', n, t });
  function put(mine, t) { now.all.push([mine ? 1 : 0, t]); if (now.all.length > KEEP) now.all.shift(); draw(); told(); }
  function draw() {
    if (!now) return; msgs.innerHTML = now.all.length ? now.all.map(([m, t]) => `<p class="${m ? 'mine' : ''}"><small>${m ? 'You' : link.name() || 'Friend'}</small>${esc(t)}</p>`).join('') : `<p class="none">Say something to ${link.name() || 'your friend'}. Only the two of you see it.</p>`; msgs.scrollTop = 1e6; at('.off').hidden = link.up();
  }
  function open() { if (!now) return; unread = 0; pop.hidden = true; box.hidden = false; fit(); draw(); told(); if (matchMedia('(hover:hover)').matches) field.focus(); }
  function close() { if (box.hidden) return; field.blur(); box.hidden = true; told(); }
  // The keyboard takes part of the screen; the panel keeps to what is left of it.
  const vv = window.visualViewport; function fit() { if (vv) { box.style.setProperty('--vh', vv.height + 'px'); box.style.setProperty('--vt', vv.offsetTop + 'px'); msgs.scrollTop = 1e6; } }
  if (vv) for (const e of ['resize', 'scroll']) vv.addEventListener(e, () => box.hidden || fit());
  at('form').addEventListener('submit', e => { e.preventDefault(); const t = tidy(field.value); if (!t || !now) return; field.value = ''; pass(now.sent++, t); put(true, t); });
  at('[data-t]').addEventListener('click', close); pop.addEventListener('click', open);
  box.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') close(); });
  PM.talk = {
    ICON, named, open, close, toggle: () => box.hidden ? open() : close(), unread: () => unread, on: () => !!now, typing: () => document.activeElement === field, draw: () => box.hidden || draw(),
    // l: { send, up }. saved: what a match kept from before a reload.
    begin(l, saved, changed) { const good = saved && Array.isArray(saved.all) && Number.isInteger(saved.sent) && Number.isInteger(saved.got); link = l; told = changed; now = good ? saved : blank(); unread = 0; return now; },
    end() { close(); pop.hidden = true; now = null; unread = 0; }, got: () => now ? now.got : 0,
    hear(m) {
      if (!now || m.n !== now.got || typeof m.t !== 'string') return; now.got++; const t = tidy(m.t); if (!t) return; if (box.hidden) { unread++; pop.innerHTML = `<small>${link.name() || 'Friend'}</small>${esc(t)}`; pop.hidden = false; clearTimeout(popT); popT = setTimeout(() => { pop.hidden = true; }, Math.min(9000, 4500 + t.length * 40)); }
      put(false, t);
    },
    // The friend has n of ours.
    again(n) { if (!now || !Number.isInteger(n)) return; const mine = now.all.filter(x => x[0]), first = now.sent - mine.length; mine.forEach((x, i) => { if (first + i >= n) pass(first + i, x[1]); }); },
  };
})();
