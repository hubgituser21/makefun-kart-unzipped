// The start: eight karts, two rows of four behind the line, three drops of the sewing-machine needle, go.

export const COUNTDOWN = 3.6;
const ROW_GAP = 5.2, ABREAST = 4, COLUMNS = [-1.5, 1.5, -4.5, 4.5];

export function lineUpGrid(karts, order, track) {
  order.forEach((index, slot) => {
    const kart = karts[index];
    const s = -4.2 - Math.floor(slot / ABREAST) * ROW_GAP - (slot % ABREAST > 1 ? 0.9 : 0);
    const place = track.hem.at(s), side = COLUMNS[slot % ABREAST];
    kart.x = place.x - place.tz * side;
    kart.z = place.z + place.tx * side;
    kart.y = place.y;
    kart.course = kart.heading = Math.atan2(place.tz, place.tx);
    kart.route = -1;
    kart.progress = s;
    kart.sample = track.hem.index(Math.round(s / track.hem.step));
    kart.lap = 0;
    kart.place = slot + 1;
  });
}

/** Rivals in a drawn order, with the player in the given slot: the back row unless an earlier race earned better. */
export function drawGrid(karts, player, slot, dice) {
  const rivals = karts.map((k) => k.index).filter((i) => i !== player?.index);
  for (let i = rivals.length - 1; i > 0; i--) { const j = Math.floor(dice.roll() * (i + 1)); [rivals[i], rivals[j]] = [rivals[j], rivals[i]]; }
  if (player) rivals.splice(slot, 0, player.index);
  return rivals;
}

/** 3, 2, 1 while the needle drops, 0 for GO, null once the race is under way. */
export function countdownNumber(clock) {
  if (clock >= 1) return null;
  if (clock >= 0) return 0;
  return Math.min(3, Math.ceil(-clock));
}

/** Throttle held from the last needle drop, and not before, gives a tight-thread start. */
export function judgeStart(kart, heldFrom, events) {
  if (heldFrom === null) return;
  const early = -heldFrom;
  if (early <= 1.0 && early >= 0.05) { kart.boost = 1.0; kart.boostKind = 2; events.push({ type: 'boost', kart, stage: 2 }); }
  else if (early > 2.2) { kart.snagged = 1.0; events.push({ type: 'snag', kart }); }
}
