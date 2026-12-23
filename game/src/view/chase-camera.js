// The cameras: a low chase view that swings wide in a drift, a sweep along the grid, and a finish-line view.

const ease = (t) => t * t * (3 - 2 * t);
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class ChaseCamera {
  constructor() { this.course = null; this.fov = 0.95; this.shake = 0; this.y = 0; this.back = 1; }

  jolt(amount) { this.shake = Math.max(this.shake, amount); }

  /** Follow a kart, stepping back when a zip fills the view. Set `back` to look behind. */
  follow(kart, dt, time, { back = false, zipNear = false } = {}) {
    if (this.course === null) { this.course = kart.course; this.y = kart.y; }
    const want = kart.course + (kart.drift ? kart.slide * 0.28 : 0);
    this.course += wrap(want - this.course) * Math.min(1, dt * 6.5);
    this.y += (kart.y - this.y) * Math.min(1, dt * 9);
    const quick = kart.boost > 0 || kart.iron > 0 || kart.reel || kart.shutting;
    this.fov += ((quick ? 1.1 : 0.94) - this.fov) * Math.min(1, dt * 5);
    this.back += ((zipNear ? 1.36 : 1) - this.back) * Math.min(1, dt * 2.6);
    this.shake = Math.max(0, this.shake - dt * 1.8);
    const a = this.course + (back ? Math.PI : 0), c = Math.cos(a), s = Math.sin(a), far = 8.4 * this.back, j = this.shake * 0.35;
    return {
      eye: [kart.x - c * far + Math.sin(time * 71) * j, this.y + 4.7 * this.back + Math.sin(time * 83) * j, kart.z - s * far],
      target: [kart.x + c * 8, this.y + 0.9 + (this.back - 1) * 3.2, kart.z + s * 8],
      fov: this.fov,
    };
  }
}

/** Before the start: sweep from the front of the grid round to behind the player. */
export function sweepGrid(track, player, clock, countdown) {
  const t = Math.max(0, Math.min(1, 1 + clock / countdown)), swing = ease(Math.max(0, Math.min(1, (t - 0.52) / 0.42)));
  const front = track.hem.at(5.4), row = track.hem.at(-6.5);
  const from = { eye: [front.x, front.y + 4.7, front.z], target: [row.x, row.y + 2.45, row.z] };
  const c = Math.cos(player.course), s = Math.sin(player.course);
  const to = { eye: [player.x - c * 8.4, player.y + 4.7, player.z - s * 8.4], target: [player.x + c * 8, player.y + 1.5, player.z + s * 8] };
  const blend = (a, b) => a.map((v, i) => v + (b[i] - v) * swing);
  const eye = blend(from.eye, to.eye), side = Math.sin(swing * Math.PI) * 11;
  return { eye: [eye[0] - s * side, eye[1] + Math.sin(swing * Math.PI) * 5, eye[2] + c * side], target: blend(from.target, to.target), fov: 0.94 };
}

/** After the flag: circle the kart that finished, starting from the front. */
export function circleWinner(kart, since) {
  const a = kart.heading + 0.34 + since * 0.22, r = 8.9;
  return { eye: [kart.x + Math.cos(a) * r, kart.y + 1.7, kart.z + Math.sin(a) * r], target: [kart.x, kart.y + 3.5 - Math.min(1, since * 0.5) * 1.6, kart.z], fov: 0.98 };
}
