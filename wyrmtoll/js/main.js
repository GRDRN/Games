import { G } from './fighter.js?v=2';
import * as game from './game.js?v=3';
import * as ui from './ui.js?v=3';
let last = 0, slow = 0, n = 0, bg = 0;
export function tick(dt) { ui.pollPads(); if (G.play && ui.mode === 'play') { const k = Math.max(1, Math.min(3, Math.round(dt * 60))); for (let i = 0; i < k; i++) game.step(Math.min(dt, .05) / k); } }
function loop(t) { requestAnimationFrame(loop); if (window.__manual) return; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; tick(dt); if (G.stage) game.draw(); ui.frameHud(t / 1000);
  if (G.play && ui.mode === 'play' && !G.lowq) { n++; slow += dt; if (n >= 150) { if (slow / n > .024) { G.lowq = 1; game.size(); } n = slow = 0; } } }
addEventListener('resize', () => { game.size(); }); window.__wt = { G, game, ui, tick };
game.size(); game.boot().then(() => { ui.loading(false); ui.title(); requestAnimationFrame(loop); }).catch(e => { console.error(e); document.querySelector('#load').innerHTML = '<p>The art did not load. Check the connection and reload the page.</p>'; });
