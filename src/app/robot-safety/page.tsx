import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/robot-safety'),
  'Robot safety topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
