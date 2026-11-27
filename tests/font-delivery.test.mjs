import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import test from 'node:test';

const source = await readFile('src/styles.css', 'utf8');
const faces = [...source.matchAll(/@font-face\s*\{[^}]+\}/g)].map(([face]) => face);
const variants = [
  ['geist', '400'],
  ['geist', '500'],
  ['geist', '600'],
  ['geist', '700'],
  ['libre-baskerville', '400'],
  ['libre-baskerville', '400-italic'],
  ['libre-baskerville', '700-italic'],
];

const property = (face, name) => face.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1];

test('all seven font styles retain the original Latin binaries and Unicode coverage', async () => {
  assert.equal(faces.length, variants.length);
  for (const [index, [family, variant]] of variants.entries()) {
    const original = await readFile(`node_modules/@fontsource/${family}/${variant}.css`, 'utf8');
    const originalFace = [...original.matchAll(/@font-face\s*\{[^}]+\}/g)]
      .map(([face]) => face)
      .find((face) => new RegExp(`/${family}-latin-\\d`).test(face));
    assert.ok(originalFace, `${family}/${variant}`);
    for (const name of ['font-family', 'font-style', 'font-display', 'font-weight', 'unicode-range']) {
      assert.equal(property(faces[index], name), property(originalFace, name), `${family}/${variant}: ${name}`);
    }
    const originalNames = [...originalFace.matchAll(/url\(\.\/files\/([^)]+)\)/g)].map(([, file]) => file);
    const sourceNames = [...faces[index].matchAll(/url\('@fontsource\/[^/]+\/files\/([^']+)'\)/g)]
      .map(([, file]) => file);
    assert.deepEqual(sourceNames, originalNames, `${family}/${variant}: font files`);
    for (const name of sourceNames) {
      assert.ok((await stat(`node_modules/@fontsource/${family}/files/${name}`)).isFile());
    }
  }
});

test('the prerendered reading text remains within the retained font coverage', async () => {
  const html = await readFile('dist/index.html', 'utf8');
  const text = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]+>/g, ' ');
  const ranges = property(faces[0], 'unicode-range').split(',').map((range) => {
    const [start, end = start] = range.trim().slice(2).split('-');
    return [Number.parseInt(start, 16), Number.parseInt(end, 16)];
  });
  for (const character of new Set(text)) {
    const point = character.codePointAt(0);
    assert.ok(ranges.some(([start, end]) => point >= start && point <= end), `uncovered glyph U+${point.toString(16)}`);
  }
});
