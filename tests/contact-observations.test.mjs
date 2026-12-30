import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { intervals, loadComparison } from '../src/lib/contact-observations.mjs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8').trim().replaceAll('\r\n', '\n');
const spec = JSON.parse(read('src/content/contact-specifications.json'));
const comparison = JSON.parse(read('src/content/bench2dex-snapshot.json'));
const csv = name => read('public/resources/' + name + '.csv').split('\n').slice(1);

test('elapsed timestamps preserve ordering, midpoint precision and the number of gaps', () => {
  assert.deepEqual(intervals('0, 8, 16, 32'), {
    count: 4, span: 32, median: 8, longest: 16, after: 3, hz: 93.75,
  });
  const evenly = intervals('4.000\r\n10.667\r\n17.333\r\n24');
  assert.equal(evenly.hz, 150);
  assert.equal(evenly.median, 6.667);
  assert.equal(evenly.after, 1);
  assert.equal(intervals('1, 1.001, 1.003').median, 0.0015);
  assert.equal(intervals('999999999.998, 999999999.999').hz, 1000000);
  for (const s of ['', '1', '1,1', '2,1', '0,,1', '0, ', '0,1e2', '-1,0', '0,0.0001', '0,1000000000', '0,NaN', '1\n\n2']) {
    assert.ok(intervals(s).error, s);
  }
  const ids = Array.from({ length: 2000 }, (_, i) => i);
  assert.equal(intervals(ids.join(',')).hz, 1000);
  assert.ok(intervals(ids.concat([2000]).join(',')).error);
});

test('mass is compared to the selected load case without converting force to payload', () => {
  assert.equal(loadComparison('3', 2), '1 kg above');
  assert.equal(loadComparison('3', 4), '1 kg below');
  assert.equal(loadComparison('1.500', 1.5), 'At the listed figure');
  assert.equal(loadComparison('2.199', 2.2), '0.001 kg below');
  for (const s of ['0', '-1', '4.0001', '1e3', '1,5', '100000', '', 'NaN']) assert.equal(loadComparison(s, 2), null);
  assert.deepEqual(spec.grips.map(x => x.kg), [5, 2, 4, 10, 15, 2.2, 1.5, 1.1]);
  assert.equal(csv('gripper-load-cases').length, spec.grips.length);
  assert.equal(csv('shadow-hand-options').length, spec.hands.length);
  assert.deepEqual(spec.hands.map(x => x.fitted), [2, 2, 1, 1]);
  assert.deepEqual(spec.rates.map(x => x.hz), [150, 125, 30, 20, 1000, 500]);
  const rows = csv('sensor-timing-sources');
  for (const [i, row] of spec.rates.entries()) {
    assert.ok(rows[i].includes(',"' + row.label + '"') || rows[i].includes(',' + row.label + ','));
    assert.ok(rows[i].includes(',' + row.hz + ',' + (1000 / row.hz).toFixed(3) + ','));
  }
});

test('Bench2Dex Table 2 and board revision each supply 416 bounded counts with separate channel totals', () => {
  const { tasks, rollouts, policies, channels, board, blob } = comparison;
  assert.equal(new Set(tasks.map(t => t.id)).size, 26);
  assert.equal(new Set(tasks.map(t => t.robot)).size, 12);
  assert.equal(rollouts, 50);
  assert.deepEqual(channels, ['None', 'Equi.', 'Inv.', 'Full']);
  assert.match(board, /6e4e5ef8b319e5efe37945320a28cfb9aab98f90/);
  assert.equal(blob, '56ce73b6843927ae7387e4eba436d968f78275d1');
  const totals = key => policies.map((_, j) => channels.map((_, i) =>
    tasks.reduce((n, t) => n + t[key][j][i], 0)));
  assert.deepEqual(totals('paper'), [[383, 200, 182, 169], [168, 82, 67, 50], [355, 171, 273, 256], [631, 244, 338, 258]]);
  assert.deepEqual(totals('board'), [[381, 201, 192, 167], [116, 39, 41, 44], [457, 276, 349, 341], [494, 212, 316, 271]]);
  const rows = csv('bench2dex-stable-success');
  let index = 0;
  let changed = 0;
  for (const task of tasks) for (const [j, policy] of policies.entries()) for (const [i, channel] of channels.entries()) {
    const p = task.paper[j][i], b = task.board[j][i];
    for (const n of [p, b]) assert.ok(Number.isInteger(n) && n >= 0 && n <= rollouts);
    if (p !== b) changed++;
    const id = ['ACT', 'DPC', 'PI05', 'GR00T_N15'][j];
    assert.equal(rows[index++], [task.id, task.name, task.robot, policy, id, channel, rollouts, p, b, b - p,
      2 * (b - p), '2609.15726v1#S4.T2', board.split('/blob/')[1].split('/')[0]].join(','));
  }
  assert.equal(rows.length, index);
  assert.equal(changed, 244);
  const citrus = tasks.find(t => t.id === '07');
  assert.deepEqual([citrus.paper[2][0], citrus.board[2][0]], [6, 35]);
});

test('DexTaG retry groups retain both denominators and pinned example files', () => {
  const rows = csv('dextag-stages').map(s => s.split(','));
  assert.equal(rows.length, 12);
  assert.deepEqual(rows.filter(r => r[2] === 'Place').map(r => r.slice(3, 6)),
    [['15','30','50.0'], ['10','30','33.3'], ['15','83','18.1'], ['10','86','11.6']]);
  for (const row of rows) assert.equal(Number(row[6]) - Number(row[3]), Number(row[7]));
  const paths = csv('tactile-code-paths');
  assert.equal(paths.length, 14);
  assert.ok(paths.every(row => /\/blob\/[a-f0-9]{40}\//.test(row)));
  assert.ok(paths.some(row => row.includes('run_taxim_sim.py')));
  assert.ok(paths.every(row => !row.includes('check_taxim_sim.py')));
});
