// Is this zip worth it? A rival weighs what a zip saves, what it costs to pull and how many karts get it for free.
import { TOP_SPEED } from './top-speed.js';
import { lastKart } from './first-kart-opens-last-kart-shuts.js';

/** Karts behind this one that would reach the zip while it is still open for them. */
export function countFollowers(race, kart, seconds = 6) {
  return race.karts.filter((k) => k !== kart && !k.finished && k.progress < kart.progress && kart.progress - k.progress < seconds * TOP_SPEED * 0.9).length;
}

/** Whether to take the zip lane coming up: 'zip' or 'hem'. */
export function chooseRoute(race, kart, zip, brain) {
  if (race.karts.length < 2) return kart.zipPlan ?? 'zip';
  if (zip.state === 'open' || zip.state === 'opening') return kart === lastKart(race.karts) || brain.mood < 0.93 ? 'zip' : 'hem';
  if (zip.state === 'shutting') return zip.open > 0.8 ? 'zip' : 'hem';
  const gain = zip.lane.saves - zip.lane.cost;
  const gift = countFollowers(race, kart) * zip.lane.cost * 0.16;
  return gain * kart.racer.nerve * (0.75 + brain.mood * 0.9) > gift ? 'zip' : 'hem';
}

/** Make up a rival's mind while there is still time to pick a lane. */
export function planZip(race, kart, brain) {
  const { track } = race;
  for (const zip of race.zips) {
    const ahead = (zip.lane.entryS - kart.s + track.length) % track.length;
    if (kart.route >= 0 || ahead > 80 || ahead < 6) continue;
    if (race.karts.length > 1 || !kart.zipPlan) kart.zipPlan = chooseRoute(race, kart, zip, brain);
  }
}
