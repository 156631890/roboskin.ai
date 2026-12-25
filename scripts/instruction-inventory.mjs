import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Produces audit data; it does not load, execute, rewrite or delete instructions.
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const option = (name, fallback) => {
  const at = args.indexOf(name);
  if (at < 0) return fallback;
  if (!args[at + 1] || args[at + 1].startsWith('--')) throw new Error(`Missing ${name}`);
  return args[at + 1];
};
const scope = JSON.parse(readFileSync(path.join(repo, 'audit/instructions/scope.json'), 'utf8'));
const reviewed = JSON.parse(readFileSync(path.join(repo, 'audit/instructions/reviewed-claims.json'), 'utf8'));
const ref = option('--ref', scope.baselineCommit);
const out = path.resolve(repo, option('--out', 'audit/instructions'));
const historicalPath = path.join(repo, 'audit/instructions/historical-review.json');
const historical = existsSync(historicalPath) ? JSON.parse(readFileSync(historicalPath, 'utf8')) : null;
const historicalClaims = new Map((historical?.files ?? []).flatMap((file) =>
  file.verifiedClaimOverrides.flatMap((review) => review.claimIds.map((id) => [id, {
    ...review,
    anchors: [...new Set(review.evidenceIds.flatMap((id) => {
      const evidence = historical.evidence[id];
      if (!evidence) throw new Error(`Unknown historical evidence reference: ${id}`);
      return evidence.path ? [evidence.path] : evidence.paths;
    }))],
  }]))));
const git = (...argv) => execFileSync('git', argv, { cwd: repo, maxBuffer: 64 * 1024 * 1024 });
const revision = git('rev-parse', '--verify', `${ref}^{commit}`).toString().trim();
if (revision !== scope.baselineCommit || (historical && historical.baselineCommit !== revision)) {
  throw new Error('Review overlays are pinned to the audited baseline; do not apply them to a different commit.');
}
const tracked = git('ls-tree', '-rz', '--name-only', revision).toString().split('\0').filter(Boolean);
const trackedSet = new Set(tracked);
const cache = new Map();
const source = (name) => {
  if (!cache.has(name)) cache.set(name, git('show', `${revision}:${name}`));
  return cache.get(name);
};
const sha256 = (text) => createHash('sha256').update(text).digest('hex');
const docs = tracked.filter((name) => !name.startsWith('audit/') && (
  /\.(?:md|mdx|mdc|rst|adoc|txt|rules)$/i.test(name)
  || /(?:^|\/)(?:\.cursorrules|\.clinerules|\.windsurfrules)$/.test(name)
));
const codeNames = tracked.filter((name) => /^(?:src|scripts|tests|\.github)\//.test(name)
  && /\.(?:[cm]?[jt]sx?|py|ya?ml|json|css)$/.test(name));
const code = codeNames.map((name) => ({ name, lines: source(name).toString().split(/\r?\n/) }));
const docStrings = new Map(docs.map((name) => [name, source(name).toString()]));

function fileScope(name) {
  if (scope.dedicatedInstructionFiles.includes(name)) return {
    scope: 'dedicated_agent_instruction', treatmentCandidate: true,
    reason: 'Root worker instruction file; full claim classification and drift review.'
  };
  if (scope.historicalInstructionPrefixes.some((prefix) => name.startsWith(prefix))) return {
    scope: name.includes('/plans/') ? 'historical_agent_plan' : 'historical_agent_spec',
    treatmentCandidate: true,
    reason: 'Task-by-task agent plan or design specification. Historical context is not current authorization.'
  };
  if (scope.mixedGuidanceFiles.includes(name)) return {
    scope: 'mixed_reference_and_guidance', treatmentCandidate: true,
    reason: 'Contains coding/editorial contracts and human operational or historical evidence. Prune sections only after separating those roles.'
  };
  if (/LICENSE|(?:^|-)OFL\.txt$/i.test(name)) return {
    scope: 'license_notice', treatmentCandidate: false,
    reason: 'Legal attribution or reuse terms; independent artifact obligations, not optional agent context.'
  };
  if (/requirements|SHA256SUMS/.test(name)) return {
    scope: 'executable_dependency_or_integrity_data', treatmentCandidate: false,
    reason: 'Dependency specification or checksum manifest already consumed mechanically.'
  };
  if (/^public\/(?:tutorials|resources|publications)\//.test(name)) return {
    scope: 'published_reader_documentation', treatmentCandidate: false,
    reason: 'Public research/tutorial/download package content for readers, not worker guidance.'
  };
  if (name === 'public/llms.txt') return {
    scope: 'published_discovery_content', treatmentCandidate: false,
    reason: 'Website discovery deliverable for external readers and crawlers; covered by public-output contracts.'
  };
  if (name === 'README.md') return {
    scope: 'public_project_description', treatmentCandidate: false,
    reason: 'Public project positioning and reader routes. Do not confuse a public README with a mandatory injected instruction.'
  };
  if (/^public\//.test(name)) return {
    scope: 'public_protocol_artifact', treatmentCandidate: false,
    reason: 'Crawler or verification artifact with protocol semantics, not prose instructions to repository workers.'
  };
  return {
    scope: 'research_or_operational_record', treatmentCandidate: false,
    reason: 'Dated source/evidence/release/outreach/measurement record. Retain its historical and provenance value; it is not automatically loaded as worker instructions.'
  };
}

function blocks(text) {
  const lines = text.split(/\r?\n/), result = [], headings = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const heading = line.match(/^(#{1,6})\s+(.+)/);
    if (heading) {
      headings.length = heading[1].length - 1;
      headings[heading[1].length - 1] = heading[2];
      i += 1; continue;
    }
    if (!line.trim() || /^\s*(?:-{3,}|\|[\s:|-]+\|)\s*$/.test(line)
      || (/^\s*\|/.test(line) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? ''))
      || /^(?:Run|Confirm|Verify|Files|Expected|Rules|Content blocks|Purpose|Add|Include|Review checklist):\s*$/.test(line)) { i += 1; continue; }
    const start = i;
    const fence = line.match(/^\s*(`{3,}|~{3,})(.*)$/);
    let kind = 'paragraph';
    if (fence) {
      kind = 'fenced_example'; i += 1;
      while (i < lines.length && !lines[i].trimStart().startsWith(fence[1])) i += 1;
      if (i < lines.length) i += 1;
    } else if (/^\s*\|/.test(line)) {
      kind = 'table_row'; i += 1;
    } else if (/^\s*(?:[-*+]\s|\d+\.\s)/.test(line)) {
      kind = 'list_item'; i += 1;
      while (i < lines.length && lines[i].trim() && !/^\s*(?:[-*+]\s|\d+\.\s|#{1,6}\s|\||`{3,}|~{3,})/.test(lines[i])) i += 1;
    } else {
      i += 1;
      while (i < lines.length && lines[i].trim() && !/^\s*(?:[-*+]\s|\d+\.\s|#{1,6}\s|\||`{3,}|~{3,})/.test(lines[i])) i += 1;
    }
    const content = lines.slice(start, i).join('\n');
    if (/^\*\*(?:Files|Tech Stack|Component Structure):\*\*$/.test(content.trim())) continue;
    result.push({ startLine: start + 1, endLine: i, section: headings.filter(Boolean).join(' / '), kind, content });
  }
  return result;
}

const manualRoot = [
  [3, 3, 'restates_code', ['CLAUDE.md'], 'Self-description adds no task information.', 'confirmed'],
  [7, 7, 'irreducible_judgment', ['README.md', 'src/app/editorial-policy/page.tsx'], 'Independent source-backed editorial identity is a product decision; wording quality and evidence truth are not a compiler guarantee.', 'confirmed'],
  [10, 10, 'restates_code', ['package.json', 'package-lock.json'], 'Stale version duplicate: manifest pins Next 15.5.28; prose says 16.1.1. Use the dependency manifest.', 'confirmed_drift'],
  [11, 13, 'restates_code', ['package.json', 'tsconfig.json', 'src/app/layout.tsx'], 'Technology/framework facts are available in executable configuration and route layout.', 'confirmed'],
  [17, 29, 'restates_code', ['package.json'], 'Commands duplicate the package scripts; command availability belongs to npm.', 'confirmed'],
  [35, 51, 'restates_code', ['src/app/layout.tsx', 'src/components/Navigation.tsx', 'src/components/Footer.tsx', 'src/lib/blog-data.ts'], 'Partial directory listing duplicates the file tree and has become incomplete.', 'confirmed'],
  [55, 55, 'restates_code', ['tsconfig.json'], 'Path mapping is already encoded in compilerOptions.paths.', 'confirmed'],
  [57, 60, 'restates_code', ['src/app/layout.tsx', 'next.config.ts'], 'Framework route behavior should be learned from the framework and current files; not every App Router folder creates a route.', 'confirmed_drift'],
  [63, 63, 'restates_code', ['src/app/layout.tsx'], 'Navigation and Footer imports/rendering are explicit in the root layout.', 'confirmed'],
  [64, 64, 'restates_code', ['src/app/layout.tsx'], 'Stale font duplicate: current layout self-hosts Manrope and IBM Plex Mono through next/font/local, not Geist from next/font/google.', 'confirmed_drift'],
  [65, 65, 'restates_code', ['src/app/globals.css', 'postcss.config.mjs'], 'Styling description duplicates the current CSS and PostCSS configuration; "all" is overbroad.', 'confirmed_drift'],
  [67, 67, 'restates_code', ['next.config.ts', 'eslint.config.mjs'], 'Server/client component semantics are framework-enforced; exceptions require code-level validation.', 'confirmed'],
  [71, 71, 'restates_code', ['src/app/globals.css', 'postcss.config.mjs'], 'Tailwind/global CSS configuration is authoritative; the prose absolute is not the implementation.', 'confirmed_drift'],
  [72, 72, 'restates_code', ['src/app/globals.css'], 'Visual tokens in CSS supersede a stale blue-600 styling summary.', 'confirmed_drift'],
  [73, 74, 'restates_code', ['src/app/globals.css', 'src/components/Navigation.tsx'], 'Existing responsive/layout implementation is inspectable; no new invariant is specified.', 'confirmed'],
  [75, 75, 'irreducible_judgment', ['src/app/page.tsx'], 'Section organization is a presentation choice; retain only if an ablation demonstrates value.', 'confirmed'],
  [79, 80, 'restates_code', ['package.json'], 'Repository absence/origin trivia has no durable implementation value.', 'confirmed'],
  [81, 81, 'mechanically_enforceable', ['tsconfig.json', 'eslint.config.mjs'], 'Compiler and consistent-type-import lint can enforce imports; this sentence alone does not.', 'confirmed'],
  [82, 82, 'restates_code', ['src/components/Navigation.tsx'], 'Icon implementation is visible in components; no independent design rationale is stated.', 'confirmed']
];

const anchors = [
  [/sitemap|robots|canonical|rss|crawl|404|redirect|indexable|noindex/i, ['tests/discovery-output.test.mjs', 'tests/url-contract.test.mjs', 'scripts/verify-export.mjs']],
  [/json-ld|structured.data|schema|breadcrumb/i, ['tests/schema-semantics.test.mjs', 'src/lib/seo.ts', 'scripts/verify-export.mjs']],
  [/form|honeypot|receipt|newsletter|turnstile|consent|submission|unsubscribe/i, ['tests/form-contract.test.mjs', 'tests/resource-conversion.test.mjs', 'src/lib/newsletter-config.mjs']],
  [/analytics|ga4|page_view|utm_|resource_open|resource_download|referrer/i, ['tests/google-analytics.test.mjs', 'tests/research-inquiry-analytics.test.mjs']],
  [/tracker|evidence.level|authorCheck|openSource|predicts/i, ['src/lib/world-model-tracker.types.ts', 'src/lib/world-model-tracker-validation.mjs', 'tests/world-model-tracker.test.mjs']],
  [/model.?card|input.modalit|prediction.target|action.condition|inference.inputs/i, ['src/lib/robot-ai-models.ts', 'src/lib/robot-world-models.ts', 'tests/robot-world-model-evidence.test.mjs']],
  [/type|compiler|eslint|lint|build|static.export/i, ['package.json', 'tsconfig.json', 'eslint.config.mjs', '.github/workflows/deploy.yml']],
  [/internal.link|navigation|href|route/i, ['tests/navigation.test.mjs', 'scripts/audit-internal-links.mjs']],
  [/asset|image|webp|alt.text|font/i, ['tests/homepage-branding.test.mjs', 'tests/page-visuals.test.mjs', 'src/content/site.ts']],
  [/arxiv|daily.research|trends|watch|submitted.date/i, ['scripts/daily-research-watch.mjs', 'tests/daily-research-watch.test.mjs', '.github/workflows/daily-research-watch.yml']],
  [/paid|payment|waffo|checkout|report.delivery/i, ['tests/paid-reports.test.mjs', 'src/lib/membership/config.mjs']],
  [/link|source|evidence|provenance/i, ['tests/research-provenance.test.mjs', 'tests/evidence-resource-integrity.test.mjs']],
];
function classify(name, block) {
  const historicalReview = historicalClaims.get(`${name}:${block.startLine}-${block.endLine}`);
  if (historicalReview) {
    return {
      classification: historicalReview.classification,
      reason: historicalReview.reason,
      anchors: historicalReview.anchors,
      review: `historical_${historicalReview.review}`,
      rule: 'manual-historical-review',
      safeToRemoveWholeBlock: historicalReview.safePruneCandidateAsWorkerInstruction,
      historicalProposedAction: historicalReview.proposedAction,
      empiricalEvidence: false,
    };
  }
  const explicit = reviewed.claims.find((item) => item.path === name && block.startLine >= item.startLine && block.startLine <= item.endLine);
  if (explicit) {
    const result = { ...explicit };
    delete result.path;
    delete result.startLine;
    delete result.endLine;
    return { ...result, rule: 'manual-claim-review' };
  }
  if (name === 'CLAUDE.md') {
    const rule = manualRoot.find(([first, last]) => block.startLine >= first && block.startLine <= last);
    if (rule) return { classification: rule[2], anchors: rule[3], reason: rule[4], review: rule[5], rule: 'manual-root-override', safeToRemoveWholeBlock: rule[2] === 'restates_code' };
  }
  const t = block.content, section = block.section;
  const directRefs = [...t.matchAll(/`((?:src|tests|scripts|public|\.github)\/[^`]+|(?:package(?:-lock)?\.json|tsconfig\.json|next\.config\.ts|eslint\.config\.mjs))`/g)]
    .map((match) => match[1].replaceAll('\\', '/')).filter((value) => trackedSet.has(value));
  const suggested = anchors.filter(([re]) => re.test(`${section}\n${t}`)).flatMap(([, a]) => a).filter((a) => trackedSet.has(a));
  const refs = [...new Set([...directRefs, ...suggested])].slice(0, 8);
  const answer = (classification, reason, rule, residualJudgment = false) => ({
    classification, reason, rule, anchors: refs, residualJudgment,
    review: 'rule_assisted_triage'
  });
  if (/REQUIRED SUB-SKILL|superpowers:(?:subagent-driven-development|executing-plans)|for agentic workers/i.test(t)) {
    return answer('irreducible_judgment', 'Optional historical orchestration recipe; referenced skills are not installed in this repository. Test its usefulness rather than treating the old plan as current authority.', 'historical-orchestration');
  }
  if (/^\*\*Tech Stack:\*\*|^[-*] (?:Modify|Create|Test|Delete):|^(?:- )?`(?:src|tests|scripts|public|\.github)\/[^`]+`(?:\s*[-:]|$)/.test(t) && directRefs.length) {
    return answer('restates_code', 'File responsibility/stack map is recoverable from the referenced implementation. The source is authoritative; path existence alone does not prove the historical behavior.', 'structural-code-map');
  }
  if (/Existing data contracts|Current storage|File Structure|File Responsibility Map/.test(section) && directRefs.length) {
    return answer('restates_code', 'Lists current code contracts or file responsibilities. Replace the duplicated map with the referenced types/modules; verify behavioral equivalence separately.', 'declared-code-contract-map');
  }
  if (/\b(?:Run|Run manually|Run automatically|Tests?):?\s*`(?:npm|node|python|npx)|^[-*] (?:`(?:npm|node|python|npx)|Run `)/i.test(t)) {
    return answer('mechanically_enforceable', 'Required command execution belongs in the quality/CI workflow. A task-specific manual run is evidence only after its result is recorded.', 'verification-command');
  }
  if (block.kind === 'fenced_example') {
    if (/git\s+(?:add|commit|push|merge|checkout|switch)|taskkill|Stop-Process/i.test(t) && !/assert\.|function |export |type /i.test(t)) {
      return answer('irreducible_judgment', 'Historical local/git/release procedure depends on current scope and authorization; do not replay stale branch, path or PID instructions.', 'contextual-shell-recipe');
    }
    return answer('mechanically_enforceable', 'Code/configuration example can be a typed API, executable fixture or checked command. Do not adopt an old proposed implementation without reconciling current code.', 'nonexecuted-code-example', /<[^>]+>|unknown|placeholder/i.test(t));
  }
  const semantic = /(?:unsupported|invent|fabricat|source.backed|source.supported|source.attributed|no guarantee|does not (?:establish|prove)|not proof|\b(?:clear|credible|restrained|readab|trustworthy|useful|relevant|appropriate|quality|naturally|distinct (?:reader|search)|intent|primary source|evidence boundar|interpret|uncertain|unknown|undisclosed|unreported|not verified|not applicable|independent|marketing|commercial|approval|authorization|authorized|permission|partner|endorse|privacy|consent coverage|same.conditions|measurement boundaries)\b)/i;
  const structural = /(?:\b(?:must|requires?|confirm|check|ensure|verify|reject|fail|enforce|preserve|keep|add|include|render|set|remove|use|avoid|return|assert|deduplicat|disallow|exact|stable|only|never)\b|^- \[ \])/i;
  const checkable = /(?:schema|json|type(?:d|script| imports)?|compiler|lint|static.export|HTTP|404|503|200|canonical|sitemap|robots|rss|noindex|@id|MIME|Vary:|Accept:|\b(?:URL|href|route|file|asset|font|field|key|enum|array|date|timestamp|byte|limit|unique|redirect|sourceReviewed|releaseDate|generateStaticParams|requestType|aria|keyboard|focus|viewport|responsive|width|height|px|contrast|motion|consent|event|query|hash|secret|cookie|receipt|duplicate|cap|allowlist)\b)/i;
  if (structural.test(t) && checkable.test(t) && !semantic.test(t)) {
    return answer('mechanically_enforceable', 'Describes an observable structural/type/behavior requirement. Encode it in the suggested test/validator area before deleting the prose; anchors are candidate coverage, not a proof of coverage.', 'observable-contract');
  }
  if (/\b(?:npm|node --test|test|lint|build)\b/i.test(t) && /^Expected:|^[-*] \[ \] .*\b(?:test|lint|build|verify)\b/i.test(t)) {
    return answer('mechanically_enforceable', 'Verification result/expectation should be established by running a CI check rather than retained as an instruction promise.', 'expected-verification');
  }
  if (/^`[^`]+` (?:owns|uses|enforces|accepts|contains)|^The (?:script|automated run|watch) (?:accepts|writes|now queries|retains|reads)|already (?:encoded|enforced)|(?:configured in|implemented in|exposes|provides) `/.test(t)) {
    return answer('restates_code', 'Describes implementation/configuration behavior already represented in the named executable source. Check drift before removing the duplicate description.', 'implementation-description');
  }
  return answer('irreducible_judgment', semantic.test(t)
    ? 'Meaning, factual support, reader benefit, design quality or contextual decision cannot be established by syntax alone. Mechanical presence checks do not prove this claim; keep only a concise candidate if useful under ablation.'
    : 'This block states a historical/editorial/design/workflow choice rather than a fully specified executable invariant. It is not automatically useful and is a candidate for bundle ablation.',
  semantic.test(t) ? 'semantic-boundary' : 'contextual-choice', structural.test(t) && checkable.test(t));
}

const inventory = [], claims = [], references = [];
for (const name of docs) {
  const buf = source(name), text = docStrings.get(name), category = fileScope(name);
  const codeRefs = [];
  for (const item of code) {
    const alternate = name.startsWith('public/') ? name.slice('public'.length) : null;
    item.lines.forEach((line, index) => {
      if (line.includes(name) || (alternate && line.includes(alternate))) {
        codeRefs.push({ path: item.name, line: index + 1 });
        references.push({ document: name, sourcePath: item.name, sourceLine: index + 1, kind: 'code_literal', excerpt: line.trim().slice(0, 220) });
      }
    });
  }
  const inboundDocs = [];
  for (const [other, content] of docStrings) {
    if (other === name) continue;
    const relative = path.posix.relative(path.posix.dirname(other), name);
    if (content.includes(`](${relative})`) || content.includes(`](${relative}#`) || content.includes(name)) inboundDocs.push(other);
  }
  const units = blocks(text);
  let claimCount = 0;
  if (category.treatmentCandidate) {
    for (const block of units) {
      // Baseline/source lists are reference data, not instructions. Keep a count
      // so they cannot disappear silently from the audit coverage statement.
      const referenceSection = /(?:Audited Baseline|Search Performance|Search performance|Current snapshot|Day 0 baseline|Source findings|RoboSkin analysis|Sources actually|Verified baseline and limitations|Original observations|Newsletter update|Current evidence and action queue)/i.test(block.section);
      const referenceOnly = referenceSection && !/\b(?:must|should|never|do not|keep|preserve|require|use|check|verify|confirm)\b|\[ \]/i.test(block.content);
      if (referenceOnly) continue;
      const result = classify(name, block);
      claims.push({
        id: `${name}:${block.startLine}-${block.endLine}`,
        path: name, startLine: block.startLine, endLine: block.endLine,
        section: block.section, kind: block.kind,
        sourceBytes: Buffer.byteLength(block.content), sha256: sha256(block.content),
        excerpt: block.content.replace(/\s+/g, ' ').slice(0, 240),
        ...result,
        proposedAction: result.classification === 'restates_code' ? 'remove_duplicate_after_drift_review'
          : result.classification === 'mechanically_enforceable' ? 'enforce_then_remove_prose'
            : 'ablate_concise_candidate',
        fileSemanticsReviewed: scope.manuallyReviewedFiles.includes(name)
      });
      claimCount += 1;
    }
  }
  inventory.push({
    path: name, bytes: buf.length, sha256: sha256(buf), lines: text.split(/\r?\n/).length,
    ...category, claimCount, blockCount: units.length,
    nonInstructionOrUnclassifiedBlocks: units.length - claimCount,
    codeReferences: codeRefs, inboundDocumentReferences: inboundDocs,
    deletionDependency: codeRefs.length > 0 ? 'literal_code_reference_requires_migration' : category.treatmentCandidate ? 'review_reference_and_artifact_role' : 'outside_destructive_scope',
    semanticReview: scope.manuallyReviewedFiles.includes(name) ? 'manually_reviewed_file_with_rule_assisted_blocks' : category.treatmentCandidate ? 'rule_assisted_triage' : 'role_and_reference_inventory'
  });
}

const groupCount = (items, key) => items.reduce((acc, item) => ({ ...acc, [item[key]]: (acc[item[key]] || 0) + 1 }), {});
const summary = {
  schemaVersion: 1, baselineCommit: revision,
  fileCount: inventory.length, totalBytes: inventory.reduce((n, f) => n + f.bytes, 0),
  markdownFileCount: inventory.filter((f) => /\.(md|mdx|mdc)$/i.test(f.path)).length,
  scopeCounts: groupCount(inventory, 'scope'),
  treatmentCandidateFileCount: inventory.filter((f) => f.treatmentCandidate).length,
  treatmentCandidateBytes: inventory.filter((f) => f.treatmentCandidate).reduce((n, f) => n + f.bytes, 0),
  claimUnitCount: claims.length, classifications: groupCount(claims, 'classification'),
  reviewCounts: groupCount(claims, 'review'),
  codeReferenceCount: references.length,
  dedicatedInstructions: inventory.filter((f) => f.scope === 'dedicated_agent_instruction').map((f) => f.path),
  repositorySkillFiles: inventory.filter((f) => /(?:^|\/)SKILL\.md$/i.test(f.path)).map((f) => f.path),
  cursorRuleFiles: inventory.filter((f) => /\.cursor\/|\.cursorrules$/.test(f.path)).map((f) => f.path),
  limits: scope.limits,
  classificationCoverage: 'Every extracted instruction block in treatment-candidate files is assigned one of three categories. Mixed historical/source-data blocks and out-of-scope documents are counted, not falsely classified as disposable instructions.'
};
const csv = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
const writeCsv = (filename, columns, rows) => {
  const content = `${columns.map(csv).join(',')}\n${rows.map((row) => columns.map((key) => csv(Array.isArray(row[key]) ? JSON.stringify(row[key]) : row[key])).join(',')).join('\n')}\n`;
  if (filename.startsWith('claim-ledger')) {
    writeFileSync(path.join(out, `${filename}.gz`), gzipSync(content, { level: 9 }));
    if (args.includes('--expand-ledger')) writeFileSync(path.join(out, filename), content);
  } else writeFileSync(path.join(out, filename), content);
};
mkdirSync(out, { recursive: true });
writeFileSync(path.join(out, 'inventory.json'), `${JSON.stringify({ ...summary, files: inventory }, null, 2)}\n`);
const ledger = `${claims.map((c) => JSON.stringify(c)).join('\n')}\n`;
writeFileSync(path.join(out, 'claim-ledger.jsonl.gz'), gzipSync(ledger, { level: 9 }));
if (args.includes('--expand-ledger')) writeFileSync(path.join(out, 'claim-ledger.jsonl'), ledger);
writeFileSync(path.join(out, 'reference-dependencies.json'), `${JSON.stringify(references, null, 2)}\n`);
writeFileSync(path.join(out, 'safe-prune.json'), `${JSON.stringify({ baselineCommit: revision, criterion: 'Manually verified restatement or fully covered invariant; not an empirical ablation finding.', claims: claims.filter((claim) => claim.safeToRemoveWholeBlock === true) }, null, 2)}\n`);
writeFileSync(path.join(out, 'summary.json'), `${JSON.stringify(summary, null, 2)}\n`);
writeCsv('inventory.csv', ['path', 'bytes', 'lines', 'scope', 'treatmentCandidate', 'claimCount', 'blockCount', 'nonInstructionOrUnclassifiedBlocks', 'deletionDependency', 'semanticReview', 'reason'], inventory);
writeCsv('claim-ledger.csv', ['id', 'classification', 'review', 'section', 'kind', 'sourceBytes', 'excerpt', 'reason', 'anchors', 'proposedAction', 'residualJudgment'], claims);
console.log(JSON.stringify(summary, null, 2));
