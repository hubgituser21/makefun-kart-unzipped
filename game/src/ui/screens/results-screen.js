// How the race ended: the order, the times, and the cup points.
import { clockText } from '../../race/best-times-and-medals.js';
import { CREAM, DENIM, GOLD, NAVY, RED, feltPatch } from '../felt-patches.js';
import { placeText } from '../hud/place-and-lap-counter.js';
import { writeText } from '../stitched-lettering.js';

export function drawResults(menu, pen, w, h, { race, cup, mode, newBest, medal }) {
  const me = race.player, solo = race.karts.length === 1;
  const title = solo ? (medal ? `${medal.name} MEDAL` : 'TIME TRIAL') : me.place === 1 ? 'YOU WIN!' : `YOU CAME ${placeText(me.place)}`;
  writeText(pen, title, w / 2, 96, 62, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
  const rows = race.order.slice(0, 8), top = 136, step = 62;
  rows.forEach((k, i) => {
    const y = top + i * step, x = w / 2 - 430;
    feltPatch(pen, x, y, 860, step - 8, k === me ? RED : NAVY, { r: 14, lift: 4 });
    writeText(pen, i + 1, x + 34, y + 38, 24, { color: GOLD, weight: 1.35 });
    pen.save(); pen.beginPath(); pen.roundRect(x + 78, y + 5, 64, 44, 9); pen.clip(); pen.drawImage(menu.portraits[k.racer.id], x + 76, y - 9, 68, 68); pen.restore();
    writeText(pen, k.racer.name, x + 170, y + 37, 21, { weight: 1.3 });
    writeText(pen, k.finished ? clockText(k.finishTime) : 'STILL SEWING', x + 620, y + 37, 20, { align: 'right', color: CREAM, weight: 1.25 });
    if (cup) writeText(pen, `+${cup.gained[k.index]}  ${cup.points[k.index]}`, x + 826, y + 37, 21, { align: 'right', color: GOLD, weight: 1.3 });
  });
  if (newBest) writeText(pen, 'NEW BEST TIME!', w / 2, h - 138, 28, { align: 'center', color: GOLD, weight: 1.35 });
  const next = mode === 'cup' ? (cup.finished ? 'TO THE PODIUM' : `NEXT: ${cup.track.name}`) : 'RACE AGAIN';
  menu.button(pen, w / 2 - 510, h - 108, 640, 82, 'next', RED, () => writeText(pen, next, w / 2 - 190, h - 56, 28, { align: 'center', weight: 1.4 }));
  menu.button(pen, w / 2 + 150, h - 108, 360, 82, 'menu', DENIM, () => writeText(pen, 'MENU', w / 2 + 330, h - 56, 28, { align: 'center', weight: 1.4 }));
}
