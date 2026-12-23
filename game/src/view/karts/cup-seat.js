// The padded cup most of the drivers sit in, and the outlines it shares with the rest of a kart.
import { turnX } from '../matrices.js';

export const TAU = Math.PI * 2;
export const ellipse = (rx, ry, n = 28, from = 0, to = TAU) => Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [Math.cos(a) * rx, Math.sin(a) * ry]; });
export const ringPath = (rx, rz, y, n = 30) => ellipse(rx, rz, n).slice(0, n).map(([x, z]) => [x, y, z]);
export const lying = turnX(Math.PI / 2);

/** An open cup with a thick rim, high at the back: the seat of most karts. */
export function cup(m, rx, rz, low, high, back, thick = 0.13) {
  const top = (a) => high + back * Math.max(0, Math.sin(a)) ** 1.5;
  const wall = (k, flare) => (u, v) => { const a = u * TAU, r = k * (1 + flare * Math.sin(v * Math.PI)); return [Math.cos(a) * rx * r, low + (top(a) - low) * v, Math.sin(a) * rz * r]; };
  m.surface(36, 8, wall(1, 0.05), { out: [0, low, 0] });
  m.surface(36, 4, wall(1 - thick, 0.02));
  return Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * TAU; return [Math.cos(a) * rx * (1 - thick / 2), top(a), Math.sin(a) * rz * (1 - thick / 2)]; });
}
