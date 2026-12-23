// The round denim patch that shows the item in hand, and spins through all six while one is being dealt.
import { ITEMS, ITEM_IDS } from '../../race/six-items.js';
import { CREAM, DENIM, GOLD } from '../felt-patches.js';
import { writeText } from '../stitched-lettering.js';

export function drawItem(pen, icons, me, height, time, counts) {
  const x = 88, y = height - (counts ? 92 : 80), r = 60;
  pen.save();
  pen.fillStyle = 'rgba(42,31,51,.55)'; pen.beginPath(); pen.arc(x, y + 7, r + 2, 0, 7); pen.fill();
  pen.fillStyle = DENIM; pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill();
  const id = me.dealing > 0 ? ITEM_IDS[Math.floor(time * 14) % ITEM_IDS.length] : me.item;
  if (!id) { pen.save(); pen.globalAlpha = 0.5; pen.beginPath(); pen.arc(x, y, r - 4, 0, 7); pen.clip(); pen.drawImage(icons.pocket, x - r, y - r, r * 2, r * 2); pen.restore(); }
  if (id && icons[id]) { pen.beginPath(); pen.arc(x, y, r - 4, 0, 7); pen.clip(); pen.drawImage(icons[id], x - r, y - r, r * 2, r * 2); }
  pen.restore();
  pen.save();
  pen.strokeStyle = CREAM; pen.lineWidth = 4; pen.lineCap = 'round'; pen.setLineDash([11, 10]);
  pen.beginPath(); pen.arc(x, y, r - 5, 0, 7); pen.stroke();
  pen.restore();
  if (me.item) writeText(pen, ITEMS[me.item].name, 30, y - r - 20, 24, { color: GOLD, weight: 1.3, rim: 1 });
}
