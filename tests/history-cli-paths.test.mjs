import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const repository = path.resolve(import.meta.dirname, '..');

test('SEO CLI entrypoints execute from ordinary and linked directories with URL-sensitive path characters', async (t) => {
  const temporary = await mkdtemp(path.join(tmpdir(), 'roboskin-cli-'));
  t.after(() => rm(temporary, { recursive: true, force: true }));
  const app = path.join(temporary, 'release #1 触觉');
  const out = path.join(app, 'out');
  const scripts = path.join(app, 'scripts');
  const linkedScripts = path.join(app, 'release alias #2');
  await mkdir(out, { recursive: true });
  await mkdir(path.join(scripts, 'lib'), { recursive: true });
  await mkdir(path.join(app, 'config'));
  const files = [
    'scripts/generate-agent-markdown.mjs', 'scripts/audit-on-page-seo.mjs',
    'scripts/lib/schema-semantics.mjs', 'scripts/lib/research-schema-policy.mjs',
    'config/schemaorg-vocabulary.json', 'config/protected-redirects.json',
  ];
  await Promise.all(files.map((file) => copyFile(path.join(repository, file), path.join(app, file))));
  await symlink(path.join(repository, 'node_modules'), path.join(app, 'node_modules'), 'junction');
  await symlink(scripts, linkedScripts, 'junction');

  const title = 'Tactile calibration fixture';
  await writeFile(path.join(out, 'index.html'), [
    '<!doctype html><html><head>', '<title>' + title + '</title>',
    '<meta name="description" content="Fixture for the release verifier.">',
    '<link rel="canonical" href="https://roboskin.ai/">', '</head><body>',
    '<main id="main-content"><h1>' + title + '</h1><p>Pressure and shear.</p></main>',
    '</body></html>',
  ].join('\r\n'));
  await writeFile(path.join(out, 'sitemap.xml'), '<urlset>\r\n<url><loc>https://roboskin.ai/</loc></url>\r\n</urlset>');
  const options = {
    cwd: app, env: { ...process.env, ROBOSKIN_RUNTIME: 'export', SEO_EXPORT_DIR: out },
    timeout: 30_000,
  };
  for (const location of [scripts, linkedScripts]) {
    const markdownDir = path.join(out, '_agent-markdown');
    const reportPath = path.join(app, 'SEO #1 报告.json');
    await rm(markdownDir, { recursive: true, force: true });
    await rm(reportPath, { force: true });
    const generated = await execute(process.execPath, [path.join(location, 'generate-agent-markdown.mjs')], options);
    assert.match(generated.stdout, /Generated 1 agent Markdown/);
    const markdown = await readFile(path.join(markdownDir, 'index.md'), 'utf8');
    assert.ok(markdown.includes('Canonical URL: https://roboskin.ai/'));
    assert.ok(markdown.includes('# ' + title));

    const audited = await execute(process.execPath, [path.join(location, 'audit-on-page-seo.mjs'), '--report', reportPath], options);
    assert.match(audited.stdout, /On-page SEO verified: 1 sitemap pages/);
    const report = JSON.parse(await readFile(reportPath, 'utf8'));
    assert.deepEqual(report.errors, []);
    assert.deepEqual(report.pages.map(({ path, title, h1 }) => [path, title, h1]), [['/', title, title]]);
  }
});
