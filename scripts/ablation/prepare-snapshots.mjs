import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { EVALUATOR_EXCLUSIONS, repositoryManifest, verifyConditionManifests } from './evaluate.mjs';

/** Prepare independent source snapshots. This does not launch or certify an isolated solver. */
export async function prepareSnapshots({ repository, registrationFile, domainTextFile, minimalTextFile, outputDirectory }) {
  const source = path.resolve(repository);
  const output = path.resolve(outputDirectory);
  assert.ok(output !== source && !output.startsWith(`${source}${path.sep}`), 'Keep evaluator snapshots outside the working repository.');
  const registration = JSON.parse(await readFile(registrationFile, 'utf8'));
  const commonCommit = registration.pins?.commonCodeCommit;
  assert.match(commonCommit ?? '', /^[a-f0-9]{40}$/, 'Pin the final common executable baseline first.');
  assert.match(registration.originalRepositoryCommit ?? '', /^[a-f0-9]{40}$/);
  const treatment = registration.treatmentPaths;
  assert.ok(Array.isArray(treatment) && treatment.includes('CLAUDE.md'));
  for (const file of treatment) {
    assert.ok(/(?:\.md|\.mdc|\.rules|\.cursorrules)$/.test(file) && !file.startsWith('/') && !file.split('/').includes('..'), 'Only exact text-treatment paths are supported.');
  }
  const domain = await readFile(domainTextFile, 'utf8');
  const minimal = await readFile(minimalTextFile, 'utf8');
  assert.ok(domain.trim() && minimal.trim(), 'Supply concrete candidate texts.');
  assert.ok(Buffer.byteLength(domain) > Buffer.byteLength(minimal), 'Domain condition must be larger than the minimal condition.');
  const originalText = {};
  for (const file of treatment) originalText[file] = execFileSync('git', ['show', `${registration.originalRepositoryCommit}:${file}`], { cwd: source });
  const tree = execFileSync('git', ['ls-tree', '-r', commonCommit], { cwd: source, encoding: 'utf8' });
  assert.ok(tree.split('\n').filter(Boolean).every((line) => /^(100644|100755) blob /.test(line)), 'Symlinks and submodules are unsupported in evaluation snapshots.');
  const archive = execFileSync('git', ['archive', '--format=tar', commonCommit], { cwd: source, maxBuffer: 256 * 1024 * 1024 });
  // Refuse existing destinations rather than overwriting an earlier experiment.
  await mkdir(output, { recursive: false });
  const manifests = {};
  for (const condition of ['A', 'B', 'C']) {
    const destination = path.join(output, condition);
    await mkdir(destination);
    execFileSync('tar', ['-xf', '-', '-C', destination], { input: archive });
    for (const excluded of EVALUATOR_EXCLUSIONS) await rm(path.join(destination, excluded), { recursive: true, force: true });
    for (const file of treatment) await rm(path.join(destination, file), { force: true });
    if (condition === 'A') {
      for (const [file, contents] of Object.entries(originalText)) {
        await mkdir(path.dirname(path.join(destination, file)), { recursive: true });
        await writeFile(path.join(destination, file), contents);
      }
    } else await writeFile(path.join(destination, 'CLAUDE.md'), condition === 'B' ? domain : minimal);
    const git = (args, options = {}) => execFileSync('git', args, { cwd: destination, stdio: 'pipe', ...options });
    git(['init', '--initial-branch=work']);
    git(['add', '--force', '--all']);
    git(['-c', 'user.name=Instruction evaluation', '-c', 'user.email=instruction-evaluation@invalid.example', 'commit', '-m', 'Evaluation baseline'], {
      env: { ...process.env, GIT_AUTHOR_DATE: '2026-12-05T00:00:00Z', GIT_COMMITTER_DATE: '2026-12-05T00:00:00Z' },
    });
    manifests[condition] = await repositoryManifest(destination);
  }
  const equivalence = verifyConditionManifests(manifests, treatment);
  const result = {
    status: 'prepared_not_executed',
    commonSourceCommit: commonCommit,
    evaluatorExclusions: EVALUATOR_EXCLUSIONS,
    equivalence,
    manifests,
    caveats: [
      'No dependency installation, baseline test, model turn or exposure audit is implied by snapshot creation.',
      'The runner must expose only one snapshot under the same neutral pathname, hide other snapshots/history/evaluator files, and provide identical globals before a trial is valid.',
      'Extra source/reference documents outside the registered treatment remain identical in all three conditions.',
    ],
  };
  await writeFile(path.join(output, 'snapshot-manifests.json'), `${JSON.stringify(result, null, 2)}\n`);
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length !== 3) {
    console.error('Usage: node prepare-snapshots.mjs <configuration.json>');
    process.exitCode = 2;
  } else {
    const options = JSON.parse(await readFile(process.argv[2], 'utf8'));
    prepareSnapshots(options).then((result) => console.log(JSON.stringify({ status: result.status, ...result.equivalence })))
      .catch((error) => { console.error(error.message); process.exitCode = 2; });
  }
}
