// How rivals drive: follow the racing line, brake for the tight corners and drift the long ones, steer round chalk,
// and back out when they are stuck.
import { planZip } from './rivals-weigh-every-zip.js';
import { wantsItem, pocketAhead } from './rivals-save-items-for-the-moment.js';

const SIDE_GRIP = 43;
const angleTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));

export function makeBrain(kart, dice, skill = 1) {
  return { kart, skill, lane: dice.between(-1, 1), mood: dice.roll(), itemWait: 0, driftUntil: 0, reverseFor: 0, stuckFor: 0, plannedLap: -1 };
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
