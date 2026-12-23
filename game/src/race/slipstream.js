// Tuck in behind another kart and its loose threads pull you along. It keeps the pack together,
// and makes the kart that opened a zip worth following.

const LONGEST = 17, SHORTEST = 2.4, NARROW = 1.9, TAKES_HOLD = 0.6;
export const DRAFT_SPEED = 0.075;

/** Raise or lower each kart's `draft`, from 0 to 1, for this step. */
export function stepSlipstream(karts, dt) {
  for (const k of karts) {
    const c = Math.cos(k.course), s = Math.sin(k.course);
    const towed = k.speed > 14 && !k.spin && !k.finished && karts.some((o) => {
      if (o === k || o.speed < 14) return false;
      const dx = o.x - k.x, dz = o.z - k.z, ahead = dx * c + dz * s;
      return ahead > SHORTEST && ahead < LONGEST && Math.abs(dz * c - dx * s) < NARROW;
    });
    k.draft = Math.max(0, Math.min(1, k.draft + (towed ? dt / TAKES_HOLD : -dt * 1.4)));
  }
}
