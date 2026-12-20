import type { Metadata } from 'next';
import './home.css';
import Image from 'next/image';
import Link from 'next/link';
import CollectionSymbol from '@/components/CollectionSymbol';
import IntentLink from '@/components/IntentLink';
import JsonLd from '@/components/JsonLd';
import ResearchResourceActions from '@/components/ResearchResourceActions';
import AiRobotClosedLoop from '@/components/AiRobotClosedLoop';
import HomeBrandFilm from '@/components/HomeBrandFilm';
import { AuthorityIndex, DirectAnswerSection } from '@/components/IndustryVisuals';
import {
  authorityLinkGroups, directAnswerBlocks, homeBrandAssets, homeAiRobotLoop,
  homeKnowledgeMap, homeResearchWatch, homeRoboticsIntelligence,
} from '@/content/site';
import { blogPosts } from '@/lib/blog-data';
import { newsPosts } from '@/lib/news-data';
import { researchIndexEntries } from '@/lib/research-index';
import { tactileBenchmarkEntries } from '@/lib/tactile-benchmarks';
import { tactileDatasetEntries } from '@/lib/tactile-datasets';
import { datasetAudit, hasManifestAndTerms } from '@/lib/dataset-evidence.mjs';
import { tactileSensorEntries } from '@/lib/tactile-sensors';
import { homeTopicHubs } from '@/lib/structure-links';
import {
  buildBreadcrumbJsonLd, buildFaqJsonLd, buildGraphJsonLd,
  buildHomePhysicalAiRoutesJsonLd, buildPageJsonLd, buildPageMetadata,
  buildPhysicalAiDefinedTermJsonLd,
} from '@/lib/seo';

const heroSrcSet = [
  '/generated/brand/roboskin-touch-480.webp 480w',
  '/generated/brand/roboskin-touch-900.webp 900w',
  '/generated/brand/roboskin-touch-1200.webp 1200w',
  `${homeBrandAssets.hero.image} 1536w`,
].join(', ');

const homeRobotSkinFaq = directAnswerBlocks.slice(0, 3).map((item) => ({
  question: item.question, answer: item.answer, href: item.href, ctaLabel: item.ctaLabel,
}));

const homeAuthorityLinkGroups = authorityLinkGroups.map((group) => ({
  ...group,
  links: group.links.slice(0, group.title === 'Track the field' ? 5 : 4),
}));

const latestResearchSignals = [
  ...blogPosts.map((post) => ({ ...post, imageAlt: `Illustration for ${post.title}`, href: `/research/${post.id}`, label: 'Research brief' })),
  ...newsPosts.map((post) => ({ ...post, imageAlt: post.imageAlt ?? `Illustration for ${post.title}`, href: `/news/${post.id}`, label: 'Robotics news' })),
].sort((left, right) => right.date.localeCompare(left.date)).slice(0, 3);

const researchDatabases = [
  { label: 'Tactile sensors', count: tactileSensorEntries.length, icon: 'sensors', href: '/sensors' },
  { label: 'Datasets', count: tactileDatasetEntries.length, icon: 'datasets', href: '/datasets' },
  { label: 'Research records', count: researchIndexEntries.length, icon: 'research', href: '/research-index' },
  { label: 'Benchmarks', count: tactileBenchmarkEntries.length, icon: 'benchmarks', href: '/benchmarks' },
] as const;

const heroSizes = '(max-width: 760px) 100vw, (min-width: 1920px) 1400px, 72vw';
const documentedDatasets = tactileDatasetEntries.filter(hasManifestAndTerms).length;

export const metadata: Metadata = buildPageMetadata('/');

const readingGuide = {
  "id": "choose-evidence-route",
  "heading": "Start with the decision you need to make",
  "body": [
    "A sensor specification, a dataset record and a robot experiment answer different questions. Use the route that matches your decision, then follow its primary sources and stated limits. Directory counts describe the records included here; they are not market totals, quality rankings or counts of independently tested systems."
  ],
  "table": {
    "headers": [
      "Your decision",
      "Start with",
      "Evidence to carry forward"
    ],
    "rows": [
      [
        "Decide whether a camera needs help during a grasp",
        "Compare vision alone with vision plus touch on the same task",
        "Which failures happen after contact, and which action could change the outcome?"
      ],
      [
        "Choose a contact measurement",
        "Sensor records and application guides",
        "Exact configuration, calibration, timing and task requirements"
      ],
      [
        "Choose data or a model",
        "Dataset evidence and model guides",
        "Available artifacts, permissions, observation/action interfaces and transfer limits"
      ],
      [
        "Interpret a research claim",
        "Research briefs and benchmark records",
        "Source version, experimental conditions, metric and what remains untested"
      ]
    ]
  },
  "subsections": [
    {
      "heading": "Know what kind of evidence you are reading",
      "body": [
        "Author-reported experiments remain attributed to their authors. RoboSkin.ai tutorials identify synthetic fixtures and software checks separately from hardware measurements. Our working paper is a research proposal with a synthetic decision benchmark; it is not a peer-reviewed robot evaluation. Use the editorial policy and source links to keep those distinctions visible."
      ]
    }
  ],
  "links": [
    {
      "label": "When is touch worth adding to robot vision?",
      "href": "/guides/when-touch-is-worth-adding-to-vision"
    },
    {
      "label": "Compare sensors and their evidence",
      "href": "/sensors"
    },
    {
      "label": "Inspect dataset access and formats",
      "href": "/datasets"
    },
    {
      "label": "Read a paper against its experiment",
      "href": "/research/robot-skin-papers#paper-claim-trace"
    },
    {
      "label": "Cite the RoboSkin Tactile Research Index",
      "href": "/research-index#research-index-citation-heading"
    },
    {
      "label": "Choose a first VLA robotics project",
      "href": "/robot-vla-models#first-vla-project"
    },
    {
      "label": "How we handle evidence and corrections",
      "href": "/editorial-policy"
    }
  ]
};

export default function Home() {
  return (
    <div className="robo-home">
      <link rel="preload" as="image" imageSrcSet={heroSrcSet}
        imageSizes={heroSizes} fetchPriority="high" />
      <JsonLd data={buildGraphJsonLd([
        buildPageJsonLd('/'), buildBreadcrumbJsonLd('/'), buildFaqJsonLd(homeRobotSkinFaq, '/'),
        buildPhysicalAiDefinedTermJsonLd(), buildHomePhysicalAiRoutesJsonLd(),
      ])} />

      <section className="touch-hero" aria-labelledby="home-heading">
        <div className="container-shell touch-stage">
          <div className="touch-copy">
            <p className="touch-byline">
              <svg width="35" height="16" viewBox="0 0 35 16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M2 7v2m5-5v8m5-10v12m5-9v6m5-8v10m5-7v4m5-3v2" />
              </svg>
              Independent robotics research
            </p>
            <h1 id="home-heading" aria-label="Robot skin and tactile AI for Physical AI and humanoid robots">
              Robot skin <span className="hero-emphasis">and tactile AI</span>{' '}
              <span className="touch-context">for Physical AI <span className="block sm:inline">and humanoid robots</span></span>
            </h1>
            <p className="touch-summary">Compare tactile sensors, explore robot learning datasets and check the evidence behind each study.</p>
            <div className="touch-actions">
              <Link href="/sensors#task-selector" className="btn-primary">
                Compare sensors
                <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M3 10h14m-6-6 6 6-6 6" />
                </svg>
              </Link>
              <Link href="/datasets#dataset-explorer" className="btn-secondary">Explore datasets</Link>
            </div>
          </div>
          <figure className="touch-figure">
            <picture>
              <source srcSet={heroSrcSet} sizes={heroSizes} />
              <Image src={homeBrandAssets.hero.image} alt={homeBrandAssets.hero.imageAlt} fill loading="eager" fetchPriority="high" />
            </picture>
            <Link href="/robot-skin" className="touch-point">
              <svg viewBox="0 0 84 40" width="84" height="40" fill="none" aria-hidden="true">
                <path d="M9 32h17l25-25h33" stroke="currentColor" strokeWidth="1.3" />
                <circle cx="9" cy="32" r="6" fill="currentColor" stroke="white" strokeWidth="3" />
              </svg>
              <span>How robot skin works <span aria-hidden="true">↗</span></span>
            </Link>
            <figcaption>AI-generated concept</figcaption>
          </figure>
        </div>
      </section>

      <nav className="collection-strip" aria-label="RoboSkin research databases">
        <div className="container-shell">
          {researchDatabases.map((item) => (
            <IntentLink key={item.href} href={item.href}>
              <CollectionSymbol name={item.icon} />
              <span><strong>{item.count}</strong>{' '}{item.label}</span>
              <svg aria-hidden="true" width="17" height="17" viewBox="0 0 16 16" stroke="currentColor" strokeWidth="1.45" fill="none">
                <path d="M3 13 13 3M3 3h10v10" />
              </svg>
            </IntentLink>
          ))}
        </div>
      </nav>

      <section id="latest-research" className="contact-section contact-dispatch-section" aria-labelledby="latest-heading">
        <div className="container-shell">
          <div className="contact-section-heading">
            <h2 id="latest-heading">New research on robot touch</h2>
            <div className="contact-section-aside"><Link href="/news">All news <span aria-hidden="true">↗</span></Link><Link href="/research">Browse research briefs <span aria-hidden="true">↗</span></Link></div>
          </div>
          <div className="contact-dispatches" role="group" aria-label="Newest robotics research briefs">
            {latestResearchSignals.map((signal) => (
              <article key={signal.href} className="contact-dispatch">
                <div className="contact-dispatch-meta"><span>{signal.label}</span><time dateTime={signal.date}>{signal.date}</time></div>
                <h3><Link href={signal.href}>{signal.title}</Link></h3>
                <p>{signal.excerpt}</p>
                {signal.image ? (
                  <Link href={signal.href} className="contact-dispatch-image" aria-label={`View illustration and sources: ${signal.title}`}>
                    <Image src={signal.image} alt={signal.imageAlt} fill sizes="(max-width: 760px) 100vw, 30vw" />
                  </Link>
                ) : null}
                <div className="contact-dispatch-foot"><span>{signal.technicalFocus[0]}</span><Link href={signal.href} aria-label={`Read: ${signal.title}`}>Read {signal.technicalFocus[0]} brief <span aria-hidden="true">↗</span></Link></div>
              </article>
            ))}
          </div>
          <aside className="touch-audit" aria-label="Tactile dataset audit">
            <p className="mb-2 text-sm">RoboSkin dataset review · <time dateTime={datasetAudit.compiledAt}>{datasetAudit.compiledAt}</time></p>
            <p>
              <Link className="font-semibold text-white underline underline-offset-4" href="/datasets#datasets-by-license">{documentedDatasets} of {tactileDatasetEntries.length} tactile dataset records</Link> have both a public file listing and documented data terms.
              A listing alone can overstate what you get. We opened <Link className="underline underline-offset-4" href="/datasets#clamp-file-check">the five smallest CLAMP device archives</Link> and found only empty folders.
            </p>
          </aside>
        </div>
      </section>

      <HomeBrandFilm />

    <section id={readingGuide.id} className="pb-14">
      <div className="container-shell">
        <div className="signal-panel p-6 md:p-8">
          <p className="text-sm text-soft">Reading guide updated December 7, 2026.</p>
          <h2 className="mt-4 text-3xl font-semibold text-white">{readingGuide.heading}</h2>
          {readingGuide.body.map((text) => <p key={text} className="mt-4 leading-relaxed text-soft">{text}</p>)}
          <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label={readingGuide.heading}>
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead><tr>{readingGuide.table.headers.map((text) => <th key={text} scope="col" className="border-b border-white/10 p-4 text-white">{text}</th>)}</tr></thead>
              <tbody>{readingGuide.table.rows.map((row) => <tr key={row[0]}>{row.map((text, index) => index === 0 ? <th key={text} scope="row" className="border-b border-white/10 p-4 align-top text-white">{text}</th> : <td key={text} className="border-b border-white/10 p-4 align-top leading-relaxed text-soft">{text}</td>)}</tr>)}</tbody>
            </table>
          </div>
          {readingGuide.subsections.map((section) => <div key={section.heading} className="mt-6"><h3 className="text-xl font-semibold text-white">{section.heading}</h3>{section.body.map((text) => <p key={text} className="mt-3 leading-relaxed text-soft">{text}</p>)}</div>)}
          <nav className="reading-shortcuts" aria-label="Research shortcuts">
            <Link href="/research-index#research-explorer">Compare research evidence</Link>
            <Link href="/datasets#datasets-by-license">Check dataset licenses</Link>
            <Link href="/guides/lerobot-dataset-format#public-episode">Inspect a real LeRobot episode</Link>
            <a href="#latest-research">Latest research</a>
          </nav>
          <ul className="mt-6 grid gap-3">{readingGuide.links.map((link) => <li key={link.href}><Link href={link.href} className="text-sm font-semibold text-[#ffd5c5] underline underline-offset-4">{link.label}</Link></li>)}</ul>
        </div>
      </div>
    </section>

      <section className="contact-field" aria-labelledby="field-heading">
        <div className="container-shell contact-section">
          <div className="contact-section-heading">
            <div><h2 id="field-heading">From surface to intelligence.</h2></div>
            <p className="contact-heading-description">Robot Skin → Tactile AI → Physical AI<br />Choose a starting point. Follow the evidence.</p>
          </div>
          <div className="contact-field-grid">
            <div className="contact-field-intro">
              <figure className="contact-material">
                <Image src="/generated/brand/roboskin-material-cyber-v3.webp"
                  alt="Concept rendering of flexible tactile sensing layers with fine conductors and a sensor matrix."
                  fill sizes="(max-width: 800px) 100vw, 40vw" />
                <figcaption>Material study 02 / AI-generated concept</figcaption>
              </figure>
              <h3>Robot skin turns contact into information</h3>
              <p>Robot skin supplies observations at contact surfaces across hands, grippers and bodies. Pressure, shear or slip estimates depend on the sensor and processing pipeline; their usefulness depends on the task and controller.</p>
              <Link href="/robot-skin" className="contact-text-link">Start with the fundamentals <span aria-hidden="true">↗</span></Link>
            </div>
            <nav className="contact-field-routes" aria-label="Core research topics">
              {homeKnowledgeMap.map((item, index) => (
                <div key={item.title} className="contact-field-route">
                  <span className="contact-route-number">{String(index + 1).padStart(2, '0')}</span>
                  <div><Link href={item.href ?? '/research'} className="home-card-link"><span className="contact-route-title">{item.title}</span></Link><small>{item.description}</small></div>
                  <span className="contact-arrow" aria-hidden="true">↗</span>
                </div>
              ))}
            </nav>
          </div>
          <nav className="home-topic-rail" aria-label="Robotics intelligence topics">
            {homeRoboticsIntelligence.map((topic, index) => (
              <Link key={topic.href} href={topic.href ?? '/research'}><span>{String(index + 1).padStart(2, '0')}</span><strong>{topic.title}</strong><small aria-hidden="true">↗</small></Link>
            ))}
          </nav>
          <section className="mt-8" aria-labelledby="topic-hubs-heading">
            <h2 id="topic-hubs-heading" className="quiet-label">Topic hubs</h2>
            <nav className="home-topic-rail" aria-label="Topic hubs">
              {homeTopicHubs.map((hub) => <div key={hub.href} className="signal-panel p-4"><IntentLink href={hub.href} data-structure-position="home_hub" className="font-semibold text-white underline underline-offset-4">{hub.label}</IntentLink><p className="mt-2 text-sm text-soft">{hub.description}</p></div>)}
            </nav>
          </section>
        </div>
      </section>

      <section className="contact-section container-shell" aria-labelledby="working-paper-heading">
        <div className="contact-paper">
          <div className="contact-paper-index"><p className="quiet-label">RoboSkin Working Papers</p><span aria-hidden="true">WP—01</span><Link href="/papers">All working papers ↗</Link></div>
          <div className="contact-paper-copy"><p className="contact-paper-status">Research in progress / Version 0.2</p><h2 id="working-paper-heading">Interaction as<br />{' '}the Interface.</h2><p>When should a robot probe before acting? Explore our research proposal and its synthetic decision benchmark.</p><p className="contact-paper-boundary">Not peer reviewed · No physical-robot evaluation</p><Link href="/papers/interaction-as-the-interface" className="contact-text-link">Explore the proposal <span aria-hidden="true">↗</span></Link></div>
          <ol className="contact-paper-method" aria-label="Working paper materials"><li><span>01</span><strong>Read the proposal</strong><small>Versioned manuscript</small></li><li><span>02</span><strong>Inspect the experiment</strong><small>Synthetic decision benchmark</small></li><li><span>03</span><strong>Check the boundaries</strong><small>Methods & limitations</small></li></ol>
        </div>
      </section>

      <section className="contact-section contact-directory container-shell" aria-labelledby="directory-heading">
        <div className="contact-section-heading"><div><h2 id="directory-heading">Go a layer deeper.</h2></div><Link href="/resources" className="contact-text-link">View RoboSkin library <span aria-hidden="true">↗</span></Link></div>
        <div className="contact-tool-row">
          <div><span className="quiet-label">Hands-on learning</span><h3>Build with touch data.</h3><p>Start with a Python tactile-data exercise. Then explore ROS 2 messages, calibration and replay.</p></div>
          <Link href="/robotics-programming" className="btn-secondary">Open the learning path <span aria-hidden="true">↗</span></Link>
        </div>
        <details className="contact-fold">
          <summary><span>01</span><h3>How AI becomes robot action</h3><span className="contact-fold-icon" aria-hidden="true" /></summary>
          <div className="contact-fold-body"><p className="section-copy">Artificial intelligence supplies perception, prediction, reasoning, and action policies. Robotics supplies the sensors, controllers and physical feedback.</p><Link href="/ai-robotics" className="contact-text-link">Open the AI and robotics field guide ↗</Link><AiRobotClosedLoop stages={homeAiRobotLoop} /></div>
        </details>
        <details className="contact-fold">
          <summary><span>02</span><h3>Find the right robot skin research route</h3><span className="contact-fold-icon" aria-hidden="true" /></summary>
          <div className="contact-fold-body"><AuthorityIndex groups={homeAuthorityLinkGroups} compactLinks /><nav className="contact-utility-links" aria-label="Research utilities"><Link href="/glossary">Open the glossary ↗</Link><Link href="/technology">Explore tactile AI technology ↗</Link><Link href="/research-index">Search the research index ↗</Link><Link href="/contact?requestType=research">Submit source ↗</Link></nav></div>
        </details>
        <details className="contact-fold">
          <summary><span>03</span><h3>Physical AI needs robot skin, tactile AI, and contact feedback</h3><span className="contact-fold-icon" aria-hidden="true" /></summary>
          <div className="contact-fold-body"><p className="section-copy">In the RoboSkin context, Physical AI means physical-world AI systems that use sensing, reasoning and control to act. Touch connects those actions to contact, pressure and slip.</p><nav className="contact-utility-links" aria-label="Physical AI reading routes"><Link href="/physical-ai">Read Physical AI ↗</Link><Link href="/guides/tactile-feedback-for-physical-ai">Map tactile feedback ↗</Link><Link href="/physical-ai-touch">Trace touch data ↗</Link><Link href="/applications">Explore humanoid robot skin use cases ↗</Link></nav></div>
        </details>
        <details className="contact-fold">
          <summary><span>04</span><h3>Robotics research pulse</h3><span className="contact-fold-icon" aria-hidden="true" /></summary>
          <div className="contact-fold-body contact-watch"><div><p className="quiet-label">Track humanoid robots, Physical AI, embodied AI, and robot manipulation</p><h4>{homeResearchWatch.title}</h4><p>{homeResearchWatch.summary}</p><p>{homeResearchWatch.relevance}</p><small>Reviewed {homeResearchWatch.reviewedAt} · Source date {homeResearchWatch.sourceDate}</small></div><div className="contact-utility-links"><a href={homeResearchWatch.sourceUrl} target="_blank" rel="noreferrer">{homeResearchWatch.sourceLabel} ↗</a><Link href={homeResearchWatch.reviewUrl}>{homeResearchWatch.reviewLabel} ↗</Link></div></div>
        </details>
        <details className="contact-fold">
          <summary><span>05</span><h3>Short answers to common robot skin and tactile AI questions</h3><span className="contact-fold-icon" aria-hidden="true" /></summary>
          <div className="contact-fold-body"><DirectAnswerSection answers={homeRobotSkinFaq} /><Link href="/faq" className="contact-text-link">More questions & answers ↗</Link></div>
        </details>
        <details className="contact-fold">
          <summary><span>06</span><h3>More research tools and comparisons</h3><span className="contact-fold-icon" aria-hidden="true" /></summary>
          <div className="contact-fold-body">
            <nav className="contact-utility-links mt-6" aria-label="Research tools">
              <IntentLink href="/guides/humanoid-robot-price">Humanoid robot prices</IntentLink>
              <IntentLink href="/physical-ai-companies">Shortlist Physical AI companies</IntentLink>
              <IntentLink href="/guides/world-model-vs-llm">World models vs LLMs</IntentLink>
              <IntentLink href="/guides/robot-physics-models#friction-lab">Try the friction simulation</IntentLink>
              <IntentLink href="/embodied-ai">Embodied AI vs Physical AI</IntentLink>
              <IntentLink href="/robot-world-models#model-test">Test a world model prediction</IntentLink>
              <IntentLink href="/vla/models">Compare VLA models ↗</IntentLink>
              <IntentLink href="/robot-vla-models#openvla-action-decoder">Decode an OpenVLA action ↗</IntentLink>
              <IntentLink href="/guides/lerobot-dataset-format#download">LeRobot dataset validation ↗</IntentLink>
              <IntentLink href="/guides/gelsight-vs-digit#evaluation-plan">GelSight vs DIGIT evaluation plan ↗</IntentLink>
            </nav>
          </div>
        </details>
        <div className="library-about">
          <p className="quiet-label">Source-backed robotics research map</p>
          <p>We publish source-backed robotics research across robot skin, tactile sensors, robot hands and Physical AI.</p>
          <nav aria-label="RoboSkin resources" className="mt-6 flex flex-wrap gap-x-6 gap-y-3 text-sm text-soft underline underline-offset-4">
            <Link href="/about/name">Which RoboSkin? EU project and products</Link>
            <Link href="/faq">Robot skin FAQ</Link>
            <Link href="/research-services">Commission a tactile robotics brief</Link>
            <Link href="/zh" hrefLang="zh-Hans" lang="zh-Hans">中文指南 · 机器人触觉选型与数据</Link>
          </nav>
        </div>
        <ResearchResourceActions />
        <div className="contact-editorial-note"><p>Independent research. Traceable sources. Clear limitations.</p><Link href="/editorial-policy">Our editorial standards ↗</Link><Link href="/contact?requestType=research">Submit research context ↗</Link></div>
      </section>
    </div>
  );
}
