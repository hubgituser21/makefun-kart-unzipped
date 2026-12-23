// Everything small that flies or lies about: cotton puffs from the wheels, snips of thread, confetti,
// and the coloured stitches a drift sews into the ribbon.
import { MeshMaker, FELT, THREAD } from './mesh-maker.js';
import { THREAD_STAGES } from '../race/longer-drift-longer-boost.js';
import { makeDice } from '../race/seeded-dice.js';

const PUFFS = 420, SNIPS = 700, SEAMS = 1100;
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const PARTY = ['#e8402f', '#ffc21f', '#19b7a5', '#f0609a', '#2c6fd6', '#fff4e0'].map(rgb);

export class ThreadAndFluff {
  constructor(stage) {
    this.stage = stage;
    this.dice = makeDice(77);
    this.puffs = [];
    this.snips = [];
    this.seams = [];
    this.lastSeam = new Map();
    this.puffMesh = stage.uploadCrowd(new MeshMaker().paint('#ffffff', FELT).ball(1, 0.92, 1, 12, 8), PUFFS);
    this.snipMesh = stage.uploadCrowd(new MeshMaker().paint('#ffffff', THREAD).rod([0, -1, 0], [0, 1, 0], 0.32, 6), SNIPS);
    this.seamMesh = stage.uploadCrowd(new MeshMaker().paint('#ffffff', THREAD).tube([[0, 0, -1], [0, 0.18, -0.6], [0, 0.18, 0.6], [0, 0, 1]], 0.3, 7), SEAMS);
    this.floats = new Float32Array(SEAMS * 12);
  }

  puff(x, y, z, size, color = '#fffaf0', drift = 1) {
    const d = this.dice;
    if (this.puffs.length < PUFFS) this.puffs.push({ x, y, z, vx: d.between(-1, 1) * drift, vy: d.between(0.6, 2) * drift, vz: d.between(-1, 1) * drift, size: size * d.between(0.5, 0.95), age: 0, life: d.between(0.35, 0.7), rgb: rgb(color) });
  }

  snip(x, y, z, color, speed = 6, vx = 0, vz = 0, size = 0.12) {
    const d = this.dice;
    if (this.snips.length < SNIPS) this.snips.push({ x, y, z, vx: vx + d.between(-1, 1) * speed, vy: d.between(0.4, 1.2) * speed, vz: vz + d.between(-1, 1) * speed, size: size * d.between(0.7, 1.3), age: 0, life: d.between(0.5, 1.1), turn: d.roll() * 6, whirl: d.between(-9, 9), axis: d.roll() * 6, rgb: Array.isArray(color) ? color : rgb(color), long: d.between(1, 2.2), fall: 16 });
  }

  confetti(x, y, z, amount, spread, speed = 5) {
    const d = this.dice;
    for (let i = 0; i < amount; i++) {
      this.snip(x + d.between(-spread, spread), y + d.between(-1, 3), z + d.between(-spread, spread), d.pick(PARTY), speed, 0, 0, 0.17);
      const s = this.snips[this.snips.length - 1];
      if (s) { s.fall = 5; s.life = d.between(1.6, 3.4); }
    }
  }

  /** Two party poppers at the finish, one at each hem, so that the word on the banner between them stays clear. */
  popAtBothHems({ ribbon, s }) {
    const at = ribbon.at(s), wide = ribbon.halfWidth + 1.5;
    for (const side of [-wide, wide]) this.confetti(at.x - at.tz * side, at.y + 4, at.z + at.tx * side, 38, 2.2, 3.4);
  }

  /** Snips flying off the slider while a zip is on the move. */
  unzip([x, y, z]) {
    for (let i = 0; i < 3; i++) this.snip(x, y - 0.6, z, i ? PARTY[1] : PARTY[5], 9, 0, 0, 0.16);
  }

  /** React to one race event. */
  react(event) {
    const k = event.kart;
    if (event.type === 'spin') for (let i = 0; i < 26; i++) this.snip(k.x, k.y + 1, k.z, PARTY[i % 6], 7, 0, 0, 0.15);
    if (event.type === 'hit') for (let i = 0; i < 5; i++) this.puff(event.x, event.y + 0.9, event.z, 0.3, '#fffaf0', 6);
    if (event.type === 'pocket') for (let i = 0; i < 14; i++) this.snip(event.x, event.y + 1.4, event.z, PARTY[i % 6], 5);
    if (event.type === 'pins' || event.type === 'bump') for (let i = 0; i < 5; i++) this.snip(k.x, k.y + 0.7, k.z, '#fff4e0', 4);
    if (event.type === 'boost') for (let i = 0; i < 14; i++) this.snip(k.x - Math.cos(k.heading) * 1.8, k.y + 0.6, k.z - Math.sin(k.heading) * 1.8, THREAD_STAGES[Math.max(1, event.stage)].color, 5, 0, 0, 0.15);
    if (event.type === 'zip-open' || event.type === 'zip-closed') { const g = event.zip.lane.ribbon.at(event.zip.lane.gateS); for (let i = 0; i < 34; i++) this.snip(g.x, g.y + 2 + i * 0.3, g.z, i % 2 ? '#ffc21f' : '#fff4e0', 7, 0, 0, 0.17); }
    if (event.type === 'finish') this.popAtBothHems(k);
  }

  /** Trails that depend on what every kart is doing right now. */
  trail(race) {
    for (const k of race.karts) {
      const bx = Math.cos(k.heading), bz = Math.sin(k.heading), rear = (s) => [k.x - bx * 1.05 - bz * 1.1 * s, k.y, k.z - bz * 1.05 + bx * 1.1 * s];
      if (k.drift) {
        const { color } = THREAD_STAGES[Math.max(1, k.stage)], last = this.lastSeam.get(k) ?? [Infinity, Infinity];
        if (Math.hypot(k.x - last[0], k.z - last[1]) > 1.0) {
          this.lastSeam.set(k, [k.x, k.z]);
          for (const s of [-1, 1]) { const p = rear(s); this.seams.push({ x: p[0], y: p[1] + 0.12, z: p[2], heading: k.course, rgb: rgb(k.stage ? color : '#c9d2ff'), size: 0.36 + 0.05 * k.stage }); }
          if (this.seams.length > SEAMS) this.seams.splice(0, this.seams.length - SEAMS);
        }
        if (k.stage) for (const s of [-1, 1]) if (this.dice.roll() < 0.5) { const p = rear(s); this.snip(p[0], p[1] + 0.3, p[2], color, 3.4, -bx * 5, -bz * 5, 0.09 + k.stage * 0.02); }
        if (this.dice.roll() < 0.4) { const p = rear(k.drift); this.puff(p[0], p[1] + 0.3, p[2], 0.26); }
      }
      if (k.boost > 0 || k.iron > 0) for (const s of [-1, 1]) {
        const p = rear(s * 0.6), tint = k.iron > 0 ? '#ffffff' : THREAD_STAGES[Math.max(1, k.boostKind)].color;
        if (k.iron > 0 && this.dice.roll() < 0.4) this.puff(p[0], p[1] + 0.5, p[2], 0.26, '#ffffff', 2.6);
        this.snip(p[0], p[1] + 0.55, p[2], tint, 2.4, bx * k.speed * 0.5, bz * k.speed * 0.5, 0.15);
        this.snip(p[0], p[1] + 0.4, p[2], tint, 1.6, bx * k.speed * 0.6, bz * k.speed * 0.6, 0.12);
      }
      if (k.draft > 0.7 && this.dice.roll() < 0.55) for (const s of [-1, 1]) this.snip(k.x + bx * 3.5 - bz * 1.5 * s, k.y + 0.9 + this.dice.roll(), k.z + bz * 3.5 + bx * 1.5 * s, '#fffaf0', 0.4, bx * k.speed * 0.3, bz * k.speed * 0.3, 0.05);
      if (k.rough && k.speed > 8 && this.dice.roll() < 0.5) this.puff(...rear(1), 0.4, race.track.def.cloth);
      if (k.pulling && this.dice.roll() < 0.8) this.puff(...rear(this.dice.roll() < 0.5 ? -1 : 1), 0.5);
    }
  }

  step(dt) {
    for (const p of this.puffs) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy *= 0.96; }
    for (const s of this.snips) { s.age += dt; s.vy -= s.fall * dt; if (s.fall < 6) s.vy = Math.max(-2.6, s.vy); s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.vx *= 0.97; s.vz *= 0.97; s.turn += s.whirl * dt; }
    this.puffs = this.puffs.filter((p) => p.age < p.life);
    this.snips = this.snips.filter((s) => s.age < s.life);
  }

  parts() {
    const f = this.floats;
    this.puffs.forEach((p, i) => { const t = p.age / p.life; f.set([p.x, p.y, p.z, p.size * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.75)), 0, 0, 0, 1, ...p.rgb, 1], i * 12); });
    this.stage.fillCrowd(this.puffMesh, f, this.puffs.length);
    this.snips.forEach((s, i) => { const h = s.turn / 2, k = Math.sin(h); f.set([s.x, s.y, s.z, s.size * Math.min(1, (s.life - s.age) * 5), Math.cos(s.axis) * k, 0.3 * k, Math.sin(s.axis) * k * 0.95, Math.cos(h), ...s.rgb, s.long], i * 12); });
    this.stage.fillCrowd(this.snipMesh, f, this.snips.length);
    this.seams.forEach((s, i) => { const b = (-s.heading - Math.PI / 2) / 2; f.set([s.x, s.y, s.z, s.size, 0, Math.sin(b), 0, Math.cos(b), ...s.rgb, 1], i * 12); });
    this.stage.fillCrowd(this.seamMesh, f, this.seams.length);
    return [{ mesh: this.puffMesh }, { mesh: this.snipMesh }, { mesh: this.seamMesh }];
  }
}
