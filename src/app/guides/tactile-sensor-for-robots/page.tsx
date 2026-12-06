import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/guides/tactile-sensor-for-robots'),
  'Tactile sensor for robots topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
