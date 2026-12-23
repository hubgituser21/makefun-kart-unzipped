// A cup: four races on four garments, points for every place, and the final order.
import { CUPS } from '../track/sixteen-garment-tracks.js';
import { RACERS } from './eight-racers.js';

export const POINTS = [15, 12, 10, 8, 6, 4, 2, 1];

export class CupStandings {
  constructor(cup = CUPS[0]) { this.cup = cup; this.round = 0; this.points = RACERS.map(() => 0); this.gained = RACERS.map(() => 0); }

  get track() { return this.cup.tracks[this.round]; }
  get finished() { return this.round >= this.cup.tracks.length; }

  /** Score a finished race and move on to the next track. */
  score(order) {
    this.gained = RACERS.map(() => 0);
    order.forEach((kart, i) => { this.gained[kart.index] = POINTS[i] ?? 0; this.points[kart.index] += this.gained[kart.index]; });
    this.round++;
  }

  /** Racer indexes, best first. */
  ranking() { return RACERS.map((_, i) => i).sort((a, b) => this.points[b] - this.points[a] || this.gained[b] - this.gained[a] || a - b); }
}
