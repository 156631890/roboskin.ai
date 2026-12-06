import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/applications/soft-robotic-skin'),
  'Soft robotic skin topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
