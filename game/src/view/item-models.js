// The six items, the denim pockets they wait in, and the hot seams, each a shape you can name at a glance.
import { MeshMaker, FELT, DENIM, METAL, ENAMEL, THREAD, CHALK, SATIN } from './mesh-maker.js';
import { chain, move, turnX, turnY, turnZ, scale } from './matrices.js';

const TAU = Math.PI * 2;

const ITEM_SHAPES = {
  thimble(m) {
    m.paint('#e4e9f2', METAL).turn([[0.86, -0.9], [0.9, -0.82], [0.84, -0.72], [0.8, -0.66], [0.64, 0.6], [0.44, 0.86], [0, 0.92]], 30, true);
    m.paint('#6f7a92', METAL);
    for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { const a = ((i + (j % 2) / 2) / 14) * TAU, y = -0.38 + j * 0.23, q = 0.765 - (y + 0.38) * 0.13; m.within(move(Math.cos(a) * q, y, Math.sin(a) * q), (k) => k.ball(0.055, 0.055, 0.055, 6, 4)); }
  },
  chalk(m) {
    m.within(chain(turnX(-0.25), turnZ(0.12)), (k) => {
      k.paint('#5fb4ff', FELT).cutout([[-0.95, -0.62], [0.95, -0.62], [0.98, -0.42], [0.42, 0.72], [0, 0.86], [-0.42, 0.72], [-0.98, -0.42]], 0.42, 0.14);
      k.paint('#fffaf0', FELT).within(move(0, -0.08, 0.2), (q) => q.cutout([[-0.4, -0.2], [0.4, -0.2], [0.16, 0.32], [-0.16, 0.32]], 0.1, 0.03));
    });
  },
  button(m) { m.within(chain(turnX(Math.PI / 2), move(0, -0.18, 0)), (k) => k.button(0.95, 0.36, '#ff3d2e', '#fff4e0')); },
  thread(m) {
    m.paint('#d79a55', FELT).turn([[0, -0.9], [0.72, -0.9], [0.74, -0.76], [0.52, -0.66]], 26);
    m.turn([[0.52, 0.66], [0.74, 0.76], [0.72, 0.9], [0.18, 0.9], [0.16, 0.8], [0, 0.8]], 26);
    m.paint('#19b7a5', THREAD).turn(Array.from({ length: 13 }, (_, i) => [0.62 + 0.05 * (i % 2), -0.68 + (i / 12) * 1.36]), 28, true);
    m.tube([[0.62, 0.3, 0.1], [0.95, 0.1, 0.3], [0.9, -0.5, 0.35], [1.15, -0.85, 0.3]], 0.06, 6);
  },
  iron(m) {
    const plate = [[0, -1.15], [0.36, -0.75], [0.62, -0.1], [0.66, 0.85], [-0.66, 0.85], [-0.62, -0.1], [-0.36, -0.75]];
    m.within(chain(move(0, -0.55, 0), turnX(Math.PI / 2)), (k) => { k.paint('#e4e9f2', METAL).cutout(plate, 0.18, 0.05); k.paint('#ff8a1f', ENAMEL).within(move(0, 0.03, -0.32), (q) => q.cutout(plate.map(([x, y]) => [x * 0.86, y * 0.86]), 0.5, 0.2)); });
    m.paint('#2a1f33', ENAMEL).tube([[0, -0.1, -0.5], [0, 0.45, -0.42], [0, 0.55, 0.1], [0, 0.45, 0.6], [0, -0.1, 0.62]], 0.15, 10);
    m.within(chain(move(0, 0.02, -0.62), turnX(0.6)), (k) => k.button(0.16, 0.1, '#ffc21f', '#2a1f33', 2));
  },
  needle(m) {
    m.within(turnX(Math.PI / 2), (k) => {
      k.paint('#ffc531', METAL).tube([[0, -1.5, 0], [0, 0.7, 0]], (t) => 0.02 + 0.14 * Math.min(1, t * 2.4), 12);
      k.tube(Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * TAU; return [Math.sin(a) * 0.2, 1.05 + Math.cos(a) * 0.4, 0]; }), 0.095, 8, { closed: true });
      k.paint('#e8402f', THREAD).tube([[0, 1.1, 0.0], [0.35, 1.3, 0.2], [0.2, 1.75, 0.1], [0.5, 2.1, -0.1], [0.25, 2.5, 0]], 0.075, 6);
    });
  },
};

export function buildItemMeshes(stage) {
  return Object.fromEntries(Object.entries(ITEM_SHAPES).map(([id, draw]) => { const m = new MeshMaker(); m.uvScale = 1.3; draw(m); return [id, stage.upload(m)]; }));
}

/** A jeans pocket standing open, a star on its front, colour spilling from the top. */
export function buildPocket() {
  const m = new MeshMaker(), shape = [[-1.0, 0.95], [-0.92, -0.62], [0, -1.18], [0.92, -0.62], [1.0, 0.95]];
  m.uvScale = 1.1;
  for (const s of [1, -1]) {
    m.paint('#3f78cf', DENIM).within(move(0, 0, 0.17 * s), (k) => k.cutout(shape, 0.24, 0.09));
    m.paint('#2f5fb0', DENIM).within(move(0, 0.78, 0.23 * s), (k) => k.cutout([[-1.03, -0.2], [1.03, -0.2], [1.05, 0.22], [-1.05, 0.22]], 0.22, 0.06));
    m.paint('#ff9a2b', THREAD);
    m.stitches(shape.map(([x, y]) => [x * 0.83, y * 0.83 - 0.02, 0.31 * s]), { dash: 0.2, gap: 0.12, r: 0.04 });
    m.stitches([[-0.95, 0.68, 0.36 * s], [0.95, 0.68, 0.36 * s]], { dash: 0.2, gap: 0.12, r: 0.04 });
    m.paint('#ffc21f', FELT).within(move(0, -0.08, 0.32 * s), (k) => k.cutout(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU + Math.PI / 2, q = i % 2 ? 0.2 : 0.46; return [Math.cos(a) * q, Math.sin(a) * q]; }), 0.14, 0.04));
  }
  m.paint('#19b7a5', THREAD).within(move(-0.45, 1.15, 0), (k) => k.ball(0.32, 0.36, 0.2, 14, 8));
  m.within(chain(move(0.42, 1.2, 0), turnX(Math.PI / 2), move(0, -0.1, 0)), (k) => k.button(0.36, 0.2, '#ff3d2e', '#fff4e0'));
  return m;
}

/** An iron-on arrow, still hot. */
export function buildHotSeam() {
  const m = new MeshMaker();
  for (let i = 0; i < 3; i++) {
    m.paint(['#ff5a2b', '#ff8a1f', '#ffc21f'][i], FELT).within(chain(move(0, 0.12, 1.6 - i * 1.6), turnX(-Math.PI / 2)), (k) => k.cutout([[-2.3, -1.0], [0, 0.35], [2.3, -1.0], [2.3, 0], [0, 1.35], [-2.3, 0]], 0.12, 0.04));
  }
  m.paint('#fffaf0', THREAD);
  for (let i = 0; i < 3; i++) m.stitches([[-2.05, 0.2, 2.1 - i * 1.6], [0, 0.2, 0.76 - i * 1.6], [2.05, 0.2, 2.1 - i * 1.6]], { dash: 0.34, gap: 0.2, r: 0.05 });
  return m;
}

/** The slick a piece of chalk leaves: a scribble you can see from far off. */
export function buildChalkPatch() {
  const m = new MeshMaker(), path = [];
  m.paint('#5fb4ff', CHALK).within(move(0, 0.1, 0), (k) => k.turn([[2.6, 0], [2.3, 0.05], [0, 0.07]], 26));
  for (let i = 0; i <= 44; i++) { const a = i * 0.9, r = 0.3 + (i / 44) * 2.0; path.push([Math.cos(a) * r, 0.24, Math.sin(a) * r * 0.9]); }
  m.paint('#e9f6ff', CHALK).tube(path, 0.13, 6);
  return m;
}

/** Loose threads streaming from the back of a boosting kart, in the colour the drift earned. Points along +z. */
export function buildTassel(color) {
  const m = new MeshMaker();
  for (let i = 0; i < 15; i++) {
    const a = i * 2.4, r = 0.09 + 0.05 * (i % 3), wide = 0.32 + 0.13 * (i % 4), long = 2.5 + 0.75 * ((i * 7) % 5) / 4;
    m.paint(i % 5 === 4 ? '#fffaf0' : color, THREAD).tube(Array.from({ length: 7 }, (_, k) => { const t = k / 6, w = 0.12 + wide * Math.sin(t * 2.2) * (0.7 + 0.3 * Math.sin(t * 7 + i)); return [Math.cos(a + t * 0.8) * w, Math.sin(a + t * 0.8) * w, t * long]; }), (t) => r * (1.25 - t * 0.95), 6);
  }
  return m;
}

/** The felt star that pops up behind anything that has just been hit. */
export function buildBurst() {
  const m = new MeshMaker(), star = (points, out, inn, turn = 0) => Array.from({ length: points * 2 }, (_, i) => { const a = (i / (points * 2)) * TAU + turn, q = i % 2 ? inn : out * (1 + 0.12 * Math.sin(i * 2.3)); return [Math.cos(a) * q, Math.sin(a) * q]; });
  m.paint('#ff3d2e', FELT).cutout(star(11, 1.7, 1.08), 0.16, 0.05);
  m.paint('#ffc21f', FELT).within(move(0, 0, 0.14), (k) => k.cutout(star(11, 1.32, 0.82, 0.14), 0.14, 0.04));
  m.paint('#fffaf0', FELT).within(move(0, 0, 0.26), (k) => k.cutout(star(11, 0.9, 0.56, 0.02), 0.12, 0.04));
  return m;
}
