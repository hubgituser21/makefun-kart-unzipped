// Title, racer, track, results, podium and pause screens: felt buttons that work with keys or mouse.
import { writeText } from './stitched-lettering.js';
import { feltPatch, contentCount, placeText, SLOGAN, CREAM, INK, RED, GOLD, TEAL, NAVY, DENIM } from './race-hud.js';
import { RACERS } from '../race/racers.js';
import { TRACKS } from '../track/track-list.js';
import { bestTime, clockText, medalFor, medalTimes } from '../race/best-times.js';

export const LEVELS = [{ name: 'SLOW STITCH', skill: 0.84 }, { name: 'TOP STITCH', skill: 1 }, { name: 'LOCK STITCH', skill: 1.14 }];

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
    this[this.name]?.(pen, w, h, state);
  }

  title(pen, w, h) {
    writeText(pen, 'UNZIPPED GP', w / 2, 218, 118, { align: 'center', color: GOLD, thread: RED, weight: 1.55, rim: 0.7 });
    writeText(pen, SLOGAN.join('  '), w / 2, 290, 29, { align: 'center', color: CREAM, weight: 1.35, rim: 1 });
    const items = [['GRAND PRIX', 'cup', RED], ['SINGLE RACE', 'single', DENIM], ['TIME TRIAL', 'trial', TEAL]];
    items.forEach(([text, value, color], i) => this.button(pen, w / 2 - 540 + i * 368, h - 232, 344, 96, value, color, () => writeText(pen, text, w / 2 - 368 + i * 368, h - 169, 33, { align: 'center', weight: 1.4 })));
    writeText(pen, 'ARROWS OR WASD DRIVE   SPACE DRIFT   X ITEM   C LOOK BACK', w / 2, h - 78, 20, { align: 'center', color: CREAM, weight: 1.2, rim: 1.1 });
    writeText(pen, contentCount(), w / 2, h - 32, 18, { align: 'center', color: GOLD, weight: 1.2, rim: 1.1 });
  }

  racer(pen, w, h, { level }) {
    writeText(pen, 'WHO IS DRIVING?', w / 2, 92, 50, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
    RACERS.forEach((r, i) => {
      const x = w / 2 - 560 + (i % 4) * 284, y = 132 + Math.floor(i / 4) * 262;
      this.button(pen, x, y, 268, 240, { racer: i }, r.color === '#cfd6e2' ? '#7d8fb8' : r.color, () => {
        pen.save(); pen.beginPath(); pen.roundRect(x + 14, y + 14, 240, 160, 14); pen.clip(); pen.drawImage(this.portraits[r.id], x + 44, y + 2, 180, 180); pen.restore();
        writeText(pen, r.name, x + 134, y + 201, 23, { align: 'center', weight: 1.35, rim: 0.9 });
        writeText(pen, r.kart, x + 134, y + 224, 13, { align: 'center', color: CREAM, edge: INK, weight: 1.15, rim: 0.9 });
      });
    });
    LEVELS.forEach((l, i) => this.button(pen, w / 2 - 480 + i * 326, h - 126, 308, 74, { level: i }, i === level ? RED : NAVY, () => writeText(pen, l.name, w / 2 - 326 + i * 326, h - 79, 24, { align: 'center', weight: 1.35 })));
  }

  track(pen, w, h, { pars }) {
    writeText(pen, 'PICK A GARMENT', w / 2, 92, 50, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
    TRACKS.forEach((t, i) => {
      const x = w / 2 - 566 + (i % 2) * 576, y = 128 + Math.floor(i / 2) * 306, best = bestTime(t.id), medal = medalFor(pars[t.id], best);
      this.button(pen, x, y, 556, 284, { track: t.id }, t.cloth, () => {
        this.outline(pen, t, x + 140, y + 142, 190);
        writeText(pen, t.name, x + 268, y + 76, 26, { weight: 1.4 });
        writeText(pen, `${t.zips.length} ZIP${t.zips.length > 1 ? 'S' : ''}`, x + 268, y + 118, 20, { color: GOLD, weight: 1.3, rim: 1 });
        writeText(pen, `BEST ${clockText(best)}`, x + 268, y + 166, 20, { weight: 1.25, rim: 1 });
        medalTimes(pars[t.id]).forEach((m, k) => {
          pen.beginPath(); pen.arc(x + 288 + k * 84, y + 218, 25, 0, 7); pen.fillStyle = INK; pen.fill();
          pen.beginPath(); pen.arc(x + 288 + k * 84, y + 218, 21, 0, 7); pen.fillStyle = medal && best <= m.time ? m.color : 'rgba(255,248,234,.28)'; pen.fill();
          writeText(pen, m.time.toFixed(1), x + 288 + k * 84, y + 264, 12, { align: 'center', weight: 1.15, rim: 1 });
        });
      });
    });
  }

  outline(pen, t, cx, cy, size) {
    const xs = t.hem.map((p) => p[0]), zs = t.hem.map((p) => p[1]), x0 = Math.min(...xs), z0 = Math.min(...zs), k = size / Math.max(Math.max(...xs) - x0, Math.max(...zs) - z0);
    const at = ([x, z]) => [cx + (x - (x0 + Math.max(...xs)) / 2) * k, cy + (z - (z0 + Math.max(...zs)) / 2) * k];
    const trace = (pts, closed) => {
      pen.beginPath();
      if (closed) { const p = pts.map(at), n = p.length; pen.moveTo((p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2); p.forEach((q, i) => { const r = p[(i + 1) % n]; pen.quadraticCurveTo(q[0], q[1], (q[0] + r[0]) / 2, (q[1] + r[1]) / 2); }); } else pts.map(at).forEach((q, i) => pen[i ? 'lineTo' : 'moveTo'](...q));
    };
    pen.save();
    pen.lineCap = pen.lineJoin = 'round';
    trace(t.hem, true);
    pen.fillStyle = t.patches[0]; pen.fill();
    pen.strokeStyle = CREAM; pen.lineWidth = 20; pen.stroke();
    pen.strokeStyle = NAVY; pen.lineWidth = 12; pen.stroke();
    for (const z of t.zips) { trace(z.lane, false); pen.strokeStyle = GOLD; pen.lineWidth = 7; pen.setLineDash([2, 9]); pen.stroke(); pen.setLineDash([]); }
    pen.restore();
  }

  results(pen, w, h, { race, cup, mode, newBest, medal }) {
    const me = race.player, solo = race.karts.length === 1;
    const title = solo ? (medal ? `${medal.name} MEDAL` : 'TIME TRIAL') : me.place === 1 ? 'YOU WIN!' : `YOU CAME ${placeText(me.place)}`;
    writeText(pen, title, w / 2, 96, 62, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
    const rows = race.order.slice(0, 8), top = 136, step = 62;
    rows.forEach((k, i) => {
      const y = top + i * step, x = w / 2 - 430;
      feltPatch(pen, x, y, 860, step - 8, k === me ? RED : NAVY, { r: 14, lift: 4 });
      writeText(pen, i + 1, x + 34, y + 38, 24, { color: GOLD, weight: 1.35 });
      pen.save(); pen.beginPath(); pen.roundRect(x + 78, y + 5, 64, 44, 9); pen.clip(); pen.drawImage(this.portraits[k.racer.id], x + 76, y - 9, 68, 68); pen.restore();
      writeText(pen, k.racer.name, x + 170, y + 37, 21, { weight: 1.3 });
      writeText(pen, k.finished ? clockText(k.finishTime) : 'STILL SEWING', x + 620, y + 37, 20, { align: 'right', color: CREAM, weight: 1.25 });
      if (cup) writeText(pen, `+${cup.gained[k.index]}  ${cup.points[k.index]}`, x + 826, y + 37, 21, { align: 'right', color: GOLD, weight: 1.3 });
    });
    if (newBest) writeText(pen, 'NEW BEST TIME!', w / 2, h - 138, 28, { align: 'center', color: GOLD, weight: 1.35 });
    const next = mode === 'cup' ? (cup.finished ? 'TO THE PODIUM' : `NEXT: ${cup.track.name}`) : 'RACE AGAIN';
    this.button(pen, w / 2 - 510, h - 108, 640, 82, 'next', RED, () => writeText(pen, next, w / 2 - 190, h - 56, 28, { align: 'center', weight: 1.4 }));
    this.button(pen, w / 2 + 150, h - 108, 360, 82, 'menu', DENIM, () => writeText(pen, 'MENU', w / 2 + 330, h - 56, 28, { align: 'center', weight: 1.4 }));
  }

  podium(pen, w, h, { cup, player }) {
    const ranking = cup.ranking(), won = ranking[0] === player;
    writeText(pen, won ? 'YOU WIN THE CUP!' : `${RACERS[ranking[0]].name} WINS THE CUP`, w / 2, 108, 60, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
    writeText(pen, `YOU FINISHED ${placeText(ranking.indexOf(player) + 1)} WITH ${cup.points[player]} POINTS`, w / 2, 164, 25, { align: 'center', weight: 1.3, rim: 1 });
    this.button(pen, w / 2 - 180, h - 118, 360, 84, 'menu', RED, () => writeText(pen, 'MENU', w / 2, h - 64, 29, { align: 'center', weight: 1.4 }));
  }

  pause(pen, w, h) {
    pen.fillStyle = 'rgba(42,31,51,.45)';
    pen.fillRect(0, 0, w, h);
    writeText(pen, 'PINNED DOWN', w / 2, 232, 70, { align: 'center', color: GOLD, thread: RED, weight: 1.45 });
    [['BACK TO THE RACE', 'resume', RED], ['START AGAIN', 'restart', DENIM], ['MENU', 'menu', TEAL]].forEach(([text, value, color], i) => this.button(pen, w / 2 - 250, 290 + i * 116, 500, 92, value, color, () => writeText(pen, text, w / 2, 350 + i * 116, 30, { align: 'center', weight: 1.4 })));
  }
}
