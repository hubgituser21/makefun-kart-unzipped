// The race moves in fixed steps and the screen refreshes when it likes. This shows the karts part of the way between
// their last two steps, so motion is even at any refresh rate, and then puts them back.
const angle = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;

export const whereKartsAre = (karts) => karts.map((k) => [k.x, k.y, k.z, k.heading, k.course, k.spinAngle]);

/** Move every kart to share t of the way from where it was; one that has jumped too far to follow stays where it is. */
export function blendKarts(karts, before, t) {
  if (before?.length !== karts.length) return;
  karts.forEach((k, i) => {
    const b = before[i];
    if (Math.hypot(k.x - b[0], k.z - b[2]) >= 4) return;
    Object.assign(k, { x: b[0] + (k.x - b[0]) * t, y: b[1] + (k.y - b[1]) * t, z: b[2] + (k.z - b[2]) * t, heading: angle(b[3], k.heading, t), course: angle(b[4], k.course, t), spinAngle: angle(b[5], k.spinAngle, t) });
  });
}

export function putKartsBack(karts, places) {
  karts.forEach((k, i) => { const [x, y, z, heading, course, spinAngle] = places[i]; Object.assign(k, { x, y, z, heading, course, spinAngle }); });
}
