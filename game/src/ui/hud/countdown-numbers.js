// 3, 2, 1, GO! Each number lands with a thump as the needle drops.
import { countdownNumber } from '../../race/grid-of-eight-and-countdown.js';
import { GOLD, INK } from '../felt-patches.js';
import { writeText } from '../stitched-lettering.js';

export function drawCountdown(pen, race, width, top) {
  const n = countdownNumber(race.clock);
  if (n === null || race.clock < -3.3) return;
  const beat = ((race.clock % 1) + 1) % 1, size = 150 + 50 * Math.max(0, 1 - beat * 4);
  writeText(pen, n === 0 ? 'GO!' : n, width / 2, top + size / 2, size, { align: 'center', color: n === 0 ? '#35d07a' : GOLD, thread: INK, weight: 1.5, rim: 0.6 });
}
