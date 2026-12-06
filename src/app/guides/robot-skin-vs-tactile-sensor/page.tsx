import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/guides/robot-skin-vs-tactile-sensor'),
  'Robot skin vs tactile sensor topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
