import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';

// Offline asset preparation only. Reuse an available sharp installation without
// adding an image encoder to the application or its production dependencies.
const require = createRequire(import.meta.url);
let sharp;
try {
  sharp = require(process.env.SHARP_MODULE || 'sharp');
} catch {
  throw new Error('Set SHARP_MODULE to an existing sharp installation before running this offline asset preparation script.');
}
const ventureSource = await readFile('src/components/ventures/ventureData.ts', 'utf8');
const originals = [
  '/assets/hasnain-ali-portrait-transparent.png',
  '/assets/about-portrait.png',
  ...ventureSource.matchAll(/src: '(\/assets\/ventures\/slides\/[^']+\.png)'/g),
].map((entry) => typeof entry === 'string' ? entry : entry[1]);

if (new Set(originals).size !== 26) throw new Error('Expected the two portraits and 24 approved venture images.');

const manifest = {};
const results = [];
const originalRecords = JSON.parse(await readFile('scripts/image-originals.json', 'utf8'));
for (const original of originals) {
  const source = join('public', original);
  const input = await readFile(source);
  const originalHash = createHash('sha256').update(input).digest('hex');
  const expectedHash = originalRecords.find((record) => record.path === source.replaceAll('\\', '/'))?.sha256;
  if (originalHash !== expectedHash) throw new Error(`Approved original changed: ${original}`);
  const metadata = await sharp(input).metadata();
  const decodedOriginal = await sharp(input).ensureAlpha().raw().toBuffer();
  const smallerWidths = original.includes('/ventures/slides/')
    ? [600, 900, 1200]
    : original.includes('portrait-transparent') ? [540, 640, 810, 960] : [];
  const widths = [...smallerWidths.filter((width) => width < metadata.width), metadata.width];
  const variants = [];

  for (const width of widths) {
    const url = original.replace(/\.png$/, width === metadata.width ? '.webp' : `-${width}w.webp`);
    const encoder = sharp(input);
    if (width !== metadata.width) encoder.resize({ width, withoutEnlargement: true });
    const output = await encoder.webp({ lossless: true, effort: 6 }).toBuffer();
    const decoded = await sharp(output).ensureAlpha().raw().toBuffer();
    if (width === metadata.width) {
      for (let index = 0; index < decoded.length; index += 4) {
        if (decoded[index + 3] !== decodedOriginal[index + 3]) throw new Error(`Alpha changed: ${original}`);
        if (decodedOriginal[index + 3] === 0) continue;
        for (let channel = 0; channel < 3; channel++) {
          if (decoded[index + channel] !== decodedOriginal[index + channel]) {
            throw new Error(`Visible pixels changed: ${original}`);
          }
        }
      }
    }
    if (output.length >= input.length) throw new Error(`Variant does not reduce transfer: ${url}`);
    await writeFile(join('public', url), output);
    variants.push({ src: url, width });
    results.push({ original, src: url, width, originalBytes: input.length, bytes: output.length });
  }

  manifest[original] = variants;
  results[results.length - 1].originalSha256 = originalHash;
  console.log(`${original}: ${input.length} → ${variants.map((variant) => results.find((result) => result.src === variant.src).bytes).join(', ')} bytes`);
}

await writeFile('src/imageVariants.json', `${JSON.stringify(manifest, null, 2)}\n`);
const report = '.task/verification/image-delivery/optimized-assets.json';
await mkdir(dirname(report), { recursive: true });
await writeFile(report, `${JSON.stringify(results, null, 2)}\n`);
