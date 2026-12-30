import { readFile } from 'node:fs/promises';
import path from 'node:path';
import ProgrammingArticle from '@/components/ProgrammingArticle';
import EpisodeLookup from '@/components/EpisodeLookup';
import CodeBlock from '@/components/CodeBlock';
import { lerobotTutorial } from '@/content/engineering-pages';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';
import styles from './reports.module.css';

export const metadata = buildSeoTopicMetadata(lerobotTutorial);

function ValidationReports() {
  return (
    <section className={styles.reports} aria-label="LeRobot validation reports">
      <ul>
        <li>
          <a href="/tutorials/lerobot-public-sample/reference-verification.json" data-resource-entry="lerobot-start">Public episode · JSON</a>
          <p>445 rows and two cameras. The public episode has no tactile channel.</p>
        </li>
        <li>
          <a href="/tutorials/lerobot-validation/outputs/valid-report.json" data-resource-entry="lerobot-start">Synthetic pass · JSON</a>
          <p>8 frames, 0 errors. A false validity flag keeps one missing tactile value unknown.</p>
        </li>
        <li>
          <a href="/tutorials/lerobot-validation/outputs/invalid-report.json" data-resource-entry="lerobot-start">Synthetic fail · JSON</a>
          <p>8 frames, 17 diagnostics. Check the missing action, state length, repeated time and episode end.</p>
        </li>
      </ul>
      <div>
        <a href="#episode-lookup" data-resource-entry="lerobot-start">Locate any row across 102 episodes</a>
        <a href="#public-episode" data-resource-entry="lerobot-start">Inspect the public episode</a>
        <a href="#download" data-resource-entry="lerobot-start">Get the numeric checker</a>
        <a href="#run" data-resource-entry="lerobot-start">Reproduce both results</a>
        <a href="#local-check" data-resource-entry="lerobot-start">Check your own snapshot</a>
      </div>
    </section>
  );
}

export default async function LeRobotDatasetFormatPage() {
  const source = await readFile(path.join(process.cwd(), 'public/tutorials/lerobot-validation/check_dataset.py'), 'utf8');
  return <ProgrammingArticle page={lerobotTutorial} intro={<ValidationReports />} lookup={{ id: "episode-lookup", title: "Locate an episode and frame", content: <EpisodeLookup /> }}>
    <section id="complete-code" className="tutorial-section">
      <h2>Complete Python script</h2>
      <p>This is the same check_dataset.py supplied in the download. It reads small local Parquet snapshots and writes a separate JSON report.</p>
      <details className="tutorial-source"><summary>Read the complete checker ({source.split('\n').length} lines)</summary><CodeBlock label="check_dataset.py — complete source" language="python" value={source} /></details>
    </section>
  </ProgrammingArticle>;
}
