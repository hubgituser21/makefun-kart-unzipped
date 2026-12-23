// Takes the four screenshots in shots.json: node tools/take-screenshots.mjs [folder]
// Each is one frame of the real game at 1280x800, captured by Edge on the NVIDIA GPU and saved as it comes.
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openEdge, readGpu } from './edge-session.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), out = process.argv[2] ?? join(root, 'screenshots');
const PORT = 8126, LARGEST = 262144;
mkdirSync(out, { recursive: true });
const server = spawn(process.execPath, [join(root, 'serve.ts'), '--port', String(PORT)], { stdio: 'ignore' });
const page = await openEdge({ width: 1280, height: 800 });
try {
  const gpu = await readGpu(page);
  console.log(gpu);
  if (!/NVIDIA/.test(gpu)) throw new Error('screenshots must come from the NVIDIA GPU');
  for (const { name, query } of JSON.parse(readFileSync(join(root, 'shots.json'), 'utf8'))) {
    await page.goto(`http://localhost:${PORT}/${query}`);
    await page.until(`location.search === ${JSON.stringify(query)} && document.documentElement.dataset.shot !== undefined`);
    if (await page.evaluate('document.documentElement.dataset.shot') !== 'ready') throw new Error(`${name}: the race never reached that moment`);
    await page.pause(250);
    let quality = 86, image = await page.capture({ format: 'jpeg', quality });
    while (image.length > LARGEST && quality > 50) image = await page.capture({ format: 'jpeg', quality: quality -= 3 });
    writeFileSync(join(out, name), image);
    console.log(name, image.length, 'bytes at quality', quality);
  }
  if (page.logs.length) console.log(page.logs.join('\n'));
} finally {
  await page.close();
  server.kill();
}
