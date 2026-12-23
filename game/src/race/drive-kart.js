// How a kart moves: throttle, steering, drift slide and shoves.
import { TOP_SPEED, topSpeed } from './top-speed.js';

/** Everything that lasts a while runs out: boosts, a hot iron, a thimble, a hop, a snag. */
export function wearOff(kart, dt) {
  for (const key of ['boost', 'iron', 'thimble', 'hop', 'snagged']) if (kart[key] > 0) kart[key] = Math.max(0, kart[key] - dt);
}

/** Move one kart by dt. The input is { throttle, brake, steer }, steer being -1 left to 1 right, and a drift turns the kart at
 * its own rate: driftTurn, or null when there is none. */
export function driveKart(kart, input, driftTurn, dt) {
  const steer = kart.spin ? 0 : Math.max(-1, Math.min(1, input.steer));
  const pace = Math.min(1, kart.speed / TOP_SPEED);
  let yaw = driftTurn;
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
