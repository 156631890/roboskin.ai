'use client';

import { useState } from 'react';
import { intervals, loadComparison } from '@/lib/contact-observations.mjs';
import docs from '@/content/contact-specifications.json';
import styles from './ObservationTools.module.css';

const sample = '0, 8, 16, 32';
const number = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
export function TimestampCheck() {
  const [raw, setRaw] = useState(sample);
  const result = intervals(raw);
  return (
    <section className={'container-shell ' + styles.block} aria-labelledby="time-title" id="timestamp-check">
      <h2 id="time-title">How often did the touch sensor report a reading?</h2>
      <p>Use timestamps from one sensor channel and a single clock. Device time describes acquisition when the device stamps each sample. Host time includes transport and buffering. Keep these two traces separate.</p>
      <p>Four example readings at 0, 8, 16 and 32 ms span three gaps of 8, 8 and 16 ms. The median is 8 ms. Across the entire 32 ms window the observed rate is 3 ÷ 0.032 = 93.75 Hz. A long gap alone cannot identify a lost sample.</p>
      <div className={styles.box} data-client-control="">
        <label htmlFor="sample-times">Elapsed milliseconds</label>
        <p id="time-format">Paste 2 to 2,000 values separated by commas or line breaks, with up to three decimals. Values are processed in this tab.</p>
        <textarea id="sample-times" value={raw} onChange={event => setRaw(event.target.value)} aria-describedby="time-format" rows={3} spellCheck={false} aria-invalid={!!result.error} />
        <div className={styles.buttons}>
          <button type="button" onClick={() => setRaw('0, 6.667, 13.333, 20')}>Even spacing example</button>
          <button type="button" onClick={() => setRaw(sample)}>Long gap example</button>
          <button type="button" onClick={() => setRaw('')}>Clear</button>
        </div>
        {result.error ? <p role="alert">{result.error}</p> : (
          <output htmlFor="sample-times">
            {result.count} readings over {number.format(result.span!)} ms · {number.format(result.hz!)} Hz observed<br />
            Median gap {number.format(result.median!)} ms · longest gap {number.format(result.longest!)} ms between readings {result.after} and {result.after! + 1}.
          </output>
        )}
      </div>
      <p>Rate = (reading count − 1) × 1,000 ÷ elapsed milliseconds. Keep the original order, repeated values and sensor status in your source log. If several gaps tie, the tool identifies the first. Do not replace missing observations with a zero force reading.</p>
      <p>For a concrete example, compare the <a href="/technology#sampling-documents">two published RG2-FT rates for each channel</a>. Then <a href="/applications/robot-gripper-tactile-sensor#response-window">check the separate delay from contact to gripper response</a>.</p>
    </section>
  );
}

export function GripperLoads() {
  const [mass, setMass] = useState('3');
  const valid = loadComparison(mass, 1) !== null;
  return (
    <section className={'container-shell ' + styles.block} aria-labelledby="loads-title" id="gripper-loads">
      <h2 id="loads-title">Which load figure applies to this grip?</h2>
      <p>With a 3 kg part, the RG2-FT is 1 kg above its 2 kg force-fit figure and 1 kg below its 4 kg form-fit figure. The second figure requires geometry that supports the load. A smooth pinch between two pads does not establish that condition.</p>
      <div className={styles.box} data-client-control="">
        <label htmlFor="part-mass">Part mass in kg</label>
        <input id="part-mass" inputMode="decimal" value={mass} onChange={event => setMass(event.target.value)} aria-invalid={!valid} />
        <div className={styles.buttons}>
          {['1.5','3','10'].map(value => <button key={value} type="button" onClick={() => setMass(value)}>{value} kg</button>)}
        </div>
        {valid ? <p aria-live="polite">Comparing {mass} kg with eight documented load cases. A lower mass still requires an application check.</p> :
          <p role="alert">Enter a positive mass below 100,000 kg with up to three decimal places.</p>}
      </div>
      <div className={styles.scroll} role="region" tabIndex={0} aria-label="Published gripper load cases">
        <table>
          <caption>Manufacturer reference values and load conditions</caption>
          <thead><tr><th scope="col">Model and condition</th><th scope="col">Listed mass</th><th scope="col">{valid ? mass + ' kg vs figure' : 'Part vs figure'}</th><th scope="col">What to check</th></tr></thead>
          <tbody>{docs.grips.map(row => (
            <tr key={row.model + row.condition}>
              <th scope="row"><a href={row.source + '#page=' + row.page.split('–')[0]}>{row.model}</a><br />{row.condition}</th>
              <td data-label="Listed mass">{row.kg} kg</td><td data-label={valid ? mass + ' kg vs figure' : 'Part vs figure'}>{loadComparison(mass, row.kg) ?? '—'}</td><td data-label="Check">{row.note}</td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <p>For a vacuum tool, the rated value and the maximum describe different limits. For the soft tools, changing the tip or test object changes the reported load. Before lifting anything, verify the load case, mounting, acceleration, reach and loss-of-grip protection with the manufacturer.</p>
      <p><a href="/resources/gripper-load-cases.csv" download>Download eight load cases with source pages (CSV)</a> · <a href="/robot-hands#five-finger-comparison">When would a five-finger hand help?</a></p>
    </section>
  );
}
