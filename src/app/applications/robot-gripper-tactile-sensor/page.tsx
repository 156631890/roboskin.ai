import { notFound } from 'next/navigation';
import SeoTopicArticle from '@/components/SeoTopicArticle';
import { RecoveryTime } from '@/components/SensorChecks';
import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';

const page = getSeoTopicPage('/applications/robot-gripper-tactile-sensor');

export function generateMetadata() {
  return page ? buildSeoTopicMetadata(page) : { title: 'Robot gripper tactile sensor topic not found' };
}

export default function GripperSensorGuide() {
  if (!page) notFound();
  return <SeoTopicArticle page={page} leadLabel="Check response time" leadHref="#response-window" leadContent={<RecoveryTime />} />;
}
