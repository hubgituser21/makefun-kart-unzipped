// The one decision on screen: what pulling the zip costs and what staying on the hem costs, in seconds and karts.
import { weighZip } from '../../race/pull-the-zip-or-stay-on-the-hem.js';
import { CREAM, GOLD, NAVY, RED, feltPatch } from '../felt-patches.js';
import { measureText, writeText } from '../stitched-lettering.js';

/** The one box: pull the zip, or stay on the hem. Each side sits where that road goes. */
export function drawDecision(pen, race, me, width, floor) {
  const choice = weighZip(race, me);
  if (!choice) return;
  const sides = choice.hemGoesLeft ? ['hem', 'zip'] : ['zip', 'hem'], size = [28, 22];
  const widths = sides.map((s) => Math.max(measureText(choice[s].title, size[0]), measureText(choice[s].detail, size[1])) + 48);
  const total = widths[0] + widths[1] + 16, h = 86, y = floor - h;
  let x = width / 2 - total / 2;
  sides.forEach((s, i) => {
    const picked = choice.taken === s || (!choice.taken && s === 'zip');
    feltPatch(pen, x, y, widths[i], h, s === 'zip' ? RED : NAVY, { stitch: picked ? GOLD : CREAM });
    writeText(pen, choice[s].title, x + widths[i] / 2, y + 40, size[0], { align: 'center', color: s === 'zip' ? GOLD : CREAM, weight: 1.4, rim: 0.8 });
    writeText(pen, choice[s].detail, x + widths[i] / 2, y + 71, size[1], { align: 'center', color: CREAM, edge: null, weight: 1.15 });
    x += widths[i] + 16;
  });
}
