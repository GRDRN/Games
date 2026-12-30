// PlayStation controller support, one file for the whole site. Every game's index.html loads it with
//   <script src="../pad.js" defer></script>
// and pads.js holds the button layout of each game. How to add a game: pads.js, first comment.
// What it does: menus work with the d-pad or left stick (✕ picks, ○ goes back, right stick scrolls); in play each
// button presses the key or on-screen button that the layout names; the sticks are in window.PAD (x, y: left, -1 to 1)
// and in 'padlook' events (dx, dy: right stick, as mouse pixels). Nothing changes until a controller is touched.
(() => {
  if (window.PAD) return;
  const D = document, now = () => performance.now(), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot;
  const P = window.PAD = { on: false, x: 0, y: 0, rx: 0, ry: 0, l2: 0, r2: 0, held: {}, menu: false };
  const NAMES = ['x', 'o', 's', 't', 'l1', 'r1', 'l2', 'r2', 'cr', 'op', 'l3', 'r3', 'du', 'dd', 'dl', 'dr', 'ps', 'tp'];
  const GLYPH = { x: '✕', o: '○', s: '□', t: '△', l1: 'L1', r1: 'R1', l2: 'L2', r2: 'R2', cr: 'Create', op: 'Options', l3: 'L3', r3: 'R3', du: 'D-pad up', dd: 'D-pad down', dl: 'D-pad left', dr: 'D-pad right', dp: 'D-pad', ls: 'Left stick', rs: 'Right stick', tp: 'Touchpad' };

  // ---- the controllers ------------------------------------------------------------------------------------------
  // Controllers in one shape, whatever the browser: standard button order, triggers 0 to 1. The three games with their own controller code (fair-day-arcade, tolly, standing-eight) hold the same code in js/gamepads.js.
  // Firefox on Linux needs it. Steam's virtual controller (28de-11ff, what a Steam Deck hands to every browser started from Steam)
  // comes through with Square and Triangle swapped, before Firefox 151 the triggers are extra axes, and very old versions report
  // the raw Linux order. One controller can also show up twice there, as itself and as Steam's copy.
  const pads = (() => {
    const raw=navigator.getGamepads?navigator.getGamepads.bind(navigator):()=>[],Z={pressed:false,touched:false,value:0},live=new Set(),rank=new Map(),copy=new Set();let last=-1,lastAt=0;
    const bt=v=>({pressed:v,touched:v,value:v?1:0});
    // a trigger axis rests at -1 but reads 0 until it first moves
    const trig=(g,i,b)=>{const v=g.axes[i],k=g.index+g.id+i;if(v)live.add(k);if(!live.has(k))return b||Z;const n=Math.max(0,Math.min(1,(v+1)/2));return{pressed:n>.3,touched:n>0,value:n}};
    function tidy(g){
     if(!g)return g;const b=[...g.buttons],a=g.axes,out=(axes,buttons)=>({id:g.id,index:g.index,connected:g.connected,mapping:'standard',timestamp:g.timestamp,vibrationActuator:g.vibrationActuator,axes,buttons});
     if(g.mapping==='standard'){const ff=/^[0-9a-f]{4}-[0-9a-f]{4}-/.test(g.id),steam=/^28de-11ff-/.test(g.id),extra=ff&&a.length===6;if(!steam&&!extra)return g;if(steam)[b[2],b[3]]=[b[3],b[2]];if(extra){b[6]=trig(g,4,b[6]);b[7]=trig(g,5,b[7])}return out([...a].slice(0,4),b)}
     const sony=/054c|dualsense|dualshock|wireless controller/i.test(g.id)&&b.length>12;if(!sony&&!/28de|045e|x-?box|xinput/i.test(g.id)||a.length<8||b.length<11)return g;
     const o=sony?[0,1,3,2,4,5,8,9,11,12,10]:[0,1,2,3,4,5,6,7,9,10,8],p=o.map(i=>b[i]||Z);
     return out([a[0],a[1],a[3],a[4]],[...p.slice(0,6),trig(g,2),trig(g,5),...p.slice(6,10),bt(a[7]<-.5),bt(a[7]>.5),bt(a[6]<-.5),bt(a[6]>.5),p[10]])}
    const busy=g=>g.buttons.some(b=>b.pressed||b.value>.3)||g.axes.slice(0,4).some(v=>Math.abs(v)>.5);
    const steam=g=>/28de/i.test(g.id),same=(p,q)=>steam(p)!==steam(q)&&(p.buttons.some((b,i)=>i<17&&b.pressed&&q.buttons[i]?.pressed)||[0,1,2,3].some(i=>Math.abs(p.axes[i])>.5&&Math.abs(p.axes[i]-q.axes[i])<.35));
    // two: every controller, the first one touched first, without copies. Otherwise: only the one in use.
    function gamepads(two){
     let l=[];try{l=[...raw()].filter(g=>g&&g.connected).map(tidy)}catch(e){}const t=performance.now(),act=l.filter(busy);
     for(const g of act)if(!rank.has(g.index)&&!copy.has(g.index)){if(act.some(q=>rank.has(q.index)&&same(g,q)))copy.add(g.index);else rank.set(g.index,rank.size)}
     for(const s of[rank,copy])for(const i of[...s.keys()])if(!l.some(g=>g.index===i))s.delete(i);
     const use=two?act.filter(g=>!copy.has(g.index)):act,has=(two?l.filter(g=>!copy.has(g.index)):l).some(g=>g.index===last);
     if(use.some(g=>g.index===last))lastAt=t;else if(use.length&&(t-lastAt>250||!has)){last=use[0].index;lastAt=t}
     if(two)return l.filter(g=>!copy.has(g.index)).sort((a,b)=>(rank.get(a.index)??99)-(rank.get(b.index)??99));
     const g=l.find(q=>q.index===last)||l[0];return g?[g]:[]}
    return { gamepads, busy, raw, last: () => last };
  })();
  const busy = pads.busy, list = () => pads.gamepads(cfg().two);
  // The Deck's own controls count as a controller too. Games with their own controller code get the one in use first.
  try { navigator.getGamepads = () => { const l = list(); if (P.on && (P.menu || eaten.size)) return []; return l; }; } catch { }

  // ---- which game ------------------------------------------------------------------------------------------------
  const id = (D.currentScript?.dataset.game) || location.pathname.replace(/index\.html$|\/$/g, '').split('/').filter(Boolean).pop() || 'home';
  let C0; const cfg = () => C0 || (C0 = window.PADS && (window.PADS[id] || window.PADS['*'])) || {};
  const $ = s => { try { return D.querySelector(s); } catch { return null; } };
  const seen = e => { if (!e.isConnected) return false; const r = e.getBoundingClientRect(); if (r.width < 3 || r.height < 3) return false; return e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : getComputedStyle(e).visibility !== 'hidden'; };
  const any = s => { if (!s) return null; for (const e of D.querySelectorAll(s)) if (seen(e)) return e; return null; };
  const layout = () => { const c = cfg(); return (typeof c.play === 'function' ? c.play() : c.play) || []; };

  // ---- pretend keyboard, mouse and finger --------------------------------------------------------------------------
  const PID = 9001, cap = { el: null };
  for (const n of ['setPointerCapture', 'releasePointerCapture', 'hasPointerCapture']) { const o = Element.prototype[n]; Element.prototype[n] = function (i) { if (i !== PID) return o.call(this, i); if (n === 'hasPointerCapture') return cap.el === this; cap.el = n === 'setPointerCapture' ? this : null; }; }
  const lock = Element.prototype.requestPointerLock; // the right stick needs no mouse lock, and a refused one can pause a game
  if (lock) Element.prototype.requestPointerLock = function (...a) { return P.on ? Promise.resolve() : lock.apply(this, a); };
  const KEYS = { Space: ' ', Enter: 'Enter', Escape: 'Escape', Tab: 'Tab', ShiftLeft: 'Shift', ControlLeft: 'Control', BracketLeft: '[', BracketRight: ']' }, NUM = { Space: 32, Enter: 13, Escape: 27, Tab: 9, ShiftLeft: 16, ControlLeft: 17, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 };
  const down = new Map(); // key -> how many controls hold it
  const key = (type, code) => { const k = KEYS[code] || (/^Key/.test(code) ? code[3].toLowerCase() : /^Digit/.test(code) ? code[5] : code); const n = NUM[code] || k.toUpperCase().charCodeAt(0); const e = new KeyboardEvent(type, { code, key: k, keyCode: n, which: n, shiftKey: down.has('ShiftLeft'), bubbles: true, cancelable: true }); e.pad = true; const f = D.activeElement; (P.menu && f && f !== D.body && /INPUT|TEXTAREA/.test(f.tagName) ? f : D.body).dispatchEvent(e); };
  const hold = (c, v) => { const n = (down.get(c) || 0) + (v ? 1 : -1); if (v) { down.set(c, n); if (n === 1) key('keydown', c); } else if (n <= 0) { if (down.delete(c)) key('keyup', c); } else down.set(c, n); };
  const tapKey = c => { key('keydown', c); setTimeout(() => key('keyup', c), 60); };
  const fire = (el, type, x, y, o = {}) => { const M = type === 'click' || type.startsWith('mouse') || type === 'contextmenu', A = M && type !== 'click' ? MouseEvent : PointerEvent; const e = new A(type, { bubbles: true, cancelable: true, composed: true, view: window, clientX: x, clientY: y, screenX: x, screenY: y, pointerId: PID, pointerType: cfg().finger ? 'touch' : 'mouse', isPrimary: true, detail: type === 'click' || M ? 1 : 0, button: 0, buttons: 0, pressure: 0, ...o }); e.pad = true; return el.dispatchEvent(e); };
  const deep = el => el?.id === 'fsbtn' ? el.shadowRoot.querySelector('button') : el;
  const mid = el => { const r = el.getBoundingClientRect(); return [clamp(r.left + r.width / 2, 1, innerWidth - 1), clamp(r.top + r.height / 2, 1, innerHeight - 1)]; };
  let btnDown = null;
  const pdown = (el, x, y, b = 0) => { el = deep(el); btnDown = { el, b, x, y }; const o = { button: b, buttons: b === 2 ? 2 : 1, pressure: .5 }; fire(el, 'pointerdown', x, y, o); if (el.isConnected) fire(el, 'mousedown', x, y, o); if (b === 2) fire(el, 'contextmenu', x, y, o); };
  const pup = (x, y, click = true) => { const q = btnDown; if (!q) return; btnDown = null; const t = cap.el?.isConnected ? cap.el : q.el.isConnected ? q.el : D.body, o = { button: q.b }; fire(t, 'pointerup', x, y, o); if (cap.el) { const c = cap.el; cap.el = null; fire(c, 'lostpointercapture', x, y); } fire(t, 'mouseup', x, y, o); if (click && q.b === 0 && q.el.isConnected) { if (q.el.matches('a[href]')) q.el.click(); else fire(q.el, 'click', x, y); } };
  const pmove = (x, y, dx, dy) => { const t = cap.el || D.elementFromPoint(x, y) || D.body, o = { movementX: dx, movementY: dy, buttons: btnDown ? (btnDown.b === 2 ? 2 : 1) : 0, button: -1, pressure: btnDown ? .5 : 0 }; fire(t, 'pointermove', x, y, o); fire(t, 'mousemove', x, y, { ...o, button: 0 }); };
  const tap = el => { const [x, y] = mid(el); pdown(el, x, y); pup(x, y); };

  // ---- the picker: a ring that hops between buttons, or a free pointer for games you point at ------------------------
  const CLICK = 'button,a[href],input:not([type=hidden]),select,textarea,[role=button],[onclick],summary,#fsbtn';
  const css = D.createElement('style'); css.textContent = `
html.padon,html.padon *{cursor:none!important}
#dsring,#dscur,#dsbar{position:fixed;z-index:2147483600;pointer-events:none;display:none;box-sizing:border-box}
#dsring{border:3px solid #fff;border-radius:12px;box-shadow:0 0 0 3px rgba(10,60,190,.95),0 0 18px 4px rgba(90,160,255,.75);transition:left .09s,top .09s,width .09s,height .09s}
#dscur{width:30px;height:30px;margin:-15px 0 0 -15px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 0 2px rgba(0,0,0,.75),inset 0 0 0 2px rgba(0,0,0,.5)}
#dscur::after{content:"";position:absolute;inset:9px;border-radius:50%;background:#fff}#dscur.dn{transform:scale(.78);background:rgba(90,160,255,.55)}
#dsbar{left:50%;bottom:6px;transform:translateX(-50%);max-width:min(96vw,1180px);width:max-content;padding:6px 14px;border-radius:10px;background:rgba(8,10,18,.86);color:#fff;font:600 15px/1.55 system-ui,"Segoe UI",Roboto,sans-serif;text-align:center;letter-spacing:0;text-transform:none;text-shadow:none}
#dsbar span{white-space:nowrap;margin:0 8px;display:inline-block}#dsbar b{display:inline-block;min-width:22px;padding:0 6px;margin-right:6px;border-radius:11px;background:#fff;color:#0a1230;font:700 13px/20px system-ui,sans-serif;text-align:center}
#dsbar b.ds-x{background:#8fb4ff}#dsbar b.ds-o{background:#ff9a9a}#dsbar b.ds-s{background:#f3a6e6}#dsbar b.ds-t{background:#86e6c0}
@media (max-height:560px){#dsbar{font-size:12.5px;padding:3px 10px}#dsbar b{font-size:11px;line-height:17px}}`;
  const mk = i => { const e = D.createElement('div'); e.id = i; e.setAttribute('aria-hidden', 'true'); return e; }, ring = mk('dsring'), cur = mk('dscur'), bar = mk('dsbar');
  const mount = () => { if (!css.isConnected) { if (cfg().css && !css.more) { css.more = 1; css.textContent += cfg().css; } (D.head || D.documentElement).append(css); } const m = D.querySelectorAll('dialog[open]'), h = m.length ? m[m.length - 1] : D.fullscreenElement && !D.fullscreenElement.contains(ring) && D.fullscreenElement !== D.documentElement ? D.fullscreenElement : D.body; if (ring.parentNode !== h) h.append(ring, cur, bar); };
  let at = null, cx = innerWidth / 2, cy = innerHeight / 2;
  const scroller = el => { for (let e = el; e && e !== D.documentElement; e = e.parentElement) { if (e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e; } const r = D.scrollingElement; return r && r.scrollHeight > innerHeight + 4 && !/hidden/.test(getComputedStyle(D.body).overflowY + getComputedStyle(r).overflowY) ? r : null; };
  const spots = () => {
    const c = cfg(), out = []; for (const e of D.querySelectorAll(c.also ? CLICK + ',' + c.also : CLICK)) {
      if (e.disabled || e === ring || c.skip && e.closest(c.skip) || !seen(e) || getComputedStyle(e).pointerEvents === 'none') continue;
      const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, inside = x > 0 && y > 0 && x < innerWidth && y < innerHeight;
      const hit = (X, Y) => { const t = D.elementFromPoint(X, Y); return t && (e.contains(t) || t.contains(e) && t.closest('label') === t); };
      if (inside) { if (!hit(x, y) && !hit(r.left + r.width * .25, y) && !hit(r.left + r.width * .75, y) && !hit(x, r.top + 5)) { const s = scroller(e); if (!s || s === e) continue; const q = s === D.scrollingElement ? null : s.getBoundingClientRect(); if (!q || y > q.top && y < q.bottom) continue; } }
      else { const s = scroller(e.parentElement) || sideways(e); if (!s || !shows(s)) continue; }
      out.push({ e, r, x, y });
    } return out;
  };
  const shows = s => { if (s === D.scrollingElement) return !cfg().root || !any(cfg().root); const q = s.getBoundingClientRect(), t = D.elementFromPoint(clamp(q.left + q.width / 2, 1, innerWidth - 1), clamp(q.top + q.height / 2, 1, innerHeight - 1)); return t && (s.contains(t)); };
  const sideways = el => { for (let e = el.parentElement; e && e !== D.body; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return e; return null; };
  const pick = (l, dir) => { // the nearest one in a direction: along it counts once, sideways more
    const f = l.find(q => q.e === at), a = f ? f.r : { left: cx, right: cx, top: cy, bottom: cy }, ax = (a.left + a.right) / 2, ay = (a.top + a.bottom) / 2; let b = null, bs = 1e9;
    for (const q of l) { if (q.e === at) continue; const r = q.r, h = dir === 'dl' || dir === 'dr', s = dir === 'dl' || dir === 'du' ? -1 : 1, d = h ? (q.x - ax) * s : (q.y - ay) * s; if (d < 4) continue;
      const gap = h ? Math.max(0, s > 0 ? r.left - a.right : a.left - r.right) : Math.max(0, s > 0 ? r.top - a.bottom : a.top - r.bottom), side = h ? Math.max(0, r.top - a.bottom, a.top - r.bottom) : Math.max(0, r.left - a.right, a.left - r.right), off = Math.abs(h ? q.y - ay : q.x - ax);
      if (h && side > 0 && side > gap) continue; const v = gap + side * 2.4 + off * .28 + d * .1; if (v < bs) { bs = v; b = q; } } return b; };
  let atSig = ''; const sig = e => e.tagName + '|' + e.id + '|' + (e.dataset.a || '') + '|' + (e.dataset.a ? '' : text(e).slice(0, 60));
  const go = (q, quiet) => { at = q.e; atSig = sig(at); const r = q.r; if (q.x < 8 || q.y < 8 || q.x > innerWidth - 8 || q.y > innerHeight - 8 || r.bottom > innerHeight || r.top < 0) at.scrollIntoView({ block: 'center', inline: 'center' }); else { const s = scroller(at.parentElement); if (s && s !== D.scrollingElement) { const o = s.getBoundingClientRect(); if (r.top < o.top || r.bottom > o.bottom) at.scrollIntoView({ block: 'nearest' }); } } const [x, y] = mid(at); if (!quiet || cursor()) { pmove(x, y, x - cx, y - cy); } cx = x; cy = y; if (!cfg().nofocus) try { deep(at).focus({ preventScroll: true }); } catch { } };
  const first = l => { const c = cfg(); if (c.first) for (const s of c.first.split('|')) { const q = l.find(q => q.e.matches(s)); if (q) return q; } const b = l.filter(q => q.e.id !== 'fsbtn' && !(q.e.tagName === 'A' && id !== 'home') && !/^skip/i.test(text(q.e)) && !(c.wait && q.e.matches(c.wait))); return b.find(q => q.e.matches('.go,.primary,.big,.main,[autofocus]')) || b.find(q => q.e.type !== 'text') || b[0]; };
  const LEAVE = /title|menu|quit|exit|leave the|give up|home/i, RESUME = /^(resume|keep (going|playing|riding|farming|driving|hunting|racing)|carry on|(go )?back to (the|your)|return to|go on|play on|get up)/i;
  const BACK = /^(←|‹|<)?\s*(back|close|done|cancel|go back|not now|got it|ok|okay|return|no)\b|^[✕✖×xX←‹]$/i;
  const text = e => (e.getAttribute('aria-label') || e.textContent || '').trim(), named = (l, re) => l.find(q => q.e.tagName !== 'A' && re.test(text(q.e)) && !LEAVE.test(text(q.e)));
  const back = () => { const c = cfg(), l = spots(); let q = c.back && l.find(q => q.e.matches(c.back)) || named(l, RESUME) || named(l, BACK); if (q) return tap(q.e); tapKey(c.esc || 'Escape'); };
  const adjust = (el, s) => { // sliders and lists move with left and right
    if (el.tagName === 'SELECT') { const n = clamp(el.selectedIndex + s, 0, el.options.length - 1); if (n !== el.selectedIndex) { el.selectedIndex = n; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } return true; }
    if (el.type !== 'range') return false; const a = +el.min || 0, b = el.max === '' ? 100 : +el.max, st = el.step === 'any' ? 0 : +el.step || 1; el.value = clamp(+el.value + s * Math.max(st, (b - a) / 20), a, b); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true; };

  // ---- the bar of buttons, and prompts that name a key ---------------------------------------------------------------
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const chip = (b, t) => `<span><b class="ds-${b}">${GLYPH[b] || b}</b>${esc(t)}</span>`;
  let barT = 0, barH = '';
  let full = true, fitT = 0; // in menus: the whole layout on the first screen and on pause, then only pick and back; never over a button
  const paint = l => {
    if (!P.on || cfg().nobar) return; const t = now(); if (t < fitT) return; fitT = t + 200;
    const L = layout().filter(r => r[2]).map(r => chip(r[0], r[2])).join(''), S = chip('x', 'Pick') + chip('o', 'Back'); let tries = [''];
    if (!P.menu || cursor()) { if (t < barT || cfg().stay?.()) tries = [L, '']; } else if (at) tries = full && L ? [S + '<br>' + L, S, ''] : [S, ''];
    for (const h of tries) { if (h !== barH) { barH = h; bar.innerHTML = h; } bar.style.display = h ? 'block' : 'none'; if (!h) return;
      for (const top of [false, true]) { bar.style.top = top ? '6px' : 'auto'; bar.style.bottom = top ? 'auto' : '6px'; if (!P.menu) return; const r = bar.getBoundingClientRect(); if (!l.some(q => q.r.left < r.right && q.r.right > r.left && q.r.top < r.bottom && q.r.bottom > r.top && q.r.height < innerHeight * .6)) return; } } };
  let rev = null, revT = -1e9; const words = () => { if (now() - revT < 400) return rev; revT = now(); const L = layout(); rev = {}; for (const [b, a] of L) for (let k of [].concat(a || [])) { if (typeof k !== 'string') continue; k = k.replace('~', ''); const n = /^Key/.test(k) ? k[3] : /^Digit/.test(k) ? k[5] : { Space: 'Space', ShiftLeft: 'Shift', Escape: 'Esc', Tab: 'Tab', Enter: 'Enter', ControlLeft: 'Ctrl' }[k]; if (n && !rev[n]) rev[n] = GLYPH[b]; } if (rev.Esc && !rev.P) rev.P = rev.Esc; Object.assign(rev, cfg().words); return rev; };
  const K = '([A-Z]|Space|Shift|Esc|Tab|Enter|Ctrl)', R1 = new RegExp(`\\b([Pp]ress|[Hh]old|[Tt]ap|[Hh]it|[Uu]se|with|hold down) ${K}(?: or (?:${K}|the (?:left )?mouse button|click))?(?![\\w'’])`, 'g'), R2 = new RegExp(`(?:\\b[Cc]lick or ${K}|\\b${K} or [Cc]lick)(?![\\w'’])`, 'g'), R3 = new RegExp(`(^|[ ,(·:;])${K}(?: or ${K})?(?=:? [a-z]|:|$)(?! (?:and|of|is|was)\\b)`, 'g');
  const RP = new RegExp(`\\(${K}(?: or (?:${K}|click))?\\)`, 'g');
  const told = new WeakMap(); let swapped = new Set();
  const TOUCH = [[/^(?:Click|Tap) (to put (?:it|them) (?:down|away))/, '✕ $1'], [/\b[Yy]our left thumb\b/g, 'the left stick'], [/\bLeft thumb\b/g, 'Left stick'], [/\bleft thumb\b/g, 'left stick'], [/(^|[.!] )Drag (?:the mouse |anywhere |anywhere else |across )?to look( around)?/g, '$1The right stick looks$2'], [/\b(?:drag|move) (?:the mouse |anywhere |anywhere else )?to look( around)?/g, 'the right stick looks$1'],
    [/\bW (?:to drive|to go|gas), (?:S (?:to brake|brakes?), )?A and D (?:to )?steer/g, () => 'R2 for gas, L2 to brake, left stick to steer'], [/\bGas on the right, wheel on the left/g, 'R2 for gas, L2 to brake, left stick to steer']];
  const R4 = new RegExp(`(^|[.!:] )${K}(?= (?:turns|crouches|raises|climbs|fires|boosts|drinks|fixes|walks|rolls|to roll|picks)\\b)`, 'g');
  const say = s => { const w = words(), g = (a, b) => w[a] || (b && w[b]); let t = s, moved = false;
    if (/\b[Kk]eyboard\b|(controller|gamepad) works/.test(s)) return s; // a list of keys stays a list of keys
    for (const [a, b] of cfg().say || []) t = t.replace(a, b); for (const [a, b] of TOUCH) t = t.replace(a, b); if (/[Ll]eft stick/.test(t)) moved = true;
    t = t.replace(/\b(?:W ?A ?S ?D|WASD)\b(?:,? (?:or|and) (?:the )?(?:arrow keys|arrows))?|\b[Aa]rrows? (?:keys )?or (?:WASD|W A S D|A and D)|\bWASD or arrows|\b[Aa]rrow keys(?: or (?:WASD|A and D))?/g, () => { moved = true; return 'Left stick'; });
    t = t.replace(/\b(?:[Mm]ove )?the mouse (to look|looks)|\b[Mm]ouse (to look|looks)/g, (m, a, b) => { moved = true; return 'right stick ' + (a || b); });
    t = t.replace(R4, (m, p, a) => w[a] ? p + w[a] : m).replace(RP, (m, a, b) => { const q = g(a, b); return q ? '(' + q + ')' : m; }).replace(R2, (m, a, b) => g(a, b) || m).replace(R1, (m, v, a, b) => { const q = g(a, b); return q ? v + ' ' + q : m; });
    let many = 0; const l3 = t.replace(R3, (m, p, a, b) => { const q = g(a, b); if (q) many++; return q ? p + q : m; }); if (moved || many > 1) t = l3; // a list of keys, not one capital letter in a sentence
    return t; };
  const lone = n => { const p = n.parentElement; return p && (p.tagName === 'KBD' || cfg().keys && p.matches(cfg().keys)); };
  const swap = n => { const v = n.nodeValue; if (!v || v.length > 420) return; const o = told.get(n); if (o && o[1] === v) return; const s = v.trim(), w = words(); const t = lone(n) && w[s] ? v.replace(s, w[s]) : /[A-Z]|mouse|arrow/.test(v) ? say(v) : v; if (t !== v) { told.set(n, [v, t]); swapped.add(n); n.nodeValue = t; } };
  const walk = r => { if (r.nodeType === 3) return swap(r); if (r.nodeType !== 1 || /^(SCRIPT|STYLE|TEXTAREA)$/.test(r.tagName) || /^ds(ring|cur|bar)$/.test(r.id) || cfg().plain && r.closest(cfg().plain)) return; const w = D.createTreeWalker(r, 4), l = []; while (w.nextNode()) l.push(w.currentNode); for (const n of l) { const p = n.parentElement; if (p && !/^(SCRIPT|STYLE)$/.test(p.tagName) && !p.closest('#dsbar') && !(cfg().plain && p.closest(cfg().plain))) swap(n); } };
  const mo = new MutationObserver(l => { if (P.on) for (const m of l) { if (m.type === 'characterData') { if (!m.target.parentElement?.closest('#dsbar,script,style' + (cfg().plain ? ',' + cfg().plain : ''))) swap(m.target); } else for (const n of m.addedNodes) walk(n); } });

  // ---- turning on and off ----------------------------------------------------------------------------------------------
  const wake = () => { if (P.on) return; P.on = true; mount(); D.documentElement.classList.add('padon'); if (!cfg().keeptouch) D.body.classList.remove('touch'); barT = now() + 9000; if (!cfg().notext) { walk(D.body); mo.observe(D.body, { childList: true, subtree: true, characterData: true }); } dispatchEvent(new Event('padon')); };
  const sleep = () => { if (!P.on) return; P.on = false; letGo(); D.documentElement.classList.remove('padon'); ring.style.display = cur.style.display = bar.style.display = 'none'; mo.disconnect(); for (const n of swapped) { const o = told.get(n); if (o && n.nodeValue === o[1]) n.nodeValue = o[0]; told.delete(n); } swapped = new Set(); dispatchEvent(new Event('padoff')); };
  // Steam's Desktop and Web Browser layouts hide the controller from the page: the d-pad arrives as arrow keys, ✕ as Enter or a click where
  // the mouse happens to be. So on the home page arrows, Enter and Esc move the same ring, and a game opened that way keeps it for its menus.
  const KB = { ArrowUp: 'du', ArrowDown: 'dd', ArrowLeft: 'dl', ArrowRight: 'dr', Enter: 'x', NumpadEnter: 'x', Space: 'x', Escape: 'o' }, FLAG = 'grdrn-keys', DECK = /Linux/.test(navigator.platform) && !/Android/.test(navigator.userAgent);
  const kb = { on: false, b: new Map(), far: 0, eat: false, t: now() }; try { kb.on = id !== 'home' && sessionStorage.getItem(FLAG) === '1'; } catch { }
  const flag = v => { try { if (v) sessionStorage.setItem(FLAG, '1'); else sessionStorage.removeItem(FLAG); } catch { } };
  const isMenu = () => { const c = cfg(); return c.isMenu ? !!c.isMenu() : c.cursor === true || !!any(c.menu || me); };
  let padAt = -1e9; const echo = () => { if (list().some(busy)) padAt = now(); return now() - padAt < 250; }, stop = e => { e.preventDefault(); e.stopImmediatePropagation(); };
  addEventListener('keydown', e => {
    const n = KB[e.code]; if (!n || e.pad || !e.isTrusted || e.ctrlKey || e.altKey || e.metaKey) return;
    if (echo()) { e.padecho = true; kb.b.clear(); return stop(e); } // the same press, once as the controller and once as a key
    const f = D.activeElement; if (id !== 'home' && !kb.on || cfg().own === 'all' || f && (f.isContentEditable || f.tagName === 'TEXTAREA' || f.tagName === 'INPUT' && !/^(range|checkbox|radio|button|submit)$/.test(f.type)) || !isMenu()) return;
    if (!kb.on) { if (n === 'o' || n === 'x' && f && f !== D.body) return; kb.on = true; sleep(); if (n === 'x') { kb.far = 0; return stop(e); } } // the first press only shows the ring
    kb.far = 0; if (!e.repeat) kb.b.set(n, 0); stop(e);
  }, true);
  addEventListener('keyup', e => { const n = KB[e.code]; if (!n || !e.isTrusted) return; if (kb.b.has(n)) { kb.b.set(n, kb.b.get(n) ? 3 : 2); stop(e); } }, true); // 0 pressed, 1 seen, 2 let go unseen, 3 done
  addEventListener('mousemove', e => { if (e.pad || !e.isTrusted || !kb.on) return; kb.far += Math.abs(e.movementX) + Math.abs(e.movementY); }, true);
  for (const n of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) addEventListener(n, e => { // a click without moving the mouse means the ringed thing
    if (e.pad || !e.isTrusted) return; if (n === 'pointerdown') kb.eat = kb.on && !P.on && P.menu && !!at && kb.far < 12 && e.pointerType === 'mouse' && e.button === 0; if (!kb.eat) return; stop(e); if (n === 'click') { kb.eat = false; if (at) pressAt(); } }, true);
  const pressAt = () => { const q = at; if (id === 'home' && q.matches('a[href]')) flag(1); if (/^(text|search|number|email|)$/.test(q.type || 'n') && q.tagName === 'INPUT') q.focus(); else tap(q); };
  const tip = () => { // without the controller itself the sticks and triggers do nothing in a game: say where to switch it on
    const show = DECK && (id === 'home' || now() - kb.t < 14000); bar.style.display = show ? 'block' : 'none'; if (!show) return; const h = chip('x', 'or Enter picks') + '<br><span style="white-space:normal">Steam is sending keys, not your controller. To play with it: Steam or PS button, Controller settings, pick a Gamepad layout.</span>';
    if (barH !== h) { barH = h; bar.innerHTML = h; } const top = at && at.getBoundingClientRect().bottom > innerHeight - 90; bar.style.top = top ? '6px' : 'auto'; bar.style.bottom = top ? 'auto' : '6px'; };

  let mv = 0; for (const n of ['mousemove', 'pointerdown', 'keydown', 'touchstart']) addEventListener(n, e => { if (e.pad || !e.isTrusted || e.padecho) return; if (n === 'mousemove') { mv += Math.abs(e.movementX) + Math.abs(e.movementY); if (mv < 40) return; } mv = 0; sleep(); }, { capture: true, passive: true });

  // ---- every frame -------------------------------------------------------------------------------------------------------
  const live = {}; let here = [], weak = false, still = 0, mounted = 0, latch = null, was = {}, wasMenu = null, rep = null, t0 = now(), eaten = new Set();
  const start = (b, a) => { if (typeof a === 'function') { a(); return null; } if (a.startsWith('on:')) { const f = v => dispatchEvent(new CustomEvent('padact', { detail: { k: a.slice(3), v } })); f(1); return () => f(0); } if (a[0] === '~') { const k = a.slice(1); if (latch) { hold(latch, 0); latch = null; } else { latch = k; hold(k, 1); } return null; } if (/^[#.[]/.test(a)) { const el = $(a); if (!el) return null; const [x, y] = mid(el); pdown(el, x, y); return () => pup(x, y); } if (a === 'm0' || a === 'm2') { const el = $(cfg().canvas || 'canvas'), x = innerWidth / 2, y = innerHeight / 2; pdown(el, x, y, a === 'm2' ? 2 : 0); return () => pup(x, y); } hold(a, 1); return () => hold(a, 0); };
  const letGo = () => { latch = null; for (const b in live) { for (const f of live[b]) f?.(); delete live[b]; } if (btnDown) pup(btnDown.x, btnDown.y, false); for (const k of [...down.keys()]) { down.delete(k); key('keyup', k); } P.x = P.y = P.rx = P.ry = P.l2 = P.r2 = 0; P.held = {}; };
  const curve = (x, y) => { const l = hyp(x, y); if (l < .16) return [0, 0]; const k = Math.min(1, (l - .16) / .8) / l; return [x * k, y * k]; };
  const cursor = () => { const c = cfg(), q = typeof c.cursor === 'function' ? c.cursor() : c.cursor; return !!q && !(c.hop && any(c.hop)); };
  const REST = { axes: [0, 0, 0, 0], buttons: [] };
  const frame = () => {
    requestAnimationFrame(frame); const t = now(), dt = Math.min(.05, (t - t0) / 1000); t0 = t; const l = list(); let g = l.find(q => q.index === pads.last()); if (g && busy(g)) { padAt = t; if (!P.on) { kb.on = false; kb.b.clear(); flag(0); wake(); } }
    if (!P.on) { if (!kb.on) return; if (!isMenu() || kb.far >= 40) { ring.style.display = cur.style.display = 'none'; P.menu = false; wasMenu = null; at = null; was = {}; kb.b.clear(); if (id === 'home') { kb.on = false; bar.style.display = 'none'; } else { mount(); tip(); } return; } }
    const c = cfg(), b = {}; if (P.on) g.buttons.forEach((q, i) => { if (NAMES[i]) b[NAMES[i]] = q.pressed || q.value > .35; }); else { g = REST; for (const [n, v] of kb.b) { if (v < 3) b[n] = true; if (v === 2) kb.b.set(n, 3); else if (v === 3) kb.b.delete(n); else kb.b.set(n, 1); } } if (b.tp) b.cr = true; const hit = n => b[n] && !was[n];
    const [lx, ly] = curve(g.axes[0] || 0, g.axes[1] || 0), [rx, ry] = curve(g.axes[2] || 0, g.axes[3] || 0);
    if (t > mounted) { mounted = t + 200; mount(); } if (document.hidden || !D.hasFocus() && !window.__padtest) { letGo(); was = b; return; }
    const menu = isMenu();
    if (menu !== wasMenu) { letGo(); P.menu = menu; at = null; full = menu; fitT = 0; eaten = new Set(Object.keys(b).filter(n => b[n])); still = !menu ? 0 : hyp(lx, ly) > .3; if (!menu) { P.told = (P.told || 0) + 1; barT = P.told < 4 ? t + 10000 : 0; if (D.activeElement && D.activeElement !== D.body) D.activeElement.blur(); } wasMenu = menu; }
    for (const n of eaten) if (!b[n]) eaten.delete(n); if (still && hyp(lx, ly) < .3) still = 0;
    if (menu ? c.own === 'all' : c.own) { ring.style.display = cur.style.display = 'none'; was = b; paint(here); if (menu || c.own !== 'look') return; }
    if (!menu) {
      ring.style.display = cur.style.display = 'none'; const L = layout();
      if ((hit('x') || hit('o')) && any('#paper')) setTimeout(() => { const e = any('#paper'); if (P.on && !P.menu && e) tap(e); }, 130); // a page held up in play: put it down, also where the game only knows a click
      P.x = lx; P.y = ly; if (latch && hyp(lx, ly) < .25 && !b.l3) { hold(latch, 0); latch = null; } P.rx = rx; P.ry = ry; P.l2 = eaten.has('l2') ? 0 : g.buttons[6]?.value || 0; P.r2 = eaten.has('r2') ? 0 : g.buttons[7]?.value || 0; P.held = b;
      for (const [n, a] of L) { if (!a) continue;
        if (n === 'ls' || n === 'rs' || n === 'dp') { const x = n === 'dp' ? (b.dr ? 1 : 0) - (b.dl ? 1 : 0) : n === 'ls' ? lx : rx, y = n === 'dp' ? (b.dd ? 1 : 0) - (b.du ? 1 : 0) : n === 'ls' ? ly : ry; if (a === 'look' || a === 'move') continue; const q = a === 'wasd' ? ['KeyD', 'KeyA', 'KeyS', 'KeyW'] : a === 'arrows' ? ['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'] : a; [x > .38, x < -.38, y > .38, y < -.38].forEach((v, i) => { const k = n + i; if (v && !live[k] && q[i]) live[k] = [start(n, q[i])]; else if (!v && live[k]) { for (const f of live[k]) f?.(); delete live[k]; } }); continue; }
        if (b[n] && !live[n] && !eaten.has(n)) live[n] = [].concat(a).map(k => start(n, k)); }
      for (const n in live) if (NAMES.includes(n) && !b[n]) { for (const f of live[n]) f?.(); delete live[n]; }
      if (rx || ry) { const v = hyp(rx, ry), s = Math.pow(v, 1.7) / v * (c.speed || 1350) * dt, e = new Event('padlook'); e.dx = rx * s; e.dy = ry * s * .72; dispatchEvent(e); }
      const f = (c.tick || (() => { })); f(dt, b, hit);
    } else {
      P.x = P.y = 0; const free = cursor(), s = here = spots(); if (at && !s.some(q => q.e === at)) { const q = s.find(q => sig(q.e) === atSig); at = q ? q.e : null; } // drawn again: stay on the same button
      if (at && weak && !free && s.length) { const q = first(s); if (q && q.e !== at) at = null; } if (!at && !free && s.length) { const q = first(s); if (q) { go(q, true); weak = false; } else { weak = true; cx = innerWidth / 2; cy = innerHeight / 2; } }
      const e = n => b[n] && !eaten.has(n), dir = e('du') || !free && !still && ly < -.55 ? 'du' : e('dd') || !free && !still && ly > .55 ? 'dd' : e('dl') || !free && !still && lx < -.55 ? 'dl' : e('dr') || !free && !still && lx > .55 ? 'dr' : null;
      if (!dir) rep = null; else if (!rep || rep.d !== dir || t > rep.t) { rep = { d: dir, t: t + (rep && rep.d === dir ? 115 : 370) }; if (!(at && (dir === 'dl' || dir === 'dr') && adjust(at, dir === 'dl' ? -1 : 1))) { const q = s.length && pick(s, dir); if (q) { go(q); weak = s.every(k => /^fsbtn$/.test(k.e.id) || k.e === at); } else if (!q) { const z = scroller(at || D.elementFromPoint(cx, cy)); if (z && (dir === 'du' || dir === 'dd')) z.scrollBy(0, dir === 'du' ? -120 : 120); } } }
      if (free && (lx || ly)) { const v = hyp(lx, ly), k = Math.pow(v, 1.6) / v * (c.pace || 900) * dt * (b.l2 || b.l1 && !c.menuKeys?.l1 ? .4 : 1), nx = clamp(cx + lx * k, 2, innerWidth - 2), ny = clamp(cy + ly * k, 2, innerHeight - 2); const dx = nx - cx, dy = ny - cy; cx = nx; cy = ny; pmove(cx, cy, dx, dy); const q = s.find(q => cx > q.r.left && cx < q.r.right && cy > q.r.top && cy < q.r.bottom); if (q && q.e !== at) atSig = sig(q.e); at = q ? q.e : null; }
      if (rx || ry) { if (c.rs) c.rs(rx, ry, dt, cx, cy); else { const z = scroller(at || D.elementFromPoint(cx, cy)) || [...D.querySelectorAll('*')].find(e => e.scrollHeight > e.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(e).overflowY) && seen(e)); if (z) z.scrollBy(0, ry * 1100 * dt); const w = at && sideways(at); if (w) w.scrollBy(rx * 1100 * dt, 0); } }
      if (hit('x') && !eaten.has('x')) { full = false; fitT = 0; if (free) { pdown(at || D.elementFromPoint(cx, cy) || D.body, cx, cy); live.x = [() => pup(cx, cy)]; } else if (at) pressAt(); else { const e = D.elementFromPoint(cx, cy) || D.body; pdown(e, cx, cy); pup(cx, cy); } }
      if (!b.x && live.x) { for (const f of live.x) f(); delete live.x; }
      const mk = c.menuKeys || {}; for (const n in mk) { if (hit(n) && !eaten.has(n)) live['m' + n] = [].concat(mk[n]).map(k => start(n, k)); if (!b[n] && live['m' + n]) { for (const f of live['m' + n]) f?.(); delete live['m' + n]; } }
      if (hit('o') && !mk.o && !eaten.has('o')) back(); if (hit('op') && !mk.op && !eaten.has('op')) { const q = named(spots(), RESUME); if (q) tap(q.e); else tapKey(c.esc || 'Escape'); }
      if (at && at.isConnected) { const r = at.getBoundingClientRect(); Object.assign(ring.style, { display: 'block', left: r.left - 6 + 'px', top: r.top - 6 + 'px', width: r.width + 12 + 'px', height: r.height + 12 + 'px' }); } else ring.style.display = 'none';
      cur.style.display = free ? 'block' : 'none'; if (free) { cur.style.left = cx + 'px'; cur.style.top = cy + 'px'; cur.classList.toggle('dn', !!btnDown); }
    }
    was = b; if (P.on) paint(here); else tip();
  };
  const me = $('script[src^="fullscreen.js"]')?.dataset.show; // the full screen button already knows which screens are menus
  P.tap = s => { const e = typeof s === 'string' ? $(s) : s; if (e) tap(e); }; P.key = tapKey; P.any = any; P.wheel = (x, y, d) => { const e = new WheelEvent('wheel', { bubbles: true, cancelable: true, deltaY: d, clientX: x, clientY: y }); (D.elementFromPoint(x, y) || D.body).dispatchEvent(e); };
  P.rumble = (s, w, ms) => { try { const g = [...pads.raw()].find(q => q && q.index === pads.last()); if (P.on) g?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: s, weakMagnitude: w }); } catch { } };
  requestAnimationFrame(frame);
})();
