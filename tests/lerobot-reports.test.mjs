import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import test from 'node:test';
import { createWindow } from '@mixmark-io/domino';
import { renderToStaticMarkup } from 'react-dom/server';
import { htmlToMarkdown } from '../scripts/generate-agent-markdown.mjs';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

test('LeRobot report links and local commands match the shipped fixtures', async () => {
  // The component imports stylesheets that plain Node cannot load.
  const require = createRequire(import.meta.url);
  const previous = require.extensions['.css'];
  require.extensions['.css'] = () => {};
  let route;
  try {
    route = createTypeScriptLoader()('src/app/guides/lerobot-dataset-format/page.tsx');
  } finally {
    if (previous) require.extensions['.css'] = previous;
    else delete require.extensions['.css'];
  }
  const html = renderToStaticMarkup(await route.default());
  const { document } = createWindow(html);
  const markdown = htmlToMarkdown(html, '/guides/lerobot-dataset-format');
  const links = [...document.querySelectorAll('header a[data-resource-entry="lerobot-start"]')];
  const reports = links.filter(link => link.getAttribute('href').endsWith('.json'));
  assert.equal(reports.length, 3);
  const [episode, pass, fail] = reports.map(link => {
    const href = link.getAttribute('href');
    assert.ok(markdown.includes('https://roboskin.ai' + href));
    assert.ok(!link.hasAttribute('download'));
    return JSON.parse(readFileSync(new URL('../public' + href, import.meta.url), 'utf8'));
  });
  assert.equal(episode.scope.numeric_frames_checked, 445);
  assert.equal(episode.scope.camera_count, 2);
  assert.match(reports[0].parentNode.textContent, /445 rows and two cameras/);
  for (const [report, link] of [[pass, reports[1]], [fail, reports[2]]]) {
    assert.equal(report.unknown_tactile_values, 1);
    assert.ok(link.parentNode.textContent.includes(report.frames + ' frames, ' + report.errors.length + ' '));
  }
  assert.equal(pass.ok, true);
  assert.equal(fail.ok, false);
  for (const id of ['public-episode', 'download', 'run', 'local-check']) {
    assert.ok(links.some(link => link.getAttribute('href') === '#' + id));
    assert.ok(document.getElementById(id));
    assert.ok(markdown.includes('/guides/lerobot-dataset-format#' + id));
  }
  const commands = [...document.querySelectorAll('#local-check pre code')];
  assert.equal(commands.length, 2);
  assert.ok(commands[0].textContent.startsWith(String.raw`.\.venv\Scripts\python.exe -B check_dataset.py`));
  const cases = readFileSync('public/tutorials/lerobot-validation/test_validator.py', 'utf8');
  for (const name of ['test_valid_and_episode_clock_reset', 'test_missing_valid_measurement']) {
    assert.ok(commands[1].textContent.includes('test_validator.ValidationTests.' + name));
    assert.ok(cases.includes('def ' + name + '('));
  }
});
