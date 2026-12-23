// The six items in the pockets: what each one does, and who gets which. The further back, the stronger.
import { hitKart } from './spin-out.js';
import { TOP_SPEED } from './kart-physics.js';

export const ITEMS = {
  thimble: { name: 'THIMBLE', does: 'soaks up one hit', color: '#cfd6e2' },
  chalk: { name: 'CHALK', does: 'leaves a slippery patch', color: '#7cc6ff' },
  button: { name: 'BUTTON', does: 'bounces off both hems', color: '#ff3d2e' },
  thread: { name: 'THREAD', does: 'reels you to the kart ahead', color: '#19b7a5' },
  iron: { name: 'STEAM IRON', does: 'burst of speed that flattens rivals', color: '#ff8a1f' },
  needle: { name: 'NEEDLE', does: 'seeks out the kart ahead', color: '#ffc21f' },
};
export const ITEM_IDS = Object.keys(ITEMS);

// Chances out of ten for the front, the middle and the back of the field, in ITEM_IDS order.
const DEAL = { front: [4, 4, 2, 0, 0, 0], middle: [1, 2, 3, 2, 1, 1], back: [0, 0, 1, 3, 3, 3] };

export function dealItem(place, field, dice) {
  const share = (place - 1) / Math.max(1, field - 1);
  const odds = share < 0.2 ? DEAL.front : share < 0.62 ? DEAL.middle : DEAL.back;
  let r = dice.roll() * 10;
  for (let i = 0; i < odds.length; i++) if ((r -= odds[i]) < 0) return ITEM_IDS[i];
  return 'button';
}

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

/** The thread pulls its owner in and holds the rival back, until they meet. */
export function stepReel(race, kart, dt) {
  const reel = kart.reel;
  if (!reel) return;
  reel.t -= dt;
  const { target } = reel, gap = Math.hypot(target.x - kart.x, target.z - kart.z);
  if (target.thimble > 0) {
    target.thimble = 0;
    kart.reel = null;
    race.events.push({ type: 'block', kart: target, cause: 'thread', by: kart });
    return;
  }
  target.snagged = 0.15;
  if (gap < 4.5 || reel.t <= 0 || target.finished || kart.pulling) {
    if (gap < 9) { kart.boost = Math.max(kart.boost, 0.8); kart.boostKind = 2; }
    kart.reel = null;
  }
}

/** Move everything thrown or dropped, and settle what it touches. */
export function stepLooseItems(race, dt) {
  const { track, karts, events } = race;
  for (const it of race.loose) {
    it.age += dt;
    it.life -= dt;
    if (it.type !== 'chalk') {
      const ribbon = it.route < 0 ? track.hem : track.zips[it.route].ribbon;
      if (it.type === 'needle') steerNeedle(race, it, ribbon, dt);
      it.x += Math.cos(it.course) * it.speed * dt;
      it.z += Math.sin(it.course) * it.speed * dt;
      const place = ribbon.project(it.x, it.z, it.sample, 8);
      it.sample = place.i;
      it.y = ribbon.at(place.s).y;
      const limit = ribbon.halfWidth - it.r * 0.6, over = Math.abs(place.d) - limit;
      if (it.type === 'button' && over > 0) {
        const c = ribbon.at(place.s), side = Math.sign(place.d), nx = c.tz * side, nz = -c.tx * side;
        const vx = Math.cos(it.course), vz = Math.sin(it.course), into = -(vx * nx + vz * nz);
        it.x += nx * over;
        it.z += nz * over;
        if (into > 0) { it.course = Math.atan2(vz + nz * into * 2, vx + nx * into * 2); it.bounces++; events.push({ type: 'bounce', x: it.x, y: it.y, z: it.z }); }
      }
      if (!ribbon.closed && place.s >= ribbon.length - 1) { it.route = -1; it.sample = track.hem.project(it.x, it.z).i; }
    }
    for (const k of karts) {
      if (k.finished || (k === it.owner && it.age < 0.5)) continue;
      if (Math.hypot(k.x - it.x, k.z - it.z) > it.r + 1.1) continue;
      if (k.iron > 0) { it.life = 0; break; }
      if (k.spin || k.guard > 0) continue;
      const spun = hitKart(k, it.type, it.owner, events);
      if (spun) events.push({ type: 'hit', kart: k, by: it.owner, item: it.type, x: it.x, y: it.y, z: it.z });
      it.life = 0;
      break;
    }
  }
  race.loose = race.loose.filter((it) => it.life > 0);
}

/** A needle sews along the ribbon, then turns for its target once it is close. */
function steerNeedle(race, it, ribbon, dt) {
  const { target } = it;
  const near = Math.hypot(target.x - it.x, target.z - it.z);
  let ax = target.x, az = target.z;
  if (near > 22) { const c = ribbon.at((it.sample + 9) * ribbon.step); ax = c.x; az = c.z; }
  let turn = Math.atan2(az - it.z, ax - it.x) - it.course;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  it.course += Math.max(-7 * dt, Math.min(7 * dt, turn));
  if (target.finished || target.progress < it.owner.progress - 40) it.life = 0;
}
