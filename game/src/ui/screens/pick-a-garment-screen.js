// All sixteen tracks, a cup to a row: each with its outline, its zips, the best time and the medals to beat.
import { bestTime, clockText, medalFor, medalTimes } from '../../race/best-times-and-medals.js';
import { CUPS } from '../../track/sixteen-garment-tracks.js';
import { CREAM, GOLD, INK, RED } from '../felt-patches.js';
import { measureText, writeText } from '../stitched-lettering.js';
import { drawOutline } from './garment-outline.js';

const WIDE = 303, HIGH = 168, GAP = 10;

export function drawTrack(menu, pen, w, h, { pars }) {
  writeText(pen, 'PICK A GARMENT', w / 2, 58, 38, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
  CUPS.forEach((cup, row) => cup.tracks.forEach((t, col) => {
    const x = w / 2 + (col - 2) * (WIDE + GAP) + GAP / 2, y = 82 + row * (HIGH + GAP);
    menu.button(pen, x, y, WIDE, HIGH, { track: t.id }, t.cloth, () => drawGarment(pen, t, x, y, pars[t.id]));
  }));
}

function drawGarment(pen, t, x, y, par) {
  const best = bestTime(t.id), medal = medalFor(par, best), words = t.name.split(' '), last = words.pop(), first = words.join(' '), left = x + 146;
  const size = Math.min(20, ...[first, last].map((s) => (20 * 138) / measureText(s, 20)));
  drawOutline(pen, t, x + 76, y + HIGH / 2, 112, 13);
  writeText(pen, first, left, y + 42, size, { weight: 1.35 });
  writeText(pen, last, left, y + 70, size, { weight: 1.35 });
  writeText(pen, best ? clockText(best) : `${t.zips.length} ZIP${t.zips.length > 1 ? 'S' : ''}`, left, y + 101, 17, { color: GOLD, weight: 1.3, rim: 1 });
  medalTimes(par).forEach((m, k) => {
    pen.beginPath(); pen.arc(left + 16 + k * 48, y + 122, 12, 0, 7); pen.fillStyle = INK; pen.fill();
    pen.beginPath(); pen.arc(left + 16 + k * 48, y + 122, 9.5, 0, 7); pen.fillStyle = medal && best <= m.time ? m.color : 'rgba(255,248,234,.28)'; pen.fill();
    writeText(pen, m.time.toFixed(1), left + 16 + k * 48, y + 152, 10, { align: 'center', color: CREAM, weight: 1.15, rim: 1 });
  });
}
