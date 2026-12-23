// Ears, a frog's eyes and a hedgehog's pins: what tells the drivers apart from behind.
import { ellipse } from './cup-seat.js';
import { chain, move, turnX, turnZ } from '../matrices.js';
import { ENAMEL, METAL } from '../mesh-maker.js';

const INK = '#2a1f33';

export const pad = (m, at, outline, depth = 0.16, bevel = 0.05) => m.within(at, (k) => k.cutout(outline, depth, bevel));
export const leaf = (w, h) => ellipse(w, h, 18).slice(0, 18);

export const EARS = {
  bunny(m, fur) {
    for (const s of [-1, 1]) {
      const at = chain(move(0.24 * s, 0.4, 0.02), turnZ(-s * 0.42), turnX(-0.2), move(0, 0.5, 0));
      m.paint(fur); pad(m, at, leaf(0.2, 0.6), 0.2, 0.07);
      m.paint('#f58ea6'); pad(m, chain(at, move(0, 0, -0.075)), leaf(0.115, 0.44), 0.1, 0.03);
    }
  },
  mouse(m, fur) {
    for (const s of [-1, 1]) { const at = chain(move(0.46 * s, 0.44, 0.02), turnZ(-s * 0.4)); m.paint(fur); pad(m, at, leaf(0.36, 0.36), 0.16, 0.05); m.paint('#f58ea6'); pad(m, chain(at, move(0, 0, -0.06)), leaf(0.23, 0.23), 0.09, 0.03); }
  },
  frog(m, fur) {
    for (const s of [-1, 1]) { m.paint(fur).within(move(0.27 * s, 0.46, -0.1), (k) => k.ball(0.23, 0.24, 0.23, 14, 10)); m.paint('#ffffff', ENAMEL).within(move(0.28 * s, 0.5, -0.24), (k) => k.ball(0.16, 0.17, 0.12, 14, 8)); m.paint(INK, ENAMEL).within(move(0.28 * s, 0.5, -0.35), (k) => k.ball(0.08, 0.1, 0.04, 10, 6)); }
  },
  hedgehog(m) {
    const heads = ['#ffc21f', '#19b7a5', '#fff4e0', '#e8402f'];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 7; i++) {
      const a = (i / 6 - 0.5) * 2.6 + Math.PI / 2, b = 0.15 + j * 0.42, d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)];
      m.paint('#e6ebf3', METAL).rod(d.map((v) => v * 0.44), d.map((v) => v * 0.8), 0.025, 5);
      m.paint(heads[(i + j) % 4], ENAMEL).within(move(d[0] * 0.84, d[1] * 0.84, d[2] * 0.84), (k) => k.ball(0.085, 0.085, 0.085, 8, 6));
    }
  },
  cat(m, fur) { for (const s of [-1, 1]) { const at = chain(move(0.31 * s, 0.42, 0), turnZ(-s * 0.22)); m.paint(fur); pad(m, at, [[-0.24, -0.1], [0.24, -0.1], [0.05, 0.42], [-0.05, 0.42]], 0.16, 0.05); m.paint('#f58ea6'); pad(m, chain(at, move(0, 0, -0.06)), [[-0.12, 0], [0.12, 0], [0, 0.26]], 0.09, 0.02); } },
  bear(m, fur) { for (const s of [-1, 1]) { m.paint(fur); pad(m, move(0.38 * s, 0.4, 0), leaf(0.22, 0.22), 0.2, 0.07); m.paint('#f3cf9f'); pad(m, move(0.38 * s, 0.4, -0.08), leaf(0.12, 0.12), 0.1, 0.03); } },
  fox(m, fur) { for (const s of [-1, 1]) { const at = chain(move(0.32 * s, 0.4, 0), turnZ(-s * 0.24)); m.paint(fur); pad(m, at, [[-0.25, -0.1], [0.25, -0.1], [0.04, 0.6], [-0.04, 0.6]], 0.16, 0.05); m.paint('#fff4e0'); pad(m, chain(at, move(0, 0, -0.06)), [[-0.12, 0], [0.12, 0], [0, 0.38]], 0.09, 0.02); } },
  owl(m, fur) { for (const s of [-1, 1]) { m.paint(fur); pad(m, chain(move(0.34 * s, 0.4, 0), turnZ(-s * 0.7)), [[-0.13, -0.1], [0.13, -0.1], [0, 0.42]], 0.14, 0.04); m.paint('#fff4e0'); pad(m, move(0.2 * s, 0.06, -0.47), leaf(0.24, 0.24), 0.1, 0.03); } },
};
