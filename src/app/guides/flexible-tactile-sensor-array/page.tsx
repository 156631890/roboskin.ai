import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/guides/flexible-tactile-sensor-array'),
  'Flexible tactile sensor array topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
