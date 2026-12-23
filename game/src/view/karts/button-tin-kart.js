// Bruno the bear drives a round tin spilling over with buttons.
import { TAU } from './cup-seat.js';
import { chain, move, scale, turnX, turnZ } from '../matrices.js';
import { ENAMEL, METAL } from '../mesh-maker.js';

const INK = '#2a1f33';

export function sewButtonTin(m, r) {
  m.paint(r.color, ENAMEL).within(chain(move(0, 0.42, 0), scale(1, 1, 1.14)), (k) => k.turn([[0, 0], [1.02, 0], [1.08, 0.08], [1.08, 0.74], [1.12, 0.8], [1.08, 0.88], [0.98, 0.86], [0.96, 0.5], [0, 0.5]], 40));
  m.paint(r.trim, METAL).within(chain(move(0, 0.74, 0), scale(1, 1, 1.14)), (k) => k.turn([[1.085, 0], [1.11, 0.03], [1.11, 0.13], [1.085, 0.16]], 40));
  const spill = ['#e8402f', '#ffc21f', '#19b7a5', '#fff4e0', '#f0609a'];
  for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, q = 0.76 + (i % 3) * 0.06; m.within(chain(move(Math.cos(a) * q, 1.14 + (i % 2) * 0.1, Math.sin(a) * q * 1.14), turnX(Math.sin(a) * 0.5), turnZ(Math.cos(i) * 0.6)), (k) => k.button(0.24, 0.09, spill[i % 5], INK, 2)); }
  m.paint(r.color, ENAMEL).within(chain(move(0, 1.5, 1.34), turnX(-1.25)), (k) => k.turn([[0, -0.05], [0.95, -0.05], [1.0, 0], [0.98, 0.14], [0.9, 0.14], [0.88, 0.04], [0, 0.04]], 36));
  m.within(chain(move(0, 1.52, 1.41), turnX(-1.25 + Math.PI)), (k) => k.button(0.4, 0.12, r.trim, r.color));
}
