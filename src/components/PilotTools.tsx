'use client';

import { useState } from 'react';
import { pilotCost, startingQuote, shortlistCsv } from '@/lib/pilot-cost.mjs';
import styles from './Procurement.module.css';

type Price = { key:string; name:string; usd:number|null; basis:string };
type Company = { name:string; group:string; product:string; evidence:string; request:string; source:string };
const usd = new Intl.NumberFormat('en-US',{ style:'currency', currency:'USD' });

export function PilotBudget({ rows }: { rows:Price[] }) {
  const defaults = () => ['r1','g1'].map(key => startingQuote(rows.find(row=>row.key === key)!));
  const [months, setMonths] = useState('12');
  const [units, setUnits] = useState('1');
  const [options, setOptions] = useState(defaults);
  const totals = options.map(x => pilotCost(months, units, x.upfront, x.recurring, x.fixed));
  const [a,b] = totals;
  return <div className={styles.lab} id="pilot-budget">
    <p className="eyebrow">Budget comparison / USD</p>
    <h3>What will two pilot proposals cost?</h3>
    <p>Compare one quantity and one time period. Enter the total project extras for each proposal, including freight, integration and taxes. Use 0 only if confirmed or deliberately excluded. Selecting another model resets that column.</p>
    <div className={styles.grid}>
      <label>Robots (1 to 999)<input inputMode="numeric" value={units} onChange={e => setUnits(e.target.value)} /></label>
      <label>Months (1 to 120)<input inputMode="numeric" value={months} onChange={e => setMonths(e.target.value)} /></label>
    </div>
    <div className={styles.grid}>
      {options.map((option,i) => {
        const update = (v: typeof option) => setOptions(old => old.map((o,j) => i === j ? v : o));
        const total = totals[i];
        return <fieldset key={i}>
          <legend>Proposal {i ? 'B' : 'A'}</legend>
          <label>Edition or plan<select value={option.key} onChange={e => update(startingQuote(rows.find(r=>r.key===e.target.value)!))}>
            {rows.map(r=><option key={r.key} value={r.key}>{r.name}</option>)}
          </select></label>
          {([['upfront','Upfront per robot'],['recurring','Monthly per robot'],['fixed','One-time project extras']] as const).map(([field,label]) => (
            <label key={field}>{label}<input inputMode="decimal" placeholder="Amount required" value={option[field]}
              onChange={e=>update({...option,[field]:e.target.value})} /></label>
          ))}
          <output>{total === null ? 'Awaiting complete amounts' : usd.format(total / 100)}</output>
        </fieldset>;
      })}
    </div>
    <p aria-live="polite" className={styles.notice}>{a === null || b === null
      ? 'Fill all amounts with nonnegative values, up to two decimal places. At least one charge must be positive per proposal.'
      : a===b ? 'Both proposals have the same modeled cost.' : 'Proposal ' + (a<b?'A':'B') + ' costs ' + usd.format(Math.abs(a-b)/100) + ' less over ' + months + ' months.'}</p>
    <p>Total = robots × (upfront + monthly × months) + one-time extras. Compare capability separately. Numbers stay in this tab.</p>
    <button className={styles.link} onClick={()=>{ setMonths('12'); setUnits('1'); setOptions(defaults()); }} type="button">Reset estimates</button>
  </div>;
}

export function CompanyList({rows}:{rows:Company[]}) {
  const groups=['All',...new Set(rows.map(r=>r.group))];
  const [active,setActive]=useState('All');
  const [saved,setSaved]=useState<string[]>([]);
  const [short,setShort]=useState(false);
  const picked=rows.filter(r=>saved.includes(r.name));
  const shown=short?picked:rows.filter(r=>active==='All'||r.group===active);
  function download(){
    const url=URL.createObjectURL(new Blob(['\uFEFF',shortlistCsv(picked)],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='roboskin-provider-questions.csv';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <>
    <p>Filter by the deliverable. Select companies across categories to download their source links and questions in a CSV file. The shortlist stays in this tab.</p>
    <div className={styles.filters} role="group" aria-label="Filter companies">
      {groups.map(g=><button key={g} type="button" aria-pressed={!short && active===g} onClick={()=>{setShort(false);setActive(g)}}>{g}</button>)}
      <button type="button" aria-pressed={short} disabled={!saved.length} onClick={()=>setShort(!short)}>Shortlist ({saved.length})</button>
      <button type="button" disabled={!saved.length} onClick={download}>Download CSV</button>
    </div>
    <p aria-live="polite">{shown.length} shown · {saved.length} selected</p>
    <div className={styles.grid}>{shown.map(r=>{
      const selected=saved.includes(r.name);
      return <article key={r.name} className={styles.card}>
        <div className="flex justify-between gap-2 items-center"><span className="eyebrow">{r.group}</span>
          <label className={styles.save}><input type="checkbox" aria-label={'Shortlist '+r.name} checked={selected} onChange={()=>{
            setSaved(selected?saved.filter(n=>n!==r.name):[...saved,r.name]);
            if(short && saved.length===1 && selected){setShort(false);setActive('All')}
          }}/> Shortlist</label></div>
        <h3>{r.name}</h3>
        <a className={styles.link} href={r.source}>{r.product} · Source</a>
        <p>{r.evidence}</p><p className={styles.request}><b>What to check</b><br />{r.request}</p>
      </article>;
    })}</div>
  </>;
}
