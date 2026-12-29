import { G } from './state.js';
import * as game from './game.js';
import * as ui from './ui.js';
let last = 0, acc = 0;
export function tick(dt) { ui.readPads(); if (!G.play || ui.mode() !== 'play') { acc = 0; return; } acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 4) { acc -= 1 / 60; ui.feed(1 / 60); game.step(1 / 60); ui.fed(); } if (n >= 4) acc = 0; }
function loop(t) { requestAnimationFrame(loop); if (window.__manual) return; const dt = Math.min(.07, (t - last) / 1000 || .016); last = t; tick(dt); if (G.stage && G.play && ui.mode() !== 'menu') { game.draw(dt); ui.frame(dt); if (!G.lite && dt < .069) { slow += (dt - slow) * .012; if (slow > 1 / 36) G.lite = 1; } } }
let slow = 1 / 60; // a phone that keeps running slowly drops the lamp light on figures and keeps the shadows
addEventListener('resize', game.resize); window.__bc = { G, game, ui, tick };
game.resize(); game.boot().then(() => { ui.loading(false); ui.title(); requestAnimationFrame(loop); }).catch(e => { console.error(e); document.querySelector('#load').innerHTML = '<p>The art did not load. Check the connection and reload the page.</p>'; });
