// Eight karts made of haberdashery and the stuffed animals that drive them. Models face -z, wheels touch y = 0.
import { MeshMaker, FELT, DENIM, RIBBON, SATIN, METAL, ENAMEL, THREAD } from './mesh-maker.js';
import { move, turnX, turnY, turnZ, scale, chain } from './matrices.js';

const TAU = Math.PI * 2;
const INK = '#2a1f33';
export const WHEEL_AT = [[-0.98, 0.5, -0.92], [0.98, 0.5, -0.92], [-1.04, 0.56, 0.86], [1.04, 0.56, 0.86]];

const ellipse = (rx, ry, n = 28, from = 0, to = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [Math.cos(a) * rx, Math.sin(a) * ry]; });
const ringPath = (rx, rz, y, n = 30) => ellipse(rx, rz, n).slice(0, n).map(([x, z]) => [x, y, z]);
const lying = turnX(Math.PI / 2);

/** An open cup with a thick rim, high at the back: the seat of most karts. */
function cup(m, rx, rz, low, high, back, thick = 0.13) {
  const top = (a) => high + back * Math.max(0, Math.sin(a)) ** 1.5;
  const wall = (k, flare) => (u, v) => { const a = u * TAU, r = k * (1 + flare * Math.sin(v * Math.PI)); return [Math.cos(a) * rx * r, low + (top(a) - low) * v, Math.sin(a) * rz * r]; };
  m.surface(36, 8, wall(1, 0.05), { out: [0, low, 0] });
  m.surface(36, 4, wall(1 - thick, 0.02));
  return Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * TAU; return [Math.cos(a) * rx * (1 - thick / 2), top(a), Math.sin(a) * rz * (1 - thick / 2)]; });
}

const BODIES = {
  'BABY SHOE'(m, r) {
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
  },
  THIMBLE(m, r) {
    m.paint(r.trim).within(chain(move(0, 0.42, 0), lying), (k) => k.block(1.5, 2.6, 0.2, 0.06));
    m.paint(r.color, METAL).within(chain(move(0, 0.98, 1.12), turnX(-Math.PI / 2)), (k) => k.turn([[0.6, 0], [0.92, 0], [0.96, 0.08], [0.96, 0.22], [0.88, 0.3], [0.8, 1.6], [0.72, 1.98], [0.5, 2.26], [0, 2.36]], 34, true));
    m.paint('#7d869c', METAL);
    for (let j = 0; j < 6; j++) for (let i = 0; i < 16; i++) { const a = ((i + (j % 2) / 2) / 16) * TAU, y = 0.5 + j * 0.24, q = 0.88 - (y - 0.3) * 0.062; m.within(move(Math.cos(a) * q, 0.98 + Math.sin(a) * q, 1.12 - y), (k) => k.ball(0.06, 0.06, 0.06, 6, 4)); }
    let rim;
    m.paint(r.color, METAL).within(move(0, 0.6, 0.2), (k) => { rim = cup(k, 0.62, 0.66, 0.8, 1.2, 0.2); });
    m.paint(r.trim).within(move(0, 0.6, 0.2), (k) => k.tube(rim, 0.1, 8, { closed: true }));
  },
  BOBBIN(m, r) {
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
  },
  PINCUSHION(m, r) {
    m.paint(r.color, SATIN).within(move(0, 0.98, 0), (k) => k.surface(48, 16, (u, v) => { const a = u * TAU, b = (v - 0.5) * Math.PI, q = Math.cos(b) * (1 + 0.075 * Math.abs(Math.cos(a * 4))); return [Math.cos(a) * q * 1.02, Math.sin(b) * 0.66, Math.sin(a) * q * 1.24]; }, { out: [0, 0, 0] }));
    m.paint(r.trim, THREAD);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + Math.PI / 8; m.tube(Array.from({ length: 9 }, (_, j) => { const b = (j / 8 - 0.5) * Math.PI * 0.86; return [Math.cos(a) * Math.cos(b) * 1.02, 0.98 + Math.sin(b) * 0.665, Math.sin(a) * Math.cos(b) * 1.24]; }), 0.035, 5); }
    m.paint('#2fb457').within(chain(move(0, 1.58, 0.1), lying), (k) => k.cutout(Array.from({ length: 16 }, (_, i) => { const a = (i / 16) * TAU, q = i % 2 ? 0.62 : 1.0; return [Math.cos(a) * q * 0.95, Math.sin(a) * q * 0.95]; }), 0.1, 0.03));
    ['#ffc21f', '#19b7a5', '#e8402f', '#fff4e0', '#2c6fd6', '#ffc21f'].forEach((c, i) => { const a = (i / 6) * TAU + 0.5, x = Math.cos(a) * 0.86, z = Math.sin(a) * 1.06; m.paint('#dfe5ee', METAL).rod([x * 0.9, 1.25, z * 0.9], [x * 1.25, 1.85, z * 1.2], 0.03, 5); m.paint(c, ENAMEL).within(move(x * 1.27, 1.9, z * 1.22), (k) => k.ball(0.12, 0.12, 0.12, 12, 8)); });
  },
  'TAPE MEASURE'(m, r) {
    m.paint(r.color, ENAMEL).within(chain(move(-0.62, 1.0, 0.1), turnZ(-Math.PI / 2)), (k) => k.turn([[0, 0], [0.92, 0], [1.04, 0.1], [1.06, 0.5], [1.06, 0.74], [1.04, 1.14], [0.92, 1.24], [0, 1.24]], 38, true));
    for (const s of [-1, 1]) m.paint(r.trim, METAL).within(chain(move(0.6 * s, 1.0, 0.1), turnZ(-s * Math.PI / 2)), (k) => k.turn([[0.56, 0], [0.54, 0.09], [0.3, 0.12], [0, 0.13]], 26, true));
    m.paint('#fff4e0', SATIN).within(move(0, 0.42, -1.08), (k) => k.cutout([[-0.46, -0.05], [0.46, -0.05], [0.46, 0.05], [-0.46, 0.05]], 1.3, 0.02));
    m.paint('#e8402f', FELT);
    for (let i = 0; i < 6; i++) m.within(move(-0.28 + (i % 2) * 0.05, 0.485, -0.6 - i * 0.2), (k) => k.within(lying, (q) => q.block(i % 2 ? 0.24 : 0.36, 0.05, 0.02, 0.005)));
    m.paint('#cfd6e2', METAL).within(move(0, 0.42, -1.75), (k) => k.block(1.0, 0.2, 0.08, 0.02));
    let rim;
    m.paint(r.trim).within(move(0, 0.72, 0.2), (k) => { rim = cup(k, 0.6, 0.62, 0.7, 1.22, 0.25); });
    m.paint(r.color).within(move(0, 0.72, 0.2), (k) => k.tube(rim, 0.1, 8, { closed: true }));
  },
  'BUTTON TIN'(m, r) {
    m.paint(r.color, ENAMEL).within(chain(move(0, 0.42, 0), scale(1, 1, 1.14)), (k) => k.turn([[0, 0], [1.02, 0], [1.08, 0.08], [1.08, 0.74], [1.12, 0.8], [1.08, 0.88], [0.98, 0.86], [0.96, 0.5], [0, 0.5]], 40));
    m.paint(r.trim, METAL).within(chain(move(0, 0.74, 0), scale(1, 1, 1.14)), (k) => k.turn([[1.085, 0], [1.11, 0.03], [1.11, 0.13], [1.085, 0.16]], 40));
    const spill = ['#e8402f', '#ffc21f', '#19b7a5', '#fff4e0', '#f0609a'];
    for (let i = 0; i < 15; i++) { const a = (i / 15) * TAU, q = 0.76 + (i % 3) * 0.06; m.within(chain(move(Math.cos(a) * q, 1.14 + (i % 2) * 0.1, Math.sin(a) * q * 1.14), turnX(Math.sin(a) * 0.5), turnZ(Math.cos(i) * 0.6)), (k) => k.button(0.24, 0.09, spill[i % 5], INK, 2)); }
    m.paint(r.color, ENAMEL).within(chain(move(0, 1.5, 1.34), turnX(-1.25)), (k) => k.turn([[0, -0.05], [0.95, -0.05], [1.0, 0], [0.98, 0.14], [0.9, 0.14], [0.88, 0.04], [0, 0.04]], 36));
    m.within(chain(move(0, 1.52, 1.41), turnX(-1.25 + Math.PI)), (k) => k.button(0.4, 0.12, r.trim, r.color));
  },
  'CLOTHES PEG'(m, r) {
    for (const s of [-1, 1]) {
      m.paint(s < 0 ? r.color : '#ffa64a', FELT).within(chain(move(0, 0.72 + s * 0.2, 0), turnX(-s * 0.055), turnY(Math.PI / 2)), (k) => k.cutout([[-1.6, -0.17], [1.75, -0.13], [1.85, 0], [1.75, 0.1], [0.4, 0.17], [-1.4, 0.17]].map(([x, y]) => [x, y * -s]), 1.12, 0.06));
    }
    m.paint('#cfd6e2', METAL);
    m.tube(Array.from({ length: 40 }, (_, i) => { const a = (i / 39) * TAU * 4; return [-0.62 + (i / 39) * 1.24, 0.74 + Math.sin(a) * 0.4, -0.62 + Math.cos(a) * 0.4]; }), 0.055, 6);
    let rim;
    m.paint(r.trim).within(move(0, 0.4, 0.35), (k) => { rim = cup(k, 0.66, 0.72, 0.5, 1.02, 0.36); });
    m.paint(r.color).within(move(0, 0.4, 0.35), (k) => k.tube(rim, 0.1, 8, { closed: true }));
    m.paint(r.trim).within(chain(move(0, 1.35, 1.5), turnX(-0.3)), (k) => k.block(1.7, 0.42, 0.12, 0.04));
  },
  'NEEDLE CASE'(m, r) {
    m.paint(r.color, ENAMEL).within(chain(move(0, 0.86, 1.3), turnX(-Math.PI / 2)), (k) => k.turn([[0, 0], [0.6, 0], [0.72, 0.1], [0.74, 1.6], [0.72, 2.2], [0.56, 2.62], [0.3, 2.82], [0, 2.88]], 34, true));
    m.paint(r.trim, METAL);
    for (const z of [1.02, -0.52, -0.72]) m.within(chain(move(0, 0.86, z), turnX(-Math.PI / 2)), (k) => k.turn([[0.74, 0], [0.8, 0.04], [0.8, 0.13], [0.74, 0.17]], 34));
    for (const s of [-1, 1]) { m.paint('#e6ebf3', METAL).rod([s * 0.62, 1.35, -0.2], [s * 0.78, 1.6, 1.95], 0.06, 8); m.within(chain(move(s * 0.79, 1.62, 2.1), turnX(1.45)), (k) => k.tube(ringPath(0.07, 0.16, 0, 14), 0.035, 6, { closed: true })); }
    let rim;
    m.paint(r.color).within(move(0, 0.62, 0.28), (k) => { rim = cup(k, 0.6, 0.66, 0.7, 1.05, 0.3); });
    m.paint(r.trim).within(move(0, 0.62, 0.28), (k) => k.tube(rim, 0.1, 8, { closed: true }));
  },
};

const pad = (m, at, outline, depth = 0.16, bevel = 0.05) => m.within(at, (k) => k.cutout(outline, depth, bevel));
const leaf = (w, h) => ellipse(w, h, 18).slice(0, 18);

const EARS = {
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

/** The driver sits with its hips at the origin; the head is a separate mesh so it can look into corners. */
function buildDriver(racer) {
  const body = new MeshMaker(), head = new MeshMaker(), { animal, fur, color, trim } = racer;
  body.uvScale = head.uvScale = 1.5;
  body.paint(color === '#cfd6e2' ? '#e8402f' : animal === 'bunny' ? '#2c6fd6' : color, DENIM).within(move(0, 0.3, 0), (k) => k.ball(0.45, 0.5, 0.4, 20, 12));
  body.paint(fur);
  for (const s of [-1, 1]) { body.tube([[0.38 * s, 0.5, 0], [0.52 * s, 0.38, -0.3], [0.3 * s, 0.42, -0.62]], 0.13, 10); body.within(move(0.29 * s, 0.43, -0.66), (k) => k.ball(0.16, 0.16, 0.16, 12, 8)); }
  body.paint(INK, FELT).within(chain(move(0, 0.42, -0.72), turnX(-1.0)), (k) => k.tube(ringPath(0.32, 0.32, 0, 22), 0.055, 8, { closed: true }));
  body.paint(animal === 'bunny' ? '#ffc21f' : trim).within(move(0, 0.7, 0), (k) => { k.tube(ringPath(0.33, 0.32, 0, 20), 0.13, 8, { closed: true }); });
  body.within(chain(move(0.12, 0.62, 0.42), turnX(0.5), turnZ(0.2)), (k) => k.cutout([[-0.13, 0.1], [0.13, 0.1], [0.19, -0.6], [0.06, -0.52], [-0.06, -0.6], [-0.17, -0.52]], 0.1, 0.03));
  if (animal === 'bunny') body.paint('#ffffff').within(move(0, 0.12, 0.44), (k) => k.ball(0.2, 0.2, 0.2, 12, 8));
  if (animal === 'fox') { body.paint(fur).tube([[0, 0.1, 0.35], [0.2, 0.4, 0.75], [0.12, 0.95, 0.9]], (t) => 0.12 + 0.16 * Math.sin(t * 2.6), 10); body.paint('#fff4e0').within(move(0.11, 1.05, 0.9), (k) => k.ball(0.15, 0.2, 0.15, 10, 8)); }
  if (animal === 'cat') body.paint(fur).tube([[0, 0.1, 0.35], [-0.25, 0.3, 0.7], [-0.15, 0.9, 0.8], [-0.35, 1.2, 0.75]], 0.09, 8);

  head.paint(fur).ball(0.56, 0.5, 0.5, 26, 16);
  EARS[animal](head, fur);
  head.paint(trim === fur ? '#c9b59a' : INK, THREAD).stitches(Array.from({ length: 12 }, (_, i) => { const a = 0.35 + (i / 11) * 2.0; return [0, Math.cos(a) * 0.51, Math.sin(a) * 0.51]; }), { dash: 0.12, gap: 0.09, r: 0.022 });
  if (animal !== 'frog') for (const s of [-1, 1]) { head.paint(INK, ENAMEL).within(move(0.2 * s, 0.07, animal === 'owl' ? -0.55 : -0.45), (k) => k.ball(0.09, 0.105, 0.06, 12, 8)); head.paint('#ffffff', ENAMEL).within(move(0.225 * s, 0.11, animal === 'owl' ? -0.6 : -0.5), (k) => k.ball(0.03, 0.03, 0.02, 8, 5)); }
  if (animal === 'owl') head.paint('#ffa62b').within(chain(move(0, -0.06, -0.56), turnX(Math.PI / 2)), (k) => k.cutout([[-0.09, 0.1], [0.09, 0.1], [0, -0.14]], 0.12, 0.03));
  else {
    if (['cat', 'fox', 'bear', 'mouse', 'hedgehog'].includes(animal)) head.paint(animal === 'cat' ? '#7a7296' : '#fff1dc').within(move(0, -0.13, -0.4), (k) => k.ball(0.24, 0.18, 0.2, 14, 10));
    if (animal !== 'frog') head.paint(animal === 'bunny' || animal === 'cat' ? '#f0609a' : INK, ENAMEL).within(move(0, -0.06, ['bunny'].includes(animal) ? -0.5 : -0.6), (k) => k.ball(0.075, 0.055, 0.05, 10, 6));
  }
  if (animal === 'frog') head.paint(INK, THREAD).tube(Array.from({ length: 9 }, (_, i) => { const x = (i / 8 - 0.5) * 0.6; return [x, -0.16 + x * x * 0.5, -0.47 + x * x * 0.45]; }), 0.025, 5);
  head.paint('#ff9aa8');
  for (const s of [-1, 1]) pad(head, chain(move(0.36 * s, -0.09, -0.375), turnY(s * 0.78)), leaf(0.09, 0.07), 0.05, 0.01);
  return { body, head };
}

function buildWheel(racer, index) {
  const m = new MeshMaker();
  m.uvScale = 1.4;
  const tint = ['#fff4e0', '#ffc21f', '#fff4e0', '#fff4e0', '#e8402f', '#ffc21f', '#19b7a5', '#fff4e0'][index];
  m.within(turnZ(-Math.PI / 2), (k) => {
    k.paint('#2b2440').turn([[0.3, -0.17], [0.5, -0.17], [0.56, -0.1], [0.56, 0.1], [0.5, 0.17], [0.3, 0.17]], 26, true);
    for (const s of [-1, 1]) k.within(s > 0 ? move(0, 0.08, 0) : chain(turnX(Math.PI), move(0, 0.08, 0)), (q) => q.button(0.42, 0.15, tint, racer.color));
  });
  return m;
}

/** Everything the scene needs to draw one racer. */
export function buildKart(stage, racer, index) {
  const chassis = new MeshMaker();
  chassis.uvScale = 1.1;
  BODIES[racer.kart](chassis, racer);
  chassis.paint('#dfe5ee', METAL);
  for (const z of [-0.92, 0.86]) chassis.rod([-0.95, 0.5, z], [0.95, 0.5, z], 0.07, 8);
  const { body, head } = buildDriver(racer), seat = { 'BABY SHOE': [0, 0.95, 0.36], THIMBLE: [0, 1.6, 0.22], BOBBIN: [0, 1.62, 0.2], PINCUSHION: [0, 1.5, 0.12], 'TAPE MEASURE': [0, 1.68, 0.22], 'BUTTON TIN': [0, 1.12, 0], 'CLOTHES PEG': [0, 1.12, 0.36], 'NEEDLE CASE': [0, 1.42, 0.3] }[racer.kart];
  return { chassis: stage.upload(chassis), body: stage.upload(body), head: stage.upload(head), wheel: stage.upload(buildWheel(racer, index)), seat };
}
