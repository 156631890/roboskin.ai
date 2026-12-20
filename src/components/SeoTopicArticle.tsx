import ModelTest, { modelTest } from '@/components/ModelTest';
import BuyingChecks, { buyingGuide } from '@/components/BuyingChecks';
import FramedImage from '@/components/FramedImage';
import Link from 'next/link';
import Image from 'next/image';
import type { ReactNode } from 'react';
import JsonLd from '@/components/JsonLd';
import EditorialReview from '@/components/EditorialReview';
import PageHeroVisual from '@/components/PageHeroVisual';
import type { SeoTopicPage } from '@/content/seo-topic-pages';
import { pageVisuals, site } from '@/content/site';
import { topicFaqPath, topicFaqs } from '@/content/topic-qa/index';
import { blogPosts } from '@/lib/blog-data';
import { buildSeoTopicGraph } from '@/lib/seo-topic';
import ArticleContents from '@/components/ArticleContents';
import { buildSectionIds } from '@/lib/article-headings';
import { relatedHubLinks } from '@/lib/structure-links';

type SeoTopicArticleProps = {
  page: SeoTopicPage;
  children?: ReactNode;
  leadContent?: ReactNode;
  leadHref?: string;
  leadLabel?: string;
  leadResourceEntry?: string;
};

export default function SeoTopicArticle({ page, children, leadContent, leadHref, leadLabel, leadResourceEntry }: SeoTopicArticleProps) {
  const buying = buyingGuide(page.path);
  const example = modelTest(page.path);
  const visual = pageVisuals[page.visualKey];
  const directory = page.path === '/sensors' ? {
    image: 'sensor', alt: 'Exploded concept view of the electrodes and flexible layers in a pressure sensor.',
    href: '#sensor-specifications', label: 'See specifications',
  } : page.path === '/datasets' ? {
    image: 'data', alt: 'Illustrative sequence of contact patterns on transparent plates.',
    href: '#dataset-file-checks', label: 'Check files and licenses',
  } : null;
  const relatedQuestions = topicFaqs.find((topic) => topic.entryPoint === page.path);
  const sectionIds = buildSectionIds(page.sections);
  const pathParts = page.path.split('/').filter(Boolean);
  const parentCrumb = pathParts.length > 1
    ? {
        href: pathParts[0] === 'guides' ? '/resources' : `/${pathParts[0]}`,
        label: pathParts[0] === 'guides' ? 'Guides' : pathParts[0].replaceAll('-', ' '),
      }
    : undefined;
  const paperBriefs = page.paperBriefIds
    ? page.paperBriefIds.map((id) => blogPosts.find((post) => post.id === id))
      .filter((post) => post !== undefined)
    : [];

  return (
    <>
      <JsonLd data={buildSeoTopicGraph(page)} />
      <article className={`seo-topic-article${page.path === '/datasets' ? ' citation-directory' : ''}`}>
        <section className="topic-intro" data-library={directory?.image}>
          <div className="container-shell topic-intro-layout">
            <div>
              <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-xs text-[#8e98a8]">
                <Link href="/" className="hover:text-white">Home</Link>
                {parentCrumb ? (
                  <>
                    <span aria-hidden="true">/</span>
                    <Link href={parentCrumb.href} className="capitalize hover:text-white">{parentCrumb.label}</Link>
                  </>
                ) : null}
                <span aria-hidden="true">/</span>
                <span aria-current="page" className="text-[#c8d1de]">{page.h1}</span>
              </nav>
              <p className="section-label">{page.kicker}</p>
              <h1 className="mt-5 text-4xl font-bold leading-tight text-white md:text-6xl">{page.h1}</h1>
              <p className="topic-deck">{page.introduction ?? page.description}</p>
              <div className="topic-actions">
                <Link href={leadHref ?? (leadContent ? '#dataset-explorer' : '#quick-answer')} data-resource-entry={leadResourceEntry} className="btn-primary">
                  {leadLabel ?? (leadContent ? 'Find and compare datasets' : 'Read the short answer')}
                </Link>
                {page.path === '/robot-vla-models' ? (
                  <a href="#openvla-action-decoder" className="btn-secondary">Decode an action without a GPU</a>
                ) : null}
                {directory ? (
                  <a href={directory.href} className="btn-secondary">{directory.label}</a>
                ) : buying ? <a href="#buying-checks" className="btn-secondary">
                  {buying.listingIds.length ? 'Check prices and kit contents' : ['data', 'capture'].includes(buying.id) ? 'Review buying criteria' : 'Compare hardware quotes'}
                </a> : example ? (
                  <a href="#model-test" className="btn-secondary">See the worked example</a>
                ) : <Link href="/research" className="btn-secondary">Browse research</Link>}
                {directory && buying && <a href="#buying-checks" className="btn-tertiary">Review buying criteria</a>}
                {!directory && <Link href="/contact?requestType=research" className="btn-tertiary">Submit a source</Link>}
              </div>
              {page.introduction && !page.revisionNote && page.schemaType !== 'TechArticle' ? <p className="mt-4 text-sm text-[#8e98a8]">Last updated: <time dateTime={page.updated}>{page.updated}</time></p> : null}
              {page.path === '/robot-vla-models' ? <p className="mt-4 text-sm text-soft">Sub-pages: <Link href="/vla/models" data-structure-position="subpages" className="underline">VLA model index</Link>, <Link href="/vla/timeline" data-structure-position="subpages" className="underline">VLA timeline</Link>, <Link href="/vla/concepts" data-structure-position="subpages" className="underline">VLA concepts</Link>.</p> : null}
              {['/robot-grippers', '/robot-tactile-sensors'].includes(page.path) ? <p className="mt-4 text-sm text-soft">Part of <Link href="/sensors" data-structure-position="subpage_parent" className="underline">tactile sensing</Link>: compare sensing principles before selecting a model or end effector.</p> : null}
              {page.path === '/tactile-ai' ? <p className="mt-4 text-sm text-[#c8d1de]">For sensor hardware and specs, see <Link href="/sensors" className="underline underline-offset-4">tactile sensing</Link>.</p> : null}
              {relatedQuestions && (
                <p className="mt-4 text-sm text-soft">
                  <Link href={topicFaqPath(relatedQuestions.slug)} className="text-accent underline underline-offset-4">{relatedQuestions.title}</Link>
                </p>
              )}
              {page.schemaType === 'TechArticle' || page.revisionNote ? (
                <p className="mt-4 text-sm text-[#8e98a8]">
                  {page.published ? <>Published <time dateTime={page.published}>{page.published}</time> | </> : null}
                  Updated <time dateTime={page.updated}>{page.updated}</time> by <Link href={site.editorial.path} rel="author" className="underline underline-offset-4">{site.editorial.name}</Link>
                </p>
              ) : null}
              {page.revisionNote ? (
                <details className="revision-note">
                  <summary>What changed</summary>
                  <p>{page.revisionNote}</p>
                </details>
              ) : null}
            </div>

            <div className="topic-visual">
              {directory ? (
                <figure>
                  <picture>
                    <source srcSet={`/generated/brand/roboskin-${directory.image}-540.webp 540w, /generated/brand/roboskin-${directory.image}-1080.webp 1080w`} sizes="(max-width: 840px) 114px, 36vw" />
                    <Image src={`/generated/brand/roboskin-${directory.image}-1080.webp`} alt={directory.alt} width={1080} height={720} loading="eager" />
                  </picture>
                  <figcaption>AI-generated concept</figcaption>
                </figure>
              ) : <PageHeroVisual visual={visual} priority />}
              {!page.startHere && !directory && !buying ? (
                <dl className="topic-stats">
                  <div><dt>{page.sections.length}</dt><dd>sections</dd></div>
                  <div><dt>{page.faqs.length}</dt><dd>questions</dd></div>
                  <div><dt>{page.relatedLinks.length}</dt><dd>next routes</dd></div>
                </dl>
              ) : null}
            </div>
          </div>
          {page.startHere ? (
            <div className="container-shell">
              <details className="topic-routes" open={!directory}>
                <summary><h2>{page.startHere.heading}</h2></summary>
                <nav aria-label={page.startHere.heading}>
                  <ul className="topic-route-list">
                    {page.startHere.links.map((link) => (
                      <li key={link.href}>
                        <Link href={link.href} data-search-route="true" className="font-semibold text-[#ffd5c5] underline underline-offset-4 hover:text-white">{link.label}</Link>
                        <p className="mt-1 text-sm leading-relaxed text-[#c8d1de]">{link.description}</p>
                      </li>
                    ))}
                  </ul>
                  {directory && (
                    <div className="topic-links">
                      <Link href="/research">Browse research</Link>
                      <Link href="/contact?requestType=research">Submit a source</Link>
                    </div>
                  )}
                </nav>
              </details>
            </div>
          ) : null}
        </section>

        {buying && !directory && <BuyingChecks item={buying} />}
        {example && page.path !== '/guides/robot-physics-models' && <ModelTest path={page.path} />}
        {leadContent}
        {buying && directory && <BuyingChecks item={buying} />}
        {page.path === '/guides/robot-physics-models' && <ModelTest path={page.path} />}

        <div className="container-shell">
          <ArticleContents sections={page.sections.map((section, index) => ({ heading: section.heading, id: sectionIds[index] }))} />
        </div>

        <section id="quick-answer" className="deferred-section pb-14 md:pb-20">
          <div className="container-shell grid gap-6 lg:grid-cols-[0.34fr_1fr]">
            <div>
              <p className="eyebrow">Short answer</p>
              <h2 className="mt-4 text-3xl font-bold text-white md:text-4xl">What you need to know</h2>
            </div>
            <div className="signal-panel p-6 md:p-8">
              <ol className="space-y-4">
                {page.quickAnswer.map((answer, index) => (
                  <li key={answer} className="grid gap-4 border-b border-white/8 pb-4 last:border-b-0 last:pb-0 md:grid-cols-[44px_1fr]">
                    <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#ff6b3d]/20 bg-[#ff6b3d]/8 font-mono text-sm font-bold text-[#f7f3e8]">
                      {index + 1}
                    </span>
                    <p className="text-base leading-relaxed text-[#c8d1de]">{answer}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="deferred-section pb-14 md:pb-20">
          <div className="container-shell grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-5">
              {page.sections.map((section, index) => (
                <section key={section.heading} id={sectionIds[index]} className="glass-card scroll-mt-24 p-6 md:p-8">
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#ff6b3d]">Topic {String(index + 1).padStart(2, '0')}</p>
                  <h2 className="mt-3 text-2xl font-semibold text-white md:text-3xl">{section.heading}</h2>
                  <div className="mt-4 space-y-4">
                    {section.body.map((paragraph) => (
                      <p key={paragraph} className="text-sm leading-relaxed text-[#c8d1de]">
                        {paragraph}
                      </p>
                    ))}
                    {section.contextLinks?.map((link) => (
                      <p key={link.href} className="text-sm leading-relaxed text-[#c8d1de]">
                        {link.before}<Link href={link.href} className="text-[#ffd5c5] underline underline-offset-4 hover:text-white">{link.label}</Link>{link.after}
                      </p>
                    ))}
                  </div>
                  {section.bullets ? (
                    <ul className="mt-5 grid gap-2">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="rounded-md border border-white/8 bg-[#020408] px-4 py-3 text-sm leading-relaxed text-[#d8dce4]">
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {section.table ? (
                    <div className="mt-6 overflow-x-auto rounded-md border border-white/10 bg-[#020408]" tabIndex={0} role="region" aria-label={`${section.heading} table`}>
                      <table className={`w-full ${section.table.headers.length > 6 ? 'min-w-[1560px]' : 'min-w-[720px]'} border-collapse text-left text-sm`}>
                        <thead className="border-b border-white/10 bg-white/[0.03]">
                          <tr>
                            {section.table.headers.map((header) => (
                              <th key={header} scope="col" className="px-4 py-3 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#ffd5c5]">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {section.table.rows.map((row, rowIndex) => (
                            <tr key={`${section.heading}-${row[0]}`} className="border-b border-white/8 last:border-b-0">
                              {row.map((cell, cellIndex) =>
                                cellIndex === 0 ? (
                                  <th key={`${rowIndex}-${cellIndex}`} scope="row" className="px-4 py-4 align-top font-semibold leading-relaxed text-white">
                                    {cell}
                                  </th>
                                ) : (
                                  <td key={`${rowIndex}-${cellIndex}`} className="px-4 py-4 align-top leading-relaxed text-[#c8d1de]">
                                    {cell}
                                  </td>
                                ),
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : null}
                  {section.subsections?.map((subsection) => (
                    <div key={subsection.heading} className="mt-7 border-t border-white/10 pt-6">
                      <h3 className="text-xl font-semibold text-white">{subsection.heading}</h3>
                      <div className="mt-3 space-y-4">
                        {subsection.body.map((paragraph) => <p key={paragraph} className="text-sm leading-relaxed text-[#c8d1de]">{paragraph}</p>)}
                      </div>
                      {subsection.links?.length ? <ul className="mt-4 space-y-2 text-sm leading-relaxed">{subsection.links.map((link) => (
                        <li key={link.href}><a href={link.href} className="text-[#ffd5c5] underline underline-offset-4 hover:text-white">{link.label}</a></li>
                      ))}</ul> : null}
                    </div>
                  ))}
                  {section.links?.length ? <ul className="mt-5 space-y-3 text-sm leading-relaxed">{section.links.map(link => <li key={link.href}><Link href={link.href} download={link.download} className="text-[#ffd5c5] underline underline-offset-4 hover:text-white">{link.label}</Link></li>)}</ul> : null}
                </section>
              ))}
            </div>

            <aside className="space-y-4">
              {page.schemaType === 'TechArticle' ? <EditorialReview className="signal-panel p-5" /> : null}
              <div className="signal-panel p-5">
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#ff6b3d]">Related routes</p>
                <div className="mt-4 space-y-3">
                  {page.relatedLinks.map((link) => (
                    <Link key={link.href} href={link.href} className="block rounded-md border border-white/8 bg-[#020408] p-4 transition-colors hover:bg-white/[0.04]">
                      <span className="block text-sm font-semibold text-white">{link.label}</span>
                      <span className="mt-1 block text-xs leading-relaxed text-[#8e98a8]">{link.description}</span>
                    </Link>
                  ))}
                </div>
              </div>

              {page.sources?.length ? (
                <div className="signal-panel p-5">
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#ff6b3d]">Source paths</p>
                  <div className="mt-4 space-y-3">
                    {page.sources.map((source) => (
                      <a key={source.href} href={source.href} target="_blank" rel="noreferrer" className="block text-sm font-semibold leading-relaxed text-[#ffd5c5] hover:text-white">
                        {source.label} {'->'}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </aside>
          </div>
        </section>

        {children}

        {paperBriefs.length ? (
          <section className="deferred-section pb-14 md:pb-20">
            <div className="container-shell">
              <div className="mb-5">
                <p className="eyebrow">Paper routes</p>
                <h2 className="mt-4 text-3xl font-bold text-white md:text-4xl">Start with source-backed RoboSkin briefs</h2>
              </div>
              <div className="signal-panel overflow-hidden p-0">
                {paperBriefs.map((post) => (
                  <Link key={post.id} href={`/research/${post.id}`} className="grid gap-5 border-b border-white/8 p-5 last:border-b-0 md:grid-cols-[176px_1fr] md:p-6">
                    <span className="relative block aspect-[16/10] overflow-hidden rounded-md border border-white/10 bg-[#020408]">
                      <FramedImage src={post.image} alt="" sizes="176px" className="object-cover" />
                    </span>
                    <span>
                      <span className="block font-mono text-xs uppercase tracking-[0.12em] text-[#8e98a8]">{post.category} / {post.updated}</span>
                      <span className="mt-3 block text-xl font-semibold text-white">{post.title}</span>
                      <span className="mt-2 block text-sm leading-relaxed text-[#c8d1de]">{post.excerpt}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="deferred-section pb-14 md:pb-20">
          <div className="container-shell">
            <div className="mb-5">
              <p className="eyebrow">Common questions</p>
              <h2 className="mt-4 text-3xl font-bold text-white md:text-4xl">FAQ for this topic</h2>
            </div>
            <div className="signal-panel overflow-hidden p-0">
              {page.faqs.map((faq, index) => (
                <section key={faq.question} className="grid gap-5 border-b border-white/8 p-5 last:border-b-0 md:grid-cols-[80px_0.42fr_1fr] md:p-7">
                  <span className="font-mono text-sm font-semibold text-[#ff6b3d]">{String(index + 1).padStart(2, '0')}</span>
                  <h3 className="text-xl font-semibold text-white">{faq.question}</h3>
                  <div className="text-sm leading-relaxed text-[#c8d1de]">
                    <p>{faq.answer}</p>
                    {faq.sources?.length ? <ul aria-label="Answer sources" className="mt-3 space-y-2">{faq.sources.map((source) => (
                      <li key={source.href}><a href={source.href} className="text-[#ffd5c5] underline underline-offset-4 hover:text-white">{source.label}</a></li>
                    ))}</ul> : null}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </section>
        {relatedHubLinks[page.path] ? <section className="container-shell pb-14" aria-label="Related">
          <h2 className="text-2xl font-semibold text-white">Related</h2>
          <nav className="mt-4 flex flex-wrap gap-4" aria-label="Related hubs">
            {relatedHubLinks[page.path].map((link) => <Link key={link.href} href={link.href} data-structure-position="related_block" className="text-[#ffd5c5] underline underline-offset-4 hover:text-white">{link.label}</Link>)}
          </nav>
        </section> : null}
      </article>
    </>
  );
}
