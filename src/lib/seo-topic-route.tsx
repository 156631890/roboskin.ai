import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SeoTopicArticle from '@/components/SeoTopicArticle';
import type { SeoTopicPage } from '@/content/seo-topic-pages';
import { buildSeoTopicMetadata } from '@/lib/seo-topic';

export function createSeoTopicRoute(page: SeoTopicPage | undefined, missingTitle?: string) {
  function generateMetadata(): Metadata {
    if (page) return buildSeoTopicMetadata(page);
    return missingTitle ? { title: missingTitle } : {};
  }

  function Page() {
    if (!page) notFound();
    return <SeoTopicArticle page={page} />;
  }

  return { generateMetadata, Page };
}
