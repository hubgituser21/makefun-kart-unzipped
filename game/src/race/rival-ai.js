// How rivals drive: follow the racing line, drift the long corners, spend items when they pay,
// and weigh every zip by what it saves, what it costs to pull and how many karts get it for free.
import { TOP_SPEED } from './kart-physics.js';
import { lastKart } from './zip-shortcut.js';
import { kartAhead } from './items.js';

const SIDE_GRIP = 43;
const angleTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export function makeBrain(kart, dice, skill = 1) {
  return { kart, skill, lane: dice.between(-1, 1), mood: dice.roll(), itemWait: 0, driftUntil: 0, reverseFor: 0, stuckFor: 0, plannedLap: -1 };
}

/** Karts behind this one that would reach the zip while it is still open for them. */
export function countFollowers(race, kart, seconds = 6) {
  return race.karts.filter((k) => k !== kart && !k.finished && k.progress < kart.progress && kart.progress - k.progress < seconds * TOP_SPEED * 0.9).length;
}

/** Whether to take the zip lane coming up: 'zip' or 'hem'. */
export function chooseRoute(race, kart, zip, brain) {
  if (race.karts.length < 2) return kart.zipPlan ?? 'zip';
  if (zip.state === 'open' || zip.state === 'opening') return kart === lastKart(race.karts) || brain.mood < 0.93 ? 'zip' : 'hem';
  if (zip.state === 'shutting') return zip.open > 0.8 ? 'zip' : 'hem';
  const gain = zip.lane.saves - zip.lane.cost;
  const gift = countFollowers(race, kart) * zip.lane.cost * 0.16;
  return gain * kart.racer.nerve * (0.75 + brain.mood * 0.9) > gift ? 'zip' : 'hem';
}

function planZip(race, kart, brain) {
  const { track } = race;
  for (const zip of race.zips) {
    const ahead = (zip.lane.entryS - kart.s + track.length) % track.length;
    if (kart.route >= 0 || ahead > 80 || ahead < 6) continue;
    if (race.karts.length > 1 || !kart.zipPlan) kart.zipPlan = chooseRoute(race, kart, zip, brain);
  }
}

function wantsItem(race, kart, brain) {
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
function pocketAhead(race, kart, d, route, from) {
  let best = null, bestOff = Infinity;
  for (const p of race.pockets) {
    if (p.route !== route) continue;
    const ahead = route < 0 ? (p.s - from + race.track.length) % race.track.length : p.s - from, off = Math.abs(p.d - (d + kart.d) / 2);
    if (p.empty <= 0 && ahead > 3 && ahead < 42 && off < bestOff) { best = p.d; bestOff = off; }
  }
  return best;
}

/** Controls for one kart this step. */
export function driveRival(race, kart, brain, dt) {
  const { track } = race;
  planZip(race, kart, brain);
  const zipAhead = kart.route < 0 && race.zips.find((z) => {
    const into = (kart.s - z.lane.entryS + track.length) % track.length;
    return into < 48 || into > track.length - 14;
  });
  let ribbon = kart.ribbon, from = kart.s;
  if (zipAhead && kart.zipPlan === 'zip') {
    ribbon = zipAhead.lane.ribbon;
    from = ribbon.project(kart.x, kart.z, null).s;
  }
  const look = 7 + kart.speed * 0.36;
  const aim = ribbon.at(from + look, {});
  const spread = kart.finished ? 0 : brain.lane * 1.5;
  let d = Math.max(-ribbon.halfWidth + 1.9, Math.min(ribbon.halfWidth - 1.9, aim.line + spread));
  const following = ribbon === track.hem ? -1 : zipAhead && kart.route < 0 ? zipAhead.index : kart.route;
  if (!kart.item && kart.dealing <= 0) d = pocketAhead(race, kart, d, following, from) ?? d;
  for (const it of race.loose) {
    if (it.type !== 'chalk' || Math.hypot(it.x - kart.x, it.z - kart.z) > 26) continue;
    const at = ribbon.project(it.x, it.z, ribbon.index(Math.round(from / ribbon.step)), 30);
    if (at.s > from && Math.abs(at.d - d) < 3.3) d = at.d + (at.d > 0 ? -3.8 : 3.8);
  }
  const err = angleTo(kart.course, Math.atan2(aim.z + aim.tx * d - kart.z, aim.x - aim.tz * d - kart.x));
  let steer = Math.max(-1, Math.min(1, err * 3.4));

  let tight = 0, bend = 0;
  for (let k = 4; k < 46; k += 3) {
    const c = ribbon.at(from + k, {}).curve;
    if (Math.abs(c) > Math.abs(tight)) tight = c;
    if (k > 8 && k < 34) bend += c / 9;
  }
  const safe = Math.sqrt(SIDE_GRIP * brain.skill / Math.max(0.004, Math.abs(tight)));
  let drift = kart.drift !== 0;
  if (!kart.drift && Math.abs(bend) > 0.017 && Math.abs(steer) > 0.2 && Math.sign(steer) === Math.sign(bend) && kart.speed > 17 && !kart.pulling && !kart.driftHeld) drift = true;
  if (kart.drift) {
    const cornerDone = Math.sign(bend) !== kart.drift || Math.abs(bend) < 0.006, nearlyGold = kart.charge > 0.8 && kart.stage < 2;
    if ((cornerDone && !nearlyGold) || err * kart.drift < -0.34) drift = false;
    steer = Math.max(-1, Math.min(1, err * 5));
  }
  const input = { throttle: true, brake: kart.speed > safe * 1.16 && !kart.drift, steer, drift, use: false };
  if (kart.speed > safe * 1.05 && kart.boost <= 0) input.throttle = false;

  brain.stuckFor = kart.speed < 2.5 && !kart.spin && race.clock > 1 && !kart.pulling ? brain.stuckFor + dt : 0;
  if (brain.stuckFor > 1.1) { brain.reverseFor = 0.8; brain.stuckFor = 0; }
  if (brain.reverseFor > 0) {
    brain.reverseFor -= dt;
    return { ...input, throttle: false, brake: true, drift: false, steer: -steer };
  }
  // Busy at a zip: keep the item for the far side.
  const atZip = kart.pulling || kart.route >= 0 || race.zips.some((z) => (z.lane.entryS - kart.s + track.length) % track.length < 75);
  if (kart.item && !kart.finished && !atZip) {
    brain.itemWait += dt;
    if (brain.itemWait > 0.8 + brain.mood * 2 && wantsItem(race, kart, brain)) { input.use = true; brain.itemWait = 0; }
  }
  return input;
}
