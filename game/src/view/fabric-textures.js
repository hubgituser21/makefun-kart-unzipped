// Weaves the cloth: tileable height maps for felt, denim, ribbon, satin, brushed metal and twisted thread,
// drawn fibre by fibre, then turned into tone and slope for the shader. No image files anywhere.
import { makeDice } from '../race/seeded-dice.js';

export const FABRIC_SIZE = 512;
const N = FABRIC_SIZE;

function sheet(fill) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = N;
  const pen = canvas.getContext('2d', { willReadFrequently: true });
  pen.fillStyle = fill;
  pen.fillRect(0, 0, N, N);
  return pen;
}

/** Draw a stroke so that it wraps round every edge of the tile. */
function wrapped(pen, x, y, reach, draw) {
  for (const ox of [0, -N, N]) for (const oy of [0, -N, N]) {
    if (x + ox < -reach || x + ox > N + reach || y + oy < -reach || y + oy > N + reach) continue;
    pen.save();
    pen.translate(x + ox, y + oy);
    draw(pen);
    pen.restore();
  }
}

function drawFibres(pen, dice, count, length, width, alpha) {
  pen.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const a = dice.roll() * 7, l = length * dice.between(0.5, 1.3), bend = dice.between(-0.6, 0.6) * l, tone = Math.floor(dice.between(40, 235));
    wrapped(pen, dice.roll() * N, dice.roll() * N, l * 1.5, (p) => {
      p.rotate(a);
      p.strokeStyle = `rgba(${tone},${tone},${tone},${alpha})`;
      p.lineWidth = width * dice.between(0.7, 1.4);
      p.beginPath();
      p.moveTo(-l / 2, 0);
      p.quadraticCurveTo(0, bend, l / 2, 0);
      p.stroke();
    });
  }
}

const WEAVES = {
  felt(pen, dice) { drawFibres(pen, dice, 900, 120, 5, 0.1); drawFibres(pen, dice, 5200, 46, 1.7, 0.42); },
  denim(pen, dice) {
    const step = 16;
    for (let y = -N; y < N * 2; y += step) {
      pen.strokeStyle = 'rgba(20,20,20,.75)';
      pen.lineWidth = 5;
      pen.beginPath(); pen.moveTo(0, y); pen.lineTo(N, y + N); pen.stroke();
      pen.strokeStyle = 'rgba(235,235,235,.55)';
      pen.lineWidth = 4;
      pen.beginPath(); pen.moveTo(0, y + 7); pen.lineTo(N, y + N + 7); pen.stroke();
    }
    drawFibres(pen, dice, 1600, 16, 1.5, 0.5);
  },
  ribbon(pen, dice) {
    for (let y = 0; y < N; y += 32) { const g = pen.createLinearGradient(0, y, 0, y + 32); g.addColorStop(0, '#404040'); g.addColorStop(0.5, '#d0d0d0'); g.addColorStop(1, '#404040'); pen.fillStyle = g; pen.fillRect(0, y, N, 32); }
    for (let x = 0; x < N; x += 8) { pen.fillStyle = `rgba(0,0,0,${0.06 + 0.12 * ((x / 8) % 2)})`; pen.fillRect(x, 0, 3, N); }
    drawFibres(pen, dice, 900, 18, 1.2, 0.3);
  },
  satin(pen, dice) { for (let i = 0; i < 900; i++) { const t = Math.floor(dice.between(90, 170)); pen.fillStyle = `rgba(${t},${t},${t},.2)`; pen.fillRect(0, dice.roll() * N, N, 2); } },
  metal(pen, dice) { for (let i = 0; i < 2600; i++) { const t = Math.floor(dice.between(60, 200)); pen.fillStyle = `rgba(${t},${t},${t},.16)`; const y = dice.roll() * N; pen.fillRect(0, y, N, 1); } },
};

/** Height (0..255) to RGBA: tone, slope x, slope y, height. */
function toFabric(height, strength) {
  const out = new Uint8Array(N * N * 4);
  const at = (x, y) => height[((y + N) % N) * N + ((x + N) % N)];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const o = (y * N + x) * 4;
    out[o] = at(x, y);
    out[o + 1] = Math.max(0, Math.min(255, 128 + (at(x - 1, y) - at(x + 1, y)) * strength));
    out[o + 2] = Math.max(0, Math.min(255, 128 + (at(x, y - 1) - at(x, y + 1)) * strength));
    out[o + 3] = 255;
  }
  return out;
}

/** All layers in shader order: felt, denim, ribbon, satin, metal, thread. */
export function weaveFabrics() {
  const dice = makeDice(20261223);
  return ['felt', 'denim', 'ribbon', 'satin', 'metal', 'thread'].map((name) => {
    let height;
    if (name === 'thread') {
      height = new Uint8Array(N * N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const p = (((x + y * 2) / 128) % 1 + 1) % 1; height[y * N + x] = 255 * Math.sqrt(Math.max(0, 1 - (2 * p - 1) ** 2)); }
    } else {
      const pen = sheet('#808080');
      WEAVES[name](pen, dice);
      const { data } = pen.getImageData(0, 0, N, N);
      height = new Uint8Array(N * N);
      for (let i = 0; i < N * N; i++) height[i] = data[i * 4];
    }
    return toFabric(height, { felt: 0.7, denim: 0.55, ribbon: 0.8, satin: 0.12, metal: 0.1, thread: 1.6 }[name]);
  });
}
