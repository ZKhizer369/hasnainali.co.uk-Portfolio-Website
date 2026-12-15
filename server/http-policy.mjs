import { createReadStream } from 'node:fs';
import { lstat, realpath } from 'node:fs/promises';
import { basename, extname, resolve, sep } from 'node:path';
import { pipeline } from 'node:stream/promises';

export const canonicalOrigin = 'https://www.hasnainali.co.uk';
const markdownAccept = /^[\t ]*text\/markdown[\t ]*(?:;[\t ]*q=(?:1(?:\.0{0,3})?|0\.(?:[1-9][0-9]{0,2}|0[1-9][0-9]?|00[1-9]))[\t ]*)?$/i;
const fragments = { about: 'about', journey: 'journey', ventures: 'ventures', contact: 'connect', writing: 'perspective' };
const hashed = /^(?:index-[A-Za-z0-9_-]{8}\.(?:js|css)|webmcp-[A-Za-z0-9_-]{8}\.js|(?:geist|libre-baskerville)-(?:latin|latin-ext|cyrillic|vietnamese)-(?:400|500|600|700)-(?:normal|italic)-[A-Za-z0-9_-]{8}\.woff2?)$/;
const types = {
  '.html': 'text/html; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif',
  '.ico': 'image/x-icon', '.gif': 'image/gif', '.woff': 'font/woff', '.woff2': 'font/woff2',
};

export function noStore(res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('X-LiteSpeed-Cache-Control', 'no-cache');
}

export function send(req, res, status, body, type = 'text/plain; charset=utf-8') {
  noStore(res);
  res.writeHead(status, { 'Content-Type': type, 'Content-Length': Buffer.byteLength(body) });
  res.end(req.method === 'HEAD' ? undefined : body);
}

export function redirectTarget(path, query, hostname) {
  const historical = /^\/([^/]+)\/?$/.exec(path)?.[1];
  if (Object.hasOwn(fragments, historical ?? '')) return `${canonicalOrigin}/${query}#${fragments[historical]}`;
  if (path === '/index.html') return `${canonicalOrigin}/${query}`;
  if (path === '/legal' || path === '/legal/index.html') return `${canonicalOrigin}/legal/${query}`;
  if (hostname === 'hasnainali.co.uk') return `${canonicalOrigin}${path}${query}`;
  return null;
}

export function safePath(rawUrl) {
  // Validate before WHATWG URL normalization could erase dot segments.
  if (!rawUrl?.startsWith('/') || rawUrl.startsWith('//')) return null;
  const rawPath = rawUrl.split('?')[0];
  let path;
  try { path = decodeURIComponent(rawPath); } catch { return null; }
  if (/[\\\x00-\x1f\x7f%:#?]/.test(path) || path.includes('//')) return null;
  if (path.split('/').some((part) => part.startsWith('.'))) return null;
  return { path, encodedPath: rawPath, query: rawUrl.includes('?') ? rawUrl.slice(rawUrl.indexOf('?')) : '' };
}

export async function serveStatic(req, res, root, path) {
  const filePath = path === '/' ? (markdownAccept.test(req.headers.accept ?? '') ? '/index.md' : '/index.html')
    : path === '/legal/' ? '/legal/index.html' : path;
  const extension = extname(filePath).toLowerCase();
  const publicDocument = ['/index.html', '/index.md', '/legal/index.html', '/legal/index.md',
    '/llms.txt', '/robots.txt', '/sitemap.xml', '/favicon.svg'].includes(filePath);
  const publicAsset = filePath.startsWith('/assets/') && !['.html', '.md', '.json', '.xml', '.txt'].includes(extension);
  if (!types[extension] || (!publicDocument && !publicAsset)) return send(req, res, 404, 'Not found.');
  const file = resolve(root, `.${filePath}`);
  if (!file.startsWith(root + sep)) return send(req, res, 404, 'Not found.');
  let info;
  try {
    info = await lstat(file);
    if (!info.isFile() || info.isSymbolicLink() || !(await realpath(file)).startsWith(root + sep)) {
      return send(req, res, 404, 'Not found.');
    }
  } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return send(req, res, 404, 'Not found.');
    throw error;
  }
  res.setHeader('Cache-Control', hashed.test(basename(file)) && filePath.startsWith('/assets/')
    ? 'public, max-age=31536000, immutable' : 'no-cache');
  const document = ['/index.html', '/index.md', '/legal/index.html', '/legal/index.md'].includes(filePath);
  if (document || filePath === '/llms.txt') noStore(res);
  if (document) {
    res.setHeader('Vary', 'Accept, Accept-Encoding');
    const base = filePath.startsWith('/legal/') ? `${canonicalOrigin}/legal/` : `${canonicalOrigin}/`;
    const markdown = filePath.endsWith('.md');
    res.setHeader('Link', `${markdown ? `<${base}>; rel="canonical", <${base}>; rel="alternate"; type="text/html"`
      : `<${base}index.md>; rel="alternate"; type="text/markdown"`}, <${canonicalOrigin}/llms.txt>; rel="describedby"; type="text/plain", <${canonicalOrigin}/.well-known/ai-catalog.json>; rel="ai-catalog"; type="application/ai-catalog+json"`);
  }
  res.writeHead(200, { 'Content-Type': types[extension], 'Content-Length': info.size });
  if (req.method === 'HEAD') return res.end();
  await pipeline(createReadStream(file), res);
}
