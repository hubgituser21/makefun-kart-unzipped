// How a kart moves: throttle, steering, drift slide, rough felt, bumps and the pins along the hem.
import { stepDrift, dropDrift } from './drift-boost.js';
import { stepSpin } from './spin-out.js';
import { DRAFT_SPEED } from './slipstream.js';

export const TOP_SPEED = 31;
const BOOST_SPEED = 1.32, ROUGH_SPEED = 0.6, IRON_SPEED = 1.42, REEL_SPEED = 1.36, PULL_SPEED = 0.44, SATIN_SPEED = 1.1;
export const PIN_ROOM = 2.0;

export function makeKart(racer, index) {
  return {
    racer, index, effort: 1, x: 0, z: 0, y: 0, heading: 0, course: 0, speed: 0, lean: 0, slide: 0, lift: 0, pitch: 0,
    pushX: 0, pushZ: 0, drift: 0, driftHeld: false, charge: 0, stage: 0, hop: 0,
    boost: 0, boostKind: 0, iron: 0, reel: null, thimble: 0, draft: 0, snagged: 0, spin: null, spinAngle: 0, guard: 0, hitsTaken: 0, turnsSpun: 0,
    item: null, dealing: 0, route: -1, sample: 0, s: 0, d: 0, rough: false,
    pulling: false, shutting: false, zipPlan: null, progress: 0, lap: 0, place: index + 1, lapStart: 0, laps: [], finished: false, finishTime: 0,
    wheel: 0, stuck: 0,
  };
}

function topSpeed(kart) {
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

/** Move one kart by dt. The input is { throttle, brake, steer, drift }, steer being -1 left to 1 right. */
export function driveKart(kart, input, dt, events) {
  stepSpin(kart, dt, events);
  for (const key of ['boost', 'iron', 'thimble', 'hop', 'snagged']) if (kart[key] > 0) kart[key] = Math.max(0, kart[key] - dt);
  const steer = kart.spin ? 0 : Math.max(-1, Math.min(1, input.steer));
  const driftYaw = stepDrift(kart, { ...input, steer }, dt, events);
  const pace = Math.min(1, kart.speed / TOP_SPEED);
  let yaw = driftYaw;
  if (yaw === null) yaw = steer * kart.racer.grip * Math.max(-1, Math.min(1, kart.speed / 5)) * (2.5 - 1.12 * Math.max(0, pace));
  kart.course += yaw * dt;

  const wantSlide = kart.drift ? kart.drift * (0.42 + 0.14 * steer * kart.drift) : steer * 0.09 * pace;
  kart.slide += (wantSlide - kart.slide) * Math.min(1, dt * (kart.drift ? 7 : 9));
  kart.heading = kart.course + kart.slide;
  kart.lean += (yaw * 0.085 * pace - kart.lean) * Math.min(1, dt * 8);

  let top = topSpeed(kart);
  if (!kart.drift) top *= 1 - 0.1 * Math.abs(steer) * pace;
  if (kart.spin) top = TOP_SPEED * 0.12;
  const quick = kart.boost > 0 || kart.iron > 0 || kart.reel || kart.shutting;
  if (input.throttle || quick || kart.finished) {
    const push = (quick ? 46 : 17 * kart.racer.pluck) * (quick ? 1 : 1.15 - 0.75 * Math.min(1, kart.speed / top));
    if (kart.speed < top) kart.speed = Math.min(top, kart.speed + push * dt);
  } else if (!input.brake) kart.speed = Math.max(0, kart.speed - 7 * dt);
  if (input.brake && !quick) kart.speed = Math.max(-7, kart.speed - (kart.speed > 0 ? 34 : 10) * dt);
  if (kart.speed > top) kart.speed = Math.max(top, kart.speed - (kart.pulling ? 95 : kart.spin ? 40 : 20) * dt);

  kart.x += (Math.cos(kart.course) * kart.speed + kart.pushX) * dt;
  kart.z += (Math.sin(kart.course) * kart.speed + kart.pushZ) * dt;
  const fade = Math.exp(-5 * dt);
  kart.pushX *= fade;
  kart.pushZ *= fade;
  kart.wheel += kart.speed * dt / 0.46;
}

/** Bounce off the pins: hand back the sideways speed and lose a little pace. */
export function holdInsidePins(kart, place, limit, events) {
  const over = Math.abs(kart.d) - limit;
  if (over <= 0) return;
  const side = Math.sign(kart.d), nx = place.tz * side, nz = -place.tx * side;
  kart.x += nx * over;
  kart.z += nz * over;
  kart.d = side * limit;
  const vx = Math.cos(kart.course), vz = Math.sin(kart.course);
  const into = -(vx * nx + vz * nz);
  if (into <= 0) return;
  const outX = vx + nx * into * 1.25, outZ = vz + nz * into * 1.25;
  kart.course = Math.atan2(outZ, outX);
  if (into > 0.12) {
    if (into * kart.speed > 9) events.push({ type: 'pins', kart, force: into * kart.speed });
    if (into > 0.35) dropDrift(kart);
  }
  kart.speed *= 1 - Math.min(0.5, into * 0.55);
}
