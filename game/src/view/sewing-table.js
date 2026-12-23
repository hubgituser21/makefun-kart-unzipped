// The world around the ribbon: the garment's quilted cloth inside the hem, the cutting mat outside it, and the
// giant haberdashery that lives there: spools, buttons, thimbles, a tape measure, scissors and felt clouds.
import { MeshMaker, QUILT, MAT, FELT, DENIM, THREAD, METAL, ENAMEL, SATIN } from './mesh-maker.js';
import { chain, move, stand, turnX, turnY, turnZ, scale } from './matrices.js';
import { rollingHeight } from '../track/track-ribbon.js';
import { makeDice } from '../race/seeded-dice.js';
import { sewLetters } from '../ui/stitched-lettering.js';

const TAU = Math.PI * 2;
const THREADS = ['#e8402f', '#ffc21f', '#19b7a5', '#f0609a', '#2c6fd6', '#ff8a1f', '#8a4fd0'];
const WOOD = '#d79a55';

/** Distance from a point to the edge of the nearest ribbon, and the height of that ribbon there: the lower one where two meet. */
function nearestRibbon(track, x, z) {
  let gap = Infinity, y = 0;
  for (const ribbon of [track.hem, ...track.zips.map((l) => l.ribbon)]) {
    let best = Infinity, at = 0;
    for (let i = 0; i < ribbon.count; i += 2) { const d = (ribbon.x[i] - x) ** 2 + (ribbon.z[i] - z) ** 2; if (d < best) { best = d; at = i; } }
    const d = Math.sqrt(best) - ribbon.halfWidth;
    if (d >= gap && d > 4) continue;
    const a = ribbon.index(at - 1), b = ribbon.index(at + 1), along = (x - ribbon.x[at]) * ribbon.tx[at] + (z - ribbon.z[at]) * ribbon.tz[at];
    const here = ribbon.y[at] + ((ribbon.y[b] - ribbon.y[a]) / (2 * ribbon.step)) * Math.max(-3, Math.min(3, along));
    y = gap < 4 && d < 4 ? Math.min(y, here) : d < gap ? here : y;
    gap = Math.min(gap, d);
  }
  return { gap, y };
}

function insideHem(track, x, z) {
  const { hem } = track;
  let odd = false;
  for (let i = 0, j = hem.count - 1; i < hem.count; j = i++) if (hem.z[i] > z !== hem.z[j] > z && x < ((hem.x[j] - hem.x[i]) * (z - hem.z[i])) / (hem.z[j] - hem.z[i]) + hem.x[i]) odd = !odd;
  return odd;
}

/** Height of the cloth anywhere: flat under the ribbons, rolling hills away from them. */
export function clothHeight(track, x, z) {
  const near = nearestRibbon(track, x, z), wild = rollingHeight(track.def, x, z);
  const t = Math.max(0, Math.min(1, (near.gap - 4) / 16)), ease = t * t * (3 - 2 * t);
  const away = Math.hypot(x, z), rim = Math.max(0, away - 185) * 0.16;
  return { y: near.y + (wild + 1.6 * ease - near.y) * ease + rim, gap: near.gap };
}

export function spreadCloth(track) {
  const m = new MeshMaker(), { def } = track, half = 330, cells = 176, ids = [];
  for (let j = 0; j <= cells; j++) for (let i = 0; i <= cells; i++) {
    const warp = (t) => { const q = t * 2 - 1; return half * (0.52 * q + 0.48 * q ** 3); };
    const x = warp(i / cells), z = warp(j / cells), e = 0.8;
    const { y, gap } = clothHeight(track, x, z), sink = 0.06 + 0.45 * Math.max(0, Math.min(1, (-0.6 - gap) / 1.5)), inside = insideHem(track, x, z);
    const n = [y - clothHeight(track, x + e, z).y, e, y - clothHeight(track, x, z + e).y];
    m.paint(inside ? def.cloth : def.table, inside ? QUILT : MAT);
    ids.push(m.vertex([x, y - sink, z], n, [x, z]));
  }
  const w = cells + 1;
  for (let j = 0; j < cells; j++) for (let i = 0; i < cells; i++) { const a = ids[j * w + i], b = ids[(j + 1) * w + i]; m.triangle(a, b, a + 1); m.triangle(a + 1, b, b + 1); }
  return m;
}

export function buildSpool(m, r, h, color) {
  m.paint(WOOD, FELT).turn([[0, 0], [r, 0], [r * 1.02, h * 0.03], [r, h * 0.08], [r * 0.7, h * 0.13], [r * 0.62, h * 0.14]], 30);
  m.within(move(0, h * 0.86, 0), (k) => k.turn([[r * 0.62, 0], [r * 0.7, h * 0.01], [r, h * 0.06], [r * 1.02, h * 0.11], [r, h * 0.14], [r * 0.22, h * 0.14], [r * 0.2, h * 0.1], [0, h * 0.1]], 30));
  const turns = 7, path = [];
  for (let i = 0; i <= turns * 2; i++) path.push([r * (0.86 + 0.045 * (i % 2)), h * (0.13 + (0.74 * i) / (turns * 2))]);
  m.paint(color, THREAD).turn(path, 30, true);
}

function thimble(m, r, h, color) {
  m.paint(color, METAL).turn([[r * 1.06, 0], [r * 1.1, h * 0.05], [r * 1.04, h * 0.1], [r, h * 0.12], [r * 0.82, h * 0.82], [r * 0.6, h * 0.97], [0, h]], 32, true);
  m.paint('#7d869c', METAL);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 16; i++) { const a = ((i + (j % 2) / 2) / 16) * TAU, t = 0.24 + j * 0.105, q = r * (1.03 - t * 0.255); m.within(move(Math.cos(a) * q, h * t, Math.sin(a) * q), (k) => k.ball(r * 0.06, r * 0.06, r * 0.06, 6, 4)); }
}

function pincushion(m, r, dice) {
  m.paint('#e8402f', SATIN).within(move(0, r * 0.62, 0), (k) => k.surface(56, 18, (u, v) => { const a = u * TAU, b = (v - 0.5) * Math.PI, q = Math.cos(b) * (0.94 + 0.1 * Math.abs(Math.cos(a * 4))); return [Math.cos(a) * q * r, Math.sin(b) * r * 0.68, Math.sin(a) * q * r]; }, { out: [0, 0, 0] }));
  m.paint('#2fb457', FELT).within(chain(move(0, r * 1.27, 0), turnX(Math.PI / 2)), (k) => k.cutout(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU, q = (i % 2 ? 0.24 : 0.62) * r; return [Math.cos(a) * q, Math.sin(a) * q]; }), r * 0.08, r * 0.02));
  for (let i = 0; i < 9; i++) {
    const a = dice.roll() * TAU, b = dice.between(0.35, 1.0), d = [Math.cos(a) * Math.cos(b), Math.sin(b) * 0.75 + 0.6, Math.sin(a) * Math.cos(b)], tip = d.map((v, k) => v * r * (k === 1 ? 1.0 : 1.0) + (k === 1 ? r * 0.75 : d[k] * r * 0.5));
    m.paint('#e6ebf3', METAL).rod([d[0] * r * 0.7, d[1] * r * 0.8, d[2] * r * 0.7], tip, r * 0.025, 6);
    m.paint(dice.pick(THREADS), ENAMEL).within(move(...tip), (k) => k.ball(r * 0.13, r * 0.13, r * 0.13, 14, 9));
  }
}

function foldedCloth(m, w, dice) {
  let y = 0;
  for (let i = 0; i < 4; i++) {
    const h = w * dice.between(0.16, 0.22), color = dice.pick(['#e8402f', '#2c6fd6', '#f7ead0', '#19b7a5', '#f0609a']);
    m.paint(color, i % 2 ? DENIM : FELT).within(chain(move(0, y + h / 2, 0), turnY(dice.between(-0.12, 0.12)), turnX(Math.PI / 2)), (k) => k.within(turnX(-Math.PI / 2), (q) => q.cutout([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2 + h * 0.3, 0], [w / 2, h / 2], [-w / 2, h / 2], [-w / 2 - h * 0.12, 0]], w * 0.8, h * 0.24)));
    y += h * 0.96;
  }
}

function pencil(m, l, color) {
  m.within(chain(move(0, l * 0.045, l / 2), turnX(-Math.PI / 2)), (k) => {
    k.paint('#f58ea6', FELT).turn([[0, -l * 0.05], [l * 0.045, -l * 0.045], [l * 0.045, 0]], 12);
    k.paint(color, ENAMEL).turn([[l * 0.045, 0], [l * 0.045, l * 0.8]], 6);
    k.paint('#f3cf9f', FELT).turn([[l * 0.045, l * 0.8], [l * 0.014, l * 0.93]], 12);
    k.paint(color, ENAMEL).turn([[l * 0.014, l * 0.93], [0, l * 0.98]], 12);
  });
}

/** Scatter the haberdashery where there is room for it, biggest first, clear of the ribbons and of the places taken. */
export function scatterHaberdashery(track, seed, taken = []) {
  const m = new MeshMaker(), dice = makeDice(seed);
  const besideHem = (radius, near, far) => {
    const at = track.hem.at(dice.roll() * track.length), d = (track.halfWidth + radius + dice.between(near, far)) * (dice.roll() < 0.62 ? 1 : -1);
    return [at.x - at.tz * d, at.z + at.tx * d];
  };
  const behindGrid = () => {
    const at = track.hem.at(0), back = dice.between(34, 135), d = dice.between(-0.75, 0.75) * (back + 12);
    return [at.x - at.tx * back - at.tz * d, at.z - at.tz * back + at.tx * d];
  };
  const place = (radius, near, far, draw, spot = besideHem) => {
    for (let tries = 0; tries < 60; tries++) {
      const [x, z] = spot(radius, near, far);
      const { y, gap } = clothHeight(track, x, z);
      if (gap < radius + near || taken.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + radius + 1.5)) continue;
      if (track.zips.some((l) => { const g = l.ribbon.at(l.gateS); return Math.hypot(g.x - x, g.z - z) < (radius < 2 ? 7 : 24) + radius; })) continue;
      taken.push({ x, z, r: radius });
      m.within(chain(move(x, y - 0.3, z), turnY(dice.roll() * TAU)), draw);
      return;
    }
  };
  for (let i = 0; i < 9; i++) { const r = dice.between(5.5, 8.5), h = r * dice.between(2.2, 3.1), c = THREADS[i % THREADS.length]; place(r, 7, 40, (k) => buildSpool(k, r, h, c)); }
  for (let i = 0; i < 4; i++) { const r = dice.between(7, 10); place(r, 6, 34, (k) => pincushion(k, r, dice)); }
  for (let i = 0; i < 4; i++) { const r = dice.between(4.5, 6.5); place(r, 6, 26, (k) => thimble(k, r, r * 2.1, i % 2 ? '#ffc531' : '#e4e9f2')); }
  for (let i = 0; i < 5; i++) { const w = dice.between(13, 19); place(w * 0.66, 6, 34, (k) => foldedCloth(k, w, dice)); }
  for (let i = 0; i < 7; i++) { const l = dice.between(20, 30), c = THREADS[(i + 2) % 7]; place(l * 0.42, 4, 24, (k) => k.within(move(0, 0.3, 0), (q) => pencil(q, l, c))); }
  for (let i = 0; i < 46; i++) {
    const village = i < 18, r = village ? dice.between(4.5, 7.5) : dice.between(5, 9), c = THREADS[(i * 4) % 7], kind = i % 5, w = r * 2.1;
    place(kind === 2 ? w * 0.66 : r, village ? 4 : 24, 105, (k) => (kind === 0 || kind === 3 ? buildSpool(k, r * 0.8, r * 2.1, c) : kind === 1 ? pincushion(k, r, dice) : kind === 2 ? foldedCloth(k, w, dice) : k.within(chain(move(0, r * 0.8, 0), turnX(1.2)), (q) => q.button(r, r * 0.28, c, '#fff4e0'))), village ? behindGrid : besideHem);
  }
  for (let i = 0; i < 14; i++) { const r = dice.between(2.2, 4.4), c = THREADS[i % 7]; place(r, 3, 18, (k) => { for (let j = 0; j < 1 + (i % 4); j++) k.within(chain(move(dice.between(-0.5, 0.5), 0.3 + j * r * 0.3, dice.between(-0.5, 0.5)), turnY(j)), (q) => q.button(r, r * 0.3, THREADS[(i + j * 2) % 7], '#fff4e0', j % 2 ? 2 : 4)); }); }
  for (let i = 0; i < 16; i++) { const r = dice.between(2.2, 4), c = THREADS[(i * 3) % 7]; place(r * 0.8, 2.6, 10, (k) => k.within(chain(move(0, r * 0.82, 0), turnX(1.25)), (q) => q.button(r, r * 0.28, c, '#fff4e0', i % 2 ? 2 : 4))); }
  for (let i = 0; i < 90; i++) { const r = dice.between(0.9, 1.9), c = THREADS[(i * 5) % 7]; place(r, 2.4, 14, (k) => k.within(move(0, 0.25, 0), (q) => q.button(r, r * 0.34, c, '#fff4e0', i % 2 ? 2 : 4))); }
  return m;
}

/** Quilted hills, spools and bolts of cloth standing all round the horizon. */
export function raiseHorizon(track, seed) {
  const m = new MeshMaker(), dice = makeDice(seed + 5), n = 26;
  for (let i = 0; i < n; i++) {
    const a = ((i + dice.between(-0.3, 0.3)) / n) * TAU, far = dice.between(265, 330), x = Math.cos(a) * far, z = Math.sin(a) * far, kind = i % 4;
    m.within(chain(move(x, 8, z), turnY(-a + Math.PI / 2)), (k) => {
      if (kind === 0) buildSpool(k, dice.between(14, 19), dice.between(44, 66), THREADS[i % 7]);
      else if (kind === 2) pincushion(k, dice.between(26, 34), dice);
      else k.paint(track.def.patches[i % 4], QUILT).ball(dice.between(46, 70), dice.between(26, 44), dice.between(30, 44), 28, 14);
    });
  }
  return m;
}

/** Felt clouds and a button sun, hung on threads. */
export function hangClouds(track, seed) {
  const m = new MeshMaker(), dice = makeDice(seed + 9);
  for (let i = 0; i < 15; i++) {
    const a = ((i + dice.between(-0.25, 0.25)) / 15) * TAU, far = dice.between(190, 270), y = dice.between(58, 96), w = dice.between(17, 27);
    const puffs = [[-0.9, 0, 0.42], [-0.45, 0.32, 0.5], [0.1, 0.45, 0.6], [0.62, 0.2, 0.46], [0.98, -0.02, 0.36]], outline = [];
    for (let k = 0; k <= 60; k++) { const x = 1.3 - (k / 60) * 2.6; let top = -0.3; for (const [px, py, pr] of puffs) if (Math.abs(x - px) < pr) top = Math.max(top, py + Math.sqrt(pr * pr - (x - px) ** 2)); outline.push([x * w * 0.5, top * w * 0.5]); }
    outline.push([-1.3 * w * 0.5, -0.34 * w * 0.5], [1.3 * w * 0.5, -0.34 * w * 0.5]);
    m.within(chain(move(Math.cos(a) * far, y, Math.sin(a) * far), turnY(-a - Math.PI / 2)), (k) => {
      k.uvScale = 0.3;
      k.paint('#fffaf0', FELT).cutout(outline, 2.4, 0.7);
      k.paint('#f58ea6', THREAD).stitches(outline.slice(2, 59).map(([x, y2]) => [x * 0.9, y2 * 0.86 - 0.2, 1.3]), { dash: 1.5, gap: 1.0, r: 0.16, seg: 5 });
      k.uvScale = 1;
    });
  }
  return m;
}

/** The start gate: a sewing machine astride the ribbon. The needle bar is a separate mesh, so it can drop. */
export function buildSewingMachine() {
  const m = new MeshMaker(), needle = new MeshMaker(), RED = '#e8402f', CREAM = '#fff4e0';
  m.uvScale = 0.4;
  m.paint(RED, ENAMEL).within(chain(move(11.6, 6.2, 0)), (k) => k.cutout([[-2.2, -7], [2.4, -7], [2.6, 5.4], [1.8, 6.8], [-2.2, 6.8]], 5.2, 0.7));
  m.within(move(0.6, 12.6, 0), (k) => k.cutout([[-12.4, -1.9], [-11.2, -2.8], [-7.4, -2.6], [-6.4, -1.6], [11.5, -1.6], [13.4, 0], [13.2, 2.4], [-11.6, 2.4], [-12.6, 1.4]], 4.8, 0.7));
  m.paint(CREAM, ENAMEL).within(move(2.2, 12.7, 0), (k) => k.cutout([[-7.6, -1.05], [7.6, -1.05], [7.9, 0], [7.6, 1.35], [-7.6, 1.35], [-7.9, 0]], 5.3, 0.16));
  m.paint('#dfe5ee', METAL).within(chain(move(14.1, 11.6, 0), turnZ(-Math.PI / 2)), (k) => k.turn([[0, 0], [2.5, 0], [2.7, 0.3], [2.7, 0.9], [2.4, 1.2], [1.2, 1.2], [1, 0.8], [0, 0.8]], 34, true));
  m.within(move(5.5, 15, 0), (k) => buildSpool(k, 1.7, 4.2, '#19b7a5'));
  m.within(move(9.5, 15, 0), (k) => buildSpool(k, 1.7, 4.2, '#ffc21f'));
  m.paint(CREAM, ENAMEL).within(chain(move(-10.4, 5.4, 0)), (k) => k.cutout([[-1.1, -6.4], [1.1, -6.4], [1.1, 5.2], [-1.1, 5.2]], 3.4, 0.4));
  m.paint('#ffc21f', ENAMEL);
  for (const y of [3, 6.5]) m.within(chain(move(11.6, y, 2.7), turnX(Math.PI / 2)), (k) => k.button(1.15, 0.5, '#ffc21f', '#2a1f33'));
  needle.paint('#dfe5ee', METAL).rod([0, 3, 0], [0, -0.4, 0], 0.5, 14);
  needle.within(move(0, -1.1, 0), (k) => k.block(1.5, 1.6, 1.5, 0.2));
  needle.rod([0, -1.6, 0], [0, -4.6, 0], 0.2, 10);
  needle.within(chain(move(0, -5.8, 0)), (k) => k.turn([[0, 0], [0.2, 1.25]], 10));
  return { frame: m, needle };
}

/** Rolls down from the machine's arm once anyone starts the last lap. Hangs from y = 0. */
export function buildFinishBanner() {
  const m = new MeshMaker(), w = 16.4, h = 3.5;
  m.paint('#fffaf0', FELT).within(move(-0.6, -h / 2, 0), (k) => k.cutout([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], 0.24, 0.06));
  const cell = h / 4;
  for (const face of [1, -1]) {
    m.paint('#2a1f33', FELT);
    for (const s of [-1, 1]) for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) if ((r + c) % 2) m.within(move(-0.6 + s * (w / 2 - cell * (c + 0.5)), -cell * (r + 0.5), 0.13 * face), (k) => k.cutout([[-cell / 2, -cell / 2], [cell / 2, -cell / 2], [cell / 2, cell / 2], [-cell / 2, cell / 2]], 0.07, 0.02));
    m.paint('#e8402f', THREAD).within(chain(move(-0.6, -h / 2, 0.2 * face), turnY(face > 0 ? 0 : Math.PI)), (k) => sewLetters(k, 'FINISH', 2.0, 0.26));
  }
  return m;
}

/** Bunting from pole to pole along both sides of the start straight. */
export function hangBunting(track) {
  const m = new MeshMaker(), { hem } = track;
  let c = 0;
  for (const s of [-1, 1]) for (let q = -34; q < 40; q += 18.5) {
    const ends = [q, q + 18.5].map((d) => { const at = hem.at(d), off = s * (hem.halfWidth + 4.4); return [at.x - at.tz * off, at.y + 7.2, at.z + at.tx * off]; });
    m.paint(WOOD, FELT).rod([ends[0][0], ends[0][1] - 9, ends[0][2]], [ends[0][0], ends[0][1] + 0.4, ends[0][2]], 0.24, 10);
    m.paint(THREADS[c % 7], ENAMEL).within(move(ends[0][0], ends[0][1] + 0.8, ends[0][2]), (k) => k.ball(0.62, 0.62, 0.62, 14, 9));
    const spot = (t) => ends[0].map((v, a) => v + (ends[1][a] - v) * t - (a === 1 ? Math.sin(t * Math.PI) * 1.5 : 0));
    m.paint('#fff4e0', THREAD).tube(Array.from({ length: 13 }, (_, i) => spot(i / 12)), 0.07, 5);
    const face = Math.atan2(ends[1][2] - ends[0][2], ends[1][0] - ends[0][0]);
    for (let i = 0; i < 8; i++) m.paint(THREADS[c++ % 7], FELT).within(chain(move(...spot((i + 0.5) / 8)), turnY(-face)), (k) => k.cutout([[-0.85, -0.05], [0, -1.75], [0.85, -0.05]], 0.12, 0.04));
  }
  return m;
}
