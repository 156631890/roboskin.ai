import guide from '../../public/robotics-procurement.json';
import sample from '@/content/sample-report-2026.json';
import JsonLd from '@/components/JsonLd';
import { CompanyList, PilotBudget } from './PilotTools';
import styles from './Procurement.module.css';

const label = (r:typeof guide.prices[number]) => r.usd === null ? 'Quote required' :
  '$' + r.usd.toLocaleString('en-US') + (r.basis === 'monthly' ? ' / month' : r.basis === 'ownership' ? ' ownership' : ' list');
const dataLink='/robotics-procurement.json';

function Episodes() {
  return <>
    <p>For an embodied AI data pilot, quote the cost per usable episode. Define an episode as one complete attempt with the required views, robot state, actions, timestamps, task label and permission for the intended use. Keep valid task failures. They may be valuable training examples.</p>
    <div className={styles.grid}>
      <article className={styles.card}><span className="eyebrow">Example A / $6,000</span><h3>$7.50 per accepted episode</h3><p>1,000 delivered. Of those, 800 pass the checks. The 200 rejections are missing required signals or permissions.</p></article>
      <article className={styles.card}><span className="eyebrow">Example B / $5,400</span><h3>$9.00 per accepted episode</h3><p>1,200 delivered. Only 600 pass. At the same task mix, the smaller headline quote costs 20% more per usable attempt.</p></article>
    </div>
    <p>These are hypothetical quotes. If B replaces rejected episodes at no charge, 720 accepted attempts bring its unit cost down to $7.50. Ask who pays for recollection and repeat the calculation separately for each task and robot.</p>
    <h3>What to check in a sample delivery</h3>
    <ol className="list-decimal space-y-2 pl-5">
      <li>Match each arm, tool and camera to a versioned description. Check that the action frame and units are explicit.</li>
      <li>Replay a contact event. Measure timing offsets and confirm whether touch is recorded, estimated or absent.</li>
      <li>Separate valid failed attempts from unusable recordings. Request a rejection log with reasons and replacement dates.</li>
      <li>Hold out complete scenes or robots for evaluation. Check the rights to train, retain and share each artifact.</li>
    </ol>
    <p>For public references, inspect the <a className={styles.link} href="https://droid-dataset.github.io/">DROID collection setup</a> and the <a className={styles.link} href="https://robotics-transformer-x.github.io/">Open X-Embodiment project</a>. Their research settings illustrate why robot and scene coverage matter. Neither project supplied the prices above.</p>
    <p><a className={styles.link} href="/robotics-datasets#buying-checks">Compare open data with a commissioned collection</a> · <a className={styles.link} href="/robot-teleoperation#buying-checks">Request a pilot trace</a></p>
  </>;
}

export default function Procurement({id}:{id:'brief-price'|'brief-companies'|'brief-forecast'|'brief-episodes'}) {
  const record=guide.entries.find(x=>x.id===id)!;
  const reviewed = id === 'brief-price' ? guide.priceReviewed : guide.reviewed;
  const list = id==='brief-price'?guide.prices:id==='brief-companies'?guide.companies:id==='brief-forecast'?guide.models:[];
  return <section id="procurement" className={'container-shell '+styles.panel} aria-labelledby="procurement-heading">
    {list.length>0 && <JsonLd data={{'@context':'https://schema.org','@type':'ItemList','@id':record.url+'-list',name:record.title,
      url:record.url,numberOfItems:list.length,itemListOrder:'https://schema.org/ItemListUnordered',
      itemListElement:list.map((x,i)=>({'@type':'ListItem',position:i+1,name:x.name,url:x.source}))}}/>}
    <p className="eyebrow">Decision guide / Reviewed <time dateTime={reviewed}>{reviewed}</time></p>
    <h2 id="procurement-heading" className="mb-4 max-w-3xl text-3xl font-semibold text-white">{record.title}</h2>
    {id==='brief-price' && <>
      <p>Prices are in US dollars. Unitree excludes tax and shipping. A slash in its parameter table leaves a feature unconfirmed for that edition. Check local availability, the delivered build and costs with the seller. <a className={styles.link} href="#pilot-budget">Compare two budgets</a></p>
      <dl>{guide.prices.map(row=><div className={styles.row} key={row.key}>
        <dt><a className={styles.link} href={row.source}>{row.name}</a></dt>
        <dd className={styles.number}>{label(row)}</dd><dd>{row.check}</dd>
      </div>)}</dl>
      <p><a href="/resources/humanoid-price-check.csv" className={styles.link} download>Download the edition and plan checklist (CSV)</a>. Empty price fields need a quote. The custom H2 row is a budgeting prompt for a separate order.</p>
      <PilotBudget rows={guide.prices} reviewed={reviewed}/>
    </>}
    {id==='brief-companies' && <CompanyList rows={guide.companies}/>}
    {id==='brief-forecast' && <>
      <p>These four examples produce different outputs. The descriptions refer to the linked projects. The checks below are proposed tests for evaluating a potential use.</p>
      <div className={styles.grid}>{guide.models.map(row=><article className={styles.card} key={row.name}>
        <span className="eyebrow">{row.output}</span><h3><a className={styles.link} href={row.source}>{row.name}</a></h3>
        <p>{row.example}</p><p className={styles.request}><b>What to check</b><br/>{row.limit}</p>
      </article>)}</div>
    </>}
    {id==='brief-episodes' && <Episodes/>}
    <aside className={styles.sprint}>
      <span className="eyebrow">Independent Research Sprint</span>
      <h3>{record.label}</h3>
      <p>{record.brief}</p>
      <p>{record.researchQuestion}</p>
      <div className="flex flex-wrap gap-5 pt-3 text-sm">
        <a className="btn-primary" href={record.inquiry.slice(guide.publisher.length)}>Edit this research question</a>
        <a className={'self-center '+styles.link} href={sample.pdfPath} download>Free sample report (PDF)</a>
        <a className={'self-center '+styles.link} href={dataLink}>Sources and comparison data (JSON)</a>
      </div>
    </aside>
  </section>;
}
