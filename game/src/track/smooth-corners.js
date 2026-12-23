// Rounds a garment outline off, so the ribbon runs through every point of it without a kink.

/** Centripetal Catmull-Rom through the points, returned as a dense polyline. */
export function smoothPath(points, closed) {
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
