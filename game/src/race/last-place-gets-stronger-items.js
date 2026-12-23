// Who gets which item: the further back in the field, the stronger, so nobody is out of the race.
import { ITEM_IDS } from './six-items.js';

// Chances out of ten for the front, the middle and the back of the field, in ITEM_IDS order.
const DEAL = { front: [4, 4, 2, 0, 0, 0], middle: [1, 2, 3, 2, 1, 1], back: [0, 0, 1, 3, 3, 3] };

export function dealItem(place, field, dice) {
  const share = (place - 1) / Math.max(1, field - 1);
  const odds = share < 0.2 ? DEAL.front : share < 0.62 ? DEAL.middle : DEAL.back;
  let r = dice.roll() * 10;
  for (let i = 0; i < odds.length; i++) if ((r -= odds[i]) < 0) return ITEM_IDS[i];
  return 'button';
}

/** Deal to every kart that drove through a pocket a moment ago, by the place it holds now. */
export function dealItems(race, dt) {
  for (const k of race.karts) {
    if (k.dealing <= 0) continue;
    k.dealing -= dt;
    if (k.dealing <= 0) { k.dealing = 0; k.item = dealItem(k.place, race.karts.length, race.dice); race.events.push({ type: 'dealt', kart: k }); }
  }
}
