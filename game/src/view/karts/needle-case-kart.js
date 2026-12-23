// Oona the owl drives an enamel needle case with two needles down its sides.
import { cup, ringPath } from './cup-seat.js';
import { chain, move, turnX } from '../matrices.js';
import { ENAMEL, METAL } from '../mesh-maker.js';

export function sewNeedleCase(m, r) {
  m.paint(r.color, ENAMEL).within(chain(move(0, 0.86, 1.3), turnX(-Math.PI / 2)), (k) => k.turn([[0, 0], [0.6, 0], [0.72, 0.1], [0.74, 1.6], [0.72, 2.2], [0.56, 2.62], [0.3, 2.82], [0, 2.88]], 34, true));
  m.paint(r.trim, METAL);
  for (const z of [1.02, -0.52, -0.72]) m.within(chain(move(0, 0.86, z), turnX(-Math.PI / 2)), (k) => k.turn([[0.74, 0], [0.8, 0.04], [0.8, 0.13], [0.74, 0.17]], 34));
  for (const s of [-1, 1]) { m.paint('#e6ebf3', METAL).rod([s * 0.62, 1.35, -0.2], [s * 0.78, 1.6, 1.95], 0.06, 8); m.within(chain(move(s * 0.79, 1.62, 2.1), turnX(1.45)), (k) => k.tube(ringPath(0.07, 0.16, 0, 14), 0.035, 6, { closed: true })); }
  let rim;
  m.paint(r.color).within(move(0, 0.62, 0.28), (k) => { rim = cup(k, 0.6, 0.66, 0.7, 1.05, 0.3); });
  m.paint(r.trim).within(move(0, 0.62, 0.28), (k) => k.tube(rim, 0.1, 8, { closed: true }));
}
