// The pins along both hems: the edge of the track, and what it costs to hit it.
import { dropDrift } from './longer-drift-longer-boost.js';

export const PIN_ROOM = 2.0;

/** Bounce off the pins: hand back the sideways speed and lose a little pace. */
export function holdInsidePins(kart, place, limit, events) {
  const over = Math.abs(kart.d) - limit;
  if (over <= 0) return;
  const side = Math.sign(kart.d), nx = place.tz * side, nz = -place.tx * side;
  kart.x += nx * over;
  kart.z += nz * over;
  kart.d = side * limit;
  const vx = Math.cos(kart.course), vz = Math.sin(kart.course);
  const into = -(vx * nx + vz * nz);
  if (into <= 0) return;
  const outX = vx + nx * into * 1.25, outZ = vz + nz * into * 1.25;
  kart.course = Math.atan2(outZ, outX);
  if (into > 0.12) {
    if (into * kart.speed > 9) events.push({ type: 'pins', kart, force: into * kart.speed });
    if (into > 0.35) dropDrift(kart);
  }
  kart.speed *= 1 - Math.min(0.5, into * 0.55);
}
