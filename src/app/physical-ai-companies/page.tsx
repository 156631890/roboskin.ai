import SeoTopicArticle from '@/components/SeoTopicArticle';
import Procurement from '@/components/Procurement';
import { companyGuide as page } from '@/content/procurement-guides';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';

export const metadata = buildSeoTopicMetadata(page);

export default function Page() {
  return <SeoTopicArticle page={page} leadHref="#procurement" leadLabel="Compare 10 companies" leadContent={<Procurement id="brief-companies" />} />;
}
