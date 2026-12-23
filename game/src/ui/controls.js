// Keyboard and mouse, turned into the five things a racer can do.

const KEYS = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'drift', ShiftLeft: 'drift', ShiftRight: 'drift', KeyX: 'use', KeyE: 'use', Enter: 'use', KeyC: 'back',
};
const COMMANDS = { Escape: 'pause', KeyP: 'pause', KeyM: 'mute', KeyR: 'restart', Enter: 'accept', Space: 'accept', ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down', Backspace: 'return' };

export class Controls {
  constructor(target) {
    this.down = new Set();
    this.commands = [];
    this.pointer = { x: 0, y: 0, go: false, drift: false, clicked: false, moved: false };
    this.steer = 0;
    this.usePressed = false;
    addEventListener('keydown', (e) => {
      if (KEYS[e.code] || COMMANDS[e.code]) e.preventDefault();
      if (e.repeat) return;
      if (KEYS[e.code]) this.down.add(KEYS[e.code]);
      if (KEYS[e.code] === 'use') this.usePressed = true;
      if (COMMANDS[e.code]) this.commands.push(COMMANDS[e.code]);
    });
    addEventListener('keyup', (e) => this.down.delete(KEYS[e.code]));
    addEventListener('blur', () => { this.down.clear(); this.pointer.go = this.pointer.drift = false; });
    addEventListener('contextmenu', (e) => e.preventDefault());
    target.addEventListener('pointermove', (e) => Object.assign(this.pointer, { x: e.clientX, y: e.clientY, moved: true }));
    target.addEventListener('pointerdown', (e) => {
      Object.assign(this.pointer, { x: e.clientX, y: e.clientY });
      if (e.button === 0) { this.pointer.go = true; this.pointer.clicked = true; }
      if (e.button === 1) this.usePressed = true;
      if (e.button === 2) this.pointer.drift = true;
    });
    addEventListener('pointerup', (e) => { if (e.button === 0) this.pointer.go = false; if (e.button === 2) this.pointer.drift = false; });
    addEventListener('wheel', () => { if (this.pointer.go) this.usePressed = true; }, { passive: true });
  }

  /** Menu commands and clicks since the last call. */
  takeCommands() { const list = this.commands; this.commands = []; const { clicked } = this.pointer; this.pointer.clicked = false; return { list, clicked }; }

  /** Race controls. Keys ease in like a wheel; holding the left button drives towards the cursor. */
  read(dt) {
    const d = this.down, p = this.pointer;
    let want = (d.has('right') ? 1 : 0) - (d.has('left') ? 1 : 0);
    const rate = want === 0 ? 9 : Math.sign(want) !== Math.sign(this.steer) ? 11 : 5.5;
    if (p.go && want === 0) { want = Math.max(-1, Math.min(1, ((p.x / innerWidth) * 2 - 1) * 2.2)); this.steer = want; } else {
      const step = rate * dt;
      this.steer += Math.max(-step, Math.min(step, want - this.steer));
    }
    const use = this.usePressed;
    this.usePressed = false;
    return { throttle: d.has('up') || p.go, brake: d.has('down'), steer: this.steer, drift: d.has('drift') || p.drift, use, back: d.has('back') };
  }
}
