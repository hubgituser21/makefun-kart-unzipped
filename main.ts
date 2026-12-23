// Hands in UNZIPPED GP: copies game/ and screenshots/ from beside this file to /output and writes
// /output/dossier.json with make.fun's own library. Node 22, standard library only.
// To try it here: MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repository = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The limits the bounty's gate checks against.
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  const target = join(outputDir, folder);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(repository, folder), target, { recursive: true });
}

try {
  writeFileSync(join(outputDir, 'dossier.json'), buildDossier(outputDir, limits));
} catch (problem) {
  if (!(problem instanceof DossierError)) throw problem;
  console.error(`UNZIPPED GP was not handed in: ${problem.message}`);
  process.exitCode = 1;
}
