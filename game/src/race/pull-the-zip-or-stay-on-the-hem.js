// Puts the zip dilemma into words and real numbers for the racer who has to decide right now.
import { countFollowers } from './rivals-weigh-every-zip.js';
import { lastKart } from './first-kart-opens-last-kart-shuts.js';
import { laneToHem } from './three-laps-no-cutting.js';

const SEE_IT_COMING = 95;
const karts = (n) => `${n} KART${n === 1 ? '' : 'S'}`;
const secs = (t) => `${t.toFixed(1)} S`;

/** The zip this kart is coming up to or towing, or null. */
export function zipInQuestion(race, kart) {
  const { track } = race;
  if (kart.route >= 0) { const zip = race.zips[kart.route]; return kart.s < zip.lane.gateS ? zip : null; }
  return race.zips.find((z) => (z.lane.entryS - kart.s + track.length) % track.length < SEE_IT_COMING) ?? null;
}

/** Karts between this one and the teeth of the zip, on either route. */
function kartsShortOfIt(race, kart, zip) {
  const gate = laneToHem(race.track, zip.lane, zip.lane.gateS);
  const toGate = (k) => (((gate - k.progress) % race.track.length) + race.track.length) % race.track.length;
  const mine = toGate(kart);
  return race.karts.filter((k) => k !== kart && !k.finished && toGate(k) < mine).length;
}

/** Both sides of the choice: { zip: { title, detail }, hem: { title, detail }, taken, hemGoesLeft }. */
export function weighZip(race, kart) {
  const zip = zipInQuestion(race, kart);
  if (!zip) return null;
  const { lane } = zip, { hem } = race.track;
  let bend = 0;
  for (let d = 20; d < 70; d += 5) bend += hem.at(lane.entryS + d).curve;
  const out = { zipState: zip.state, hemGoesLeft: bend < 0, taken: kart.route >= 0 || kart.pulling ? 'zip' : null, hem: { title: 'STAY ON THE HEM', detail: `${secs(lane.saves)} LONGER, 4 POCKETS` } };
  const mine = zip.puller === kart || zip.shutter === kart;
  if (zip.state === 'shut' || (zip.state === 'opening' && mine)) {
    out.zip = { title: 'PULL THE ZIP', detail: `LOSE ${secs(lane.cost)}, ${countFollowers(race, kart)} FOLLOW` };
    out.hem.detail = `${secs(lane.saves)} LONGER, 0 FOLLOW`;
  } else if (zip.state === 'shutting') {
    out.zip = mine ? { title: 'SHUT IT', detail: `${karts(kartsShortOfIt(race, kart, zip))} STILL SHORT OF IT` } : { title: 'IT IS SHUTTING', detail: 'GET THERE OR GET STUCK' };
  } else if (kart === lastKart(race.karts)) {
    out.zip = { title: 'SHUT IT', detail: `REELED IN, ${secs(lane.saves)} SAVED` };
    out.hem = { title: 'STAY ON THE HEM', detail: 'THE LEADER GETS IT FREE' };
  } else out.zip = { title: 'ZIP IS OPEN', detail: `SAVE ${secs(lane.saves)}` };
  return out;
}
