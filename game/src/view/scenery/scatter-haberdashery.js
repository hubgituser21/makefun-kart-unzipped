// Sets the sewing box out round the track: a village of spools behind the grid, buttons along the hem.
import { makeDice } from '../../race/seeded-dice.js';
import { THREADS, buildSpool, foldedCloth, pencil, pincushion, thimble } from './giant-haberdashery.js';
import { clothHeight } from './quilted-cloth-ground.js';
import { chain, move, turnX, turnY } from '../matrices.js';
import { MeshMaker } from '../mesh-maker.js';

const TAU = Math.PI * 2;

/** Scatter the haberdashery where there is room for it, biggest first, clear of the ribbons and of the places taken. */
export function scatterHaberdashery(track, seed, taken = []) {
  const m = new MeshMaker(), dice = makeDice(seed);
  const besideHem = (radius, near, far) => {
    const at = track.hem.at(dice.roll() * track.length), d = (track.halfWidth + radius + dice.between(near, far)) * (dice.roll() < 0.62 ? 1 : -1);
    return [at.x - at.tz * d, at.z + at.tx * d];
  };
  const behindGrid = () => {
    const at = track.hem.at(0), back = dice.between(34, 135), d = dice.between(-0.75, 0.75) * (back + 12);
    return [at.x - at.tx * back - at.tz * d, at.z - at.tz * back + at.tx * d];
  };
  const place = (radius, near, far, draw, spot = besideHem) => {
    for (let tries = 0; tries < 60; tries++) {
      const [x, z] = spot(radius, near, far);
      const { y, gap } = clothHeight(track, x, z);
      if (gap < radius + near || taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + radius + 1.5)) continue;
      if (track.zips.some((l) => { const g = l.ribbon.at(l.gateS); return Math.hypot(g.x - x, g.z - z) < (radius < 2 ? 7 : 24) + radius; })) continue;
      taken.push({ x, z, r: radius });
      m.within(chain(move(x, y - 0.3, z), turnY(dice.roll() * TAU)), draw);
      return;
    }
  };
  for (let i = 0; i < 9; i++) { const r = dice.between(5.5, 8.5), h = r * dice.between(2.2, 3.1), c = THREADS[i % THREADS.length]; place(r, 7, 40, (k) => buildSpool(k, r, h, c)); }
  for (let i = 0; i < 4; i++) { const r = dice.between(7, 10); place(r, 6, 34, (k) => pincushion(k, r, dice)); }
  for (let i = 0; i < 4; i++) { const r = dice.between(4.5, 6.5); place(r, 6, 26, (k) => thimble(k, r, r * 2.1, i % 2 ? '#ffc531' : '#e4e9f2')); }
  for (let i = 0; i < 5; i++) { const w = dice.between(13, 19); place(w * 0.66, 6, 34, (k) => foldedCloth(k, w, dice)); }
  for (let i = 0; i < 7; i++) { const l = dice.between(20, 30), c = THREADS[(i + 2) % 7]; place(l * 0.42, 4, 24, (k) => k.within(move(0, 0.3, 0), (q) => pencil(q, l, c))); }
  for (let i = 0; i < 46; i++) {
    const village = i < 18, r = village ? dice.between(4.5, 7.5) : dice.between(5, 9), c = THREADS[(i * 4) % 7], kind = i % 5, w = r * 2.1;
    place(kind === 2 ? w * 0.66 : r, village ? 4 : 24, 105, (k) => (kind === 0 || kind === 3 ? buildSpool(k, r * 0.8, r * 2.1, c) : kind === 1 ? pincushion(k, r, dice) : kind === 2 ? foldedCloth(k, w, dice) : k.within(chain(move(0, r * 0.8, 0), turnX(1.2)), (q) => q.button(r, r * 0.28, c, '#fff4e0'))), village ? behindGrid : besideHem);
  }
  for (let i = 0; i < 14; i++) { const r = dice.between(2.2, 4.4), c = THREADS[i % 7]; place(r, 3, 18, (k) => { for (let j = 0; j < 1 + (i % 4); j++) k.within(chain(move(dice.between(-0.5, 0.5), 0.3 + j * r * 0.3, dice.between(-0.5, 0.5)), turnY(j)), (q) => q.button(r, r * 0.3, THREADS[(i + j * 2) % 7], '#fff4e0', j % 2 ? 2 : 4)); }); }
  for (let i = 0; i < 16; i++) { const r = dice.between(2.2, 4), c = THREADS[(i * 3) % 7]; place(r * 0.8, 2.6, 10, (k) => k.within(chain(move(0, r * 0.82, 0), turnX(1.25)), (q) => q.button(r, r * 0.28, c, '#fff4e0', i % 2 ? 2 : 4))); }
  for (let i = 0; i < 90; i++) { const r = dice.between(0.9, 1.9), c = THREADS[(i * 5) % 7]; place(r, 2.4, 14, (k) => k.within(move(0, 0.25, 0), (q) => q.button(r, r * 0.34, c, '#fff4e0', i % 2 ? 2 : 4))); }
  return m;
}
