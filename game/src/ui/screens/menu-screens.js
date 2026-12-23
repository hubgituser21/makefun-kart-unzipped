// Felt buttons that work with keys or mouse, and which screen is showing.
import { CREAM, GOLD, feltPatch } from '../felt-patches.js';
import { drawPodium } from './cup-podium-screen.js';
import { drawPause } from './pause-screen.js';
import { drawCups } from './pick-a-cup-screen.js';
import { drawTrack } from './pick-a-garment-screen.js';
import { drawRacer } from './pick-a-racer-screen.js';
import { drawResults } from './results-screen.js';
import { drawTitle } from './title-screen.js';

const SCREENS = { title: drawTitle, racer: drawRacer, cup: drawCups, track: drawTrack, results: drawResults, podium: drawPodium, pause: drawPause };

export class MenuScreens {
  constructor(portraits) { this.portraits = portraits; this.focus = 0; this.buttons = []; this.name = ''; }

  open(name, focus = 0) { this.name = name; this.focus = focus; }

  button(pen, x, y, w, h, value, color, paint) {
    const i = this.buttons.length, lit = i === this.focus;
    this.buttons.push({ x, y, w, h, value });
    if (lit) { pen.save(); pen.fillStyle = GOLD; pen.beginPath(); pen.roundRect(x - 9, y - 9, w + 18, h + 18, 28); pen.fill(); pen.restore(); }
    feltPatch(pen, x, y, w, h, color, { stitch: lit ? GOLD : CREAM });
    paint(lit);
  }

  /** Move the focus or press a button. Returns the value of what was chosen, 'return' for back, or null. */
  handle({ list, clicked }, pointer, toPage) {
    const [px, py] = toPage(pointer.x, pointer.y), over = this.buttons.findIndex((b) => px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h);
    if (pointer.moved && over >= 0) this.focus = over;
    pointer.moved = false;
    if (clicked && over >= 0) return this.buttons[over].value;
    for (const c of list) {
      if (c === 'accept') return this.buttons[this.focus]?.value ?? null;
      if (c === 'pause' || c === 'return') return 'return';
      const from = this.buttons[this.focus], way = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[c];
      if (!from || !way) continue;
      let best = -1, score = Infinity;
      this.buttons.forEach((b, i) => {
        const dx = b.x + b.w / 2 - from.x - from.w / 2, dy = b.y + b.h / 2 - from.y - from.h / 2, along = dx * way[0] + dy * way[1], across = Math.abs(dx * way[1]) + Math.abs(dy * way[0]);
        if (i !== this.focus && along > 8 && along + across * 2.4 < score) { score = along + across * 2.4; best = i; }
      });
      if (best >= 0) this.focus = best;
    }
    return null;
  }

  draw(pen, w, h, state) {
    this.buttons = [];
    SCREENS[this.name]?.(this, pen, w, h, state);
  }
}
