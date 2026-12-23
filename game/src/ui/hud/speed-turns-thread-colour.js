// The speed, in the colour of the thread that is boosting it.
import { THREAD_STAGES } from '../../race/longer-drift-longer-boost.js';
import { CREAM, RED } from '../felt-patches.js';
import { writeText } from '../stitched-lettering.js';

export function drawSpeed(pen, me, width, height, counts) {
  const y = height - (counts ? 58 : 34);
  writeText(pen, 'KM/H', width - 36, y, 22, { align: 'right', color: CREAM, weight: 1.3, rim: 1 });
  writeText(pen, Math.round(Math.abs(me.speed) * 3.6), width - 36, y - 38, 54, { align: 'right', color: me.boost > 0 || me.iron > 0 ? THREAD_STAGES[Math.max(2, me.boostKind)].color : CREAM, thread: RED, weight: 1.45, rim: 0.8 });
}
