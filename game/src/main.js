// UNZIPPED GP. The rules of the race come first, then the table it is raced on, then how it looks and sounds.
// The loop: read the controls, run the race in fixed steps, draw it.
import { STEP } from './race/grid-to-flag.js';
import { COUNTDOWN } from './race/grid-of-eight-and-countdown.js';
import { RACERS } from './race/eight-racers.js';
import { timeZips, timePar } from './race/time-every-zip-by-driving-it.js';
import { TRACKS } from './track/sixteen-garment-tracks.js';
import { buildTrack } from './track/hem-and-zip-lanes.js';
import { goHome, beginRace, finishRace } from './play/begin-and-finish-a-race.js';
import { choose } from './play/choose-from-the-menu.js';
import { pickCamera } from './play/pick-the-camera.js';
import { whereKartsAre, blendKarts, putKartsBack } from './play/smooth-between-steps.js';
import { Controls } from './ui/controls.js';
import { RaceHud } from './ui/hud/race-hud.js';
import { MenuScreens } from './ui/screens/menu-screens.js';
import { photographModels } from './ui/item-icons.js';
import { Stage } from './view/gl-stage.js';
import { RaceScene } from './view/race-scene.js';
import { ChaseCamera } from './view/chase-camera.js';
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
    goHome(this);
    this.last = null; // the first frame's clock can be earlier than now, and time must never run backwards
    const frame = (now) => { this.frame(Math.max(0, Math.min(0.1, (now - (this.last ?? now)) / 1000))); this.last = now; requestAnimationFrame(frame); };
    requestAnimationFrame(frame);
  }

  setRace(race) {
    this.race = race;
    this.scene.setTrack(race.track);
    this.scene.reset();
    this.camera = new ChaseCamera();
    this.hud.clear();
    this.beeped = 4;
    this.sinceFinish = 0;
    this.outcome = null;
  }

  /** What screen readers hear. */
  say(text) { document.getElementById('status').textContent = text; }

  frame(dt) {
    const taken = this.controls.takeCommands(), toPage = (x, y) => [(x * this.sharp) / this.zoom, (y * this.sharp) / this.zoom];
    if (taken.list.includes('mute')) this.sound.mute();
    if (this.mode === 'menu') choose(this, this.menu.handle(taken, this.controls.pointer, toPage));
    else if (taken.list.includes('pause')) { this.mode = 'menu'; this.menu.open('pause'); } else if (taken.list.includes('restart') && this.choice.mode === 'trial') beginRace(this);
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
      this.before = whereKartsAre(race.karts);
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
      if (race.player.finished && (this.sinceFinish += STEP) > 4.2) { finishRace(this); return; }
    }
    if (this.mode === 'menu' && race.over && this.menu.name !== 'results' && this.menu.name !== 'podium') goHome(this);
  }

  draw(dt, back) {
    const { race, stage, pen } = this, now = whereKartsAre(race.karts);
    blendKarts(race.karts, this.before, this.spare / STEP);
    const camera = pickCamera(this, dt, back);
    stage.rush += ((this.mode === 'race' && (race.player.boost > 0 || race.player.iron > 0) ? 1 : 0) - stage.rush) * Math.min(1, dt * 6);
    this.scene.eye = camera.eye;
    stage.draw(camera, this.podium ? this.scene.podiumParts(this.podium) : this.scene.parts(race));
    putKartsBack(race.karts, now);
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
