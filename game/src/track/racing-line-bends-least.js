// Finds the fast way round: wide in, clip the inside, wide out. The chalk dashes show it and the rivals drive it.

const lerp = (a, b, t) => a + (b - a) * t;

/** The fast line: slide each point sideways within the ribbon until the path bends as little as it can. */
export function findRacingLine(ribbon, margin) {
  const hop = 4, m = Math.floor(ribbon.count / hop), room = ribbon.halfWidth - margin;
  const o = new Float64Array(m);
  const px = (k) => { const i = ribbon.index(k * hop), v = o[ribbon.closed ? (k + m) % m : Math.max(0, Math.min(m - 1, k))]; return [ribbon.x[i] - ribbon.tz[i] * v, ribbon.z[i] + ribbon.tx[i] * v]; };
  for (let pass = 0; pass < 420; pass++) {
    for (let k = ribbon.closed ? 0 : 1; k < m - (ribbon.closed ? 0 : 1); k++) {
      const i = ribbon.index(k * hop), [x, z] = px(k);
      const [a, b, c, d] = [px(k - 1), px(k + 1), px(k - 2), px(k + 2)];
      const wantX = (4 * (a[0] + b[0]) - c[0] - d[0]) / 6, wantZ = (4 * (a[1] + b[1]) - c[1] - d[1]) / 6;
      const push = -(wantX - x) * ribbon.tz[i] + (wantZ - z) * ribbon.tx[i];
      o[k] = Math.max(-room, Math.min(room, o[k] + push * 0.7));
    }
  }
  for (let i = 0; i < ribbon.count; i++) {
    const k = Math.floor(i / hop), t = (i % hop) / hop;
    const a = o[Math.min(k, m - 1)], b = o[ribbon.closed ? (k + 1) % m : Math.min(k + 1, m - 1)];
    ribbon.line[i] = lerp(a, b, t);
  }
}
