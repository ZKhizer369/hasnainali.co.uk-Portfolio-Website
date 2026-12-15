import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer, request } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const project = fileURLToPath(new URL('../', import.meta.url));
const entry = fileURLToPath(new URL('../server/index.mjs', import.meta.url));
const appUrl = new URL('../server/app.mjs', import.meta.url).href;
const entryUrl = new URL('../server/index.mjs', import.meta.url).href;

async function availablePort() {
  const reservation = createServer();
  await new Promise((resolve) => reservation.listen(0, '127.0.0.1', resolve));
  const { port } = reservation.address();
  await new Promise((resolve) => reservation.close(resolve));
  return port;
}

async function within(promise, milliseconds, message) {
  let timer;
  try {
    return await Promise.race([promise, new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(message)), milliseconds);
    })]);
  } finally { clearTimeout(timer); }
}

function launch(t, args, environment) {
  const started = performance.now();
  const child = spawn(process.execPath, args, {
    cwd: project,
    env: { ...process.env, PORTFOLIO_LOCAL: '0', ...environment },
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
  });
  let output = '';
  child.stdout.on('data', (chunk) => { output += chunk; });
  child.stderr.on('data', (chunk) => { output += chunk; });
  const exited = new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code, signal) => resolve({ code, signal }));
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    await within(exited, 3000, 'Child process did not exit during cleanup.');
  });
  return { child, exited, started, output: () => output };
}

function get(port, path = '/', headers = {}) {
  return new Promise((resolve, reject) => {
    const req = request({ hostname: '127.0.0.1', port, path, agent: false,
      headers: { Host: 'www.hasnainali.co.uk', ...headers } }, (res) => {
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers,
        text: Buffer.concat(chunks).toString() }));
      res.on('error', reject);
    });
    req.on('error', reject);
    req.setTimeout(200, () => req.destroy(new Error('Startup HTTP probe timed out.')));
    req.end();
  });
}

async function listening(t, process, port) {
  let response;
  while (performance.now() - process.started < 3000) {
    try { response = await get(port); } catch { /* Retry until the startup deadline. */ }
    if (response) break;
    if (process.child.exitCode !== null || process.child.signalCode !== null) break;
    await new Promise((resolve) => setTimeout(resolve, 20));
  }
  const elapsed = Math.round(performance.now() - process.started);
  assert.ok(response && elapsed < 3000,
    `No HTTP listener within three seconds (${elapsed} ms): ${process.output()}`);
  assert.equal(response.status, 200, response.text);
  t.diagnostic(`Node ${globalThis.process.version}: HTTP 200 after ${elapsed} ms on assigned PORT ${port}.`);
  return response;
}

function importedEntry() {
  // The host loader owns argv[1], which must not suppress the entry's listener.
  return ['--input-type=module', '--eval', `
    import ${JSON.stringify(entryUrl)};
    process.once('message', signal => {
      process.disconnect();
      process.emit(signal);
    });
  `, 'host-loader.mjs'];
}

for (const [mode, args] of [['direct node entry', [entry]], ['host-loader import', importedEntry()]]) {
  test(`${mode} listens on assigned PORT within three seconds and serves public routes`, async (t) => {
    const port = await availablePort();
    const process = launch(t, args, { PORT: String(port) });
    const home = await listening(t, process, port);
    assert.match(home.text, /https:\/\/www\.hasnainali\.co\.uk\//);
    assert.equal((await get(port, '/', { Host: '127.0.0.1' })).status, 403);
    const card = await get(port, '/mcp/server-card');
    assert.equal(card.status, 200);
    assert.match(card.headers['content-type'], /^application\/mcp-server-card\+json/);
    assert.equal(JSON.parse(card.text).websiteUrl, 'https://www.hasnainali.co.uk/');
    const markdown = await get(port, '/', { Accept: 'text/markdown' });
    assert.equal(markdown.status, 200);
    assert.equal(markdown.text, await readFile(new URL('../dist/index.md', import.meta.url), 'utf8'));
    assert.equal((await get(port, '/unknown')).status, 404);
  });
}

test('explicit local mode permits loopback Host on the assigned port', async (t) => {
  const port = await availablePort();
  const process = launch(t, [entry], { PORT: String(port), PORTFOLIO_LOCAL: '1' });
  await listening(t, process, port);
  assert.equal((await get(port, '/', { Host: '127.0.0.1' })).status, 200);
});

test('app factory can be imported without starting the entry or reading PORT', async (t) => {
  const process = launch(t, ['--input-type=module', '--eval', `
    import { createPortfolioServer } from ${JSON.stringify(appUrl)};
    if (typeof createPortfolioServer !== 'function') throw new Error('Factory missing.');
  `], { PORT: 'invalid' });
  assert.deepEqual(await within(process.exited, 3000, 'Factory import did not exit.'), { code: 0, signal: null });
  assert.equal(process.output(), '');
});

for (const port of ['invalid', '0', '-1', '65536', '1.5']) {
  test(`entry rejects invalid PORT ${port} before listening`, async (t) => {
    const process = launch(t, [entry], { PORT: port });
    const result = await within(process.exited, 3000, 'Invalid PORT did not fail promptly.');
    assert.notEqual(result.code, 0);
    assert.match(process.output(), /PORT must be 1–65535\./);
    assert.doesNotMatch(process.output(), /listening on port/);
  });
}

for (const signal of ['SIGINT', 'SIGTERM']) {
  test(`imported entry closes its listener when its ${signal} handler runs`, async (t) => {
    const port = await availablePort();
    const process = launch(t, importedEntry(), { PORT: String(port) });
    await listening(t, process, port);
    // IPC invokes the actual signal handler on Windows, where child.kill() is forceful.
    process.child.send(signal);
    assert.deepEqual(await within(process.exited, 3000, `${signal} did not close the server.`), { code: 0, signal: null });
    await assert.rejects(get(port), { code: 'ECONNREFUSED' });
  });
}
