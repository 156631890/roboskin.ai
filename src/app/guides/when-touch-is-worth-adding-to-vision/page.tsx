import { whenTouchGuide } from '@/content/when-touch-is-worth-adding-to-vision';
import { createSeoTopicRoute } from '@/lib/seo-topic-route';

const route = createSeoTopicRoute(whenTouchGuide);

export const generateMetadata = route.generateMetadata;
export default route.Page;
