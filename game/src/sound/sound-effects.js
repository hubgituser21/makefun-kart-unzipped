// Engine whirr, the rip of a giant zip, boings, thuds and chimes, all synthesised when they are needed.
import { SewingBand } from './sewing-band.js';

export class SoundEffects {
  constructor() { this.context = null; this.muted = false; }

  /** Browsers only allow sound after a key or a click, so this is called from one. */
  wake() {
    if (this.context) { if (this.context.state === 'suspended') this.context.resume(); return; }
    const Context = globalThis.AudioContext;
    if (!Context) return;
    const context = this.context = new Context();
    this.master = context.createGain();
    this.master.gain.value = this.muted ? 0 : 0.6;
    const limit = context.createDynamicsCompressor();
    this.master.connect(limit).connect(context.destination);
    this.band = new SewingBand(context, this.master);
    this.motor = context.createOscillator();
    this.motor.type = 'sawtooth';
    this.chatter = context.createOscillator();
    this.chatter.type = 'square';
    this.motorTone = context.createBiquadFilter();
    this.motorTone.type = 'lowpass';
    this.motorGain = context.createGain();
    this.motorGain.gain.value = 0;
    this.motor.connect(this.motorTone);
    this.chatter.connect(this.motorTone);
    this.motorTone.connect(this.motorGain).connect(this.master);
    this.motor.start();
    this.chatter.start();
  }

  mute() { this.muted = !this.muted; if (this.context) this.master.gain.value = this.muted ? 0 : 0.6; }

  /** Pitch the machine under the bonnet to the player's speed. */
  hum(kart, on) {
    if (!this.context) return;
    const now = this.context.currentTime, v = kart ? Math.abs(kart.speed) / 31 : 0, quick = kart && (kart.boost > 0 || kart.iron > 0);
    this.motor.frequency.setTargetAtTime(52 + v * 105 + (quick ? 34 : 0), now, 0.05);
    this.chatter.frequency.setTargetAtTime(9 + v * 27, now, 0.05);
    this.motorTone.frequency.setTargetAtTime(260 + v * 900, now, 0.06);
    this.motorGain.gain.setTargetAtTime(on ? 0.05 + v * 0.045 : 0, now, 0.08);
  }

  sweep(from, to, length, { type = 'triangle', level = 0.3, delay = 0 } = {}) {
    const { context } = this, at = context.currentTime + delay, tone = context.createOscillator(), gain = context.createGain();
    tone.type = type;
    tone.frequency.setValueAtTime(from, at);
    tone.frequency.exponentialRampToValueAtTime(Math.max(20, to), at + length);
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + length);
    tone.connect(gain).connect(this.master);
    tone.start(at);
    tone.stop(at + length + 0.02);
  }

  /** A zip is a fast run of tiny clicks, rising as it opens and falling as it shuts. */
  zip(opening, level) {
    const teeth = 46, length = opening ? 0.95 : 1.1;
    for (let i = 0; i < teeth; i++) {
      const t = i / teeth, pitch = opening ? 700 + t * 2600 : 3300 - t * 2500;
      this.sweep(pitch, pitch * 0.6, 0.026, { type: 'sawtooth', level: level * (0.5 + 0.5 * Math.sin(t * Math.PI)), delay: t * length });
    }
  }

  /** Play whatever a race step calls for. Things that happen to rivals are quieter. */
  react(event, player) {
    if (!this.context || this.muted) return;
    const mine = event.kart === player || event.by === player, near = mine ? 1 : 0.25;
    switch (event.type) {
      case 'zip-pull': this.zip(true, 0.3 * (mine ? 1 : 0.55)); break;
      case 'zip-shut': this.zip(false, 0.3 * (mine ? 1 : 0.55)); break;
      case 'boost': if (mine) { this.sweep(180, 900, 0.35, { type: 'sawtooth', level: 0.14 }); this.sweep(500, 1500, 0.25, { level: 0.14 }); } break;
      case 'stage': if (mine) this.sweep(500 + event.stage * 260, 700 + event.stage * 330, 0.12, { level: 0.2 }); break;
      case 'hop': if (mine) this.sweep(210, 330, 0.09, { level: 0.2 }); break;
      case 'spin': this.sweep(900, 140, 0.8, { type: 'square', level: 0.13 * near }); break;
      case 'bounce': this.sweep(420, 200, 0.12, { level: 0.12 }); break;
      case 'bump': if (mine) this.sweep(150, 60, 0.12, { level: 0.4 }); break;
      case 'pins': if (mine) this.sweep(1500, 700, 0.1, { level: 0.14 }); break;
      case 'pocket': if (mine) [0, 1, 2].forEach((i) => this.sweep(660 * 1.25 ** i, 700 * 1.25 ** i, 0.09, { level: 0.16, delay: i * 0.05 })); break;
      case 'dealt': if (mine) this.sweep(990, 1320, 0.14, { level: 0.2 }); break;
      case 'use': if (mine) this.sweep(300, 760, 0.16, { type: 'square', level: 0.1 }); break;
      case 'block': this.sweep(2100, 1700, 0.4, { level: 0.2 * near }); break;
      case 'lap': if (mine) [0, 4, 7].forEach((n, i) => this.sweep(660 * 2 ** (n / 12), 660 * 2 ** (n / 12), 0.2, { level: 0.2, delay: i * 0.08 })); break;
      case 'finish': if (mine) [0, 4, 7, 12, 7, 12].forEach((n, i) => this.sweep(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), 0.3, { type: 'square', level: 0.13, delay: i * 0.12 })); break;
      case 'go': this.sweep(880, 880, 0.5, { type: 'square', level: 0.14 }); break;
      default:
    }
  }

  beep() { if (this.context && !this.muted) this.sweep(440, 440, 0.16, { type: 'square', level: 0.12 }); }
  click() { if (this.context && !this.muted) this.sweep(700, 420, 0.06, { level: 0.2 }); }
}
