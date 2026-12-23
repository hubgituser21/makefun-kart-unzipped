// The music: a cheerful tune over a rhythm section that is a sewing machine. Every note is made here.

const BPM = 148, STEP = 60 / BPM / 4;
const note = (n) => 440 * 2 ** ((n - 69) / 12);
// Four bars of chords (root, third, fifth), and two eight-bar melodies in semitones from middle C; null rests.
const CHORDS = [[48, 52, 55], [45, 48, 52], [53, 57, 60], [55, 59, 62]];
const TUNE_A = [12, null, 16, null, 19, null, 16, 12, 9, null, 12, null, 16, null, 12, null, 17, null, 21, null, 24, 21, 17, null, 19, null, 23, 19, 14, null, 11, null];
const TUNE_B = [24, 23, 24, null, 19, null, 16, null, 21, 19, 21, null, 16, null, 12, null, 17, 19, 21, 24, 21, null, 17, null, 19, 21, 23, 26, 23, null, 19, null];

export class SewingBand {
  constructor(context, output) {
    this.context = context;
    this.output = context.createGain();
    this.output.gain.value = 0.3;
    this.output.connect(output);
    this.playing = false;
    this.step = 0;
    this.lift = 0;
    const size = context.sampleRate * 0.3, buffer = context.createBuffer(1, size, context.sampleRate), data = buffer.getChannelData(0);
    let a = 1;
    for (let i = 0; i < size; i++) { a = (a * 16807) % 2147483647; data[i] = (a / 2147483647) * 2 - 1; }
    this.noise = buffer;
  }

  start() { if (this.playing) return; this.playing = true; this.next = this.context.currentTime + 0.06; }
  stop() { this.playing = false; }

  /** Call often. Schedules the notes that fall in the next tenth of a second. */
  tick() {
    if (!this.playing) return;
    if (this.next < this.context.currentTime - 0.3) this.next = this.context.currentTime + 0.05;
    while (this.next < this.context.currentTime + 0.12) { this.playStep(this.step++, this.next); this.next += STEP * (1 - this.lift * 0.07); }
  }

  playStep(step, at) {
    const bar = Math.floor(step / 16), beat = step % 16, chord = CHORDS[Math.floor(step / 8) % 4], up = this.lift ? 2 : 0;
    this.needle(at, beat % 4 === 0 ? 0.5 : beat % 2 ? 0.16 : 0.28);
    if (beat % 8 === 0) this.thump(at);
    if (beat % 8 === 4) this.snap(at);
    if (beat % 2 === 0) this.pluck(note(chord[0] - 12 + up + (beat % 8 === 6 ? 7 : 0)), at, 0.16, 'triangle', 0.5);
    if (beat % 4 === 2) for (const n of chord) this.pluck(note(n + 12 + up), at, 0.09, 'square', 0.07);
    const tune = bar % 8 < 4 ? TUNE_A : TUNE_B, n = beat % 2 === 0 ? tune[Math.floor(step / 2) % 32] : null;
    if (n !== null && n !== undefined) { this.pluck(note(60 + n + up), at, 0.2, 'square', 0.16); this.pluck(note(72 + n + up), at + 0.012, 0.12, 'sine', 0.12); }
  }

  pluck(frequency, at, length, type, level) {
    const { context } = this, tone = context.createOscillator(), gain = context.createGain(), soft = context.createBiquadFilter();
    tone.type = type;
    tone.frequency.value = frequency;
    soft.type = 'lowpass';
    soft.frequency.setValueAtTime(frequency * 7, at);
    soft.frequency.exponentialRampToValueAtTime(frequency * 2, at + length);
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(level, at + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, at + length);
    tone.connect(soft).connect(gain).connect(this.output);
    tone.start(at);
    tone.stop(at + length + 0.02);
  }

  hiss(at, length, type, frequency, level) {
    const { context } = this, source = context.createBufferSource(), filter = context.createBiquadFilter(), gain = context.createGain();
    source.buffer = this.noise;
    filter.type = type;
    filter.frequency.value = frequency;
    filter.Q.value = 1.2;
    gain.gain.setValueAtTime(level, at);
    gain.gain.exponentialRampToValueAtTime(0.0008, at + length);
    source.connect(filter).connect(gain).connect(this.output);
    source.start(at);
    source.stop(at + length + 0.02);
  }

  needle(at, level) { this.hiss(at, 0.028, 'bandpass', 5200, level); }
  snap(at) { this.hiss(at, 0.13, 'highpass', 1700, 0.42); }

  thump(at) {
    const { context } = this, tone = context.createOscillator(), gain = context.createGain();
    tone.frequency.setValueAtTime(150, at);
    tone.frequency.exponentialRampToValueAtTime(46, at + 0.12);
    gain.gain.setValueAtTime(0.8, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.17);
    tone.connect(gain).connect(this.output);
    tone.start(at);
    tone.stop(at + 0.2);
  }
}
