// The stuffed animals at the wheel: dungarees, scarf, paws on the wheel, and a face.
import { EARS, leaf, pad } from './animal-ears.js';
import { ringPath } from './cup-seat.js';
import { chain, move, turnX, turnY, turnZ } from '../matrices.js';
import { DENIM, ENAMEL, FELT, MeshMaker, THREAD } from '../mesh-maker.js';

const INK = '#2a1f33';

/** The driver sits with its hips at the origin; the head is a separate mesh so it can look into corners. */
export function buildDriver(racer) {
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
