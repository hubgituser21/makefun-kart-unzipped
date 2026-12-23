// Turns a garment outline into a drivable ribbon: evenly spaced samples with tangent, height, curve
// and racing line, for the hem and for every zip lane that branches off it.

const lerp = (a, b, t) => a + (b - a) * t;

/** Centripetal Catmull-Rom through the points, returned as a dense polyline. */
function smoothPath(points, closed) {
  const out = [];
  const n = points.length;
  const get = (i) => (closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))]);
  const spans = closed ? n : n - 1;
  for (let i = 0; i < spans; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const k = (a, b) => Math.max(1e-3, Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1])));
    const d1 = k(p0, p1), d2 = k(p1, p2), d3 = k(p2, p3);
    for (let j = 0; j < 24; j++) {
      const t = j / 24, t2 = t * t, t3 = t2 * t;
      const point = [0, 1].map((a) => {
        const m1 = i === 0 && !closed ? p2[a] - p1[a] : d2 * ((p1[a] - p0[a]) / d1 - (p2[a] - p0[a]) / (d1 + d2) + (p2[a] - p1[a]) / d2);
        const m2 = i === spans - 1 && !closed ? p2[a] - p1[a] : d2 * ((p2[a] - p1[a]) / d2 - (p3[a] - p1[a]) / (d2 + d3) + (p3[a] - p2[a]) / d3);
        return (2 * t3 - 3 * t2 + 1) * p1[a] + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2[a] + (t3 - t2) * m2;
      });
      out.push(point);
    }
  }
  if (!closed) out.push(points[n - 1].slice());
  return out;
}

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

  /** The fast line: slide each point sideways within the ribbon until the path bends as little as it can. */
  findRacingLine(margin) {
    const hop = 4, m = Math.floor(this.count / hop), room = this.halfWidth - margin;
    const o = new Float64Array(m);
    const px = (k) => { const i = this.index(k * hop), v = o[this.closed ? (k + m) % m : Math.max(0, Math.min(m - 1, k))]; return [this.x[i] - this.tz[i] * v, this.z[i] + this.tx[i] * v]; };
    for (let pass = 0; pass < 420; pass++) {
      for (let k = this.closed ? 0 : 1; k < m - (this.closed ? 0 : 1); k++) {
        const i = this.index(k * hop), [x, z] = px(k);
        const [a, b, c, d] = [px(k - 1), px(k + 1), px(k - 2), px(k + 2)];
        const wantX = (4 * (a[0] + b[0]) - c[0] - d[0]) / 6, wantZ = (4 * (a[1] + b[1]) - c[1] - d[1]) / 6;
        const push = -(wantX - x) * this.tz[i] + (wantZ - z) * this.tx[i];
        o[k] = Math.max(-room, Math.min(room, o[k] + push * 0.7));
      }
    }
    for (let i = 0; i < this.count; i++) {
      const k = Math.floor(i / hop), t = (i % hop) / hop;
      const a = o[Math.min(k, m - 1)], b = o[this.closed ? (k + 1) % m : Math.min(k + 1, m - 1)];
      this.line[i] = lerp(a, b, t);
    }
  }
}

/** The rolling table under everything: soft hills, before the ribbon presses them flat. */
export function rollingHeight(def, x, z) {
  let y = 0;
  for (const [hx, hz, r, h] of def.hills) {
    const d = ((x - hx * def.scale) ** 2 + (z - hz * def.scale) ** 2) / (r * def.scale) ** 2;
    y += h * Math.exp(-d * 1.6);
  }
  return y;
}

/** For each sample of a lane, how far past the fork it counts as on the hem: the hem's own distance while the two run
 * side by side, and an even share of the detour in between. */
function matchLaneToHem(hem, ribbon, entryS, span) {
  const n = ribbon.count, out = new Float64Array(n), beside = 11;
  const past = (i) => { const at = hem.project(ribbon.x[i], ribbon.z[i], null); return Math.abs(at.d) < beside ? (at.s - entryS + hem.length * 1.5) % hem.length - hem.length / 2 : null; };
  let a = 0, b = n - 1;
  for (let i = 0, p; i < n && (p = past(i)) !== null && p < span / 2; i++) { out[i] = Math.max(p, i ? out[i - 1] : 0); a = i; }
  for (let i = n - 1, p; i > a && (p = past(i)) !== null; i--) { p = p < 0 ? p + hem.length : p; if (p < span / 2) break; out[i] = i < n - 1 ? Math.min(p, out[i + 1]) : span; b = i; }
  for (let i = a + 1; i < b; i++) out[i] = out[a] + ((out[b] - out[a]) * (i - a)) / (b - a);
  return out;
}

/** Everything the race needs to know about one track. */
export function buildTrack(def) {
  const hem = new Ribbon(def.hem, { closed: true, halfWidth: def.halfWidth, scale: def.scale });
  const lay = (ribbon) => {
    for (let i = 0; i < ribbon.count; i++) ribbon.y[i] = rollingHeight(def, ribbon.x[i], ribbon.z[i]);
  };
  lay(hem);
  hem.findRacingLine(2.0);
  const zips = def.zips.map((z, index) => {
    const ribbon = new Ribbon(z.lane, { closed: false, halfWidth: 5.2, scale: def.scale });
    lay(ribbon);
    ribbon.findRacingLine(2.4);
    const entryS = hem.project(ribbon.x[0], ribbon.z[0]).s;
    const last = ribbon.count - 1;
    const exitS = hem.project(ribbon.x[last], ribbon.z[last]).s;
    const span = (exitS - entryS + hem.length) % hem.length;
    const gateS = ribbon.length * z.gate;
    return { index, ribbon, entryS, exitS, span, gateS, hookS: gateS - 46, onHem: matchLaneToHem(hem, ribbon, entryS, span) };
  });
  return { def, hem, zips, length: hem.length, halfWidth: def.halfWidth, shoulder: 2.0 };
}
