// The little map: eight dots on the ribbon, every zip in gold when it is open and red stitches when it is shut, and
// the name of the garment.
import { CREAM, GOLD, INK, NAVY, RED } from '../felt-patches.js';
import { measureText, writeText } from '../stitched-lettering.js';

const fits = new WeakMap(); // how each track is scaled to fit the corner

export function drawMap(pen, race, width) {
  const { hem, zips } = race.track, { x, z } = hem;
  if (!fits.has(race.track)) {
    const [x0, x1, z0, z1] = [Math.min(...x), Math.max(...x), Math.min(...z), Math.max(...z)];
    fits.set(race.track, { k: Math.min(176 / (x1 - x0), 176 / (z1 - z0)), x: (x0 + x1) / 2, z: (z0 + z1) / 2, foot: ((z1 - z0) / 2) * Math.min(176 / (x1 - x0), 176 / (z1 - z0)) });
  }
  const f = fits.get(race.track), at = (px, pz) => [width - 122 + (px - f.x) * f.k, 242 + (pz - f.z) * f.k];
  const trace = (r) => { pen.beginPath(); for (let i = 0; i < r.count; i += 5) pen[i ? 'lineTo' : 'moveTo'](...at(r.x[i], r.z[i])); if (r.closed) pen.closePath(); else pen.lineTo(...at(r.x[r.count - 1], r.z[r.count - 1])); };
  pen.save();
  pen.lineJoin = pen.lineCap = 'round';
  trace(hem);
  pen.fillStyle = race.track.def.cloth; pen.globalAlpha = 0.85; pen.fill(); pen.globalAlpha = 1;
  pen.strokeStyle = CREAM; pen.lineWidth = 15; pen.stroke();
  pen.strokeStyle = NAVY; pen.lineWidth = 9; pen.stroke();
  zips.forEach((lane, i) => {
    const open = race.zips[i].open > 0.45;
    trace(lane.ribbon);
    pen.strokeStyle = INK; pen.lineWidth = 9; pen.setLineDash([]); pen.stroke();
    pen.strokeStyle = open ? GOLD : RED; pen.lineWidth = 5.5; pen.setLineDash(open ? [] : [1, 9]); pen.stroke();
  });
  pen.setLineDash([]);
  for (const k of [...race.order].reverse()) {
    const [px, py] = at(k.x, k.z), r = k === race.player ? 10.5 : 7;
    pen.beginPath(); pen.arc(px, py, r + 2.5, 0, 7); pen.fillStyle = k === race.player ? CREAM : INK; pen.fill();
    pen.beginPath(); pen.arc(px, py, r, 0, 7); pen.fillStyle = k.racer.color; pen.fill();
  }
  pen.restore();
  const { name } = race.track.def, size = Math.min(20, (20 * 208) / measureText(name, 20));
  writeText(pen, name, width - 122, 242 + f.foot + 40, size, { align: 'center', color: CREAM, weight: 1.35, rim: 1 });
}
