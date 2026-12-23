// The title: three ways to race.
import { CREAM, DENIM, GOLD, RED, TEAL } from '../felt-patches.js';
import { SLOGAN, contentCount } from '../hud/slogan-and-box-contents.js';
import { writeText } from '../stitched-lettering.js';

export function drawTitle(menu, pen, w, h) {
  writeText(pen, 'UNZIPPED GP', w / 2, 218, 118, { align: 'center', color: GOLD, thread: RED, weight: 1.55, rim: 0.7 });
  writeText(pen, SLOGAN.join('  '), w / 2, 290, 29, { align: 'center', color: CREAM, weight: 1.35, rim: 1 });
  const items = [['GRAND PRIX', 'cup', RED], ['SINGLE RACE', 'single', DENIM], ['TIME TRIAL', 'trial', TEAL]];
  items.forEach(([text, value, color], i) => menu.button(pen, w / 2 - 540 + i * 368, h - 232, 344, 96, value, color, () => writeText(pen, text, w / 2 - 368 + i * 368, h - 169, 33, { align: 'center', weight: 1.4 })));
  writeText(pen, 'ARROWS OR WASD DRIVE   SPACE DRIFT   X ITEM   C LOOK BACK', w / 2, h - 78, 20, { align: 'center', color: CREAM, weight: 1.2, rim: 1.1 });
  writeText(pen, contentCount(), w / 2, h - 32, 18, { align: 'center', color: GOLD, weight: 1.2, rim: 1.1 });
}
