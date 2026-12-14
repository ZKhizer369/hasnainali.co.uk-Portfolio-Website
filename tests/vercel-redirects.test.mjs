import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const config = JSON.parse(await readFile('vercel.json', 'utf8'));

test('only approved legacy paths receive permanent redirects to equivalent content', () => {
  const expected = {
    '/about': '/#about',
    '/journey': '/#journey',
    '/ventures': '/#ventures',
    '/contact': '/#connect',
    '/index.html': '/',
    '/writing': '/#perspective',
  };

  assert.equal(config.redirects.length, Object.keys(expected).length);
  assert.deepEqual(
    Object.fromEntries(config.redirects.map(({ source, destination }) => [source, destination])),
    expected,
  );
  for (const rule of config.redirects) {
    // Exact paths and these three fields exclude wildcard, host and query conditions.
    // Vercel supplies the 308 status and forwards the incoming query string.
    assert.deepEqual(Object.keys(rule).sort(), ['destination', 'permanent', 'source']);
    assert.equal(rule.permanent, true, rule.source);
    assert.ok(!rule.destination.includes('%23'), 'fragments must use a literal #');
    assert.equal(new URL(rule.destination, 'https://hasnainali.co.uk').search, '');
  }
});

test('redirect fragments identify real sections in source and prerendered HTML', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const sections = {
    about: 'src/components/about/About.tsx',
    journey: 'src/components/journey/Journey.tsx',
    ventures: 'src/components/ventures/Ventures.tsx',
    connect: 'src/components/cta/ConnectSection.tsx',
    perspective: 'src/components/perspective/Perspective.tsx',
  };

  for (const { destination } of config.redirects) {
    const id = new URL(destination, 'https://hasnainali.co.uk').hash.slice(1);
    if (!id) continue;
    assert.ok(Object.hasOwn(sections, id), `unknown section: ${id}`);
    const source = await readFile(sections[id], 'utf8');
    assert.ok(source.includes(`id="${id}"`), `${id} must exist in its section source`);
    assert.equal([...html.matchAll(new RegExp(`\\bid="${id}"`, 'g'))].length, 1, id);
  }
});
