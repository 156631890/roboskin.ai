import { notFound } from 'next/navigation';
import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';
import SeoTopicArticle from '@/components/SeoTopicArticle';
import Procurement from '@/components/Procurement';

const page=getSeoTopicPage('/embodied-ai');
export function generateMetadata() {
  if (!page) notFound();
  return buildSeoTopicMetadata(page);
}
export default function Page(){
  if (!page) notFound();
  return <SeoTopicArticle page={page} leadHref="#procurement" leadLabel="Compare data collection costs" leadContent={<Procurement id="brief-episodes"/>} />;
}
