// Denim pockets standing on the ribbon with an item inside. Drive through one to be dealt an item; it fills again.

const REFILL = 3.5, SHUFFLE = 0.9;

/** Pockets in rows of four round the hem, with an extra row on every stretch a zip cuts off, and three in front of
 * every zip: whoever pulls it open gets first pick. */
export function layPockets(track) {
  const pockets = [], rows = Math.max(3, Math.round(track.length / 190));
  const clearOfForks = (s) => track.zips.every((z) => {
    const fromEntry = (s - z.entryS + track.length) % track.length, fromExit = (s - z.exitS + track.length) % track.length;
    return !(fromEntry < 60 || fromEntry > track.length - 22 || fromExit < 16 || fromExit > track.length - 44);
  });
  const addRow = (s, ribbon = track.hem, route = -1, across = 4) => {
    const c = ribbon.at(s);
    for (let k = 0; k < across; k++) {
      const d = (k - (across - 1) / 2) * 3.05;
      pockets.push({ route, s, d, x: c.x - c.tz * d, z: c.z + c.tx * d, y: c.y, facing: Math.atan2(c.tz, c.tx), empty: 0 });
    }
  };
  for (let r = 0; r < rows; r++) {
    let s = 78 + (r * track.length) / rows;
    while (!clearOfForks(s)) s += 6;
    if (s < 78 + track.length - 60) addRow(s % track.length);
  }
  for (const z of track.zips) { addRow((z.entryS + z.span * 0.52) % track.length); addRow(z.gateS - 24, z.ribbon, z.index, 3); }
  return pockets;
}

export function stepPockets(race, dt) {
  for (const p of race.pockets) {
    if (p.empty > 0) { p.empty = Math.max(0, p.empty - dt); continue; }
    for (const k of race.karts) {
      if (k.finished || Math.hypot(k.x - p.x, k.z - p.z) > 1.9) continue;
      p.empty = REFILL;
      race.events.push({ type: 'pocket', kart: k, x: p.x, y: p.y, z: p.z });
      if (!k.item && k.dealing <= 0) k.dealing = SHUFFLE;
      break;
    }
  }
}
