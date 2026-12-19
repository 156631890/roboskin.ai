'use client';

import { useState, type CSSProperties } from 'react';
import { controls, slide, slideCsv } from '@/lib/sliding-model.mjs';
import styles from './SlideLab.module.css';

const initial = controls.map(row => row.initial);

export default function SlideLab() {
  const [values, setValues] = useState<number[]>(initial);
  const [speed, friction, step] = values;
  const result = slide(speed, friction, step);
  const fineStep = Math.max(1, Math.floor(step / 2));
  const fine = slide(speed, friction, fineStep);
  const cases = [
    ['Equation', result.exact],
    [step + ' ms grid', result.numerical],
    ...(fineStep !== step ? [[fineStep + ' ms grid', fine.numerical]] : []),
  ] as [string, number][];

  function download() {
    const file = new Blob([slideCsv(speed, friction, step)], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.download = 'roboskin-synthetic-slide.csv';
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return <section className="container-shell scroll-mt-24 pb-10" id="friction-lab" aria-labelledby="slide-heading">
    <div className={styles.lab}>
      <div>
        <p className="eyebrow">Simulation lab / 01</p>
        <h2 id="slide-heading" className="mt-3 text-2xl font-semibold text-white">How far will the part slide?</h2>
        <p className="mt-3 text-sm text-soft">A pusher releases a block on a level table. Change one input at a time. The calculation assumes constant friction and no rotation.</p>
        {controls.map(({ label, unit, key, ...range }, i) => (
          <label key={key} className={styles.control}>
            <span>{label}</span><b>{values[i].toFixed(i === 2 ? 0 : 2)} {unit}</b>
            <input type="range" min={range.min} max={range.max} step={range.step} value={values[i]}
              aria-label={label} aria-valuetext={values[i] + ' ' + unit}
              onChange={e => { const v = e.currentTarget.valueAsNumber; if (Number.isFinite(v)) setValues(old => old.map((x, j) => j === i ? v : x)); }} />
          </label>
        ))}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button type="button" onClick={download} className="btn-primary">Download trace (CSV)</button>
          <button type="button" onClick={() => setValues(initial)} className="p-2 text-sm text-soft underline underline-offset-4">Reset</button>
        </div>
      </div>
      <figure className={styles.result}>
        <figcaption className="eyebrow">Travel from release · millimetres</figcaption>
        <div className={styles.plot}>
          {cases.map(([label, value]) => <div key={label} className={styles.row}>
            <div className="flex items-baseline justify-between gap-2"><span>{label}</span><b>{value.toFixed(2)} mm</b></div>
            <div className={styles.track} aria-hidden="true">
              <div style={{ '--distance': (value / result.exact * 100) + '%' } as CSSProperties} />
            </div>
          </div>)}
        </div>
        <p className="mt-2 text-xs text-soft">Each bar starts at zero. The full width is the analytical distance for these settings.</p>
        <output className={styles.delta} aria-live="polite">
          <strong>{result.error.toFixed(2)} mm</strong> short on the {step} ms grid
        </output>
        <p className="text-sm text-soft">The equation predicts rest at {result.stopMs.toFixed(1)} ms. The grid first records zero speed at {result.rows.at(-1)!.ms} ms.</p>
        {result.numerical === 0 && <p className="mt-3 text-sm text-white">The block stops within one step. This update uses zero as the speed for the entire interval and loses all of the travel. Try a smaller step.</p>}
        <p className="mt-4 text-xs text-soft">Synthetic example · Calculated in this browser · No robot measurements</p>
      </figure>
    </div>
  </section>;
}
