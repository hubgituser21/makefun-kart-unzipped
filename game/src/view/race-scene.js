// Puts a race on the stage: builds the world for a track once, then turns karts, zips, items and fluff
// into the list of parts to draw each frame.
import { sewTrack, plantPins, hangChevrons } from './track-mesh.js';
import { spreadCloth } from './scenery/quilted-cloth-ground.js';
import { scatterHaberdashery } from './scenery/scatter-haberdashery.js';
import { raiseHorizon } from './scenery/quilted-hill-horizon.js';
import { hangClouds } from './scenery/felt-clouds-on-threads.js';
import { buildSewingMachine } from './scenery/sewing-machine-start-gate.js';
import { buildFinishBanner } from './scenery/last-lap-finish-banner.js';
import { hangBunting } from './scenery/start-straight-bunting.js';
import { buildSpool } from './scenery/giant-haberdashery.js';
import { buildKart } from './karts/build-kart.js';
import { WHEEL_AT } from './karts/button-wheels.js';
import { ZipGate, sliderHeight } from './zip-gate-mesh.js';
import { buildItemMeshes, buildPocket, buildHotSeam, buildChalkPatch, buildBurst, buildTassel } from './item-models.js';
import { PegCrowd } from './peg-crowd.js';
import { ThreadAndFluff } from './thread-and-fluff.js';
import { MeshMaker, THREAD } from './mesh-maker.js';
import { chain, move, scale, stand, transform, turnX, turnY, turnZ, unit } from './matrices.js';
import { RACERS } from '../race/eight-racers.js';
import { COUNTDOWN } from '../race/grid-of-eight-and-countdown.js';
import { LAPS } from '../track/four-garment-tracks.js';
import { THREAD_STAGES } from '../race/longer-drift-longer-boost.js';
import { sewLetters } from '../ui/stitched-lettering.js';

export const KART_SIZE = 1.04;
const SUNS = { mitten: [0.5, 0.74, -0.42], sock: [-0.5, 0.74, -0.45], tee: [0.42, 0.78, 0.44], shorts: [0.55, 0.74, 0.36] };

export class RaceScene {
  constructor(stage) {
    this.stage = stage;
    this.karts = RACERS.map((r, i) => buildKart(stage, r, i));
    this.items = buildItemMeshes(stage);
    this.pocket = stage.upload(buildPocket());
    this.hotSeam = stage.upload(buildHotSeam());
    this.chalkPatch = stage.upload(buildChalkPatch());
    this.burst = stage.upload(buildBurst());
    this.tassels = ['#ffffff', ...THREAD_STAGES.slice(1).map((s) => s.color)].map((color) => stage.upload(buildTassel(color)));
    this.reelThreads = RACERS.map(() => stage.upload(new MeshMaker().paint('#19b7a5', THREAD).rod([0, 0, 0], [0, 1, 0], 0.1), true));
    this.world = [];
    this.track = null;
  }

  /** Build the table for a track, letting go of the last one. */
  setTrack(track) {
    if (this.track === track) return;
    const { stage } = this, { def } = track;
    for (const p of this.world) stage.drop(p.mesh);
    for (const g of this.gates ?? []) for (const mesh of [g.flaps, g.cord, g.teeth, g.slider, g.tab, g.handle, g.trim]) stage.drop(mesh);
    this.crowd?.drop();
    this.track = track;
    const seed = def.id.length * 131 + def.name.length, machine = buildSewingMachine(), line = track.hem.at(0);
    this.machineAt = stand(line.x, line.y, line.z, Math.atan2(line.tz, line.tx));
    machine.frame.paint('#e8402f', THREAD).within(chain(move(2.2, 12.85, 2.95)), (m) => sewLetters(m, 'UNZIPPED GP', 1.5, 0.19));
    machine.frame.within(chain(move(2.2, 12.85, -2.95), turnY(Math.PI)), (m) => sewLetters(m, 'UNZIPPED GP', 1.5, 0.19));
    this.crowd = new PegCrowd(stage, track, seed);
    this.world = [spreadCloth(track), sewTrack(track), plantPins(track), hangChevrons(track), scatterHaberdashery(track, seed, this.crowd.spots), hangBunting(track)].map((m) => ({ mesh: stage.upload(m) }));
    this.world.push({ mesh: stage.upload(raiseHorizon(track, seed)), flat: true }, { mesh: stage.upload(hangClouds(track, seed)), flat: true });
    this.world.push({ mesh: stage.upload(machine.frame), matrix: this.machineAt }, { mesh: stage.upload(machine.needle), matrix: this.machineAt });
    this.needle = this.world[this.world.length - 1];
    this.finishBanner = { mesh: stage.upload(buildFinishBanner()), matrix: this.machineAt };
    this.world.push(this.finishBanner);
    this.gates = track.zips.map((lane) => new ZipGate(stage, lane, def.id === 'shorts' ? '#e8402f' : '#2f66c4'));
    stage.mood = { skyLow: def.sky[0], skyTop: def.sky[1], bounce: '#c08f86', patches: def.patches };
    stage.sun = unit(SUNS[def.id]);
    this.reset();
  }

  reset() { this.fluff = new ThreadAndFluff(this.stage); this.time = 0; this.unrolled = 0; this.bursts = []; }

  /** Take in one fixed race step. */
  notice(race, dt) {
    for (const e of race.events) {
      this.fluff.react(e);
      if (e.type === 'spin') this.bursts.push({ kart: e.kart, age: 0 });
    }
    this.unrolled += ((race.order.some((k) => k.lap >= LAPS) ? 1 : 0) - this.unrolled) * 0.05;
    for (const b of this.bursts) b.age += dt;
    this.bursts = this.bursts.filter((b) => b.age < 0.5);
    for (const k of race.karts) k.isPlayer = k === race.player;
    if (race.clock >= 0) this.fluff.trail(race);
    for (const zip of race.zips) if (zip.state === 'opening' || zip.state === 'shutting') this.fluff.unzip(transform(this.gates[zip.index].matrix, [0, sliderHeight(zip.open), 3.4]));
    this.fluff.step(dt);
    this.time += dt;
  }

  kartParts(kart) {
    const k = this.karts[RACERS.findIndex((r) => r.id === kart.racer.id)], t = this.time, on = [];
    const buzz = Math.min(1, kart.speed / 30) * 0.025, jump = Math.sin(t * 47 + kart.index * 2) * buzz;
    const squash = kart.boost > 0 ? 1.05 : 1;
    const base = chain(stand(kart.x, kart.y + 0.1, kart.z, kart.heading + kart.spinAngle), turnX(kart.pitch), turnZ(-kart.lean * 0.7), scale(KART_SIZE));
    const tint = kart.guard > 0 && Math.sin(t * 26) > 0.2 ? [1, 0.95, 0.85, 0.4] : [0, 0, 0, 0];
    const body = chain(base, move(0, jump, 0), scale(1 / squash, 1, squash));
    on.push({ mesh: k.chassis, matrix: body, tint });
    const seat = chain(body, move(k.seat[0], k.seat[1], k.seat[2]), turnZ(-kart.lean * 1.5 - kart.slide * 0.12), turnX(kart.boost > 0 ? 0.14 : 0));
    on.push({ mesh: k.body, matrix: seat, tint });
    const look = Math.max(-0.7, Math.min(0.7, kart.slide * 1.1 + kart.lean * 1.6));
    const head = chain(seat, move(0, 1.12 + Math.abs(jump), 0), turnY(-look), turnX(kart.spin ? Math.sin(t * 20) * 0.3 : 0));
    on.push({ mesh: k.head, matrix: head, tint });
    WHEEL_AT.forEach(([x, y, z], i) => {
      const steer = i < 2 ? -Math.max(-0.45, Math.min(0.45, kart.lean * 3 - kart.slide * 0.7)) : 0;
      on.push({ mesh: k.wheel, matrix: chain(base, move(x, y, z), turnY(steer), turnX(-kart.wheel / 1.2), scale(i < 2 ? 0.86 : 1)), tint });
    });
    const rush = Math.min(1, Math.max(kart.boost * 3, kart.iron * 2, kart.shutting || kart.reel ? 1 : 0));
    if (rush > 0) for (const s of [-1, 1]) on.push({ mesh: this.tassels[kart.iron > 0 ? 0 : Math.max(1, kart.boostKind)], matrix: chain(base, move(0.62 * s, 0.62, 1.5), turnY(s * 0.1), turnZ(t * 9 * s), scale(0.95, 0.95, rush * (1.05 + 0.18 * Math.sin(t * 41 + s)))) });
    if (kart.thimble > 0) on.push({ mesh: this.items.thimble, matrix: chain(head, move(0, 0.68, 0.04), turnZ(0.16), scale(0.44)) });
    if (kart.iron > 0) on.push({ mesh: this.items.iron, matrix: chain(base, move(0, 0.95, -2.35), scale(1.25)) });
    if (kart.item && !kart.spin && !kart.isPlayer) on.push({ mesh: this.items[kart.item], matrix: chain(base, move(0, 0.85 + Math.sin(t * 7) * 0.08, 2.55), turnY(t * 2), scale(0.62)) });
    return on;
  }

  /** The three best of the cup, each on a spool of thread. */
  podiumParts(ranking) {
    const at = this.track.hem.at(6), heading = Math.atan2(at.tz, at.tx), list = [...this.world, ...this.crowd.parts([], this.time, [at.x, 0, at.z]), ...this.fluff.parts()];
    this.podiumSpools ??= [5.2, 3.8, 2.8].map((h, i) => { const m = new MeshMaker(); buildSpool(m, 2.6, h, ['#ffc21f', '#cfd6e2', '#d98a4a'][i]); return this.stage.upload(m); });
    ranking.forEach((index, i) => {
      const side = [0, -6, 6][i], x = at.x - at.tz * side, z = at.z + at.tx * side, h = [5.2, 3.8, 2.8][i], hop = Math.abs(Math.sin(this.time * 3 + i)) * 0.5;
      list.push({ mesh: this.podiumSpools[i], matrix: move(x, at.y + 0.1, z) });
      const kart = { racer: RACERS[index], index, x, y: at.y + h + hop, z, heading: heading + Math.sin(this.time * 0.8 + i) * 0.35, spinAngle: 0, pitch: 0, lean: 0, slide: 0, speed: 0, wheel: 0, boost: 0, guard: 0, thimble: 0, iron: 0, item: null, spin: null };
      list.push(...this.kartParts(kart));
    });
    return list;
  }

  looseParts(race) {
    const t = this.time, on = [];
    for (const it of race.loose) {
      if (it.type === 'chalk') on.push({ mesh: this.chalkPatch, matrix: chain(move(it.x, it.y + 0.04, it.z), turnY(it.spin), scale(Math.min(1, it.age * 5) * (it.r / 2.5))) });
      else if (it.type === 'button') on.push({ mesh: this.items.button, matrix: chain(stand(it.x, it.y + 1.15, it.z, it.course), turnY(Math.PI / 2), turnZ(-it.age * 14), scale(1.2)) });
      else on.push({ mesh: this.items.needle, matrix: chain(stand(it.x, it.y + 1.35 + Math.sin(it.age * 16) * 0.35, it.z, it.course), scale(1.25)) });
    }
    return on;
  }

  /** Everything in view, as parts for the stage. */
  parts(race) {
    const t = this.time, list = [...this.world, ...this.crowd.parts(race.karts, t, this.eye ?? [0, 0, 0])];
    const drop = race.clock < 0 ? Math.max(0, Math.sin(((-race.clock % 1) + 0.12) * Math.PI)) ** 3 : 0;
    this.needle.matrix = chain(this.machineAt, move(0, 12.4 - (race.clock < 0 && race.clock > -COUNTDOWN + 0.4 ? drop * 6.2 : 0) + this.unrolled * 2.9, 0)); // up out of the way of the finish banner
    this.finishBanner.matrix = chain(this.machineAt, move(0, 9.3, 0), scale(1, Math.max(0.001, this.unrolled), 1));
    for (const zip of race.zips) {
      const gate = this.gates[zip.index], tow = zip.puller ?? zip.shutter;
      const hold = tow && (tow.pulling || tow.shutting) ? [tow.x + Math.cos(tow.heading) * 1.5, tow.y + 1.35, tow.z + Math.sin(tow.heading) * 1.5] : null;
      list.push(...gate.parts(zip, hold, t));
    }
    for (const h of race.hotSeams) list.push({ mesh: this.hotSeam, matrix: chain(stand(h.x, h.y, h.z, h.facing), scale(1, 1, 1 + Math.sin(t * 6) * 0.04)) });
    for (const p of race.pockets) {
      if (p.empty > 0.35) continue;
      const grow = 1 - p.empty / 0.35;
      list.push({ mesh: this.pocket, matrix: chain(stand(p.x, p.y + 1.65 + Math.sin(t * 2.4 + p.s + p.d) * 0.16, p.z, p.facing), turnY(Math.sin(t * 1.3 + p.d) * 0.5), scale(0.98 * grow)) });
    }
    for (const kart of race.karts) {
      list.push(...this.kartParts(kart));
      if (kart.reel) {
        const { target } = kart.reel, a = [kart.x, kart.y + 1.3, kart.z], b = [target.x, target.y + 1.1, target.z], m = new MeshMaker();
        m.uvScale = 2;
        m.paint('#19b7a5', THREAD).tube(Array.from({ length: 13 }, (_, i) => a.map((v, k) => v + (b[k] - v) * (i / 12) + (k === 1 ? Math.sin(t * 30 + i) * 0.06 : 0))), 0.13, 7);
        this.stage.replace(this.reelThreads[kart.index], m);
        list.push({ mesh: this.reelThreads[kart.index] });
      }
    }
    const [ex, ey, ez] = this.eye ?? [0, 0, 0];
    for (const { kart, age } of this.bursts) {
      const b = { x: kart.x, y: kart.y + 1.7, z: kart.z, age };
      const facing = Math.atan2(ex - b.x, ez - b.z), rise = Math.atan2(ey - b.y, Math.hypot(ex - b.x, ez - b.z)), pop = Math.min(1, b.age * 11) * (b.age > 0.36 ? 1 - (b.age - 0.36) / 0.14 : 1);
      list.push({ mesh: this.burst, matrix: chain(move(b.x, b.y, b.z), turnY(facing), turnX(-rise), move(0, 0, -1.9), turnZ(b.age * 0.9), scale(2.5 * Math.max(0.01, pop))) });
    }
    list.push(...this.looseParts(race), ...this.fluff.parts());
    return list;
  }
}
