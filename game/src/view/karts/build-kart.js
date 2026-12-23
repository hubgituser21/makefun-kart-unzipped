// Puts a kart together: haberdashery body, axles, wheels and driver. Models face -z, wheels touch y = 0.
import { sewBabyShoe } from './baby-shoe-kart.js';
import { sewBobbin } from './bobbin-kart.js';
import { sewButtonTin } from './button-tin-kart.js';
import { buildWheel } from './button-wheels.js';
import { sewClothesPeg } from './clothes-peg-kart.js';
import { sewNeedleCase } from './needle-case-kart.js';
import { sewPincushion } from './pincushion-kart.js';
import { buildDriver } from './stuffed-animal-driver.js';
import { sewTapeMeasure } from './tape-measure-kart.js';
import { sewThimble } from './thimble-kart.js';
import { METAL, MeshMaker } from '../mesh-maker.js';

/** How to sew each kart, and where its driver sits. */
const MODELS = {
  'BABY SHOE': { sew: sewBabyShoe, seat: [0, 0.95, 0.36] },
  THIMBLE: { sew: sewThimble, seat: [0, 1.6, 0.22] },
  BOBBIN: { sew: sewBobbin, seat: [0, 1.62, 0.2] },
  PINCUSHION: { sew: sewPincushion, seat: [0, 1.5, 0.12] },
  'TAPE MEASURE': { sew: sewTapeMeasure, seat: [0, 1.68, 0.22] },
  'BUTTON TIN': { sew: sewButtonTin, seat: [0, 1.12, 0] },
  'CLOTHES PEG': { sew: sewClothesPeg, seat: [0, 1.12, 0.36] },
  'NEEDLE CASE': { sew: sewNeedleCase, seat: [0, 1.42, 0.3] },
};

/** Everything the scene needs to draw one racer. */
export function buildKart(stage, racer, index) {
  const chassis = new MeshMaker();
  chassis.uvScale = 1.1;
  MODELS[racer.kart].sew(chassis, racer);
  chassis.paint('#dfe5ee', METAL);
  for (const z of [-0.92, 0.86]) chassis.rod([-0.95, 0.5, z], [0.95, 0.5, z], 0.07, 8);
  const { body, head } = buildDriver(racer), { seat } = MODELS[racer.kart];
  return { chassis: stage.upload(chassis), body: stage.upload(body), head: stage.upload(head), wheel: stage.upload(buildWheel(racer, index)), seat };
}
