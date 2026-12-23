// Everything loose on the ribbon: chalk lies there, a button bounces off both hems, a needle sews its way to its target.
import { hitKart } from './one-hit-one-spin.js';

/** Move everything thrown or dropped, and settle what it touches. */
export function stepLooseItems(race, dt) {
  const { track, karts, events } = race;
  for (const it of race.loose) {
    it.age += dt;
    it.life -= dt;
    if (it.type !== 'chalk') {
      const ribbon = it.route < 0 ? track.hem : track.zips[it.route].ribbon;
      if (it.type === 'needle') steerNeedle(race, it, ribbon, dt);
      it.x += Math.cos(it.course) * it.speed * dt;
      it.z += Math.sin(it.course) * it.speed * dt;
      const place = ribbon.project(it.x, it.z, it.sample, 8);
      it.sample = place.i;
      it.y = ribbon.at(place.s).y;
      const limit = ribbon.halfWidth - it.r * 0.6, over = Math.abs(place.d) - limit;
      if (it.type === 'button' && over > 0) {
        const c = ribbon.at(place.s), side = Math.sign(place.d), nx = c.tz * side, nz = -c.tx * side;
        const vx = Math.cos(it.course), vz = Math.sin(it.course), into = -(vx * nx + vz * nz);
        it.x += nx * over;
        it.z += nz * over;
        if (into > 0) { it.course = Math.atan2(vz + nz * into * 2, vx + nx * into * 2); it.bounces++; events.push({ type: 'bounce', x: it.x, y: it.y, z: it.z }); }
      }
      if (!ribbon.closed && place.s >= ribbon.length - 1) { it.route = -1; it.sample = track.hem.project(it.x, it.z).i; }
    }
    for (const k of karts) {
      if (k.finished || (k === it.owner && it.age < 0.5)) continue;
      if (Math.hypot(k.x - it.x, k.z - it.z) > it.r + 1.1) continue;
      if (k.iron > 0) { it.life = 0; break; }
      if (k.spin || k.guard > 0) continue;
      const spun = hitKart(k, it.type, it.owner, events);
      if (spun) events.push({ type: 'hit', kart: k, by: it.owner, item: it.type, x: it.x, y: it.y, z: it.z });
      it.life = 0;
      break;
    }
  }
  race.loose = race.loose.filter((it) => it.life > 0);
}

/** A needle sews along the ribbon, then turns for its target once it is close. */
function steerNeedle(race, it, ribbon, dt) {
  const { target } = it;
  const near = Math.hypot(target.x - it.x, target.z - it.z);
  let ax = target.x, az = target.z;
  if (near > 22) { const c = ribbon.at((it.sample + 9) * ribbon.step); ax = c.x; az = c.z; }
  let turn = Math.atan2(az - it.z, ax - it.x) - it.course;
  turn = Math.atan2(Math.sin(turn), Math.cos(turn));
  it.course += Math.max(-7 * dt, Math.min(7 * dt, turn));
  if (target.finished || target.progress < it.owner.progress - 40) it.life = 0;
}
