// The sky's own needlework.
import { makeDice } from '../../race/seeded-dice.js';
import { chain, move, turnY } from '../matrices.js';
import { FELT, MeshMaker, THREAD } from '../mesh-maker.js';

const TAU = Math.PI * 2;

/** Felt clouds and a button sun, hung on threads. */
export function hangClouds(track, seed) {
  const m = new MeshMaker(), dice = makeDice(seed + 9);
  for (let i = 0; i < 15; i++) {
    const a = ((i + dice.between(-0.25, 0.25)) / 15) * TAU, far = dice.between(190, 270), y = dice.between(58, 96), w = dice.between(17, 27);
    const puffs = [[-0.9, 0, 0.42], [-0.45, 0.32, 0.5], [0.1, 0.45, 0.6], [0.62, 0.2, 0.46], [0.98, -0.02, 0.36]], outline = [];
    for (let k = 0; k <= 60; k++) { const x = 1.3 - (k / 60) * 2.6; let top = -0.3; for (const [px, py, pr] of puffs) if (Math.abs(x - px) < pr) top = Math.max(top, py + Math.sqrt(pr * pr - (x - px) ** 2)); outline.push([x * w * 0.5, top * w * 0.5]); }
    outline.push([-1.3 * w * 0.5, -0.34 * w * 0.5], [1.3 * w * 0.5, -0.34 * w * 0.5]);
    m.within(chain(move(Math.cos(a) * far, y, Math.sin(a) * far), turnY(-a - Math.PI / 2)), (k) => {
      k.uvScale = 0.3;
      k.paint('#fffaf0', FELT).cutout(outline, 2.4, 0.7);
      k.paint('#f58ea6', THREAD).stitches(outline.slice(2, 59).map(([x, y2]) => [x * 0.9, y2 * 0.86 - 0.2, 1.3]), { dash: 1.5, gap: 1.0, r: 0.16, seg: 5 });
      k.uvScale = 1;
    });
  }
  return m;
}
