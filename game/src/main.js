// UNZIPPED GP. The loop: read the controls, run the race in fixed steps, draw it, and move between screens.
import { RaceDay, STEP } from './race/race-day.js';
import { COUNTDOWN } from './race/grid-start.js';
import { timeZips, timePar } from './race/zip-stopwatch.js';
import { CupStandings } from './race/cup-standings.js';
import { LEVELS } from './race/rival-pace.js';
import { keepTime, medalFor } from './race/best-times.js';
import { zipInQuestion } from './race/zip-decision.js';
import { RACERS } from './race/racers.js';
import { TRACKS } from './track/track-list.js';
import { buildTrack } from './track/track-ribbon.js';
import { Stage } from './view/gl-stage.js';
import { RaceScene } from './view/race-scene.js';
import { ChaseCamera, sweepGrid, circleWinner } from './view/chase-camera.js';
import { RaceHud } from './ui/race-hud.js';
import { MenuScreens } from './ui/menu-screens.js';
import { photographModels } from './ui/item-icons.js';
import { Controls } from './ui/controls.js';
import { SoundEffects } from './sound/sound-effects.js';
import { takeShot } from './shot-mode.js';

const PAGE = [1280, 800];

class UnzippedGP {
  constructor() {
    this.canvas = document.getElementById('game');
    this.overlay = document.getElementById('hud');
    this.pen = this.overlay.getContext('2d');
    this.stage = new Stage(this.canvas);
    this.scene = new RaceScene(this.stage);
    this.tracks = {};
    this.pars = {};
    for (const def of TRACKS) { const track = timeZips(buildTrack(def)); this.tracks[def.id] = track; this.pars[def.id] = timePar(track); }
    const { icons, portraits } = photographModels(this.stage, this.scene, RACERS);
    this.hud = new RaceHud(icons);
    this.menu = new MenuScreens(portraits);
    this.controls = new Controls(this.overlay);
    this.sound = new SoundEffects();
    this.choice = { mode: 'cup', racer: 0, level: 1, track: TRACKS[0].id };
    this.spare = 0;
    this.fit();
    addEventListener('resize', () => this.fit());
    for (const type of ['keydown', 'pointerdown']) addEventListener(type, () => this.sound.wake());
  }

  fit() {
    const sharp = Math.min(devicePixelRatio || 1, 1.5), w = Math.max(320, Math.round(innerWidth * sharp)), h = Math.max(200, Math.round(innerHeight * sharp));
    this.stage.fit(w, h);
    this.overlay.width = w;
    this.overlay.height = h;
    this.zoom = Math.min(w / PAGE[0], h / PAGE[1]);
    this.page = [w / this.zoom, h / this.zoom];
    this.sharp = sharp;
  }

  start() {
    this.goHome();
    this.last = null; // the first frame's clock can be earlier than now, and time must never run backwards
    const frame = (now) => { this.frame(Math.max(0, Math.min(0.1, (now - (this.last ?? now)) / 1000))); this.last = now; requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }

  /** The title screen, with a race of rivals running behind it. */
  goHome() {
    this.mode = 'menu';
    this.menu.open('title');
    this.setRace(new RaceDay(this.tracks[TRACKS[Math.floor(performance.now() / 1000) % TRACKS.length].id], { seed: 5, player: 0, autopilot: true }));
    this.race.clock = -0.02;
    this.podium = null;
  }

  setRace(race) {
    this.race = race;
    this.scene.setTrack(race.track);
    this.scene.reset();
    this.camera = new ChaseCamera();
    this.hud.banner = null;
    this.beeped = 4;
    this.sinceFinish = 0;
    this.outcome = null;
  }

  beginRace() {
    const { mode, racer, level, track } = this.choice, solo = mode === 'trial';
    const id = mode === 'cup' ? this.cup.track.id : track;
    this.setRace(new RaceDay(this.tracks[id], { seed: Math.floor(performance.now()), player: solo ? 0 : racer, racers: solo ? [RACERS[racer]] : RACERS, grid: solo ? [0] : null, level: LEVELS[level], slot: solo ? 0 : this.slot }));
    if (solo) this.race.pockets = [];
    this.mode = 'race';
    this.say(`${this.race.track.def.name}. ${this.race.track.def.blurb}`);
  }

  /** What screen readers hear. */
  say(text) { document.getElementById('status').textContent = text; }

  choose(value) {
    if (value === null) return;
    this.sound.click();
    const screen = this.menu.name;
    if (value === 'return') {
      if (screen === 'pause') this.mode = 'race';
      else if (screen === 'racer') this.menu.open('title');
      else if (screen === 'track') this.menu.open('racer');
      else if (screen !== 'title') this.goHome();
    } else if (['cup', 'single', 'trial'].includes(value)) { this.choice.mode = value; this.menu.open('racer', this.choice.racer); } else if (value === 'menu') this.goHome();
    else if (value === 'resume') this.mode = 'race';
    else if (value === 'restart') this.beginRace();
    else if (value === 'next') {
      if (this.choice.mode === 'cup' && this.cup.finished) this.climbPodium(); else this.beginRace();
    } else if (value.level !== undefined) this.choice.level = value.level;
    else if (value.racer !== undefined) {
      this.choice.racer = value.racer;
      if (this.choice.mode === 'cup') { this.cup = new CupStandings(); this.slot = RACERS.length - 1; this.beginRace(); } else this.menu.open('track');
    } else if (value.track) { this.choice.track = value.track; this.slot = RACERS.length - 1; this.beginRace(); }
  }

  climbPodium() {
    this.podium = this.cup.ranking().slice(0, 3);
    this.menu.open('podium');
    this.scene.fluff.confetti(this.race.track.hem.at(6).x, 12, this.race.track.hem.at(6).z, 160, 12);
  }

  finishRace() {
    const { race } = this, me = race.player;
    this.outcome = { newBest: false, medal: null };
    if (this.choice.mode === 'trial') { this.outcome.newBest = keepTime(race.track.def.id, me.finishTime); this.outcome.medal = medalFor(this.pars[race.track.def.id], me.finishTime); }
    while (race.karts.some((k) => !k.finished) && race.clock < me.finishTime + 40) race.step();
    this.slot = me.place - 1;
    if (this.choice.mode === 'cup') this.cup.score(race.order);
    this.mode = 'menu';
    this.menu.open('results');
    this.say(`You finished in place ${me.place}.`);
  }

  frame(dt) {
    const taken = this.controls.takeCommands(), toPage = (x, y) => [(x * this.sharp) / this.zoom, (y * this.sharp) / this.zoom];
    if (taken.list.includes('mute')) this.sound.mute();
    if (this.mode === 'menu') this.choose(this.menu.handle(taken, this.controls.pointer, toPage));
    else if (taken.list.includes('pause')) { this.mode = 'menu'; this.menu.open('pause'); } else if (taken.list.includes('restart') && this.choice.mode === 'trial') this.beginRace();
    const paused = this.mode === 'menu' && this.menu.name === 'pause', input = this.controls.read(dt);
    if (!paused) this.advance(dt, this.mode === 'race' ? input : {});
    if (this.sound.band) { this.sound.band.start(); this.sound.band.lift = this.mode === 'race' && this.race.player?.lap === 3 ? 1 : 0; this.sound.band.tick(); }
    this.sound.hum(this.race.player, this.mode === 'race');
    this.draw(dt, input.back);
  }

  advance(dt, input) {
    const { race } = this;
    this.spare += dt;
    let first = true;
    while (this.spare >= STEP) {
      this.spare -= STEP;
      this.before = race.karts.map((k) => [k.x, k.y, k.z, k.heading, k.course, k.spinAngle]);
      race.step({ ...input, use: input.use && first });
      first = false;
      this.scene.notice(race, STEP);
      if (this.mode !== 'race') { race.events.length = 0; continue; }
      this.hud.notice(race, STEP);
      for (const e of race.events) {
        this.sound.react(e, race.player);
        if ((e.type === 'spin' || e.type === 'bump' || e.type === 'pins') && e.kart === race.player) this.camera.jolt(e.type === 'spin' ? 1 : 0.4);
        if (e.type === 'hit' && e.by === race.player && e.kart !== race.player) this.camera.glance(e.kart);
      }
      const n = Math.ceil(-race.clock);
      if (race.clock < 0 && n < this.beeped && n <= 3) { this.beeped = n; this.sound.beep(); }
      if (race.player.finished && (this.sinceFinish += STEP) > 4.2) { this.finishRace(); return; }
    }
    if (this.mode === 'menu' && race.over && this.menu.name !== 'results' && this.menu.name !== 'podium') this.goHome();
  }

  pickCamera(dt, back) {
    const { race } = this, me = race.player;
    if (this.podium) { const at = race.track.hem.at(6), a = Math.atan2(at.tz, at.tx); return { eye: [at.x + Math.cos(a) * 15, at.y + 6.5, at.z + Math.sin(a) * 15], target: [at.x, at.y + 4.2, at.z], fov: 0.9 }; }
    if (this.mode === 'race' && race.clock < 0) return sweepGrid(race.track, me, race.clock, COUNTDOWN);
    if (me.finished) return circleWinner(me, this.sinceFinish + (this.mode === 'menu' ? this.scene.time * 0.4 : 0));
    return this.camera.follow(me, dt, this.scene.time, { back: back && this.mode === 'race', zipNear: zipInQuestion(race, me) !== null });
  }

  /** Show the karts between their last two steps, so motion is even at any refresh rate. */
  draw(dt, back) {
    const { race, stage, pen } = this, t = this.spare / STEP, turn = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t, now = race.karts.map((k) => [k.x, k.y, k.z, k.heading, k.course, k.spinAngle]);
    if (this.before?.length === race.karts.length) race.karts.forEach((k, i) => { const b = this.before[i]; if (Math.hypot(k.x - b[0], k.z - b[2]) < 4) Object.assign(k, { x: b[0] + (k.x - b[0]) * t, y: b[1] + (k.y - b[1]) * t, z: b[2] + (k.z - b[2]) * t, heading: turn(b[3], k.heading), course: turn(b[4], k.course), spinAngle: turn(b[5], k.spinAngle) }); });
    const camera = this.pickCamera(dt, back);
    stage.rush += ((this.mode === 'race' && (race.player.boost > 0 || race.player.iron > 0) ? 1 : 0) - stage.rush) * Math.min(1, dt * 6);
    this.scene.eye = camera.eye;
    stage.draw(camera, this.podium ? this.scene.podiumParts(this.podium) : this.scene.parts(race));
    race.karts.forEach((k, i) => { const n = now[i]; Object.assign(k, { x: n[0], y: n[1], z: n[2], heading: n[3], course: n[4], spinAngle: n[5] }); });
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, this.overlay.width, this.overlay.height);
    pen.setTransform(this.zoom, 0, 0, this.zoom, 0, 0);
    const [w, h] = this.page;
    if (this.mode === 'race' || this.menu.name === 'pause') this.hud.draw(pen, race, w, h, { time: this.scene.time, slogan: race.clock < 0.6 && race.clock > -COUNTDOWN });
    if (this.mode === 'menu') this.menu.draw(pen, w, h, { race, cup: this.choice.mode === 'cup' ? this.cup : null, mode: this.choice.mode, level: this.choice.level, pars: this.pars, player: this.choice.racer, ...this.outcome });
  }
}

const query = new URLSearchParams(location.search), game = new UnzippedGP();
if (query.get('shot')) takeShot(game, query.get('shot')); else game.start();
globalThis.unzipped = game;
