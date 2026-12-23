// The ground: the garment's quilted cloth inside the hem, the cutting mat outside it, pressed flat under the ribbon.
import { rollingHeight } from '../../track/rolling-hills.js';
import { MAT, MeshMaker, QUILT } from '../mesh-maker.js';

/** Distance from a point to the edge of the nearest ribbon, and the height of that ribbon there: the lower one where two meet. */
function nearestRibbon(track, x, z) {
  let gap = Infinity, y = 0;
  for (const ribbon of [track.hem, ...track.zips.map((l) => l.ribbon)]) {
    let best = Infinity, at = 0;
    for (let i = 0; i < ribbon.count; i += 2) { const d = (ribbon.x[i] - x) ** 2 + (ribbon.z[i] - z) ** 2; if (d < best) { best = d; at = i; } }
    const d = Math.sqrt(best) - ribbon.halfWidth;
    if (d >= gap && d > 4) continue;
    const a = ribbon.index(at - 1), b = ribbon.index(at + 1), along = (x - ribbon.x[at]) * ribbon.tx[at] + (z - ribbon.z[at]) * ribbon.tz[at];
    const here = ribbon.y[at] + ((ribbon.y[b] - ribbon.y[a]) / (2 * ribbon.step)) * Math.max(-3, Math.min(3, along));
    y = gap < 4 && d < 4 ? Math.min(y, here) : d < gap ? here : y;
    gap = Math.min(gap, d);
  }
  return { gap, y };
}

function insideHem(track, x, z) {
  const { hem } = track;
  let odd = false;
  for (let i = 0, j = hem.count - 1; i < hem.count; j = i++) if (hem.z[i] > z !== hem.z[j] > z && x < ((hem.x[j] - hem.x[i]) * (z - hem.z[i])) / (hem.z[j] - hem.z[i]) + hem.x[i]) odd = !odd;
  return odd;
}

/** Height of the cloth anywhere: flat under the ribbons, rolling hills away from them. */
export function clothHeight(track, x, z) {
  const near = nearestRibbon(track, x, z), wild = rollingHeight(track.def, x, z);
  const t = Math.max(0, Math.min(1, (near.gap - 4) / 16)), ease = t * t * (3 - 2 * t);
  const away = Math.hypot(x, z), rim = Math.max(0, away - 185) * 0.16;
  return { y: near.y + (wild + 1.6 * ease - near.y) * ease + rim, gap: near.gap };
}

export function spreadCloth(track) {
  const m = new MeshMaker(), { def } = track, half = 330, cells = 176, ids = [];
  for (let j = 0; j <= cells; j++) for (let i = 0; i <= cells; i++) {
    const warp = (t) => { const q = t * 2 - 1; return half * (0.52 * q + 0.48 * q ** 3); };
    const x = warp(i / cells), z = warp(j / cells), e = 0.8;
    const { y, gap } = clothHeight(track, x, z), sink = 0.06 + 0.45 * Math.max(0, Math.min(1, (-0.6 - gap) / 1.5)), inside = insideHem(track, x, z);
    const n = [y - clothHeight(track, x + e, z).y, e, y - clothHeight(track, x, z + e).y];
    m.paint(inside ? def.cloth : def.table, inside ? QUILT : MAT);
    ids.push(m.vertex([x, y - sink, z], n, [x, z]));
  }
  const w = cells + 1;
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) { const a = ids[j * w + i], b = ids[(j + 1) * w + i]; m.triangle(a, b, a + 1); m.triangle(a + 1, b, b + 1); }
  return m;
}
