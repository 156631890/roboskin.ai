import { getSeoTopicPage } from '@/content/seo-topic-pages';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(getSeoTopicPage('/guides/optical-vs-capacitive-tactile-sensors'));

export const generateMetadata = route.generateMetadata;
export default route.Page;
