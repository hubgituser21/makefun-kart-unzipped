// The race held still.
import { DENIM, GOLD, RED, TEAL } from '../felt-patches.js';
import { writeText } from '../stitched-lettering.js';

export function drawPause(menu, pen, w, h) {
  pen.fillStyle = 'rgba(42,31,51,.45)';
  pen.fillRect(0, 0, w, h);
  writeText(pen, 'PINNED DOWN', w / 2, 232, 70, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
  [['BACK TO THE RACE', 'resume', RED], ['START AGAIN', 'restart', DENIM], ['MENU', 'menu', TEAL]].forEach(([text, value, color], i) => menu.button(pen, w / 2 - 250, 290 + i * 116, 500, 92, value, color, () => writeText(pen, text, w / 2, 350 + i * 116, 30, { align: 'center', weight: 1.4 })));
}
