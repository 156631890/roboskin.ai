import Link from 'next/link';
import guide from '../../public/buying-checklists.json';
import QuoteComparison from '@/components/QuoteComparison';
import { site } from '@/content/site';

export function buyingGuide(path: string) {
  return guide.entries.find(row => row.page === site.url + path);
}

export default function BuyingChecks({ item }: { item: typeof guide.entries[number] }) {
  const listings = guide.listings.filter(row => item.listingIds.includes(row.id));
  return (
    <section id="buying-checks" aria-labelledby="buying-title" className="container-shell scroll-mt-24 py-10 md:py-14">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <p className="eyebrow">Before you commit</p>
          <h2 id="buying-title" className="mt-3 text-3xl font-bold text-white">{item.heading}</h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-soft">{item.decision}</p>
          {listings.length > 0 && (
            <div className="mt-5 border-y border-white/20 py-4">
              <div className={listings.length > 1 ? 'grid gap-5 sm:grid-cols-2' : ''}>
                {listings.map(row => <div key={row.id}>
                  <a className="font-semibold text-[#ffd5c5] underline underline-offset-4" href={row.source}>{row.name}</a>
                  <p className="my-2 text-xl font-bold text-white">US${row.usd} <span className="ml-1 font-mono text-xs font-normal text-soft">{row.sku}</span></p>
                  <p className="text-sm text-soft">{row.scope}</p>
                </div>)}
              </div>
              <p className="mt-3 text-xs text-soft">GelSight store prices checked <time dateTime={guide.reviewed}>{guide.reviewed}</time>. Confirm current prices, stock, shipping and tax with GelSight.</p>
            </div>
          )}
          <ol className="mt-5 grid gap-3">
            {item.checks.map((check, i) => <li className="flex gap-4 text-sm text-soft" key={check}>
              <span className="font-mono text-[#ff996e]" aria-hidden="true">0{i + 1}</span>{check}
            </li>)}
          </ol>
          {!['data', 'capture'].includes(item.id) && <QuoteComparison />}
        </div>
        <aside className="signal-panel self-start p-6">
          <p className="section-label">Research Sprint</p>
          <h3 className="mt-3 text-xl font-semibold text-white">Need an independent comparison?</h3>
          <p className="mt-3 text-sm text-soft">{item.researchQuestion}</p>
          <p className="mt-3 text-sm text-soft">US$1,500 for an evidence brief in five business days after kickoff. Contact suppliers directly for purchases.</p>
          <a href={'/research-services#inquiry-' + item.id} className="btn-primary mt-5 w-full">Edit this research question</a>
          <a href={guide.sample.slice(site.url.length)} download className="mt-4 block text-center text-sm text-[#ffd5c5] underline underline-offset-4">Free sample report (PDF)</a>
          <Link href="/research-services" className="mt-3 block text-center text-sm text-soft underline">Review the Sprint scope</Link>
        </aside>
      </div>
      <a href="/buying-checklists.json" className="mt-5 inline-block text-sm text-soft underline underline-offset-4">Download all buying checklists and price sources (JSON)</a>
    </section>
  );
}
