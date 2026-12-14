import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import test from 'node:test';

const html = await readFile('dist/index.html', 'utf8');
const variants = JSON.parse(await readFile('src/imageVariants.json', 'utf8'));
const originals = JSON.parse(await readFile('scripts/image-originals.json', 'utf8'));

test('every prerendered image, including no-JS fallbacks, declares positive integer dimensions', () => {
  const images = [...html.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
  assert.ok(images.length > 0, 'The prerendered page must contain images');
  for (const image of images) {
    assert.match(image, /\swidth="[1-9]\d*"/i, image);
    assert.match(image, /\sheight="[1-9]\d*"/i, image);
  }
});

test('responsive image candidates are real lossless WebPs with accurate width descriptors', async () => {
  assert.equal(Object.keys(variants).length, 26);
  for (const [original, sources] of Object.entries(variants)) {
    const webpSources = sources.filter((source) => source.src.endsWith('.webp'));
    for (const source of sources.filter((candidate) => !candidate.src.endsWith('.webp'))) {
      assert.equal(original, '/assets/about-portrait.png');
      assert.equal(source.src, '/assets/about-portrait.jpg');
      const jpeg = await readFile(join('dist', source.src));
      assert.deepEqual(jpeg.subarray(0, 3), Buffer.from([0xff, 0xd8, 0xff]), source.src);
      assert.match(html, /<img[^>]+src="\/assets\/about-portrait\.jpg"/);
    }
    const png = await readFile(join('public', original));
    const width = png.readUInt32BE(16);
    const height = png.readUInt32BE(20);
    if (webpSources.length > 0) assert.equal(webpSources.at(-1).width, width, original);
    assert.equal(new Set(sources.map((source) => source.width)).size, sources.length);
    for (const source of webpSources) {
      const webp = await readFile(join('dist', source.src));
      assert.equal(webp.toString('ascii', 0, 4), 'RIFF', source.src);
      assert.equal(webp.toString('ascii', 8, 12), 'WEBP', source.src);
      assert.equal(webp.toString('ascii', 12, 16), 'VP8L', source.src);
      const dimensions = webp.readUInt32LE(21);
      assert.equal((dimensions & 0x3fff) + 1, source.width, source.src);
      assert.equal(((dimensions >>> 14) & 0x3fff) + 1, Math.round(source.width * height / width), source.src);
      assert.ok(webp.length < png.length, source.src);
    }
  }
});

test('every prerendered source and preload candidate exists, and PNG originals remain unchanged', async () => {
  for (const [, value] of html.matchAll(/(?:srcset|imagesrcset)="([^"]+)"/gi)) {
    for (const entry of value.split(',')) {
      const url = entry.trim().split(/\s+/)[0];
      assert.ok(url.startsWith('/assets/'), url);
      assert.ok((await stat(join('dist', url))).isFile(), url);
    }
  }
  for (const original of originals) {
    const input = await readFile(original.path);
    assert.equal(createHash('sha256').update(input).digest('hex'), original.sha256, original.path);
  }
});

test('the hero has one matching preload while deferred pictures retain complete no-JS fallbacks', () => {
  const scriptedHtml = html.replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/g, '');
  const pictures = [...scriptedHtml.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/g)]
    .map((match) => match[1]).filter((picture) => picture.includes('type="image/webp"'));
  assert.equal(pictures.length, 25);
  const about = [...scriptedHtml.matchAll(/<picture\b[^>]*>([\s\S]*?)<\/picture>/g)]
    .map((match) => match[1]).find((picture) => picture.includes('src="/assets/about-portrait.jpg"'));
  assert.ok(about);
  assert.match(about, /<img[^>]+src="\/assets\/about-portrait\.jpg"/);
  assert.doesNotMatch(about, /<source\b[^>]*type="image\/webp"/);
  const preloads = [...html.matchAll(/<link\b[^>]*rel="preload"[^>]*>/g)]
    .map((match) => match[0]);
  const hero = pictures.find((picture) => picture.includes('hasnain-ali-portrait-transparent.png'));
  const sourceSet = hero.match(/srcset="([^"]+)"/i)[1];
  assert.ok(
    sourceSet.split(',').map((entry) => entry.trim())
      .includes('/assets/hasnain-ali-portrait-transparent-640w.webp 640w'),
    'The hero source set must include its 640px candidate',
  );
  const sizes = hero.match(/sizes="([^"]+)"/i)[1];
  const heroPreloads = preloads.filter((preload) => preload.includes('portrait-transparent'));
  assert.equal(heroPreloads.length, 1);
  assert.ok(heroPreloads[0].includes('type="image/webp"'));
  assert.ok(heroPreloads[0].includes(`imageSrcSet="${sourceSet}"`));
  assert.ok(heroPreloads[0].includes(`imageSizes="${sizes}"`));
  assert.match(heroPreloads[0], /fetchPriority="high"/);
  assert.match(hero, /<img[^>]+src="[^"]+\.png"[^>]+fetchPriority="high"/);
  assert.ok(!preloads.some((preload) => preload.includes('/ventures/slides/') || preload.includes('about-portrait')));
  const deferred = [...scriptedHtml.matchAll(/<picture\b[^>]*data-deferred-picture[^>]*>([\s\S]*?)<\/picture>/g)].map((match) => match[1]);
  assert.equal(deferred.length, 24);
  for (const picture of deferred) {
    assert.match(picture, /<source[^>]+data-srcset="\/assets\//);
    assert.doesNotMatch(picture, /\ssrcSet="|\ssrcset="/);
    assert.match(picture, /<img[^>]+src="data:image\/png;base64,[^"]+"[^>]+data-src="\/assets\/ventures\/slides\//);
  }
  const fallbacks = [...html.matchAll(/<noscript><picture\b[\s\S]*?<\/picture><\/noscript>/g)].map((match) => match[0]);
  assert.equal(fallbacks.length, 24);
  for (const picture of fallbacks) {
    assert.match(picture, /<source[^>]+srcset="\/assets\//i);
    assert.match(picture, /<img[^>]+src="[^"]+\.png"[^>]+loading="lazy"/);
  }
  assert.match(html, /<noscript><style>\[data-deferred-picture\]/);
});
