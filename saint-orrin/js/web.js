// The version for any browser: gives the game the same three things claude.ai gives it (someone to play the DM, a voice
// and an ear), made from a small relay and the browser's own speech. No accounts. Saves stay in the browser.
(() => {
  const RELAY = window.SAINT_RELAY || 'https://saint-orrin-dm.grdrn-games.workers.dev';
  const android = /Android/i.test(navigator.userAgent);

  // ---- the DM: posts the story so far, reads the reply as it is written
  async function sample(input, o = {}) {
    if (!/^http/.test(RELAY)) throw { code: 'closed' };
    const talk = Array.isArray(input), body = talk ? { job: 'turn', messages: input.slice(1) } : { job: 'notes', text: input };
    let r; try { r = await fetch(RELAY, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: o.signal }); } catch (e) { throw { code: e.name === 'AbortError' ? 'cancelled' : 'upstream_error' }; }
    if (!r.ok) { let c = ''; try { c = (await r.json()).code; } catch {} throw { code: c || (r.status === 429 ? 'too_fast' : 'upstream_error') }; }
    const rd = r.body.getReader(), dec = new TextDecoder(); let buf = '', text = '', why = '', seen = 0;
    const line = l => { if (!l.startsWith('data:')) return; const d = l.slice(5).trim(); if (!d || d === '[DONE]') return; let j; try { j = JSON.parse(d); } catch { return; }
      if (j.error || j.errors) throw { code: 'upstream_error' }; const c = j.choices?.[0], t = c ? c.delta?.content : j.response; if (typeof t === 'string') text += t; if (c?.finish_reason) why = c.finish_reason; };
    try { for (;;) { const { done, value } = await rd.read(); buf += done ? '\n' : dec.decode(value, { stream: true }); const ls = buf.split('\n'); buf = ls.pop(); ls.forEach(l => line(l.trim())); if (text.length > seen) { seen = text.length; o.onText?.({ text }); } if (done) break; } }
    catch (e) { throw e.code && typeof e.code === 'string' ? e : { code: e.name === 'AbortError' ? 'cancelled' : 'upstream_error' }; }
    if (!text.trim()) throw { code: why === 'content_filter' ? 'refused' : 'empty_completion' };
    return { text, truncated: why === 'length' };
  }

  // ---- the voice: the browser's own, four parts as unlike each other as this device allows
  const SY = window.speechSynthesis;
  // Android names voices by code; the rest by first name
  const MEN = /en-us-x-(iol|iom|tpd|sfm)|en-gb-x-(gbb|gbd|rjs)|en-au-x-(aub|aud)|en-in-x-(end|ene)|\b(male|david|mark|guy|george|ryan|james|daniel|alex|fred|aaron|arthur|gordon|rishi|oliver|thomas|christopher|eric|roger|steffan|brian|andrew|william|liam|connor|tom|nathan|evan|lee)\b/i;
  const WOMEN = /en-us-x-(iob|iog|tpc|tpf|sfg)|en-gb-x-(gba|gbc|gbg|fis)|en-au-x-(aua|auc|afh)|en-in-x-(ena|enc|ahp|cxx)|google us english|\b(female|zira|hazel|susan|aria|jenny|michelle|ana|sonia|libby|natasha|samantha|karen|moira|tessa|fiona|victoria|allison|ava|kate|serena|martha|catherine|nicky|zoe|joelle|emma|clara|linda|heera|veena|sangeeta)\b/i;
  let parts = null;
  function casting() {
    const all = SY.getVoices().filter(v => /^en/i.test(v.lang)); if (!all.length) return {}; if (parts && parts.n === all.length) return parts;
    const id = v => v.name + ' ' + v.voiceURI, home = v => (/^en[-_](us|gb)/i.test(v.lang) ? 0 : 2) + (/natural|neural|premium|enhanced|google/i.test(v.name) ? 0 : 1) + (/eloquence|compact|grandma|grandpa|whisper|zarvox|bells/i.test(id(v)) ? 5 : 0);
    const of = (yes, no) => all.filter(v => yes.test(id(v)) && !(no && no.test(id(v)))).sort((a, b) => home(a) - home(b)), w = of(WOMEN), m = of(MEN, WOMEN), any = [...all].sort((a, b) => home(a) - home(b));
    const pick = (l, i) => l.length ? { v: l[i % l.length], shift: i >= l.length } : { v: any[i % any.length], none: true };
    const p = (c, man, second) => ({ voice: c.v, pitch: c.none ? (man ? .62 : 1.38) + (second ? .14 * (man ? 1 : -1) : 0) : c.shift ? (man ? .8 : 1.2) : 1 });
    return parts = { n: all.length, rounded: p(pick(m, 0), true), buttery: p(pick(m, 1), true, true), airy: p(pick(w, 0), false), glassy: p(pick(w, 1), false, true) };
  }
  const tts = SY && (() => {
    let q = [], at = 0, me = 0, st = 'idle', rate = 1, base = 1, timer = 0, keep = null; const subs = [];
    const say = (state, reason) => { if (state === st && !reason) return; st = state; subs.forEach(f => f({ state, reason })); };
    // some browsers go quiet part way through a long passage, so it is spoken a sentence or two at a time
    const cut = l => { const b = (l.text.match(/[^.!?…]+(?:[.!?…]+["”’')]*\s*|$)/g) || [l.text]).flatMap(s => s.length > 230 ? s.match(/.{1,220}(?:[,;:]?\s|$)/gs) || [s] : [s]), out = []; for (const s of b) { const p = out[out.length - 1]; if (p !== undefined && (p + s).length < 170) out[out.length - 1] = p + s; else out.push(s); } return out.map((text, i) => ({ ...l, text: text.trim(), gap: i ? 0 : l.gapBeforeMs || 60 })).filter(x => /[\p{L}\p{N}]/u.test(x.text)); };
    function next() {
      const mine = me; clearTimeout(timer); if (at >= q.length) { say('idle', 'done'); return; } const l = q[at];
      timer = setTimeout(() => { if (mine !== me) return; const u = keep = new SpeechSynthesisUtterance(l.text), c = casting()[l.voice]; if (c) { u.voice = c.voice; u.lang = c.voice.lang; u.pitch = c.pitch; } else u.lang = 'en-US'; u.rate = Math.max(.6, Math.min(1.6, l.rate * rate / base));
        const move = () => { if (mine !== me) return; clearTimeout(timer); at++; next(); }; u.onend = move;
        u.onerror = e => { if (mine !== me || e.error === 'canceled' || e.error === 'interrupted') return; if (e.error === 'not-allowed') { me++; say('idle', 'blocked'); fail?.({ code: 'no_gesture' }); } else move(); };
        SY.speak(u); timer = setTimeout(() => { if (mine === me) { SY.cancel(); move(); } }, 6000 + l.text.length * 190); }, l.gap || 0);
    }
    let fail = null; const halt = () => { me++; clearTimeout(timer); SY.cancel(); };
    return { onState: f => subs.push(f), setRate(r) { rate = r; },
      speak(l) { halt(); base = rate; q = l.flatMap(cut); at = 0; say('speaking'); return new Promise((ok, no) => { fail = no; setTimeout(ok, 2500); setTimeout(next, 60); }); },
      add(l) { const done = at >= q.length; q.push(...l.flatMap(cut)); if (done && st !== 'paused') { me++; say('speaking'); next(); } return Promise.resolve(); },
      async pause() { if (st === 'speaking') { halt(); say('paused'); } }, async resume() { if (st === 'paused') { say('speaking'); next(); } }, async stop() { halt(); q = []; at = 0; say('idle', 'stopped'); } };
  })();
  if (SY) { SY.getVoices(); addEventListener('pagehide', () => SY.cancel()); }

  // ---- the ear: the browser's speech recognition
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const dictation = SR && (() => {
    let r = null, p = () => {}, f = () => {}, s = () => {}, over = null, got = '', by = false;
    return { onPartial: x => p = x, onFinal: x => f = x, onState: x => s = x,
      start() { return new Promise((ok, no) => {
        if (r) { no({ code: 'busy' }); return; } const me = r = new SR(); by = false; got = ''; let begun = false; me.lang = 'en-US'; me.interimResults = true; me.continuous = !android; // Android repeats itself when continuous
        me.onstart = () => { begun = true; s({ state: 'listening' }); ok(); };
        me.onresult = e => { if (r !== me) return; got = android ? e.results[e.results.length - 1][0].transcript : [...e.results].map(x => x[0].transcript).join(''); p({ text: got.replace(/\s+/g, ' ').trimStart() }); };
        me.onerror = e => { const code = { 'not-allowed': 'not_granted', 'service-not-allowed': 'not_granted', aborted: 'stopped', 'audio-capture': 'not_granted' }[e.error]; if (!begun || code === 'not_granted') no({ code: code || 'unavailable' }); };
        me.onend = () => { if (r !== me) return; r = null; if (got.trim()) f({ text: got.replace(/\s+/g, ' ').trim() }); s({ state: 'idle', reason: by ? 'stopped' : 'viewer_stopped' }); over?.(); over = null; if (!begun) no({ code: 'unavailable' }); };
        s({ state: 'starting' }); try { me.start(); } catch { r = null; s({ state: 'idle' }); no({ code: 'unavailable' }); }
      }); },
      stop() { by = true; if (!r) return Promise.resolve(); const me = r; return new Promise(ok => { over = ok; me.stop(); setTimeout(() => { if (r === me) { r = null; if (got.trim()) f({ text: got.trim() }); s({ state: 'idle', reason: 'stopped' }); me.abort?.(); ok(); } }, 1800); }); } };
  })();

  window.SAINT_WEB = { labels: { rounded: 'man', buttery: 'man', airy: 'woman', glassy: 'woman' } };
  window.claude = { use: async n => ({ sample, tts: tts || null, dictation: dictation || null })[n] ?? null };
})();
