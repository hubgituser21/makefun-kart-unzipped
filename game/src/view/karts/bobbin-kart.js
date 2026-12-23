// Purl the frog drives a bobbin of thread between two round flanges.
import { TAU, cup, lying } from './cup-seat.js';
import { chain, move, turnZ } from '../matrices.js';
import { ENAMEL, FELT, THREAD } from '../mesh-maker.js';

const INK = '#2a1f33';

export function sewBobbin(m, r) {
  m.paint(r.trim).within(chain(move(0, 0.4, 0), lying), (k) => k.block(1.35, 2.6, 0.2, 0.06));
  m.paint(r.color, THREAD).within(chain(move(-0.68, 1.02, 0), turnZ(-Math.PI / 2)), (k) => k.turn([[0.84, 0], [0.88, 0.3], [0.9, 0.68], [0.88, 1.06], [0.84, 1.36]], 34, true));
  for (const s of [-1, 1]) {
    m.paint(r.trim, ENAMEL).within(chain(move(0.76 * s, 1.02, 0), turnZ(-s * Math.PI / 2)), (k) => k.turn([[0, -0.07], [1.02, -0.07], [1.08, 0], [1.02, 0.09], [0.4, 0.09], [0.34, 0.03], [0, 0.03]], 34));
    m.paint(INK, FELT);
    for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; m.within(move(0.85 * s, 1.02 + Math.sin(a) * 0.68, Math.cos(a) * 0.68), (k) => k.ball(0.03, 0.13, 0.13, 10, 6)); }
  }
  let rim;
  m.paint(r.color).within(move(0, 0.7, 0.18), (k) => { rim = cup(k, 0.6, 0.66, 0.7, 1.15, 0.25); });
  m.paint(r.trim).within(move(0, 0.7, 0.18), (k) => k.tube(rim, 0.1, 8, { closed: true }));
}
