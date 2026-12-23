// One hit, one spin: exactly one full turn, then a short spell in which nothing can spin you again.

export const SPIN_TIME = 0.95;
export const GUARD_TIME = 2.2;
const FULL_TURN = Math.PI * 2;

/** Try to spin a kart. A thimble soaks up the hit; a kart already spinning or guarded ignores it. */
export function hitKart(kart, cause, by, events) {
  if (kart.spin || kart.guard > 0 || kart.finished) return false;
  if (kart.thimble > 0) {
    kart.thimble = 0;
    kart.guard = 0.6;
    events.push({ type: 'block', kart, cause, by });
    return false;
  }
  kart.spin = { t: 0, turned: 0, way: kart.lean >= 0 ? 1 : -1, cause };
  kart.boost = 0;
  kart.reel = null;
  kart.iron = 0;
  kart.hitsTaken++;
  events.push({ type: 'spin', kart, cause, by });
  return true;
}

/** Advance a spin. The angle always ends on exactly one full turn. */
export function stepSpin(kart, dt, events) {
  if (kart.guard > 0) kart.guard = Math.max(0, kart.guard - dt);
  if (!kart.spin) return;
  kart.spin.t += dt;
  const t = Math.min(1, kart.spin.t / SPIN_TIME);
  kart.spin.turned = FULL_TURN * (1 - (1 - t) ** 2);
  kart.spinAngle = kart.spin.way * kart.spin.turned;
  if (t < 1) return;
  kart.turnsSpun += Math.round(kart.spin.turned / FULL_TURN);
  kart.spin = null;
  kart.spinAngle = 0;
  kart.guard = GUARD_TIME;
  events.push({ type: 'recover', kart });
}
