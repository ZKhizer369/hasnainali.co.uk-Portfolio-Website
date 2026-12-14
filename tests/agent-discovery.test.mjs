import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const config = JSON.parse(await readFile('vercel.json', 'utf8'));
const source = await readFile('index.html', 'utf8');
const canonical = 'https://www.hasnainali.co.uk/';
const markdownCondition = [{ type: 'header', key: 'accept', value: { eq: 'text/markdown' } }];
const discoveryRules = config.headers.filter((rule) => !rule.source.startsWith('/assets/'));

// Evaluate only this configuration's literal paths and exact header equality.
// This fixture is not Vercel's routing engine or a weighted HTTP Accept parser.
function evaluatePolicy(path, accept) {
  const request = new URL(path, canonical);
  const matches = (rule) => rule.source === request.pathname
    && (!rule.has || rule.has.every((condition) => condition.type === 'header'
      && condition.key === 'accept' && accept === condition.value.eq));
  const rewrite = config.rewrites.find(matches);
  const destination = new URL(rewrite?.destination ?? request.pathname, canonical);
  destination.search = request.search;
  const headers = Object.fromEntries(discoveryRules.filter(matches)
    .flatMap((rule) => rule.headers.map(({ key, value }) => [key.toLowerCase(), value])));
  return { destination, headers };
}

test('only the root can negotiate the explicit bare Markdown media type', () => {
  assert.deepEqual(config.rewrites, [{
    source: '/', has: markdownCondition, destination: '/index.md',
  }]);
  assert.deepEqual(Object.keys(config).sort(), ['$schema', 'headers', 'redirects', 'rewrites']);
  assert.deepEqual(discoveryRules.map((rule) => rule.source), ['/', '/', '/index.md', '/llms.txt']);
  assert.deepEqual(discoveryRules.filter((rule) => rule.has).map((rule) => rule.has), [markdownCondition]);
  for (const rule of discoveryRules) {
    assert.deepEqual(Object.keys(rule).sort(), rule.has ? ['has', 'headers', 'source'] : ['headers', 'source']);
  }

  const markdown = evaluatePolicy('/', 'text/markdown');
  assert.equal(markdown.destination.pathname, '/index.md');
  assert.equal(markdown.headers['content-type'], 'text/markdown; charset=utf-8');
  for (const accept of [
    undefined, '*/*', 'text/html', 'text/plain',
    'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8',
    'text/markdown;q=0', 'text/markdown;q=1', 'text/markdown;q=0.5, text/html;q=1',
    'text/html, text/markdown', 'text/markdown, text/html', 'text/*',
    'application/json', 'Text/Markdown', ' text/markdown ',
  ]) {
    const result = evaluatePolicy('/', accept);
    assert.equal(result.destination.pathname, '/', String(accept));
    assert.equal(result.headers['content-type'], 'text/html; charset=utf-8', String(accept));
  }
  for (const path of ['/missing', '/about', '/nested/index.md', '/index.md', '/llms.txt']) {
    assert.equal(evaluatePolicy(path, 'text/markdown').destination.pathname, path);
  }
});

test('literal resource routes retain query strings without adding query-dependent discovery URLs', () => {
  for (const accept of [undefined, 'text/html', 'text/markdown']) {
    const result = evaluatePolicy('/?utm_source=example&ref=one%20two', accept);
    assert.equal(result.destination.pathname, accept === 'text/markdown' ? '/index.md' : '/');
    assert.equal(result.destination.search, '?utm_source=example&ref=one%20two');
  }
  assert.match(source, /<link rel="alternate" type="text\/markdown" href="\/index\.md" title="Markdown representation" \/>/);
  assert.match(source, /<link rel="describedby" type="text\/plain" href="\/llms\.txt" \/>/);
  assert.equal((source.match(/rel="alternate" type="text\/markdown"/g) ?? []).length, 1);
  assert.equal((source.match(/rel="describedby" type="text\/plain"/g) ?? []).length, 1);
  assert.equal((source.match(/rel="canonical"/g) ?? []).length, 1);
});

test('both root variants and direct Markdown declare conservative browser and intermediary cache policy', () => {
  for (const [path, accept] of [['/', undefined], ['/', 'text/html'], ['/', 'text/markdown'], ['/index.md', undefined]]) {
    const { headers } = evaluatePolicy(path, accept);
    assert.equal(headers.vary, 'Accept, Accept-Encoding');
    assert.equal(headers['cache-control'], 'no-store');
    assert.equal(headers['cdn-cache-control'], 'no-store');
    assert.equal(headers['vercel-cdn-cache-control'], undefined);
  }
  const markdown = evaluatePolicy('/index.md', 'text/html');
  assert.equal(markdown.headers['content-type'], 'text/markdown; charset=utf-8');
  assert.equal(markdown.headers.link, evaluatePolicy('/', 'text/markdown').headers.link);
  const llms = evaluatePolicy('/llms.txt', undefined);
  assert.equal(llms.headers['content-type'], 'text/plain; charset=utf-8');
  assert.equal(llms.headers['cache-control'], 'no-store');
  assert.equal(llms.headers['cdn-cache-control'], 'no-store');
  // Vercel still caches static files internally. Deployment must verify alternating
  // requests across the header-conditioned root route and distinct resource paths.
});

test('HTTP discovery links use stable absolute canonical resource URLs', () => {
  const parseLinks = (value) => value.split(', ').map((entry) => {
    const match = entry.match(/^<([^>]+)>; rel="([^"]+)"(?:; type="([^"]+)")?$/);
    assert.ok(match, entry);
    const [, href, rel, type] = match;
    const url = new URL(href);
    assert.equal(url.origin, new URL(canonical).origin);
    assert.equal(url.search, '');
    assert.equal(url.hash, '');
    return { href, rel, ...(type ? { type } : {}) };
  });
  assert.deepEqual(parseLinks(evaluatePolicy('/', undefined).headers.link), [
    { href: `${canonical}index.md`, rel: 'alternate', type: 'text/markdown' },
    { href: `${canonical}llms.txt`, rel: 'describedby', type: 'text/plain' },
  ]);
  const expectedMarkdownLinks = [
    { href: canonical, rel: 'canonical' },
    { href: canonical, rel: 'alternate', type: 'text/html' },
    { href: `${canonical}llms.txt`, rel: 'describedby', type: 'text/plain' },
  ];
  assert.deepEqual(parseLinks(evaluatePolicy('/', 'text/markdown').headers.link), expectedMarkdownLinks);
  assert.deepEqual(parseLinks(evaluatePolicy('/index.md', undefined).headers.link), expectedMarkdownLinks);
});

test('all six legacy redirects remain permanent and unknown paths have no fallback route', () => {
  assert.deepEqual(config.redirects, [
    { source: '/about', destination: '/#about', permanent: true },
    { source: '/journey', destination: '/#journey', permanent: true },
    { source: '/ventures', destination: '/#ventures', permanent: true },
    { source: '/contact', destination: '/#connect', permanent: true },
    { source: '/index.html', destination: '/', permanent: true },
    { source: '/writing', destination: '/#perspective', permanent: true },
  ]);
  assert.equal(config.routes, undefined);
  assert.equal(config.errorPage, undefined);
  assert.equal(config.rewrites.some((rule) => rule.source !== '/'), false);
  assert.deepEqual(evaluatePolicy('/missing-page', 'text/markdown').headers, {});
});

test('the sitemap includes the new legal page and preserves the homepage content date', async () => {
  const current = await readFile('public/sitemap.xml', 'utf8');
  const baseline = await readFile('.task/verification/seo-phase2-baseline/source/public/sitemap.xml', 'utf8');
  assert.deepEqual([...current.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((match) => match[1]), ['2026-11-28', '2026-12-14']);
  const homepage = current.replace(/  <url>\r?\n    <loc>https:\/\/www\.hasnainali\.co\.uk\/legal\/<\/loc>[\s\S]*?<\/url>\r?\n/, '');
  assert.equal(homepage.replace(/^[ \t]*<lastmod>2026-11-28<\/lastmod>\r?\n/m, ''), baseline);
  assert.deepEqual([...current.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]), [canonical, `${canonical}legal/`]);
});

test('the existing footer heading gains an ordinary Connect link without extra visible copy', async () => {
  const footer = await readFile('dist/index.html', 'utf8');
  const heading = footer.match(/<h2\b[^>]*id="footer-heading"[\s\S]*?<\/h2>/)?.[0];
  assert.ok(heading);
  assert.match(heading, /id="footer-heading"/);
  assert.match(heading, /<a href="#connect" class="block">\s*<span class="block">Let(?:'|&#x27;)s build<\/span>\s*<em\b[^>]*>\s*what matters\.\s*<\/em>\s*<\/a>/);
  assert.equal((heading.match(/<a\b/g) ?? []).length, 1);
  assert.doesNotMatch(heading, /aria-label|sr-only|hidden/);
  assert.match(footer, /href="mailto:contact@hasnainali\.co\.uk"/);
});

test('approved Content Signals declare permissions without changing crawler access rules', async () => {
  const active = await readFile('public/robots.txt', 'utf8');
  const baseline = await readFile('.task/verification/seo-phase2-baseline/source/public/robots.txt', 'utf8');
  const signal = 'Content-Signal: search=yes, ai-input=yes';
  assert.equal(active.replace(`${signal}\n`, ''), baseline);
  assert.deepEqual(active.trim().split(/\r?\n/), [
    'User-agent: *', signal, 'Allow: /', `Sitemap: ${canonical}sitemap.xml`,
  ]);
  assert.doesNotMatch(active, /ai-train|Disallow:/i);
  const proposal = await readFile('deployment/content-signals/robots.proposed.txt', 'utf8');
  assert.match(proposal, /^# INACTIVE PROPOSAL: owner approval is required before publishing this policy\./);
  assert.match(proposal, /^User-agent: \*\nContent-Signal: search=yes, ai-input=yes, ai-train=no\nAllow: \/\nSitemap: https:\/\/www\.hasnainali\.co\.uk\/sitemap\.xml\n$/m);
});
