// The game's own alphabet: every letter is one thick strip of felt with a running stitch down its middle.
// Glyphs are strokes on a grid 6 units tall; L is a line through points, A an arc (cx, cy, rx, ry, from, to).

const L = (...p) => { const out = []; for (let i = 0; i < p.length; i += 2) out.push([p[i], p[i + 1]]); return out; };
const A = (cx, cy, rx, ry, from, to) => { const n = Math.max(4, Math.ceil(Math.abs(to - from) / 15)); return Array.from({ length: n + 1 }, (_, i) => { const a = ((from + ((to - from) * i) / n) * Math.PI) / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; }); };
const dot = (x, y) => L(x, y, x + 0.02, y);

const GLYPHS = {
  A: [4.2, L(0, 0, 2.1, 6, 4.2, 0), L(0.8, 2.1, 3.4, 2.1)],
  B: [3.8, [...L(0, 3.1, 0, 6, 2, 6), ...A(2, 4.55, 1.4, 1.45, 90, -90), ...L(0, 3.1)], [...L(0, 3.1, 2.2, 3.1), ...A(2.2, 1.55, 1.6, 1.55, 90, -90), ...L(0, 0, 0, 3.1)]],
  C: [3.9, A(2.2, 3, 2.2, 3, 48, 312)],
  D: [4.2, [...L(0, 0, 0, 6, 1.5, 6), ...A(1.5, 3, 2.7, 3, 90, -90), ...L(0, 0)]],
  E: [3.4, L(3.4, 6, 0, 6, 0, 0, 3.4, 0), L(0, 3.1, 2.8, 3.1)],
  F: [3.4, L(3.4, 6, 0, 6, 0, 0), L(0, 3.1, 2.8, 3.1)],
  G: [4.3, [...A(2.2, 3, 2.2, 3, 50, 325), ...L(4.3, 2.8, 2.5, 2.8)]],
  H: [4, L(0, 0, 0, 6), L(4, 0, 4, 6), L(0, 3.1, 4, 3.1)],
  I: [0, L(0, 0, 0, 6)],
  J: [3, [...L(3, 6, 3, 1.7), ...A(1.5, 1.7, 1.5, 1.7, 0, -160)]],
  K: [3.9, L(0, 0, 0, 6), L(3.7, 6, 0, 2.6), L(1.3, 3.8, 3.9, 0)],
  L: [3.2, L(0, 6, 0, 0, 3.2, 0)],
  M: [4.8, L(0, 0, 0, 6, 2.4, 2.4, 4.8, 6, 4.8, 0)],
  N: [4, L(0, 0, 0, 6, 4, 0, 4, 6)],
  O: [4.6, A(2.3, 3, 2.3, 3, 90, 450)],
  P: [3.7, [...L(0, 0, 0, 6, 2.1, 6), ...A(2.1, 4.4, 1.6, 1.6, 90, -90), ...L(0, 2.8)]],
  Q: [4.6, A(2.3, 3, 2.3, 3, 90, 450), L(2.8, 1.6, 4.5, -0.2)],
  R: [3.9, [...L(0, 0, 0, 6, 2.1, 6), ...A(2.1, 4.4, 1.6, 1.6, 90, -90), ...L(0, 2.8)], L(1.9, 2.8, 3.9, 0)],
  S: [3.8, [...A(2, 4.5, 1.8, 1.5, 35, 270), ...A(2, 1.5, 1.85, 1.5, 90, -145)]],
  T: [4, L(0, 6, 4, 6), L(2, 6, 2, 0)],
  U: [4, [...L(0, 6, 0, 2), ...A(2, 2, 2, 2, 180, 360), ...L(4, 6)]],
  V: [4.2, L(0, 6, 2.1, 0, 4.2, 6)],
  W: [5.8, L(0, 6, 1.4, 0, 2.9, 4.4, 4.4, 0, 5.8, 6)],
  X: [4, L(0, 0, 4, 6), L(0, 6, 4, 0)],
  Y: [4, L(0, 6, 2, 3, 4, 6), L(2, 3, 2, 0)],
  Z: [3.9, L(0, 6, 3.9, 6, 0, 0, 3.9, 0)],
  0: [4, A(2, 3, 2, 3, 90, 450)],
  1: [1.7, L(0, 4.7, 1.6, 6, 1.6, 0)],
  2: [3.9, [...A(1.9, 4.3, 1.8, 1.7, 165, -35), ...L(0.1, 0, 3.9, 0)]],
  3: [3.7, [...A(1.8, 4.5, 1.7, 1.5, 150, -90), ...A(1.8, 1.55, 1.95, 1.55, 90, -150)]],
  4: [4.1, L(3, 0, 3, 6, 0, 1.7, 4.1, 1.7)],
  5: [3.8, [...L(3.5, 6, 0.6, 6, 0.3, 3.2), ...A(1.8, 1.95, 2, 1.95, 125, -145)]],
  6: [3.9, [...L(3, 6), ...A(2, 1.9, 1.95, 1.9, 155, 515)]],
  7: [3.8, L(0, 6, 3.8, 6, 1.3, 0)],
  8: [3.9, A(2, 4.55, 1.6, 1.45, -90, 270), A(2, 1.6, 1.95, 1.55, 90, 450)],
  9: [3.9, [...L(0.9, 0), ...A(1.95, 4.1, 1.95, 1.9, -25, 335)]],
  '.': [0, dot(0, 0)], ',': [0.4, L(0.4, 0.1, 0, -1)], ':': [0, dot(0, 0.9), dot(0, 3.7)],
  '/': [2.6, L(0, -0.3, 2.6, 6.3)], '-': [2, L(0, 2.9, 2, 2.9)], '+': [3, L(0, 3, 3, 3), L(1.5, 1.5, 1.5, 4.5)],
  '!': [0, L(0, 6, 0, 2.1), dot(0, 0)], '?': [3.3, [...A(1.7, 4.4, 1.6, 1.6, 160, -60), ...L(1.7, 1.9)], dot(1.7, 0)],
  "'": [0, L(0, 6, 0, 4.7)], '>': [2, L(0, 1, 2, 3, 0, 5)], '<': [2, L(2, 1, 0, 3, 2, 5)],
};
const GAP = 1.95, SPACE = 2.3;

function lay(text) {
  let x = 0;
  const strokes = [];
  for (const ch of String(text).toUpperCase()) {
    const glyph = GLYPHS[ch];
    if (!glyph) { x += SPACE; continue; }
    for (const s of glyph.slice(1)) strokes.push(s.map(([a, b]) => [a + x, b]));
    x += glyph[0] + GAP;
  }
  return { strokes, width: Math.max(0, x - GAP) };
}

/** Width in pixels of text set at a cap height, felt edge included. */
export function measureText(text, size) { return (lay(text).width + 1.5) * (size / 6); }

/** Write text with its baseline at y. Bigger sizes get their stitches; small ones stay plain and legible. */
export function writeText(pen, text, x, y, size, { color = '#fff4e0', edge = '#2a1f33', thread = null, align = 'left', weight = 1.25, rim = 0.75 } = {}) {
  const { strokes, width } = lay(text), k = size / 6;
  const left = x - (align === 'center' ? width / 2 : align === 'right' ? width : 0) * k;
  const trace = (dy) => { pen.beginPath(); for (const s of strokes) s.forEach(([a, b], i) => pen[i ? 'lineTo' : 'moveTo'](left + a * k, y + dy - b * k)); };
  pen.save();
  pen.lineCap = pen.lineJoin = 'round';
  if (edge) { trace(size * 0.07); pen.strokeStyle = edge; pen.lineWidth = (weight + rim * 1.9) * k; pen.stroke(); }
  trace(0);
  pen.strokeStyle = color;
  pen.lineWidth = weight * k;
  pen.stroke();
  if (thread && size >= 30) {
    pen.strokeStyle = thread;
    pen.lineWidth = Math.max(1.4, weight * k * 0.17);
    pen.setLineDash([size * 0.12, size * 0.1]);
    pen.stroke();
  }
  pen.restore();
  return width * k;
}

/** The same letters as raised cord on a model, for signs. Letters face +z and are centred on the origin. */
export function sewLetters(maker, text, size, radius) {
  const { strokes, width } = lay(text), k = size / 6;
  for (const s of strokes) maker.tube(s.map(([a, b]) => [(a - width / 2) * k, (b - 3) * k, 0]), radius, 8);
}
