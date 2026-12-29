import Link from 'next/link';
import type { RoboticsDatasetEntry } from '@/lib/robotics-datasets';
import { accessLabels, datasetAudit, getDatasetEvidence, summarizeDatasetEvidence } from '@/lib/dataset-evidence.mjs';

export default function DatasetAvailabilityAnalysis({ entries }: { entries: RoboticsDatasetEntry[] }) {
  const stats = summarizeDatasetEvidence(entries);
  return (
    <section id="availability-analysis" className="container-shell py-12 scroll-mt-24" aria-labelledby="availability-heading">
      <p className="eyebrow">Recomputable directory analysis · {datasetAudit.version}</p>
      <h2 id="availability-heading" className="mt-4 text-3xl font-bold">Public availability and reproduction conditions</h2>
      <p className="mt-4 max-w-4xl text-soft">Compiled {datasetAudit.compiledAt} from the {stats.total} records in this tactile directory. This is a selected research sample, not an industry census. Individual source-review and access-check dates appear in each record. A public manifest is evidence of hosted paths, not proof that all payloads download or a result can be reproduced.</p>
      <div className="mt-6 overflow-x-auto" role="region" aria-label="Availability coverage" tabIndex={0}>
        <table className="w-full text-left text-sm">
          <caption className="mb-3 text-left">Counts include unknowns in the denominator ({stats.total}); no missing value is treated as a negative result.</caption>
          <thead><tr><th className="p-3">Evidence category</th><th className="p-3">Records</th><th className="p-3">Interpretation</th></tr></thead>
          <tbody>
            {Object.entries(stats.access).map(([key, count]) => <tr key={key} className="border-t border-white/10"><th className="p-3 font-normal">{accessLabels[key]}</th><td className="p-3">{String(count)} / {stats.total}</td><td className="p-3">As recorded on each access-check date; access can change.</td></tr>)}
            <tr className="border-t border-white/10"><th className="p-3 font-normal">Dataset-specific license documented</th><td className="p-3">{stats.licenseDocumented} / {stats.total}</td><td className="p-3">{stats.licenseUnknown} unknown; a paper or code license does not fill this field.</td></tr>
            <tr className="border-t border-white/10"><th className="p-3 font-normal">Split files listed</th><td className="p-3">{stats.splitFilesListed} / {stats.total}</td><td className="p-3">Listing only; split membership and leakage not checked.</td></tr>
            <tr className="border-t border-white/10"><th className="p-3 font-normal">Split tools / protocol described</th><td className="p-3">{stats.splitProtocolDescribed} / {stats.total}</td><td className="p-3">Distinct from inspecting released splits; {stats.splitUnknown} records remain unknown.</td></tr>
          </tbody>
        </table>
      </div>
      <p className="mt-5 text-soft">{stats.manifestInspected} directory records include a pinned revision. Two UniVTAC records share one repository. Start by checking the release, reuse terms, units and split boundaries for the task you plan to run.</p>
      <section id="prism-file-check" aria-labelledby="prism-check-heading" className="mt-8 scroll-mt-24 border-t border-white/10 pt-7">
        <p className="eyebrow">PRISM · File listing checked 30 December 2026</p>
        <h3 className="mt-3 text-2xl font-semibold" id="prism-check-heading">Do 154 camera sets match 154 robot files?</h3>
        <div className="mt-4 max-w-4xl space-y-4 leading-relaxed text-soft">
          <p>In the <code>sorting</code> folder, <strong className="text-white">153 timestamps match</strong> between four camera views and a robot file.
            One camera set has no robot file with the same timestamp. One robot file has no matching camera set. Pairing files by row number would hide both exceptions.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-white/15 p-4">
              <h4 className="font-semibold text-white">Camera names only</h4>
              <p className="mt-2 font-mono text-sm text-accent">2025-04-16_15-07-01</p>
              <p className="mt-2 text-sm">Left, middle, right and top AVI paths share this stamp. No PKL name in this folder matches it.</p>
            </div>
            <div className="rounded-lg border border-white/15 p-4">
              <h4 className="font-semibold text-white">Robot filename only</h4>
              <p className="mt-2 font-mono text-sm text-accent">2025-04-03_15-07-04</p>
              <p className="mt-2 text-sm">This PKL path has no exact AVI match here. Keep it separate until a session log explains the difference.</p>
            </div>
          </div>
          <p>We read four pages of the <a href="https://modelscope.cn/datasets/Turboyuuuu/PRISM" className="underline">ModelScope repository</a> at revision <code>b5bf9f7</code>.
            The tree lists 1,682 files. Of these, 1,320 are AVI and 360 are PKL. The other two are repository files. Directory entries and viewer rows cannot be used to count complete episodes.</p>
          <p>The 1,680 AVI and PKL paths carry 1,586 distinct SHA-256 values in the listing. All 89 repeated values occur across top-level folders.
            Group these matches before splitting by session. We did not download the recordings, recalculate hashes or test a training split.
            Filenames alone cannot establish data loss, frame alignment or tactile coverage.</p>
          <p>The <a className="underline" href="https://modelscope.cn/api/v1/datasets/Turboyuuuu/PRISM">dataset metadata</a> lists Apache License 2.0. Check file-specific terms before reuse.
            See <Link className="underline" href="/research/prism-contact-rich-industrial-skill-dataset-2026">which signals the paper reports</Link>.</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-accent underline underline-offset-4">
          <a href="/releases/datasets/v2026.12.30/prism-manifest.csv" download>File paths, byte sizes and published hashes (CSV)</a>
          <a href="/releases/datasets/v2026.12.30/prism-reproduction.zip" download>Recount offline with Python (ZIP)</a>
          <a href="/releases/datasets/v2026.12.30/results.json">Counts by folder (JSON)</a>
        </div>
      </section>
      <section id="clamp-file-check" aria-labelledby="clamp-check-heading" className="mt-8 scroll-mt-24 border-t border-white/10 pt-7">
        <p className="eyebrow">RoboSkin file checks · 19 December 2026</p>
        <h3 id="clamp-check-heading" className="mt-3 text-2xl font-semibold">Do all 20 CLAMP device ZIPs contain recordings?</h3>
        <div className="mt-4 max-w-4xl space-y-4 text-soft">
          <p>No. Five archives contain only an empty directory each. The <a className="underline" href="https://dataverse.harvard.edu/api/datasets/13302005/versions/1.0">Harvard Dataverse v1.0 manifest</a> lists 30 files under CC BY 4.0, including 20 device ZIPs. We opened the five smallest, each 182 bytes, for devices 10, 13, 16, 18 and 19. We did not open the other 15. Check for actual recordings before counting devices or planning a split by device.</p>
          <p>We also inspected the headers in <code>franka_hand_filtered.npz</code>. All 11 arrays declare object dtype. The shape of <code>dataset.npy</code> is (126, 9, 491). You can read these headers without enabling pickle or loading the values. All six downloads matched the provider’s sizes and MD5 checksums.</p>
          <p><a className="underline" href="/resources/check-clamp-release.py" download>Download the CLAMP check (Python)</a> and run <code className="break-words">python check-clamp-release.py</code> with Python 3.10+ and NumPy. The script fetches about 5 MB from Harvard Dataverse. See the <a className="underline" href="#dataset-clamp">CLAMP record and original sources</a> for paper totals and license details.</p>
        </div>
      </section>
      <section id="dataset-audit-20261212" aria-labelledby="dataset-study-heading" className="mt-8 scroll-mt-24 border-y border-white/10 py-7">
        <p className="eyebrow">RoboSkin file checks · 12 December 2026</p>
        <h3 id="dataset-study-heading" className="mt-3 text-2xl font-semibold">What can go wrong when you split a tactile dataset?</h3>
        <div className="mt-4 max-w-4xl space-y-4 text-soft">
          <p><a className="underline" href="#dataset-bench2dex">Bench2Dex</a> lists 5,900 episode paths with 4,400 distinct file hashes. Across 100 simulated 80/20 splits by path, a median of 39.70% of test paths shared a SHA-256 with a training file. Grouping by hash prevented exact matches in every run. This checks our hypothetical splits only. Similar trajectories can still have different hashes.</p>
          <p><a className="underline" href="#dataset-t-rex">T-Rex</a> stores multiple episodes in one video. We decoded 78,958 frames from the smallest right-pinky deformation file. Its longest stretch of zero-valued luma crossed 14 episodes. Join the episode index before interpreting a run of zeros. The values alone cannot establish whether contact occurred.</p>
          <p><a className="underline" href="#romi-2k-active-perception">ROMA Bench</a> has 2,100 questions but only 1,587 distinct <code>id</code> values in this release. Use <code>(level, id)</code> to keep all 2,100 records distinct.</p>
        </div>
        <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm text-accent underline underline-offset-4">
          <a href="/releases/datasets/v2026.12.12/file-checks.pdf">Read the four-page study (PDF)</a>
          <a href="/releases/datasets/v2026.12.12/replication.zip" download>Reproduce the checks (Python, CSV and JSON)</a>
          <a href="/releases/datasets/v2026.12.12/splits.csv" download>Inspect all 200 split results (CSV)</a>
          <a href="/releases/datasets/v2026.12.12/trex-episodes.csv" download>Inspect 63 episode ranges (CSV)</a>
        </div>
      </section>
      <div className="mt-5 flex flex-wrap gap-5 text-sm underline">
        <Link href="/research/state-of-robot-touch-2026">State of Robot Touch 2026 · annual data review</Link>
        <a href="/datasets.json">Download audit records and counts (JSON)</a>
        <a href={`/releases/datasets/${datasetAudit.version}.json`}>Preserved audit snapshot</a>
        <Link href="/research-index">Compare the research methods</Link>
        <Link href="/guides/ros2-tactile-sensing">Design a record-and-replay check in ROS 2</Link>
      </div>
      <details className="mt-6 border border-white/10 p-5"><summary className="cursor-pointer font-semibold">Specific evidence still to verify</summary>
        <ul className="mt-4 space-y-3 text-sm text-soft">{entries.filter(entry => {
          const e = getDatasetEvidence(entry); return e.licenseStatus === 'unknown' || e.splitStatus === 'unknown';
        }).map(entry => { const e = getDatasetEvidence(entry); return <li key={entry.id}><a className="underline" href={`#dataset-${entry.id}`}>{entry.name}</a>: {e.licenseStatus === 'unknown' ? 'dataset-file terms; ' : ''}{e.splitStatus === 'unknown' ? 'train/test split evidence; ' : ''}payload completeness and reproduction remain unchecked.</li>; })}</ul>
      </details>
      <div id="dataset-changelog" className="mt-8 scroll-mt-24">
        <h3 className="text-xl font-semibold">Directory change log</h3>
        <p className="mt-3 text-sm text-soft"><time>2026-12-30</time> — Checked the PRISM file list and license field. <a className="underline" href="#prism-file-check">Compare timestamps</a> or see the <a className="underline" href="/releases/datasets/v2026.12.19.json">previous audit snapshot</a>.</p>
        <p className="mt-3 text-sm text-soft"><time>2026-12-19</time> — Verified the CLAMP release license and file listing. <a className="underline" href="#clamp-file-check">Inspect the five empty device archives and NPZ headers</a> or see the <a className="underline" href="/releases/datasets/v2026.12.12.json">previous audit snapshot</a>.</p>
        <p className="mt-3 text-sm text-soft"><time>2026-12-12</time> — Checked sample files in Bench2Dex and T-Rex, replaced an unavailable ROMA revision and separated its public evaluation questions from the pending training release. Verified that the Daimon-Infinity API listing omits files. <a className="underline" href="/releases/datasets/v2026.12.01.json">Previous audit snapshot</a>.</p>
        <p className="mt-3 text-sm text-soft"><time>2026-12-01</time> — Recorded the Bench2Dex card’s Apache-2.0 label and the pinned public file listing. File-level rights and payload integrity remain unverified. <a className="underline" href="/releases/datasets/v2026.11.17.json">Previous audit snapshot</a>.</p>
        <p className="mt-3 text-sm text-soft"><time>2026-11-15</time> — Added the upstream TVL folder-swap correction notice and a pinned TVL-revise download route. Inspected the public file manifest and card; dataset-file terms, archive contents and image-pair alignment remain unverified. <a className="underline" href="/releases/datasets/v2026.11.08.json">Previous audit snapshot</a>.</p>
        <p className="mt-3 text-sm text-soft"><time>2026-10-15</time> — Added intended-use and limitation guidance to comparison and exports, with format, download route and verification boundary in the three-record comparison. This edition reuses the dated source/access evidence; no new file download or research reproduction is claimed. <a className="underline" href="/releases/datasets/v2026.10.12.json">Previous audit snapshot</a>.</p>
        <p className="mt-3 text-sm text-soft"><time>2026-10-12</time> — Added ROMI-2K for active perception. The official card still says Coming soon; complete dataset files and dataset-specific reuse terms remain unverified. Preserved the source discrepancy and separated handheld optical touch from tabletop force/torque. Older records retain their own check dates.</p>
        <p className="mt-3 text-sm text-soft"><time>2026-09-18</time> — Added Bench2Dex simulation demonstrations with a pinned public manifest, separate license fields and original authors. STAR remains a paper-linked candidate outside the catalog count and Dataset schema. Published a new audit snapshot; older records retain their own verification dates.</p>
        <p className="mt-3 text-sm text-soft"><time>2026-09-13</time> — Added separate access evidence, provider revisions, public-manifest scale, dataset-file license status and split evidence to existing records, with computable counts and JSON export. <a className="underline" href="/releases/datasets/v2026.09.13.json">Original audit snapshot</a>.</p>
      </div>
    </section>
  );
}
