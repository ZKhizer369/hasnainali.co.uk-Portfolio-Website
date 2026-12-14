import { execFile } from 'node:child_process';
import { access, mkdir, readFile, readdir } from 'node:fs/promises';
import { resolve, relative } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const output = resolve('dist');
const archiveDirectory = resolve('.hostinger');
const archive = resolve(archiveDirectory, 'hasnain-ali-public_html.tar.gz');
const required = ['.htaccess', 'index.html', 'index.md', 'llms.txt', 'robots.txt', 'sitemap.xml',
  'legal/index.html', 'legal/index.md', 'legal/.htaccess'];

for (const file of required) await access(resolve(output, file));
if (!(await readFile(resolve(output, '.htaccess'))).equals(
  await readFile(resolve('deployment/hostinger/htaccess.example')),
)) throw new Error('Build configuration is stale; run npm run package:hostinger.');
if (!(await readFile(resolve(output, 'legal/.htaccess'))).equals(
  await readFile(resolve('deployment/hostinger/legal-htaccess.example')),
)) throw new Error('Legal build configuration is stale; run npm run package:hostinger.');

// System tar is available on Windows 10/11 and standard Unix build hosts.
// Archiving "." rather than a shell wildcard includes the hidden .htaccess.
await mkdir(archiveDirectory, { recursive: true });
await run('tar', ['-czf', archive, '-C', output, '.']);
const { stdout } = await run('tar', ['-tzf', archive], { maxBuffer: 10 * 1024 * 1024 });
const entries = new Set(stdout.split(/\r?\n/).filter(Boolean).map((entry) => entry.replace(/^\.\//, '')));
const files = (await readdir(output, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => relative(output, resolve(entry.parentPath, entry.name)).replaceAll('\\', '/'));
for (const file of files) {
  if (!entries.has(file)) throw new Error(`Deployment archive omitted ${file}.`);
}
if ([...entries].some((entry) => entry.startsWith('/') || entry.split('/').includes('..'))) {
  throw new Error('Unsafe archive entry.');
}
console.log(`Hostinger archive: ${archive}`);
console.log(`Verified ${files.length} build files, including hidden .htaccess and ${required.slice(1).join(', ')}.`);
console.log('Back up and merge the existing document-root .htaccess before uploading; keep Hostinger Force HTTPS enabled.');
