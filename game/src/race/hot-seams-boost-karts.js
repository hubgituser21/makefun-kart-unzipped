// Hot seams: patches on the hem that push a kart along, so staying out there pays too.

/** Hot seams: one on each stretch of hem a zip cuts off, to pay a leader for staying out there, and one before the line. */
export function layHotSeams(track) {
  const spots = [...track.zips.map((z) => z.entryS + z.span * 0.66), track.length * 0.2];
  return spots.map((at) => {
    const s = at % track.length, c = track.hem.at(s), d = c.line * 0.7;
    return { s, d, x: c.x - c.tz * d, z: c.z + c.tx * d, y: c.y, facing: Math.atan2(c.tz, c.tx) };
  });
}

export function stepHotSeams(race) {
  for (const h of race.hotSeams) {
    for (const k of race.karts) {
      if (k.spin || k.route >= 0 || k.boost > 0.6 || Math.hypot(k.x - h.x, k.z - h.z) > 2.7) continue;
      k.boost = 0.9;
      k.boostKind = 2;
      race.events.push({ type: 'boost', kart: k, stage: 2 });
    }
  }
}
