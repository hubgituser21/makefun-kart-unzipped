// Nib the mouse drives a thimble on its side, dimples and all.
import { TAU, cup, lying } from './cup-seat.js';
import { chain, move, turnX } from '../matrices.js';
import { METAL } from '../mesh-maker.js';

export function sewThimble(m, r) {
  m.paint(r.trim).within(chain(move(0, 0.42, 0), lying), (k) => k.block(1.5, 2.6, 0.2, 0.06));
  m.paint(r.color, METAL).within(chain(move(0, 0.98, 1.12), turnX(-Math.PI / 2)), (k) => k.turn([[0.6, 0], [0.92, 0], [0.96, 0.08], [0.96, 0.22], [0.88, 0.3], [0.8, 1.6], [0.72, 1.98], [0.5, 2.26], [0, 2.36]], 34, true));
  m.paint('#7d869c', METAL);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 16; i++) { const a = ((i + (j % 2) / 2) / 16) * TAU, y = 0.5 + j * 0.24, q = 0.88 - (y - 0.3) * 0.062; m.within(move(Math.cos(a) * q, 0.98 + Math.sin(a) * q, 1.12 - y), (k) => k.ball(0.06, 0.06, 0.06, 6, 4)); }
  let rim;
  m.paint(r.color, METAL).within(move(0, 0.6, 0.2), (k) => { rim = cup(k, 0.62, 0.66, 0.8, 1.2, 0.2); });
  m.paint(r.trim).within(move(0, 0.6, 0.2), (k) => k.tube(rim, 0.1, 8, { closed: true }));
}
