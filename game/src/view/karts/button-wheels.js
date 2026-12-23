// Wheels made of two big buttons with a rubber tyre between them.
import { chain, move, turnX, turnZ } from '../matrices.js';
import { MeshMaker } from '../mesh-maker.js';

export const WHEEL_AT = [[-0.98, 0.5, -0.92], [0.98, 0.5, -0.92], [-1.04, 0.56, 0.86], [1.04, 0.56, 0.86]];

export function buildWheel(racer, index) {
  const m = new MeshMaker();
  m.uvScale = 1.4;
  const tint = ['#fff4e0', '#ffc21f', '#fff4e0', '#fff4e0', '#e8402f', '#ffc21f', '#19b7a5', '#fff4e0'][index];
  m.within(turnZ(-Math.PI / 2), (k) => {
    k.paint('#2b2440').turn([[0.3, -0.17], [0.5, -0.17], [0.56, -0.1], [0.56, 0.1], [0.5, 0.17], [0.3, 0.17]], 26, true);
    for (const s of [-1, 1]) k.within(s > 0 ? move(0, 0.08, 0) : chain(turnX(Math.PI), move(0, 0.08, 0)), (q) => q.button(0.42, 0.15, tint, racer.color));
  });
  return m;
}
