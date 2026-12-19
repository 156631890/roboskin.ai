import SeoTopicArticle from '@/components/SeoTopicArticle';
import SlideLab from '@/components/SlideLab';
import { robotPhysicsGuide as page } from '@/content/robot-physics-guide';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';

export const metadata = buildSeoTopicMetadata(page);

export default function RobotPhysicsPage() {
  return <SeoTopicArticle page={page} leadHref="#friction-lab" leadLabel="Try the sliding block" leadContent={<SlideLab />} />;
}
