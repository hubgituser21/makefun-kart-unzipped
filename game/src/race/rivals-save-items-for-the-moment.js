// Rivals line up with the next full pocket, and hold what they are dealt until it will pay.
import { kartAhead } from './use-held-item.js';

/** Whether now is the moment for the item in hand. */
export function wantsItem(race, kart, brain) {
  const ahead = kartAhead(race, kart), gap = ahead ? ahead.progress - kart.progress : Infinity;
  const { curve } = kart.ribbon.at(kart.s + 12, {});
  switch (kart.item) {
    case 'thimble': return true;
    case 'chalk': return race.karts.some((k) => k !== kart && kart.progress - k.progress > 3 && kart.progress - k.progress < 22);
    case 'button': return gap < 30 && Math.abs(curve) < 0.02;
    case 'thread': return gap > 9 && gap < 62;
    case 'iron': return Math.abs(curve) < 0.025;
    case 'needle': return gap < 140;
    default: return false;
  }
}

/** Sideways place of the handiest full pocket coming up on the ribbon being followed, if there is one. */
export function pocketAhead(race, kart, d, route, from) {
  let best = null, bestOff = Infinity;
  for (const p of race.pockets) {
    if (p.route !== route) continue;
    const ahead = route < 0 ? (p.s - from + race.track.length) % race.track.length : p.s - from, off = Math.abs(p.d - (d + kart.d) / 2);
    if (p.empty <= 0 && ahead > 3 && ahead < 42 && off < bestOff) { best = p.d; bestOff = off; }
  }
  return best;
}
