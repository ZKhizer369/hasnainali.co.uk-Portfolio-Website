import { build } from 'vite';
import { access, copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateAgentResources, generateMarkdown, generateMcpSnapshot } from './agent-resources.mjs';
import { chapters } from '../src/components/journey/chapters.ts';
import { ventures } from '../src/components/ventures/ventureData.ts';

const project = process.cwd();
const output = resolve(project, 'dist');
const marker = '<!--app-html-->';
const define = { __BUILD_YEAR__: JSON.stringify(new Date().getUTCFullYear()) };
await mkdir(resolve(project, '.task'), { recursive: true });
const staging = await mkdtemp(resolve(project, '.task', 'prerender-'));

try {
  await build({ define });
  await build({
    define,
    build: {
      ssr: 'src/entry-server.tsx',
      outDir: staging,
      emptyOutDir: true,
      copyPublicDir: false,
    },
  });

  const { render, renderLegal } = await import(pathToFileURL(join(staging, 'entry-server.js')).href);
  const markup = render();
  if (typeof markup !== 'string' || !markup.includes('<main>') || !markup.includes('<footer')) {
    throw new Error('Prerender did not produce the complete application.');
  }
  const template = await readFile(join(output, 'index.html'), 'utf8');
  if (template.split(marker).length !== 2) throw new Error('Expected exactly one application HTML marker.');
  const html = template.replace(marker, () => markup);
  const { indexMarkdown, llmsText } = generateAgentResources({ markup, template });
  const serverOutput = resolve(project, 'server/generated');
  await mkdir(serverOutput, { recursive: true });
  await writeFile(join(serverOutput, 'public-data.json'), JSON.stringify(
    generateMcpSnapshot({ markup, template, chapters, ventures }), null, 2) + '\n');
  await writeFile(join(output, 'index.md'), indexMarkdown);
  await writeFile(join(output, 'llms.txt'), llmsText);
  for (const match of html.matchAll(/(?:src|href)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    await access(join(output, decodeURIComponent(match[1])));
  }
  await writeFile(join(output, 'index.html'), html);
  const legalMarkup = renderLegal();
  if (!legalMarkup.includes('<main') || !legalMarkup.includes('<footer')) {
    throw new Error('Prerender did not produce the complete legal page.');
  }
  const legalPath = join(output, 'legal', 'index.html');
  const legalTemplate = await readFile(legalPath, 'utf8');
  const legalMarker = '<!--legal-html-->';
  if (legalTemplate.split(legalMarker).length !== 2) throw new Error('Expected exactly one legal HTML marker.');
  const legalHtml = legalTemplate.replace(legalMarker, () => legalMarkup);
  if (/<script\b|modulepreload|loading-splash|site-boot/i.test(legalHtml)) {
    throw new Error('The legal page must be static HTML without startup scripts.');
  }
  await writeFile(legalPath, legalHtml);
  await writeFile(join(output, 'legal', 'index.md'), generateMarkdown({
    markup: legalMarkup, canonical: 'https://www.hasnainali.co.uk/legal/',
  }));
  for (const match of legalHtml.matchAll(/(?:src|href)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    await access(join(output, decodeURIComponent(match[1])));
  }
  // Keep the hidden Hostinger configuration in the deployable output, too.
  await copyFile(resolve(project, 'deployment/hostinger/htaccess.example'), join(output, '.htaccess'));
  await copyFile(resolve(project, 'deployment/hostinger/legal-htaccess.example'), join(output, 'legal', '.htaccess'));
  console.log(`Prerendered homepage: ${Buffer.byteLength(html)} HTML bytes; UTC build year ${JSON.parse(define.__BUILD_YEAR__)}.`);
} finally {
  // Only this build's freshly-created staging directory is removed.
  await rm(staging, { recursive: true, force: true });
}
