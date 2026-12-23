// Things from a sewing box, as big as houses: spools, thimbles, pincushions, folded cloth and pencils.
import { chain, move, turnX, turnY } from '../matrices.js';
import { DENIM, ENAMEL, FELT, METAL, SATIN, THREAD } from '../mesh-maker.js';

const TAU = Math.PI * 2;
export const THREADS = ['#e8402f', '#ffc21f', '#19b7a5', '#f0609a', '#2c6fd6', '#ff8a1f', '#8a4fd0'];
export const WOOD = '#d79a55';

export function buildSpool(m, r, h, color) {
  m.paint(WOOD, FELT).turn([[0, 0], [r, 0], [r * 1.02, h * 0.03], [r, h * 0.08], [r * 0.7, h * 0.13], [r * 0.62, h * 0.14]], 30);
  m.within(move(0, h * 0.86, 0), (k) => k.turn([[r * 0.62, 0], [r * 0.7, h * 0.01], [r, h * 0.06], [r * 1.02, h * 0.11], [r, h * 0.14], [r * 0.22, h * 0.14], [r * 0.2, h * 0.1], [0, h * 0.1]], 30));
  const turns = 7, path = [];
  for (let i = 0; i <= turns * 2; i++) path.push([r * (0.86 + 0.045 * (i % 2)), h * (0.13 + (0.74 * i) / (turns * 2))]);
  m.paint(color, THREAD).turn(path, 30, true);
}

export function thimble(m, r, h, color) {
  m.paint(color, METAL).turn([[r * 1.06, 0], [r * 1.1, h * 0.05], [r * 1.04, h * 0.1], [r, h * 0.12], [r * 0.82, h * 0.82], [r * 0.6, h * 0.97], [0, h]], 32, true);
  m.paint('#7d869c', METAL);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 16; i++) { const a = ((i + (j % 2) / 2) / 16) * TAU, t = 0.24 + j * 0.105, q = r * (1.03 - t * 0.255); m.within(move(Math.cos(a) * q, h * t, Math.sin(a) * q), (k) => k.ball(r * 0.06, r * 0.06, r * 0.06, 6, 4)); }
}

export function pincushion(m, r, dice) {
  m.paint('#e8402f', SATIN).within(move(0, r * 0.62, 0), (k) => k.surface(56, 18, (u, v) => { const a = u * TAU, b = (v - 0.5) * Math.PI, q = Math.cos(b) * (0.94 + 0.1 * Math.abs(Math.cos(a * 4))); return [Math.cos(a) * q * r, Math.sin(b) * r * 0.68, Math.sin(a) * q * r]; }, { out: [0, 0, 0] }));
  m.paint('#2fb457', FELT).within(chain(move(0, r * 1.27, 0), turnX(Math.PI / 2)), (k) => k.cutout(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU, q = (i % 2 ? 0.24 : 0.62) * r; return [Math.cos(a) * q, Math.sin(a) * q]; }), r * 0.08, r * 0.02));
  for (let i = 0; i < 9; i++) {
    const a = dice.roll() * TAU, b = dice.between(0.35, 1.0), d = [Math.cos(a) * Math.cos(b), Math.sin(b) * 0.75 + 0.6, Math.sin(a) * Math.cos(b)], tip = d.map((v, k) => v * r * (k === 1 ? 1.0 : 1.0) + (k === 1 ? r * 0.75 : d[k] * r * 0.5));
    m.paint('#e6ebf3', METAL).rod([d[0] * r * 0.7, d[1] * r * 0.8, d[2] * r * 0.7], tip, r * 0.025, 6);
    m.paint(dice.pick(THREADS), ENAMEL).within(move(...tip), (k) => k.ball(r * 0.13, r * 0.13, r * 0.13, 14, 9));
  }
}

export function foldedCloth(m, w, dice) {
  let y = 0;
  for (let i = 0; i < 4; i++) {
    const h = w * dice.between(0.16, 0.22), color = dice.pick(['#e8402f', '#2c6fd6', '#f7ead0', '#19b7a5', '#f0609a']);
    m.paint(color, i % 2 ? DENIM : FELT).within(chain(move(0, y + h / 2, 0), turnY(dice.between(-0.12, 0.12)), turnX(Math.PI / 2)), (k) => k.within(turnX(-Math.PI / 2), (q) => q.cutout([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 + h * 0.3, 0], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2 - h * 0.12, 0]], w * 0.8, h * 0.24)));
    y += h * 0.96;
  }
}

export function pencil(m, l, color) {
  m.within(chain(move(0, l * 0.045, l / 2), turnX(-Math.PI / 2)), (k) => {
    k.paint('#f58ea6', FELT).turn([[0, -l * 0.05], [l * 0.045, -l * 0.045], [l * 0.045, 0]], 12);
    k.paint(color, ENAMEL).turn([[l * 0.045, 0], [l * 0.045, l * 0.8]], 6);
    k.paint('#f3cf9f', FELT).turn([[l * 0.045, l * 0.8], [l * 0.014, l * 0.93]], 12);
    k.paint(color, ENAMEL).turn([[l * 0.014, l * 0.93], [0, l * 0.98]], 12);
  });
}
