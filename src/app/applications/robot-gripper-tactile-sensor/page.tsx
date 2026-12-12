import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(
  getSeoTopicPage('/applications/robot-gripper-tactile-sensor'),
  'Robot gripper tactile sensor topic not found',
);

export const generateMetadata = route.generateMetadata;
export default route.Page;
