import { buildEvidenceNote } from '@/lib/schema-evidence';
import { getDatasetEvidence } from '@/lib/dataset-evidence.mjs';
import type { Metadata } from 'next';
import { faqItems, productCards, site, tactileFaqUpdated, topicFaqEntries, topicFaqPath, topicFaqUpdated, type FaqItem } from '@/content/site';
import type { BlogPost } from '@/lib/blog-data';
import type { NewsPost } from '@/lib/news-data';
import { blogPosts } from '@/lib/blog-data';
import { newsPosts } from '@/lib/news-data';
import { collectionUpdated } from '@/lib/collection-freshness.mjs';
import type { ResearchIndexEntry } from '@/lib/research-index';
import { researchIndexRelease } from '@/lib/research-index-release';
import type { TactileBenchmarkEntry } from '@/lib/tactile-benchmarks';
import type { TactileDatasetEntry } from '@/lib/tactile-datasets';
import type { RoboticsDatasetEntry } from '@/lib/robotics-datasets';
import type { TactileSensorEntry } from '@/lib/tactile-sensors';

export type SeoRoute = {
  path: string;
  title: string;
  description: string;
  updated: string;
  priority: number;
  changeFrequency: 'weekly' | 'monthly';
  index: boolean;
  breadcrumbs: string[];
  breadcrumbPaths?: string[];
};

export const pageSeo: Record<string, SeoRoute> = {
  '/guides/tacex-vs-tacto': {
    path: '/guides/tacex-vs-tacto',
    title: 'TacEx vs TACTO: Isaac Sim or PyBullet for Touch?',
    description: 'Compare TacEx for Isaac Sim and TACTO for PyBullet. Find the Isaac Lab versions, GelSight Mini demos and DIGIT examples in the reviewed code.',
    updated: '2026-12-30', priority: 0.8, changeFrequency: 'monthly', index: true,
    breadcrumbs: ['Home', 'TacEx vs TACTO'],
  },
  '/zh/guides/tacex-vs-tacto': {
    path: '/zh/guides/tacex-vs-tacto',
    title: 'TacEx 与 TACTO 对比：Isaac Sim 和 PyBullet 触觉仿真怎么选？',
    description: '比较 TacEx 和 TACTO 的触觉仿真。核对 Isaac Sim、Isaac Lab 版本与实际文件名，直接查看 GelSight Mini、DIGIT 和 OmniTact 示例源码，并区分同名的 TacEx 探索算法。',
    updated: '2026-12-30', priority: 0.8, changeFrequency: 'monthly', index: true,
    breadcrumbs: ['首页', '机器人触觉指南', 'TacEx 与 TACTO'], breadcrumbPaths: ['/', '/zh', '/zh/guides/tacex-vs-tacto'],
  },
  '/zh': {
    path: '/zh',
    title: '机器人触觉指南：电子皮肤选型、滑移检测与触觉数据集',
    description: 'RoboSkin.ai 中文研究指南。从夹爪滑移、连接器插装和软果抓取出发，比较触觉传感器、VLA 推理输入和数据集授权，查阅论文、代码与原始资料。',
    updated: '2026-12-14', priority: 0.8, changeFrequency: 'monthly', index: true,
    breadcrumbs: ['首页', '机器人触觉指南'],
  },
  ...Object.fromEntries(topicFaqEntries.map(({ slug, title, description }) => {
    const path = topicFaqPath(slug);
    const route: SeoRoute = {
      path,
      title,
      description,
      updated: topicFaqUpdated,
      priority: 0.65,
      changeFrequency: 'monthly',
      index: true,
      breadcrumbs: ['Home', 'Tactile sensing FAQ', title],
      breadcrumbPaths: ['/', '/faq', path],
    };
    return [path, route];
  })),
  '/vla/models': {
    path: '/vla/models',
    title: "VLA Model Comparison: Inputs and Weights",
    description: "Use the VLA model comparison to filter models by tactile inputs and code access. Check weights, training data and the source behind each reported result.",
    updated: '2026-12-19',
    priority: 0.75,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Robot VLA models', 'Model comparison'],
    breadcrumbPaths: ['/', '/robot-vla-models', '/vla/models'],
  },
  '/vla/timeline': {
    path: '/vla/timeline',
    title: "VLA Model Timeline: From RT-1 to Tactile Policies",
    description: "Trace the VLA model timeline using first paper submissions. Check artifact access and evaluation milestones separately when comparing research releases.",
    updated: '2026-11-04',
    priority: 0.7,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Robot VLA models', 'Timeline'],
    breadcrumbPaths: ['/', '/robot-vla-models', '/vla/timeline'],
  },
  '/vla/concepts': {
    path: '/vla/concepts',
    title: "VLA Model Concepts: VDA, World Models and HFM",
    description: "Compare VLA model concepts with VDA, predictive world models and haptic foundation models. Check each system's inputs, outputs and role.",
    updated: '2026-11-04',
    priority: 0.7,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Robot VLA models', 'Concepts'],
    breadcrumbPaths: ['/', '/robot-vla-models', '/vla/concepts'],
  },
  '/world-models/tracker': {
    path: '/world-models/tracker',
    title: 'Tactile World Model Tracker',
    description: 'Compare tactile world models, robot platforms, real-robot evaluation and code availability. Review preview, updated as primary sources are checked.',
    updated: '2026-10-01',
    priority: 0.7,
    changeFrequency: 'weekly',
    index: false,
    breadcrumbs: ['Home', 'Robot world models', 'Tracker'],
    breadcrumbPaths: ['/', '/robot-world-models', '/world-models/tracker'],
  },
  '/': {
    path: '/',
    title: 'RoboSkin.ai | Robot Skin, Tactile AI & Robotics Research',
    description: "RoboSkin.ai is an independent robotics publication. Compare tactile sensors, check dataset licenses and trace robot skin research to papers and code.",
    updated: collectionUpdated('2026-12-07', [...blogPosts, ...newsPosts]),
    priority: 1,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home'],
  },
  '/products': {
    path: '/products',
    title: "Learn Tactile Sensing for Robots",
    description: "Learn tactile sensing for robots from three starting points. Define the contact signal, compare sensor hardware or work through Python and ROS 2 data guides.",
    updated: '2026-11-04',
    priority: 0.9,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'Guides'],
  },
  '/solutions': {
    path: '/solutions',
    title: "Tactile Sensing Problems: Slip, Drift and Coverage",
    description: "Match tactile sensing problems to an evaluation. Find checks for slipped objects, missing body contact, drifting calibration and unusable touch data.",
    updated: '2026-11-04',
    priority: 0.9,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'Use cases'],
  },
  '/applications': {
    path: '/applications',
    title: 'Robot Skin Applications: Hands, Grippers & Body Surfaces',
    description: "Match robot-skin applications to contact geometry, observations and action. Plan task-level checks for hands, grippers, body surfaces and assistive research.",
    updated: '2026-11-04',
    priority: 0.82,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'Applications'],
  },
  '/technology': {
    path: '/technology',
    title: "What Is Tactile Sensing in Robotics?",
    description: "Learn how tactile sensing measures contact in robots. Compare six sensor mechanisms, check published sampling rates and trace delays in a real device.",
    updated: '2026-12-30',
    priority: 0.85,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'Technology'],
  },
  '/physical-ai': {
    path: '/physical-ai',
    title: 'Physical AI: Models, Robots & Real-World Action',
    description:
      "Physical AI connects multimodal perception to decisions and motion. Trace a robot placement error through a physics model, a world model and a controller.",
    updated: '2026-12-19',
    priority: 0.92,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'Physical AI'],
  },
  '/resources': {
    path: '/resources',
    title: "Tactile Robotics Resources by Task",
    description: "Find tactile robotics resources for sensor selection, dataset review, model comparison, Python processing and ROS 2 workflows.",
    updated: '2026-11-04',
    priority: 0.8,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'Resources'],
  },
  '/downloads': {
    path: '/downloads',
    title: 'Robot Skin Information Resources and References',
    description:
      'Find public information routes, research references, and educational robot skin resources without implied product downloads or hardware availability.',
    updated: '2026-06-18',
    priority: 0.75,
    changeFrequency: 'weekly',
    index: false,
    breadcrumbs: ['Home', 'References'],
  },
  '/comparison': {
    path: '/comparison',
    title: 'Compare Robot Skin Category Concepts and Learning Routes',
    description:
      'Compare robot skin category concepts, tactile sensing terminology, and possible RoboSkin.ai guide routes for robotics and AI content.',
    updated: '2026-05-14',
    priority: 0.8,
    changeFrequency: 'weekly',
    index: false,
    breadcrumbs: ['Home', 'Comparison'],
  },
  '/implementation': {
    path: '/implementation',
    title: 'Robot Skin Category Roadmap and Research Paths',
    description:
      'Understand educational evaluation concepts for tactile sensing, robot hands, curved surfaces, and research discovery without integration-support claims.',
    updated: '2026-06-18',
    priority: 0.75,
    changeFrequency: 'weekly',
    index: false,
    breadcrumbs: ['Home', 'Roadmap'],
  },
  '/faq': {
    path: '/faq',
    title: "Robot Skin FAQ: Sensors, Slip Detection and Data",
    description: "Find answers to 50 robot skin and tactile sensing questions. Choose a sensor, label slip, check dataset timing and plan a Python or ROS 2 integration.",
    updated: tactileFaqUpdated,
    priority: 0.8,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'FAQ'],
  },
  '/research': {
    path: '/research',
    title: 'Tactile Robotics Research: Paper Reviews & Evidence',
    description: "Browse tactile robotics paper reviews with source versions, task results, artifact access and limits; distinguish reported findings from local checks.",
    updated: collectionUpdated('2026-11-04', blogPosts),
    priority: 0.78,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'Research'],
  },
  '/research-index': {
    path: '/research-index',
    title: "RoboSkin Tactile Research Index",
    description: "Compare 30 robot skin and tactile sensing records by signal, hardware and evidence. Download CSV or JSON and cite the archived edition with its DOI or BibTeX.",
    updated: '2026-12-20',
    priority: 0.82,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Research Index'],
  },
  '/papers': {
    path: '/papers',
    title: "RoboSkin Working Papers and Research Proposals",
    description: "Read RoboSkin working papers on embodied AI. Find versioned manuscripts, synthetic evaluation materials, citation details and evidence limits.",
    updated: '2026-11-04',
    priority: 0.72,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Research', 'Working Papers'],
    breadcrumbPaths: ['/', '/research', '/papers'],
  },
  '/papers/interaction-as-the-interface': {
    path: '/papers/interaction-as-the-interface',
    title: 'Interaction as the Interface: Embodied AI Working Paper',
    description: "Inspect the Interaction as the Interface proposal, known-model decision example, exact assumptions and reproduced CSV results; no robot validation claimed.",
    updated: '2026-11-04',
    priority: 0.68,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Research', 'Working Papers', 'Interaction as the Interface'],
    breadcrumbPaths: ['/', '/research', '/papers', '/papers/interaction-as-the-interface'],
  },
  '/organizations': {
    path: '/organizations',
    title: "Tactile AI and Robotics Research Organizations",
    description: "Browse robotics research organizations linked to tactile papers, datasets and models. Check which sources establish identity and research links.",
    updated: '2026-11-04',
    priority: 0.78,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Organizations'],
  },
  '/robots': {
    path: '/robots',
    title: "Robot Platforms for Physical AI Research",
    description: "Browse robot platforms linked to Physical AI studies. Check the exact humanoid, arm or manipulator configuration and how each relation was verified.",
    updated: '2026-11-04',
    priority: 0.8,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Robots'],
  },
  '/glossary': {
    path: '/glossary',
    title: "Robot Skin Glossary: E-Skin and Tactile AI",
    description: "Look up robot skin, e-skin, tactile sensing and robot data terms. Each definition links to a research route or an example of how the term is used.",
    updated: '2026-11-04',
    priority: 0.72,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Glossary'],
  },
  '/case-studies': {
    path: '/case-studies',
    title: 'Robot Skin Context Notes and Application Paths',
    description:
      'Anonymous, conservative summaries of robot skin application contexts for grippers, humanoid contact sensing, research interpretation, and category planning.',
    updated: '2026-06-18',
    priority: 0.7,
    changeFrequency: 'monthly',
    index: false,
    breadcrumbs: ['Home', 'Context notes'],
  },
  '/about': {
    path: '/about',
    title: 'About RoboSkin.ai and Its Editorial Team',
    description: "Meet Steven Yang, the individual operator and editor of RoboSkin.ai. Find his published work, QiTeng collaboration disclosure and the RoboSkin research index.",
    updated: '2026-12-07',
    priority: 0.7,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'About'],
  },
  '/about/name': {
    path: '/about/name',
    title: "Which RoboSkin? The EU Project, Products and RoboSkin.ai",
    description: "Learn which RoboSkin name refers to this research publication, a knitted cover, a fabric sensor, an EU project or a MEMS sensor paper.",
    updated: '2026-12-07',
    priority: 0.6,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'About', 'Name'],
    breadcrumbPaths: ['/', '/about', '/about/name'],
  },
  '/editorial-policy': {
    path: '/editorial-policy',
    title: 'RoboSkin Editorial Policy and Source Standards',
    description: "Read RoboSkin.ai standards for attribution, conflicting sources, artifact access, corrections, automation disclosure and editorial independence.",
    updated: '2026-11-04',
    priority: 0.68,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Editorial policy'],
  },
  '/methodology': {
    path: '/methodology',
    title: "RoboSkin Research Methodology",
    description: "Read the RoboSkin research methodology for tracing claims, recording evidence dates, comparing experiment conditions and correcting published records.",
    updated: '2026-11-04',
    priority: 0.68,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Methodology'],
  },
  '/rss': {
    path: '/rss',
    title: 'Follow Robot Skin and Tactile AI Updates via RSS',
    description:
      'Subscribe to RoboSkin.ai research and news in your RSS reader. Copy the feed address and browse the latest robot skin and tactile AI updates.',
    updated: '2026-09-11',
    priority: 0.3,
    changeFrequency: 'weekly',
    index: false,
    breadcrumbs: ['Home', 'RSS'],
  },
  '/news': {
    path: '/news',
    title: "Tactile Robotics News: Robot Skin and Physical AI",
    description: "Follow tactile robotics news on sensors, dexterous manipulation and Physical AI. Each brief links its primary evidence and explains what the study tested.",
    updated: collectionUpdated('2026-11-04', newsPosts),
    priority: 0.72,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'News'],
  },
  '/contact': {
    path: '/contact',
    title: "RoboSkin Contact for Research and Corrections",
    description: "Use the RoboSkin contact page for research sources, evidence reviews, corrections and citation or reuse requests. Find what to include with each inquiry.",
    updated: '2026-12-07',
    priority: 0.85,
    changeFrequency: 'weekly',
    index: true,
    breadcrumbs: ['Home', 'Contact'],
  },
  '/research-services': {
    path: '/research-services',
    title: 'Tactile Robotics Research Services | RoboSkin.ai',
    description: 'Get a source-based brief on tactile sensors, robot hands or dataset licensing in five business days after kickoff. See the US$1,500 pilot scope and sample.',
    updated: '2026-12-19',
    priority: 0.86,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Research Services'],
  },
  '/reports/tactile-ai-robot-skin-landscape-2026': {
    path: '/reports/tactile-ai-robot-skin-landscape-2026',
    title: 'Tactile AI & Robot Skin Report 2026: Free Sample',
    description: "Use the fixed 2026 tactile-AI sample report with a current reading note. Separate historical dataset snapshots, license evidence and your evaluation decision.",
    updated: '2026-11-04',
    priority: 0.75,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Sample Report'],
  },
  '/privacy': {
    path: '/privacy',
    title: "RoboSkin.ai Privacy Policy",
    description: "Read the RoboSkin.ai privacy policy for inquiries, paid report memberships, optional analytics and choices about access or deletion.",
    updated: '2026-12-07',
    priority: 0.3,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Privacy'],
  },
  '/terms': {
    path: '/terms',
    title: "RoboSkin.ai Terms of Service",
    description: "Read the RoboSkin.ai terms of service for website use, research inquiries, paid report subscriptions, billing questions and legal contacts.",
    updated: '2026-12-07',
    priority: 0.3,
    changeFrequency: 'monthly',
    index: true,
    breadcrumbs: ['Home', 'Terms'],
  },
};

export const seoRoutes = Object.values(pageSeo);


export function canonicalUrl(path: string) {
  return `${site.url}${path === '/' ? '/' : path}`;
}

// Keep SVG illustrations in the article; social crawlers need the raster copy.
export function socialImageUrl(image: string) {
  return image.replace(/\.svg$/i, '-social.png');
}

export function buildSearchTitle(title: string): NonNullable<Metadata['title']> {
  const brandedTitle = `${title} | ${site.name}`;
  return brandedTitle.length <= 60 && !title.toLowerCase().includes(site.name.toLowerCase())
    ? title
    : { absolute: title };
}

function isChineseRoute(path: string) {
  return path === '/zh' || path.startsWith('/zh/');
}

// The postbuild step writes one file per indexable canonical HTML document.
export function markdownTypes(url: string) {
  const path = new URL(url).pathname;
  return { 'text/markdown': canonicalUrl('/_agent-markdown' + (path === '/' ? '/index' : path) + '.md') };
}

export function buildPageMetadata(path: keyof typeof pageSeo | string): Metadata {
  const route = pageSeo[path];
  if (!route) throw new Error(`Missing page SEO configuration for ${path}`);
  const url = canonicalUrl(route.path);
  const simulatorPage = route.path === '/guides/tacex-vs-tacto' || route.path === '/zh/guides/tacex-vs-tacto';
  const socialTitle = route.title.includes(site.name) ? route.title : `${route.title} | ${site.name}`;

  return {
    title: buildSearchTitle(route.title),
    description: route.description,
    alternates: {
      canonical: url,
      ...(route.index && { types: markdownTypes(url) }),
      ...(simulatorPage && {
        languages: {
          en: canonicalUrl('/guides/tacex-vs-tacto'),
          'zh-Hans': canonicalUrl('/zh/guides/tacex-vs-tacto'),
          'x-default': canonicalUrl('/guides/tacex-vs-tacto'),
        },
      }),
    },
    openGraph: {
      type: 'website',
      locale: isChineseRoute(route.path) ? 'zh_CN' : 'en_US',
      url,
      title: socialTitle,
      description: route.description,
      siteName: site.name,
      images: [
        {
          url: '/og-image.png',
          type: 'image/png',
          width: 1200,
          height: 630,
          alt: `${site.name} robot skin and tactile AI`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: socialTitle,
      description: route.description,
      images: [{ url: '/og-image.png', alt: `${site.name} robot skin and tactile AI` }],
    },
    robots: route.index
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-video-preview': -1,
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        }
      : {
          index: false,
          follow: true,
        },
  };
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${site.url}/#organization`,
    name: site.name,
    alternateName: 'RoboSkin',
    url: site.url,
    sameAs: site.verifiedProfiles,
    email: site.contact.primaryEmail,
    description: site.description,
    disambiguatingDescription:
      'RoboSkin.ai is an independent tactile robotics publication. Other uses of the name include QiTeng’s knitted robot covers, the BeBop RoboSkin product, the EU FP7 ROBOSKIN consortium (project 231500) and the MEMS RoboSkin paper (DOI 10.1007/s00502-026-01455-0).',
    subjectOf: canonicalUrl('/about/name'),
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'domain',
      value: 'roboskin.ai',
      url: site.url,
    },
    publishingPrinciples: canonicalUrl('/editorial-policy'),
    correctionsPolicy: canonicalUrl('/editorial-policy#corrections'),
    ethicsPolicy: canonicalUrl('/editorial-policy#independence'),
    knowsAbout: [
      'Robot skin',
      'Tactile AI',
      'Tactile sensing',
      'Humanoid robotics',
      'Robot manipulation',
      'Physical AI',
    ],
    founder: {
      '@id': `${canonicalUrl('/about')}#steven-yang`,
    },
    logo: {
      '@type': 'ImageObject',
      '@id': `${site.url}/#logo`,
      url: canonicalUrl(site.editorial.logo),
      width: 180,
      height: 180,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'research inquiry',
        email: site.contact.ownerEmail,
        availableLanguage: ['en'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'content and research inquiry',
        email: site.contact.primaryEmail,
        availableLanguage: ['en'],
      },
    ],
  };
}

export function buildEditorialLeadJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${canonicalUrl('/about')}#steven-yang`,
    name: site.editorial.lead.name,
    jobTitle: site.editorial.lead.role,
    description: `${site.editorial.lead.name} operates RoboSkin.ai as an individual, edits the publication and provides its custom research services.`,
    url: canonicalUrl(site.editorial.lead.path),
    worksFor: {
      '@id': `${site.url}/#organization`,
    },
  };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    name: site.name,
    alternateName: 'RoboSkin',
    url: site.url,
    publisher: {
      '@id': `${site.url}/#organization`,
    },
    inLanguage: ['en', 'zh-Hans'],
    description: pageSeo['/'].description,
  };
}

export function buildPageJsonLd(path: keyof typeof pageSeo | string) {
  const route = pageSeo[path];
  if (!route) throw new Error(`Missing page SEO configuration for ${path}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${canonicalUrl(route.path)}#webpage`,
    url: canonicalUrl(route.path),
    name: route.title,
    description: route.description,
    isPartOf: {
      '@id': `${site.url}/#website`,
    },
    about: {
      '@id': `${site.url}/#organization`,
    },
    dateModified: route.updated,
    inLanguage: isChineseRoute(route.path) ? 'zh-Hans' : 'en',
  };
}

export function buildBreadcrumbJsonLd(path: keyof typeof pageSeo | string) {
  const route = pageSeo[path];
  if (!route) throw new Error(`Missing page SEO configuration for ${path}`);
  const items = route.breadcrumbs.map((name, index) => {
    const itemPath = route.breadcrumbPaths?.[index] ?? (index === 0 ? '/' : route.path);

    return {
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: canonicalUrl(itemPath),
    };
  });

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  };
}

export function buildResearchArticlePageJsonLd(post: BlogPost) {
  const url = canonicalUrl(`/research/${post.id}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: post.title,
    description: post.excerpt,
    isPartOf: {
      '@id': `${site.url}/#website`,
    },
    breadcrumb: {
      '@id': `${url}#breadcrumb`,
    },
    mainEntity: {
      '@id': `${url}#article`,
    },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: `${site.url}${post.image}`,
    },
    datePublished: post.date,
    dateModified: post.updated,
    inLanguage: 'en',
  };
}

export function buildResearchArticleBreadcrumbJsonLd(post: BlogPost) {
  const url = canonicalUrl(`/research/${post.id}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: canonicalUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Research',
        item: canonicalUrl('/research'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: url,
      },
    ],
  };
}

export function buildNewsArticlePageJsonLd(post: NewsPost) {
  const url = canonicalUrl(`/news/${post.id}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: post.title,
    description: post.excerpt,
    isPartOf: {
      '@id': `${site.url}/#website`,
    },
    breadcrumb: {
      '@id': `${url}#breadcrumb`,
    },
    mainEntity: {
      '@id': `${url}#article`,
    },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: `${site.url}${post.image}`,
    },
    datePublished: post.date,
    dateModified: post.updated,
    inLanguage: 'en',
  };
}

export function buildNewsArticleBreadcrumbJsonLd(post: NewsPost) {
  const url = canonicalUrl(`/news/${post.id}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: canonicalUrl('/'),
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'News',
        item: canonicalUrl('/news'),
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: post.title,
        item: url,
      },
    ],
  };
}

export function buildCategoryGuideJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${site.url}/products#category-guides`,
    name: 'Tactile sensing learning paths',
    itemListElement: productCards.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        name: item.name,
        description: item.summary,
        url: canonicalUrl(item.href),
      },
    })),
  };
}

export function buildFaqJsonLd(items: readonly FaqItem[] = faqItems, path = '/faq') {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${canonicalUrl(path)}#faq`,
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}

export function buildPhysicalAiDefinedTermJsonLd() {
  const url = canonicalUrl('/physical-ai');

  return {
    '@context': 'https://schema.org',
    '@type': 'DefinedTerm',
    '@id': `${url}#defined-term`,
    name: 'Physical AI',
    alternateName: ['physical-world artificial intelligence'],
    url,
    description:
      'A broad term for AI systems that perceive, reason, and act through physical machines using sensors, models, policies, control, actuation, safety, and measured feedback.',
    inDefinedTermSet: {
      '@type': 'DefinedTermSet',
      name: 'RoboSkin robot skin and tactile AI terminology',
      url: canonicalUrl('/glossary'),
    },
    mainEntityOfPage: { '@id': `${url}#webpage` },
    subjectOf: {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      keywords: [
        'Physical AI',
        'AI in robotics',
        'robot AI',
        'embodied AI',
        'robot learning',
        'robot policy',
        'robot control',
        'physical-world AI',
      ],
    },
  };
}

export function buildHomePhysicalAiRoutesJsonLd() {
  const homeUrl = canonicalUrl('/');
  const routes = [
    {
      name: 'Physical AI canonical answer',
      url: canonicalUrl('/physical-ai'),
      description: pageSeo['/physical-ai'].description,
    },
    {
      name: 'Tactile feedback for Physical AI',
      url: canonicalUrl('/guides/tactile-feedback-for-physical-ai'),
      description: 'Guide route for Physical AI tactile feedback, contact feedback, and robot skin sensing loops.',
    },
    {
      name: 'Physical AI touch data',
      url: canonicalUrl('/physical-ai-touch'),
      description: 'Guide route for contact data, tactile logs, and touch signals used by Physical AI systems.',
    },
    {
      name: 'Robot skin for Physical AI',
      url: canonicalUrl('/robot-skin'),
      description: 'Definition route for robot skin as a tactile sensing surface and contact layer.',
    },
    {
      name: 'Tactile AI',
      url: canonicalUrl('/tactile-ai'),
      description: 'Definition route for turning robot touch signals into useful behavior and evaluation data.',
    },
    {
      name: 'Tactile robotics datasets',
      url: canonicalUrl('/datasets'),
      description: 'Filter tactile datasets by sensor, robot, task, modality, and year with source-reviewed access and license fields.',
    },
    {
      name: 'Tactile foundation models',
      url: canonicalUrl('/tactile-foundation-models'),
      description: 'Compare tactile representations, world models, policies, and transfer evidence.',
    },
    {
      name: 'Humanoid robot skin',
      url: canonicalUrl('/humanoid-robot-skin'),
      description: 'Application route for humanoid robots, dexterous hands, tactile coverage, slip, and contact feedback.',
    },
    {
      name: 'Humanoid robots',
      url: canonicalUrl('/humanoid-robots'),
      description: 'Broad research route for humanoid embodiment, whole-body control, robot hands, manipulation, safety, and touch.',
    },
    {
      name: 'Robot VLA models',
      url: canonicalUrl('/robot-vla-models'),
      description: 'Definition and comparison route for vision-language-action policies, robot action interfaces, embodied-reasoning boundaries, and tactile VLA systems.',
    },
    {
      name: 'Robot foundation models',
      url: canonicalUrl('/robot-foundation-models'),
      description: 'Source-reviewed model directory for model roles, training data, embodiments, access, tactile input, and evidence limitations.',
    },
    {
      name: 'Robot learning',
      url: canonicalUrl('/robot-learning'),
      description: 'Definition and research route for imitation learning, reinforcement learning, robot datasets, sim-to-real transfer, and tactile feedback.',
    },
    {
      name: 'Robot hands',
      url: canonicalUrl('/robot-hands'),
      description: 'Comparison route for dexterous robot hands, grippers, actuation, tactile sensing, and manipulation evidence.',
    },
    {
      name: 'Robot safety',
      url: canonicalUrl('/robot-safety'),
      description: 'Scope-aware route for industrial robot safety standards, contact sensing, collision response, and evidence boundaries.',
    },
    {
      name: 'Robotics datasets',
      url: canonicalUrl('/robotics-datasets'),
      description: 'Broad robot-learning dataset route organized by embodiment, observations, actions, tasks, access, and license evidence.',
    },
    {
      name: 'Robot world models',
      url: canonicalUrl('/robot-world-models'),
      description: 'Research route distinguishing predictive robot world models, world-action models, VLA systems, and tactile prediction.',
    },
    {
      name: 'Robot teleoperation',
      url: canonicalUrl('/robot-teleoperation'),
      description: 'Technical route from operator interfaces and synchronized demonstrations to robot-learning data and evaluation.',
    },
    {
      name: 'Robot manipulation',
      url: canonicalUrl('/robot-manipulation'),
      description: 'Broad task route for grasping, dexterous manipulation, insertion, robot learning, control, and tactile feedback.',
    },
    {
      name: 'Tactile sensors for robot manipulation',
      url: canonicalUrl('/guides/tactile-sensor-benchmark-robot-manipulation'),
      description: 'Task-first comparison route for tactile sensors used in contact-rich robot manipulation.',
    },
    {
      name: 'Visuo-tactile world models',
      url: canonicalUrl('/guides/visuo-tactile-world-models-robot-manipulation'),
      description: 'Research route for VLA context, world-action models, contact prediction, and robot planning evidence.',
    },
  ];

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${homeUrl}#physical-ai-route-map`,
    name: 'Physical AI and humanoid robotics route map on RoboSkin.ai',
    description:
      'Homepage research map connecting Physical AI, embodied AI, humanoid robots, robot manipulation, robot skin, tactile AI, contact feedback, and world models.',
    itemListElement: routes.map((route, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'WebPage',
        name: route.name,
        url: route.url,
        description: route.description,
      },
    })),
  };
}

export function buildEditorialTeamJsonLd(authorName = site.editorial.name) {
  return {
    '@type': 'Organization',
    '@id': `${canonicalUrl(site.editorial.path)}#editorial-team`,
    name: authorName,
    url: canonicalUrl(site.editorial.path),
  };
}

export function buildArticleJsonLd(post: BlogPost) {
  const url = canonicalUrl(`/research/${post.id}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    '@id': `${url}#article`,
    headline: post.title,
    description: post.excerpt,
    url,
    image: `${site.url}${post.image}`,
    datePublished: post.date,
    dateModified: post.updated,
    inLanguage: 'en',
    isAccessibleForFree: true,
    articleSection: post.category,
    keywords: post.technicalFocus,
    author: buildEditorialTeamJsonLd(post.author),
    publisher: {
      '@id': `${site.url}/#organization`,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
    },
    citation: post.citationUrls ?? post.sourceUrl,
    about: post.technicalFocus,
  };
}

export function buildNewsArticleJsonLd(post: NewsPost) {
  const url = canonicalUrl(`/news/${post.id}`);

  return {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    '@id': `${url}#article`,
    headline: post.title,
    description: post.excerpt,
    url,
    image: `${site.url}${post.image}`,
    datePublished: post.date,
    dateModified: post.updated,
    inLanguage: 'en',
    isAccessibleForFree: true,
    articleSection: post.category,
    keywords: post.technicalFocus,
    author: buildEditorialTeamJsonLd(post.author),
    publisher: {
      '@id': `${site.url}/#organization`,
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
    },
    citation: post.sources.map((source) => source.url),
    about: post.technicalFocus,
  };
}

export function buildResearchIndexJsonLd(entries: ResearchIndexEntry[]) {
  const pageUrl = canonicalUrl('/research-index');

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Dataset',
        '@id': `${pageUrl}#dataset`,
        name: 'RoboSkin Tactile Research Index',
        description: 'A source-backed index of robot skin, tactile sensing, tactile AI, and integration research reviewed by RoboSkin.ai.',
        url: pageUrl,
        creator: { '@id': `${canonicalUrl(site.editorial.path)}#editorial-team` },
        // The web guide can change independently of the archived DOI edition.
        dateModified: researchIndexRelease.reviewedAt,
        version: researchIndexRelease.version,
        license: researchIndexRelease.licenseUrl,
        identifier: {
          '@type': 'PropertyValue',
          propertyID: 'doi',
          value: researchIndexRelease.doi,
        },
        sameAs: [researchIndexRelease.repositoryUrl, researchIndexRelease.releaseUrl, researchIndexRelease.doiUrl],
        citation: researchIndexRelease.doiUrl,
        inLanguage: 'en',
        isAccessibleForFree: true,
        distribution: [
          { '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: canonicalUrl('/research-index.csv') },
          { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: canonicalUrl('/research-index.json') },
        ],
      },
      {
        '@type': 'ItemList',
        '@id': `${pageUrl}#items`,
        numberOfItems: entries.length,
        itemListElement: entries.map((entry, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: entry.url,
          name: entry.title,
        })),
      },
      buildEditorialTeamJsonLd(),
    ],
  };
}

function buildDatasetCatalogJsonLd(
  entries: RoboticsDatasetEntry[],
  pathname: '/datasets' | '/robotics-datasets',
  catalogName: string,
  catalogDescription: string,
) {
  const pageUrl = canonicalUrl(pathname);
  const datasetNodes = entries.map((entry) => ({
    '@type': 'Dataset',
    '@id': `${pageUrl}#dataset-${entry.id}`,
    name: entry.name,
    description: `${entry.sampleCount}. Tasks: ${entry.tasks.join(', ')}. ${entry.availability}`,
    url: entry.datasetUrl ?? entry.projectUrl ?? entry.paperUrl,
    ...(entry.authors?.length ? { creator: entry.authors.map(name => ({ '@type': 'Person', name })) } : {}),
    ...(entry.paperVersion ? { version: entry.paperVersion } : {}),
    // datasetUrl identifies a provider page or file inventory, not a downloadable payload.
    // Keep it as Dataset.url; DataDownload requires a verified contentUrl and file format.
    measurementTechnique: entry.sensor,
    variableMeasured: entry.modalities,
    keywords: entry.tasks,
    citation: entry.paperUrl,
    conditionsOfAccess: entry.availability,
    subjectOf: {
      ...buildEvidenceNote(`${pageUrl}#dataset-${entry.id}`, `${entry.name}: source attribution`,
        `Source-listed institutions: ${entry.institution.join('; ')}. ${entry.availability}`, [entry.paperUrl]),
      // Affiliation in a source does not establish dataset authorship.
      mentions: entry.institution.map((name) => ({ '@type': 'Organization', name })),
      mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
    },
    ...(getDatasetEvidence(entry).dataLicenseUrl ? { license: getDatasetEvidence(entry).dataLicenseUrl } : {}),
    includedInDataCatalog: {
      '@id': `${pageUrl}#catalog`,
    },
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'DataCatalog',
        '@id': `${pageUrl}#catalog`,
        name: catalogName,
        creator: { '@type': 'Organization', name: 'RoboSkin.ai Editorial Team', url: canonicalUrl('/editorial-policy') },
        description: catalogDescription,
        url: pageUrl,
        dataset: datasetNodes.map((entry) => ({ '@id': entry['@id'] })),
      },
      {
        '@type': 'ItemList',
        '@id': `${pageUrl}#dataset-list`,
        numberOfItems: entries.length,
        itemListElement: datasetNodes.map((entry, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          item: { '@id': entry['@id'] },
        })),
      },
      ...datasetNodes,
    ],
  };
}

export function buildTactileDatasetsJsonLd(entries: TactileDatasetEntry[]) {
  return buildDatasetCatalogJsonLd(
    entries,
    '/datasets',
    'RoboSkin.ai Tactile Robotics Dataset Directory',
    'A source-reviewed directory of tactile and visuo-tactile datasets for robot learning, manipulation, and representation research.',
  );
}

export function buildRoboticsDatasetsJsonLd(entries: RoboticsDatasetEntry[]) {
  return buildDatasetCatalogJsonLd(
    entries,
    '/robotics-datasets',
    'RoboSkin.ai General Robotics Dataset Directory',
    'A source-reviewed directory of cross-embodiment and manipulation datasets for robot learning, foundation policies, and Physical AI research.',
  );
}

export function buildTactileBenchmarksJsonLd(entries: TactileBenchmarkEntry[]) {
  const pageUrl = canonicalUrl('/benchmarks');

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${pageUrl}#benchmark-list`,
    name: 'RoboSkin.ai Tactile Robotics Benchmark Directory',
    description: 'A source-reviewed directory of tactile perception, representation, and manipulation benchmarks.',
    url: pageUrl,
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'CreativeWork',
        '@id': `${pageUrl}#benchmark-${entry.id}`,
        name: entry.name,
        description: `${entry.benchmarkType}. ${entry.protocol} Evidence boundary: ${entry.limitation}`,
        url: entry.projectUrl ?? entry.paperUrl,
        datePublished: String(entry.year),
        dateModified: entry.sourceReviewed,
        creator: entry.institutions.map((name) => ({ '@type': 'Organization', name })),
        keywords: [...entry.tasks, ...entry.modalities],
        citation: entry.paperUrl,
        isAccessibleForFree: true,
      },
    })),
  };
}

export function buildTactileSensorsJsonLd(
  entries: TactileSensorEntry[],
  manufacturerOrganizationIds: Record<string, string> = {},
) {
  const pageUrl = canonicalUrl('/sensors');

  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    '@id': `${pageUrl}#sensor-list`,
    name: 'RoboSkin.ai Tactile Sensor Directory',
    description: 'A source-reviewed comparison of tactile sensors used in robot hands, grippers, skins, and manipulation research.',
    url: pageUrl,
    numberOfItems: entries.length,
    itemListElement: entries.map((entry, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Thing',
        '@id': `${pageUrl}#sensor-${entry.id}`,
        name: entry.name,
        description: `${entry.principle}; ${entry.formFactor}. ${entry.evidenceBoundary}`,
        url: entry.projectUrl ?? entry.sourceUrl,
        sameAs: [entry.sourceUrl, entry.projectUrl, entry.codeUrl].filter(Boolean),
        subjectOf: {
          ...buildEvidenceNote(`${pageUrl}#sensor-${entry.id}`, `${entry.name}: sensor evidence`,
            `Sensing principle: ${entry.principle}. Form factor: ${entry.formFactor}. Reported signals: ${entry.signals.join(', ')}. Reported rate: ${entry.reportedRate}. Integration: ${entry.integration}. Access: ${entry.access}. Evidence boundary: ${entry.evidenceBoundary}`,
            [entry.sourceUrl, entry.projectUrl, entry.codeUrl, entry.manufacturerEvidenceUrl].filter((url): url is string => Boolean(url))),
          ...(manufacturerOrganizationIds[entry.id] ? {
            hasPart: { '@id': `${pageUrl}#sensor-${entry.id}-manufacturer-evidence` },
          } : {}),
        },
      },
    })),
  };
}

export function buildGraphJsonLd(items: unknown[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': items,
  };
}
