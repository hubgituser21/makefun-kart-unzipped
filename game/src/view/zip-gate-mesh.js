// The giant zip: a denim bolster across the lane whose two flaps peel apart as the slider climbs,
// brass teeth along both edges, a chrome slider and the red cord that a kart tows it by.
import { MeshMaker, DENIM, METAL, THREAD, FELT, ENAMEL } from './mesh-maker.js';
import { chain, move, turnX, turnY, turnZ, scale, stand, transform } from './matrices.js';

const TALL = 15.4, WIDE = 20, DEEP = 1.9, MOUTH = 6.3, PITCH = 1.44, TOOTH = 1.36, TAPE = 1.5;
const LOW = 1.9, HIGH = 12.2;
const TOOTH_ROWS = Math.floor((TALL - 1.5) / PITCH);

const smooth = (t) => t * t * (3 - 2 * t);
/** How high the slider sits for an openness of 0 to 1. */
export const sliderHeight = (open) => LOW + (HIGH - LOW) * smooth(open);
/** Half the width of the opening at a height. */
function mouthAt(y, open) {
  const top = sliderHeight(open) - 0.7;
  if (y >= top) return 0;
  return MOUTH * Math.min(1, smooth(open) * 1.15) * (1 - (Math.max(0, y) / top) ** 2.1) ** 0.72;
}
const shoulderAt = (y) => WIDE * (1 - Math.min(1, Math.max(0, y) / TALL) ** 2.7) ** (1 / 2.7);

/** A point on one flap: side is -1 or 1, u runs from the teeth outwards, v up the wall, face is 1 front, -1 back. */
function flapPoint(side, u, v, face, open) {
  const y = v * TALL, inner = mouthAt(y, open), outer = Math.max(inner + 0.01, shoulderAt(y));
  const x = inner + (outer - inner) * u, gone = x - inner;
  const round = Math.max(x / WIDE, y / TALL), puff = DEEP * Math.sqrt(Math.max(0, 1 - round ** 5));
  const curl = open * 1.5 * Math.exp(-gone / 1.7) * Math.min(1, inner / 2);
  const folds = open * 0.55 * Math.sin(gone * 1.15 + y * 0.42) * Math.exp(-gone / 8) * Math.min(1, gone / 2) * (1 - round);
  return [x * side, y - 1.2 * (1 - v), face * puff * (0.55 + 0.45 * Math.min(1, gone / 1.5)) + curl + folds];
}

function sewFlaps(m, open, cloth) {
  const nu = 22, nv = 26;
  for (const side of [-1, 1]) {
    m.paint(cloth, DENIM);
    const wide = (u) => (TAPE / 14) + u * (1 - TAPE / 14);
    m.surface(nu, nv, (u, v) => flapPoint(side, wide(u), v * 0.998, 1, open), { uv: (u, v) => [side * u * 20, v * 17] });
    m.surface(nu, nv, (u, v) => flapPoint(side, u, v * 0.998, -1, open), { uv: (u, v) => [u * 20, v * 17] });
    m.paint('#1d2450', THREAD);
    m.surface(3, nv, (u, v) => flapPoint(side, wide(0) * u, v * 0.998, 1, open), { uv: (u, v) => [u * 0.4, v * 17] });
    m.surface(2, nv, (u, v) => { const a = flapPoint(side, 0, v * 0.998, 1, open), b = flapPoint(side, 0, v * 0.998, -1, open); return a.map((p, i) => p + (b[i] - p) * u); }, { uv: (u, v) => [u * 0.4, v * 17] });
    m.paint('#ff9a2b', THREAD);
    for (const off of [0.028, 0.062]) {
      const line = Array.from({ length: 40 }, (_, i) => { const p = flapPoint(side, wide(off), (i / 39) * 0.9, 1, open); return [p[0], p[1], p[2] + 0.06]; });
      m.stitches(line, { dash: 0.62, gap: 0.3, r: 0.085, seg: 5 });
    }
    const hem = Array.from({ length: 40 }, (_, i) => { const p = flapPoint(side, 0.93, (i / 39) * 0.97, 1, open); return [p[0], p[1], p[2] + 0.1]; });
    m.stitches(hem, { dash: 0.62, gap: 0.3, r: 0.085, seg: 5 });
  }
}

function buildTooth() {
  const m = new MeshMaker();
  m.paint('#ffd23c', METAL);
  m.cutout([[-1.05, -0.2], [0.2, -0.27], [0.66, -0.36], [0.88, -0.18], [0.88, 0.18], [0.66, 0.36], [0.2, 0.27], [-1.05, 0.2]], 1.15, 0.12);
  return m;
}

function buildSlider() {
  const m = new MeshMaker();
  m.uvScale = 0.6;
  const shield = [[-1.0, -2.0], [1.0, -2.0], [1.35, -1.2], [1.6, 0.6], [2.0, 1.55], [1.75, 2.15], [0.75, 2.2], [0, 1.45], [-0.75, 2.2], [-1.75, 2.15], [-2.0, 1.55], [-1.6, 0.6], [-1.35, -1.2]].map(([x, y]) => [x, -y]);
  m.paint('#d0d9e8', METAL).within(move(0, 0, 1.35), (k) => k.cutout(shield, 0.75, 0.24));
  m.within(move(0, 0, -1.35), (k) => k.cutout(shield, 0.6, 0.2));
  m.within(move(0, 0.6, 0), (k) => k.cutout([[-0.45, -0.7], [0.45, -0.7], [0.3, 0.8], [-0.3, 0.8]], 2.6, 0.1));
  m.paint('#7f8ba3', METAL).within(move(0, -0.1, 1.76), (k) => k.cutout(shield.map(([x, y]) => [x * 0.66, y * 0.66]), 0.12, 0.05));
  m.paint('#d5dce8', METAL).tube([[0, 1.35, 1.7], [0, 1.15, 2.55], [0, 0.3, 2.8], [0, -0.7, 2.6], [0, -1.05, 1.75]], 0.3, 12);
  return m;
}

function buildTab() {
  const m = new MeshMaker();
  m.uvScale = 0.6;
  const n = 26, outer = [], plate = [[-0.55, 0.2], [0.55, 0.2], [0.78, -0.6], [1.0, -2.6]];
  for (let i = 0; i <= n / 2; i++) { const a = -(i / (n / 2)) * Math.PI; outer.push([Math.cos(a) * 1.05, -3.4 + Math.sin(a) * 1.05]); }
  m.paint('#ffc531', METAL).cutout([plate[1], plate[2], plate[3], ...outer, [-1.0, -2.6], [-0.78, -0.6], plate[0]].reverse(), 0.42, 0.13);
  m.paint('#e8402f', ENAMEL).within(move(0, -1.35, 0), (k) => k.cutout([[-0.42, -0.95], [0.42, -0.95], [0.34, 0.85], [-0.34, 0.85]], 0.56, 0.06));
  m.paint('#2a1f33', FELT).within(chain(move(0, -3.4, 0), scale(1, 1, 0.52)), (k) => k.ball(0.5, 0.5, 0.5, 18, 10));
  return m;
}

/** The handle lying on the satin where the lane starts: drive over it and you are the one who pulls. */
function buildHandle() {
  const m = new MeshMaker();
  m.paint('#e8402f', ENAMEL).within(chain(move(0, 0.34, 0)), (k) => k.tube(Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * Math.PI * 2; return [Math.cos(a) * 1.9, 0, Math.sin(a) * 1.25]; }), 0.32, 12, { closed: true }));
  m.paint('#fff4e0', THREAD);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; m.within(chain(move(Math.cos(a) * 1.9, 0.34, Math.sin(a) * 1.25), turnY(-a)), (k) => k.tube(Array.from({ length: 12 }, (_, j) => { const b = (j / 12) * Math.PI * 2; return [Math.cos(b) * 0.35, Math.sin(b) * 0.35, 0]; }), 0.08, 6, { closed: true })); }
  return m;
}

/** Trim that never moves: rivets, the leather patch on the shoulder. */
function buildTrim() {
  const m = new MeshMaker();
  m.within(chain(move(0, TALL - 1.35, DEEP * 0.75), turnX(Math.PI / 2)), (k) => k.button(1.15, 0.5, '#ffc531', '#fff4e0', 4, METAL));
  for (const s of [-1, 1]) {
    const q = flapPoint(s, 0.6, 0.36, 1, 0), pocket = [[-2.9, 2.6], [-2.7, -1.7], [0, -3.3], [2.7, -1.7], [2.9, 2.6]];
    m.within(chain(move(q[0], q[1], q[2] + 0.12), turnY(s * 0.1), turnX(-0.05)), (k) => {
      k.paint('#4a86dd', DENIM).cutout(pocket, 0.36, 0.12);
      k.within(move(0, 2.2, 0.12), (j) => j.cutout([[-3.0, -0.5], [3.0, -0.5], [3.05, 0.55], [-3.05, 0.55]], 0.36, 0.1));
      k.paint('#ff9a2b', THREAD).stitches(pocket.map(([x, y]) => [x * 0.86, y * 0.86 - 0.05, 0.24]), { dash: 0.55, gap: 0.3, r: 0.09 });
      k.stitches([[-2.2, 0.2, 0.24], [0, -1.1, 0.24], [2.2, 0.2, 0.24]], { dash: 0.55, gap: 0.3, r: 0.09 });
      k.stitches([[-2.8, 1.95, 0.36], [2.8, 1.95, 0.36]], { dash: 0.55, gap: 0.3, r: 0.09 });
    });
    const p = flapPoint(s, 0.66, 0.68, 1, 0);
    m.within(chain(move(p[0], p[1], p[2] + 0.05), turnY(s * 0.12), turnZ(-s * 0.1), turnX(Math.PI / 2)), (k) => k.button(s < 0 ? 1.35 : 1.2, 0.5, s < 0 ? '#e8402f' : '#19b7a5', '#fff4e0'));
  }
  return m;
}

export class ZipGate {
  constructor(stage, lane, cloth) {
    this.stage = stage;
    this.lane = lane;
    this.cloth = cloth;
    const at = lane.ribbon.at(lane.gateS), hook = lane.ribbon.at(lane.hookS);
    this.matrix = stand(at.x, at.y, at.z, Math.atan2(at.tz, at.tx));
    this.handleAt = [hook.x, hook.y, hook.z, Math.atan2(hook.tz, hook.tx)];
    this.flaps = stage.upload(this.sew(0), true);
    this.cord = stage.upload(new MeshMaker().paint('#e8402f', THREAD).rod([0, 0, 0], [0, 1, 0], 0.1), true);
    this.teeth = stage.uploadCrowd(buildTooth(), TOOTH_ROWS * 2);
    this.slider = stage.upload(buildSlider());
    this.tab = stage.upload(buildTab());
    this.handle = stage.upload(buildHandle());
    this.trim = stage.upload(buildTrim());
    this.shown = -1;
    this.swing = 0;
  }

  sew(open) { const m = new MeshMaker(); m.uvScale = 1; sewFlaps(m, open, this.cloth); return m; }

  placeTeeth(open) {
    const floats = new Float32Array(TOOTH_ROWS * 24), heading = Math.atan2(-this.matrix[10], -this.matrix[8]);
    let k = 0;
    for (let row = 0; row < TOOTH_ROWS; row++) for (const side of [-1, 1]) {
      const y = 0.35 + (row + (side > 0 ? 0.5 : 0)) * PITCH, v = Math.min(0.97, (y + 1.2) / (TALL + 1.2));
      const p = flapPoint(side, 0, v, 1, open), q = flapPoint(side, 0, Math.min(0.99, v + 0.02), 1, open);
      const tilt = Math.atan2(q[0] - p[0], q[1] - p[1]), inward = open > 0 && mouthAt(p[1], open) > 0.05 ? 0.2 : 0.34;
      const w = transform(this.matrix, [p[0] - side * (inward - 0.62) * TOOTH, p[1], p[2] + 0.34]);
      const a = side < 0 ? -tilt : Math.PI - tilt, b = -heading - Math.PI / 2;
      const qz = [0, 0, Math.sin(a / 2), Math.cos(a / 2)], qy = [0, Math.sin(b / 2), 0, Math.cos(b / 2)];
      floats.set([w[0], w[1], w[2], TOOTH, qy[3] * qz[0] + qy[1] * qz[2], qy[1] * qz[3], qy[3] * qz[2], qy[3] * qz[3], 1, 0.8, 0.16, 1], k++ * 12);
    }
    this.stage.fillCrowd(this.teeth, floats, k);
  }

  /** Follow the zip's state and hand back the parts to draw. `from` is where a towing kart holds the cord. */
  parts(zip, from, time) {
    if (Math.abs(zip.open - this.shown) > 1e-4) {
      this.stage.replace(this.flaps, this.sew(zip.open));
      this.placeTeeth(zip.open);
      this.shown = zip.open;
    }
    const y = sliderHeight(zip.open), lean = from ? 0.95 : 0.12 + 0.05 * Math.sin(time * 2.2);
    this.swing += (lean - this.swing) * 0.18;
    const depth = DEEP + 0.55 + 0.5 * zip.open;
    const slider = chain(this.matrix, move(0, y, depth - 1.2), scale(1.28)), tab = chain(slider, move(0, -0.2, 2.75), turnX(-this.swing));
    const end = transform(tab, [0, -3.4, 0]), [hx, hy, hz, heading] = this.handleAt;
    const hold = from ?? [hx, hy + 0.35, hz], sag = from ? 0.35 : 3.2;
    const m = new MeshMaker();
    m.uvScale = 1.6;
    m.paint('#e8402f', THREAD).tube(Array.from({ length: 25 }, (_, i) => { const t = i / 24; return [0, 1, 2].map((a) => hold[a] + (end[a] - hold[a]) * t - (a === 1 ? Math.sin(t * Math.PI) * sag * (from ? 1 : 1 - t * 0.6) : 0)).map((v, a) => (a === 1 && !from ? Math.max(v, hy + 0.2 + (end[1] - hy) * Math.max(0, t - 0.8) * 5) : v)); }), 0.17, 8);
    this.stage.replace(this.cord, m);
    const list = [{ mesh: this.flaps, matrix: this.matrix }, { mesh: this.teeth }, { mesh: this.slider, matrix: slider }, { mesh: this.tab, matrix: tab }, { mesh: this.trim, matrix: this.matrix }, { mesh: this.cord }];
    if (!from) list.push({ mesh: this.handle, matrix: stand(hx, hy, hz, heading) });
    return list;
  }
}
