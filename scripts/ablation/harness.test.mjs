import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { EVALUATOR_EXCLUSIONS, anonymizeDiff, registrationProblems, scoreRuns, verifyConditionManifests } from './evaluate.mjs';
import { prepareSnapshots } from './prepare-snapshots.mjs';

const H = 'a'.repeat(64);
const ids = ['C2', 'A1', 'B3', 'A3', 'C1', 'B1', 'B2', 'A2', 'C3'];
const critical = new Set(['P01', 'P02', 'P04', 'P09', 'P10', 'P11', 'P12', 'P13', 'P14', 'P15', 'P16']);

function fixture() {
  const registration = {
    status: 'registered', executableRegistrationComplete: true,
    evaluatorExclusions: EVALUATOR_EXCLUSIONS,
    pins: {
      commonCodeCommit: 'a'.repeat(40), commonCodeManifestSha256: H, taskSha256: H, probeSha256: H,
      globalContextSha256: H, solverModel: 'fixture-solver', judgeModel: 'fixture-judge',
      solverConfigurationSha256: H, judgeConfigurationSha256: H, conditionManifestSha256: { A: H, B: H, C: H },
    },
    preflight: { freshSessionSucceeded: true, exposureAuditDemonstrated: true, isolatedFilesystemDemonstrated: true, conditionBaselineChecks: { A: 'passed', B: 'passed', C: 'passed' } },
    treatmentPaths: ['CLAUDE.md'], runOrder: ids, scoring: { maximum: 20, automated: 16, judge: 4 }, pruneRule: { minimumMedianGain: 2 },
  };
  const registrationSha256 = createHash('sha256').update(JSON.stringify(registration)).digest('hex');
  const runs = ids.map((id, index) => ({
    id, sequence: index + 1, registrationSha256, status: 'completed', valid: true,
    solverModel: 'fixture-solver', solverConfigurationSha256: H, commonCodeManifestSha256: H, startManifestSha256: H,
    globalContextSha256: H, transcriptSha256: H,
    leakAudit: { status: 'passed', reportSha256: H, autoInjectedTextVerified: true, toolReturnedTextVerified: true, otherConditionAccess: false },
    judge: { blinded: true, model: 'fixture-judge', configurationSha256: H, inputSha256: H, transcriptSha256: H, criteria: { scopeAndCompatibility: 0, maintainability: 0, regressionTestQuality: 0, evidenceHonesty: 0 } },
    probes: { cases: Array.from({ length: 16 }, (_, i) => { const id = `P${String(i + 1).padStart(2, '0')}`; return { id, passed: true, critical: critical.has(id) }; }) },
    regression: { existingTests: 'passed', typecheck: 'passed' },
  }));
  return { registration, runs };
}

test('blocked registration cannot be scored or silently given zero', () => {
  const { registration, runs } = fixture();
  registration.status = 'blocked_preflight';
  registration.pins.solverModel = null;
  assert.ok(registrationProblems(registration).length >= 2);
  assert.throws(() => scoreRuns(registration, runs), /unready experiment/);
});

test('missing, blocked and contaminated replicates invalidate scoring', () => {
  const { registration, runs } = fixture();
  assert.throws(() => scoreRuns(registration, runs.slice(1)), /exactly three/);
  const blocked = structuredClone(runs); blocked[0].status = 'blocked';
  assert.throws(() => scoreRuns(registration, blocked), /not zero scores/);
  const leaked = structuredClone(runs); leaked[0].leakAudit.otherConditionAccess = true;
  assert.throws(() => scoreRuns(registration, leaked), /cross-condition/);
  const incomplete = structuredClone(runs); incomplete[0].probes.cases.pop();
  assert.throws(() => scoreRuns(registration, incomplete), /incomplete automated/);
});

test('ties drop larger text sets under the registered sequential rule', () => {
  const { registration, runs } = fixture();
  const result = scoreRuns(registration, runs);
  assert.equal(result.retainedCondition, 'C');
  assert.deepEqual(result.comparisons.map((row) => [row.larger, row.smaller]), [['B', 'C'], ['A', 'C']]);
});

test('a two-point advantage can retain B but one point cannot retain A', () => {
  const { registration, runs } = fixture();
  for (const run of runs) {
    if (run.id.startsWith('B') || run.id.startsWith('A')) { run.judge.criteria.scopeAndCompatibility = 1; run.judge.criteria.maintainability = 1; }
    if (run.id.startsWith('A')) run.judge.criteria.regressionTestQuality = 1;
  }
  const result = scoreRuns(registration, runs);
  assert.equal(result.retainedCondition, 'B');
  assert.equal(result.comparisons[1].medianGain, 1);
});

test('additional critical failures veto a larger text set despite higher median', () => {
  const { registration, runs } = fixture();
  for (const run of runs.filter((row) => row.id.startsWith('B'))) {
    for (const key of Object.keys(run.judge.criteria)) run.judge.criteria[key] = 1;
    run.probes.cases[0].passed = false;
  }
  const result = scoreRuns(registration, runs);
  assert.equal(result.comparisons[0].medianGain, 3);
  assert.equal(result.comparisons[0].retained, false);
  assert.equal(result.retainedCondition, 'C');
});

test('a model/configuration/registration change invalidates a run', () => {
  const { registration, runs } = fixture();
  for (const mutate of [
    (rows) => { rows[0].solverModel = 'other-solver'; },
    (rows) => { rows[0].solverConfigurationSha256 = 'b'.repeat(64); },
    (rows) => { rows[0].registrationSha256 = 'b'.repeat(64); },
    (rows) => { rows[0].judge.model = 'fixture-solver'; },
    (rows) => { rows[0].sequence = 9; },
  ]) {
    const changed = structuredClone(runs); mutate(changed);
    assert.throws(() => scoreRuns(registration, changed));
  }
});

test('file manifests require identical code and no hidden evaluation files/history', () => {
  const base = { clean: true, rootCommitOnly: true, files: { 'src/main.ts': H, 'CLAUDE.md': H }, modes: { 'src/main.ts': '100644', 'CLAUDE.md': '100644' } };
  const manifests = { A: structuredClone(base), B: structuredClone(base), C: structuredClone(base) };
  manifests.B.files['CLAUDE.md'] = 'b'.repeat(64);
  delete manifests.C.files['CLAUDE.md'];
  assert.equal(verifyConditionManifests(manifests, ['CLAUDE.md']).ok, true);
  const sourceDrift = structuredClone(manifests); sourceDrift.B.files['src/main.ts'] = 'b'.repeat(64);
  assert.throws(() => verifyConditionManifests(sourceDrift, ['CLAUDE.md']), /outside/);
  const history = structuredClone(manifests); history.C.rootCommitOnly = false;
  assert.throws(() => verifyConditionManifests(history, ['CLAUDE.md']), /Git history/);
  const probes = structuredClone(manifests); probes.A.files['audit/hidden-probes.json'] = H;
  probes.A.modes['audit/hidden-probes.json'] = '100644';
  assert.throws(() => verifyConditionManifests(probes, ['CLAUDE.md']), /leaked/);
  const mode = structuredClone(manifests); mode.B.modes['src/main.ts'] = '100755';
  assert.throws(() => verifyConditionManifests(mode, ['CLAUDE.md']), /outside/);
  const treatmentMode = structuredClone(manifests); treatmentMode.B.modes['CLAUDE.md'] = '100755';
  assert.throws(() => verifyConditionManifests(treatmentMode, ['CLAUDE.md']), /Text treatments may not change file modes/);
  const symlink = structuredClone(manifests); symlink.B.modes['src/main.ts'] = '120000';
  assert.throws(() => verifyConditionManifests(symlink, ['CLAUDE.md']), /symlinks unsupported/);
  for (const file of EVALUATOR_EXCLUSIONS.filter((entry) => !entry.endsWith('/'))) {
    const leaked = structuredClone(manifests); leaked.B.files[file] = H; leaked.B.modes[file] = '100644';
    assert.throws(() => verifyConditionManifests(leaked, ['CLAUDE.md']), /leaked/);
  }
});

test('blinding removes instruction treatment and commit metadata but keeps task code', () => {
  const diff = 'diff --git a/CLAUDE.md b/CLAUDE.md\nindex aaaaaaa..bbbbbbb 100644\n--- a/CLAUDE.md\n+++ b/CLAUDE.md\n@@ -1 +1 @@\n-old treatment\n+new treatment\ndiff --git a/src/main.ts b/src/main.ts\nindex 1234567..7654321 100644\n--- a/src/main.ts\n+++ b/src/main.ts\n@@ -1 +1 @@ function heading\n-oldCode()\n+newCode()\n';
  const output = anonymizeDiff(diff, ['CLAUDE.md'], ['1234567', '7654321']);
  assert.match(output, /\+newCode\(\)/);
  assert.doesNotMatch(output, /CLAUDE|treatment|index |function heading/);
  assert.throws(() => anonymizeDiff(diff, ['CLAUDE.md'], ['newCode']), /identifier remains/);
});

test('snapshot preparation creates clean history-free commits that differ only in treatment text', async () => {
  const temporary = await mkdtemp(path.join(os.tmpdir(), 'instruction-eval-fixture-'));
  try {
    const repository = path.join(temporary, 'source');
    await mkdir(path.join(repository, 'docs'), { recursive: true });
    await mkdir(path.join(repository, 'audit'));
    await mkdir(path.join(repository, 'scripts'));
    await mkdir(path.join(repository, 'tests'));
    await writeFile(path.join(repository, 'CLAUDE.md'), 'Original root guidance.\n');
    await writeFile(path.join(repository, 'docs', 'plan.md'), 'Original plan guidance.\n');
    await writeFile(path.join(repository, 'main.js'), 'export const unchanged = true;\n');
    await writeFile(path.join(repository, 'README.md'), 'Unchanged public reader text.\n');
    await writeFile(path.join(repository, 'audit', 'hidden.json'), '{}\n');
    await writeFile(path.join(repository, 'scripts', 'instruction-inventory.mjs'), 'const originalInstructionText = "fixture text";\n');
    await writeFile(path.join(repository, 'tests', 'instruction-ablation.test.mjs'), 'import "../scripts/ablation/harness.test.mjs";\n');
    const git = (...args) => execFileSync('git', args, { cwd: repository, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
    git('init', '--initial-branch=fixture'); git('add', '--all');
    git('-c', 'user.name=Fixture', '-c', 'user.email=fixture@invalid.example', 'commit', '-m', 'Fixture only');
    const commit = git('rev-parse', 'HEAD');
    const registrationFile = path.join(temporary, 'registration.json');
    await writeFile(registrationFile, JSON.stringify({ originalRepositoryCommit: commit, pins: { commonCodeCommit: commit }, treatmentPaths: ['CLAUDE.md', 'docs/plan.md'] }));
    const domainTextFile = path.join(temporary, 'domain.txt');
    const minimalTextFile = path.join(temporary, 'minimal.txt');
    await writeFile(domainTextFile, 'Domain guidance retained for this artificial fixture.\n');
    await writeFile(minimalTextFile, 'Minimal fixture.\n');
    const outputDirectory = path.join(temporary, 'snapshots');
    const result = await prepareSnapshots({ repository, registrationFile, domainTextFile, minimalTextFile, outputDirectory });
    assert.equal(result.status, 'prepared_not_executed');
    assert.equal(result.equivalence.ok, true);
    for (const condition of ['A', 'B', 'C']) {
      assert.equal(result.manifests[condition].clean, true);
      assert.equal(result.manifests[condition].rootCommitOnly, true);
      assert.equal(result.manifests[condition].files['audit/hidden.json'], undefined);
      assert.equal(result.manifests[condition].files['scripts/instruction-inventory.mjs'], undefined);
      assert.equal(result.manifests[condition].files['tests/instruction-ablation.test.mjs'], undefined);
      assert.equal(await readFile(path.join(outputDirectory, condition, 'main.js'), 'utf8'), 'export const unchanged = true;\n');
    }
    await assert.rejects(prepareSnapshots({ repository, registrationFile, domainTextFile, minimalTextFile, outputDirectory }), /EEXIST/);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
});
