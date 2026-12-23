// Prickle the hedgehog drives a quilted pincushion stuck with pins.
import { TAU, lying } from './cup-seat.js';
import { chain, move } from '../matrices.js';
import { ENAMEL, METAL, SATIN, THREAD } from '../mesh-maker.js';

export function sewPincushion(m, r) {
  m.paint(r.color, SATIN).within(move(0, 0.98, 0), (k) => k.surface(48, 16, (u, v) => { const a = u * TAU, b = (v - 0.5) * Math.PI, q = Math.cos(b) * (1 + 0.075 * Math.abs(Math.cos(a * 4))); return [Math.cos(a) * q * 1.02, Math.sin(b) * 0.66, Math.sin(a) * q * 1.24]; }, { out: [0, 0, 0] }));
  m.paint(r.trim, THREAD);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; m.tube(Array.from({ length: 9 }, (_, j) => { const b = (j / 8 - 0.5) * Math.PI * 0.86; return [Math.cos(a) * Math.cos(b) * 1.02, 0.98 + Math.sin(b) * 0.665, Math.sin(a) * Math.cos(b) * 1.24]; }), 0.035, 5); }
  m.paint('#2fb457').within(chain(move(0, 1.58, 0.1), lying), (k) => k.cutout(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, q = i % 2 ? 0.62 : 1.0; return [Math.cos(a) * q * 0.95, Math.sin(a) * q * 0.95]; }), 0.1, 0.03));
  ['#ffc21f', '#19b7a5', '#e8402f', '#fff4e0', '#2c6fd6', '#ffc21f'].forEach((c, i) => { const a = (i / 6) * TAU + 0.5, x = Math.cos(a) * 0.86, z = Math.sin(a) * 1.06; m.paint('#dfe5ee', METAL).rod([x * 0.9, 1.25, z * 0.9], [x * 1.25, 1.85, z * 1.2], 0.03, 5); m.paint(c, ENAMEL).within(move(x * 1.27, 1.9, z * 1.22), (k) => k.ball(0.12, 0.12, 0.12, 12, 8)); });
}
