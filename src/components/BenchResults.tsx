'use client';

import { useState } from 'react';
import snapshot from '@/content/bench2dex-snapshot.json';
import styles from './BenchResults.module.css';

const { tasks, policies, channels, rollouts } = snapshot;
const profiles = ['Matched scene', 'Geometry changes', 'Visual context changes', 'Both change'];
const changed = tasks.reduce((total, task) => total + task.paper.reduce((n, counts, policy) =>
  n + counts.filter((count, channel) => count !== task.board[policy][channel]).length, 0), 0);
const comparisons = tasks.length * policies.length * channels.length;
const format = (n: number, total: number) => `${n.toLocaleString('en-US')} / ${total.toLocaleString('en-US')} (${(100 * n / total).toFixed(1)}%)`;

export default function BenchResults() {
  const [taskId, setTaskId] = useState('');
  const [channel, setChannel] = useState(3);
  const task = tasks.find(t => t.id === taskId);
  const group = task ? [task] : tasks;
  const total = rollouts * group.length;
  const count = (source: 'paper' | 'board', policy: number) =>
    group.reduce((sum, item) => sum + item[source][policy][channel], 0);

  return (
    <section id="bench2dex-results" className={styles.panel} aria-labelledby="bench-results-heading">
      <p className="eyebrow">Bench2Dex / Source comparison</p>
      <h2 id="bench-results-heading">Which Bench2Dex results should I cite?</h2>
      <p>For the September experiment, cite <a href={snapshot.paper}>Table 2 in the v1 paper</a>. For a leaderboard comparison, cite the exact <a href={snapshot.board}>results file at 6e4e5ef</a>. We matched each task, robot, policy and scene channel. The number of stable successes differed in <strong>{changed} of {comparisons} comparisons</strong>.</p>
      <p>For example, π0.5 on Citrus Plate Loading with a UR5 and RH5DG2 hand recorded 6 of 50 successes in the paper and 35 of 50 in the snapshot under None. Both use a matched scene. The files alone cannot explain the difference.</p>
      <div className={styles.controls} data-client-control="">
        <label>Task and robot
          <select value={taskId} onChange={e => setTaskId(e.target.value)}>
            <option value="">All 26 settings</option>
            {tasks.map(t => <option key={t.id} value={t.id}>{t.name} · {t.robot}</option>)}
          </select>
        </label>
        <label>Scene channel
          <select value={channel} onChange={e => setChannel(Number(e.target.value))}>
            {channels.map((name, i) => <option key={name} value={i}>{name} · {profiles[i]}</option>)}
          </select>
        </label>
        <button type="button" onClick={() => { setTaskId('07'); setChannel(0); }}>Citrus example</button>
        <button type="button" onClick={() => { setTaskId(''); setChannel(3); }}>Reset comparison</button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h3>{task ? `${task.name} · ${task.robot}` : 'All 26 task–robot settings'} · {channels[channel]}</h3>
        <p>{profiles[channel]}. Each source reports {rollouts} rollouts per setting, or {total.toLocaleString('en-US')} per policy for this selection.</p>
        <div role="region" aria-label="Stable success counts and rates" tabIndex={0} className={styles.scroll}>
          <table>
            <caption>Stable successes / rollouts (rate)</caption>
            <thead><tr><th scope="col">Policy</th><th scope="col">Paper v1</th><th scope="col">Board snapshot</th><th scope="col">Difference in successes</th></tr></thead>
            <tbody>{policies.map((name, i) => {
              const paper = count('paper', i);
              const board = count('board', i);
              return <tr key={name}><th scope="row">{name}</th><td data-label="Paper v1">{format(paper, total)}</td><td data-label="Board">{format(board, total)}</td><td data-label="Difference">{board > paper ? '+' : ''}{board - paper}</td></tr>;
            })}</tbody>
          </table>
        </div>
      </div>
      <p>Difference = snapshot count minus paper count. These are unpaired totals. They do not measure a gain from touch. All four selected leaderboard entries carry the “Paper Baselines” label, list vision and proprioception, and have no submitted log revision in this file. We checked the published counts without rerunning the policies.</p>
      <p>The <a href="https://bench2dex.github.io/Bench2Dex-Leaderboard/#protocol-notes">official score</a> also uses stage completion and efficiency. The table above shows stable success for one channel at a time. Use <a href="https://arxiv.org/html/2609.15726v1#S7.T8">Table S8</a> for scene settings.</p>
      <p><a href="/resources/bench2dex-stable-success.csv" download>Download all {comparisons} comparisons (CSV)</a> · Checked <time dateTime={snapshot.reviewed}>{snapshot.reviewed}</time></p>
    </section>
  );
}
