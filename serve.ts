// Serves game/ on http://localhost:8080 so UNZIPPED GP can be played locally: `node serve.ts [--port 8080]`.
// Standard library only, no build step. It answers GET for files inside game/ and nothing else.
import { createReadStream, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const flag = process.argv.indexOf('--port');
const asked = flag < 0 ? 8080 : Number(process.argv[flag + 1]);
const port = Number.isInteger(asked) && asked > 0 && asked < 65536 ? asked : 8080;

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
};

/** The file a request names, or null when it is outside game/ or is no plain file. */
function findFile(requestUrl: string): { path: string; size: number } | null {
  try {
    let name = decodeURIComponent(new URL(requestUrl, 'http://localhost').pathname);
    if (name.endsWith('/')) name += 'index.html';
    const path = resolve(join(gameDir, normalize(name)));
    if (!path.startsWith(gameDir + sep)) return null;
    const info = statSync(path);
    return info.isFile() ? { path, size: info.size } : null;
  } catch {
    return null;
  }
}

createServer((request, response) => {
  const file = findFile(request.url ?? '/');
  if (!file) {
    response.writeHead(404, { 'content-type': 'text/plain' }).end('not found');
    return;
  }
  response.writeHead(200, {
    'content-type': TYPES[extname(file.path).toLowerCase()] ?? 'application/octet-stream',
    'content-length': file.size,
    'cache-control': 'no-store',
  });
  createReadStream(file.path).pipe(response);
}).listen(port, '127.0.0.1', () => console.log(`UNZIPPED GP is on http://localhost:${port}`));
