// Gives every building its own wall material, colour and porches (numbers in wlooks.js, made by map-build/looks.py from the assessor's public records).
'use strict';
const LK = (() => {
  const b = Uint8Array.from(atob(window.WLOOKS), c => c.charCodeAt(0)), n = Math.floor(b.length / 4.25), c = new Uint16Array(b.buffer, 0, n), mm = b.subarray(n * 2, n * 3), m = mm.map(v => v & 7), s = mm.map(v => v >> 3), f = b.subarray(n * 3, n * 4), rb = b.subarray(n * 4), r = new Uint8Array(n).map((_, i) => rb[i >> 2] >> (i & 3) * 2 & 3); window.WLOOKS = '';
  const rgb = i => [(c[i] >> 11) * 8.226, (c[i] >> 5 & 63) * 4.048, (c[i] & 31) * 8.226], hex = i => rgb(i).map(v => Math.min(255, v | 0).toString(16).padStart(2, '0')).join(''), L = i => { const q = rgb(i); return q[0] * .3 + q[1] * .59 + q[2] * .11; };
  const cache = new Map(), linOf = i => { const w = typeof WMAIN_OK !== 'undefined' && WMN.get(i); if (w) return lin('#' + (w.X.z.length > 1 ? w.X.z[1][2] : w.c)); let q = cache.get(c[i]); if (!q) cache.set(c[i], q = lin('#' + hex(i))); return q.slice(); };
  return {
    // m: 0 not known, 1 vinyl or clapboard, 2 wood shingle, 3 brick or stone, 4 stucco, 5 concrete, 6 glass, 7 metal
    // f: 1 on record, 2 open porch, 4 closed porch, 8 deck, 16 garage in the house, 32 large open porches, 64 gambrel roof, 128 mansard roof
    // s: storeys on record, in halves (0 not known)
    // r: roof shape on record: 1 gable, 2 hip, 3 gambrel
    c, m, f, s, r, hex, L, lin: linOf,
    // sheets with windows in them, for the walls that have no front of their own
    wall(i, wm, area) { const W = typeof WMAIN_OK !== 'undefined' && WMN.get(i), k = W && !W.X.z.length ? W.m === 'br' || W.m === 'pb' ? 3 : W.m === 'st' || W.m === 'sn' ? 5 : m[i] : m[i], tall = D.bh[i] / 4 > 26, old = D.yb[i] && D.yb[i] < 122; if (k < 3) return area < 900 && D.bh[i] / 4 < 15 ? 'siding' : wm === 'glass' || wm === 'office' ? wm : 'siding'; if (k === 3) return wm === 'metal' ? 'brickp' : wm === 'brickp' ? wm : (wm === 'office' || wm === 'glass') && !old ? 'office' : 'brick'; if (k === 4) return 'stucco'; if (k === 5) return (D.hs[i] === 35 || D.hs[i] === 34 || D.bk[i] === 4) && D.bh[i] / 4 < 11 || D.bh[i] / 4 < 5 || area > 3000 && D.bh[i] / 4 < 10 ? 'stucco' : 'office'; if (k === 6) return 'glass'; return wm === 'office' || wm === 'glass' ? wm : 'metal'; },
    col(i, wm) { const q = linOf(i), g = wm === 'brick' ? 1.3 : wm === 'brickp' ? 1.45 : wm === 'glass' ? .8 : 1.04; const y = q[0] * .3 + q[1] * .59 + q[2] * .11, d = wm[0] === 'b' && q[0] > q[2] * 1.6 ? .24 : 0; return q.map(v => Math.min(1, (v + (y - v) * d) * g)); },
    // small downtown fronts
    front(i, u) { if (!c[i]) return u; for (const q of u) { q.c = m[i] < 3 && m[i] ? fcol('sidep', hex(i)) : m[i] === 4 || m[i] === 5 ? fcol('stuccoP', hex(i)) : fcol('brickp', hex(i)); q.m = m[i] < 3 && m[i] ? 'sidep' : m[i] === 4 || m[i] === 5 ? 'stucco' : 'brickp'; } return u; },
    home(i, L_, h, s) {
      const k = m[i], v = f[i]; if (!v) return h; if (k) h.m = k < 3 ? (s === 'tud' ? h.m : 's') : k === 3 ? 'b' : k === 4 ? 't' : k === 5 ? 't' : h.m;
      if (c[i]) { h.w = hex(i); const l = L(i); if (h.m === 's') { h.t = l > 200 ? 'f3f2ec' : l < 70 && (i & 3) ? 'd9d4c6' : 'f1f0ea'; if (h.x && l < 95) h.x = i & 1 ? 'eceae2' : '24282c'; } }
      { let n = 0; h.lay = h.lay.map(r => r.slice()); for (const q of h.lay[0]) n += HCELL[q[0]][0]; for (let j = 0; L_ / n > 3.2 && j < 12; j++, n++) for (const r of h.lay) r.splice(j & 1 ? r.length : 0, 0, 'w'); }
      const wide = L_ > 9 && s !== 'old' && s !== 'vic' && s !== 'bung', o = v & 2, e = v & 4; h.po = o && v & 32 && s !== 'ranch' ? ['r', '0', '100', h.po[3] || 'w'] : o ? h.po[0] === '-' || h.po[0] === 's' ? s === 'old' || s === 'bung' || s === 'vic' ? ['r', '0', '100', 'n'] : ['g'] : h.po : e && (s === 'old' || s === 'bung' || s === 'vic') ? ['r', '0', '100', 'b'] : h.po[0] === 'r' || h.po[0] === 'g' ? [s === 'col' || s === 'cape' || s === 'old' ? 's' : '-'] : h.po;
      if (v & 16 && wide && !h.lay[0].some(q => q[0] === 'G')) h.lay = i & 1 ? [[...h.lay[0], 'G'], ...(h.lay[1] ? [[...h.lay[1], 'W']] : [])] : [['G', ...h.lay[0]], ...(h.lay[1] ? [['W', ...h.lay[1]]] : [])];
      return h;
    },
  };
})();
