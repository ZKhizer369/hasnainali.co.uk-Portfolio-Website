import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';

const html = await readFile('dist/index.html', 'utf8');
const source = await readFile('index.html', 'utf8');
const baseline = await readFile('.task/verification/seo-phase2-baseline/source/index.html', 'utf8');
const root = html.match(/<div id="root">([\s\S]*)<\/div>\s*<script>/)?.[1];

test('the published document contains the actual complete reading tree', () => {
  assert.ok(root, 'a populated application root is required');
  assert.equal((root.match(/<main>/g) ?? []).length, 1);
  assert.equal((root.match(/<footer\b/g) ?? []).length, 1);
  for (const text of [
    'Hasnain Ali', 'Engineer by training.', 'Entrepreneur by choice.',
    'AURTX Automation', 'AURTX Digital Assistant', 'AURTX ERP', 'Katron',
    'Tusimo Ads', 'Trenvo', 'HAUST Technologies', 'Hazelift',
    'Learning how systems work', 'A more precise way of thinking',
    'Factory-floor discipline', 'Coming back to build',
    'Both places shaped me.', 'Neither defines me.',
    'mechanical engineer', 'Measures How.', 'Lessons from',
  ]) assert.ok(root.includes(text), `missing meaningful content: ${text}`);
  assert.equal((root.match(/data-venture="/g) ?? []).length, 8);
  assert.equal((root.match(/class="journey-chapter /g) ?? []).length, 5);
  assert.match(root, /class="journey-static /);
  assert.doesNotMatch(root, /journey-stage|journey-slide|aria-hidden="true" inert/);
  assert.match(root, /© <!-- -->\d{4}<!-- --> Hasnain Ali/);
});

test('the default no-JavaScript document has no startup lock or visible overlay', () => {
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<div id="root">/);
  assert.doesNotMatch(html, /<div id="root"[^>]*(?:inert|aria-busy)/);
  assert.match(html, /#loading-splash\s*\{[^}]*display:\s*none/);
  assert.match(html, /html\[data-loading\] #loading-splash\s*\{\s*display:\s*grid;?\s*\}/);
  assert.doesNotMatch(html, /<!--app-html-->/);
  assert.doesNotMatch(root, /translateX\((?:-?96)px\)/);
});

test('Phase 1 metadata, schema, crawl files and supplied links are retained', async () => {
  const headEntries = (text) => [...text.matchAll(/<(?:meta|link)\b[^>]*(?:name="(?:description|twitter:[^"]+)"|property="og:[^"]+"|rel="canonical")[^>]*>/g)]
    .map(([entry]) => entry.replace(/\s*\/>$/, '>')).sort();
  assert.deepEqual(headEntries(html), headEntries(baseline));
  const schema = (text) => JSON.parse(text.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(schema(html), schema(baseline));
  assert.equal(schema(html).url, 'https://www.hasnainali.co.uk/');
  assert.equal(schema(html)['@type'], 'Person');
  for (const file of ['robots.txt', 'sitemap.xml']) {
    assert.equal(await readFile(`dist/${file}`, 'utf8'), await readFile(`public/${file}`, 'utf8'));
    assert.equal(await readFile(`public/${file}`, 'utf8'), await readFile(`.task/verification/seo-phase2-baseline/source/public/${file}`, 'utf8'));
  }
  const links = [...root.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((match) => match[1]);
  const venturesSection = root.match(/<section[^>]*id="ventures"[\s\S]*?<\/section>/)?.[0];
  assert.ok(venturesSection);
  assert.equal((venturesSection.match(/<a\b/g) ?? []).length, 5);
  assert.doesNotMatch(venturesSection, /href="#"/);
  for (const url of [
    'https://www.aurtxautomation.com/', 'https://www.aurtxdigital.com/', 'https://www.hazelift.com/',
    'https://www.aurtxerp.com/', 'https://www.trenvomedia.com/',
    'https://wa.me/923001680938', 'mailto:contact@hasnainali.co.uk', '#about', '#top',
  ]) assert.ok(links.includes(url), `missing approved link ${url}`);
  assert.equal(source.match(/rel="canonical"/g).length, 1);
});

test('every generated local reference exists and server staging is not published', async () => {
  const references = [...html.matchAll(/(?:src|href)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)].map((match) => match[1]);
  assert.ok(references.some((ref) => /^\/assets\/index-[\w-]+\.js$/.test(ref)));
  assert.ok(references.some((ref) => /^\/assets\/index-[\w-]+\.css$/.test(ref)));
  assert.equal(new Set(references.filter((ref) => /\/ventures\/slides\/.*\.png$/.test(ref))).size, 24);
  for (const reference of new Set(references)) assert.ok((await stat(join('dist', decodeURIComponent(reference)))).isFile(), reference);
  const files = await readdir('dist', { recursive: true });
  assert.ok(!files.some((file) => /entry-server|prerender|\.task|\.tsx$/.test(file)));
  assert.ok(!(await readdir('.task')).some((file) => file.startsWith('prerender-')));
});
