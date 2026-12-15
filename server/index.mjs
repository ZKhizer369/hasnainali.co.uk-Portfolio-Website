import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createPortfolioMcp, discovery } from './mcp.mjs';
import { canonicalOrigin, noStore, redirectTarget, safePath, send, serveStatic } from './http-policy.mjs';

const project = fileURLToPath(new URL('../', import.meta.url));

/** Creates a server without listening, so checks never need a live host. */
export async function createPortfolioServer({
  dist = resolve(project, 'dist'), snapshot = resolve(project, 'server/generated/public-data.json'),
  local = false, maxConcurrent = 32, maxRequestsPerMinute = 120, maxRateEntries = 1024,
  requestTimeoutMs = 15_000,
} = {}) {
  const root = await realpath(dist);
  const data = JSON.parse(await readFile(snapshot, 'utf8'));
  if (data.profile?.url !== `${canonicalOrigin}/` || !data.ventures?.length
    || !data.chapters?.length || !data.contactOptions?.length) throw new Error('Build the public MCP snapshot first.');
  const mcp = createPortfolioMcp(data);
  const { card, catalog } = discovery(canonicalOrigin, data.profile.name);
  const rates = new Map();
  let active = 0;
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-cache');
    let hostname;
    try {
      const host = req.headers.host;
      if (!host || /[\s/@\\?#]/.test(host)) throw new Error('Host');
      hostname = new URL(`http://${host}`).hostname;
      if (!['www.hasnainali.co.uk', 'hasnainali.co.uk', ...(local ? ['127.0.0.1', 'localhost', '[::1]'] : [])].includes(hostname)) {
        throw new Error('Host');
      }
    } catch { return send(req, res, 403, 'Host is not allowed.'); }
    // Do not trust X-Forwarded-Host, X-Forwarded-For or X-Forwarded-Proto.
    const parsed = safePath(req.url);
    const wellKnown = req.url?.split('?')[0];
    const discoveryPath = ['/.well-known/ai-catalog.json', '/.well-known/mcp/server-card.json'].includes(wellKnown);
    if (!parsed && !discoveryPath) return send(req, res, 404, 'Not found.');
    const path = parsed?.path ?? wellKnown;
    const query = parsed?.query ?? (req.url.includes('?') ? req.url.slice(req.url.indexOf('?')) : '');
    const isMcp = path === '/mcp';
    if (isMcp) {
      noStore(res);
      const origin = req.headers.origin;
      if (origin !== undefined) {
        let allowed = origin === canonicalOrigin;
        if (local) {
          try {
            const value = new URL(origin);
            allowed ||= value.origin === origin && value.protocol === 'http:'
              && ['127.0.0.1', 'localhost', '[::1]'].includes(value.hostname);
          } catch { /* Invalid supplied origins are rejected below. */ }
        }
        if (!allowed) return send(req, res, 403, 'Origin is not allowed.');
      }
    }
    const target = redirectTarget(parsed?.encodedPath ?? path, query, hostname);
    if (target) {
      noStore(res);
      res.writeHead(isMcp ? 308 : 301, { Location: target });
      return res.end();
    }
    if (isMcp && req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return send(req, res, 405, 'Method not allowed.');
    }
    if (!isMcp && !['GET', 'HEAD'].includes(req.method)) {
      res.setHeader('Allow', 'GET, HEAD');
      return send(req, res, 405, 'Method not allowed.');
    }
    let timer;
    try {
      if (isMcp) {
        const now = Date.now();
        // Bounded state, keyed by the actual peer. Behind a proxy this is a
        // conservative shared budget; configure trusted edge limits separately.
        for (const [key, value] of rates) if (value.until <= now) rates.delete(key);
        const peer = req.socket.remoteAddress;
        let rate = rates.get(peer);
        if (!rate) {
          if (rates.size >= maxRateEntries) return send(req, res, 503, 'Server is busy.');
          rate = { count: 0, until: now + 60_000 };
          rates.set(peer, rate);
        }
        if (++rate.count > maxRequestsPerMinute) {
          res.setHeader('Retry-After', String(Math.max(1, Math.ceil((rate.until - now) / 1000))));
          return send(req, res, 429, 'Request limit reached.');
        }
        if (active >= maxConcurrent) return send(req, res, 503, 'Server is busy.');
        active++;
        timer = setTimeout(() => res.destroy(), requestTimeoutMs);
        try { await mcp.handle(req, res); } finally { active--; }
      } else if (path === '/mcp/server-card' || path === '/.well-known/mcp/server-card.json') {
        send(req, res, 200, JSON.stringify(card), 'application/mcp-server-card+json; charset=utf-8');
      } else if (path === '/.well-known/ai-catalog.json') {
        send(req, res, 200, JSON.stringify(catalog), 'application/ai-catalog+json; charset=utf-8');
      } else {
        await serveStatic(req, res, root, path);
      }
    } catch {
      if (!res.headersSent) send(req, res, 500, 'Internal server error.');
      else res.destroy();
    } finally { clearTimeout(timer); }
  });
  server.requestTimeout = requestTimeoutMs;
  server.headersTimeout = Math.min(10_000, requestTimeoutMs);
  server.keepAliveTimeout = 5_000;
  server.maxRequestsPerSocket = 100;
  server.maxConnections = 256;
  server.on('close', () => { void mcp.close(); });
  return server;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const port = Number(process.env.PORT || 3000);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be 1–65535.');
  const local = process.env.PORTFOLIO_LOCAL === '1';
  const server = await createPortfolioServer({ local });
  server.listen(port, local ? '127.0.0.1' : '0.0.0.0', () => console.log(`Portfolio Node server listening on port ${port}.`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => {
    server.close();
    const timer = setTimeout(() => server.closeAllConnections(), 5_000);
    timer.unref();
  });
}
