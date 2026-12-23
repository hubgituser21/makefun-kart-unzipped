// What stands at the edge of the table, so the world never just stops.
import { makeDice } from '../../race/seeded-dice.js';
import { THREADS, buildSpool, pincushion } from './giant-haberdashery.js';
import { chain, move, turnY } from '../matrices.js';
import { MeshMaker, QUILT } from '../mesh-maker.js';

const TAU = Math.PI * 2;

/** Quilted hills, spools and bolts of cloth standing all round the horizon. */
export function raiseHorizon(track, seed) {
  const m = new MeshMaker(), dice = makeDice(seed + 5), n = 26;
  for (let i = 0; i < n; i++) {
    const a = ((i + dice.between(-0.3, 0.3)) / n) * TAU, far = dice.between(265, 330), x = Math.cos(a) * far, z = Math.sin(a) * far, kind = i % 4;
    m.within(chain(move(x, 8, z), turnY(-a + Math.PI / 2)), (k) => {
      if (kind === 0) buildSpool(k, dice.between(14, 19), dice.between(44, 66), THREADS[i % 7]);
      else if (kind === 2) pincushion(k, dice.between(26, 34), dice);
      else k.paint(track.def.patches[i % 4], QUILT).ball(dice.between(46, 70), dice.between(26, 44), dice.between(30, 44), 28, 14);
    });
  }
  return m;
}
