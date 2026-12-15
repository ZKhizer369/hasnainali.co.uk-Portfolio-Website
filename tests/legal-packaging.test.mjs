import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { promisify } from 'node:util';
import test from 'node:test';

const run = promisify(execFile);
const script = resolve('scripts/package-hostinger.mjs');

test('packaging refuses each missing legal deployment file before creating an archive', async () => {
  for (const missing of ['legal/index.html', 'legal/index.md', 'legal/.htaccess']) {
    const fixture = await mkdtemp(join(tmpdir(), 'hasnain-legal-package-'));
    try {
      const files = ['.htaccess', 'index.html', 'index.md', 'llms.txt', 'robots.txt', 'sitemap.xml',
        'legal/index.html', 'legal/index.md', 'legal/.htaccess'];
      for (const file of files.filter((file) => file !== missing)) {
        const target = join(fixture, 'dist', file);
        await mkdir(dirname(target), { recursive: true });
        await writeFile(target, 'Fixture');
      }
      await mkdir(join(fixture, 'deployment/hostinger'), { recursive: true });
      await copyFile('deployment/hostinger/htaccess.example', join(fixture, 'deployment/hostinger/htaccess.example'));
      await assert.rejects(run(process.execPath, [script], { cwd: fixture }), (error) => {
        assert.match(error.stderr, /ENOENT/);
        assert.ok(error.stderr.replaceAll('\\\\', '/').replaceAll('\\', '/').includes(missing), missing);
        return true;
      });
    } finally {
      await rm(fixture, { recursive: true, force: true });
    }
  }
});
