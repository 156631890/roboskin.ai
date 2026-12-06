import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/guides/robot-touch-sensor'),
  'Robot touch sensor topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
