// Drives a headless Microsoft Edge on the NVIDIA GPU over the DevTools protocol, standard library only.
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const pause = (ms) => new Promise((done) => setTimeout(done, ms));

/** Start Edge, open one page and return helpers to drive it. close() ends the process tree and removes its profile. */
export async function openEdge({ width = 1280, height = 800 } = {}) {
  const profile = mkdtempSync(join(tmpdir(), 'unzipped-edge-'));
  const child = spawn(EDGE, [
    '--headless=new', '--use-angle=d3d11', '--force_high_performance_gpu', '--enable-gpu', '--ignore-gpu-blocklist',
    '--enable-gpu-rasterization', '--remote-debugging-port=0', `--user-data-dir=${profile}`, `--window-size=${width},${height}`,
    '--no-first-run', '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', 'about:blank',
  ], { stdio: 'ignore' });
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 150 && !existsSync(portFile); i++) await pause(100);
  await pause(200);
  const port = readFileSync(portFile, 'utf8').split('\n')[0];
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
    target = list.find((t) => t.type === 'page');
    if (!target) await pause(100);
  }
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, no) => { socket.onopen = ok; socket.onerror = no; });
  let next = 1;
  const waiting = new Map();
  const logs = [];
  socket.onmessage = (event) => {
    const m = JSON.parse(event.data);
    if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); m.error ? w.no(new Error(m.error.message)) : w.ok(m.result); }
    if (m.method === 'Runtime.consoleAPICalled') logs.push(m.params.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Runtime.exceptionThrown') logs.push('EXCEPTION ' + (m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text));
  };
  const send = (method, params = {}) => new Promise((ok, no) => { const id = next++; waiting.set(id, { ok, no }); socket.send(JSON.stringify({ id, method, params })); });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
  return {
    logs, send, pause,
    goto: (url) => send('Page.navigate', { url }),
    async evaluate(expression) {
      const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
      return r.result.value;
    },
    async until(expression, ms = 60000) {
      const end = Date.now() + ms;
      while (Date.now() < end) {
        if (await this.evaluate(expression).catch(() => false)) return true;
        await pause(60);
      }
      throw new Error(`timed out waiting for ${expression}\n${logs.join('\n')}`);
    },
    async capture(options = { format: 'jpeg', quality: 85 }) {
      const { data } = await send('Page.captureScreenshot', options);
      return Buffer.from(data, 'base64');
    },
    async close() {
      socket.close();
      spawnSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
      await pause(300);
      try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* Edge still letting go */ }
    },
  };
}

/** The name of the GPU WebGL really runs on. */
export function readGpu(page) {
  return page.evaluate(`(() => { const gl = document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance' });
    const e = gl.getExtension('WEBGL_debug_renderer_info'); return gl.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : gl.RENDERER); })()`);
}
