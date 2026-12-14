import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import JsonLd from '@/components/JsonLd';
import { blogPosts } from '@/lib/blog-data';
import { buildBreadcrumbJsonLd, buildGraphJsonLd, buildPageJsonLd, buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata('/research');

const researchRouteCards = [
  {
    label: 'Research in progress',
    title: 'RoboSkin Working Papers',
    text: 'Explore research proposals developed for RoboSkin.ai, with versioned manuscripts, a reproducible synthetic decision example, and clear evidence status.',
    href: '/papers',
    ctaLabel: 'Browse working papers',
  },
  {
    label: 'Source boundary',
    title: 'Public sources stay visible',
    text: 'Each note keeps source attribution separate from RoboSkin.ai interpretation.',
  },
  {
    label: 'Evaluation lens',
    title: 'Claims are routed to checks',
    text: 'Performance, durability, and integration language is framed as evidence to verify.',
  },
  {
    label: 'Organization map',
    title: 'Trace source-listed institutional relationships',
    text: 'Trace source-listed universities, research labs, and companies to the robot AI models and primary evidence that support each relationship.',
    href: '/organizations',
    ctaLabel: 'Browse research organizations',
  },
  {
    label: 'Physical AI route',
    title: 'Tactile research supports physical-world AI',
    text: 'Use the Physical AI explainer to connect robot skin research, tactile sensing, and contact feedback without turning source notes into product claims.',
    href: '/physical-ai',
    ctaLabel: 'Open Physical AI contact-feedback route',
  },
  {
    label: 'Touch data route',
    title: 'Contact logs make research reusable',
    text: 'Use the touch-data guide to connect tactile papers to contact events, timestamps, body frames, calibrated values, and robot actions.',
    href: '/physical-ai-touch',
    ctaLabel: 'Trace Physical AI touch data',
  },
  {
    label: 'Project history',
    title: 'Separate the EU ROBOSKIN project from RoboSkin.ai',
    text: 'Use the source-backed FP7 project record for grant dates, funding, partners, the 2013 Springer chapter, and a clear no-affiliation boundary.',
    href: '/research/eu-roboskin-project',
    ctaLabel: 'Open the EU ROBOSKIN project record',
  },
];

export default function ResearchPage() {
  const posts = blogPosts.slice().sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  const categories = posts.reduce<Record<string, typeof posts>>((acc, item) => {
    (acc[item.category] ??= []).push(item);
    return acc;
  }, {});
  const categoryEntries = Object.entries(categories).sort(([a], [b]) => a.localeCompare(b));
  const focusCount = new Set(posts.flatMap((post) => post.technicalFocus)).size;
  const sourceCount = new Set(posts.map((post) => post.sourceUrl)).size;

  const researchStats = [
    { value: String(posts.length), label: 'technical briefs' },
    { value: String(categoryEntries.length), label: 'research lanes' },
    { value: String(sourceCount), label: 'source paths' },
    { value: String(focusCount), label: 'focus terms' },
  ];

  return (
    <>
      <JsonLd data={buildGraphJsonLd([buildPageJsonLd('/research'), buildBreadcrumbJsonLd('/research')])} />
      <section className="research-library-intro py-14 md:py-20">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.78fr_1.02fr] lg:items-center">
          <div>
            <span className="eyebrow">Research</span>
            <h1 className="mt-5 text-4xl font-bold leading-tight text-white md:text-6xl">
              Tactile robotics research: methods, results, and limitations
            </h1>
            <p className="mt-5 max-w-3xl text-base leading-relaxed text-[#c8d1de]">
              Read paper reviews across robot skin, tactile sensing, manipulation, and robot learning.
              Each review explains the method, what the authors measured, where the evidence stops,
              and which primary sources to consult before attempting a reproduction.
            </p>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-[#8e98a8]">
              To compare contact responses, check <Link href="/research/reflexarc-tactile-reflex-latency-humanoid-control-2026" className="text-accent underline">ReflexArc command timing</Link> and
              the <Link href="/research/adept-visuo-tactile-dexterity-rl-2026" className="text-accent underline">ADEPT insertion trials</Link>. One measures latency, the other counts completed insertions.
            </p>
            <div className="research-library-actions mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="#research-notes" className="btn-primary w-full sm:w-auto">
                Browse paper reviews
              </Link>
              <Link href="/papers" className="btn-secondary w-full sm:w-auto">
                RoboSkin Working Papers
              </Link>
              <Link href="/research/robot-skin-papers" className="btn-secondary w-full sm:w-auto">
                Recent papers and lab sources
              </Link>
              <Link href="/research-index" className="btn-secondary w-full sm:w-auto">
                Browse the tactile research index
              </Link>
              <Link href="/glossary" className="btn-secondary w-full sm:w-auto">
                Map tactile sensing terminology
              </Link>
              <Link href="/contact?requestType=research" className="btn-tertiary w-full sm:w-auto">
                Submit a Source
              </Link>
            </div>
          </div>

          <div className="grid gap-4">
            <figure className="contact-material">
              <Image src="/generated/brand/roboskin-material-cyber-v3.webp"
                alt="Concept rendering of flexible electronic skin layers, with a sensor matrix and fine conductors."
                fill priority sizes="(max-width: 1023px) 100vw, 54vw" />
              <figcaption>Material study 02 / AI-generated concept</figcaption>
            </figure>
            <dl className="grid gap-3 sm:grid-cols-4">
              {researchStats.map((item) => (
                <div key={item.label} className="signal-panel p-4">
                  <dt className="font-mono text-lg font-semibold text-white">{item.value}</dt>
                  <dd className="mt-1 text-xs uppercase tracking-[0.12em] text-[#8e98a8]">{item.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section id="reading-a-research-result" className="pb-12 pt-8 scroll-mt-28">
        <div className="container-shell">
          <h2 className="text-2xl font-semibold text-white md:text-3xl">{"Read a result through its measurement contract"}</h2>
          <p className="mt-4 max-w-4xl text-sm leading-relaxed text-soft">{"Start with the question the experiment actually answers. A perception score, successful rollout and available download are different findings. These examples show how to use the library without turning unlike experiments into a ranking."}</p>
          <div className="mt-6 overflow-x-auto rounded-md border border-white/10" tabIndex={0} role="region" aria-label="Read a result through its measurement contract">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm"><thead><tr><th scope="col" className="border-b border-white/10 px-4 py-3 text-white">{"Question"}</th><th scope="col" className="border-b border-white/10 px-4 py-3 text-white">{"Evidence to retain"}</th><th scope="col" className="border-b border-white/10 px-4 py-3 text-white">{"Worked example"}</th></tr></thead><tbody>
              <tr><th scope="row" className="border-b border-white/10 px-4 py-4 align-top font-semibold text-white">{"What is the unit being scored?"}</th><td className="border-b border-white/10 px-4 py-4 align-top leading-relaxed text-soft">{"Identify a complete trial, subtask score, object, frame or episode. A partial-completion mean is not a percentage of fully completed trials."}</td><td className="border-b border-white/10 px-4 py-4 align-top"><Link href="/research/t-rex-tactile-reactive-dexterous-manipulation-2026" className="text-accent underline underline-offset-4">{"T-Rex metric interpretation"}</Link></td></tr>
              <tr><th scope="row" className="border-b border-white/10 px-4 py-4 align-top font-semibold text-white">{"Which measurements share a denominator?"}</th><td className="border-b border-white/10 px-4 py-4 align-top leading-relaxed text-soft">{"Read each task and training condition separately. Do not convert a sim-to-real improvement on one task into a claim of universal superiority."}</td><td className="border-b border-white/10 px-4 py-4 align-top"><Link href="/research/softmimicgen-synthetic-data-sim-to-real-2026" className="text-accent underline underline-offset-4">{"SoftMimicGen task-by-task comparison"}</Link></td></tr>
              <tr><th scope="row" className="border-b border-white/10 px-4 py-4 align-top font-semibold text-white">{"Which artifacts are actually accessible?"}</th><td className="border-b border-white/10 px-4 py-4 align-top leading-relaxed text-soft">{"Separate a project link, repository contents, sample metadata, full data and weights. Record the license for the artifact you plan to use."}</td><td className="border-b border-white/10 px-4 py-4 align-top"><Link href="/news/haco-haptic-active-compliance-dexterous-manipulation" className="text-accent underline underline-offset-4">{"HACo code and sample scope"}</Link></td></tr>
            </tbody></table>
          </div>
          <p className="mt-5 max-w-4xl text-sm leading-relaxed text-soft">{"The counts above describe this library, not all tactile robotics literature or independent reproductions. Review dates and paper versions belong to each article. Follow a primary source when you need its complete protocol; use our interpretation as a reading aid, not a substitute for that protocol."}</p>
          <div className="mt-5 flex flex-wrap gap-4 text-sm"><Link href="/methodology" className="text-accent underline underline-offset-4">{"Evidence and denominator checks"}</Link><Link href="/datasets" className="text-accent underline underline-offset-4">{"Data access and reuse conditions"}</Link><Link href="/papers" className="text-accent underline underline-offset-4">{"RoboSkin working papers, separately labeled"}</Link></div>
          <p className="mt-5 text-xs text-soft">Reading guidance updated <time dateTime="2026-11-04">November 4, 2026</time>.</p>
        </div>
      </section>

      <section className="research-library-notes container-shell" aria-label="Research reading routes">
        <details className="contact-fold">
          <summary><span>↳</span><h2>About the research, sources &amp; related routes</h2><span className="contact-fold-icon" aria-hidden="true" /></summary>
          <div className="contact-fold-body grid gap-4 md:grid-cols-3">
          {researchRouteCards.map((card) => (
            <article key={card.title} className="signal-panel p-6">
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#ff6b3d]">{card.label}</p>
              <h3 className="mt-3 text-xl font-semibold text-white">{card.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#8e98a8]">{card.text}</p>
              {'href' in card ? (
                <Link href={card.href} className="mt-5 inline-flex text-sm font-semibold text-[#ff6b3d] hover:text-white">
                  {card.ctaLabel} {'->'}
                </Link>
              ) : null}
            </article>
          ))}
          </div>
        </details>
      </section>

      <section id="research-notes" className="pb-20">
        <div className="research-review-list container-shell space-y-9">
          <details className="contact-fold research-topic-picker">
            <summary><span>↳</span><h2>Browse {categoryEntries.length} research topics</h2><span className="contact-fold-icon" aria-hidden="true" /></summary>
            <nav className="research-lane-navigation" aria-label="Browse research by topic">
              <div>{categoryEntries.map(([category, items], index) => (
                <a key={category} href={`#research-lane-${index + 1}`}>{category}<span>{items.length}</span></a>
              ))}</div>
            </nav>
          </details>
          {categoryEntries.map(([category, items], index) => (
            <section key={category} id={`research-lane-${index + 1}`} className="scroll-mt-24">
              <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#ff6b3d]">Research lane</p>
                  <h2 className="mt-2 text-2xl font-semibold text-white">{category}</h2>
                </div>
                <Link href="/contact?requestType=research" className="text-sm font-semibold text-[#ff6b3d] hover:text-white">
                  Submit source context {'->'}
                </Link>
              </div>

              <div className="signal-panel overflow-hidden p-0">
                {items.map((post) => (
                  <article key={post.id} className="grid gap-5 border-b border-white/8 p-5 last:border-b-0 md:grid-cols-[184px_1fr] md:p-6">
                    <Link href={`/research/${post.id}`} aria-label={`Read: ${post.title}`} className="relative block aspect-[16/10] overflow-hidden rounded-md border border-white/10 bg-[#020408]">
                      <Image src={post.image} alt="" fill sizes="184px" className="object-cover transition-transform duration-300 hover:scale-[1.03]" />
                    </Link>
                    <div>
                      <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#8e98a8]">
                        {post.date} / {post.readTime}
                      </p>
                      <h3 className="mt-3 text-xl font-semibold leading-snug text-white"><Link href={`/research/${post.id}`}>{post.title}</Link></h3>
                      <p className="mt-2 max-w-4xl text-sm leading-relaxed text-[#c8d1de]">{post.excerpt}</p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {post.technicalFocus.slice(0, 4).map((topic) => (
                          <span key={topic} className="rounded-md border border-white/8 bg-[#020408] px-3 py-1 text-xs text-[#c8d1de]">
                            {topic}
                          </span>
                        ))}
                      </div>
                      <div className="mt-5 flex flex-wrap gap-4">
                        <Link href={`/research/${post.id}`} className="text-sm font-semibold text-[#ff6b3d] hover:text-white">
                          Read robot skin research brief {'->'}
                        </Link>
                        <a href={post.sourceUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-white hover:text-[#f7c4af]">
                          Source {'->'}
                        </a>
                        <Link href="/resources" className="text-sm font-semibold text-white hover:text-[#f7c4af]">
                          Resource route {'->'}
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section className="pb-20">
        <div className="container-shell">
          <div className="signal-panel p-8 text-center md:p-11">
            <p className="eyebrow border-white/10 bg-white/5 text-white">Source correction path</p>
            <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-bold text-white md:text-4xl">Need more context?</h2>
            <p className="mx-auto mt-4 max-w-2xl text-[#8e98a8]">
              Share a source, correction, or terminology route so the site can stay accurate and clearly framed.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/contact?requestType=research" className="btn-primary w-full sm:w-auto">
                Submit a Source
              </Link>
              <Link href="/glossary" className="btn-secondary w-full sm:w-auto">
                Read the glossary
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
