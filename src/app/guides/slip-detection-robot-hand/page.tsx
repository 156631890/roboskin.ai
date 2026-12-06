import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/guides/slip-detection-robot-hand'),
  'Slip detection robot hand topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
