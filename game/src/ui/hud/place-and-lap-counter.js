// Top corners: your place in the field, the lap you are on and the race clock.
import { clockText } from '../../race/best-times-and-medals.js';
import { LAPS } from '../../track/sixteen-garment-tracks.js';
import { CREAM, GOLD, INK, RED } from '../felt-patches.js';
import { writeText } from '../stitched-lettering.js';

const ENDINGS = ['ST', 'ND', 'RD'];
export const placeText = (n) => `${n}${ENDINGS[n - 1] ?? 'TH'}`;

export function drawPlace(pen, race, me) {
  const [n, end] = [String(me.place), placeText(me.place).slice(String(me.place).length)];
  const w = writeText(pen, n, 40, 128, 96, { color: GOLD, thread: INK, weight: 1.5, rim: 0.7 });
  writeText(pen, end, 40 + w + 34, 74, 40, { color: GOLD, weight: 1.4, rim: 0.9 });
  writeText(pen, `OF ${race.karts.length}`, 40 + w + 34, 126, 27, { color: CREAM, weight: 1.3, rim: 1 });
}

export function drawLap(pen, race, me, width) {
  writeText(pen, `LAP ${Math.max(1, me.lap)}/${LAPS}`, width - 36, 72, 48, { align: 'right', color: CREAM, thread: RED, weight: 1.45, rim: 0.8 });
  writeText(pen, clockText(Math.max(0, me.finished ? me.finishTime : race.clock)), width - 36, 116, 26, { align: 'right', color: GOLD, weight: 1.3, rim: 1 });
}
