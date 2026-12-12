import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/guides/robot-skin-vs-e-skin'),
  'Robot skin vs e-skin topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
