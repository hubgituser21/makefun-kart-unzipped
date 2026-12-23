// Photographs the real item and kart models once at the start, for the round patch in the corner and the menus.
import { ITEM_IDS } from '../race/six-items.js';
import { identity, turnY, turnX, chain, move } from '../view/matrices.js';
import { WHEEL_AT } from '../view/karts/button-wheels.js';

const SIZE = 256;

function photograph(stage, parts, camera, backdrop) {
  const { mood, sun, lens, fade, rush } = stage;
  Object.assign(stage, { mood: { skyTop: backdrop, skyLow: backdrop, bounce: '#c08f86', patches: mood.patches }, sun: [0.42, 0.74, 0.52], lens: [900, 1, 0], fade: 0, rush: 0 });
  stage.draw({ shadowReach: 8, ...camera }, parts);
  Object.assign(stage, { mood, sun, lens, fade, rush });
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  canvas.getContext('2d').drawImage(stage.canvas, 0, 0, SIZE, SIZE);
  return canvas;
}

/** { thimble: canvas, ... } for the HUD and { hopkin: canvas, ... } for the menus. */
export function photographModels(stage, scene, racers) {
  const { width, height } = stage, icons = {}, portraits = {};
  stage.fit(SIZE, SIZE);
  for (const id of ITEM_IDS) icons[id] = photograph(stage, [{ mesh: scene.items[id], matrix: chain(turnX(id === 'needle' ? 0.5 : 0.12), turnY(id === 'needle' ? 0.7 : id === 'iron' ? 2.2 : 0.45)) }], { eye: [0, 0.9, 4.4], target: [0, 0, 0], fov: 0.56 }, '#3f78cf');
  icons.pocket = photograph(stage, [{ mesh: scene.pocket, matrix: turnY(0.3) }], { eye: [0, 0.5, 5.2], target: [0, 0.05, 0], fov: 0.56 }, '#3f78cf');
  racers.forEach((racer, i) => {
    const k = scene.karts[i], parts = [{ mesh: k.chassis, matrix: identity() }, { mesh: k.body, matrix: move(...k.seat) }, { mesh: k.head, matrix: move(k.seat[0], k.seat[1] + 1.12, k.seat[2]) }];
    for (const [x, y, z] of WHEEL_AT) parts.push({ mesh: k.wheel, matrix: move(x, y, z) });
    portraits[racer.id] = photograph(stage, parts, { eye: [3.0, 3.0, -5.6], target: [0, 1.62, 0], fov: 0.68 }, racer.color === '#cfd6e2' ? '#9fb2d6' : racer.color);
  });
  if (width) stage.fit(width, height);
  return { icons, portraits };
}
