// Fenn the fox drives a clothes peg held by its coiled spring.
import { TAU, cup } from './cup-seat.js';
import { chain, move, turnX, turnY } from '../matrices.js';
import { FELT, METAL } from '../mesh-maker.js';

export function sewClothesPeg(m, r) {
  for (const s of [-1, 1]) {
    m.paint(s < 0 ? r.color : '#ffa64a', FELT).within(chain(move(0, 0.72 + s * 0.2, 0), turnX(-s * 0.055), turnY(Math.PI / 2)), (k) => k.cutout([[-1.6, -0.17], [1.75, -0.13], [1.85, 0], [1.75, 0.1], [0.4, 0.17], [-1.4, 0.17]].map(([x, y]) => [x, y * -s]), 1.12, 0.06));
  }
  m.paint('#cfd6e2', METAL);
  m.tube(Array.from({ length: 40 }, (_, i) => { const a = (i / 39) * TAU * 4; return [-0.62 + (i / 39) * 1.24, 0.74 + Math.sin(a) * 0.4, -0.62 + Math.cos(a) * 0.4]; }), 0.055, 6);
  let rim;
  m.paint(r.trim).within(move(0, 0.4, 0.35), (k) => { rim = cup(k, 0.66, 0.72, 0.5, 1.02, 0.36); });
  m.paint(r.color).within(move(0, 0.4, 0.35), (k) => k.tube(rim, 0.1, 8, { closed: true }));
  m.paint(r.trim).within(chain(move(0, 1.35, 1.5), turnX(-0.3)), (k) => k.block(1.7, 0.42, 0.12, 0.04));
}
