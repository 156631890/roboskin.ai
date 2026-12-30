import { notFound } from 'next/navigation';
import { TimestampCheck } from '@/components/ObservationTools';
import SeoTopicArticle from '@/components/SeoTopicArticle';
import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';

const page = getSeoTopicPage('/guides/robot-touch-sensor');

export function generateMetadata() {
  if (!page) return {};
  return buildSeoTopicMetadata(page);
}

export default function RobotTouchSensorPage() {
  if (!page) notFound();
  return <SeoTopicArticle page={page} leadHref="#timestamp-check" leadLabel="Check reading intervals" leadContent={<TimestampCheck />} />;
}
