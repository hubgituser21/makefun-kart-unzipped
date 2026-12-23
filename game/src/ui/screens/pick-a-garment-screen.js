// The four tracks, each with its outline, its zips, the best time and the medals to beat.
import { bestTime, clockText, medalFor, medalTimes } from '../../race/best-times-and-medals.js';
import { TRACKS } from '../../track/four-garment-tracks.js';
import { CREAM, GOLD, INK, NAVY, RED } from '../felt-patches.js';
import { writeText } from '../stitched-lettering.js';

export function drawTrack(menu, pen, w, h, { pars }) {
  writeText(pen, 'PICK A GARMENT', w / 2, 92, 50, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
  TRACKS.forEach((t, i) => {
    const x = w / 2 - 566 + (i % 2) * 576, y = 128 + Math.floor(i / 2) * 306, best = bestTime(t.id), medal = medalFor(pars[t.id], best);
    menu.button(pen, x, y, 556, 284, { track: t.id }, t.cloth, () => {
      drawOutline(pen, t, x + 140, y + 142, 190);
      writeText(pen, t.name, x + 268, y + 76, 26, { weight: 1.4 });
      writeText(pen, `${t.zips.length} ZIP${t.zips.length > 1 ? 'S' : ''}`, x + 268, y + 118, 20, { color: GOLD, weight: 1.3, rim: 1 });
      writeText(pen, `BEST ${clockText(best)}`, x + 268, y + 166, 20, { weight: 1.25, rim: 1 });
      medalTimes(pars[t.id]).forEach((m, k) => {
        pen.beginPath(); pen.arc(x + 288 + k * 84, y + 218, 25, 0, 7); pen.fillStyle = INK; pen.fill();
        pen.beginPath(); pen.arc(x + 288 + k * 84, y + 218, 21, 0, 7); pen.fillStyle = medal && best <= m.time ? m.color : 'rgba(255,248,234,.28)'; pen.fill();
        writeText(pen, m.time.toFixed(1), x + 288 + k * 84, y + 264, 12, { align: 'center', weight: 1.15, rim: 1 });
      });
    });
  });
}

/** A track from above, with its zip lanes stitched in gold. */
function drawOutline(pen, t, cx, cy, size) {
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
  pen.strokeStyle = CREAM; pen.lineWidth = 20; pen.stroke();
  pen.strokeStyle = NAVY; pen.lineWidth = 12; pen.stroke();
  for (const z of t.zips) { trace(z.lane, false); pen.strokeStyle = GOLD; pen.lineWidth = 7; pen.setLineDash([2, 9]); pen.stroke(); pen.setLineDash([]); }
  pen.restore();
}
