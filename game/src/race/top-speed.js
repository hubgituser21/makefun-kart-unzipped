// How fast a kart may go right now: boosts, rough felt, satin lanes, slipstream and a zip in tow all change it.
import { DRAFT_SPEED } from './tuck-in-for-slipstream.js';

export const TOP_SPEED = 31;
const BOOST_SPEED = 1.32, ROUGH_SPEED = 0.6, IRON_SPEED = 1.42, REEL_SPEED = 1.36, PULL_SPEED = 0.44, SATIN_SPEED = 1.1;

export function topSpeed(kart) {
  let top = TOP_SPEED * kart.racer.pace * kart.effort * (1 + DRAFT_SPEED * kart.draft);
  if (kart.boost > 0) top *= BOOST_SPEED;
  else if (kart.rough && kart.iron <= 0) top *= ROUGH_SPEED;
  if (kart.route >= 0) top *= SATIN_SPEED;
  if (kart.iron > 0) top = TOP_SPEED * IRON_SPEED;
  if (kart.reel || kart.shutting) top = Math.max(top, TOP_SPEED * REEL_SPEED);
  if (kart.pulling) top = TOP_SPEED * PULL_SPEED;
  if (kart.snagged > 0) top *= 0.78;
  return top;
}
