// The thread: it reels its owner in towards the kart ahead and holds that kart back.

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

/** Turn a little towards the kart on the other end of the thread. */
export function pullToward(kart) {
  const { target } = kart.reel;
  if (kart.route !== target.route) return;
  const want = Math.atan2(target.z - kart.z, target.x - kart.x) - kart.course;
  kart.course += Math.max(-0.02, Math.min(0.02, Math.atan2(Math.sin(want), Math.cos(want))));
}
