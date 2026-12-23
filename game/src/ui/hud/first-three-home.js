// Once you are home: the first three over the line and how far behind they were, filled in as they cross it.
import { clockText } from '../../race/best-times-and-medals.js';
import { CREAM, GOLD, NAVY, RED, feltPatch } from '../felt-patches.js';
import { writeText } from '../stitched-lettering.js';

const WIDE = 352, ROW = 50;

export function drawFirstThree(pen, race, me, y) {
  if (!me.finished || race.karts.length < 2) return;
  const home = race.order.filter((k) => k.finished), rows = home.slice(0, 3), first = home[0];
  if (!rows.includes(me)) rows.push(me);
  rows.forEach((k, i) => {
    const top = y + i * (ROW + 6), mine = k === me;
    feltPatch(pen, 32, top, WIDE, ROW, mine ? RED : NAVY, { r: 14, lift: 4 });
    writeText(pen, k.place, 52, top + 35, 25, { color: GOLD, weight: 1.45 });
    writeText(pen, mine ? 'YOU' : k.racer.name, 92, top + 35, 25, { color: CREAM, weight: 1.4 });
    writeText(pen, k === first ? clockText(k.finishTime) : `+${(k.finishTime - first.finishTime).toFixed(2)}`, 32 + WIDE - 20, top + 35, 25, { align: 'right', color: GOLD, weight: 1.4 });
  });
}
