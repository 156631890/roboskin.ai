import { notFound } from 'next/navigation';
import { HandComparison } from '@/components/ContactExamples';
import SeoTopicArticle from '@/components/SeoTopicArticle';
import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';

const page = getSeoTopicPage('/robot-hands');

export function generateMetadata() {
  if (!page) return {};
  return buildSeoTopicMetadata(page);
}

export default function RobotHandsPage() {
  if (!page) notFound();
  return <SeoTopicArticle page={page} leadHref="#five-finger-comparison" leadLabel="Compare hands and grippers" leadContent={<HandComparison />} />;
}
