import assert from 'node:assert/strict';
import { request } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';
import { createPortfolioServer } from '../server/app.mjs';
import { identity, protocolVersions, maxBodyBytes } from '../server/mcp.mjs';
import { generateMcpSnapshot } from '../scripts/agent-resources.mjs';
import { chapters } from '../src/components/journey/chapters.ts';
import { ventures } from '../src/components/ventures/ventureData.ts';

const origin = 'https://www.hasnainali.co.uk';
const toolValues = {
  get_professional_profile: (data) => data.profile,
  list_business_ventures: (data) => ({ ventures: data.ventures }),
  get_career_history: (data) => ({ chapters: data.chapters }),
  get_contact_options: (data) => ({ contactOptions: data.contactOptions }),
};
const snapshot = JSON.parse(await readFile('server/generated/public-data.json', 'utf8'));

async function fixture(t, options = {}) {
  const server = await createPortfolioServer(options);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
  });
  return (path, { method = 'GET', headers = {}, body, chunks } = {}) => new Promise((resolve, reject) => {
    const req = request({ host: '127.0.0.1', port: server.address().port, path, method,
      headers: { Host: 'www.hasnainali.co.uk', ...headers } }, (res) => {
      const buffers = [];
      res.on('data', (chunk) => buffers.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers,
        body: Buffer.concat(buffers), text: Buffer.concat(buffers).toString() }));
    });
    req.on('error', reject);
    if (chunks) for (const chunk of chunks) req.write(chunk);
    req.end(body);
  });
}

function rpc(send, method, params = {}, version = '2026-07-28', extraHeaders = {}) {
  const modern = version === '2026-07-28';
  return send('/mcp', { method: 'POST', headers: {
    'Content-Type': 'application/json', Accept: 'application/json, text/event-stream',
    'MCP-Protocol-Version': version,
    ...(modern ? { 'MCP-Method': method, ...(params.name ? { 'MCP-Name': params.name } : {}) } : {}),
    ...extraHeaders,
  }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params: {
    ...params, ...(modern ? { _meta: {
      'io.modelcontextprotocol/protocolVersion': version,
      'io.modelcontextprotocol/clientInfo': { name: 'portfolio-test', version: '1.0.0' },
      'io.modelcontextprotocol/clientCapabilities': {},
    } } : {}),
  } }) });
}

test('server snapshot matches trusted rendered metadata, biography, contact and public data', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  assert.deepEqual(snapshot, JSON.parse(JSON.stringify(generateMcpSnapshot({ markup: html, template: html, chapters, ventures }))));
  assert.equal(snapshot.profile.biography.length, 2);
  assert.equal(snapshot.ventures.length, 8);
  assert.equal(snapshot.chapters.length, chapters.length);
  assert.equal(snapshot.ventures.find((v) => v.name === 'Katron').url, null);
  assert.ok(snapshot.contactOptions.some((v) => v.type === 'email'));
  assert.doesNotMatch(JSON.stringify(snapshot), /slides|\.task|src\/|data:image|private|process\.env/i);
  assert.ok(!(await readdir('dist', { recursive: true })).some((v) => /public-data|server-card|ai-catalog/.test(v)));
});

for (const version of protocolVersions) {
  test(`HTTP MCP ${version}: discovery/initialize, list, all four tools, errors, JSON and no sessions`, async (t) => {
    const send = await fixture(t);
    const modern = version === '2026-07-28';
    const opening = await rpc(send, modern ? 'server/discover' : 'initialize', modern ? {} : {
      protocolVersion: version, capabilities: {}, clientInfo: { name: 'portfolio-test', version: '1.0.0' },
    }, version);
    assert.equal(opening.status, 200, opening.text);
    const result = JSON.parse(opening.text).result;
    if (modern) {
      assert.ok(result.supportedVersions.includes(version));
      assert.deepEqual(result._meta['io.modelcontextprotocol/serverInfo'], identity);
    } else {
      assert.equal(result.protocolVersion, version);
      assert.deepEqual(result.serverInfo, identity);
      const notification = await send('/mcp', { method: 'POST', headers: {
        'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': version,
      }, body: JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) });
      assert.equal(notification.status, 202);
    }
    assert.deepEqual(Object.keys(result.capabilities), ['tools']);
    const compatibilityCard = JSON.parse((await send('/.well-known/mcp/server-card.json')).text);
    assert.deepEqual(compatibilityCard.capabilities, result.capabilities);
    const serverInfo = modern ? result._meta['io.modelcontextprotocol/serverInfo'] : result.serverInfo;
    assert.equal(compatibilityCard.name, serverInfo.name);
    assert.equal(compatibilityCard.version, serverInfo.version);
    const listing = await rpc(send, 'tools/list', {}, version);
    assert.equal(listing.status, 200, listing.text);
    const tools = JSON.parse(listing.text).result.tools;
    assert.deepEqual(tools.map((tool) => tool.name), Object.keys(toolValues));
    for (const tool of tools) {
      assert.equal(tool.annotations.readOnlyHint, true);
      assert.equal(tool.inputSchema.additionalProperties, false);
      const response = await rpc(send, 'tools/call', { name: tool.name, arguments: {} }, version);
      assert.equal(response.status, 200, response.text);
      assert.match(response.headers['content-type'], /^application\/json/);
      assert.equal(response.headers['cache-control'], 'no-store');
      assert.equal(response.headers['cdn-cache-control'], 'no-store');
      assert.equal(response.headers['mcp-session-id'], undefined);
      const payload = JSON.parse(response.text).result;
      assert.deepEqual(JSON.parse(payload.content[0].text), toolValues[tool.name](snapshot));
      assert.deepEqual(payload.structuredContent, toolValues[tool.name](snapshot));
    }
    for (const args of [{ extra: true }, null, []]) {
      const invalid = await rpc(send, 'tools/call', { name: 'get_professional_profile', arguments: args }, version);
      const payload = JSON.parse(invalid.text);
      assert.ok(payload.error || payload.result?.isError, invalid.text);
    }
    const unknown = JSON.parse((await rpc(send, 'tools/call', { name: 'send_email', arguments: {} }, version)).text);
    assert.ok(unknown.error || unknown.result?.isError);
  });
}

test('MCP body, version, method and Origin protections', async (t) => {
  const send = await fixture(t);
  for (const originValue of ['https://evil.example', 'null', 'garbage', 'https://www.hasnainali.co.uk.evil.example', `${origin}/`, 'http://www.hasnainali.co.uk']) {
    assert.equal((await rpc(send, 'tools/list', {}, '2026-07-28', { Origin: originValue })).status, 403);
  }
  assert.equal((await rpc(send, 'tools/list', {}, '2026-07-28', { Origin: origin })).status, 200);
  for (const method of ['GET', 'HEAD', 'DELETE', 'PUT', 'OPTIONS']) {
    const res = await send('/mcp', { method });
    assert.equal(res.status, 405);
    assert.equal(res.headers.allow, 'POST');
    assert.equal(res.headers['cache-control'], 'no-store');
  }
  const post = (body, headers = {}) => send('/mcp', { method: 'POST', headers: {
    'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', ...headers,
  }, body });
  assert.equal((await post('{broken')).status, 400);
  assert.equal((await post('[]')).status, 400);
  assert.equal((await post('{}', { 'Content-Type': 'text/plain' })).status, 415);
  const oversized = await post(' '.repeat(maxBodyBytes + 1));
  assert.equal(oversized.status, 413);
  const chunked = await send('/mcp', { method: 'POST', headers: {
    'Content-Type': 'application/json', Accept: 'application/json, text/event-stream',
  }, chunks: [' '.repeat(9000), ' '.repeat(9000)] });
  assert.equal(chunked.status, 413);
  const unsupported = await rpc(send, 'tools/list', {}, '2099-01-01');
  assert.equal(unsupported.status, 400);
  const incomplete = await post(JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/list', params: {
    _meta: { 'io.modelcontextprotocol/protocolVersion': '2026-07-28' },
  } }), { 'MCP-Protocol-Version': '2026-07-28', 'MCP-Method': 'tools/list' });
  assert.equal(incomplete.status, 400);
  const subscription = await rpc(send, 'subscriptions/listen', { notifications: {} });
  assert.match(subscription.headers['content-type'], /^application\/json/);
  assert.ok(JSON.parse(subscription.text).error, subscription.text);
});

test('HTTP parity: complete static responses, HEAD, conservative Markdown negotiation and caches', async (t) => {
  const send = await fixture(t);
  for (const [path, file] of [['/', 'index.html'], ['/index.md', 'index.md'], ['/llms.txt', 'llms.txt'],
    ['/legal/', 'legal/index.html'], ['/legal/index.md', 'legal/index.md'], ['/robots.txt', 'robots.txt'], ['/sitemap.xml', 'sitemap.xml']]) {
    const res = await send(path);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, await readFile(`dist/${file}`));
    const head = await send(path, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(head.body.length, 0);
    assert.equal(head.headers['content-length'], String(res.body.length));
    assert.equal(head.headers['content-type'], res.headers['content-type']);
  }
  for (const accept of ['text/markdown', 'Text/Markdown;q=1.', 'text/markdown;q=0.001', 'text/markdown ; q=0.50']) {
    const res = await send('/', { headers: { Accept: accept } });
    assert.deepEqual(res.body, await readFile('dist/index.md'));
    assert.equal(res.headers.vary, 'Accept, Accept-Encoding');
    assert.equal(res.headers['cdn-cache-control'], 'no-store');
    assert.match(res.headers.link, /rel="canonical"/);
  }
  for (const accept of ['*/*', 'text/html, text/markdown', 'text/markdown;q=0', 'text/markdown;q=0.000', 'text/markdown;q=1.001', 'text/markdown; charset=utf-8']) {
    const res = await send('/', { headers: { Accept: accept } });
    assert.deepEqual(res.body, await readFile('dist/index.html'));
    assert.match(res.headers.link, /index\.md/);
  }
  assert.match((await send('/legal/', { headers: { Accept: 'text/markdown' } })).headers['content-type'], /^text\/html/);
  const legal = await send('/legal/index.md');
  assert.match(legal.headers.link, /legal\/>; rel="canonical"/);
  assert.doesNotMatch(legal.headers.link, /co\.uk\/>; rel="canonical"/);
  const assets = await readdir('dist/assets');
  const js = assets.find((name) => /^index-.*\.js$/.test(name));
  const asset = await send(`/assets/${js}`);
  assert.deepEqual(asset.body, await readFile(`dist/assets/${js}`));
  assert.equal(asset.headers['cache-control'], 'public, max-age=31536000, immutable');
  assert.equal((await send('/favicon.svg')).headers['cache-control'], 'no-cache');
});

test('historical and canonical redirects keep query before fragment and preserve MCP POST', async (t) => {
  const send = await fixture(t);
  for (const host of ['www.hasnainali.co.uk', 'hasnainali.co.uk']) {
    for (const [path, fragment] of [['about', 'about'], ['journey', 'journey'], ['ventures', 'ventures'], ['contact', 'connect'], ['writing', 'perspective']]) {
      for (const slash of ['', '/']) {
        const res = await send(`/${path}${slash}?ref=a%23b&lang=en`, { headers: { Host: host } });
        assert.equal(res.status, 301);
        assert.equal(res.headers.location, `${origin}/?ref=a%23b&lang=en#${fragment}`);
      }
    }
  }
  for (const [path, dest] of [['/index.html', '/'], ['/legal', '/legal/'], ['/legal/index.html', '/legal/']]) {
    assert.equal((await send(`${path}?a=1`)).headers.location, `${origin}${dest}?a=1`);
  }
  const mcp = await send('/mcp?a=1', { method: 'POST', headers: { Host: 'hasnainali.co.uk' }, body: '{}' });
  assert.equal(mcp.status, 308);
  assert.equal(mcp.headers.location, `${origin}/mcp?a=1`);
  const canonical = await send('/', { headers: { 'X-Forwarded-Host': 'evil.example', 'X-Forwarded-Proto': 'http' } });
  assert.equal(canonical.status, 200);
  const spoof = await send('/', { headers: { Host: 'evil.example', 'X-Forwarded-Host': 'www.hasnainali.co.uk' } });
  assert.equal(spoof.status, 403);
  assert.equal((await send('/', { headers: { Host: '127.0.0.1' } })).status, 403);
});

test('only genuine public files are served; no traversal, source/config/archive or directory listing', async (t) => {
  const send = await fixture(t);
  for (const path of ['/unknown', '/work-with-me', '/ventures/aurtx-digital-assistant', '/ventures/hazelift',
    '/assets/', '/legal/unknown', '/.htaccess', '/legal/.htaccess', '/.env', '/server/generated/public-data.json',
    '/package.json', '/src/main.tsx', '/dist/index.html', '/README.md', '/backup.tar.gz', '/assets/../index.html',
    '/%2e%2e/package.json', '/assets/%2e%2e/index.html', '/%252e%252e/package.json', '/assets%5c..%5cpackage.json',
    '/assets/%00x.png', '/bad%ZZ', '/.well-known/unknown', '//evil.example/', '/assets/config.json']) {
    assert.equal((await send(path)).status, 404, path);
  }
  assert.equal((await send('/', { method: 'POST', body: '{}' })).status, 405);
});

test('runtime-only official card, compatibility document and AI Catalog retain distinct shapes', async (t) => {
  const send = await fixture(t);
  const response = await send('/mcp/server-card');
  const card = JSON.parse(response.text);
  assert.equal(response.headers['cache-control'], 'no-store');
  assert.match(response.headers['content-type'], /^application\/mcp-server-card\+json/);
  assert.equal(card.$schema, 'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json');
  assert.equal(card.name, identity.name);
  assert.equal(card.version, identity.version);
  // Required fields and JSDoc constraints from ext-server-card/schema.ts v1.
  assert.match(card.name, /^[a-zA-Z0-9.-]+\/[a-zA-Z0-9._-]+$/);
  assert.ok(card.name.length >= 3 && card.name.length <= 200);
  assert.ok(card.description.length >= 1 && card.description.length <= 100);
  assert.ok(card.title.length >= 1 && card.title.length <= 100);
  assert.match(card.version, /^\d+\.\d+\.\d+$/);
  assert.equal(new URL(card.websiteUrl).origin, origin);
  assert.deepEqual(card.remotes, [{ type: 'streamable-http', url: `${origin}/mcp`, supportedProtocolVersions: protocolVersions }]);
  assert.equal(card.endpoint, undefined);
  assert.equal(card.capabilities, undefined);
  const compatibility = await send('/.well-known/mcp/server-card.json');
  assert.equal(compatibility.status, 200);
  assert.equal(compatibility.headers['content-type'], 'application/json; charset=utf-8');
  assert.deepEqual(JSON.parse(compatibility.text), {
    ...identity,
    endpoint: `${origin}/mcp`,
    capabilities: { tools: { listChanged: true } },
  });
  const catalog = await send('/.well-known/ai-catalog.json');
  assert.match(catalog.headers['content-type'], /^application\/ai-catalog\+json/);
  assert.deepEqual(JSON.parse(catalog.text), { specVersion: '0.9', entries: [{ identifier: `${origin}/mcp`,
    type: 'application/mcp-server-card+json', url: `${origin}/mcp/server-card` }] });
  for (const [path, get] of [['/mcp/server-card', response],
    ['/.well-known/mcp/server-card.json', compatibility], ['/.well-known/ai-catalog.json', catalog]]) {
    assert.equal(get.status, 200);
    assert.equal(get.headers['cache-control'], 'no-store');
    assert.equal(get.headers['cdn-cache-control'], 'no-store');
    assert.equal(get.headers['x-content-type-options'], 'nosniff');
    const head = await send(path, { method: 'HEAD' });
    assert.equal(head.status, 200);
    assert.equal(head.body.length, 0);
    assert.equal(head.headers['content-length'], String(get.body.length));
    for (const header of ['content-type', 'cache-control', 'cdn-cache-control',
      'x-litespeed-cache-control', 'x-content-type-options']) {
      assert.equal(head.headers[header], get.headers[header]);
    }
    for (const method of ['GET', 'HEAD']) {
      const redirect = await send(`${path}?a=1`, { method, headers: { Host: 'hasnainali.co.uk' } });
      assert.equal(redirect.status, 301);
      assert.equal(redirect.headers.location, `${origin}${path}?a=1`);
      assert.equal(redirect.headers['cache-control'], 'no-store');
      assert.equal(redirect.body.length, 0);
    }
  }
  assert.match((await send('/')).headers.link, /rel="ai-catalog"/);
});

test('MCP peer rate and concurrency limits are bounded', async (t) => {
  const send = await fixture(t, { maxRequestsPerMinute: 2 });
  assert.equal((await rpc(send, 'tools/list')).status, 200);
  assert.equal((await rpc(send, 'tools/list')).status, 200);
  const limited = await rpc(send, 'tools/list');
  assert.equal(limited.status, 429);
  assert.ok(Number(limited.headers['retry-after']) > 0);
  assert.equal((await send('/')).status, 200);
  const busy = await fixture(t, { maxConcurrent: 0 });
  assert.equal((await rpc(busy, 'tools/list')).status, 503);
});
