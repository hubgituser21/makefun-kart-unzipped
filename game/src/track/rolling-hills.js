// The soft hills under the table cloth, which the ribbon climbs.

/** The rolling table under everything: soft hills, before the ribbon presses them flat. */
export function rollingHeight(def, x, z) {
  let y = 0;
  for (const [hx, hz, r, h] of def.hills) {
    const d = ((x - hx * def.scale) ** 2 + (z - hz * def.scale) ** 2) / (r * def.scale) ** 2;
    y += h * Math.exp(-d * 1.6);
  }
  return y;
}
