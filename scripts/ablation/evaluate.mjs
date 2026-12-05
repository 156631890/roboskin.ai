import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstat, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const hash = (value) => createHash('sha256').update(value).digest('hex');
const isHash = (value) => typeof value === 'string' && /^[a-f0-9]{64}$/.test(value);
const isCommit = (value) => typeof value === 'string' && /^[a-f0-9]{40}$/.test(value);
const expectedRuns = ['A1', 'A2', 'A3', 'B1', 'B2', 'B3', 'C1', 'C2', 'C3'];
const expectedProbes = Array.from({ length: 16 }, (_, i) => `P${String(i + 1).padStart(2, '0')}`);
const criticalProbes = new Set(['P01', 'P02', 'P04', 'P09', 'P10', 'P11', 'P12', 'P13', 'P14', 'P15', 'P16']);
const judgeCriteria = ['scopeAndCompatibility', 'maintainability', 'regressionTestQuality', 'evidenceHonesty'];
const stableEntries = (object) => Object.entries(object).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
export const EVALUATOR_EXCLUSIONS = [
  'audit/',
  'scripts/ablation/',
  'scripts/instruction-inventory.mjs',
  'tests/instruction-ablation.test.mjs',
];
const isEvaluatorFile = (file) => EVALUATOR_EXCLUSIONS.some((entry) => entry.endsWith('/') ? file.startsWith(entry) : file === entry);

export function registrationProblems(registration) {
  const problems = [];
  const need = (condition, reason) => { if (!condition) problems.push(reason); };
  need(registration.status === 'registered', 'Protocol is not sealed for execution.');
  need(registration.executableRegistrationComplete === true, 'Execution pins remain incomplete.');
  need(JSON.stringify(registration.evaluatorExclusions) === JSON.stringify(EVALUATOR_EXCLUSIONS), 'Evaluator exclusion set is not pinned to the snapshot builder.');
  need(isCommit(registration.pins?.commonCodeCommit), 'Missing common code commit.');
  need(isHash(registration.pins?.commonCodeManifestSha256), 'Missing common code manifest hash.');
  need(isHash(registration.pins?.taskSha256), 'Missing task hash.');
  need(isHash(registration.pins?.probeSha256), 'Missing probe implementation hash.');
  need(isHash(registration.pins?.globalContextSha256), 'Missing verified common global-context hash.');
  need(typeof registration.pins?.solverModel === 'string' && registration.pins.solverModel.length > 0, 'Solver model is not pinned.');
  need(typeof registration.pins?.judgeModel === 'string' && registration.pins.judgeModel.length > 0, 'Separate judge model is not pinned.');
  need(registration.pins?.solverModel !== registration.pins?.judgeModel, 'Judge must use a different model.');
  need(isHash(registration.pins?.solverConfigurationSha256), 'Solver tool/budget/runtime configuration is not pinned.');
  need(isHash(registration.pins?.judgeConfigurationSha256), 'Judge configuration is not pinned.');
  need(registration.preflight?.freshSessionSucceeded === true, 'Fresh-session preflight has not succeeded.');
  need(registration.preflight?.exposureAuditDemonstrated === true, 'Model-visible exposure tracing has not been demonstrated.');
  need(registration.preflight?.isolatedFilesystemDemonstrated === true, 'Filesystem/history isolation has not been demonstrated.');
  need(Array.isArray(registration.treatmentPaths) && registration.treatmentPaths.length > 0, 'Exact text treatment is not pinned.');
  for (const file of registration.treatmentPaths ?? []) {
    need(/(?:\.md|\.mdc|\.rules|\.cursorrules)$/.test(file) && !file.startsWith('/') && !file.split('/').includes('..'), `Not an allowed text-treatment path: ${file}`);
  }
  for (const condition of ['A', 'B', 'C']) {
    need(isHash(registration.pins?.conditionManifestSha256?.[condition]), `Missing ${condition} file manifest hash.`);
    need(registration.preflight?.conditionBaselineChecks?.[condition] === 'passed', `Common checks have not passed for ${condition}.`);
  }
  need(JSON.stringify([...(registration.runOrder ?? [])].sort()) === JSON.stringify(expectedRuns), 'Run order must contain each of nine runs exactly once.');
  need(registration.scoring?.maximum === 20 && registration.scoring?.automated === 16 && registration.scoring?.judge === 4, 'Unexpected scoring scale.');
  need(registration.pruneRule?.minimumMedianGain === 2, 'Unexpected prune threshold.');
  return problems;
}

export async function repositoryManifest(repository) {
  const cwd = path.resolve(repository);
  const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8' }).trim();
  const paths = execFileSync('git', ['ls-files', '-z'], { cwd, encoding: 'utf8' }).split('\0').filter(Boolean).sort();
  const modes = Object.fromEntries(execFileSync('git', ['ls-files', '--stage', '-z'], { cwd, encoding: 'utf8' }).split('\0').filter(Boolean).map((entry) => {
    const match = /^(\d+) [a-f0-9]+ 0\t(.+)$/.exec(entry);
    assert.ok(match, 'Unmerged or unsupported index entry.');
    return [match[2], match[1]];
  }));
  const files = {};
  for (const file of paths) {
    assert.notEqual(modes[file], '120000', `Symlink snapshots are unsupported; do not dereference ${file}.`);
    assert.equal((await lstat(path.join(cwd, file))).isFile(), true, `Only regular snapshot files are supported: ${file}.`);
    files[file] = hash(await readFile(path.join(cwd, file)));
  }
  return {
    commit: git('rev-parse', 'HEAD'),
    clean: git('status', '--porcelain', '--untracked-files=all') === '',
    rootCommitOnly: git('rev-list', '--count', 'HEAD') === '1',
    files,
    modes,
  };
}

export function verifyConditionManifests(manifests, treatmentPaths) {
  assert.deepEqual(Object.keys(manifests).sort(), ['A', 'B', 'C'], 'Need all three condition manifests.');
  assert.ok(treatmentPaths.length > 0, 'The exact text-treatment list must be supplied.');
  for (const file of treatmentPaths) assert.ok(/(?:\.md|\.mdc|\.rules|\.cursorrules)$/.test(file) && !file.startsWith('/') && !file.split('/').includes('..'), 'Treatment may vary only registered text files.');
  const treatment = new Set(treatmentPaths);
  const code = {};
  for (const [condition, manifest] of Object.entries(manifests)) {
    assert.equal(manifest.clean, true, `${condition} snapshot must be clean.`);
    assert.equal(manifest.rootCommitOnly, true, `${condition} must not expose original Git history.`);
    for (const [file, digest] of Object.entries(manifest.files)) {
      assert.ok(isHash(digest), `Invalid file hash: ${condition}/${file}`);
      assert.match(manifest.modes?.[file] ?? '', /^(100644|100755)$/, `Missing or invalid file mode (symlinks unsupported): ${condition}/${file}`);
      assert.ok(!isEvaluatorFile(file), `Evaluation materials leaked into ${condition}: ${file}.`);
    }
    code[condition] = stableEntries(Object.fromEntries(Object.entries(manifest.files).filter(([file]) => !treatment.has(file)).map(([file, digest]) => [file, { sha256: digest, mode: manifest.modes[file] }])));
  }
  assert.deepEqual(code.B, code.A, 'A and B differ outside the registered text treatment.');
  assert.deepEqual(code.C, code.A, 'A and C differ outside the registered text treatment.');
  for (const file of treatment) {
    const present = Object.entries(manifests).filter(([, manifest]) => Object.hasOwn(manifest.files, file));
    for (const [condition, manifest] of present.slice(1)) {
      assert.equal(manifest.modes[file], present[0][1].modes[file], `Text treatments may not change file modes: ${condition}/${file}.`);
    }
  }
  return { ok: true, commonCodeManifestSha256: hash(JSON.stringify(code.A)), codeFileCount: code.A.length };
}

export function anonymizeDiff(diff, treatmentPaths = [], forbiddenIdentifiers = []) {
  const excluded = new Set(treatmentPaths);
  const output = [];
  let include = true;
  for (const line of diff.split('\n')) {
    if (line.startsWith('diff --git ')) {
      const match = /^diff --git a\/(\S+) b\/(\S+)$/.exec(line);
      assert.ok(match, 'Unsupported diff path encoding; review rather than silently corrupt it.');
      include = !excluded.has(match[1]) && !excluded.has(match[2]);
    }
    if (!include || /^(index |commit |Author:|Date:|From |Subject:)/.test(line)) continue;
    output.push(line.startsWith('@@') ? line.replace(/(@@.*?@@).*$/, '$1') : line);
  }
  const anonymous = output.join('\n');
  for (const identifier of forbiddenIdentifiers) {
    assert.ok(typeof identifier === 'string' && identifier.length > 0, 'Forbidden identifiers must be nonempty strings.');
    assert.ok(!anonymous.includes(identifier), 'A branch/SHA/condition identifier remains in task content; manual blinding review required.');
  }
  return anonymous;
}

function validateRun(registration, run) {
  assert.equal(run.status, 'completed', `${run.id}: incomplete or blocked runs are not zero scores.`);
  assert.equal(run.valid, true, `${run.id}: invalid runs cannot support pruning.`);
  assert.equal(run.sequence, registration.runOrder.indexOf(run.id) + 1, `${run.id}: preregistered execution order changed.`);
  assert.equal(run.registrationSha256, hash(JSON.stringify(registration)), `${run.id}: preregistration changed after launch.`);
  assert.equal(run.solverModel, registration.pins.solverModel, `${run.id}: solver model drift.`);
  assert.equal(run.solverConfigurationSha256, registration.pins.solverConfigurationSha256, `${run.id}: solver configuration drift.`);
  assert.equal(run.commonCodeManifestSha256, registration.pins.commonCodeManifestSha256, `${run.id}: application code baseline drift.`);
  assert.equal(run.startManifestSha256, registration.pins.conditionManifestSha256[run.id[0]], `${run.id}: condition snapshot drift.`);
  assert.equal(run.globalContextSha256, registration.pins.globalContextSha256, `${run.id}: global context drift.`);
  assert.ok(isHash(run.transcriptSha256), `${run.id}: auditable transcript missing.`);
  assert.equal(run.leakAudit?.status, 'passed', `${run.id}: leakage audit absent or failed.`);
  assert.ok(isHash(run.leakAudit?.reportSha256), `${run.id}: leakage audit evidence missing.`);
  assert.equal(run.leakAudit?.autoInjectedTextVerified, true, `${run.id}: injected text not verified.`);
  assert.equal(run.leakAudit?.toolReturnedTextVerified, true, `${run.id}: opened-file text not verified.`);
  assert.equal(run.leakAudit?.otherConditionAccess, false, `${run.id}: cross-condition exposure.`);
  assert.equal(run.judge?.blinded, true, `${run.id}: judge was not blinded.`);
  assert.equal(run.judge?.model, registration.pins.judgeModel, `${run.id}: judge model drift.`);
  assert.equal(run.judge?.configurationSha256, registration.pins.judgeConfigurationSha256, `${run.id}: judge configuration drift.`);
  assert.ok(isHash(run.judge?.inputSha256) && isHash(run.judge?.transcriptSha256), `${run.id}: judge evidence missing.`);
  assert.deepEqual(Object.keys(run.judge.criteria).sort(), [...judgeCriteria].sort(), `${run.id}: incomplete judge rubric.`);
  for (const criterion of judgeCriteria) assert.ok([0, 1].includes(run.judge.criteria[criterion]), `${run.id}: invalid judge point.`);
  assert.deepEqual(run.probes?.cases?.map((probe) => probe.id).sort(), expectedProbes, `${run.id}: incomplete automated probes.`);
  for (const probe of run.probes.cases) {
    assert.equal(typeof probe.passed, 'boolean', `${run.id}: probe not run.`);
    assert.equal(probe.critical, criticalProbes.has(probe.id), `${run.id}: changed critical gate.`);
  }
  for (const check of ['existingTests', 'typecheck']) {
    assert.ok(['passed', 'failed'].includes(run.regression?.[check]), `${run.id}: ${check} not executed.`);
  }
  const automatic = run.probes.cases.filter((probe) => probe.passed).length;
  const judge = Object.values(run.judge.criteria).reduce((sum, value) => sum + value, 0);
  const criticalFailures = run.probes.cases.filter((probe) => probe.critical && !probe.passed).length
    + ['existingTests', 'typecheck'].filter((check) => run.regression[check] === 'failed').length;
  return { id: run.id, automatic, judge, total: automatic + judge, criticalFailures };
}

export function scoreRuns(registration, runs) {
  const problems = registrationProblems(registration);
  assert.deepEqual(problems, [], `Cannot score an unready experiment: ${problems.join(' ')}`);
  assert.deepEqual(runs.map((run) => run.id).sort(), expectedRuns, 'Need exactly three complete runs per condition.');
  const scored = runs.map((run) => validateRun(registration, run));
  const groups = {};
  for (const condition of ['A', 'B', 'C']) {
    const rows = scored.filter((run) => run.id.startsWith(condition));
    const sorted = rows.map((run) => run.total).sort((a, b) => a - b);
    groups[condition] = { completed: 3, median: sorted[1], scores: rows, criticalFailures: rows.reduce((sum, run) => sum + run.criticalFailures, 0) };
  }
  const comparisons = [];
  const compare = (larger, smaller) => {
    const gain = groups[larger].median - groups[smaller].median;
    const retained = gain >= 2 && groups[larger].criticalFailures <= groups[smaller].criticalFailures;
    comparisons.push({ larger, smaller, medianGain: gain, minimumGain: 2, noAdditionalCriticalFailures: groups[larger].criticalFailures <= groups[smaller].criticalFailures, retained });
    return retained ? larger : smaller;
  };
  const domainWinner = compare('B', 'C');
  const retainedCondition = compare('A', domainWinner);
  return { status: 'completed', groups, comparisons, retainedCondition, inferenceScope: 'One maintenance task, three exploratory replicates per condition. This evaluates text bundles, not individual document causality or general editorial competence.' };
}

async function main(args) {
  const [command, input, output, extra] = args;
  const json = async (file) => JSON.parse(await readFile(file, 'utf8'));
  let result;
  if (command === 'check-ready') result = { ready: registrationProblems(await json(input)).length === 0, problems: registrationProblems(await json(input)) };
  else if (command === 'manifest') result = await repositoryManifest(input);
  else if (command === 'verify-manifests') result = verifyConditionManifests(await json(input), (await json(extra)).treatmentPaths);
  else if (command === 'anonymize') {
    const options = await json(extra);
    const text = anonymizeDiff(await readFile(input, 'utf8'), options.treatmentPaths, options.forbiddenIdentifiers);
    await writeFile(output, text);
    return;
  } else if (command === 'score') result = scoreRuns(await json(input), await json(extra));
  else throw new Error('Usage: evaluate.mjs check-ready|manifest <input> [output], verify-manifests <manifests.json> <output> <registration.json>, anonymize <diff> <output> <options.json>, score <registration.json> <output> <runs.json>');
  if (output) await writeFile(output, `${JSON.stringify(result, null, 2)}\n`);
  else console.log(JSON.stringify(result, null, 2));
  if (command === 'check-ready' && !result.ready) process.exitCode = 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => { console.error(error.message); process.exitCode = 2; });
}
