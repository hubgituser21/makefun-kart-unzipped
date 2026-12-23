// Karts are padded: they nudge each other aside. Only a hot steam iron turns a nudge into a spin.
import { hitKart } from './one-hit-one-spin.js';

const REACH = 2.3;

export function bumpKarts(karts, events) {
  for (let i = 0; i < karts.length; i++) {
    for (let j = i + 1; j < karts.length; j++) {
      const a = karts[i], b = karts[j];
      const dx = b.x - a.x, dz = b.z - a.z, gap = Math.hypot(dx, dz);
      if (gap >= REACH || gap < 1e-6) continue;
      const nx = dx / gap, nz = dz / gap, over = (REACH - gap) / 2;
      a.x -= nx * over; a.z -= nz * over;
      b.x += nx * over; b.z += nz * over;
      const closing = (Math.cos(a.course) * a.speed - Math.cos(b.course) * b.speed) * nx + (Math.sin(a.course) * a.speed - Math.sin(b.course) * b.speed) * nz;
      const shove = 2.2 + Math.max(0, closing) * 0.35;
      a.pushX -= nx * shove; a.pushZ -= nz * shove;
      b.pushX += nx * shove; b.pushZ += nz * shove;
      if (closing > 5) events.push({ type: 'bump', kart: a, other: b, force: closing });
      if (a.iron > 0 && b.iron <= 0) hitKart(b, 'iron', a, events);
      if (b.iron > 0 && a.iron <= 0) hitKart(a, 'iron', b, events);
    }
  }
}
