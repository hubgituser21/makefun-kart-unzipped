// The four cups, each with the four garments it is raced on.
import { CUPS } from '../../track/sixteen-garment-tracks.js';
import { GOLD, RED } from '../felt-patches.js';
import { writeText } from '../stitched-lettering.js';
import { drawOutline } from './garment-outline.js';

export function drawCups(menu, pen, w) {
  writeText(pen, 'PICK A CUP', w / 2, 92, 50, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
  CUPS.forEach((cup, i) => {
    const x = w / 2 - 580 + (i % 2) * 590, y = 128 + Math.floor(i / 2) * 318, zips = cup.tracks.reduce((n, t) => n + t.zips.length, 0);
    menu.button(pen, x, y, 570, 298, { cup: i }, cup.tracks[0].table, () => {
      writeText(pen, cup.name, x + 285, y + 64, 34, { align: 'center', weight: 1.4 });
      cup.tracks.forEach((t, k) => drawOutline(pen, t, x + 84 + k * 134, y + 158, 112, 13));
      writeText(pen, `${cup.tracks.length} RACES  ${zips} ZIPS`, x + 285, y + 264, 22, { align: 'center', color: GOLD, weight: 1.3, rim: 1 });
    });
  });
}
