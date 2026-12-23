// The gate the grid lines up behind: its needle drops three times, and then it is go.
import { buildSpool } from './giant-haberdashery.js';
import { chain, move, turnX, turnZ } from '../matrices.js';
import { ENAMEL, METAL, MeshMaker } from '../mesh-maker.js';

/** The start gate: a sewing machine astride the ribbon. The needle bar is a separate mesh, so it can drop. */
export function buildSewingMachine() {
  const m = new MeshMaker(), needle = new MeshMaker(), RED = '#e8402f', CREAM = '#fff4e0';
  m.uvScale = 0.4;
  m.paint(RED, ENAMEL).within(chain(move(11.6, 6.2, 0)), (k) => k.cutout([[-2.2, -7], [2.4, -7], [2.6, 5.4], [1.8, 6.8], [-2.2, 6.8]], 5.2, 0.7));
  m.within(move(0.6, 12.6, 0), (k) => k.cutout([[-12.4, -1.9], [-11.2, -2.8], [-7.4, -2.6], [-6.4, -1.6], [11.5, -1.6], [13.4, 0], [13.2, 2.4], [-11.6, 2.4], [-12.6, 1.4]], 4.8, 0.7));
  m.paint(CREAM, ENAMEL).within(move(2.2, 12.7, 0), (k) => k.cutout([[-7.6, -1.05], [7.6, -1.05], [7.9, 0], [7.6, 1.35], [-7.6, 1.35], [-7.9, 0]], 5.3, 0.16));
  m.paint('#dfe5ee', METAL).within(chain(move(14.1, 11.6, 0), turnZ(-Math.PI / 2)), (k) => k.turn([[0, 0], [2.5, 0], [2.7, 0.3], [2.7, 0.9], [2.4, 1.2], [1.2, 1.2], [1, 0.8], [0, 0.8]], 34, true));
  m.within(move(5.5, 15, 0), (k) => buildSpool(k, 1.7, 4.2, '#19b7a5'));
  m.within(move(9.5, 15, 0), (k) => buildSpool(k, 1.7, 4.2, '#ffc21f'));
  m.paint(CREAM, ENAMEL).within(chain(move(-10.4, 5.4, 0)), (k) => k.cutout([[-1.1, -6.4], [1.1, -6.4], [1.1, 5.2], [-1.1, 5.2]], 3.4, 0.4));
  m.paint('#ffc21f', ENAMEL);
  for (const y of [3, 6.5]) m.within(chain(move(11.6, y, 2.7), turnX(Math.PI / 2)), (k) => k.button(1.15, 0.5, '#ffc21f', '#2a1f33'));
  needle.paint('#dfe5ee', METAL).rod([0, 3, 0], [0, -0.4, 0], 0.5, 14);
  needle.within(move(0, -1.1, 0), (k) => k.block(1.5, 1.6, 1.5, 0.2));
  needle.rod([0, -1.6, 0], [0, -4.6, 0], 0.2, 10);
  needle.within(chain(move(0, -5.8, 0)), (k) => k.turn([[0, 0], [0.2, 1.25]], 10));
  return { frame: m, needle };
}
