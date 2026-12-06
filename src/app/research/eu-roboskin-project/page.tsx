import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/research/eu-roboskin-project'),
  'EU ROBOSKIN project record not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
