import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/guides/tactile-feedback-for-physical-ai'),
  'Tactile feedback for Physical AI topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
