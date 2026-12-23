// When a shutting zip stops a kart, the camera swings out beside it for as long as the kart spins, so that the
// kart and the teeth that stopped it are both in view. It is back behind the kart before the kart can drive again.
import { SPIN_TIME } from '../race/one-hit-one-spin.js';

const SWING = 0.27, BACK = 15.8, ASIDE = 6.8, UP = 3.8, FOV = 0.9;
const ease = (t) => t * t * (3 - 2 * t);
const sides = new WeakMap(); // which way each spin's camera went, so that a nudge cannot throw it across the lane

/** `ahead` is how many seconds the picture is ahead of the last race step: below 0 between two steps. */
export function swingOut(view, race, kart, ahead = 0) {
  const { spin } = kart;
  if (spin?.cause !== 'zip' || kart.route < 0) return view;
  if (!sides.has(spin)) sides.set(spin, kart.d < 0 ? -1 : 1);
  const { lane } = race.zips[kart.route], gate = lane.ribbon.at(lane.gateS), side = sides.get(spin);
  const t = spin.t + ahead, far = ease(Math.max(0, Math.min(1, t / SWING, (SPIN_TIME - t) / SWING)));
  const beside = (back, aside, up) => [gate.x - gate.tx * back - gate.tz * aside * side, gate.y + up, gate.z - gate.tz * back + gate.tx * aside * side];
  const blend = (a, b) => a.map((v, i) => v + (b[i] - v) * far);
  return { eye: blend(view.eye, beside(BACK, ASIDE, UP)), target: blend(view.target, beside(0, 0, 3.6)), fov: view.fov + (FOV - view.fov) * far };
}
