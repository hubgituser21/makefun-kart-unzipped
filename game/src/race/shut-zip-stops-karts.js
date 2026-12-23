// What a kart cannot drive through: the teeth of a shut zip across its lane, and the pins along both hems.
import { zipLetsThrough } from './first-kart-opens-last-kart-shuts.js';
import { hitKart } from './one-hit-one-spin.js';
import { holdInsidePins, PIN_ROOM } from './bounce-off-the-pins.js';
import { findRoad, onOtherRoad } from './hem-or-zip-lane.js';

/** Keep a kart on the cloth: pins at both hems, and the teeth of a shut zip across its lane. */
export function keepOnCloth(race, kart) {
  const ribbon = kart.ribbon, place = ribbon.at(kart.s);
  if (kart.route >= 0) {
    const zip = race.zips[kart.route], { gateS } = zip.lane;
    if (kart.s > gateS - 1.3 && kart.s < gateS + 0.6 && !kart.cleared && !zipLetsThrough(zip, kart)) {
      const back = kart.s - (gateS - 1.3);
      kart.x -= place.tx * back;
      kart.z -= place.tz * back;
      const wasQuick = kart.speed > 9;
      kart.speed = Math.min(kart.speed, 0) - (wasQuick ? 3 : 0);
      if (wasQuick && zip.state === 'shutting') hitKart(kart, 'zip', zip.shutter, race.events);
      findRoad(race, kart);
    }
    if (kart.s > gateS + 0.6) { if (!kart.cleared) race.events.push({ type: 'zip-through', kart, zip }); kart.cleared = true; }
    if (kart.s < gateS - 2) kart.cleared = false;
  } else kart.cleared = false;
  let limit = ribbon.halfWidth + PIN_ROOM - 0.5;
  kart.rough = Math.abs(kart.d) > ribbon.halfWidth + 0.2;
  if (Math.abs(kart.d) > ribbon.halfWidth - 1 && onOtherRoad(race.track, kart)) { kart.rough = false; limit = Infinity; }
  if (limit < Infinity) holdInsidePins(kart, place, limit, race.events);
}
