import Link from 'next/link';
import type { ReactNode } from 'react';
import { tactileSensorEntries } from '@/lib/tactile-sensors';
import { tactileDatasetEntries } from '@/lib/tactile-datasets';
import { accessLabels, datasetAudit, getDatasetEvidence, hasManifestAndTerms } from '@/lib/dataset-evidence.mjs';
import { tactileBenchmarkEntries } from '@/lib/tactile-benchmarks';
import { robotAiModelEntries } from '@/lib/robot-ai-models';
import { vlaCatalog } from '@/lib/vla-catalog';
import { getSensorSpecifications } from '@/content/sensor-specifications';

function Table({ headers, children, label }: { headers: string[]; children: ReactNode; label: string }) {
  return <div className="signal-panel mt-4 overflow-x-auto p-0" tabIndex={0} role="region" aria-label={label}>
    <table className="w-full min-w-[720px] border-collapse text-left text-sm">
      <caption className="p-4 text-left text-sm text-[#c8d1de]">{label}</caption>
      <thead><tr>{headers.map(header => <th scope="col" key={header} className="border-b border-white/10 px-4 py-3 font-semibold">{header}</th>)}</tr></thead>
      <tbody>{children}</tbody>
    </table>
  </div>;
}

function Cells({ cells }: { cells: ReactNode[] }) {
  return <>{cells.map((cell, index) => index === 0
    ? <th key={index} scope="row" className="border-b border-white/10 px-4 py-4 align-top font-semibold">{cell}</th>
    : <td key={index} className="border-b border-white/10 px-4 py-4 align-top text-[#c8d1de]">{cell}</td>)}</>;
}

export function SensorComparisonTable({ detailLinks }: { detailLinks: Record<string, string> }) {
  return <section id="sensor-specifications" className="container-shell scroll-mt-28 pb-12" aria-labelledby="sensor-specifications-heading">
    <h2 id="sensor-specifications-heading" className="text-2xl font-semibold">Which tactile sensor fits the task?</h2>
    <p className="mt-3 max-w-4xl leading-relaxed text-soft">
      For a parallel gripper, <Link className="text-accent underline" href="/applications/robot-gripper-tactile-sensor#gripper-signal-choice">compare pressure and vibration against a response deadline</Link>.
      {' '}For fingertip slip, <Link className="text-accent underline" href="/sensors/digit#section-choosing-between-digit-gelsight-mini-and-reskin">compare DIGIT, GelSight Mini and ReSkin</Link> using the same reference motion.
      {' '}For a whole hand, <a href="#task-selector" className="text-accent underline">choose full-hand coverage</a> to check blind spots and wiring.
    </p>
    <p className="mt-4 max-w-4xl text-sm text-soft">Need both normal force and shear? Check the local axes and calibration of each sensing point, then measure the readout rate with every finger connected. The <Link className="underline" href="/sensors/xela-uskin#section-hand-configurations-positions-versus-measurement-items">uSkin hand comparison</Link> separates sensing locations from the number of reported channels.</p>
    <p className="mt-4 max-w-4xl text-sm text-soft">Rates refer to specific signals and configurations. “Not published” means we could not establish the value from the sources reviewed for this table. Spatial resolution, force resolution, taxel count and image resolution measure different things.</p>
    <Table headers={['Sensor', 'Type and reported rate', 'Spatial resolution', 'Force range', 'Interface', 'Source']} label="Sensor specifications with primary sources">
      {tactileSensorEntries.map(entry => { const spec = getSensorSpecifications(entry.id); return <tr key={entry.id}><Cells cells={[
        <Link key="sensor" href={detailLinks[entry.id] ?? `#sensor-${entry.id}`} className="text-[#ffd5c5] underline underline-offset-4 hover:text-white">{entry.name}</Link>,
        <div key="rate" className="min-w-44">{entry.principle}<p className="mt-2">{entry.reportedRate}</p></div>, spec.resolution, spec.force, spec.interface,
        <a key="source" href={entry.sourceUrl} className="underline">{entry.name} source ({entry.sourceReviewed})</a>,
      ]} /></tr>; })}
    </Table>
  </section>;
}

const catalogAliases: Record<string, string> = { 'openvla-7b': 'openvla', 'isaac-gr00t-n1': 'gr00t-n1', 'tau-touch-augmented-vla': 'tau' };
const releasedWeights = new Set(['openvla-7b', 'pi0', 'isaac-gr00t-n1', 't-rex']);
const unavailableWeights = new Set(['gemini-robotics-2', 'rt-2']);

export function VlaComparisonTable() {
  const models = robotAiModelEntries.filter(entry => entry.category === 'VLA');
  const catalogVlas = vlaCatalog.filter(entry => entry.role === 'VLA').length;
  return <section id="vla-comparison" className="container-shell pb-12" aria-labelledby="vla-comparison-heading">
    <h2 id="vla-comparison-heading" className="text-2xl font-semibold">VLA robotics model comparison</h2>
    <p className="mt-3 text-soft">
      This table covers {models.length} selected VLAs. The <Link href="/vla/models" className="text-accent underline">sortable catalog</Link> covers {vlaCatalog.length} records across {catalogVlas} VLAs and {vlaCatalog.length - catalogVlas} related architectures.
      {' '}<a href="#vla-start" className="text-accent underline">Explore VLA models and code</a>.
    </p>
    <section id="vla-project-files" aria-labelledby="vla-project-heading" className="my-6 scroll-mt-28 rounded-lg border border-white/15 p-5">
      <h3 id="vla-project-heading" className="text-xl font-semibold">Which VLA robotics project can I run with the available weights?</h3>
      <p className="mt-3 leading-relaxed text-soft">
        For a simulation project, start with OpenVLA on LIBERO-Spatial. For a tactile policy you can fine-tune,
        T-Rex publishes a midtraining checkpoint. VLA-Touch shares a controller for a separate base policy.
      </p>
      <dl className="mt-5 grid gap-6 text-sm leading-relaxed text-[#c8d1de] lg:grid-cols-3">
        <div>
          <dt className="font-semibold text-white">OpenVLA · simulation</dt>
          <dd className="mt-2">
            Use the <a className="text-accent underline" href="https://huggingface.co/openvla/openvla-7b-finetuned-libero-spatial">Spatial checkpoint</a> with
            the <a className="text-accent underline" href="#first-vla-project">one-trial-per-task command</a> below.
            The card lists MIT. The <a className="text-accent underline" href="https://github.com/openvla/openvla">authors flag Llama 2 terms</a> for
            the base model. Check both before redistributing a derivative. To inspect the gripper signal alone,
            use the <a className="text-accent underline" href="#openvla-action-decoder">browser decoder</a> without loading weights.
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-white">T-Rex · real robot with fingertip touch</dt>
          <dd className="mt-2">
            The <a className="text-accent underline" href="https://github.com/ZhuoyangLiu2005/T-Rex">training instructions</a> point to
            a <a className="text-accent underline" href="https://huggingface.co/miniFranka/T-Rex_midtrain_mecka23k_ucb100_vqvae_epoch6">midtraining checkpoint tagged MIT</a>.
            The <a className="text-accent underline" href="https://arxiv.org/html/2606.17055v1">paper</a> evaluates task-adapted policies on a
            Dexmate Vega-1 with two Sharpa Wave hands. Each of 12 tasks had 16 trials. Some rubrics award partial credit.
            Plan for task training and a check of the sensor and joint mapping.
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-white">VLA-Touch · real robot with a tactile controller</dt>
          <dd className="mt-2">
            The <a className="text-accent underline" href="https://github.com/jxbi1010/VLA-Touch">MIT code repository</a> links controller checkpoints
            and lists its modified RDT inference script as pending. We could not verify separate checkpoint terms.
            To reproduce the <a className="text-accent underline" href="https://arxiv.org/html/2507.17294v1">wiping experiment</a>,
            first check access to the base policy, its inference code and the tactile input pipeline.
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-xs leading-relaxed text-soft">RoboSkin checked the release files, model cards and papers on December 29, 2026. We did not run the policies. The hardware results come from the authors.</p>
    </section>
    <p className="mt-3 text-soft">Y means a documented input or released model checkpoint. N means the reviewed release explicitly lacks it. Not disclosed preserves unresolved evidence. Partial controller checkpoints do not establish a released full VLA policy. Open weights do not imply unrestricted licensing.</p>
    <Table headers={['Model', 'Params', 'Training data', 'Tactile input (Y/N)', 'Open weights (Y/N)', 'Source']} label="Eleven VLA models, training data and artifact availability">
      {models.map(entry => {
        const catalog = vlaCatalog.find(row => row.id === (catalogAliases[entry.id] ?? entry.id));
        const params = catalog?.parameterBillions ? catalog.parameters.text : 'Not disclosed';
        return <tr id={`model-${entry.id}`} key={entry.id}><Cells cells={[
          catalog ? <Link key="model" href={`/vla/models#${catalog.id}`} className="text-[#ffd5c5] underline underline-offset-4 hover:text-white">{entry.name}</Link> : entry.name, params, entry.trainingDataSummary,
          entry.tactileInput === 'yes' ? 'Y' : entry.tactileInput === 'no' ? 'N' : 'Not disclosed',
          releasedWeights.has(entry.id) ? 'Y' : unavailableWeights.has(entry.id) ? 'N' : 'Not disclosed',
          <span key="sources"><a href={entry.primarySources[0]?.url ?? entry.projectUrl} className="underline">{entry.name} primary source</a>{catalog?.parameterBillions ? <>; <a href={catalog.parameters.source} className="underline">parameter source</a></> : null}<br />Reviewed {entry.sourceReviewed}</span>,
        ]} /></tr>;
      })}
    </Table>
    <h3 className="mt-9 text-xl font-semibold">Related model roles, outside the VLA comparison</h3>
    <p className="mt-3 text-soft">These existing records describe other roles. They are excluded from the eleven VLA rows above; their entity definitions are kept here so the foundation-model directory can refer to one model record.</p>
    <dl className="mt-4 space-y-4">{robotAiModelEntries.filter(entry => entry.category !== 'VLA').map(entry => <div id={`model-${entry.id}`} key={entry.id}>
      <dt className="font-semibold">{entry.name}: {entry.category}</dt>
      <dd className="mt-2 text-soft">{entry.trainingDataSummary} {entry.evidenceLimitations} <a href={entry.projectUrl} className="underline">{entry.name} primary source</a>. Source reviewed {entry.sourceReviewed}.</dd>
    </div>)}</dl>
  </section>;
}

export function BenchmarkComparisonTable() {
  return <section id="benchmark-comparison" className="container-shell pb-12" aria-labelledby="benchmark-comparison-heading">
    <h2 id="benchmark-comparison-heading" className="text-2xl font-semibold">Tactile robotics benchmark protocols</h2>
    <p className="mt-3 text-soft">{tactileBenchmarkEntries.length} records retained. N below means cross-lab comparability is not established by our reviewed evidence. It does not mean a protocol cannot be reproduced. A public repository alone is insufficient to mark Y.</p>
    <Table headers={['Benchmark', 'Task suites', 'Metrics', 'Hardware requirements', 'Comparable across labs (Y/N)', 'Source']} label="Benchmark conditions and comparability limits">
      {tactileBenchmarkEntries.map(entry => <tr key={entry.id}><Cells cells={[
        entry.name, entry.tasks.join('; '), entry.metrics.join('; '), [...entry.sensors, ...entry.robots].join('; '),
        'N (not established)', <a key="source" href={entry.paperUrl} className="underline">{entry.name} protocol ({entry.sourceReviewed})</a>,
      ]} /></tr>)}
    </Table>
  </section>;
}

export function DatasetIndexes({ updated }: { updated: string }) {
  const licenseRows = [...tactileDatasetEntries].sort((a, b) =>
    Number(hasManifestAndTerms(b)) - Number(hasManifestAndTerms(a)) || a.license.localeCompare(b.license, 'en'));
  const withTerms = licenseRows.filter(hasManifestAndTerms).length;
  const summary = `This page indexes ${tactileDatasetEntries.length} records. Last updated: ${updated}. Individual source-review dates are retained.`;
  const sensorGroup = (entry: (typeof tactileDatasetEntries)[number]) => {
    const text = entry.sensor.join(' ');
    // A renderer may carry the physical product name. Check origin before brand.
    if (entry.dataOrigin === 'mixed') return 'Mixed observations';
    if (entry.dataOrigin === 'simulation' || /\bsimulat(?:ed|ion)\b/i.test(text)) return 'Simulated contact or tactile rendering';
    if (/gelsight|\bdigit\b|vision-based|optical|image-based tactile|visuo-?tactile|tactip|gelslim|vitai|gf225/i.test(text)) return 'Vision-based / optical';
    if (/magnetic|\bhall\b|reskin|uskin|anyskin/i.test(text)) return 'Magnetic';
    return 'Other or unspecified sensing';
  };
  const groups = [...new Set(tactileDatasetEntries.map(sensorGroup))].sort();
  return <div className="container-shell pb-12">
    <section id="dataset-file-checks" className="mb-10 scroll-mt-28" aria-labelledby="file-checks-heading">
      <h2 id="file-checks-heading" className="text-2xl font-semibold">Which tactile datasets have public files, code and documented terms?</h2>
      <p className="mt-3 max-w-4xl leading-relaxed text-soft">
        Three examples from the <a className="underline" href="#dataset-license-table">license table</a> illustrate different checks.
        The <Link className="underline" href="/research/state-of-robot-touch-2026">December 12 review</Link> counted 8 of 27 records with public file listings and documented data terms.
        Verifying CLAMP brought the <a className="underline" href="/releases/datasets/v2026.12.19.json">December 19 snapshot</a> to 9 of 27.
        The <a className="underline" href="#prism-file-check">PRISM directory check</a> brings the December 30 count to 10 of 27. Two UniVTAC records share one repository.
      </p>
      <dl className="mt-5 grid gap-6 text-sm leading-relaxed text-soft lg:grid-cols-3">
        <div className="border-t border-white/15 pt-4">
          <dt className="font-semibold text-white"><a className="underline" href="#dataset-clamp">CLAMP</a> for material recognition</dt>
          <dd className="mt-2"><a className="underline" href="https://doi.org/10.7910/DVN/HNS2Z4">Data under CC BY 4.0</a> · <a className="underline" href="https://github.com/empriselab/CLAMP/blob/9b23a9ffddaa628ee1bb99cefdbf728bf2d016bf/LICENSE">BSD-3-Clause code</a></dd>
          <dd className="mt-2">The five smallest device ZIPs contained only empty directories. We did not inspect the other 15. <a className="text-accent underline" href="#clamp-file-check">Check the archives with Python</a> before counting devices.</dd>
        </div>
        <div className="border-t border-white/15 pt-4">
          <dt className="font-semibold text-white"><a className="underline" href="#dataset-bench2dex">Bench2Dex</a> for simulated bimanual tasks</dt>
          <dd className="mt-2"><a className="underline" href="https://huggingface.co/datasets/Bench2Dex/teleopdata/blob/513a4600d09216596e7cfd885f6b05a27d204107/README.md">Apache-2.0 data card</a> · <a className="underline" href="https://github.com/Bench2Dex/Bench2Dex/blob/f96a8b2b4eb475483af66e9e03916b35bc43f1be/LICENSE">MIT code</a></dd>
          <dd className="mt-2">The 5,900 episode paths have 4,400 distinct file hashes. <Link className="text-accent underline" href="/research/bench2dex-visuo-tactile-bimanual-benchmark-2026#section-how-should-i-split-the-public-episodes">Reproduce the train/test overlap check</Link> before splitting by path.</dd>
        </div>
        <div className="border-t border-white/15 pt-4">
          <dt className="font-semibold text-white"><a className="underline" href="#dataset-t-rex">T-Rex</a> for fingertip video and robot actions</dt>
          <dd className="mt-2"><a className="underline" href="https://huggingface.co/datasets/zekaiwang/trex_dataset/blob/bf0eb24c4b8bdd95752b553f0fc50e46a22f1cc8/README.md">MIT data card</a> · <a className="underline" href="https://github.com/ZhuoyangLiu2005/T-Rex/blob/ba4047ce3e9f3d2013d60de600e136897e90ccb8/LICENSE">MIT code</a></dd>
          <dd className="mt-2">One right-pinky deformation video spans 63 episodes. <a className="text-accent underline" href="/releases/datasets/v2026.12.12/trex-episodes.csv" download>Inspect the episode boundaries (CSV)</a> before treating adjacent frames as one trial.</dd>
        </div>
      </dl>
      <p className="mt-5 max-w-4xl text-sm text-soft">Check individual files, third-party assets and model weights separately. These checks cover selected files and metadata. They do not establish training performance.</p>
    </section>
    <section id="human-tool-use" className="mb-10 max-w-4xl scroll-mt-28" aria-labelledby="human-tool-heading">
      <h2 id="human-tool-heading" className="text-2xl font-semibold">Which datasets record touch when people use tools?</h2>
      <p className="mt-3 leading-relaxed text-soft">
        Start with <a href="#dataset-egotouch" className="underline">EgoTouch</a> for pressure on a person’s hands.
        Choose <a href="#dataset-freetacman" className="underline">FreeTacMan</a> for a human-operated gripper with tactile cameras.
        These two setups measure contact at different surfaces.
      </p>
      <ul className="mt-4 list-disc space-y-3 pl-5 text-sm leading-relaxed text-soft">
        <li>The <a className="underline" href="https://arxiv.org/abs/2605.13083">EgoTouch paper</a> describes pressure gloves. All 5 folders in the <a className="underline" href="https://huggingface.co/datasets/zhouzhoujy/EgoTouch/tree/cfdbb0ac31cc2af4247943820aa250575e7e6637/Workbench/change_screwdriver_bit">screwdriver-bit task</a> list <code>jq_pressure.json</code>, <code>pressure_grids.npz</code> and both left and right videos. We could not verify a separate data license.</li>
        <li>The <a className="underline" href="https://arxiv.org/abs/2506.01941">FreeTacMan paper</a> describes a wearable gripper. All 117 numbered groups in its <a className="underline" href="https://huggingface.co/datasets/OpenDriveLab/FreeTacMan/tree/030316fb41d6fa1e58cccb4bbe0f6fddbb932671/Hammer">Hammer folder</a> list three camera files and a trajectory CSV. Check the camera mapping before using a stream as tactile input.</li>
      </ul>
      <p className="mt-4 text-sm leading-relaxed text-soft">
        <time dateTime="2026-12-20">December 20, 2026</time> · <a href="/resources/check-tool-use-files.py" download className="text-accent underline">Download the file check (Python)</a>.
        {' '}Run <code className="break-words">python check-tool-use-files.py</code> with Python 3.10+ and internet access. It reads two fixed public file lists.
        Our check confirms filenames only. Before training, decode a recording, align the timestamps and verify the reuse terms.
      </p>
    </section>
    <section id="datasets-by-sensor" className="scroll-mt-28" aria-labelledby="datasets-by-sensor-heading">
      <h2 id="datasets-by-sensor-heading" className="text-2xl font-semibold">Tactile dataset index by sensor type</h2><p className="mt-3 text-soft">{summary}</p>
      <p className="mt-3 text-soft">Simulated observations are grouped separately, even when a renderer uses a physical sensor’s name. Check each record for the signals available in your task and episode.</p>
      {groups.map(group => <div key={group} className="mt-6"><h3 className="text-xl font-semibold">{group}</h3><ul className="mt-3 space-y-3">{tactileDatasetEntries.filter(entry => sensorGroup(entry) === group).map(entry => <li key={entry.id}><Link href={`#dataset-${entry.id}`} className="underline">{entry.name} tactile dataset</Link>: {entry.sensor.join('; ')}. Source reviewed {entry.sourceReviewed}.</li>)}</ul></div>)}
    </section>
    <section id="datasets-by-task" className="mt-9 scroll-mt-28" aria-labelledby="datasets-by-task-heading">
      <h2 id="datasets-by-task-heading" className="text-2xl font-semibold">Tactile dataset index by task</h2><p className="mt-3 text-soft">{summary}</p>
      <p className="mt-3 text-soft">These groups match the stated task fields. They do not infer a slip or insertion label from a sensor name.</p>
      {(['grasping', 'slip', 'insertion'] as const).map(task => {
        const pattern = task === 'grasping' ? /grasp|grip/i : task === 'insertion' ? /insert|assembly/i : /slip/i;
        const entries = tactileDatasetEntries.filter(entry => pattern.test(entry.tasks.join(' ')));
        return <div key={task} className="mt-6"><h3 className="text-xl font-semibold">{task}</h3>{entries.length ? <ul className="mt-3 space-y-2">{entries.map(entry => <li key={entry.id}><Link href={`#dataset-${entry.id}`} className="underline">{entry.name} tactile dataset</Link>: {entry.tasks.join('; ')}.</li>)}</ul> : <p className="mt-3 text-soft">No record explicitly labels this task in the current index. Check the original release before assuming labels exist.</p>}</div>;
      })}
    </section>
    <section id="datasets-by-license" className="mt-9 scroll-mt-28" aria-labelledby="datasets-by-license-heading">
      <h2 id="datasets-by-license-heading" className="text-2xl font-semibold">Tactile dataset index by license</h2><p className="mt-3 text-soft">{summary}</p>
      <p className="mt-3 max-w-4xl text-soft">
        <strong className="text-white">{withTerms} of {licenseRows.length} records have both a public file listing and documented data terms.</strong>{' '}
        These appear first in the <a className="underline" href="#dataset-license-table">comparison table</a>.
        Two UniVTAC records share a repository. Check the terms for your intended use, including commercial work.
        You can reproduce this count from the <a className="underline" href={`/releases/datasets/${datasetAudit.version}.json`}>dated JSON snapshot</a> by selecting
        records with <code>access = public-files</code> and <code>licenseStatus = documented</code> under <code>evidence</code>.
      </p>
      <p className="mt-3 text-soft">Data, code and weights can have different terms. A repository license does not automatically cover a dataset. Unverified terms remain unresolved.</p>
      <aside className="mt-5 rounded-xl border border-white/10 p-5 text-sm leading-relaxed text-soft" aria-labelledby="simulation-reuse">
        <h3 id="simulation-reuse" className="text-lg font-semibold text-white">Can I use Bench2Dex to test a physical fingertip sensor?</h3>
        <p className="mt-2">Its maps describe simulated contact geometry. Use the demonstrations to inspect a bimanual task or an observation pipeline. To measure drift, shear error or slip timing, collect readings from the mounted sensor against a reference.</p>
        <p className="mt-2">For a reuse review, record the <a className="underline" href="https://huggingface.co/datasets/Bench2Dex/teleopdata/blob/513a4600d09216596e7cfd885f6b05a27d204107/README.md">Apache-2.0 dataset card at 513a460</a> separately from the <a className="underline" href="https://github.com/Bench2Dex/Bench2Dex/blob/f96a8b2b4eb475483af66e9e03916b35bc43f1be/LICENSE">MIT code license</a>. Check individual files, third-party assets and model weights before redistribution.</p>
        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-accent underline underline-offset-4">
          <Link href="/research/bench2dex-visuo-tactile-bimanual-benchmark-2026">Check the simulation protocol</Link>
          <Link href="/guides/tactile-sensor-calibration">Plan a physical calibration</Link>
        </div>
      </aside>
      <div id="dataset-license-table" className="scroll-mt-28">
        <Table headers={['Dataset', 'Dataset license and limits', 'Download / access source', 'Access checked']} label="Dataset reuse terms and primary access routes">
          {licenseRows.map(entry => {
            const evidence = getDatasetEvidence(entry);
            return <tr key={entry.id}><Cells cells={[
              <Link key="record" href={`#dataset-${entry.id}`} className="underline">{entry.name} tactile dataset</Link>, entry.license,
              <span key="source">{accessLabels[evidence.access]}. <a href={entry.datasetUrl ?? entry.projectUrl ?? entry.paperUrl} className="underline">{entry.name} access source</a></span>, evidence.accessCheckedAt,
            ]} /></tr>;
          })}
        </Table>
      </div>
    </section>
  </div>;
}
