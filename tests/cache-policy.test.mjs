import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import test from 'node:test';

const config = JSON.parse(await readFile('vercel.json', 'utf8'));

// Evaluate the named-regexp parameter subset used by these header rules.
// This is a policy check, not a replacement for Vercel's routing engine.
function compileSource(source) {
  let pattern = '^';
  for (let index = 0; index < source.length; index++) {
    const character = source[index];
    if (character !== ':') {
      pattern += character.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      continue;
    }
    const name = source.slice(index + 1).match(/^\w+/)?.[0];
    assert.ok(name, 'header parameters must be named');
    index += name.length + 1;
    assert.equal(source[index], '(', 'header parameters must have explicit patterns');
    const start = index + 1;
    let depth = 1;
    for (index++; index < source.length && depth; index++) {
      if (source[index] === '\\') index++;
      else if (source[index] === '(') depth++;
      else if (source[index] === ')') depth--;
    }
    assert.equal(depth, 0, 'header patterns must be balanced');
    pattern += `(?:${source.slice(start, index - 1)})`;
    index--;
  }
  return new RegExp(`${pattern}$`);
}

const rules = config.headers.map((rule) => ({ ...rule, matcher: compileSource(rule.source) }));
const matchingRules = (url) => rules.filter((rule) => rule.matcher.test(url));

test('immutable headers apply only to the current generated JavaScript, CSS and font assets', async () => {
  const generated = (await readdir('dist/assets')).filter((file) => /\.(?:js|css|woff2)$/.test(file));
  assert.equal(generated.filter((file) => file.endsWith('.js')).length, 1);
  assert.equal(generated.filter((file) => file.endsWith('.css')).length, 1);
  assert.ok(generated.some((file) => file.endsWith('.woff2')));
  for (const file of generated) {
    const matches = matchingRules(`/assets/${file}`);
    assert.equal(matches.length, 1, file);
    assert.deepEqual(matches[0].headers, [{
      key: 'Cache-Control',
      value: 'public, max-age=31536000, immutable',
    }]);
  }
});

test('all public files and unversioned resources retain default revalidation', async () => {
  const publicEntries = await readdir('public', { recursive: true, withFileTypes: true });
  for (const entry of publicEntries.filter((entry) => entry.isFile())) {
    const parent = entry.parentPath.replaceAll('\\', '/');
    const relativeParent = parent.slice(parent.indexOf('public') + 'public'.length);
    assert.equal(matchingRules(`${relativeParent}/${entry.name}`).length, 0, entry.name);
  }
  for (const url of [
    '/', '/index.html', '/robots.txt', '/sitemap.xml', '/favicon.svg',
    '/assets/hasnain-ali-portrait-transparent.webp',
    '/assets/hasnain-ali-portrait-transparent-810w.webp',
    '/assets/ventures/slides/automation/01-600w.webp',
    '/assets/about-portrait.png', '/assets/field-warm.svg',
    '/assets/index.js', '/assets/index.css', '/assets/geist-latin-400-normal.woff2',
    '/assets/index-1234567.js', '/assets/index-123456789.css',
    '/assets/index-12345678.webp', '/assets/nested/index-12345678.js',
    '/assets/arbitrary-12345678.woff2',
  ]) assert.equal(matchingRules(url).length, 0, url);
});

test('the configuration changes headers without overriding build, routing or hosting defaults', () => {
  assert.deepEqual(Object.keys(config).sort(), ['$schema', 'headers']);
  assert.equal(rules.length, 3);
  for (const rule of rules) assert.deepEqual(Object.keys(rule).sort(), ['headers', 'matcher', 'source']);
});
