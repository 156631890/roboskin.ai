import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/guides/tactile-sensor-benchmark-robot-manipulation'),
  'Tactile sensor benchmark topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
