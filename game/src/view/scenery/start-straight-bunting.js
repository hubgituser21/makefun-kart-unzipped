// Flags along the start straight.
import { THREADS, WOOD } from './giant-haberdashery.js';
import { chain, move, turnY } from '../matrices.js';
import { ENAMEL, FELT, MeshMaker, THREAD } from '../mesh-maker.js';

/** Bunting from pole to pole along both sides of the start straight. */
export function hangBunting(track) {
  const m = new MeshMaker(), { hem } = track;
  let c = 0;
  for (const s of [-1, 1]) for (let q = -34; q < 40; q += 18.5) {
    const ends = [q, q + 18.5].map((d) => { const at = hem.at(d), off = s * (hem.halfWidth + 4.4); return [at.x - at.tz * off, at.y + 7.2, at.z + at.tx * off]; });
    m.paint(WOOD, FELT).rod([ends[0][0], ends[0][1] - 9, ends[0][2]], [ends[0][0], ends[0][1] + 0.4, ends[0][2]], 0.24, 10);
    m.paint(THREADS[c % 7], ENAMEL).within(move(ends[0][0], ends[0][1] + 0.8, ends[0][2]), (k) => k.ball(0.62, 0.62, 0.62, 14, 9));
    const spot = (t) => ends[0].map((v, a) => v + (ends[1][a] - v) * t - (a === 1 ? Math.sin(t * Math.PI) * 1.5 : 0));
    m.paint('#fff4e0', THREAD).tube(Array.from({ length: 13 }, (_, i) => spot(i / 12)), 0.07, 5);
    const face = Math.atan2(ends[1][2] - ends[0][2], ends[1][0] - ends[0][0]);
    for (let i = 0; i < 8; i++) m.paint(THREADS[c++ % 7], FELT).within(chain(move(...spot((i + 0.5) / 8)), turnY(-face)), (k) => k.cutout([[-0.85, -0.05], [0, -1.75], [0.85, -0.05]], 0.12, 0.04));
  }
  return m;
}
