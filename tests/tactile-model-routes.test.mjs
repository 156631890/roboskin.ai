import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import domino from '@mixmark-io/domino';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createTypeScriptLoader } from '../scripts/lib/load-typescript.mjs';

const load = createTypeScriptLoader();
const require = createRequire(import.meta.url);
const css = require.resolve('../src/components/VlaModelIndex.module.css');

// Only the compiled CSS class name is unavailable outside Next's bundler.
function renderRoute(path) {
  const previous = require.cache[css];
  try {
    require.cache[css] = { loaded: true, exports: { comparison: 'comparison' } };
    const Page = load(`src/app${path}/page.tsx`).default;
    return domino.createDocument(renderToStaticMarkup(createElement(Page)));
  } finally {
    if (previous) require.cache[css] = previous;
    else delete require.cache[css];
  }
}

const vla = renderRoute('/robot-vla-models');
const world = renderRoute('/robot-world-models');

test('the OpenVLA example matches both Python traces across the gripper threshold', () => {
  const { decodeSpatialGripper } = load('src/components/OpenVlaDecoder.tsx');
  const trace = require('../public/tutorials/openvla/trace.json');
  const project = vla.getElementById('openvla-action-decoder');
  assert.ok(project.querySelector('a[download][href="/tutorials/openvla/decode_spatial.py"]'));
  assert.ok(project.querySelector('a[href="/tutorials/openvla/trace.json"]'));
  assert.deepEqual(trace.action_mask, [true, true, true, true, true, true, false]);
  assert.deepEqual(trace.examples.map(row => row.libero_action[6]), [1, -1]);
  for (const row of trace.examples) {
    const { decoded, command } = decodeSpatialGripper(row.tokens[6]);
    assert.equal(Number(decoded.toFixed(6)), row.decoded[6]);
    assert.equal(command, row.libero_action[6]);
    assert.deepEqual(row.decoded.slice(0, 6), row.libero_action.slice(0, 6));
  }
  const slider = project.querySelector('input[type="range"]');
  assert.equal(decodeSpatialGripper(Number(slider.min)).command, -1);
  assert.equal(decodeSpatialGripper(Number(slider.max)).command, 1);
});

test('the VLA entry reaches a short simulation check before the comparison table', () => {
  const lead = vla.querySelector('a[data-resource-entry="vla-start"]');
  assert.equal(lead.getAttribute('href'), '#first-vla-project');
  assert.match(lead.textContent, /OpenVLA in simulation/);
  assert.equal(vla.querySelector('a[data-resource-entry="vla-start"], #vla-comparison'), lead);
  const project = vla.getElementById('first-vla-project');
  const command = project.querySelector('code').textContent.trim().split(/\s+/).filter(token => token !== '\\');
  assert.deepEqual(command, [
    'python', 'experiments/robot/libero/run_libero_eval.py', '--model_family', 'openvla',
    '--pretrained_checkpoint', 'openvla/openvla-7b-finetuned-libero-spatial',
    '--task_suite_name', 'libero_spatial', '--center_crop', 'True', '--num_trials_per_task', '1',
  ]);
  assert.match(project.textContent, /one per task/);
  assert.match(project.textContent, /did not run the model/);
  assert.equal(world.querySelectorAll('a[data-resource-entry="vla-start"]').length, 0);
});

test('the three project choices distinguish simulation, hardware and controller releases', () => {
  const guide = vla.getElementById('vla-project-files');
  const rows = guide.querySelectorAll('dd');
  assert.equal(rows.length, 3);
  assert.ok(rows[0].querySelector('a[href$="openvla-7b-finetuned-libero-spatial"]'));
  assert.match(rows[0].textContent, /Llama 2 terms/);
  assert.ok(rows[1].querySelector('a[href*="T-Rex_midtrain"]'));
  assert.match(rows[1].textContent, /partial credit/);
  assert.match(rows[2].textContent, /modified RDT inference script as pending/);
  for (const a of guide.querySelectorAll('a[href^="#"]')) {
    assert.ok(vla.getElementById(a.getAttribute('href').substring(1)));
  }
});

test('selected VLAs and the broader catalog preserve distinct counts and model destinations', () => {
  const catalog = renderRoute('/vla/models');
  const entries = load('src/lib/vla-catalog.ts').vlaCatalog;
  const vlaCount = entries.filter(entry => entry.role === 'VLA').length;
  const selected = vla.querySelectorAll('#vla-comparison tbody tr').length;
  const summary = vla.querySelector('#vla-comparison p').textContent;
  assert.ok(summary.includes(`${selected} selected VLAs`));
  assert.ok(summary.includes(`${entries.length} records across ${vlaCount} VLAs and ${entries.length - vlaCount} related architectures`));
  for (const id of ['openvla', 'vla-touch']) {
    assert.ok(vla.querySelector(`a[href="/vla/models#${id}"]`));
    assert.ok(catalog.getElementById(id));
  }
});

test('method comparisons and matched trials link to their exact sections', () => {
  const comparison = load('src/content/tactile-icl-comparison.ts').tactileIclComparisonPage;
  const tactile = renderRoute('/tactile-ai');
  for (const [doc, from, to] of [
    [vla, 'section-where-tactile-sensing-fits', 'methods-and-interfaces'],
    [tactile, 'experiment-worksheet', 'matched-reproduction-plan'],
  ]) {
    assert.ok(doc.querySelector(`#${from} a[href="${comparison.path}#${to}"]`));
    assert.ok(comparison.sections.some(section => section.id === to));
  }
});

test('the wiping comparison separates contact overlap, physical success and controller ablations', () => {
  assert.ok(vla.querySelector('a[href="/robot-world-models#wiping-evidence"]'));
  const example = world.getElementById('wiping-evidence');
  const rows = Array.from(example.querySelectorAll('tbody tr'), row => row.textContent);
  assert.match(rows[0], /52\.7%.*31\.8%/);
  assert.match(rows[1], /70%.*57%/);
  assert.match(rows[2], /12\/20.*7\/20/);
  assert.match(rows[3], /12\/20.*5\/20.*5\/20/);
  for (const paper of ['2607.07287v2', '2507.17294v2']) {
    for (const table of ['S4.T1', 'S4.T2']) {
      assert.ok(example.querySelector(`a[href="https://arxiv.org/html/${paper}#${table}"]`));
    }
  }
  assert.ok(world.getElementById('world-model-touchworld'));
});
