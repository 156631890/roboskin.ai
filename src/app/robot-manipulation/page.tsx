import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/robot-manipulation'),
  'Robot manipulation topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
