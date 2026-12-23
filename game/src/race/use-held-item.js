// Spends the item a kart is holding: worn, dropped behind, thrown ahead or hooked on to a rival.
import { TOP_SPEED } from './top-speed.js';

const THREAD_REACH = 75;

/** The nearest rival ahead by race distance, within reach. */
export function kartAhead(race, kart, reach = Infinity) {
  let best = null;
  for (const k of race.karts) {
    const gap = k.progress - kart.progress;
    if (k !== kart && !k.finished && gap > 0 && gap < reach && (!best || k.progress < best.progress)) best = k;
  }
  return best;
}

/** Use the held item. Returns false when it would do nothing, so it is kept. */
export function throwItem(race, kart) {
  const type = kart.item;
  if (!type || kart.spin || kart.finished) return false;
  const fx = Math.cos(kart.heading), fz = Math.sin(kart.heading);
  if (type === 'thimble') kart.thimble = 9;
  if (type === 'iron') kart.iron = 2.3;
  if (type === 'thread') {
    const target = kartAhead(race, kart, THREAD_REACH);
    if (!target) return false;
    kart.reel = { target, t: 2.0 };
  }
  if (type === 'chalk') race.loose.push({ type, owner: kart, x: kart.x - fx * 3.4, z: kart.z - fz * 3.4, y: kart.y, r: 2.5, life: 16, age: 0, spin: race.dice.roll() * 6 });
  if (type === 'button') {
    race.loose.push({ type, owner: kart, x: kart.x + fx * 2.6, z: kart.z + fz * 2.6, y: kart.y, r: 1.15, life: 6, age: 0,
      course: kart.heading, speed: Math.max(TOP_SPEED, kart.speed) + 17, route: kart.route, sample: kart.sample, bounces: 0 });
  }
  if (type === 'needle') {
    const target = kartAhead(race, kart);
    if (!target) return false;
    race.loose.push({ type, owner: kart, target, x: kart.x + fx * 2.6, z: kart.z + fz * 2.6, y: kart.y, r: 1.0, life: 7, age: 0,
      course: kart.heading, speed: TOP_SPEED * 1.75, route: kart.route, sample: kart.sample });
  }
  kart.item = null;
  race.events.push({ type: 'use', kart, item: type });
  return true;
}
