// Sews the ribbon you race on: navy grosgrain with thick white piping and stitches at both hems, satin zip
// lanes, a row of dressmaking pins with a thread strung between them, the chalked racing line and the start line.
import { MeshMaker, RIBBON, SATIN, THREAD, FELT, METAL, ENAMEL, CHALK } from './mesh-maker.js';
import { chain, move, stand, turnX, turnY } from './matrices.js';
import { PIN_ROOM } from '../race/bounce-off-the-pins.js';

const ROAD = '#2b2f63', PIPING = '#fffaf0', SATIN_LANE = '#ffbf1f';
const HEADS = ['#e8402f', '#ffc21f', '#19b7a5', '#f0609a', '#fff4e0'];

const side = (ribbon, i, d, lift = 0) => [ribbon.x[i] - ribbon.tz[i] * d, ribbon.y[i] + lift, ribbon.z[i] + ribbon.tx[i] * d];

/** True where a point lies on some other ribbon of the track, so edges are not sewn across a fork. */
export function onAnotherRibbon(track, own, x, z, room) {
  for (const ribbon of [track.hem, ...track.zips.map((z) => z.ribbon)]) {
    if (ribbon === own) continue;
    const at = ribbon.project(x, z, null);
    if (Math.abs(at.d) < ribbon.halfWidth + room && (ribbon.closed || (at.s > -1 && at.s < ribbon.length + 1 && Math.hypot(x - ribbon.x[at.i], z - ribbon.z[at.i]) < ribbon.halfWidth + room + 1))) return true;
  }
  return false;
}

function layRibbon(m, ribbon, color, material, lift) {
  const rows = [], n = ribbon.closed ? ribbon.count + 1 : ribbon.count, w = ribbon.halfWidth;
  m.paint(color, material);
  const cols = [-w, -w * 0.94, -w * 0.5, 0, w * 0.5, w * 0.94, w];
  for (let k = 0; k < n; k++) {
    const i = ribbon.index(k), slope = ribbon.y[ribbon.index(i + 1)] - ribbon.y[ribbon.index(i - 1)], nx = -ribbon.tx[i] * slope / 2, nz = -ribbon.tz[i] * slope / 2;
    rows.push(cols.map((d, c) => m.vertex(side(ribbon, i, d, lift + (c === 0 || c === 6 ? -0.05 : 0)), [nx, 1, nz], [d, k * ribbon.step])));
  }
  for (let k = 0; k < n - 1; k++) for (let c = 0; c < cols.length - 1; c++) { m.triangle(rows[k][c], rows[k][c + 1], rows[k + 1][c]); m.triangle(rows[k][c + 1], rows[k + 1][c + 1], rows[k + 1][c]); }
}

/** Runs of samples along one edge that are not covered by another ribbon. */
function openRuns(track, ribbon, d, room, every = 1) {
  const runs = [];
  let run = [];
  const n = ribbon.closed ? ribbon.count + 1 : ribbon.count;
  for (let k = 0; k < n; k += every) {
    const i = ribbon.index(k), p = side(ribbon, i, d);
    if (onAnotherRibbon(track, ribbon, p[0], p[2], room)) { if (run.length > 1) runs.push(run); run = []; } else run.push(i);
  }
  if (run.length > 1) runs.push(run);
  return runs;
}

export function sewTrack(track) {
  const m = new MeshMaker(), { hem } = track;
  layRibbon(m, hem, ROAD, RIBBON, 0.05);
  track.zips.forEach((z) => layRibbon(m, z.ribbon, SATIN_LANE, SATIN, 0.085));
  for (const ribbon of [hem, ...track.zips.map((z) => z.ribbon)]) {
    const lane = ribbon !== hem, w = ribbon.halfWidth;
    for (const s of [-1, 1]) {
      for (const run of openRuns(track, ribbon, s * w, lane ? 0.1 : -0.4)) {
        m.paint(PIPING, FELT).tube(run.map((i) => side(ribbon, i, s * (w - 0.08), 0.1)), 0.36, 8);
        m.paint(lane ? '#e8402f' : PIPING, THREAD).stitches(run.map((i) => side(ribbon, i, s * (w - 1.05), 0.12)), { dash: 1.15, gap: 0.75, r: 0.13, seg: 5 });
      }
    }
  }
  sewStartLine(m, track);
  chalkRacingLine(m, track);
  return m;
}

function sewStartLine(m, track) {
  const { hem } = track, cells = 12, size = (hem.halfWidth * 2 - 1.6) / cells;
  for (let row = 0; row < 3; row++) for (let c = 0; c < cells; c++) {
    const at = hem.at(-row * size - size / 2), d = -hem.halfWidth + 0.8 + (c + 0.5) * size;
    m.paint((row + c) % 2 ? '#fffaf0' : '#e8402f', FELT).within(chain(stand(at.x - at.tz * d, at.y + 0.1, at.z + at.tx * d, Math.atan2(at.tz, at.tx)), turnX(-Math.PI / 2)), (k) => k.block(size * 0.96, size * 0.96, 0.07, 0.03));
  }
}

/** The fast line, dashed in tailor's chalk, so it can be learned. */
function chalkRacingLine(m, track) {
  m.paint('#9fd4ff', CHALK);
  for (const ribbon of [track.hem, ...track.zips.map((z) => z.ribbon)]) {
    for (let k = 0; k + 3 < ribbon.count; k += 6) {
      const ids = [0, 1, 2, 3].map((o) => ribbon.index(k + o)).map((i) => [side(ribbon, i, ribbon.line[i] - 0.17, 0.115), side(ribbon, i, ribbon.line[i] + 0.17, 0.115)].map((p, j) => m.vertex(p, [0, 1, 0], [j * 0.3, k * 0.4])));
      for (let j = 0; j < 3; j++) { m.triangle(ids[j][0], ids[j][1], ids[j + 1][0]); m.triangle(ids[j][1], ids[j + 1][1], ids[j + 1][0]); }
    }
  }
}

/** Pins with coloured heads all the way round, and thread from head to head: the edge you can bounce off. */
export function plantPins(track) {
  const m = new MeshMaker(), { hem } = track, room = PIN_ROOM + 0.35;
  let c = 0;
  for (const ribbon of [hem, ...track.zips.map((z) => z.ribbon)]) {
    for (const s of [-1, 1]) {
      for (const run of openRuns(track, ribbon, s * (ribbon.halfWidth + room), room + 0.4)) {
        const spots = run.filter((_, k) => k % 6 === 0), tops = [];
        for (const i of spots) {
          const p = side(ribbon, i, s * (ribbon.halfWidth + room)), top = side(ribbon, i, s * (ribbon.halfWidth + room + 0.35), 2.15);
          m.paint('#e6ebf3', METAL).rod([p[0], p[1] - 0.4, p[2]], top, 0.07, 6);
          m.paint(HEADS[c++ % HEADS.length], ENAMEL).within(move(top[0], top[1] + 0.2, top[2]), (k) => k.ball(0.46, 0.46, 0.46, 14, 9));
          tops.push([top[0], top[1] - 0.45, top[2]]);
        }
        if (tops.length < 2) continue;
        const rope = tops.slice(1).flatMap((b, j) => { const a = tops[j]; return [0, 0.25, 0.5, 0.75].map((t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - Math.sin(t * Math.PI) * 0.35, a[2] + (b[2] - a[2]) * t]); });
        m.paint('#fff4e0', THREAD).tube([...rope, tops[tops.length - 1]], 0.075, 5);
      }
    }
  }
  return m;
}

/** Felt chevrons on the outside of every tight corner, pointing the way round. */
export function hangChevrons(track) {
  const m = new MeshMaker(), { hem } = track, room = PIN_ROOM + 1.6;
  let since = 99;
  for (let i = 0; i < hem.count; i++) {
    since++;
    const c = hem.curve[i];
    if (Math.abs(c) < 0.034 || since < 9) continue;
    const s = -Math.sign(c), p = side(hem, i, s * (hem.halfWidth + room));
    if (onAnotherRibbon(track, hem, p[0], p[2], 4)) continue;
    since = 0;
    const heading = Math.atan2(hem.tz[i], hem.tx[i]);
    m.within(chain(stand(p[0], p[1] + 3.1, p[2], heading), turnY(-s * 0.95), turnX(-0.06)), (k) => {
      k.paint('#e8402f', FELT).block(3.1, 2.5, 0.3, 0.1);
      k.paint('#fffaf0', FELT);
      for (const o of [-0.62, 0.42]) k.within(move(o * -s, 0, 0.2), (q) => q.cutout([[-0.42, -0.85], [0.06, -0.85], [0.62, 0], [0.06, 0.85], [-0.42, 0.85], [0.14, 0]].map(([x, y]) => [x * -s, y]), 0.14, 0.04));
      k.paint('#c8a06a', FELT).rod([0, -1.1, -0.15], [0, -3.4, -0.15], 0.13, 8);
    });
  }
  return m;
}

export { side as besideRibbon };
