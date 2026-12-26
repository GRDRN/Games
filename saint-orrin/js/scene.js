// The view behind the story: a painting of wherever the player is, with weather, light and watchers moving on top.
// The player's own lamps decide how much of it can be seen. As they go out, the dark comes in from the edges.
const Scene = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, ALIAS = { corridor: 'hospital', church: 'cathedral', water: 'docks', room: 'apartment' };
  let cv, cx, W, H, D, mist, veil, drops = [], last = 0, now = null, was = null, fade = 1, dim = 0, figA = 0, figS = .13, shape = 0, bolt = 0;
  let want = { kind: 'street', weather: 'rain', figure: 0, shape: '', lamps: 7 }; const pics = new Map();
  const load = src => { if (!pics.has(src)) pics.set(src, new Promise(f => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => f(i), () => f(i)); i.onerror = () => { pics.delete(src); f(null); }; i.src = src; })); return pics.get(src); };
  const SHAPE = ['man', 'woman', 'hooded', 'wrong'], people = []; const kindOf = k => ART.scenes[k] ? k : ALIAS[k] || 'street';
  function sprite(r, stops) { const c = document.createElement('canvas'); c.width = c.height = r * 2; const g = c.getContext('2d'), q = g.createRadialGradient(r, r, 0, r, r, r); for (const [o, k] of stops) q.addColorStop(o, k); g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); return c; }
  // where the painting lies: a band across the top of a phone, the whole of a wide screen
  function place(p) { const tall = H > W * 1.05, h = Math.max(tall ? H * .52 : H, W / 1.5) * 1.03, w = h * 1.5, [hy, x] = p.at; return { x: Math.min(0, Math.max(W - w, W * .5 - x * w)), y: tall ? -h * .015 : Math.min(0, Math.max(H - h, H * .32 - hy * h)), w, h }; }
  async function change(k) { const at = ART.scenes[k], im = await load(`art/${k}.webp`); if (kindOf(want.kind) !== k || !im) return; was = now; now = { k, im, at, out: at[2] }; fade = was && !still ? 0 : 1; if (was) figA = 0; if (still) frame(0); }
  function paint(p, a, t) {
    const b = place(p), dx = still ? 0 : Math.sin(t * .00012) * b.w * .006, dy = still ? 0 : Math.sin(t * .00019) * b.h * .004; cx.globalAlpha = a; cx.drawImage(p.im, b.x + dx, b.y + dy, b.w, b.h);
    if (p !== now || figA < .02 || !people[shape]) return; const im = people[shape], [hy, x] = p.at, u = b.h * figS, sway = still ? 0 : Math.sin(t * .0006) * u * .006; // eye level is the horizon, so a watcher's eyes always sit on it
    cx.globalAlpha = a * figA; cx.drawImage(im, b.x + dx + x * b.w - u * im.width / im.height / 2 + sway, b.y + dy + hy * b.h - u * .1, u * im.width / im.height, u);
  }
  function frame(t) {
    cx.globalAlpha = 1; cx.fillStyle = '#100507'; cx.fillRect(0, 0, W, H); if (!now) return;
    if (fade < 1) { fade = Math.min(1, fade + .03); if (was) paint(was, 1, t); } if (fade >= 1) was = null;
    const near = Math.min(want.figure, now.k === 'car' ? 1 : 3), size = [figS, .15, .3, .62][near]; figA += ((near ? 1 : 0) - figA) * (still ? 1 : .03); figS += (size - figS) * (still ? 1 : .02); paint(now, fade, t); cx.globalAlpha = 1;
    // lamps gone
    const out = 7 - want.lamps; dim += (out / 7 - dim) * (still ? 1 : .04); let v = dim; if (!still && out) v = Math.min(1, v + (Math.sin(t * .0013) > .93 && Math.sin(t * .05) > .1 ? .14 : 0));
    const b = place(now), fx = b.x + now.at[1] * b.w, fy = b.y + now.at[0] * b.h, r = Math.max(W, b.h) * (1.25 - v * .95); if (v > .01) { cx.globalAlpha = Math.min(1, v * 1.25); const k = Math.max(W, H) * 2; cx.drawImage(veil, fx - r, fy - r * .8, r * 2, r * 1.6); cx.fillStyle = '#080204'; cx.fillRect(0, 0, W, fy - r * .8); cx.fillRect(0, fy + r * .8, W, k); cx.fillRect(0, fy - r * .8, fx - r, r * 1.6); cx.fillRect(fx + r, fy - r * .8, k, r * 1.6); cx.globalAlpha = 1; }
    if (!still) { cx.fillStyle = `rgba(10,3,4,${.035 + .035 * Math.sin(t * .0031) * Math.sin(t * .0073)})`; cx.fillRect(0, 0, W, H); }
    if (b.y + b.h < H + 4) { const e = b.y + b.h - b.h * .012, g = cx.createLinearGradient(0, e - b.h * .42, 0, e); g.addColorStop(0, 'rgba(16,5,7,0)'); g.addColorStop(1, '#100507'); cx.fillStyle = g; cx.fillRect(0, e - b.h * .42, W, H); }
    const fog = want.weather === 'fog' ? .62 : now.out ? .16 : .06; for (let i = 0; i < 5; i++) { const w = W * .9 + H * .4, x = ((i * .37 + t * .000008 * (i % 2 ? 1 : -1) * (still ? 0 : 1)) % 1 + 1) % 1 * (W + w) - w; cx.globalAlpha = fog; cx.drawImage(mist, x, fy + b.h * (i * .035 - .05) - w * .11, w, w * .24); } cx.globalAlpha = 1;
    if (!now.out) return; if ((want.weather === 'rain' || want.weather === 'storm') && !still) {
      cx.strokeStyle = 'rgba(236,214,204,.2)'; cx.lineWidth = 1; cx.beginPath(); const s = want.weather === 'storm' ? 1.5 : 1;
      for (const d of drops) { d.y += d.v * s; d.x -= d.v * .1 * s; if (d.y > H) { d.y = -30; d.x = Math.random() * W * 1.15; } cx.moveTo(d.x, d.y); cx.lineTo(d.x + d.v * .1 * s, d.y - d.v * 1.1); } cx.stroke();
      if (want.weather === 'storm') { if (Math.random() < .0016) bolt = 1; if (bolt > .02) { cx.fillStyle = `rgba(255,225,220,${bolt * .2})`; cx.fillRect(0, 0, W, H); bolt *= .86; } }
    } else if (want.weather === 'snow') { cx.fillStyle = 'rgba(245,232,224,.6)'; for (const d of drops) { if (!still) { d.y += d.v * .06; d.x += Math.sin(t * .001 + d.v) * .5; } if (d.y > H) { d.y = -5; d.x = Math.random() * W; } cx.fillRect(d.x, d.y, d.v * .09, d.v * .09); } }
  }
  function loop(t) { requestAnimationFrame(loop); if (document.hidden || t - last < 38) return; last = t; frame(t); }
  function size() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h || w === W && Math.abs(h - H) < 2) return; W = w; H = h; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; cx.setTransform(D, 0, 0, D, 0, 0); cx.imageSmoothingQuality = 'high'; drops = Array.from({ length: Math.round(Math.min(170, W * .16 + 50)) }, () => ({ x: Math.random() * W * 1.15, y: Math.random() * H, v: 14 + Math.random() * 16 })); frame(last); }
  return {
    kinds: Object.keys(ART.scenes), outdoors: k => !!ART.scenes[kindOf(k)][2], kindOf,
    start(canvas) {
      cv = canvas; cx = cv.getContext('2d', { alpha: false }); mist = sprite(128, [[0, 'rgba(150,72,66,.42)'], [.5, 'rgba(110,44,42,.16)'], [1, 'rgba(90,20,24,0)']]); veil = sprite(256, [[0, 'rgba(8,2,4,0)'], [.3, 'rgba(8,2,4,.12)'], [.72, 'rgba(8,2,4,.8)'], [1, 'rgba(8,2,4,1)']]);
      SHAPE.forEach((_, i) => load(`art/w${i}.webp`).then(im => { people[i] = im; if (still) frame(0); })); let tm; new ResizeObserver(() => { clearTimeout(tm); tm = setTimeout(size, W ? 120 : 0); }).observe(cv); size(); change(kindOf(want.kind)); if (!still) requestAnimationFrame(loop);
    },
    set(s) {
      const k = kindOf(want.kind); want = { ...want, shape: '', ...s }; want.lamps = Math.max(0, Math.min(7, want.lamps | 0)); want.figure = Math.max(0, Math.min(3, want.figure | 0)); if (want.figure) { const i = SHAPE.indexOf(want.shape); if (i >= 0 || figA < .1) shape = Math.max(0, i); }
      if (cv && kindOf(want.kind) !== k) change(kindOf(want.kind)); else if (cv && still) frame(0);
    },
    get ready() { return !!now && now.k === kindOf(want.kind) && fade >= 1; },
  };
})();
