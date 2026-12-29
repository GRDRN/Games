// Two copies of the game talking to each other. Each side only ever says what it decided; both play the whole match by the same rules.
// On claude.ai the page's own room carries the words. Everywhere else PeerJS's free public server introduces the two devices, and after that they talk directly.
(function () {
  const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', rand = n => [...crypto.getRandomValues(new Uint32Array(n))].map(x => LETTERS[x % LETTERS.length]).join('');
  const clean = c => { c = String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return c.length === 5 ? c : ''; };
  let room = null, asked = null;
  const inClaude = () => !!(window.claude && typeof window.claude.use === 'function');
  // null when this view has no way to reach anyone.
  const ready = () => asked = asked || (async () => { if (inClaude()) { room = await window.claude.use('room'); return room ? 'room' : null; } return window.Peer && typeof RTCPeerConnection !== 'undefined' ? 'peer' : null; })().catch(() => null);

  // What both kinds share. on: { code, open, quiet(bool), msg(m), fail(text) }.
  class Link {
    constructor(role, code, tok, on) { Object.assign(this, { role, code, tok, on, up: false, shut: false }); }
    say(k, ...a) { if (!this.shut && this.on[k]) this.on[k](...a); }
    quiet(q) { if (this.up === !q) return; this.up = !q; this.say('quiet', q); }
  }

  // Through the room: everyone here sees each other's small card of facts, so messages wait on ours until the friend's says they were read.
  const mates = f => room.peers().filter(p => !p.sameTab && p.kind === 'viewer' && p.presence && p.presence.app === 'oba' && f(p.presence)).sort((a, b) => b.updatedAt - a.updatedAt);
  class RoomLink extends Link {
    start() {
      this.s = rand(6); this.seq = 0; this.box = []; this.last = 0; this.theirs = null; this.to = null; this.code = this.code || rand(5);
      this.off = room.onPeers(() => this.look(), e => { this.say('fail', 'The connection to other players was closed. Reload the page and try again.'); this.close(); });
      this.show(); if (this.role === 'host') this.say('code', this.code);
      this.offc = room.onConnection(ok => { clearTimeout(this.ct); if (!ok) this.ct = setTimeout(() => this.quiet(true), 2500); else { this.show(); this.look(); } });
      if (this.role === 'join' && !this.back) this.jt = setTimeout(() => { if (!this.theirs) { this.say('fail', 'No one is waiting with that code. Check it and try again.'); this.close(); } }, 12000);
    }
    show() {
      const o = []; let size = 0; for (const m of this.box) { size += JSON.stringify(m).length; if (o.length && size > 3000) break; o.push(m); }
      room.presence({ app: 'oba', c: this.code, r: this.role, t: this.tok, s: this.s, to: this.to, k: [this.theirs, this.last], o }).catch(() => { });
    }
    look() {
      if (this.shut) return; const l = mates(x => x.c === this.code && x.r === (this.role === 'host' ? 'join' : 'host') && typeof x.s === 'string' && (!this.to || x.t === this.to)), p = l[0];
      if (!p) return this.theirs && this.quiet(true); const x = p.presence;
      if (this.role === 'join' && x.to && x.to !== this.tok) { this.say('fail', 'Someone is already in that game.'); return this.close(); }
      let fresh = false, moved = false; clearTimeout(this.jt);
      if (x.s !== this.theirs) { this.theirs = x.s; this.to = x.t; this.last = 0; fresh = moved = true; }
      // A new page on the other side: count from one again. What they missed is told again by the match itself.
      if (fresh) { this.box = []; this.seq = 0; } const forMe = Array.isArray(x.k) && x.k[0] === this.s;
      if (forMe && !fresh) { const n = this.box.length; this.box = this.box.filter(m => m[0] > x.k[1]); if (this.box.length !== n) moved = true; }
      const got = []; if (forMe && Array.isArray(x.o)) for (const m of x.o) if (Array.isArray(m) && m[0] === this.last + 1) { this.last++; got.push(m[1]); moved = true; }
      if (moved) this.show(); if (fresh) { this.up = true; this.say('open'); } else this.quiet(false); for (const m of got) this.say('msg', m);
    }
    send(m) { this.box.push([++this.seq, m]); this.show(); }
    close() { if (this.shut) return; this.shut = true; clearTimeout(this.jt); clearTimeout(this.ct); this.off && this.off(); this.offc && this.offc(); room.presence({ app: null, c: null, r: null, t: null, s: null, to: null, k: null, o: null }).catch(() => { }); }
  }

  // Straight from device to device.
  // The id keeps the game's earlier name, so nothing between devices changes.
  const ID = 'old-border-arena-', WHY = { 'browser-incompatible': 'This browser cannot connect to another player.', 'peer-unavailable': 'No one is waiting with that code. Check it and try again.' };
  class PeerLink extends Link {
    why(e) { return WHY[e && e.type] || 'Could not reach the server that connects players. Check your internet and try again.'; }
    peer(id) {
      return new Promise((yes, no) => {
        const p = new Peer(id, { debug: 0, ...window.__peer }); let done = false; const T = setTimeout(() => { if (!done) { done = true; p.destroy(); no(Error('server')); } }, 15000);
        p.on('open', () => { if (!done) { done = true; clearTimeout(T); yes(p); } });
        p.on('error', e => { if (!done) { done = true; clearTimeout(T); p.destroy(); no(e); } else if (e.type === 'peer-unavailable' && !this.was && !this.back) { this.say('fail', this.why(e)); this.close(); } });
        // The server hangs up on idle devices now and then; stay listed, so a dropped friend can come back.
        p.on('disconnected', () => { if (!this.shut) setTimeout(() => { if (!this.shut && !p.destroyed && p.disconnected) p.reconnect(); }, 1500); });
      });
    }
    async start() {
      const old = this.back = !!this.code && this.role === 'host' || this.back;
      for (let i = 0; i < 12 && !this.shut; i++) {
        const c = this.role === 'host' ? this.code || rand(5) : null;
        try { const p = await this.peer(c ? ID + c : undefined); if (this.shut) return p.destroy(); this.p = p; if (c) { this.code = c; p.on('connection', x => this.greet(x)); this.say('code', c); } else this.dial(); this.beat(); break; }
        // Our own code can stay taken for a moment after a reload.
        catch (e) { if (e && e.type === 'unavailable-id' && (old ? i < 11 : i < 4)) { if (old) await new Promise(r => setTimeout(r, 5000)); continue; } this.say('fail', this.why(e)); return this.close(); }
      }
      if (this.role === 'join' && !this.back) this.jt = setTimeout(() => { if (!this.was) { this.say('fail', 'Found the game, but the two devices could not connect. Try with both on Wi-Fi.'); this.close(); } }, 25000);
    }
    greet(x) { const t = x.metadata && x.metadata.tok; x.on('open', () => { if (this.shut || this.mate && this.mate !== t) { try { x.send({ k: '_full' }); } catch { } return setTimeout(() => x.close(), 600); } this.mate = t; this.wire(x); }); }
    dial() { if (this.shut || !this.p || this.p.destroyed) return; if (this.p.disconnected) { try { this.p.reconnect(); } catch { } return; } const x = this.p.connect(ID + this.code, { reliable: true, serialization: 'json', metadata: { tok: this.tok } }); if (x) x.on('open', () => this.wire(x)); }
    wire(x) {
      const old = this.c; this.c = x; if (old && old !== x) try { old.close(); } catch { }
      x.on('data', m => { if (this.shut || x !== this.c || !m || typeof m !== 'object') return; this.heard = performance.now(); if (m.k === '_p') return; if (m.k === '_full') { this.say('fail', 'Someone is already in that game.'); return this.close(); } this.quiet(false); this.say('msg', m); });
      x.on('close', () => { if (this.c === x) this.quiet(true); }); x.on('error', () => { });
      clearTimeout(this.jt); this.heard = performance.now(); this.was = true; this.tries = 0; this.up = true; this.say('open');
    }
    send(m) { try { if (this.c && this.c.open) this.c.send(m); } catch { } }
    // Once a second: say hello, notice silence, and if we are the one who joined, keep dialling back.
    beat() { this.bt = setInterval(() => { if (this.shut) return; if (this.up) this.send({ k: '_p' }); if (!this.was) { if (this.back && this.role === 'join' && (this.tries = (this.tries || 0) + 1) % 5 === 0) this.dial(); return; } const q = performance.now() - this.heard; if (q > 4000) this.quiet(true); else if (this.c && this.c.open) this.quiet(false); if (q > 6500 && this.role === 'join' && (this.tries = (this.tries || 0) + 1) % 4 === 1) this.dial(); }, 1000); }
    close() { if (this.shut) return; this.shut = true; clearInterval(this.bt); clearTimeout(this.jt); const p = this.p; setTimeout(() => { try { p && p.destroy(); } catch { } }, 400); }
  }

  PM.link = {
    ready, clean, rand, inClaude,
    // back: a match that was already under way, so keep trying.
    open(kind, role, code, tok, on, back) { const l = new (kind === 'room' ? RoomLink : PeerLink)(role, code, tok, on); l.back = back; l.start(); return l; },
    // Games waiting for someone, for pages that share a room.
    waiting: () => room ? mates(x => x.r === 'host' && !x.to && clean(x.c)).map(p => p.presence.c) : [],
    watch: f => room ? room.onPeers(f) : () => { },
  };
})();
