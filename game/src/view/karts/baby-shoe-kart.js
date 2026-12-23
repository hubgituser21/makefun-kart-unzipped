// Hopkin the bunny drives a felt baby shoe with laces, a tongue and stars on its sides.
import { TAU, cup, ellipse, lying } from './cup-seat.js';
import { chain, move, turnX, turnY } from '../matrices.js';
import { ENAMEL, FELT, THREAD } from '../mesh-maker.js';

export function sewBabyShoe(m, r) {
  const sole = [[0, -1.55], [0.55, -1.45], [0.88, -1.05], [0.95, -0.5], [0.8, 0.1], [0.84, 0.7], [0.72, 1.2], [0.35, 1.42], [0, 1.46], [-0.35, 1.42], [-0.72, 1.2], [-0.84, 0.7], [-0.8, 0.1], [-0.95, -0.5], [-0.88, -1.05], [-0.55, -1.45]];
  m.paint(r.trim, ENAMEL).within(chain(move(0, 0.46, 0), lying), (k) => k.cutout(sole, 0.34, 0.1));
  m.paint('#ffc21f', FELT).within(chain(move(0, 0.3, 0), lying), (k) => k.cutout(sole.map(([x, z]) => [x * 0.94, z * 0.95]), 0.18, 0.05));
  m.paint(r.color).within(move(0, 0.6, -0.72), (k) => k.ball(0.86, 0.66, 0.84, 26, 14));
  m.paint(r.trim, ENAMEL).within(move(0, 0.58, -0.98), (k) => k.ball(0.76, 0.5, 0.63, 24, 12));
  let rim;
  m.paint(r.color).within(move(0, 0, 0.36), (k) => { rim = cup(k, 0.86, 1.02, 0.5, 1.08, 0.42); });
  m.paint(r.trim).within(move(0, 0, 0.36), (k) => k.tube(rim, 0.13, 8, { closed: true }));
  m.paint(r.trim, THREAD);
  for (let i = 0; i < 3; i++) { const z = -0.62 + i * 0.27, y = 1.2 + i * 0.05; m.tube([[-0.42, y - 0.12, z], [0, y + 0.07, z + 0.05], [0.42, y - 0.12, z]], 0.06, 6); }
  m.paint(r.trim).within(chain(move(0, 0.98, 1.41), turnX(-0.05)), (k) => k.cutout([[-0.15, -0.4], [0.15, -0.4], [0.17, 0.5], [0, 0.6], [-0.17, 0.5]], 0.1, 0.03));
  m.paint(r.trim, THREAD);
  for (const s of [-1, 1]) m.stitches(ellipse(0.89, 1.05, 14, 0.16 * Math.PI, 0.42 * Math.PI).map(([x, z]) => [x * s, 0.86, z + 0.36]), { dash: 0.14, gap: 0.1, r: 0.03 });
  m.within(chain(move(0, 0.86, 1.47), turnX(Math.PI / 2)), (k) => k.button(0.27, 0.12, '#ffc21f', r.color));
  for (const s of [-1, 1]) m.paint(r.trim).within(chain(move(0.87 * s, 0.86, 0.3), turnY(s * Math.PI / 2)), (k) => k.cutout(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU + Math.PI / 2, q = i % 2 ? 0.11 : 0.25; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.08, 0.02));
}
