import { build } from 'vite';
import { access, copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { generateAgentResources } from './agent-resources.mjs';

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

  const { render } = await import(pathToFileURL(join(staging, 'entry-server.js')).href);
  const markup = render();
  if (typeof markup !== 'string' || !markup.includes('<main>') || !markup.includes('<footer')) {
    throw new Error('Prerender did not produce the complete application.');
  }
  const template = await readFile(join(output, 'index.html'), 'utf8');
  if (template.split(marker).length !== 2) throw new Error('Expected exactly one application HTML marker.');
  const html = template.replace(marker, () => markup);
  const { indexMarkdown, llmsText } = generateAgentResources({ markup, template });
  await writeFile(join(output, 'index.md'), indexMarkdown);
  await writeFile(join(output, 'llms.txt'), llmsText);
  for (const match of html.matchAll(/(?:src|href)="(\/[^"#?]*)(?:[?#][^"]*)?"/g)) {
    await access(join(output, decodeURIComponent(match[1])));
  }
  await writeFile(join(output, 'index.html'), html);
  // Keep the hidden Hostinger configuration in the deployable output, too.
  await copyFile(resolve(project, 'deployment/hostinger/htaccess.example'), join(output, '.htaccess'));
  console.log(`Prerendered homepage: ${Buffer.byteLength(html)} HTML bytes; UTC build year ${JSON.parse(define.__BUILD_YEAR__)}.`);
} finally {
  // Only this build's freshly-created staging directory is removed.
  await rm(staging, { recursive: true, force: true });
}
