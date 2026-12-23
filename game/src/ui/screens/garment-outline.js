// A garment from above, as the menus draw it: the hem as a road and its zips stitched in gold.
import { CREAM, GOLD, NAVY } from '../felt-patches.js';

/** Draw track `t` centred on (cx, cy), its longer side `size` long, with a road `road` wide. */
export function drawOutline(pen, t, cx, cy, size, road = 20) {
  const xs = t.hem.map((p) => p[0]), zs = t.hem.map((p) => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), k = size / Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0);
  const at = ([x, z]) => [cx + (x - (x0 + Math.max(...xs)) / 2) * k, cy + (z - (z0 + Math.max(...zs)) / 2) * k];
  const trace = (pts, closed) => {
    pen.beginPath();
    if (closed) { const p = pts.map(at), n = p.length; pen.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); p.forEach((q, i) => { const r = p[(i + 1) % n]; pen.quadraticCurveTo(q[0], q[1], (q[0] + r[0]) / 2, (q[1] + r[1]) / 2); }); } else pts.map(at).forEach((q, i) => pen[i ? 'lineTo' : 'moveTo'](...q));
  };
  pen.save();
  pen.lineCap = pen.lineJoin = 'round';
  trace(t.hem, true);
  pen.fillStyle = t.patches[0]; pen.fill();
  pen.strokeStyle = CREAM; pen.lineWidth = road; pen.stroke();
  pen.strokeStyle = NAVY; pen.lineWidth = road * 0.6; pen.stroke();
  for (const z of t.zips) { trace(z.lane, false); pen.strokeStyle = GOLD; pen.lineWidth = road * 0.36; pen.setLineDash([road * 0.1, road * 0.45]); pen.stroke(); pen.setLineDash([]); }
  pen.restore();
}
