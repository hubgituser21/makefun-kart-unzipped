// One small seeded random generator, so the same seed always runs the same race.

export function makeDice(seed) {
  let a = (seed >>> 0) || 1;
  const roll = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    roll,
    between: (lo, hi) => lo + (hi - lo) * roll(),
    pick: (list) => list[Math.floor(roll() * list.length)],
  };
}
