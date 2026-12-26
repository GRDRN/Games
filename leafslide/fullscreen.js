// Full screen button, the same file in every game.
//   data-show  selector: the button shows while any match is visible, so it stays out of the way during play
//   data-lock  turn a phone sideways while full screen, for games that only play that way
//   data-keys  a game with a text box: full screen pages don't shrink for a phone's keyboard, so the page's own CSS makes room with keyboard-inset-height
// --fs-top and --fs-right on <html> move it off a game's own corner buttons.
(() => {
  const me = document.currentScript, show = me.dataset.show || 'body', lock = 'lock' in me.dataset, keys = 'keys' in me.dataset;
  const D = document, root = D.documentElement, ask = root.requestFullscreen || root.webkitRequestFullscreen;
  const can = !!ask && (D.fullscreenEnabled ?? D.webkitFullscreenEnabled ?? true);
  const now = () => D.fullscreenElement || D.webkitFullscreenElement;
  const apple = /iPhone|iPod/.test(navigator.userAgent), framed = self !== top;
  if (matchMedia('(display-mode:standalone)').matches || navigator.standalone) return; // opened from the Home Screen, already full
  if (!can && !(apple && !framed)) return;

  const host = D.createElement('div'), box = host.attachShadow({ mode: 'open' });
  host.id = 'fsbtn'; host.style.cssText = 'all:initial;position:fixed;z-index:2147483000;display:none;top:calc(var(--fs-top,8px) + env(safe-area-inset-top,0px));right:calc(var(--fs-right,10px) + env(safe-area-inset-right,0px))';
  box.innerHTML = `<style>
    button{all:unset;box-sizing:border-box;display:grid;place-items:center;width:44px;height:44px;border-radius:10px;background:rgba(12,14,20,.62);border:1px solid rgba(255,255,255,.34);color:#fff;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
    button:hover{background:rgba(12,14,20,.86)}button:focus-visible{outline:3px solid #fff;outline-offset:2px}
    svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
    p{position:absolute;top:52px;right:0;width:min(270px,72vw);box-sizing:border-box;margin:0;padding:11px 14px;border-radius:10px;background:#0c0e14;border:1px solid rgba(255,255,255,.34);color:#fff;font:500 15px/1.4 system-ui,sans-serif}p[hidden]{display:none}
  </style><button type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></button><p role="status" hidden></p>`;
  const btn = box.querySelector('button'), icon = box.querySelector('path'), note = box.querySelector('p');
  let timer;
  const tell = t => { note.textContent = t; note.hidden = false; clearTimeout(timer); timer = setTimeout(() => { note.hidden = true; }, 9000); };

  const paint = () => {
    const on = !!now(), name = on ? 'Leave full screen' : 'Full screen';
    icon.setAttribute('d', on ? 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5' : 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5');
    if (keys && navigator.virtualKeyboard) navigator.virtualKeyboard.overlaysContent = on;
    btn.title = name; btn.setAttribute('aria-label', name);
  };
  const flip = async () => {
    btn.blur(); // or the next press of Space in the game would land here
    if (!can) return tell('iPhones have no full screen button for web pages. Tap Share, then Add to Home Screen, and open the game from there. It keeps its own saves.');
    try {
      if (now()) return void await (D.exitFullscreen || D.webkitExitFullscreen).call(D);
      await ask.call(root, { navigationUI: 'hide' });
      if (lock) await screen.orientation?.lock?.('landscape').catch(() => {}); // computers refuse this
    } catch { tell('Full screen is blocked here. Open the game in your browser, such as Chrome, and try again.'); }
  };
  btn.addEventListener('click', flip);
  for (const n of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click', 'keydown']) host.addEventListener(n, e => e.stopPropagation()); // the game underneath shouldn't feel the tap
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(n, paint);

  const seen = e => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.opacity !== '0' && e.getClientRects().length > 0; };
  const look = () => { const d = [...D.querySelectorAll(show)].some(seen) ? 'block' : 'none'; if (host.style.display !== d) { host.style.display = d; if (d === 'none') note.hidden = true; } };
  paint(); D.body.append(host); look(); setInterval(look, 250);
})();
