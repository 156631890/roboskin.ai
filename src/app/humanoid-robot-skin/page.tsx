import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/humanoid-robot-skin'),
  'Humanoid robot skin topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
