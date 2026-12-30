'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { fitMini, hands, handCoverage, inspectMode, interfaceSource, miniSheet, modes, timing, windowCounts } from '@/lib/tactile-planning';

const number = (v: number) => String(Number(v.toFixed(3)));
const range = (a: number, b: number) => a === b ? number(a) : `${number(a)}–${number(b)}`;
const fixed = interfaceSource + '/digit_interface/digit.py';
const grid = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-3';
const control = 'mt-1 block min-h-11 w-full min-w-0 rounded-md border border-slate-300 bg-[var(--panel)] px-3 py-2 text-base font-medium text-slate-950';
const line = 'mt-4 border-t border-slate-200 pt-4';
const action = 'min-h-11 cursor-pointer rounded-md border border-slate-300 bg-[var(--panel)] py-2 text-sm font-semibold text-accent hover:bg-slate-100 aria-pressed:bg-blue-100 aria-pressed:border-blue-600 aria-pressed:text-blue-950';

function Frame({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={id+'-heading'} className="container-shell scroll-mt-28 pb-12">
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-relaxed text-soft md:p-7 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_p]:max-w-4xl">
      <h2 id={id+'-heading'} className="mb-3 text-2xl font-bold tracking-tight text-slate-950">{title}</h2>
      {children}
    </div>
  </section>;
}
function Field({ label, value, set, integer=false }: { label: string; value: string; set: (next: string) => void; integer?: boolean }) {
  return <label className="block min-w-0 font-semibold">{label}
    <input className={control} type="text" inputMode={integer?'numeric':'decimal'} autoComplete="off" maxLength={13} value={value} onChange={e=>set(e.currentTarget.value)} />
  </label>;
}
function Result({ text, hint, reset }: { text: string | null; hint: string; reset: () => void }) {
  return <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
    <output aria-live="polite" className="block flex-1 basis-64 text-base font-semibold text-slate-950">{text ?? hint}</output>
    <button className={action+' px-4'} type="button" onClick={reset}>Reset example</button>
  </div>;
}
export function RateWindow(){
  const [duration,setDuration]=useState('20');
  const rows=windowCounts(duration);
  return <Frame id="contact-window" title="How many samples fit inside a short contact?">
    <p>During a 20 ms contact, a 25 FPS GelSight Mini camera has zero or one frame start. The Robotiq TSF-85 pressure array has one or two updates at 60 Hz. Its 1,000 Hz dynamic signal has 20 ticks. Each channel observes something different.</p>
    <div className={line} data-client-control="">
      <div className="flex flex-wrap items-end gap-2 [&>label]:w-full sm:[&>label]:w-auto">
        <Field label="Contact duration (ms)" value={duration} set={setDuration} />
        {['10','20','40','100'].map(n=><button className={action+' flex-1 px-1 sm:flex-none sm:px-4'} key={n} type="button" aria-pressed={n===duration} onClick={()=>setDuration(n)}>{n} ms</button>)}
      </div>
      <div aria-live="polite" className="mt-4">
      {rows ? <ul>{rows.map(r=><li key={r.label} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-t border-slate-200 py-3 sm:grid-cols-[minmax(0,1fr)_1fr_auto]">
        <span className="font-semibold text-slate-950">{r.label}<br/><a className="text-xs font-normal" href={r.href}>{r.evidence}</a></span>
        <span className="text-xs sm:text-sm">{r.hz} Hz · {number(r.interval)} ms apart</span>
        <strong className="text-base text-slate-950 sm:text-right">{range(r.min,r.max)} {r.max===1 && r.min===1?'tick':'ticks'}</strong>
      </li>)}</ul>:<p role="alert">Enter 0.001 to 1,000 ms, with up to three decimal places.</p>}
      </div>
    </div>
    <p className={line}>For a regular stream, multiply the duration in seconds by its rate. Round down and up to allow for unknown phase. Count the opening instant and exclude the end. At 25 FPS a 40 ms interval contains one tick. These ideal counts omit exposure duration, dropped frames and processing delays.</p>
    <p className="mt-3"><a href={miniSheet}>GelSight Mini datasheet, p. 3</a> · <Link href="/sensors/robotiq-tsf-85">TSF-85 channel definitions</Link> · <Link href="/sensors/digit#digit-modes">DIGIT mode evidence</Link> · <Link href="/applications/robot-gripper-tactile-sensor#response-window">Check the observed response time</Link></p>
  </Frame>;
}

export function DigitModes() {
  const [i,setI]=useState(0), [fps,setFps]=useState(60);
  const chosen=inspectMode(i,fps);
  return <Frame id="digit-modes" title="Which stream does DIGIT request on connection?">
    <p>At revision 87a28bb, <code>connect()</code> requests QVGA at 320 × 240 and 60 FPS. The README describes VGA at 640 × 480 and 30 FPS. A QVGA example in the README also asks for 15 FPS, a key listed only under VGA in this version.</p>
    <ul className="mt-4 grid gap-3 sm:grid-cols-2">{modes.map(m=><li className="rounded-lg border border-slate-200 bg-[var(--panel)] p-4" key={m.name}>
      <b className="text-base text-slate-950">{m.name} · {m.width} × {m.height}</b><p>{m.rates.join(' or ')} FPS in the mode table</p>
    </li>)}</ul>
    <div data-client-control="" className={line}>
      <div className={grid}>
        <label className="font-semibold">Capture mode<select className={control} value={i} onChange={e=>{const j=Number(e.currentTarget.value);setI(j);setFps(modes[j].rates[0]);}}>
          {modes.map((m,j)=><option key={m.name} value={j}>{m.name}</option>)}</select></label>
        <label className="font-semibold">Requested FPS<select className={control} value={fps} onChange={e=>setFps(Number(e.currentTarget.value))}>{modes[i].rates.map(v=><option key={v}>{v}</option>)}</select></label>
      </div>
      <Result text={chosen?`${chosen.isConnection?'Connection request':chosen.inReadme?'README default':'Listed mode'} · ${chosen.pixels.toLocaleString('en-US')} pixels per frame · ${number(chosen.interval)} ms nominal interval`:null} hint="Choose a mode and a listed rate." reset={()=>{setI(0);setFps(60);}}/>
    </div>
    <p className={line}>Inspect the received array dimensions and frame timestamps on your host. Record the mode request, number of received frames, elapsed time and gaps before comparing a run with the original paper.</p>
    <p className="mt-3"><a href={interfaceSource+'/README.md#L48'}>README default</a> · <a href={interfaceSource+'/README.md#L83-L87'}>FPS example</a> · <a href={fixed+'#L16-L28'}>Mode table</a> · <a href={fixed+'#L68-L75'}>Connection request</a> · <Link href="/sensors#contact-window">Compare contact windows</Link></p>
  </Frame>;
}

export function MiniField() {
  const [v,setV]=useState(['16','12','1']);
  const options=fitMini(v[0],v[1],v[2]);
  return <Frame id="mini-field" title="Does the whole contact patch fit in the image?">
    <p>The GelSight Mini datasheet gives an 18.6 × 14.3 mm field of view. A 16 × 12 mm rectangle with a 1 mm reserve along each edge needs 18 × 14 mm. That leaves 0.6 mm across and 0.3 mm vertically. A quarter turn makes it 3.7 mm too tall.</p>
    <div className={line} data-client-control="">
      <div className={grid}>{['Patch width (mm)','Patch height (mm)','Reserve per edge (mm)'].map((label,i)=><Field key={label} label={label} value={v[i]} set={x=>setV(v.map((a,j)=>j===i?x:a))}/>)}</div>
      {options&&<div className="mt-5 grid gap-3 sm:grid-cols-2">{options.map((o,i)=>{
        const pad=Number(v[2]), span=Math.max(18.6,o.x+2*pad), tall=Math.max(14.3,o.y+2*pad);
        const scale=Math.min(200/span,146/tall);
        return <div key={i} className="rounded-lg border border-slate-200 bg-[var(--panel)] p-4">
          <strong>{i===0?'As entered':'Turned 90°'} · {o.fits?'Fits':'Outside field'}</strong>
          <svg className="mx-auto my-2 max-h-44 w-full" viewBox="-112 -80 224 160" role="img" aria-label={`Field with a ${o.x} by ${o.y} mm patch and ${pad} mm reserve per edge`}>
            <rect x={-9.3*scale} y={-7.15*scale} width={18.6*scale} height={14.3*scale} fill="#e9f2ff" stroke="#1742a8" strokeWidth="1.5"/>
            <rect x={-(o.x/2+pad)*scale} y={-(o.y/2+pad)*scale} width={(o.x+2*pad)*scale} height={(o.y+2*pad)*scale} fill="none" stroke="#2a405d" strokeDasharray="4 3" strokeWidth="1.6"/>
            <rect x={-o.x*scale/2} y={-o.y*scale/2} width={o.x*scale} height={o.y*scale} fill={o.fits?'#238571':'#c45e27'} fillOpacity=".58"/>
          </svg>
          <p>Horizontal {number(o.dx)} mm · vertical {number(o.dy)} mm</p>
        </div>;
      })}</div>}
      <Result text={options?`${options.filter(q=>q.fits).length} of 2 orientations fit. A negative value is a shortfall.`:null} hint="Enter positive dimensions and a nonnegative reserve, up to 1,000 mm and two decimal places." reset={()=>setV(['16','12','1'])}/>
      <p className="mt-2">Blue outline = visible field. Dashed outline = required area. The solid rectangle shows the patch. Each diagram scales to show both outlines.</p>
    </div>
    <p className={line}>This is a centered, axis-aligned check of the stated field. Test how the patch shifts under load and whether the edge is usable with your calibration. <a href={miniSheet}>See the Mini specifications on page 3</a> or <Link href="/sensors#contact-window">compare the 25 FPS camera with faster signals</Link>.</p>
  </Frame>;
}

export function HandCount() {
  const [i,setI]=useState(0),[tips,setTips]=useState('4'),[parts,setParts]=useState('11'),[palm,setPalm]=useState(true);
  const h=hands[i], value=handCoverage(i,tips,parts,palm);
  function choose(j:number){setI(j);setTips(String(hands[j].tips));setParts(String(hands[j].sections));setPalm(true);}
  return <Frame id="hand-count" title="How many positions will the hand report?">
    <p>The full Allegro V4 Curved layout lists 368 positions. Its three force axes and one internal temperature item per position give 1,472 measurement items. The Tesollo DG-5F-M layout lists 114 positions and 456 items. Internal temperature supports compensation.</p>
    <div className={line} data-client-control="">
      <div className={grid}>
        <label className="font-semibold">Published layout<select className={control} value={i} onChange={e=>choose(Number(e.currentTarget.value))}>{hands.map((x,j)=><option key={x.name} value={j}>{x.name}</option>)}</select></label>
        <Field label={`Fingertips (0–${h.tips})`} value={tips} set={setTips} integer/>
        <Field label={`Phalanx modules (0–${h.sections})`} value={parts} set={setParts} integer/>
      </div>
      <label className="mt-3 flex min-h-11 items-center gap-2 font-semibold"><input type="checkbox" checked={palm} onChange={e=>setPalm(e.currentTarget.checked)} className="size-5"/>Include the palm ({h.palm} positions)</label>
      {value&&<div className="mt-2">
        <div className="flex h-4 overflow-hidden rounded bg-slate-200" aria-hidden="true">{[value.tipPoints,value.sectionPoints,value.palmPoints].map((v,j)=><div key={j} style={{width:`${100*v/value.full}%`,background:['#164dd9','#008474','#c26420'][j]}}/>)}</div>
        <p className="mt-3">{value.tipPoints} tip + {value.sectionPoints} phalanx + {value.palmPoints} palm positions · {value.diff} omitted</p>
      </div>}
      <Result text={value?`${value.total} positions · ${value.axes} force axes · ${value.items} items including internal temperature`:null} hint="Enter whole module counts in the ranges shown." reset={()=>choose(0)}/>
    </div>
    <p className={line}>Subsets are planning examples. Confirm the module map, orderable combinations and simultaneous rates with XELA. Counts use the November 4, 2026 review of the <a href={hands[0].source}>Allegro</a> and <a href={hands[1].source}>Tesollo</a> layouts. The manufacturer pages could not be rechecked on December 30.</p>
  </Frame>;
}

const example=['100','108','120','145','40'];
export function RecoveryTime() {
  const [v,setV]=useState(example);
  const result=timing(v);
  return <Frame id="response-window" title="Did the jaws respond within the time limit?">
    <p>Suppose a camera narrows slip onset to 100–108 ms. An alarm at 120 ms and first jaw motion at 145 ms put the response at 37–45 ms. The 40 ms decision is inconclusive. This is an illustrative trial.</p>
    <div className={line} data-client-control="">
      <div className={grid}>{['Earliest onset (ms)','Latest onset (ms)','Alarm (ms)','First jaw motion (ms)','Maximum allowed (ms)'].map((label,i)=><Field key={label} label={label} value={v[i]} set={x=>setV(v.map((a,j)=>j===i?x:a))}/>)}</div>
      <Result text={result?`${result.result} · ${range(result.lo,result.hi)} ms from slip to motion against a ${result.target} ms limit`:null} hint="Use one clock. Enter nonnegative times in order and a positive limit, up to 1,000,000 ms and three decimal places." reset={()=>setV(example)}/>
      {result&&<p className="mt-2">Slip to alarm {range(result.alarmLo,result.alarmHi)} ms · alarm to motion {result.lag} ms · onset uncertainty {result.range} ms</p>}
    </div>
    <p className={line}>Subtract the latest onset from first motion for the shortest possible delay, then subtract the earliest onset for the longest. A maximum equal to the limit passes. A minimum above the limit fails. For a range that crosses the limit, improve the reference timing.</p>
    <p className="mt-3">Check that all four timestamps share a clock and that the alarm follows the onset bracket. The calculation stops at first motion. Confirm object recovery separately. <Link href="/sensors#contact-window">Estimate how many sensor updates fit in the interval</Link>.</p>
  </Frame>;
}
