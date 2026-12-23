// How hard the rivals try. Each level sets their pace and how much they wait for a player they have left behind,
// or press one who has got away, so a first race is a race and the top level is not.

export const LEVELS = [
  { name: 'SLOW STITCH', skill: 0.84, pace: 0.8, wait: 0.1 },
  { name: 'TOP STITCH', skill: 0.95, pace: 0.85, wait: 0.09 },
  { name: 'LOCK STITCH', skill: 1.04, pace: 0.95, wait: 0.05 },
];
export const FULL_PACE = { skill: 1, pace: 1, wait: 0 };
const FAR = 70;

/** Set every rival's effort, a share of top speed, from how far ahead of the player it is. */
export function paceRivals(race) {
  const { level, player } = race;
  for (const kart of race.karts) {
    if (kart === player) continue;
    const lead = player && !player.finished ? Math.max(-0.7, Math.min(1, (kart.progress - player.progress) / FAR)) : 0;
    kart.effort = level.pace * (1 - level.wait * lead);
  }
}
