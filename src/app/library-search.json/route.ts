import { seoTopicPages } from '@/content/seo-topic-pages';
import { seoRoutes } from '@/lib/seo';
import { blogPosts } from '@/lib/blog-data';
import { newsPosts } from '@/lib/news-data';
import { tactileSensorEntries } from '@/lib/tactile-sensors';
import { tactileDatasetEntries } from '@/lib/tactile-datasets';

// Ship a static, same-origin catalogue only when the reader opens search.
// Keep the full content modules on the server, and search terms off the wire.
export const dynamic = 'force-static';

export function GET() {
  return Response.json([
    ...seoRoutes.filter(({ index }) => index).map(({ path, title }) =>
      [path, title, path.startsWith('/guides/') ? 'Guide' : 'Library']),
    ...seoTopicPages.map(({ path, h1 }) => [path, h1, path.startsWith('/guides/') ? 'Guide' : 'Topic']),
    ...blogPosts.map(({ id, title }) => [`/research/${id}`, title, 'Research']),
    ...newsPosts.map(({ id, title }) => [`/news/${id}`, title, 'News']),
    ...tactileSensorEntries.map(({ id, name, principle }) => [`/sensors#sensor-${id}`, name, 'Sensor', principle]),
    ...tactileDatasetEntries.map(({ id, name, sensor }) => [`/datasets#dataset-${id}`, name, 'Dataset', sensor.join(' ')]),
  ]);
}
