import docs from '@/content/contact-specifications.json';
import styles from './ObservationTools.module.css';

export function HandComparison() {
  return (
    <section id="five-finger-comparison" aria-labelledby="hand-comparison-title" className={'container-shell ' + styles.block}>
      <h2 id="hand-comparison-title">How do five-finger robot hands compare to parallel grippers?</h2>
      <p>For a repeatable pick between two flat faces, start with a parallel gripper and check the grasp width and final pose. If a tool must turn inside the grasp while another finger stabilizes it, test a hand that can move those contacts independently. Count regrasp attempts, drops and out-of-tolerance placements on the same objects.</p>
      <h3>What does a successful grasp command tell you?</h3>
      <p>In <a href={docs.franka}>libfranka 0.15.0</a>, the grasp check uses the measured finger distance. With a target of 40 mm, 2 mm inner tolerance and 3 mm outer tolerance, the distance must be greater than 38 mm and less than 43 mm. A 41 mm gap passes. Either endpoint fails. The API expects metres.</p>
      <p>This example checks a width condition. To assess retention, record what happens during transport. To assess dexterity, specify the desired change of pose relative to the palm and track it separately from arm motion.</p>
      <h3>How many fingers actually sense touch?</h3>
      <p>The five-digit Shadow Dexterous Hand lists 20 motors and 24 joints. It ships with two Shadow Tactile Fingertips (STFs) as standard. Optional fingertip positions do not establish the sensors fitted to a particular hand.</p>
      <div className={styles.scroll} role="region" tabIndex={0} aria-label="Shadow hand comparison">
        <table>
          <caption>Shadow series · digits include the thumb</caption>
          <thead><tr>{['Hand', 'Digits', 'Joints', 'Motors', 'Standard STFs', 'Maximum STFs'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{docs.hands.map(row => <tr key={row.variant}>
            <th scope="row">{row.variant}</th>
            <td data-label="Digits">{row.digits}</td><td data-label="Joints">{row.joints}</td><td data-label="Motors">{row.motors}</td><td data-label="Standard STFs">{row.fitted}</td><td data-label="Maximum STFs">{row.maximum}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>The <a href={docs.shadow}>manufacturer comparison</a> lists each variant. For the full hand, <a href={docs.specs + '#page=9'}>section 4.5 of the specification</a> places the two standard STFs on the thumb and index finger. Each has 17 three-axis sensing elements. That gives 2 × 17 × 3 = 102 raw axis values per complete reading. Those values require calibration before you can report forces in newtons.</p>
      <p>On a tracking task, save the commanded and measured joint positions, the fingertip IDs and the object pose on a common time base. A tracked human finger can move while its robot counterpart has neither a separate motor nor a tactile reading.</p>
      <p><a href="/resources/shadow-hand-options.csv" download>Download the four hand configurations (CSV)</a> · <a href="/robot-grippers#gripper-loads">Check gripper load cases</a> · <a href="/technology#sampling-documents">Check the sensing rates</a></p>
    </section>
  );
}

export function SamplingDocuments() {
  return (
    <section id="sampling-documents" aria-labelledby="sampling-title" className={'container-shell ' + styles.block}>
      <h2 id="sampling-title">How fast does a tactile sensor report contact?</h2>
      <p>First identify the channel. A proximity reading can change before a finger touches an object. A force reading measures loading. A tactile array can show where the contact occurs. These streams can have different clocks even on one hand.</p>
      <p>OnRobot lists 150 Hz for force and torque on its RG2-FT product page. The linked v3 datasheet gives 125 Hz. The proximity figures differ too. The documents we checked on <time dateTime={docs.checked}>{docs.checked}</time> do not resolve which rate applies to a particular installed device.</p>
      <div className={styles.scroll} role="region" tabIndex={0} aria-label="Sensor sampling documentation">
        <table>
          <caption>Published sensor rates · nominal period = 1,000 ms ÷ Hz</caption>
          <thead><tr>{['Hardware', 'Signal', 'Published rate', 'Nominal period', 'Source'].map(label => <th scope="col" key={label}>{label}</th>)}</tr></thead>
          <tbody>{docs.rates.map(row => <tr key={row.signal + row.source}>
            <th scope="row">{row.model}</th><td data-label="Signal">{row.signal}</td><td data-label="Published rate">{row.hz} Hz</td>
            <td data-label="Period">{Number((1000 / row.hz).toFixed(3))} ms</td>
            <td data-label="Source"><a href={row.source}>{row.label}</a></td>
          </tr>)}</tbody>
        </table>
      </div>
      <p>On the Shadow hand, the force channel refers to tendon loading. The tactile stream comes from the fingertips. Compare intervals within each stream. A nominal 1 ms interval between tactile samples gives no guarantee that a robot changes its grip within 1 ms.</p>
      <h3>What to record on your own device</h3>
      <p>Save the hardware revision, firmware, interface, filter settings and device timestamps alongside the host arrival times. If ten intervals take 80 ms on a single device clock, that trace averages 125 Hz. Check for batching and missing sequence numbers before attributing a gap to the sensor.</p>
      <p><a href="/guides/robot-touch-sensor#timestamp-check">Check your own timestamp gaps</a> · <a href="/resources/sensor-timing-sources.csv" download>Download the six source records (CSV)</a> · <a href="/robot-hands#five-finger-comparison">See where the fingertip sensors sit</a></p>
    </section>
  );
}
