'use client';

import Link from 'next/link';
import useRecordLinks from '@/components/useRecordLinks';
import { usePathname } from 'next/navigation';
import { type ReactNode, useMemo, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import { buildDatasetCitation, buildDatasetCsv, buildOriginalDatasetReference, matchesDatasetQuery, datasetSensorLabel } from '@/lib/dataset-tools.mjs';
import { accessLabels, getDatasetEvidence } from '@/lib/dataset-evidence.mjs';
import { getDatasetSelection } from '@/lib/dataset-selection.mjs';
import type { RoboticsDatasetEntry } from '@/lib/robotics-datasets';

type TactileDatasetExplorerProps = {
  entries: RoboticsDatasetEntry[];
  eyebrow?: string;
  heading?: string;
  description?: string;
  useCases?: { label: string; ids: string[] }[];
};

function unique(values: string[]) {
  return [...new Set(values)].sort((left, right) => left.localeCompare(right));
}

function licenseLinkLabel(url: string) {
  if (url.startsWith('https://huggingface.co/datasets/')) return 'Dataset card';
  if (url.startsWith('https://modelscope.cn/datasets/')) return 'Dataset page';
  if (url.startsWith('https://creativecommons.org/licenses/') ||
      url.startsWith('https://opensource.org/license/') ||
      url.startsWith('https://www.apache.org/licenses/')) return 'License text';
  return 'License source';
}

function DatasetLicense({ evidence }: { evidence: ReturnType<typeof getDatasetEvidence> }) {
  const { dataLicense, dataLicenseUrl, licenseStatus } = evidence;
  if (licenseStatus !== 'documented' || !dataLicenseUrl) return <>{dataLicense}</>;

  return (
    <>
      {dataLicense}{' '}
      <a href={dataLicenseUrl} target="_blank" rel="noreferrer" className="text-[#ffd5c5] underline hover:text-white">
        {licenseLinkLabel(dataLicenseUrl)} ↗
      </a>
    </>
  );
}

const comparisonFields: [string, (entry: RoboticsDatasetEntry) => ReactNode][] = [
  ['Collection setup', (entry) => `${entry.robot.join('; ')} / ${entry.sensor.join('; ')}`],
  ['Signals and tasks', (entry) => `${entry.modalities.join('; ')}. ${entry.tasks.join('; ')}`],
  ['Data format', (entry) => getDatasetEvidence(entry).formatDetails],
  ['Access', (entry) => entry.availability],
  ['Download entry', (entry) => entry.datasetUrl ?
    <a href={entry.datasetUrl} target="_blank" rel="noreferrer">Provider download / access route ↗</a> :
    <>No separate dataset download verified. <a href={entry.projectUrl ?? entry.paperUrl} target="_blank" rel="noreferrer">Check official source ↗</a></>],
  ['Dataset-file license', (entry) => <DatasetLicense evidence={getDatasetEvidence(entry)} />],
  ['Intended use — editorial guidance', (entry) => getDatasetSelection(entry).intendedUse],
  ['Use limitations — editorial guidance', (entry) => getDatasetSelection(entry).useLimitations],
  ['Train / test split', (entry) => getDatasetEvidence(entry).splitDetails],
  ['Verification boundary', (entry) => getDatasetEvidence(entry).verificationScope],
  ['Access checked / revision', (entry) => {
    const evidence = getDatasetEvidence(entry);
    return `${evidence.accessCheckedAt} / ${evidence.revision ?? 'No pinned artifact revision verified'}`;
  }],
  ['Primary paper', (entry) => <><a href={entry.paperUrl} target="_blank" rel="noreferrer">Primary paper ↗</a><br />Source reviewed {entry.sourceReviewed}</>],
];

export default function TactileDatasetExplorer({
  entries,
  eyebrow = 'Structured dataset explorer',
  heading = 'Filter tactile robotics datasets',
  description = 'Every row separates reported facts from unavailable fields. “Not stated” means the reviewed primary source did not provide enough evidence to fill that field.',
  useCases,
}: TactileDatasetExplorerProps) {
  const pathname = usePathname();
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [useCase, setUseCase] = useState('All uses');
  const [comparisonOpen, setComparisonOpen] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [copyFallback, setCopyFallback] = useState('');
  const [sensor, setSensor] = useState('All sensors');
  const [robot, setRobot] = useState('All robots');
  const [task, setTask] = useState('All tasks');
  const [modality, setModality] = useState('All modalities');
  const [year, setYear] = useState('All years');

  const sensors = useMemo(() => unique(entries.flatMap((entry) => entry.sensor.map(datasetSensorLabel))), [entries]);
  const robots = useMemo(() => unique(entries.flatMap((entry) => entry.robot)), [entries]);
  const tasks = useMemo(() => unique(entries.flatMap((entry) => entry.tasks)), [entries]);
  const modalities = useMemo(() => unique(entries.flatMap((entry) => entry.modalities)), [entries]);
  const years = useMemo(() => unique(entries.map((entry) => String(entry.year))).reverse(), [entries]);
  const latestReview = entries.reduce(
    (latest, entry) => entry.sourceReviewed > latest ? entry.sourceReviewed : latest,
    '',
  );

  const activeUseCase = useCases?.find((item) => item.label === useCase);
  const selectedEntries = selectedIds.flatMap((id) => entries.filter((entry) => entry.id === id));
  const filteredEntries = entries.filter((entry) =>
    matchesDatasetQuery(entry, query)
    && (!activeUseCase || activeUseCase.ids.includes(entry.id))
    && (sensor === 'All sensors' || entry.sensor.some((label) => datasetSensorLabel(label) === sensor))
    && (robot === 'All robots' || entry.robot.includes(robot))
    && (task === 'All tasks' || entry.tasks.includes(task))
    && (modality === 'All modalities' || entry.modalities.includes(modality))
    && (year === 'All years' || String(entry.year) === year),
  );

  function clearFilters() {
    setQuery('');
    setUseCase('All uses');
    setSensor('All sensors');
    setRobot('All robots');
    setTask('All tasks');
    setModality('All modalities');
    setYear('All years');
  }

  useRecordLinks('dataset-', entries, clearFilters);

  function resetFilters() {
    clearFilters();
    searchRef.current?.focus();
    track('Dataset Filter', { path: pathname, filter: 'reset', value: 'all' });
  }

  function toggleCompare(id: string) {
    const removing = selectedIds.includes(id);
    if (!removing && selectedIds.length >= 3) return;
    if (!removing || selectedIds.length === 1) setComparisonOpen(false);
    setSelectedIds((current) => removing ? current.filter((item) => item !== id) : [...current, id]);
    track('Dataset Compare', { path: pathname, dataset: id, action: removing ? 'remove' : 'add' });
  }

  function exportCsv(rows: RoboticsDatasetEntry[], scope: 'results' | 'comparison') {
    const url = URL.createObjectURL(new Blob([buildDatasetCsv(rows, pathname)], { type: 'text/csv;charset=utf-8;' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `roboskin-${pathname.slice(1)}-${scope}.csv`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setFeedback(`CSV prepared for ${rows.length} datasets. It contains directory records, not the underlying research data.`);
    track('Dataset CSV Requested', { path: pathname, scope, record_count: rows.length });
  }

  async function copyCitation(entry: RoboticsDatasetEntry, original = false) {
    const text = original ? buildOriginalDatasetReference(entry) : buildDatasetCitation(entry, pathname);
    try {
      await navigator.clipboard.writeText(text);
      setCopyFallback('');
      setFeedback(`${original ? 'Original-source reference' : 'Directory citation'} copied for ${entry.name}.`);
      track('Dataset Citation Copy', { path: pathname, dataset: entry.id, citation_type: original ? 'original-source' : 'directory' });
    } catch {
      setCopyFallback(text);
      setFeedback('Clipboard access is unavailable. Select and copy the citation below.');
    }
  }

  const filters = [
    { label: 'Sensor', value: sensor, setter: setSensor, all: 'All sensors', options: sensors },
    { label: 'Robot / collection platform', value: robot, setter: setRobot, all: 'All robots', options: robots },
    { label: 'Task', value: task, setter: setTask, all: 'All tasks', options: tasks },
    { label: 'Modality', value: modality, setter: setModality, all: 'All modalities', options: modalities },
    { label: 'Year', value: year, setter: setYear, all: 'All years', options: years },
  ];

  return (
    <section id="dataset-explorer" className="research-data-explorer record-library scroll-mt-24 pb-14 md:pb-20" aria-labelledby="dataset-explorer-heading">
      <div className="container-shell">
        <p className="eyebrow">{eyebrow}</p>
        <div className="directory-heading">
          <div>
            <h2 id="dataset-explorer-heading" className="text-3xl font-bold text-white md:text-4xl">{heading}</h2>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#c8d1de]">
              {description}
            </p>
          </div>
          <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#8e98a8] lg:text-right">
            Latest record review: {latestReview} / {entries.length} records
          </p>
        </div>

        <noscript><p>All records are listed below. Open Details for sources and file checks. Enable JavaScript to filter, compare or export a selection.</p></noscript>
        <div className="dataset-search">
          <label data-client-control="" className="grid gap-2 text-sm font-semibold text-white">
            Search datasets
            <input ref={searchRef} type="search" value={query} placeholder="Try DIGIT, material, or EgoTouch"
              onChange={(event) => setQuery(event.target.value)}
              onBlur={() => { if (query.trim()) track('Dataset Search', { path: pathname, result_count: filteredEntries.length }); }}
              className="min-h-11 w-full rounded-md border border-white/10 bg-[#020408] px-3 text-base text-white" />
          </label>
          <a href="/resources/tactile-dataset-selection-checklist.csv" download className="btn-secondary text-center">Download selection checklist</a>
          {useCases?.length ? (
            <label data-client-control="" className="dataset-use">
              Start with a research use
              <select value={useCase} onChange={(event) => {
                setUseCase(event.target.value);
                track('Dataset Filter', { path: pathname, filter: 'use', value: event.target.value });
              }} className="min-h-11 rounded-md border border-white/10 bg-[#020408] px-3 text-sm text-white">
                <option>All uses</option>
                {useCases.map((item) => <option key={item.label}>{item.label}</option>)}
              </select>
              <span className="text-xs font-normal leading-relaxed text-[#8e98a8]">These starting points reflect the recorded collection setup and tasks, not a ranking or a guarantee of hardware compatibility.</span>
            </label>
          ) : null}
        </div>

        <div data-client-control="" className="directory-filters">
          {filters.map((filter) => (
            <label key={filter.label} className="grid min-w-0 gap-2 text-xs font-semibold uppercase tracking-[0.1em] text-[#8e98a8]">
              {filter.label}
              <select
                value={filter.value}
                onChange={(event) => {
                  filter.setter(event.target.value);
                  track('Dataset Filter', { path: pathname, filter: filter.label, value: event.target.value.slice(0, 200) });
                }}
                className="min-h-11 w-full min-w-0 rounded-md border border-white/10 bg-[#020408] px-3 text-sm normal-case tracking-normal text-white"
              >
                <option>{filter.all}</option>
                {filter.options.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
          ))}
          <button type="button" onClick={resetFilters} className="btn-secondary min-h-11 self-end">Reset filters</button>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs uppercase text-[#8e98a8]" aria-live="polite">
            Showing {filteredEntries.length} of {entries.length} datasets
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {selectedEntries.length > 0 && <>
              <button type="button" onClick={() => {
                setComparisonOpen(false);
                setSelectedIds([]);
                track('Dataset Compare', { path: pathname, action: 'clear' });
              }} className="min-h-11 text-sm text-accent underline">Clear selection</button>
              <button type="button" onClick={() => exportCsv(selectedEntries, 'comparison')} className="btn-primary">Export comparison</button>
            </>}
            <button data-client-control="" type="button" disabled={!filteredEntries.length} onClick={() => exportCsv(filteredEntries, 'results')}
              className="btn-secondary disabled:cursor-not-allowed disabled:opacity-40">Export results as CSV</button>
          </div>
        </div>
        <p data-client-control="" className="mt-3 text-xs leading-relaxed text-[#8e98a8]">Select up to three records to compare sensors, tasks, file format, dataset license, download route, intended use and limitations. Your selection stays when filters change. Exports preserve evidence notes; they do not redistribute dataset files.</p>
        <p role="status" className="mt-3 text-sm text-[#ffd5c5]">{feedback}</p>
        {copyFallback ? <label className="mt-3 grid gap-2 text-sm text-white">Citation to copy
          <textarea readOnly value={copyFallback} rows={5} onFocus={(event) => event.target.select()}
            className="w-full rounded-md border border-white/10 bg-[#020408] p-3 text-sm" />
        </label> : null}

        {selectedEntries.length > 0 && <>
          <section id="dataset-comparison" hidden={!comparisonOpen} aria-labelledby="dataset-comparison-heading">
            <div className="comparison-header">
              <h3 id="dataset-comparison-heading" tabIndex={-1}>Your comparison ({selectedEntries.length}/3)</h3>
              <button type="button" onClick={() => {
                setComparisonOpen(false);
                document.getElementById('comparison-toggle')?.focus();
              }}>Back to results ↓</button>
            </div>
            <table className="comparison-table" role="table" aria-label="Selected dataset comparison">
              <thead role="rowgroup">
                <tr role="row">
                  <th scope="col" role="columnheader">Dataset</th>
                  {selectedEntries.map((entry) => (
                    <th key={entry.id} scope="col" role="columnheader">
                      {entry.name}
                      <button type="button" onClick={() => toggleCompare(entry.id)} aria-label={`Remove ${entry.name} from comparison`}>Remove</button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody role="rowgroup">
                {comparisonFields.map(([label, value]) => (
                  <tr key={label} role="row">
                    <th role="rowheader" scope="row">{label}</th>
                    {selectedEntries.map((entry) => (
                      <td key={entry.id} role="cell">
                        <strong aria-hidden="true">{entry.name}</strong>
                        {value(entry)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <div className="record-jump">
            <span aria-live="polite">{selectedEntries.length} of 3 selected</span>
            <button type="button" id="comparison-toggle" aria-expanded={comparisonOpen} aria-controls="dataset-comparison"
              onClick={() => {
                setComparisonOpen(!comparisonOpen);
                if (!comparisonOpen) requestAnimationFrame(() => {
                  const heading = document.getElementById('dataset-comparison-heading');
                  heading?.focus({ preventScroll: true });
                  heading?.scrollIntoView({ block: 'start' });
                });
              }}>{comparisonOpen ? 'Hide comparison' : 'View comparison ↑'}</button>
          </div>
        </>}
        <div className="record-list" role="region" aria-label="Dataset results table">
          <table className="record-table">
            <thead className="sr-only">
              <tr>
                {['Dataset', 'Institution / year', 'Robot / sensor', 'Modalities / scale', 'Tasks / objects', 'Format / license', 'Primary links'].map((label) => (
                  <th key={label} scope="col" className="border-b border-white/10 px-4 py-3 font-semibold">{label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filteredEntries.map((entry) => { const evidence = getDatasetEvidence(entry); return (
                <tr id={`dataset-${entry.id}`} key={entry.id} className="scroll-mt-24 align-top text-[#c8d1de]">
                  <th scope="row">
                    <div className="record-name">
                      <a href={`${pathname}#dataset-${entry.id}`} className="block text-base font-semibold text-white hover:text-[#ffd5c5]">{entry.name}</a>
                      <span>{entry.year} · {entry.modalities.join(', ')}</span>
                    </div>
                    <span className="record-access">{accessLabels[evidence.access]}</span>
                    <label data-client-control="" className="record-select">
                      <input type="checkbox" checked={selectedIds.includes(entry.id)}
                        disabled={selectedIds.length >= 3 && !selectedIds.includes(entry.id)}
                        onChange={() => toggleCompare(entry.id)} aria-label={`Compare ${entry.name}`}
                        className="h-4 w-4" /> Compare
                    </label>
                    <details className="record-more">
                      <summary aria-label={`Details for ${entry.name}`}>Details</summary>
                      <div className="record-notes">
                        <button data-client-control="" type="button" onClick={() => copyCitation(entry)} className="mt-3 text-xs font-normal text-[#ffd5c5] underline" aria-label={`Copy citation for ${entry.name}`}>Copy directory citation</button>
                        <button data-client-control="" type="button" onClick={() => copyCitation(entry, true)} className="mt-3 block text-xs font-normal text-[#ffd5c5] underline" aria-label={`Copy original source for ${entry.name}`}>Copy original-source reference</button>
                        <span className="mt-3 block text-xs font-normal">Use the authors’ citation instructions on the primary paper or project page.</span>
                        <span className="mt-2 block text-xs font-normal">Access checked {evidence.accessCheckedAt}</span>
                        <span className="mt-3 block text-xs leading-relaxed text-[#8e98a8]">{entry.availability}</span>
                        <span className="mt-2 block font-mono text-[11px] uppercase text-[#8e98a8]">Reviewed {entry.sourceReviewed}</span>
                      </div>
                    </details>
                  </th>
                  <td data-label="Institution / year">{entry.institution.join('; ')}<br /><span className="mt-2 block font-mono text-xs text-white">{entry.year}</span>
                    {entry.authors?.length ? <p className="mt-3"><strong className="text-white">Original authors:</strong> {entry.authors.join('; ')}</p> : null}
                    {entry.firstPublished ? <p className="mt-3">First submitted {entry.firstPublished}</p> : null}
                    {entry.paperVersion ? <p className="mt-2">{entry.paperVersion}</p> : null}
                    {entry.dataOrigin ? <p className="mt-2"><strong className="text-white">Data origin:</strong> {entry.dataOrigin}</p> : null}
                  </td>
                  <td data-label="Robot / sensor"><strong className="text-white">Robot:</strong> {entry.robot.join('; ')}<br /><strong className="mt-3 inline-block text-white">Sensor:</strong> {entry.sensor.join('; ')}</td>
                  <td data-label="Modalities / scale">{entry.modalities.join('; ')}<br /><strong className="mt-3 inline-block text-white">Reported / previously documented scale:</strong> {entry.sampleCount}
                    <p className="mt-3"><strong className="text-white">Public-file audit:</strong> {evidence.publicFileScale}</p>
                    <p className="mt-3"><strong className="text-white">Independent check:</strong> {evidence.verificationScope}</p></td>
                  <td data-label="Tasks / objects">{entry.tasks.join('; ')}<br /><strong className="mt-3 inline-block text-white">Objects:</strong> {entry.objectCategories}
                    <p className="mt-3"><strong className="text-white">Use limitations (editorial):</strong> {getDatasetSelection(entry).useLimitations}</p>
                    {entry.generalization ? <p className="mt-3"><strong className="text-white">Generalization:</strong> {entry.generalization}</p> : null}
                  </td>
                  <td data-label="Format / license">{evidence.formatDetails}<br /><strong className="mt-3 inline-block text-white">Dataset-file license:</strong> <DatasetLicense evidence={evidence} />
                    {entry.license !== evidence.dataLicense ? <p className="mt-3"><strong className="text-white">Code / source terms:</strong> {entry.license}</p> : null}
                    {entry.codeLicense ? <p className="mt-3"><strong className="text-white">Code license:</strong> {entry.codeLicense}</p> : null}
                    {entry.assetLicense ? <p className="mt-3"><strong className="text-white">Asset license:</strong> {entry.assetLicense}</p> : null}
                    {entry.modelLicense ? <p className="mt-3"><strong className="text-white">Model license:</strong> {entry.modelLicense}</p> : null}
                    <p className="mt-3"><strong className="text-white">Train / test split:</strong> {evidence.splitDetails}</p></td>
                  <td data-label="Primary links">
                    <div className="grid gap-2">
                      {evidence.sources.map((url: string) => <a key={url} href={url} target="_blank" rel="noreferrer" className="font-semibold text-[#ffd5c5] hover:text-white">Access evidence ↗</a>)}
                      {entry.researchUrl ? <Link href={entry.researchUrl} className="font-semibold text-white hover:text-[#ffd5c5]">RoboSkin evidence review</Link> : null}
                      <a href={entry.paperUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#ffd5c5] hover:text-white">Paper ↗</a>
                      {entry.projectUrl ? <a href={entry.projectUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#ffd5c5] hover:text-white">Project ↗</a> : null}
                      {entry.datasetUrl ? <a href={entry.datasetUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#ffd5c5] hover:text-white">Dataset ↗</a> : null}
                      {entry.githubUrl ? <a href={entry.githubUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#ffd5c5] hover:text-white">GitHub ↗</a> : null}
                    </div>
                  </td>
                </tr>
              ); })}
              {filteredEntries.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-[#8e98a8]">No datasets match these filters. <button type="button" onClick={resetFilters} className="ml-2 text-white underline">Clear filters and search again</button></td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
        <div className="mt-6 flex flex-wrap gap-5 text-sm text-[#ffd5c5]">
          <a href="/rss" className="underline">Follow research updates via RSS</a>
          <Link href="/contact?requestType=research" className="underline">Suggest a source or correction</Link>
        </div>
        {pathname === '/datasets' ? <div className="mt-5 flex flex-wrap gap-5 text-sm underline"><a href="#availability-analysis">Read the availability analysis</a><a href="#dataset-changelog">What changed in this directory</a><a href="/datasets.json">Open full audit JSON</a></div> : null}
        {pathname === '/datasets' ? <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-[#c8d1de]" aria-label="Follow or discuss dataset research"><a className="underline" href="#newsletter">Free newsletter / signup status</a><a className="underline" href="/reports/tactile-ai-robot-skin-landscape-2026">Free sample report</a><a className="underline" href="/research-services#inquiry">Discuss a dataset research question</a></p> : null}
      </div>
    </section>
  );
}
