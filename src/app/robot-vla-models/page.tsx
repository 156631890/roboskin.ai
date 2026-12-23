import { VlaComparisonTable } from '@/components/HubComparisonTables';
import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import JsonLd from '@/components/JsonLd';
import SeoTopicArticle from '@/components/SeoTopicArticle';
import VlaModelIndex from '@/components/VlaModelIndex';
import VlaQuickStart from '@/components/VlaQuickStart';
import ResearchReadingGuide from '@/components/ResearchReadingGuide';
import vlaResearchUpdate from '@/content/vla-research-update.json';
import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { robotAiModelEntries } from '@/lib/robot-ai-models';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';
import { tactileVlaEvidenceEntries } from '@/lib/tactile-vla-evidence';
import { buildVlaModelIndexJsonLd } from '@/lib/vla-model-schema';

const page = getSeoTopicPage('/robot-vla-models');
const vlaModelEntries = robotAiModelEntries.filter((entry) => entry.category === 'VLA');

export function generateMetadata(): Metadata {
  if (!page) return { title: 'Robot VLA models topic not found' };
  return buildSeoTopicMetadata(page);
}

export default function RobotVlaModelsPage() {
  if (!page) notFound();
  return (
    <>
      <JsonLd data={buildVlaModelIndexJsonLd(vlaModelEntries, tactileVlaEvidenceEntries)} />
      <SeoTopicArticle
        page={page}
        leadContent={<>
          <VlaComparisonTable />
          <VlaQuickStart entries={vlaModelEntries} />
          <p className="container-shell my-6 text-sm text-soft">New comparison: <Link className="text-accent underline underline-offset-4" href="/news/gpt-ada-vs-vla-models">GPT-Ada vs OpenVLA, π0 and Gemini Robotics</Link>. Compare documented action interfaces, access and touch evidence without conflating benchmark scores.</p>
          <p className="container-shell my-6"><Link className="underline" href="/reports/tactile-ai-robot-skin-landscape-2026#weekly-preview">Preview the weekly tactile robotics report</Link></p>
          <ResearchReadingGuide update={vlaResearchUpdate} />
        </>}
        leadHref="#first-vla-project"
        leadLabel="Start OpenVLA in simulation"
        leadResourceEntry="vla-start"
      >
        <VlaModelIndex entries={vlaModelEntries} tactileEvidence={tactileVlaEvidenceEntries} />
      </SeoTopicArticle>
    </>
  );
}
