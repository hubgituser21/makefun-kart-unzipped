// Tatters the cat drives a tape measure with its tape pulled out in front.
import { cup, lying } from './cup-seat.js';
import { chain, move, turnZ } from '../matrices.js';
import { ENAMEL, FELT, METAL, SATIN } from '../mesh-maker.js';

export function sewTapeMeasure(m, r) {
  m.paint(r.color, ENAMEL).within(chain(move(-0.62, 1.0, 0.1), turnZ(-Math.PI / 2)), (k) => k.turn([[0, 0], [0.92, 0], [1.04, 0.1], [1.06, 0.5], [1.06, 0.74], [1.04, 1.14], [0.92, 1.24], [0, 1.24]], 38, true));
  for (const s of [-1, 1]) m.paint(r.trim, METAL).within(chain(move(0.6 * s, 1.0, 0.1), turnZ(-s * Math.PI / 2)), (k) => k.turn([[0.56, 0], [0.54, 0.09], [0.3, 0.12], [0, 0.13]], 26, true));
  m.paint('#fff4e0', SATIN).within(move(0, 0.42, -1.08), (k) => k.cutout([[-0.46, -0.05], [0.46, -0.05], [0.46, 0.05], [-0.46, 0.05]], 1.3, 0.02));
  m.paint('#e8402f', FELT);
  for (let i = 0; i < 6; i++) m.within(move(-0.28 + (i % 2) * 0.05, 0.485, -0.6 - i * 0.2), (k) => k.within(lying, (q) => q.block(i % 2 ? 0.24 : 0.36, 0.05, 0.02, 0.005)));
  m.paint('#cfd6e2', METAL).within(move(0, 0.42, -1.75), (k) => k.block(1.0, 0.2, 0.08, 0.02));
  let rim;
  m.paint(r.trim).within(move(0, 0.72, 0.2), (k) => { rim = cup(k, 0.6, 0.62, 0.7, 1.22, 0.25); });
  m.paint(r.color).within(move(0, 0.72, 0.2), (k) => k.tube(rim, 0.1, 8, { closed: true }));
}
