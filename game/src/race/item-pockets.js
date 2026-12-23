// Denim pockets standing on the ribbon with an item inside, and the hot seams that push a kart along.
import { dealItem } from './items.js';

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
  for (const z of track.zips) { addRow((z.entryS + z.span * 0.52) % track.length); addRow(z.gateS - 11, z.ribbon, z.index, 3); }
  return pockets;
}

/** Hot seams: one on each stretch of hem a zip cuts off, to pay a leader for staying out there, and one before the line. */
export function layHotSeams(track) {
  const spots = [...track.zips.map((z) => z.entryS + z.span * 0.66), track.length * 0.2];
  return spots.map((at) => {
    const s = at % track.length, c = track.hem.at(s), d = c.line * 0.7;
    return { s, d, x: c.x - c.tz * d, z: c.z + c.tx * d, y: c.y, facing: Math.atan2(c.tz, c.tx) };
  });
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
  for (const k of race.karts) {
    if (k.dealing <= 0) continue;
    k.dealing -= dt;
    if (k.dealing <= 0) { k.dealing = 0; k.item = dealItem(k.place, race.karts.length, race.dice); race.events.push({ type: 'dealt', kart: k }); }
  }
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
