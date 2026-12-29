// Reads a deck out of a picture, on the device itself. Decks laid out as stacks of cards are read title by title; any other picture is read as plain text.
// The reading is done by Tesseract (Apache 2.0) in ocr.js, a worker made by tools/ocr.py that also holds the names of all cards up to 2010. It is loaded only when a picture comes in.
PM.reader = (() => {
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }, ink = c => c.getContext('2d', { willReadFrequently: true });
  let worker = null, wait = new Map(), n = 0;
  const ask = (m, move) => new Promise((ok, no) => { if (!worker) { worker = new Worker((window.OFFLINE || {})['ocr.js'] || 'ocr.js'); worker.onmessage = e => { const w = wait.get(e.data.id); wait.delete(e.data.id); if (w) e.data.error ? w[1](Error(e.data.error)) : w[0](e.data); }; worker.onerror = e => { for (const w of wait.values()) w[1](Error((e.message || '') + ' ' + (e.lineno || '') || 'the reader did not start')); wait.clear(); stop(); }; } m.id = ++n; wait.set(m.id, [ok, no]); worker.postMessage(m, move || []); }), stop = () => { if (worker) worker.terminate(); worker = null; };

  // Where the titles are: right under every black top border that runs the whole width of a card, with black on both sides.
  function titles(img, w, h) {
    const W = Math.min(1600, w), k = w / W, H = Math.round(h / k), c = canvas(W, H), x = ink(c); x.drawImage(img, 0, 0, W, H); const d = x.getImageData(0, 0, W, H).data, dark = new Uint8Array(W * H), bands = [], open = [];
    for (let i = 0; i < W * H; i++) dark[i] = d[i * 4 + 3] > 99 && Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]) < 58 ? 1 : 0;
    for (let y = 0; y <= H; y++) {
      const runs = []; if (y < H) for (let a = 0; a < W;) { if (!dark[y * W + a]) { a++; continue; } let b = a, gap = 0, e = a; while (b < W && gap < 3) { if (dark[y * W + b]) { gap = 0; e = b; } else gap++; b++; } if (e - a > W * .05 && e - a < W * .5) runs.push([a, e]); a = e + 1; }
      for (let i = open.length - 1; i >= 0; i--) { const o = open[i], r = runs.find(r => !r.used && Math.abs(r[0] - o.a) < 9 && Math.abs(r[1] - o.b) < 9); if (r) { r.used = true; o.a = Math.min(o.a, r[0]); o.b = Math.max(o.b, r[1]); o.y1 = y; } else { bands.push(o); open.splice(i, 1); } }
      for (const r of runs) if (!r.used) open.push({ a: r[0], b: r[1], y0: y, y1: y });
    }
    const at = (px, py) => px >= 0 && px < W && py >= 0 && py < H && dark[py * W + px], out = [];
    for (const o of bands) {
      const cw = o.b - o.a, th = o.y1 - o.y0 + 1, tall = cw * .1; if (th < cw * .015 || th > cw * .14) continue; let l = 0, r = 0, m = 0; const N = Math.round(tall); for (let i = 1; i <= N; i++) { for (let s = 1, q = 0; s < cw * .06; s++) if (at(o.a + s, o.y1 + i) && ++q > 2) { l++; break; } for (let s = 1, q = 0; s < cw * .06; s++) if (at(o.b - s, o.y1 + i) && ++q > 2) { r++; break; } }
      let lit = 0, all = 0; for (let i = 2; i < N; i += 2) for (let s = Math.round(cw * .1); s < cw * .9; s += 3) { all++; if (!at(o.a + s, o.y1 + i)) lit++; }
      if (l < N * .8 || r < N * .8 || lit < all * .25) continue; out.push({ x: o.a * k, y: (o.y1 + 1) * k, w: cw * k });
    }
    // Cards all have about the same width; anything else is a chance find.
    const ws = out.map(o => o.w).sort((a, b) => a - b), mid = ws[ws.length >> 1]; return out.filter(o => o.w > mid * .75 && o.w < mid * 1.35);
  }
  // One title in several shades: old cards have white letters on a busy frame, newer ones black letters on a pale bar.
  const LINE = 44, crop = (img, t, dy = 0, tall = .088) => { const c = canvas(t.w * .9 * LINE / (t.w * tall), LINE), x = ink(c); x.imageSmoothingQuality = 'high'; x.drawImage(img, t.x + t.w * .05, t.y + t.w * dy, t.w * .9, t.w * tall, 0, 0, c.width, c.height); return c; };
  function shades(c) {
    const { width: w, height: h } = c, d = ink(c).getImageData(0, 0, w, h).data, low = new Uint8Array(w * h), high = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) { low[i] = Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); high[i] = Math.max(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]); }
    // Letters black on white, with a soft edge around the level, and a white margin.
    const make = (src, level, flip) => { const P = 10, W = w + 2 * P, H = h + 2 * P, o = new Uint8Array(W * H).fill(255); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = Math.max(0, Math.min(255, 128 + (src[y * w + x] - level) * 5)); o[(y + P) * W + x + P] = flip ? 255 - v : v; } return { w: W, h: H, px: o }; };
    const top = (src, q) => { const s = Uint8Array.from(src).sort(); return s[Math.floor(q * (s.length - 1))]; }, white = top(low, .985), pale = top(high, .5);
    return [() => make(low, white * .8, true), () => make(high, pale * .55, false), () => make(low, white * .68, true), () => make(low, white * .9, true), () => crisp(low, w, h), () => ({ ...make(low, 128, false), px: make(low, (white + top(low, .3)) / 2, true).px })];
  }
  // Letters that hardly stand out from their ground: what counts is being lighter than the spot around them.
  function crisp(src, w, h) {
    const R = 7, sum = new Float64Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) for (let x = 0, r = 0; x < w; x++) { r += src[y * w + x]; sum[(y + 1) * (w + 1) + x + 1] = sum[y * (w + 1) + x + 1] + r; }
    const d = new Float32Array(w * h); let v = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.max(0, x - R), b = Math.min(w, x + R + 1), c = Math.max(0, y - R), e = Math.min(h, y + R + 1), m = (sum[e * (w + 1) + b] - sum[c * (w + 1) + b] - sum[e * (w + 1) + a] + sum[c * (w + 1) + a]) / ((b - a) * (e - c)); d[y * w + x] = src[y * w + x] - m; v += d[y * w + x] ** 2; }
    const k = 110 / (Math.sqrt(v / (w * h)) || 1), P = 10, W = w + 2 * P, H = h + 2 * P, o = new Uint8Array(W * H).fill(255); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o[(y + P) * W + x + P] = Math.max(0, Math.min(255, 235 - d[y * w + x] * k)); return { w: W, h: H, px: o };
  }
  const known = old => ask({ do: 'names', old, names: Object.keys(PM.CARDS).filter(n => !PM.CARDS[n].token) });
  const text = (s, line) => ask({ do: 'read', w: s.w, h: s.h, px: s.px, line }, [s.px.buffer]);
  // How alike two titles look, 0 to 1: copies in a stack are the same picture, so one reading serves them all.
  const small = c => { const s = canvas(100, 16), x = ink(s); x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, c.width * .55, c.height, 0, 0, 100, 16); const d = x.getImageData(0, 0, 100, 16).data, v = []; for (let i = 0; i < 1600; i++) v.push(Math.min(d[i * 4], d[i * 4 + 1], d[i * 4 + 2])); const m = v.reduce((a, b) => a + b) / v.length, q = Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0)) || 1; return v.map(x => (x - m) / q); }, alike = (a, b) => { let best = 0; for (let dy = -1; dy < 2; dy++) for (let dx = -3; dx < 4; dx++) { let ab = 0, aa = 0, bb = 0; for (let y = 1; y < 15; y++) for (let x = 3; x < 97; x++) { const p = a[y * 100 + x], q = b[(y + dy) * 100 + x + dx]; ab += p * q; aa += p * p; bb += q * q; } best = Math.max(best, ab / Math.sqrt(aa * bb || 1)); } return best; };

  async function read(file, tell) {
    const img = await createImageBitmap(file), w = img.width, h = img.height; tell('Looking for cards'); await known(false); const found = titles(img, w, h);
    const a = found.length >= 8 ? await stacks(img, found, tell) : null; if (a && a.sure > .6) return a; const b = await page(img, w, h, tell); return a && a.cards * a.sure > b.cards ? a : b;
  }
  async function stacks(img, found, tell) {
    // Above the cards there is often the name of the deck and of its format.
    const y = Math.min(...found.map(t => t.y)) - 0.06 * found[0].w; let name = '', fmt = ''; if (y > img.height * .04) { const k = Math.min(1, 1800 / img.width), c = canvas(img.width * k, y * k); ink(c).drawImage(img, 0, 0, img.width, y, 0, 0, c.width, c.height); const l = (await text(plain(c), false)).text.split('\n').map(x => x.trim()).filter(x => /[a-z]{3}/i.test(x)); fmt = l.find(x => /pre ?-?fire( modern)?|premodern|(2015 )?modern|old ?frame( vintage)?|old ?school( 95)?|middle ?school|classic legacy/i.test(x) && x.length < 24) || ''; name = (l[0] || '').replace(/\s+by\s.*$/i, '').slice(0, 40); if (name === name.toUpperCase()) name = name.toLowerCase().replace(/(^|\s)\S/g, x => x.toUpperCase()); }
    await known(/premodern/i.test(fmt) || (!fmt && PM.reader.format === 'premodern'));
    const kinds = []; for (const t of found) { const pic = crop(img, t), look = small(pic), same = kinds.find(g => alike(g.look, look) > .95); if (same) same.all.push(t); else kinds.push({ look, pic, all: [t] }); }
    let done = 0; for (const g of kinds) {
      tell(`Reading card ${++done} of ${kinds.length}`); g.name = ''; g.score = 0; const t = g.all[0], sum = new Map(), seen = {};
      look: for (const [dy, tall] of [[0, .088], [.012, .075], [-.012, .1]]) for (const s of shades(crop(img, t, dy, tall))) { const r = await text(s(), true); (g.saw = g.saw || []).push(r.text);
        // A name that several shades agree on beats one lucky hit.
        for (const [n, v] of r.names) { const o = sum.get(n) || { top: 0, more: 0, votes: 0 }; if (v >= .72) o.votes++; o.more += Math.max(0, Math.min(o.top, v) - .5); o.top = Math.max(o.top, v); sum.set(n, o); } const b = r.names[0]; if (b && b[1] >= .93 && (b[0].length > 8 || (seen[b[0]] = (seen[b[0]] || 0) + 1) > 1)) break look; }
      let high = -1; for (const [n, o] of sum) if (o.top + o.more * .3 > high) { high = o.top + o.more * .3; g.name = n; g.score = o.top; g.votes = o.votes; }
      // A short name that only one or two shades half see is easily chance.
      if (g.name.length < 9 && g.score < .93 && g.votes < 3) g.score = Math.min(g.score, .79);
      g.guess = [...sum].sort((a, b) => b[1].top + b[1].more * .3 - a[1].top - a[1].more * .3).slice(0, 4).map(o => o[0]);
    }
    // A title that is hard to read but looks just like one that was easy is the same card.
    for (const g of kinds) if (g.score < .9) { const l = kinds.filter(o => o.score >= .93).map(o => [alike(o.look, g.look), o]).sort((a, b) => b[0] - a[0])[0]; if (l && l[0] > .86) { g.name = l[1].name; g.score = Math.max(.9, g.score); } }
    // The sideboard is the last column, if it stands apart or its cards have another size.
    const cols = []; for (const t of found) { const c = cols.find(c => Math.abs(c.x - t.x) < t.w * .3); if (c) c.n++; else cols.push({ x: t.x, w: t.w, n: 1 }); } cols.sort((a, b) => a.x - b.x); let from = Infinity;
    if (cols.length > 2) { const gaps = cols.slice(1).map((c, i) => c.x - cols[i].x), mid = gaps.slice().sort((a, b) => a - b)[gaps.length >> 1], z = cols[cols.length - 1]; if (z.n <= 15 && (gaps[gaps.length - 1] > mid * 1.25 || Math.abs(z.w / cols[0].w - 1) > .06)) from = z.x - z.w * .3; }
    const main = new Map(), side = new Map(), doubt = [];
    for (const g of kinds) { if (g.score < .8) { const s = g.all.filter(t => t.x > from).length; doubt.push({ pic: g.pic.toDataURL('image/jpeg', .85), guess: g.guess, main: g.all.length - s, side: s }); continue; } for (const t of g.all) { const m = t.x > from ? side : main; m.set(g.name, (m.get(g.name) || 0) + 1); } }
    const list = m => [...m].map(([n, q]) => `${q} ${n}`).join('\n'); return { text: `${name ? `// NAME : ${name}\n` : ''}${fmt ? `// FORMAT : ${fmt}\n` : ''}${list(main)}${side.size ? '\n\nSideboard\n' + list(side) : ''}`, doubt, cards: found.length, sure: kinds.reduce((s, g) => s + (g.score >= .8 ? g.all.length : 0), 0) / found.length, kinds };
  }
  // Dark letters on a light ground, whichever way round the picture has them.
  const plain = c => { const { width: w, height: h } = c, d = ink(c).getImageData(0, 0, w, h).data, px = new Uint8Array(w * h); let sum = 0; for (let i = 0; i < w * h; i++) sum += px[i] = (d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]) / 10; if (sum / (w * h) < 128) for (let i = 0; i < w * h; i++) px[i] = 255 - px[i]; return { w, h, px }; };
  async function page(img, w, h, tell) {
    tell('Reading the text'); const k = Math.min(2.5, 2200 / w, Math.sqrt(9e6 / (w * h))), c = canvas(w * k, h * k), x = ink(c); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
    const r = await ask({ do: 'list', ...plain(c) }); return { text: r.text, doubt: r.doubt.map(d => ({ guess: [], ...d, pic: '', main: d.n, side: 0 })), cards: r.cards };
  }
  return { read, stop, titles };
})();
