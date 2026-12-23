// The chequered finish banner.
import { chain, move, turnY } from '../matrices.js';
import { FELT, MeshMaker, THREAD } from '../mesh-maker.js';
import { sewLetters } from '../../ui/stitched-lettering.js';

/** Rolls down from the machine's arm once anyone starts the last lap. Hangs from y = 0. */
export function buildFinishBanner() {
  const m = new MeshMaker(), w = 16.4, h = 3.5;
  m.paint('#fffaf0', FELT).within(move(-0.6, -h / 2, 0), (k) => k.cutout([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], 0.24, 0.06));
  const cell = h / 4;
  for (const face of [1, -1]) {
    m.paint('#2a1f33', FELT);
    for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) if ((r + c) % 2) m.within(move(-0.6 + s * (w / 2 - cell * (c + 0.5)), -cell * (r + 0.5), 0.13 * face), (k) => k.cutout([[-cell / 2, -cell / 2], [cell / 2, -cell / 2], [cell / 2, cell / 2], [-cell / 2, cell / 2]], 0.07, 0.02));
    m.paint('#e8402f', THREAD).within(chain(move(-0.6, -h / 2, 0.2 * face), turnY(face > 0 ? 0 : Math.PI)), (k) => sewLetters(k, 'FINISH', 2.0, 0.26));
  }
  return m;
}
