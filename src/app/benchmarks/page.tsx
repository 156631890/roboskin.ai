import { BenchmarkComparisonTable } from '@/components/HubComparisonTables';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import SeoTopicArticle from '@/components/SeoTopicArticle';
import TactileBenchmarkExplorer from '@/components/TactileBenchmarkExplorer';
import ExperimentEvidenceExplorer from '@/components/ExperimentEvidenceExplorer';
import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { buildTactileBenchmarksJsonLd } from '@/lib/seo';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';
import { tactileBenchmarkEntries } from '@/lib/tactile-benchmarks';
import { experimentEvidence } from '@/lib/experiment-evidence.mjs';

const page = getSeoTopicPage('/benchmarks');

export function generateMetadata(): Metadata {
  if (!page) return { title: 'Tactile robotics benchmarks topic not found' };
  return buildSeoTopicMetadata(page);
}

export default function TactileBenchmarksPage() {
  if (!page) notFound();
  return (
    <>
      <JsonLd data={buildTactileBenchmarksJsonLd(tactileBenchmarkEntries)} />
      <SeoTopicArticle page={page} leadContent={<><BenchmarkComparisonTable /><ExperimentEvidenceExplorer entries={experimentEvidence} /></>} leadHref="#experiment-evidence" leadLabel="Explore reported results">
        <aside className="container-shell pb-10" aria-label="Benchmark interpretation">
          <p className="signal-panel p-5 leading-relaxed text-soft">
            Reproducing a simulation result? Check the <Link className="text-accent underline" href="/guides/aspire-libero-pro-setup">ASPIRE LIBERO-Pro setup and seed policy</Link>.
            For hand transfer, compare the <Link className="text-accent underline" href="/research/tactidex-tactile-guided-dexterous-benchmark-2026">TactiDex contact criteria</Link> with
            the <Link className="text-accent underline" href="/research/bench2dex-visuo-tactile-bimanual-benchmark-2026">Bench2Dex two-hand evaluation</Link> before interpreting success rates.
            To isolate the effect of touch, review the <Link className="text-accent underline" href="/research/adept-visuo-tactile-dexterity-rl-2026">ADEPT insertion trials</Link> on the same arm and hand with and without tactile input.
          </p>
        </aside>
        <TactileBenchmarkExplorer entries={tactileBenchmarkEntries} />
      </SeoTopicArticle>
    </>
  );
}
