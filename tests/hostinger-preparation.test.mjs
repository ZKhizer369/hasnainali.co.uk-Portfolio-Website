import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { basename } from 'node:path';
import test from 'node:test';

const sourcePath = 'deployment/hostinger/htaccess.example';
const source = await readFile(sourcePath, 'utf8');
const directives = source.split(/\r?\n/).map((line) => line.trim())
  .filter((line) => line && !line.startsWith('#'));

// This strict parser models this file's documented directive subset only.
// It does NOT execute Apache/LiteSpeed or certify Hostinger/CDN behavior.
function parseHeaderDirective(line) {
  const match = line.match(/^Header set ([\w-]+) (?:"((?:\\.|[^"\\])*)"|'([^']*)')$/);
  assert.ok(match, `unsupported directive: ${line}`);
  // Preserve literal bytes: unescaping here would hide malformed Link headers
  // observed on LiteSpeed when escaped quotes were used in the configuration.
  return { name: match[1].toLowerCase(), value: match[2] ?? match[3] };
}

function parseLinkValue(value) {
  // Only the RFC 8288 relation/type subset used by this configuration is modeled.
  return value.split(', ').map((entry) => {
    const match = entry.match(/^<([^<>\s]+)>; rel="([a-z]+)"(?:; type="([a-z]+\/[a-z+.-]+)")?$/);
    assert.ok(match, `invalid Link value: ${entry}`);
    return {
      url: new URL(match[1]).href,
      rel: match[2],
      ...(match[3] ? { type: match[3] } : {}),
    };
  });
}

const rules = [];
const headers = [];
const mime = [];
let conditions = [];
let scope;
let moduleOpen = false;
for (const line of directives) {
  if (/^<IfModule (?:mod_rewrite|mod_mime|mod_headers)\.c>$/.test(line)) {
    assert.equal(moduleOpen, false);
    moduleOpen = true;
    continue;
  }
  if (line === '</IfModule>') {
    assert.equal(moduleOpen, true);
    assert.equal(scope, undefined);
    moduleOpen = false;
    continue;
  }
  assert.equal(moduleOpen, true, line);
  if (line === 'RewriteEngine On') continue;
  let match = line.match(/^RewriteCond %\{(THE_REQUEST|HTTP_HOST|HTTP_ACCEPT)\} (\S+)(?: \[(NC)\])?$/);
  if (match) {
    conditions.push({ variable: match[1], pattern: match[2], insensitive: Boolean(match[3]) });
    continue;
  }
  match = line.match(/^RewriteRule (\S+) (\S+) \[([^\]]+)\]$/);
  if (match) {
    rules.push({ matcher: new RegExp(match[1]), target: match[2], flags: match[3].split(','), conditions });
    conditions = [];
    continue;
  }
  match = line.match(/^AddType (\S+) (\.\w+)$/);
  if (match) {
    mime.push({ type: match[1], extension: match[2] });
    continue;
  }
  match = line.match(/^<(Files|FilesMatch) "([^"]+)">$/);
  if (match) {
    assert.equal(scope, undefined);
    scope = { tag: match[1], matcher: match[1] === 'Files' ? match[2] : new RegExp(match[2]) };
    continue;
  }
  if (/^<\/Files(?:Match)?>$/.test(line)) {
    assert.ok(scope);
    assert.equal(line, `</${scope.tag}>`);
    scope = undefined;
    continue;
  }
  headers.push({ ...parseHeaderDirective(line), scope });
}
assert.equal(conditions.length, 0);
assert.equal(moduleOpen, false);
const redirects = rules.filter((rule) => rule.flags.includes('R=301'));
const legalSource = await readFile('deployment/hostinger/legal-htaccess.example', 'utf8');
const legalHeaders = [];
let legalScope;
for (const line of legalSource.split(/\r?\n/).map((line) => line.trim())) {
  const match = line.match(/^<(Files|FilesMatch) "([^"]+)">$/);
  if (match) legalScope = { tag: match[1], matcher: match[1] === 'Files' ? match[2] : new RegExp(match[2]) };
  else if (/^<\/Files(?:Match)?>$/.test(line)) legalScope = undefined;
  else if (line.startsWith('Header ')) legalHeaders.push({ ...parseHeaderDirective(line), scope: legalScope });
  else assert.ok(!line || line.startsWith('#') || /^<\/?IfModule\b/.test(line) || line === '</IfModule>' || line === 'AddType text/markdown .md', line);
}

function conditionMatches(condition, variables) {
  const negated = condition.pattern.startsWith('!');
  const pattern = negated ? condition.pattern.slice(1) : condition.pattern;
  const matches = new RegExp(pattern, condition.insensitive ? 'i' : '').test(variables[condition.variable]);
  return negated ? !matches : matches;
}

function resolveRequest(input, { internalIndex = false, accept, method = 'GET' } = {}) {
  const url = new URL(input);
  const variables = {
    THE_REQUEST: `${method} ${url.pathname}${url.search} HTTP/1.1`,
    HTTP_HOST: url.host,
    HTTP_ACCEPT: accept ?? '',
    REQUEST_URI: url.pathname,
  };
  let path = internalIndex ? 'index.html' : decodeURIComponent(url.pathname).slice(1);
  let rewrites = 0;
  for (let round = 0; round < 4; round += 1) {
    let rewritten = false;
    for (const rule of rules) {
      if (!rule.matcher.test(path) || !rule.conditions.every((condition) => conditionMatches(condition, variables))) continue;
      if (rule.target === '-') continue;
      const target = new URL(rule.target.replaceAll('%{REQUEST_URI}', variables.REQUEST_URI), url);
      target.search = url.search;
      if (rule.flags.includes('R=301')) return { redirect: target.href, rewrites };
      path = target.pathname.slice(1);
      variables.REQUEST_URI = target.pathname;
      rewritten = true;
      rewrites += 1;
      assert.ok(rule.flags.includes('L'));
      break;
    }
    if (!rewritten) {
      const destination = new URL(`/${path || 'index.html'}`, url);
      destination.search = url.search;
      return { redirect: null, destination, headers: policyFor(destination.pathname), rewrites };
    }
  }
  assert.fail('internal rewrite did not terminate');
}

function redirectFor(input, options) {
  return resolveRequest(input, options).redirect;
}

function policyFor(path, { inheritLegal = true } = {}) {
  const resolvedPath = path.endsWith('/') ? `${path}index.html` : path;
  const file = basename(resolvedPath);
  const result = {};
  const effectiveHeaders = inheritLegal && resolvedPath.startsWith('/legal/') ? [...headers, ...legalHeaders] : headers;
  for (const header of effectiveHeaders) {
    if (!header.scope || (header.scope.tag === 'Files'
      ? header.scope.matcher === file : header.scope.matcher.test(file))) {
      result[header.name] = header.value;
    }
  }
  return result;
}

test('the Hostinger build includes exactly the authoritative hidden configuration', async () => {
  assert.equal(await readFile('dist/.htaccess', 'utf8'), source);
  assert.match(source, /back up the existing document-root \.htaccess and merge/);
  assert.match(source, /Keep Hostinger Force HTTPS enabled/);
  assert.equal(redirects.length, 9);
  assert.equal(rules.length, 11);
  assert.deepEqual(mime, [{ type: 'text/markdown', extension: '.md' }]);
  assert.doesNotMatch(directives.join('\n'), /HTTPS|FORWARDED|expr=|ErrorDocument|Content-Signal/);
  assert.deepEqual(rules.filter((rule) => rule.target === '-').map((rule) => rule.flags), [['E=cache-control:no-cache']]);
  assert.equal(rules.at(-1).target, 'index.md');
  assert.equal(rules.at(-1).matcher.source, '^$');
  assert.deepEqual(rules.at(-1).conditions.map((condition) => condition.variable), ['HTTP_ACCEPT']);
  for (const rule of redirects) {
    assert.ok(rule.flags.includes('L'));
    assert.match(rule.target, /^https:\/\/www\.hasnainali\.co\.uk(?:\/|%\{REQUEST_URI\}$)/);
    if (rule.target.includes('#')) assert.ok(rule.flags.includes('NE'));
  }
});

test('legal directory headers override inherited homepage basenames with legal discovery links', async () => {
  assert.equal(await readFile('dist/legal/.htaccess', 'utf8'), legalSource);
  for (const path of ['/legal/', '/legal/index.html', '/legal/index.md']) {
    const policy = policyFor(path);
    assert.equal(policy['cache-control'], 'no-store', path);
    assert.equal(policy['cdn-cache-control'], 'no-store', path);
    assert.equal(policy['x-litespeed-cache-control'], 'no-cache', path);
    assert.equal(policy.vary, 'Accept, Accept-Encoding', path);
    assert.equal(policy['content-type'], path.endsWith('.md') ? 'text/markdown; charset=utf-8' : 'text/html; charset=utf-8');
    const links = parseLinkValue(policy.link);
    assert.ok(links.some((link) => link.url === (path.endsWith('.md')
      ? 'https://www.hasnainali.co.uk/legal/' : 'https://www.hasnainali.co.uk/legal/index.md')));
    assert.ok(!links.some((link) => link.url === 'https://www.hasnainali.co.uk/' || link.url === 'https://www.hasnainali.co.uk/index.md'));
    assert.notEqual(policy.link, policyFor(path, { inheritLegal: false }).link, 'child must correct inherited root basename header');
  }
  for (const line of legalSource.split(/\r?\n/).map((line) => line.trim()).filter((line) => line.startsWith('Header set Link '))) {
    assert.match(line, /^Header set Link '[^']+'$/);
    assert.doesNotMatch(line, /\\/);
    parseLinkValue(parseHeaderDirective(line).value);
  }
  assert.doesNotMatch(legalSource, /Header\s+.*expr=/);
});

test('legal canonical redirects preserve queries and do not redirect internal directory indexes', () => {
  for (const host of ['hasnainali.co.uk', 'www.hasnainali.co.uk']) {
    for (const path of ['/legal', '/legal/index.html']) {
      assert.equal(redirectFor(`https://${host}${path}?ref=a%23b&lang=en`),
        'https://www.hasnainali.co.uk/legal/?ref=a%23b&lang=en');
    }
  }
  assert.equal(redirectFor('https://www.hasnainali.co.uk/legal/'), null);
  // THE_REQUEST stays /legal/ while DirectoryIndex maps to legal/index.html.
  const rule = rules.find((rule) => rule.matcher.source === '^legal\\/index\\.html$');
  assert.ok(rule);
  assert.equal(conditionMatches(rule.conditions[0], { THE_REQUEST: 'GET /legal/ HTTP/1.1' }), false);
  for (const path of ['/legal/index.md', '/legal/unknown', '/unknown/legal', '/unknown/legal/index.html']) {
    const result = resolveRequest(`https://www.hasnainali.co.uk${path}`, { accept: 'text/markdown' });
    assert.equal(result.redirect, null);
    assert.equal(result.destination.pathname, path);
    assert.equal(result.rewrites, 0);
  }
});

test('approved redirects preserve queries and literal destination fragments on both hosts', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const cases = [
    ['/about', '#about'], ['/journey', '#journey'], ['/ventures', '#ventures'],
    ['/contact', '#connect'], ['/writing', '#perspective'],
  ];
  for (const [, fragment] of cases) assert.match(html, new RegExp(`id="${fragment.slice(1)}"`));
  for (const scheme of ['http', 'https']) {
    for (const host of ['hasnainali.co.uk', 'www.hasnainali.co.uk']) {
      for (const [path, fragment] of cases) {
        for (const slash of ['', '/']) {
          assert.equal(redirectFor(`${scheme}://${host}${path}${slash}?ref=a%23b&lang=en`),
            `https://www.hasnainali.co.uk/?ref=a%23b&lang=en${fragment}`);
        }
      }
      assert.equal(redirectFor(`${scheme}://${host}/index.html?ref=old`),
        'https://www.hasnainali.co.uk/?ref=old');
      assert.equal(redirectFor(`${scheme}://${host}/`, { internalIndex: true }),
        host.startsWith('www.') ? null : 'https://www.hasnainali.co.uk/');
    }
  }
});

test('hostname rules preserve paths without an origin TLS loop or arbitrary fallback', () => {
  for (const path of [
    '/', '/work-with-me', '/ventures/aurtx-digital-assistant', '/ventures/hazelift',
    '/unknown', '/unknown/deep/', '/nested/index.html', '/about%23extra', '/unknown%23part',
  ]) {
    assert.equal(redirectFor(`https://www.hasnainali.co.uk${path}?a=1%232`), null, path);
    assert.equal(redirectFor(`https://hasnainali.co.uk${path}?a=1%232`),
      `https://www.hasnainali.co.uk${path}?a=1%232`, path);
    // Edge Force HTTPS is a separately verified hosting prerequisite; the origin
    // deliberately does not redirect an already-canonical host based on TLS state.
    assert.equal(redirectFor(`http://www.hasnainali.co.uk${path}?a=1%232`), null, path);
  }
  assert.deepEqual(redirects[0].conditions.map((condition) => condition.variable), ['THE_REQUEST']);
  assert.deepEqual(redirects.at(-1).conditions.map((condition) => condition.variable), ['HTTP_HOST']);
});

test('root GET and HEAD negotiate only an explicit acceptable Markdown media type', () => {
  const markdownAccepts = [
    'text/markdown', 'Text/Markdown', ' text/markdown\t',
    'text/markdown;q=1', 'text/markdown;q=1.', 'text/markdown;q=1.000',
    'text/markdown;q=0.001', 'text/markdown;q=0.010', 'text/markdown;q=0.1',
    'text/markdown;q=0.50', 'text/markdown;q=0.999', '\ttext/markdown ;\tq=0.5\t',
  ];
  const htmlAccepts = [
    undefined, '', 'text/html', 'text/plain', '*/*', 'text/*',
    'text/markdown;q=0', 'text/markdown;q=0.', 'text/markdown;q=0.000',
    'text/markdown;q=1.001', 'text/markdown;q=0.0001', 'text/markdown;q=.5',
    'text/markdown;q=2', 'text/markdown;q=-1', 'text/markdown;q=NaN',
    'text/markdown;q=01', 'text/markdown;q=0.5;q=1', 'text/markdown; charset=utf-8',
    'text/markdown, text/html', 'text/html, text/markdown',
    'text/markdown;q=1, text/html;q=0.1', 'text/markdown;q=0.5, */*;q=0.1',
    'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  ];
  for (const method of ['GET', 'HEAD']) {
    for (const [accepts, expected] of [[markdownAccepts, 'index.md'], [htmlAccepts, 'index.html']]) {
      for (const accept of accepts) {
        const result = resolveRequest('https://www.hasnainali.co.uk/?ref=a%23b&lang=en', { accept, method });
        assert.equal(result.redirect, null);
        assert.equal(result.destination.pathname, `/${expected}`, `${method} ${String(accept)}`);
        assert.equal(result.destination.search, '?ref=a%23b&lang=en');
        assert.equal(result.rewrites, expected === 'index.md' ? 1 : 0);
        assert.equal(result.headers['content-type'], expected === 'index.md'
          ? 'text/markdown; charset=utf-8' : 'text/html; charset=utf-8');
      }
    }
  }
});

test('negotiation follows canonical redirects and never rewrites resource or unknown paths', () => {
  for (const method of ['GET', 'HEAD']) {
    for (const accept of ['text/markdown', 'text/html', undefined]) {
      const options = { method, accept };
      assert.deepEqual(resolveRequest('https://hasnainali.co.uk/?ref=one', options), {
        redirect: 'https://www.hasnainali.co.uk/?ref=one', rewrites: 0,
      });
      for (const [path, fragment] of [
        ['/about', '#about'], ['/journey', '#journey'], ['/ventures', '#ventures'],
        ['/contact', '#connect'], ['/writing', '#perspective'], ['/index.html', ''],
      ]) {
        for (const host of ['hasnainali.co.uk', 'www.hasnainali.co.uk']) {
          assert.deepEqual(resolveRequest(`https://${host}${path}?ref=one`, options), {
            redirect: `https://www.hasnainali.co.uk/?ref=one${fragment}`, rewrites: 0,
          });
        }
      }
      for (const path of ['/index.md', '/llms.txt', '/unknown', '/unknown/deep/', '/nested/index.html',
        '/work-with-me', '/ventures/aurtx-digital-assistant', '/ventures/hazelift']) {
        const result = resolveRequest(`https://www.hasnainali.co.uk${path}?ref=one`, options);
        assert.equal(result.redirect, null, path);
        assert.equal(result.destination.pathname, path);
        assert.equal(result.destination.search, '?ref=one');
        assert.equal(result.rewrites, 0, path);
      }
      assert.equal(resolveRequest('https://www.hasnainali.co.uk/', { ...options, internalIndex: true }).redirect, null);
    }
  }
});

test('both representation orders retain non-storing cache, Vary and discovery headers', () => {
  // Each modeled response is derived from its request; actual CDN behavior still
  // requires alternating requests on Hostinger after the configuration is merged.
  for (const accepts of [['text/markdown', 'text/html'], ['text/html', 'text/markdown']]) {
    for (const method of ['GET', 'HEAD']) {
      for (const accept of accepts) {
        const { headers: policy } = resolveRequest('https://www.hasnainali.co.uk/', { accept, method });
        assert.equal(policy['cache-control'], 'no-store');
        assert.equal(policy['cdn-cache-control'], 'no-store');
        assert.equal(policy['x-litespeed-cache-control'], 'no-cache');
        assert.equal(policy.vary, 'Accept, Accept-Encoding');
        assert.equal(policy['content-type'], `${accept}; charset=utf-8`);
        assert.equal(policy.link, policyFor(accept === 'text/markdown' ? '/index.md' : '/').link);
      }
    }
  }
  for (const path of ['/', '/index.html', '/index.md', '/llms.txt']) {
    const policy = policyFor(path);
    assert.equal(policy['cache-control'], 'no-store', path);
    assert.equal(policy['cdn-cache-control'], 'no-store', path);
    assert.equal(policy['x-litespeed-cache-control'], 'no-cache', path);
  }
  assert.equal(policyFor('/llms.txt')['content-type'], 'text/plain; charset=utf-8');
  for (const path of ['/', '/index.md']) assert.equal(policyFor(path).vary, 'Accept, Accept-Encoding');
  assert.equal(policyFor('/').link,
    '<https://www.hasnainali.co.uk/index.md>; rel="alternate"; type="text/markdown", <https://www.hasnainali.co.uk/llms.txt>; rel="describedby"; type="text/plain"');
  assert.equal(policyFor('/index.md').link,
    '<https://www.hasnainali.co.uk/>; rel="canonical", <https://www.hasnainali.co.uk/>; rel="alternate"; type="text/html", <https://www.hasnainali.co.uk/llms.txt>; rel="describedby"; type="text/plain"');
});

test('Link configuration preserves literal HTTP quotes and valid discovery relations', () => {
  const linkDirectives = directives.filter((line) => /^Header set Link /.test(line));
  assert.equal(linkDirectives.length, 2);
  for (const line of linkDirectives) {
    assert.match(line, /^Header set Link '[^']+'$/);
    assert.doesNotMatch(line, /\\/);
    assert.doesNotMatch(parseHeaderDirective(line).value, /\\/);
  }
  assert.deepEqual(parseLinkValue(policyFor('/').link), [
    { url: 'https://www.hasnainali.co.uk/index.md', rel: 'alternate', type: 'text/markdown' },
    { url: 'https://www.hasnainali.co.uk/llms.txt', rel: 'describedby', type: 'text/plain' },
  ]);
  assert.deepEqual(parseLinkValue(policyFor('/index.md').link), [
    { url: 'https://www.hasnainali.co.uk/', rel: 'canonical' },
    { url: 'https://www.hasnainali.co.uk/', rel: 'alternate', type: 'text/html' },
    { url: 'https://www.hasnainali.co.uk/llms.txt', rel: 'describedby', type: 'text/plain' },
  ]);
  const escapedConfiguration = String.raw`Header set Link "<https://www.hasnainali.co.uk/index.md>; rel=\"alternate\"; type=\"text/markdown\""`;
  const escapedValue = parseHeaderDirective(escapedConfiguration).value;
  assert.match(escapedValue, /\\"/);
  assert.throws(() => parseLinkValue(escapedValue), /invalid Link value/);
  assert.throws(() => parseLinkValue('<https://www.hasnainali.co.uk/index.md>; rel="alternate"; type=text/markdown'), /invalid Link value/);
});

test('only known content-hashed filename families are immutable; images revalidate', async () => {
  const generated = (await readdir('dist/assets')).filter((file) => /\.(?:js|css|woff2?)$/.test(file));
  for (const extension of ['js', 'css', 'woff', 'woff2']) assert.ok(generated.some((file) => file.endsWith(`.${extension}`)));
  assert.ok(generated.some((file) => /^webmcp-[A-Za-z0-9_-]{8}\.js$/.test(file)));
  for (const file of generated) assert.equal(policyFor(`/assets/${file}`)['cache-control'], 'public, max-age=31536000, immutable', file);
  assert.equal(policyFor('/assets/webmcp-12345678.js')['cache-control'], 'public, max-age=31536000, immutable');
  for (const path of [
    '/robots.txt', '/sitemap.xml', '/favicon.svg', '/assets/index.js', '/assets/index.css',
    '/assets/index-1234567.js', '/assets/index-123456789.css', '/assets/index-12345678.webp',
    '/assets/webmcp.js', '/assets/webmcp-1234567.js', '/assets/webmcp-123456789.js', '/assets/webmcp-12345678.css',
    '/assets/arbitrary-12345678.woff2', '/assets/geist-latin-400-normal.woff2',
    '/assets/hasnain-ali-portrait-transparent.webp', '/assets/ventures/slides/automation/01-600w.webp',
  ]) assert.equal(policyFor(path)['cache-control'], 'no-cache', path);
});

test('build output excludes private inputs and the inactive Content Signals policy', async () => {
  const files = await readdir('dist', { recursive: true });
  assert.ok(!files.some((file) => /robots\.proposed|htaccess\.example|vercel\.json|(?:^|[/\\])\.env|deployment|\.task/.test(file)));
  for (const file of ['.htaccess', 'index.html', 'index.md', 'llms.txt', 'robots.txt', 'sitemap.xml']) {
    assert.ok((await stat(`dist/${file}`)).isFile());
  }
  assert.equal(await readFile('dist/robots.txt', 'utf8'), await readFile('public/robots.txt', 'utf8'));
  assert.match(await readFile('dist/robots.txt', 'utf8'), /^Content-Signal: search=yes, ai-input=yes$/m);
  assert.doesNotMatch(await readFile('dist/robots.txt', 'utf8'), /ai-train|Disallow:/i);
});
