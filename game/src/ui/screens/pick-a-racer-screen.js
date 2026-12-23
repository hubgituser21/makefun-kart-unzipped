// Who is driving, and how fast the rivals are.
import { RACERS } from '../../race/eight-racers.js';
import { LEVELS } from '../../race/three-rival-levels.js';
import { CREAM, GOLD, INK, NAVY, RED } from '../felt-patches.js';
import { writeText } from '../stitched-lettering.js';

export function drawRacer(menu, pen, w, h, { level }) {
  writeText(pen, 'WHO IS DRIVING?', w / 2, 92, 50, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
  RACERS.forEach((r, i) => {
    const x = w / 2 - 560 + (i % 4) * 284, y = 132 + Math.floor(i / 4) * 262;
    menu.button(pen, x, y, 268, 240, { racer: i }, r.color === '#cfd6e2' ? '#7d8fb8' : r.color, () => {
      pen.save(); pen.beginPath(); pen.roundRect(x + 14, y + 14, 240, 160, 14); pen.clip(); pen.drawImage(menu.portraits[r.id], x + 44, y + 2, 180, 180); pen.restore();
      writeText(pen, r.name, x + 134, y + 201, 23, { align: 'center', weight: 1.35, rim: 0.9 });
      writeText(pen, r.kart, x + 134, y + 224, 13, { align: 'center', color: CREAM, edge: INK, weight: 1.15, rim: 0.9 });
    });
  });
  LEVELS.forEach((l, i) => menu.button(pen, w / 2 - 480 + i * 326, h - 126, 308, 74, { level: i }, i === level ? RED : NAVY, () => writeText(pen, l.name, w / 2 - 326 + i * 326, h - 79, 24, { align: 'center', weight: 1.35 })));
}
