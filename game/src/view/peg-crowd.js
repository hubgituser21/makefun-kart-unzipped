// The crowd: wooden clothes pegs in felt jumpers and bobble hats, stood along the start, both sides of every zip
// and here and there round the hem. They hop, and hop higher when a kart comes by.
import { MeshMaker, FELT, THREAD, ENAMEL } from './mesh-maker.js';
import { move } from './matrices.js';
import { clothHeight } from './scenery/quilted-cloth-ground.js';
import { onAnotherRibbon } from './track-mesh.js';
import { PIN_ROOM } from '../race/bounce-off-the-pins.js';
import { makeDice } from '../race/seeded-dice.js';

const MOST = 520, ROWS = [1.9, 3.4, 4.9], GAP = 1.6, FAR = 170;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const JUMPERS = ['#e8402f', '#ffc21f', '#19b7a5', '#f0609a', '#2c6fd6', '#ff8a1f', '#fff4e0'].map(rgb);
const WOODS = ['#e2ab68', '#d79a55', '#c98a48', '#efc384'].map(rgb), INK = rgb('#2a1f33');

/** One peg in four parts, so each part can take its own colour: wood, jumper, hat and face. It looks along -z. */
function whittlePeg() {
  const wood = new MeshMaker(), jumper = new MeshMaker(), hat = new MeshMaker(), face = new MeshMaker();
  wood.paint('#ffffff', FELT).within(move(0, 2.72, 0), (m) => m.ball(0.56, 0.58, 0.54, 14, 9));
  for (const s of [-1, 1]) wood.tube([[0.27 * s, -0.3, 0], [0.25 * s, 0.6, 0], [0.18 * s, 1.3, 0]], (t) => 0.2 + 0.03 * Math.sin(t * 3), 8);
  jumper.paint('#ffffff', THREAD).turn([[0.5, 1.0], [0.56, 1.12], [0.55, 1.5], [0.46, 2.1], [0.3, 2.3]], 14, true);
  for (const s of [-1, 1]) jumper.tube([[0.36 * s, 2.0, 0], [0.8 * s, 2.25, -0.08], [1.02 * s, 2.95, -0.14]], 0.15, 7);
  hat.paint('#ffffff', FELT).turn([[0.6, 2.86], [0.63, 2.98], [0.54, 3.2], [0.3, 3.4], [0, 3.46]], 14, true);
  hat.within(move(0, 3.6, 0), (m) => m.ball(0.22, 0.22, 0.22, 9, 6));
  for (const s of [-1, 1]) face.paint('#ffffff', ENAMEL).within(move(0.2 * s, 2.72, -0.5), (m) => m.ball(0.09, 0.12, 0.07, 8, 6));
  face.tube([[-0.17, 2.52, -0.52], [0, 2.45, -0.55], [0.17, 2.52, -0.52]], 0.035, 5);
  return [wood, jumper, hat, face];
}

/** Where the crowd stands: runs of places beside a ribbon, two or three deep. */
function chooseStands(track) {
  const { hem, zips } = track, runs = [];
  for (const s of [-1, 1]) {
    runs.push({ ribbon: hem, from: -26, to: 46, side: s, rows: 3, watch: 7 });
    for (const lane of zips) runs.push({ ribbon: lane.ribbon, from: lane.hookS - 14, to: lane.gateS - 5, side: s, rows: 3 }, { ribbon: lane.ribbon, from: lane.gateS + 6, to: lane.gateS + 26, side: s, rows: 2 });
  }
  for (let s = 80; s < track.length - 40; s += 62) runs.push({ ribbon: hem, from: s, to: s + 22, side: (s / 62) % 2 < 1 ? 1 : -1, rows: 2 });
  return runs;
}

export class PegCrowd {
  constructor(stage, track, seed) {
    this.stage = stage;
    this.meshes = whittlePeg().map((m) => stage.uploadCrowd(m, MOST));
    this.floats = new Float32Array(MOST * 12);
    this.pegs = [];
    const dice = makeDice(seed + 21);
    for (const { ribbon, from, to, side, rows, watch } of chooseStands(track)) {
      for (let row = 0; row < rows; row++) for (let s = from + row * GAP * 0.5; s < to; s += GAP) {
        const at = ribbon.at(s + dice.between(-0.3, 0.3)), d = side * (ribbon.halfWidth + PIN_ROOM + ROWS[row] + dice.between(-0.25, 0.25));
        const x = at.x - at.tz * d, z = at.z + at.tx * d;
        if (this.pegs.length >= MOST || dice.roll() < 0.12 || Math.abs(at.curve) > 0.032 || onAnotherRibbon(track, null, x, z, PIN_ROOM + 1.2)) continue;
        const see = ribbon.at(watch ?? s - 9), look = Math.atan2(see.z - z, see.x - x);
        this.pegs.push({ x, y: clothHeight(track, x, z).y, z, look, size: dice.between(0.7, 0.9), beat: dice.roll() * 6.3, quick: dice.between(6.5, 9), hop: 0.2, wood: dice.pick(WOODS), jumper: dice.pick(JUMPERS), hat: dice.pick(JUMPERS) });
      }
    }
  }

  /** Places already taken, for whatever else is put on the table. */
  get spots() { return this.pegs.map((p) => ({ x: p.x, z: p.z, r: 1 })); }

  /** The pegs near enough to the eye to be worth drawing, shrinking away at the edge of sight. */
  parts(karts, time, eye) {
    const colors = ['wood', 'jumper', 'hat'], f = this.floats, seen = [];
    for (const p of this.pegs) {
      p.show = Math.min(1, (FAR - Math.hypot(p.x - eye[0], p.z - eye[2])) / 25);
      if (p.show <= 0) continue;
      seen.push(p);
      let near = 40;
      for (const k of karts) near = Math.min(near, Math.hypot(k.x - p.x, k.z - p.z));
      p.hop += ((near < 26 ? 1.15 : 0.28) - p.hop) * 0.08;
    }
    this.meshes.forEach((mesh, part) => {
      seen.forEach((p, i) => {
        const beat = Math.sin(time * p.quick + p.beat), up = Math.max(0, beat) * p.hop, b = (-p.look - Math.PI / 2 + 0.2 * Math.sin(time * 3 + p.beat)) / 2, c = part < 3 ? p[colors[part]] : INK;
        f.set([p.x, p.y + up + 0.15, p.z, p.size * p.show, 0, Math.sin(b), 0, Math.cos(b), c[0], c[1], c[2], 1 + 0.1 * beat * Math.min(1, p.hop)], i * 12);
      });
      this.stage.fillCrowd(mesh, f, seen.length);
    });
    return this.meshes.map((mesh) => ({ mesh }));
  }

  drop() { for (const mesh of this.meshes) this.stage.drop(mesh); }
}
