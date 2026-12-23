// A drivable ribbon: evenly spaced samples with tangent, height, curve and racing line.
import { smoothPath } from './smooth-corners.js';

const lerp = (a, b, t) => a + (b - a) * t;

export class Ribbon {
  constructor(points, { closed, halfWidth, scale }) {
    this.closed = closed;
    this.halfWidth = halfWidth;
    const path = smoothPath(points.map(([x, z]) => [x * scale, z * scale]), closed);
    if (closed) path.push(path[0]);
    const run = [0];
    for (let i = 1; i < path.length; i++) run.push(run[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
    this.length = run[run.length - 1];
    this.count = Math.round(this.length) + (closed ? 0 : 1);
    this.step = this.length / (closed ? this.count : this.count - 1);
    for (const key of ['x', 'z', 'y', 'tx', 'tz', 'curve', 'line']) this[key] = new Float64Array(this.count);
    for (let i = 0, j = 0; i < this.count; i++) {
      const want = Math.min(i * this.step, this.length);
      while (j < run.length - 2 && run[j + 1] < want) j++;
      const t = (want - run[j]) / Math.max(1e-9, run[j + 1] - run[j]);
      this.x[i] = lerp(path[j][0], path[j + 1][0], t);
      this.z[i] = lerp(path[j][1], path[j + 1][1], t);
    }
    this.relax(closed ? 10 : 4);
    this.measureTangents();
  }

  index(i) {
    return this.closed ? ((i % this.count) + this.count) % this.count : Math.max(0, Math.min(this.count - 1, i));
  }

  /** A few smoothing passes, so no corner is tighter than a kart can turn. */
  relax(passes) {
    for (let p = 0; p < passes; p++) {
      const x = this.x.slice(), z = this.z.slice();
      for (let i = this.closed ? 0 : 1; i < this.count - (this.closed ? 0 : 1); i++) {
        const a = this.index(i - 3), b = this.index(i + 3);
        this.x[i] = x[i] * 0.6 + (x[a] + x[b]) * 0.2;
        this.z[i] = z[i] * 0.6 + (z[a] + z[b]) * 0.2;
      }
    }
  }

  measureTangents() {
    for (let i = 0; i < this.count; i++) {
      const a = this.index(i - 1), b = this.index(i + 1);
      const dx = this.x[b] - this.x[a], dz = this.z[b] - this.z[a], d = Math.hypot(dx, dz) || 1;
      this.tx[i] = dx / d;
      this.tz[i] = dz / d;
    }
    for (let i = 0; i < this.count; i++) {
      const a = this.index(i - 3), b = this.index(i + 3);
      const turn = this.tx[a] * this.tz[b] - this.tz[a] * this.tx[b];
      this.curve[i] = Math.asin(Math.max(-1, Math.min(1, turn))) / (6 * this.step);
    }
  }

  /** Position, tangent, height, curve and racing line at distance s. Right of travel is (-tz, tx). */
  at(s, out = {}) {
    const f = this.closed ? (((s / this.step) % this.count) + this.count) % this.count : Math.max(0, Math.min(this.count - 1.0001, s / this.step));
    const i = Math.floor(f), j = this.index(i + 1), t = f - i;
    for (const key of ['x', 'z', 'y', 'tx', 'tz', 'curve', 'line']) out[key] = lerp(this[key][i], this[key][j], t);
    return out;
  }

  /** Nearest place on the ribbon to (x, z), searching near sample `hint`, or everywhere when it is null. */
  project(x, z, hint = null, reach = 14) {
    let best = -1, bestD = Infinity;
    const from = hint === null ? 0 : hint - reach, to = hint === null ? this.count - 1 : hint + reach;
    for (let k = from; k <= to; k++) {
      if (!this.closed && (k < 0 || k >= this.count)) continue;
      const i = this.index(k), d = (this.x[i] - x) ** 2 + (this.z[i] - z) ** 2;
      if (d < bestD) { bestD = d; best = i; }
    }
    if (best < 0) best = this.index(hint);
    const dx = x - this.x[best], dz = z - this.z[best];
    let s = best * this.step + dx * this.tx[best] + dz * this.tz[best];
    if (this.closed) s = ((s % this.length) + this.length) % this.length;
    return { i: best, s, d: -dx * this.tz[best] + dz * this.tx[best] };
  }
}
