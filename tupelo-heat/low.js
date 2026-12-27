// Sheds, garages and small houses under trees. The laser scan (or the height guess outside Tupelo) sometimes caught the treetop above one, which made it stand like a column.
// Such a building keeps its roof shape and is squashed to a height that fits its size. Runs after the hand-made fronts are known and before anything is built.
'use strict';
const LOWB = []; {
  const size = i => { let s = 0, m = 0; for (let a = BO[i], b = BO[i + 1] - 1; a < BO[i + 1]; b = a++) { s += VV[b * 2] * VV[a * 2 + 1] - VV[a * 2] * VV[b * 2 + 1]; m = Math.max(m, hyp(VV[a * 2] - VV[b * 2], VV[a * 2 + 1] - VV[b * 2 + 1])); } s = Math.abs(s) / 2; return [s, s / (m || 1)]; };
  // a small part built against something bigger and about as tall is a wing or a stair tower, not a shed
  const joined = (i, A, top) => { for (let a = BO[i]; a < BO[i + 1]; a++) for (const [dx, dz] of [[.8, 0], [-.8, 0], [0, .8], [0, -.8]]) { const x = VV[a * 2] + dx, z = VV[a * 2 + 1] + dz; for (const j of bGrid.at(x, z)) if (j !== i && D.bk[j] !== 1 && D.bh[j] / 4 > top * (D.bk[j] ? .75 : .97) && inBld(j, x, z) && size(j)[0] > A * 1.5) return true; } return false; };
  for (let i = 0; i < BN; i++) {
    const k = D.bk[i], top = D.bh[i] / 4; if (k > 1 || top < 3.4 || CUSTOM[i] || FRONTS[i] || HSE.has(i) || SPIRE.has(i) || RMI.has(i)) continue; const [A, w] = size(i); if (A > (k ? 130 : 75) || A < 1) continue;
    const lim = A < 30 ? 4.2 : A < 45 ? 4.8 : A < 75 ? 5.8 : 6.8, thin = top > 1.25 * w && top > 3.6; if (top <= lim && !thin || joined(i, A, top)) continue;
    const R = seeded(i * 31 + 9), want = Math.max(2.5, Math.min((A < 16 ? 2.7 : A < 30 ? 3.1 : A < 45 ? 3.5 : A < 75 ? 4.1 : 4.8) + R() * .4 + (k ? 0 : .3), thin ? 1.12 * w + .5 : 9)), f = want / top; if (f > .95) continue;
    for (let q = RO[i]; q < RO[i + 1]; q++) { D.rce[q] = Math.max(19, Math.round(D.rce[q] * f)); D.rcs[q] = Math.round(D.rcs[q] * f); } for (let p = PO[i]; p < PO[i + 1]; p++) { D.pph[p * 2] = Math.round(D.pph[p * 2] * f); D.pph[p * 2 + 1] = Math.max(11, Math.round(D.pph[p * 2 + 1] * f)); } D.bh[i] = Math.round(want * 4); LOWB.push(i);
  }
}
