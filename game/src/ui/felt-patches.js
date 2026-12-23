// The look of everything drawn over the picture: a felt patch, a running stitch and the colours they come in.

export const CREAM = '#fff8ea', INK = '#2a1f33', RED = '#e8402f', GOLD = '#ffc21f', TEAL = '#14ab98', NAVY = '#2b2f63', DENIM = '#2f66c4';

/** A felt patch with a running stitch just inside its edge. */
export function feltPatch(pen, x, y, w, h, color, { r = 20, stitch = CREAM, lift = 7 } = {}) {
  pen.save();
  pen.fillStyle = 'rgba(42,31,51,.55)';
  pen.beginPath(); pen.roundRect(x - 2, y + lift, w + 4, h, r); pen.fill();
  pen.fillStyle = color;
  pen.beginPath(); pen.roundRect(x, y, w, h, r); pen.fill();
  pen.strokeStyle = stitch;
  pen.lineWidth = 3.4;
  pen.lineCap = 'round';
  pen.setLineDash([11, 9]);
  pen.beginPath(); pen.roundRect(x + 8, y + 8, w - 16, h - 16, r * 0.7); pen.stroke();
  pen.restore();
}
