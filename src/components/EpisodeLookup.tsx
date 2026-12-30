'use client';

import { useState } from 'react';
import { locateFrame, locateRow, report } from '@/lib/episode-position';

const dir = '/tutorials/lerobot-row-map/';
const base = `https://huggingface.co/datasets/${report.repository}/tree/${report.revision}`;
const btn = 'min-h-11 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-accent disabled:opacity-50';
const field = 'mt-1 block min-h-11 w-full min-w-0 rounded-md border border-slate-300 bg-[var(--panel)] px-3 py-2 text-base';

export default function EpisodeLookup() {
  const [byRow,setByRow]=useState(false);
  const [row,setRow]=useState('23741');
  const [episode,setEpisode]=useState('62');
  const [frame,setFrame]=useState('0');
  const span=report.episodes[Number(episode)];
  const match=byRow ? locateRow(row) : locateFrame(episode,frame);
  function choose(index:number){
    const p=locateRow(String(index));
    if (!p) return;
    setEpisode(String(p.span.episode));setFrame(String(p.frame));setRow(String(p.row));
  }
  return <section id="episode-lookup" className="tutorial-section scroll-mt-28 [overflow-wrap:anywhere]" aria-labelledby="episode-lookup-title">
    <h2 id="episode-lookup-title">Which video file contains this LeRobot frame?</h2>
    <p>At dataset row 23,741, episode 62 starts with frame 0. The laptop stream points to file 002 at 234.433 s. The phone stream points to file 003 at 46.167 s. Both times refer to the same row in this dataset. Look up each camera separately.</p>
    <div className="my-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed md:p-6" data-client-control="">
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Lookup direction">
        {[false,true].map(mode=><button type="button" key={String(mode)} className={btn+' aria-pressed:bg-blue-100 aria-pressed:text-blue-950 aria-pressed:border-blue-600'} aria-pressed={byRow===mode}
          onClick={()=>{if(match)choose(match.row);setByRow(mode);}}>{mode?'By dataset row':'By episode and frame'}</button>)}
      </div>
      {byRow ? <label className="block font-semibold">Dataset row (0–39692)
        <input className={field} value={row} inputMode="numeric" maxLength={7} autoComplete="off" onChange={e=>setRow(e.currentTarget.value)}/>
      </label>:<div className="grid gap-3 sm:grid-cols-2">
        <label className="block min-w-0 font-semibold">Episode index
          <select className={field} value={episode} onChange={e=>{setEpisode(e.currentTarget.value);setFrame('0');}}>
            {report.episodes.map(t=><option key={t.episode} value={t.episode}>{t.episode} · {t.length} rows</option>)}
          </select>
        </label>
        <label className="block min-w-0 font-semibold">Local frame (0–{span.length-1})
          <input className={field} inputMode="numeric" value={frame} autoComplete="off" maxLength={7} onChange={e=>setFrame(e.currentTarget.value)}/>
        </label>
      </div>}
      <div className="my-4 flex flex-wrap gap-2">
        <button type="button" className={btn} disabled={!match||match.row===0} onClick={()=>choose(Number(match?.row)-1)}>Previous row</button>
        <button type="button" className={btn} disabled={!match||match.row===report.rows-1} onClick={()=>choose(Number(match?.row)+1)}>Next row</button>
        <button type="button" className={btn} onClick={()=>choose(444)}>Last row of episode 0</button>
        <button type="button" className={btn} onClick={()=>{choose(23741);setByRow(false);}}>Reset example</button>
      </div>
      <div role="status" aria-live="polite">
        {match ? <>
          <strong className="block text-base" data-index={match.row}>Row {match.row} · episode {match.span.episode} · frame {match.frame}</strong>
          <div className="mt-2">Episode rows [{match.span.start}, {match.span.stop}) · {match.span.length} frames · local time {match.localSeconds.toFixed(3)} s · next.done = {String(match.terminal)}</div>
          <div className="mt-3 h-2 overflow-hidden rounded bg-slate-200" aria-hidden="true"><div className="h-full bg-blue-700" style={{width:`${100*(match.frame+1)/match.span.length}%`}}/></div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">{match.cameras.map(c=>
            <div className="min-w-0 rounded-lg border border-slate-200 bg-[var(--panel)] p-3" key={c.key}>
              <strong className="block text-base">{c.key} · {c.seconds.toFixed(3)} s</strong>
              <div className="mb-2">File offset {c.offset.toFixed(3)} s + frame {match.frame} / {report.fps}</div>
              <span className="break-all font-mono text-xs">{c.path}</span>
            </div>
          )}</div>
        </>:<strong>Enter a whole {byRow?'dataset row from 0 to 39692.':`frame index from 0 to ${span.length-1} for episode ${span.episode}.`}</strong>}
      </div>
    </div>
    <p>Use the half-open range <code>[dataset_from_index, dataset_to_index)</code>. Episode 0 owns rows 0 through 444. Row 445 is frame 0 of episode 1. Subtract the start row to get the local frame, then add its nominal time at 30 FPS to each camera’s own start time. Display times are rounded to a millisecond.</p>
    <p>On December 30, 2026 we checked 39,693 numeric rows and 102 episode records from <a href={base}>lerobot/koch_pick_place_1_lego at afc0b3e</a>. The metadata references five laptop files and six phone files. The file numbers differ for 29 episodes. The starting offsets differ for 84. These counts apply only to this dataset revision.</p>
    <p>We checked row and task indices, continuous episode ranges, terminal flags, finite six-value states and actions, and timestamps within one microsecond of the nominal grid. The lookup uses metadata offsets. It does not decode video, certify physical synchronization or establish action units. The separate October check below decoded episode 0.</p>
    <ul className="tutorial-links">
      <li><a href={dir+'episode-index.csv'} download>All 102 episode ranges and camera offsets (CSV)</a></li>
      <li><a href={dir+'episode-index.json'}>Derived episode map and scope (JSON)</a></li>
      <li><a href={dir+'build_map.py'} download>Rebuild the map from four pinned files (Python)</a></li>
    </ul>
    <details><summary>Reproduce the row check</summary>
      <p>Use Python 3.13 and PyArrow 27.0.0 in a clean environment. Run <code>python build_map.py --download --out checked-map</code> with a new output folder. The script reads four public files into memory, verifies their sizes and SHA-256 values, and writes two index files. It needs no account or video download. The dataset metadata lists Apache-2.0.</p>
    </details>
  </section>;
}
