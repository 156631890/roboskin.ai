import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ArticleBody from '@/components/ArticleBody';
import EditorialReview from '@/components/EditorialReview';
import FramedImage from '@/components/FramedImage';
import JsonLd from '@/components/JsonLd';
import { site } from '@/content/site';
import { getNewsPostById, newsPosts } from '@/lib/news-data';
import { getRelatedArticles } from '@/lib/related-articles';
import {
  buildGraphJsonLd,
  buildNewsArticleBreadcrumbJsonLd,
  buildNewsArticleJsonLd,
  buildNewsArticlePageJsonLd,
  buildSearchTitle,
  canonicalUrl,
  markdownTypes,
  socialImageUrl,
} from '@/lib/seo';
import { getResearchTopicLinks } from '@/lib/topic-graph';

type NewsArticlePageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const dynamicParams = false;

export function generateStaticParams() {
  return newsPosts.map((post) => ({
    id: post.id,
  }));
}

export async function generateMetadata({ params }: NewsArticlePageProps): Promise<Metadata> {
  const { id } = await params;
  const post = getNewsPostById(id);

  if (!post) {
    return {
      title: 'News brief not found',
    };
  }

  const url = canonicalUrl(`/news/${post.id}`);

  return {
    title: buildSearchTitle(post.seoTitle ?? post.title),
    robots: { index: true, follow: true, googleBot: { index: true, follow: true, 'max-video-preview': -1, 'max-image-preview': 'large', 'max-snippet': -1 } },
    description: post.seoDescription ?? post.excerpt,
    authors: [{ name: post.author, url: canonicalUrl(site.editorial.path) }],
    category: post.category,
    keywords: post.technicalFocus,
    alternates: {
      canonical: url,
      types: markdownTypes(url),
    },
    openGraph: {
      title: post.seoTitle ?? post.title,
      description: post.seoDescription ?? post.excerpt,
      url,
      type: 'article',
      siteName: 'RoboSkin.ai',
      images: [{ url: socialImageUrl(post.image), alt: post.imageAlt ?? `Illustration for ${post.title}` }],
      publishedTime: post.date,
      modifiedTime: post.updated,
      authors: [canonicalUrl(site.editorial.path)],
      section: post.category,
      tags: post.technicalFocus,
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seoTitle ?? post.title,
      description: post.seoDescription ?? post.excerpt,
      images: [socialImageUrl(post.image)],
    },
  };
}

export default async function NewsArticlePage({ params }: NewsArticlePageProps) {
  const { id } = await params;
  const post = getNewsPostById(id);

  if (!post) {
    notFound();
  }

  const topicLinks = getResearchTopicLinks(post);
  const relatedPosts = getRelatedArticles(post, newsPosts);
  const hasTactileTopic = topicLinks.some((link) => [
    '/tactile-ai',
    '/datasets',
    '/benchmarks',
    '/sensors',
    '/robot-skin',
    '/tactile-foundation-models',
    '/humanoid-robot-skin',
    '/tactile-manipulation',
    '/visuo-tactile',
    '/physical-ai-touch',
  ].includes(link.href));
  const relatedNewsHeading = hasTactileTopic ? 'Related tactile robotics news' : 'Related robotics news';

  return (
    <>
      <JsonLd
        data={buildGraphJsonLd([
          buildNewsArticlePageJsonLd(post),
          buildNewsArticleBreadcrumbJsonLd(post),
          buildNewsArticleJsonLd(post),
        ])}
      />
      <article className="article-page news-article">
        <div className="container-shell">
          <Link href="/news" className="article-backlink">
            {'<-'} Back to news
          </Link>

          <header className="article-masthead">
            <p className="article-meta">
              {post.category}
            </p>
            <h1>{post.title}</h1>
            <p className="article-deck">{post.excerpt}</p>
            <div className="news-byline">
              <Link href={site.editorial.path} rel="author">By {post.author}</Link>
              <span>Published <time dateTime={post.date}>{post.date}</time></span>
              {post.updated !== post.date && <span>Updated <time dateTime={post.updated}>{post.updated}</time></span>}
              <span>{post.readTime}</span>
            </div>
            <div className="news-source-context">
              {post.evidenceStatus && <span>{post.evidenceStatus}</span>}
              {post.sourceDate && <span>Source date: <time dateTime={post.sourceDate}>{post.sourceDate}</time></span>}
              <a href={post.sourceUrl} target="_blank" rel="noreferrer">Read the primary source ↗</a>
            </div>
            <div className="article-topics">
              {post.technicalFocus.map((topic) => <span key={topic}>{topic}</span>)}
            </div>
            {topicLinks.length > 0 && (
              <nav aria-label="Related topic links" className="mt-6 flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono uppercase tracking-[0.12em] text-[#8e98a8]">Related topic links</span>
                {topicLinks.map((link, index) => (
                  <span key={link.href} className="flex items-center gap-2">
                    <span aria-hidden="true" className="text-[#8e98a8]">{index === 0 ? ':' : '·'}</span>
                    <Link href={link.href} className="font-semibold text-[#ffd5c5] hover:text-white">{link.label}</Link>
                  </span>
                ))}
              </nav>
            )}
            {post.id === 'tacex-tactile-curiosity-robot-exploration' && (
              <nav aria-label="TacEx projects" className="col-span-full flex flex-wrap gap-4 text-accent underline underline-offset-4">
                <a href="#section-which-tacex-code-example-matches-the-paper">Exploration code and settings</a>
                <Link href="/guides/tacex-vs-tacto#simulator-files">TacEx simulator for Isaac Lab</Link>
              </nav>
            )}
            {post.id === 'dextag-tactile-guided-dexterous-retargeting' && (
              <nav aria-label="DexTaG results" className="col-span-full flex flex-wrap gap-4 text-accent underline underline-offset-4">
                <a href="#section-how-often-did-the-real-robot-place-each-tool">Robot trial counts</a>
                <a href="#section-how-many-simulation-runs-does-the-example-request">Simulation scripts and checkpoints</a>
              </nav>
            )}
          </header>

          <figure className="article-cover">
            <div className="news-cover-image">
            <FramedImage
              src={post.image}
              alt={post.imageAlt ?? `Illustration for ${post.title}`}
              priority
              sizes="(min-width: 1280px) 1120px, 100vw"
              className="object-cover"
            />
            </div>
            <figcaption>{post.imageCaption ?? 'Explanatory illustration for this brief; technical evidence is in the cited sources.'}</figcaption>
          </figure>

          <div className="article-grid">
            <div className="article-reading-surface">
              <ArticleBody content={post.content} hubBacklink openingSectionHeading={post.openingSectionHeading} />
            </div>

            <aside className="article-rail">
              <EditorialReview author={post.author} />
              <div className="article-rail-block">
                <p>Sources</p>
                <div>
                  {post.sources.map((source) => (
                    <a key={source.url} href={source.url} target="_blank" rel="noreferrer" className="block text-sm font-semibold leading-relaxed text-accent hover:text-white">
                      {source.title}
                    </a>
                  ))}
                </div>
              </div>
              <div className="article-rail-block">
                <p>Next step</p>
                <Link href="/editorial-policy">Editorial standards and corrections {'->'}</Link>
                <Link href="/rss">Follow research updates via RSS {'->'}</Link>
                <Link href="/contact?requestType=research">
                  Send a research note {'->'}
                </Link>
                <Link href="/research">
                  Explore research briefs {'->'}
                </Link>
              </div>
            </aside>
          </div>

          {relatedPosts.length > 0 && <section className="article-related" aria-labelledby="related-news-heading">
            <p className="eyebrow">Continue the topic</p>
            <h2 id="related-news-heading" className="mt-4 text-3xl font-bold text-white">{relatedNewsHeading}</h2>
            <div>
              {relatedPosts.map((related) => (
                <Link key={related.id} href={`/news/${related.id}`} className="article-related-card">
                  <span className="relative block aspect-video border-b border-white/8 bg-[#020408]">
                    <FramedImage src={related.image} alt="" sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
                  </span>
                  <span className="block p-5">
                    <span className="font-mono text-xs uppercase tracking-[0.12em] text-[#8e98a8]">{related.category}</span>
                    <span className="mt-2 block font-semibold leading-snug text-white">{related.title}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>}
        </div>
      </article>
    </>
  );
}
