export type ContentTile = {
  title: string;
  description: string;
  ctaLabel?: string;
  href?: string;
};

export type AiRobotLoopStage = {
  stage: string;
  title: string;
  description: string;
  href: string;
};

export type ComparisonRow = {
  label: string;
  sensorArray: string;
  developerKit: string;
  customProgram: string;
};

export type ImplementationStage = {
  title: string;
  summary: string;
  inputs: string[];
  outputs: string[];
};

export type ResourceItem = {
  title: string;
  description: string;
  availability: string;
  ctaLabel?: string;
  href?: string;
  includes?: string[];
};

export type ResourceSection = {
  title: string;
  items: ResourceItem[];
};

export type TechnologyLayer = {
  title: string;
  summary: string;
  bullets?: string[];
};

export type FaqItem = {
  question: string;
  answer: string;
  ctaLabel?: string;
  href?: string;
};

export type AboutSection = {
  title: string;
  summary: string;
  bullets: string[];
};

export type CaseStudySummary = {
  title: string;
  context: string;
  approach: string;
  outcome: string;
  note: string;
  ctaLabel: string;
  href: string;
};

export type NewsItem = {
  date: string;
  title: string;
  summary: string;
  href?: string;
  ctaLabel?: string;
};

export type EvaluationPoint = {
  title: string;
  summary: string;
  checkpoints: string[];
  href: string;
  ctaLabel: string;
};

export type DataFlowStep = {
  title: string;
  summary: string;
  output: string;
};

export type FitCriterion = {
  title: string;
  description: string;
};

export type ContactPath = {
  title: string;
  summary: string;
  href: string;
  ctaLabel: string;
};

export type GlossaryTerm = {
  term: string;
  definition: string;
  related: string[];
  href: string;
  source?: { label: string; href: string };
};

export type FeaturedIndustryAsset = {
  kicker: string;
  title: string;
  summary: string;
  href: string;
  ctaLabel: string;
  code: string;
  accent: 'blue' | 'teal' | 'amber' | 'rose';
  includes: string[];
  image: string;
  imageAlt: string;
};

export type AuthorityLinkGroup = {
  title: string;
  summary: string;
  links: {
    label: string;
    href: string;
    description: string;
  }[];
};

export type DirectAnswerBlock = {
  question: string;
  answer: string;
  href: string;
  ctaLabel: string;
  image?: string;
  imageAlt?: string;
};

export type ResearchResourceEntry = {
  title: string;
  summary: string;
  href: string;
  label: string;
  image: string;
  imageAlt: string;
};

export type AuthorityHeroVisual = {
  image: string;
  imageAlt: string;
};

export type HomeBrandAssets = {
  brandBoard: {
    image: string;
    imageAlt: string;
  };
  hero: {
    image: string;
    imageAlt: string;
  };
};

export type PageVisual = {
  image: string;
  imageAlt: string;
  caption: string;
};

export const site = {
  name: 'RoboSkin.ai',
  url: 'https://roboskin.ai',
  tagline: 'Robot Skin, Tactile AI & Physical AI Intelligence',
  description:
    'An independent research and intelligence platform mapping robot skin, tactile sensing, tactile AI, robot manipulation, humanoid touch, and Physical AI.',
  verifiedProfiles: ['https://github.com/roboskin-ai'],
  editorial: {
    name: 'RoboSkin.ai Editorial Team',
    path: '/editorial-policy',
    logo: '/apple-touch-icon.svg',
    lead: {
      name: 'Steven Yang',
      role: 'Founder & Editor',
      path: '/about#editorial-lead',
    },
  },
  contact: {
    primaryEmail: 'hello@roboskin.ai',
    ownerEmail: 'hello@roboskin.ai',
    inquiryEmail: 'hello@roboskin.ai',
    legalEmail: 'hello@roboskin.ai',
    privacyEmail: 'hello@roboskin.ai',
    whatsapp: '15755596955',
    whatsappDial: '8615755596955',
    wechat: '15755596955',
  },
  domainInquiry: {
    label: 'RoboSkin.ai editorial inquiry',
    headline: 'RoboSkin.ai accepts source suggestions, corrections, and collaboration notes.',
    summary: 'A focused route for improving public robot skin, tactile AI, humanoid robotics, e-skin, and tactile sensing coverage.',
    href: '/contact?requestType=research',
    ctaLabel: 'Send a research note',
  },
};

export const primaryNavigation = [
  { href: '/', label: 'Home' },
  { href: '/robot-skin', label: 'Robot Skin' },
  { href: '/tactile-ai', label: 'Tactile AI' },
  { href: '/physical-ai', label: 'Physical AI' },
  { href: '/robot-foundation-models', label: 'Models & Data' },
  { href: '/research', label: 'Research' },
  { href: '/resources', label: 'Resources' },
  { href: '/about', label: 'About' },
];

export const footerNavigation = [
  {
    title: 'Core topics',
    links: [
      { href: '/robot-skin', label: 'Robot Skin' },
      { href: '/tactile-ai', label: 'Tactile AI' },
      { href: '/humanoid-robot-skin', label: 'Humanoid Robot Skin' },
      { href: '/physical-ai-touch', label: 'Physical AI + Touch' },
      { href: '/benchmarks', label: 'Benchmarks' },
      { href: '/zh', label: '中文指南' },
    ],
  },
  {
    title: 'Research',
    links: [
      { href: '/sensors', label: 'Tactile Sensors' },
      { href: '/datasets', label: 'Datasets' },
      { href: '/research-index', label: 'Research Index' },
      { href: '/research', label: 'Research Briefs' },
      { href: '/papers', label: 'Working Papers' },
      { href: '/news', label: 'News' },
    ],
  },
  {
    title: 'RoboSkin.ai',
    links: [
      { href: '/research-services', label: 'Research services' },
      { href: '/reports/tactile-ai-robot-skin-landscape-2026', label: 'Free sample report' },
      { href: '/about', label: 'About' },
      { href: '/about/name', label: 'Which RoboSkin?' },
      { href: '/contact', label: 'Contact' },
      { href: '/editorial-policy', label: 'Editorial policy' },
      { href: '/methodology', label: 'Methodology' },
    ],
  },
];

export const homeStats = [
  { value: '30', label: 'Structured tactile and robot-learning paper records' },
  { value: '86', label: 'Source-backed research and robotics news briefs' },
  { value: '5', label: 'Visuo-tactile world-model papers compared' },
  { value: '2026', label: 'Current Physical AI and humanoid robotics watch' },
];

export const homeAiRobotLoop: AiRobotLoopStage[] = [
  {
    stage: '01 / Observe',
    title: 'Goals + multimodal input',
    description: 'Language defines the task while vision, robot state, and touch describe the current physical situation.',
    href: '/ai-robotics',
  },
  {
    stage: '02 / Interpret',
    title: 'Perception',
    description: 'Models turn images, joint state, force, and contact signals into representations the robot can use.',
    href: '/technology',
  },
  {
    stage: '03 / Decide',
    title: 'Embodied reasoning',
    description: 'A reasoning layer estimates state, plans task steps, and decides which capability should act next.',
    href: '/physical-ai',
  },
  {
    stage: '04 / Act',
    title: 'Policy or VLA',
    description: 'An action model converts observations and instructions into trajectories, poses, or motor commands.',
    href: '/robot-vla-models',
  },
  {
    stage: '05 / Execute',
    title: 'Robot control',
    description: 'Controllers and actuators turn a proposed action into timed movement on a specific robot body.',
    href: '/robot-manipulation',
  },
  {
    stage: '06 / Contact',
    title: 'Physical outcome',
    description: 'Hands, grippers, feet, or body surfaces meet real objects, people, tools, and changing environments.',
    href: '/robot-skin',
  },
  {
    stage: '07 / Correct',
    title: 'Touch closes the loop',
    description: 'Tactile AI detects contact, slip, force, and deformation so control or learning can respond to what actually happened.',
    href: '/tactile-ai',
  },
];

export const homeKnowledgeMap: ContentTile[] = [
  {
    title: 'Robot Skin',
    description: 'Technologies, sensing principles, surface architectures, e-skin relationships, and research routes.',
    href: '/robot-skin',
    ctaLabel: 'Map the sensing surface',
  },
  {
    title: 'Tactile AI',
    description: 'The complete path from calibrated touch data to representations, models, robot control, and evidence.',
    href: '/tactile-ai',
    ctaLabel: 'Explore tactile intelligence',
  },
  {
    title: 'Humanoid Robot Skin',
    description: 'Full-hand, whole-arm, and whole-body tactile sensing for manipulation, interaction, and contact awareness.',
    href: '/humanoid-robot-skin',
    ctaLabel: 'Open the humanoid stack',
  },
  {
    title: 'Tactile Models',
    description: 'Representation learning, tactile foundation models, visuo-tactile world models, policies, and transfer limits.',
    href: '/tactile-foundation-models',
    ctaLabel: 'Compare emerging models',
  },
  {
    title: 'Datasets & Benchmarks',
    description: 'A filterable, source-reviewed database of tactile robotics data, sensors, robots, tasks, formats, and licenses.',
    href: '/datasets',
    ctaLabel: 'Filter tactile datasets',
  },
  {
    title: 'Physical AI + Touch',
    description: 'How vision, language, proprioception, and touch combine in embodied perception, planning, and control.',
    href: '/physical-ai-touch',
    ctaLabel: 'Connect touch to Physical AI',
  },
];

export const homeBroadResearchLanes: ContentTile[] = [
  {
    title: 'Humanoid robots and robot hands',
    description:
      'Track tactile coverage, dexterous hands, grasp stability, slip, and contact feedback for humanoid robot manipulation.',
    href: '/humanoid-robots',
    ctaLabel: 'Explore humanoid robots',
  },
  {
    title: 'Robot learning, Physical AI, and embodied AI',
    description:
      'Map demonstrations, reinforcement learning, robot datasets, sim-to-real transfer, and tactile feedback into physical-world behavior.',
    href: '/robot-learning',
    ctaLabel: 'Map robot learning',
  },
  {
    title: 'Robot manipulation and tactile sensors',
    description:
      'Compare visual, acoustic, magnetic, and resistive tactile sensing by contact-rich manipulation task and evidence boundary.',
    href: '/robot-manipulation',
    ctaLabel: 'Map robot manipulation',
  },
  {
    title: 'Robot VLA models and action policies',
    description:
      'Compare vision-language-action interfaces, embodiments, action outputs, real-robot evidence, artifact access, and tactile input.',
    href: '/robot-vla-models',
    ctaLabel: 'Map robot VLA models',
  },
];

export const homeRoboticsIntelligence: ContentTile[] = [
  {
    title: 'Robot hands',
    description: 'Compare dexterous hands, grippers, actuation, sensing, and manipulation evidence.',
    href: '/robot-hands',
    ctaLabel: 'Open topic',
  },
  {
    title: 'Robot safety',
    description: 'Map industrial safety standards, contact sensing, collision response, and scope limits.',
    href: '/robot-safety',
    ctaLabel: 'Open topic',
  },
  {
    title: 'Robotics datasets',
    description: 'Evaluate robot-learning data by embodiment, observations, actions, tasks, access, and license.',
    href: '/robotics-datasets',
    ctaLabel: 'Open topic',
  },
  {
    title: 'Robot world models',
    description: 'Separate predictive models, world-action policies, VLA systems, and tactile prediction roles.',
    href: '/robot-world-models',
    ctaLabel: 'Open topic',
  },
  {
    title: 'Robot teleoperation',
    description: 'Trace demonstrations from operator interface and synchronization to policy training and evaluation.',
    href: '/robot-teleoperation',
    ctaLabel: 'Open topic',
  },
  {
    title: 'Robot AI models',
    description: 'Compare VLMs, VLA policies, world models, embodied reasoning, tactile input, access, and evidence.',
    href: '/robot-foundation-models',
    ctaLabel: 'Open topic',
  },
];

export const homeResearchWatch = {
  eyebrow: 'September 2026 tactile learning watch',
  title: 'DexTouch-WM tests what human touch can teach a robot world model',
  summary:
    'The September 17 preprint adds human tactile demonstrations to robot world-model training. With robot pretraining data held fixed, its largest human-data condition improves reported contact prediction, while synthetic policy-training data produces mixed real-robot outcomes.',
  relevance:
    'Our review separates prediction quality, policy evaluation, and downstream robot performance, with practical implications for recording touch, preserving data provenance, and evaluating generated trajectories.',
  sourceLabel: 'Primary source: DexTouch-WM on arXiv',
  sourceUrl: 'https://arxiv.org/abs/2609.20649',
  sourceDate: '2026-09-17',
  reviewedAt: '2026-09-18',
  reviewUrl: '/research/dextouch-wm-human-touch-world-model-2026',
  reviewLabel: 'Read the human-touch transfer review',
};

export const homeProofPoints: ContentTile[] = [
  {
    title: 'Evaluation-first positioning',
    description: 'The site explains surface geometry, signal-output concepts, interfaces, and source context so readers can avoid unsupported claims.',
  },
  {
    title: 'Technical vocabulary readers recognize',
    description: 'Robot skin, tactile AI, e-skin, slip detection, multimodal sensing, ROS 2 pipelines, and sensor fusion are used in practical context.',
  },
  {
    title: 'Conservative claim discipline',
    description: 'Durability, operating range, latency, and resolution claims are routed to source-backed research notes or clearly labeled contact context instead of broad public promises.',
  },
  {
    title: 'Searchable content clusters',
    description: 'Guide, use-case, research, glossary, comparison, and roadmap pages reinforce each other with natural internal links.',
  },
];

export const homeUseCases = [
  {
    title: 'Humanoid robot hands',
    text: 'Add touch feedback to dexterous manipulation, contact response, and force-limited control.',
  },
  {
    title: 'Industrial safety skins',
    text: 'Wrap collaborative robots in a visible contact layer that supports safer interaction.',
  },
  {
    title: 'Precision grasping',
    text: 'Improve slip awareness, fragile-object handling, and grip confidence for manipulation teams.',
  },
  {
    title: 'Assistive surfaces',
    text: 'Support safer force control and better surface feedback for medical and assistive devices.',
  },
];

export const authorityHeroVisual: AuthorityHeroVisual = {
  image: '/generated/brand/roboskin-tactile-material-study-v2.webp',
  imageAlt:
    'Robotic fingertip pressing a flexible tactile sensor sheet with a copper micro-grid on a precision research fixture.',
};

export const homeBrandAssets: HomeBrandAssets = {
  brandBoard: {
    image: '/generated/brand/roboskin-brand-board.webp',
    imageAlt:
      'RoboSkin.ai brand system board showing a tactile grid logo, cold blue signal palette, typography, report cover, and robotic skin imagery.',
  },
  hero: {
    image: '/generated/brand/roboskin-touch.webp',
    imageAlt:
      'AI-generated concept of an articulated white robotic finger pressing a blue silicone pad into a flexible sensor grid.',
  },
};

export const pageVisuals = {
  products: {
    image: '/generated/pages/domain-use-visual.webp',
    imageAlt:
      'Technical workbench showing RoboSkin.ai guide routes connected to robot skin, tactile AI, and research context.',
    caption: 'Guide-route visual for RoboSkin.ai research and category routes.',
  },
  applications: {
    image: '/generated/pages/application-contexts.webp',
    imageAlt:
      'Robot hand, gripper, and assistive surface examples connected by blue tactile sensing signals.',
    caption: 'Application-context visual for robot skin, e-skin, and tactile AI use cases.',
  },
  technology: {
    image: '/generated/pages/technology-signal-flow.webp',
    imageAlt:
      'Layered tactile sensor surface sending signals through processing boards and robot-ready data views.',
    caption: 'Technology visual showing tactile sensing layers and signal flow.',
  },
  resources: {
    image: '/generated/pages/resources-library.webp',
    imageAlt:
      'Organized robot skin learning library with technical cards, tactile sensor samples, and research screens.',
    caption: 'Resource-library visual for public learning routes and technical references.',
  },
  comparison: {
    image: '/generated/pages/comparison-matrix.webp',
    imageAlt:
      'Dark technical comparison matrix with robot skin routes, tactile sensor modules, and evaluation indicators.',
    caption: 'Comparison visual for evaluating RoboSkin.ai guide routes.',
  },
  implementation: {
    image: '/generated/pages/category-roadmap.webp',
    imageAlt:
      'Roadmap-style robotics bench showing tactile sensing stages from category orientation to inquiry path.',
    caption: 'Category-roadmap visual for robot skin implementation and positioning stages.',
  },
  caseStudies: {
    image: '/generated/pages/case-contexts.webp',
    imageAlt:
      'Three application-context panels showing robotic gripper, humanoid hand, and tactile sensor evaluation scenes.',
    caption: 'Case-context visual for conservative robot skin application summaries.',
  },
  about: {
    image: '/generated/pages/about-contact-inquiry.webp',
    imageAlt:
      'RoboSkin inquiry desk with robot hand, tactile skin sample, and organized technical contact materials.',
    caption: 'About-page visual for RoboSkin.ai as a conservative information resource.',
  },
  contact: {
    image: '/generated/pages/about-contact-inquiry.webp',
    imageAlt:
      'Research contact workstation with robot hand, tactile sensor sample, and contact cards.',
    caption: 'Contact-page visual for source suggestions, partnership, and research inquiries.',
  },
  answers: {
    image: '/generated/pages/glossary-faq-answers.webp',
    imageAlt:
      'Robot skin sample surrounded by concise tactile AI concept icons and answer-path nodes.',
    caption: 'Answer-page visual for glossary and FAQ routes.',
  },
} satisfies Record<string, PageVisual>;

export const authorityLinkGroups: AuthorityLinkGroup[] = [
  {
    title: 'Learn the category',
    summary: 'Definitions and technical explainers for robot skin, tactile AI, e-skin, and tactile sensing terms.',
    links: [
      {
        label: 'Open the robot skin glossary',
        href: '/glossary',
        description: 'Concise definitions for robot skin, tactile AI, e-skin, slip detection, and ROS 2 tactile pipelines.',
      },
      {
        label: 'Start with what robot skin means',
        href: '/robot-skin',
        description: 'A focused definition page for robot skin, robotic skin, tactile surfaces, and contact-aware robotics.',
      },
      {
        label: 'Read the robot skin FAQ',
        href: '/faq',
        description: 'Short answers about evaluation, integration, public references, and claim limits.',
      },
      {
        label: 'Explore tactile AI technology',
        href: '/technology',
        description: 'A system view of sensing layers, signal processing, middleware, and validation fit.',
      },
      {
        label: 'Read the Physical AI explainer',
        href: '/physical-ai',
        description: 'A broad map of multimodal perception, reasoning, robot policies, control, embodiment, safety, and measured feedback.',
      },
      {
        label: 'Map Physical AI touch data',
        href: '/physical-ai-touch',
        description: 'A guide to contact data for grasping, safety, evaluation, and robot learning workflows.',
      },
    ],
  },
  {
    title: 'Track the field',
    summary: 'Research notes and industry assets for teams following the tactile AI stack.',
    links: [
      {
        label: 'Compare tactile sensors by manipulation task',
        href: '/guides/tactile-sensor-benchmark-robot-manipulation',
        description: 'A task-first benchmark guide for visual, acoustic, magnetic, and resistive tactile sensing.',
      },
      {
        label: 'Review the HT-Bench full-hand tactile benchmark',
        href: '/research/ht-bench-full-hand-tactile-representations-2026',
        description: 'A source-backed brief on full-hand tactile representations, egocentric vision, and unseen-task evaluation.',
      },
      {
        label: 'Browse tactile datasets for robot learning',
        href: '/datasets',
        description: 'A 2026 directory covering contact sequences, split leakage, signals, tasks, and transfer limits.',
      },
      {
        label: 'Compare tactile foundation models',
        href: '/tactile-foundation-models',
        description: 'A source-bounded comparison of representations, world models, policies, and tactile control systems.',
      },
      {
        label: 'Compare visuo-tactile world models',
        href: '/guides/visuo-tactile-world-models-robot-manipulation',
        description: 'A 2026 comparison of contact prediction, action-conditioned rollouts, planning evidence, and transfer limits.',
      },
      {
        label: 'Read the FeelWorld planning brief',
        href: '/research/feelworld-visuo-tactile-world-model-2026',
        description: 'A source-backed brief on contact, force-related tactile state, slip prediction, and robot planning.',
      },
      {
        label: 'Read the underwater self-healing e-skin brief',
        href: '/news/underwater-self-healing-electronic-skin-nus-2026',
        description: 'NUS research combining touch sensing, damage detection, and self-repair for underwater electronic skin.',
      },
      {
        label: 'Track the TouchWorld tactile foundation model',
        href: '/news/touchworld-tactile-foundation-model-dexterous-manipulation-2026',
        description: 'A news brief on tactile prediction, fast contact correction, and dexterous robot manipulation.',
      },
      {
        label: 'Browse robot hand tactile sensor research',
        href: '/research',
        description: 'Technical briefs about tactile sensors, soft robotic skin, multimodal sensing, and robot hands.',
      },
      {
        label: 'Read full-hand tactile sensing analysis',
        href: '/news/full-hand-tactile-sensing-robot-hands-vision-control',
        description: 'A news brief on full-hand tactile sensing, robot hand control, and why vision-only manipulation needs contact feedback.',
      },
      {
        label: 'Track robot installation demand',
        href: '/news/global-robot-installations-542000-physical-ai-touch',
        description: 'A market signal linking industrial robot installations to Physical AI, tactile feedback, and robot skin evaluation.',
      },
      {
        label: 'Open Dream-Tac world-action model notes',
        href: '/research/dream-tac-tactile-world-action-model-2026',
        description: 'A research brief on tactile world models, robot skin data, and Physical AI contact prediction.',
      },
      {
        label: 'Review single-material soft robotic skin',
        href: '/research/single-material-soft-robotic-skin-2025',
        description: 'An e-skin research brief on multimodal sensing, soft robotic skin, pressure, strain, and temperature.',
      },
      {
        label: 'Use the ROS 2 tactile sensor pipeline',
        href: '/research/ros2-kilted-tactile-pipeline-2026',
        description: 'A robotics software guide to tactile messages, rosbag replay, and robot skin data evaluation.',
      },
      {
        label: 'Read GenForce transferable force sensing',
        href: '/research/genforce-transferable-force-sensing-2026',
        description: 'A research brief on transferable force sensing, tactile sensor calibration, and simulation-to-real limits.',
      },
      {
        label: 'Open robot skin paper routes',
        href: '/research/robot-skin-papers',
        description: 'A source-backed research index for robot skin papers, tactile AI papers, and e-skin research routes.',
      },
      {
        label: 'View RoboSkin library',
        href: '/resources',
        description: 'Briefs, stack maps, and reference paths for serious robotics readers.',
      },
      {
        label: 'Compare structured research records',
        href: '/research-index',
        description: 'Filter source-backed records by sensing principle, modality, evidence, and limitations.',
      },
    ],
  },
  {
    title: 'Evaluate paths',
    summary: 'Routes for comparing tactile sensor evidence, robot-learning data, and integration constraints.',
    links: [
      {
        label: 'Compare tactile sensor evidence',
        href: '/guides/tactile-sensor-benchmark-robot-manipulation',
        description: 'Compare visual, acoustic, magnetic, and resistive sensing by manipulation task and evidence boundary.',
      },
      {
        label: 'Compare robot skin and e-skin',
        href: '/guides/robot-skin-vs-e-skin',
        description: 'Clarify where robot skin, e-skin, electronic skin, and tactile AI overlap.',
      },
      {
        label: 'Plan a ROS 2 tactile pipeline',
        href: '/guides/ros2-tactile-sensing',
        description: 'Review timestamps, calibration, frames, logging, replay, and controller integration.',
      },
      {
        label: 'Review humanoid robot skin',
        href: '/humanoid-robot-skin',
        description: 'A targeted application page for humanoid robot hands, arms, contact sensing, and tactile feedback.',
      },
      {
        label: 'Review robot hand tactile sensors',
        href: '/applications/robot-hand-tactile-sensor',
        description: 'A hand-level page for fingertip, palm, full-hand, slip, and grasp-stability sensing.',
      },
      {
        label: 'Open the tactile dataset directory',
        href: '/datasets',
        description: 'Compare public touch-data resources, splits, task fit, and transfer limits.',
      },
    ],
  },
  {
    title: 'Improve the resource',
    summary: 'Contact paths for source corrections, research suggestions, and editorial collaboration.',
    links: [
      {
        label: 'Submit source',
        href: '/contact?requestType=research',
        description: 'Send a public paper, correction, or useful reference for future updates.',
      },
      {
        label: 'Discuss editorial collaboration',
        href: '/contact?requestType=partnership',
        description: 'Open a conversation about research summaries, explainers, or category education.',
      },
      {
        label: 'General contact',
        href: '/contact?requestType=other',
        description: 'Use this path for notes that do not fit the research or collaboration categories.',
      },
    ],
  },
];

export const directAnswerBlocks: DirectAnswerBlock[] = [
  {
    question: 'What is robot skin?',
    answer:
      'Robot skin integrates contact sensors with a robot surface, electronics and data handling. Available pressure, shear or slip estimates depend on the sensing pipeline. Contact observations can complement vision, particularly where the interaction is occluded.',
    href: '/glossary',
    ctaLabel: 'Open the robot skin glossary',
    image: '/generated/authority/robot-skin-definition.webp',
    imageAlt: 'Flexible robotic skin sheet with glowing tactile sensor nodes detecting a contact point.',
  },
  {
    question: 'What is tactile AI?',
    answer:
      'Tactile AI applies learned methods to contact observations for perception, prediction or robot action. An inferred contact state and a successful feedback response are different outputs; each needs evaluation in its intended sensing and task conditions.',
    href: '/research',
    ctaLabel: 'Browse tactile AI research',
    image: '/generated/authority/tactile-ai-loop.webp',
    imageAlt: 'Robot hand tactile signals flowing through edge AI and controller modules in a feedback loop.',
  },
  {
    question: 'What is Physical AI?',
    answer:
      'Physical AI is a broad term for AI systems that perceive, reason, and act through physical machines. A complete system connects sensors and models to robot policies, control, actuation, safety, and measured feedback.',
    href: '/physical-ai',
    ctaLabel: 'Read the Physical AI explainer',
  },
  {
    question: 'What is e-skin?',
    answer:
      'E-skin, or electronic skin, is a flexible or soft sensor layer designed to measure contact-related signals on non-flat surfaces. In robotics, e-skin can cover fingertips, palms, gripper pads, prosthetics, arms, or safety surfaces.',
    href: '/research/single-material-soft-robotic-skin-2025',
    ctaLabel: 'Read the e-skin brief',
  },
  {
    question: 'Why do humanoid robot hands need touch?',
    answer:
      'Humanoid robot hands need touch because dexterous manipulation depends on contact timing, pressure, shear, slip, and object stability. Vision can guide a hand toward an object, but tactile sensing helps the robot understand what happens during contact.',
    href: '/applications',
    ctaLabel: 'View humanoid robot skin applications',
  },
  {
    question: 'How is tactile sensing different from vision or force-torque sensing?',
    answer:
      'Vision observes a scene from outside contact, while tactile sensing measures what happens at the contact surface. Force-torque sensors can measure aggregate loads, but robot skin can expose distributed contact patterns across fingertips, grippers, or curved surfaces.',
    href: '/technology',
    ctaLabel: 'Explore tactile AI technology',
  },
];

export const homePhysicalAiSignals: ContentTile[] = [
  {
    title: 'Robot skin is the contact layer',
    description:
      'Physical AI systems need local contact evidence when hands, grippers, tools, or body surfaces touch the world. Robot skin gives that evidence a surface layer.',
    href: '/robot-skin',
    ctaLabel: 'Read robot skin',
  },
  {
    title: 'Tactile AI turns touch into behavior',
    description:
      'Tactile AI connects pressure, shear, slip, calibration, timestamps, and controller-facing features so touch can support action, evaluation, or learning.',
    href: '/tactile-ai',
    ctaLabel: 'Open tactile AI',
  },
  {
    title: 'Contact feedback makes the route measurable',
    description:
      'The strongest Physical AI route links visible definitions to tactile feedback, touch data, source-backed research, and conservative claim boundaries.',
    href: '/guides/tactile-feedback-for-physical-ai',
    ctaLabel: 'Map feedback',
  },
];

export const tactileAiStack: TechnologyLayer[] = [
  {
    title: 'Skin materials',
    summary: 'Flexible, soft, stretchable, or conformal surfaces that define where contact can be measured.',
  },
  {
    title: 'Tactile sensors',
    summary: 'Capacitive, piezoresistive, optical, magnetic, liquid metal, or multimodal sensor arrays for robot touch.',
  },
  {
    title: 'Signal processing',
    summary: 'Filtering, calibration, timestamping, and feature extraction that turn raw contact into usable streams.',
  },
  {
    title: 'Edge AI',
    summary: 'Local models and embedded processing for slip events, contact classification, and lower-latency response.',
  },
  {
    title: 'Robot control',
    summary: 'Middleware, controllers, and policies that use touch for grasping, safety, manipulation, and evaluation.',
  },
  {
    title: 'Safety reflex',
    summary: 'Contact-aware responses that help Physical AI systems behave more safely around people and objects.',
  },
  {
    title: 'Tactile data feedback',
    summary: 'Logs, datasets, benchmarks, and replay loops that make robot touch measurable and improvable over time.',
  },
];

export const marketSignals: ContentTile[] = [
  {
    title: 'Humanoid programs need hands',
    description: 'Dexterous manipulation creates demand for tactile feedback beyond vision and force-torque sensing.',
  },
  {
    title: 'Automation needs safer contact',
    description: 'Grippers, cobots, and warehouse systems need better signals for slip, collision, proximity, and fragile handling.',
  },
  {
    title: 'Embodied AI needs new data',
    description: 'Tactile datasets and benchmark protocols will matter as Physical AI moves from perception to contact-rich work.',
  },
  {
    title: 'Flexible electronics are maturing',
    description: 'Materials, sensor arrays, and embedded processing are moving tactile sensing closer to deployable robot surfaces.',
  },
];

export const manifesto = {
  title: 'Why tactile AI matters',
  summary: 'Robots need contact data, not just vision, when tasks involve grasping, sliding, pressure, or safe physical interaction.',
};

export const featuredIndustryAssets: FeaturedIndustryAsset[] = [
  {
    kicker: 'Guide',
    title: 'Tactile AI field overview',
    summary: 'A public entry point for robot hands, e-skin, flexible sensors, tactile data, and Physical AI applications.',
    href: '/resources',
    ctaLabel: 'View guide',
    code: 'GUIDE-01',
    accent: 'blue',
    includes: ['Market themes', 'Research signals', 'Application areas', 'Reader questions'],
    image: '/generated/authority/state-of-tactile-ai-cover.webp',
    imageAlt: 'Dark technical report cover background with robot hand, tactile sensor sheet, and blue data streams.',
  },
  {
    kicker: 'Explainer',
    title: 'Humanoid Tactile Stack Map',
    summary: 'A public learning map across sensors, materials, edge AI, datasets, grippers, prosthetics, simulation, and safety skins.',
    href: '/technology',
    ctaLabel: 'Read map',
    code: 'MAP-07',
    accent: 'teal',
    includes: ['Stack layers', 'Sensor categories', 'Data paths', 'Evaluation triggers'],
    image: '/generated/authority/humanoid-stack-map-cover.webp',
    imageAlt: 'Layered humanoid tactile stack modules connected by cyan signal paths.',
  },
  {
    kicker: 'Open-source kit',
    title: 'ROS 2 tactile starter kit',
    summary: 'A hardware-neutral message contract, synthetic publisher, contract monitor, rosbag2 QoS, and calibration metadata example.',
    href: '/guides/ros2-tactile-sensing',
    ctaLabel: 'Open the implementation guide',
    code: 'ROS2-01',
    accent: 'amber',
    includes: ['TactileArray contract', 'Synthetic demo', 'rosbag2 QoS', 'Apache-2.0'],
    image: '/generated/authority/research-ros2-tactile-pipeline.webp',
    imageAlt: 'Robot hand tactile sensor connected to compute modules and ROS 2 middleware data lanes.',
  },
  {
    kicker: 'Reference',
    title: 'Robot Skin Evaluation Index',
    summary: 'A public reference direction for comparing tactile sensor concepts, benchmark methods, and robot skin evaluation paths.',
    href: '/guides/tactile-sensor-benchmark-robot-manipulation',
    ctaLabel: 'Compare sensor evidence',
    code: 'INDEX-04',
    accent: 'rose',
    includes: ['Evaluation criteria', 'Sensor concepts', 'Benchmark prompts', 'Source context'],
    image: '/generated/authority/roboskin-index-cover.webp',
    imageAlt: 'Tactile sensor kit evaluation bench with robot fingertip, sensor tiles, and abstract benchmark grid.',
  },
];

export const researchResourceIndex: ResearchResourceEntry[] = [
  {
    title: 'Graphene and liquid metal 3D force sensing',
    summary: 'A technical brief on normal force, shear force, slip, and texture sensing for robot fingertips.',
    href: '/research/graphene-liquid-metal-3d-force-2026',
    label: 'Research brief',
    image: '/generated/authority/research-graphene-liquid-metal.webp',
    imageAlt: 'Macro robotic fingertip tactile sensor with graphene-like layers and liquid metal microchannels.',
  },
  {
    title: 'Single-material soft robotic skin',
    summary: 'A current note on soft e-skin architectures using impedance and machine learning for multimodal touch.',
    href: '/research/single-material-soft-robotic-skin-2025',
    label: 'E-skin brief',
    image: '/generated/authority/research-soft-robotic-skin.webp',
    imageAlt: 'Soft robotic skin sheet bending over a curved robot surface with teal tactile sensing highlights.',
  },
  {
    title: 'ROS 2 tactile pipeline context',
    summary: 'A source-backed route for recording, replaying, transforming, and consuming tactile sensor streams.',
    href: '/research/ros2-kilted-tactile-pipeline-2026',
    label: 'Pipeline brief',
    image: '/generated/authority/research-ros2-tactile-pipeline.webp',
    imageAlt: 'Robot hand tactile sensor connected to compact compute modules and blue middleware data lanes.',
  },
  {
    title: 'Humanoid tactile stack map',
    summary: 'A public route for mapping sensors, materials, middleware, edge AI, datasets, and evaluation triggers.',
    href: '/resources',
    label: 'Resource path',
    image: '/generated/authority/humanoid-stack-map-cover.webp',
    imageAlt: 'Humanoid tactile stack modules connected across sensor, edge AI, and feedback layers.',
  },
  {
    title: 'RoboSkin public references',
    summary: 'Use public research notes, glossary definitions, and educational references for evaluation context.',
    href: '/research-index',
    label: 'Research index',
    image: '/generated/authority/roboskin-index-cover.webp',
    imageAlt: 'Organized tactile sensor evaluation kit with robot fingertip and benchmark objects.',
  },
];

export const productCards = [
  {
    name: 'Define contact signals and robot skin coverage',
    bestFor: 'Readers choosing between contact detection, a tactile fingertip, and a distributed skin',
    summary: 'Start with the difference between a sensing element and an integrated robot surface. Identify the contact location, measured signal, and action the robot should take.',
    inputsOutputs: 'A task description becomes a list of required contact signals and coverage areas.',
    specs: ['Contact events', 'Pressure and force measurements', 'Surface coverage', 'Robot skin and e-skin terminology'],
    evaluation: ['Where can contact happen?', 'Is a binary event enough?', 'Does the task need contact location or a spatial map?', 'What response will use the signal?'],
    verificationNote: 'A reported sensing capability must be checked for the specific sensor and mounting arrangement.',
    cta: 'Understand robot skin',
    href: '/robot-skin',
  },
  {
    name: 'Compare tactile sensors for robot hands and grippers',
    bestFor: 'Engineers shortlisting tactile sensors for hands, grippers, or soft surfaces',
    summary: 'Compare optical, magnetic, resistive, and other sensing systems using their documented outputs, geometry, calibration requirements, and task evidence.',
    inputsOutputs: 'A sensing requirement becomes a shortlist with documented constraints and primary sources.',
    specs: ['DIGIT and GelSight Mini', 'ReSkin magnetic sensing', 'Raw data versus derived estimates', 'Mounting and calibration'],
    evaluation: ['What does the hardware measure directly?', 'Which values require a learned model?', 'Are code and calibration procedures available?', 'Was the claimed result measured on a comparable task?'],
    verificationNote: 'The sensor directory links to research and manufacturer documentation; it is not a stock or purchasing catalog.',
    cta: 'Compare tactile sensors',
    href: '/sensors',
  },
  {
    name: 'Record and replay tactile data with Python and ROS 2',
    bestFor: 'Developers moving from a sensor stream to recorded data and robot feedback',
    summary: 'Follow the Python and ROS 2 exercises to inspect samples, preserve timestamps and units, replay observations, and define an evaluation before connecting a controller.',
    inputsOutputs: 'Recorded or synthetic observations become plots, replayable messages, and an explicit validation plan.',
    specs: ['Python CSV inspection', 'ROS 2 messages and replay', 'Calibration records', 'Task-level evaluation'],
    evaluation: ['Are time, units, and coordinate frames explicit?', 'Can invalid samples be identified?', 'Can the sequence be replayed?', 'Does evaluation measure object outcomes as well as prediction accuracy?'],
    verificationNote: 'Tutorial exercises use documented examples and synthetic data; running them does not establish hardware performance.',
    cta: 'Start the programming tutorials',
    href: '/robotics-programming',
  },
];

export const evaluationPoints: EvaluationPoint[] = [
  {
    title: 'Category orientation',
    summary: 'A concise route for readers comparing robot skin, tactile AI, e-skin, and related robotics terminology.',
    checkpoints: ['Research route discovery', 'Glossary definitions', 'Application context', 'Source quality'],
    href: '/applications',
    ctaLabel: 'Explore applications',
  },
  {
    title: 'Research context',
    summary: 'A practical route for understanding robot hands, grippers, curved surfaces, and tactile sensing vocabulary without product claims.',
    checkpoints: ['Humanoid robotics context', 'Surface and curvature terminology', 'Tactile data concepts', 'Source-backed research notes'],
    href: '/research',
    ctaLabel: 'Explore research',
  },
  {
    title: 'Evidence policy',
    summary: 'Public pages stay conservative and avoid implying availability, certification, benchmarks, or customer relationships.',
    checkpoints: ['No invented benchmarks', 'No unsupported customer claims', 'Clearly labeled source context', 'Application-specific source framing'],
    href: '/faq',
    ctaLabel: 'Read the FAQ',
  },
];

export const solutionCards = [
  {
    title: 'An object slips after the gripper closes',
    problem: 'Successful initial contact does not establish that the grasp will survive movement or disturbance.',
    why: 'Separate slip detection from the recovery action and the final object-retention outcome.',
    path: 'Start with slip cues, then compare sensor latency, false alarms, and closed-loop recovery evidence.',
    note: 'Record disturbances, contact geometry, and failed recoveries as well as successful trials.',
    href: '/guides/slip-detection-robot-hand',
    cta: 'Plan a slip-detection evaluation',
  },
  {
    title: 'A robot cannot tell where body contact occurs',
    problem: 'A fingertip sensor covers only a small part of the surfaces that may contact the environment.',
    why: 'Map likely contact regions before selecting distributed sensing and connecting readings to robot coordinates.',
    path: 'Review whole-hand, arm, and body coverage together with wiring, compliant mounting, and data routing.',
    note: 'Contact awareness is an input to a control system; it does not establish safety certification.',
    href: '/humanoid-robot-skin',
    cta: 'Map humanoid tactile coverage',
  },
  {
    title: 'Sensor readings change after remounting',
    problem: 'A new contact surface, lighting condition, or mounting arrangement can invalidate an earlier baseline.',
    why: 'Keep raw measurements, reconstructed geometry, and force estimates separate when diagnosing drift.',
    path: 'Define the measurement target, record a baseline, and validate calibration on held-out contacts.',
    note: 'An optical image is not automatically a calibrated force map.',
    href: '/guides/tactile-sensor-calibration',
    cta: 'Review the calibration workflow',
  },
  {
    title: 'A robot policy needs reusable touch data',
    problem: 'A paper describing tactile recordings does not guarantee downloadable data or a reusable license.',
    why: 'Check access, modality, embodiment, tasks, synchronization, and splits before choosing a dataset.',
    path: 'Use the tactile dataset directory, then inspect the primary files and evaluation protocol.',
    note: 'Keep adjacent frames from one trajectory out of both training and test splits.',
    href: '/datasets',
    cta: 'Find tactile datasets',
  },
];

export const technologyLayers: TechnologyLayer[] = [
  {
    title: 'Sensing layer',
    summary: 'Flexible tactile elements capture contact, pressure, and interaction events.',
    bullets: [
      'Define the sensing layout around the robot contact surface and expected interactions.',
      'Prioritize repeatability and mounting practicality over demo-only geometries.',
      'Route uncertain claims into source-backed research context instead of public promises.',
    ],
  },
  {
    title: 'Signal and processing layer',
    summary: 'Local processing turns raw sensor output into cleaner robot-ready data.',
    bullets: [
      'Clarify sampling, latency constraints, and where processing should live in your stack.',
      'Document what "robot-ready" signals mean for your controller and telemetry pipeline.',
      'Use source-backed information context when describing platform-specific interfaces.',
    ],
  },
  {
    title: 'Materials and form factor layer',
    summary: 'Mechanical design supports curved surfaces and application-driven layouts.',
    bullets: [
      'Map curvature, attachment methods, and packaging constraints early.',
      'Treat durability expectations as application-specific and supported by explicit source context.',
      'Use source-backed validation context before research, brand, or category planning.',
    ],
  },
  {
    title: 'Integration layer',
    summary: 'The site is organized around robotics workflows, research and category context.',
    bullets: [
      'Start with terminology and application context before making technical claims.',
      'Keep the public story narrow; expand details only when sources support them.',
      'Align category pages with research routes, glossary definitions, and source suggestion context.',
    ],
  },
];

export const sensorDataFlow: DataFlowStep[] = [
  {
    title: 'Contact surface',
    summary: 'Flexible tactile elements sit on the robot hand, gripper, arm, or curved body surface.',
    output: 'Local pressure, shear, slip, temperature, or contact-event signals depending on configuration.',
  },
  {
    title: 'Signal conditioning',
    summary: 'Electronics and firmware clean raw readings, align timestamps, and preserve calibration metadata.',
    output: 'Robot-ready tactile frames, event streams, or reduced contact features.',
  },
  {
    title: 'Robot middleware',
    summary: 'The integration layer maps tactile data into the team pipeline, including ROS 2, replay, logging, and controller interfaces when applicable.',
    output: 'Documented topics, coordinate frames, QoS expectations, and debug workflow.',
  },
  {
    title: 'Controller or analytics loop',
    summary: 'The robot stack uses tactile features for grip confidence, slip response, contact-aware motion, or evaluation analytics.',
    output: 'Task-specific criteria for research interpretation, category framing, or source review.',
  },
];

export const fitCriteria: FitCriterion[] = [
  {
    title: 'Geometry fit',
    description: 'Target surface area, curvature, attachment method, cable routing, and serviceability shape the relevant category or content route.',
  },
  {
    title: 'Signal fit',
    description: 'Teams should define whether they need pressure maps, shear, slip events, temperature, force/torque context, or lower-bandwidth contact events.',
  },
  {
    title: 'Software fit',
    description: 'Useful research context defines message formats, timestamps, coordinate frames, logging, replay, and calibration handling before planning claims.',
  },
  {
    title: 'Validation fit',
    description: 'Durability, latency, sensitivity, drift, and environmental claims should be measured against the exact robot and use case.',
  },
];

export const resourceSections: ResourceSection[] = [
  {
    title: 'Programming & Tutorials',
    items: [
      {"title": "LeRobot episodes, timestamps and validation", "description": "Understand v3 storage and run a bounded numeric checker on valid and broken synthetic Parquet fixtures.", "availability": "Runnable project · Python verified", "ctaLabel": "Inspect the dataset format", "href": "/guides/lerobot-dataset-format"},
      {"title": "DIGIT and GelSight Mini calibration", "description": "Separate image, depth and force targets and download a blank calibration record with units, repeats and references.", "availability": "Source-based workflow · no hardware experiment", "ctaLabel": "Prepare a calibration workflow", "href": "/guides/tactile-sensor-calibration"},

      { title: 'Robotics programming: from code to feedback', description: 'Choose Python and ROS 2 tools, learn without hardware, and connect sensor data to robot learning.', availability: 'Learning path', ctaLabel: 'Explore the programming path', href: '/robotics-programming' },
      { title: 'Process tactile data with Python', description: 'Download a complete synthetic CSV exercise with quality checks, generated plots and contact-event exports.', availability: 'Runnable project · Python verified', ctaLabel: 'Run the Python exercise', href: '/guides/python-tactile-data-processing' },
      { title: 'ROS 2 tactile messages and replay', description: 'Build the starter kit, inspect its message contract and follow the recording workflow. Local ROS runtime checks remain pending.', availability: 'Source-checked walkthrough · runtime pending', ctaLabel: 'Read the ROS 2 walkthrough', href: '/guides/ros2-tactile-sensing' },
    ],
  },
  {
    title: 'Category guides',
    items: [
      {
        title: 'Robot skin application questions',
        description: 'Connect contact-related failures to application-specific sensing and evaluation questions.',
        availability: 'Public guide',
        ctaLabel: 'Explore',
        href: '/applications',
      },
      {
        title: 'RoboSkin learning routes',
        description: 'Choose a learning route with a concrete output, from terminology to source and data review.',
        availability: 'Public guide',
        ctaLabel: 'Explore',
        href: '/products',
      },
    ],
  },
  {
    title: 'Research routes',
    items: [
      {
        title: 'Paper-review library',
        description: 'Browse source-backed notes on robot skin, flexible tactile sensing, e-skin, and related robotics research.',
        availability: 'Source-based reviews',
        ctaLabel: 'Read',
        href: '/research',
      },
      {
        title: 'ROS 2 tactile pipeline context',
        description: 'Use the research route to understand robotics middleware terminology and tactile data pipeline concepts.',
        availability: 'Public note',
        ctaLabel: 'Read',
        href: '/research/ros2-kilted-tactile-pipeline-2026',
      },
    ],
  },
  {
    title: 'Terminology references',
    items: [
      {
        title: 'Glossary',
        description: 'Review definitions for robot skin, tactile AI, e-skin, slip detection, and multimodal tactile sensing.',
        availability: 'Public reference',
        ctaLabel: 'Read',
        href: '/glossary',
      },
      {
        title: 'Physical AI',
        description: 'Understand Physical AI as a full physical perception, reasoning, policy, control, embodiment, safety, and feedback system.',
        availability: 'Public explainer',
        ctaLabel: 'Read',
        href: '/physical-ai',
      },
      {
        title: 'FAQ',
        description: 'Read guidance about how to interpret public robot skin and tactile AI source boundaries.',
        availability: 'Public reference',
        ctaLabel: 'Read',
        href: '/faq',
      },
    ],
  },
  {
    title: 'Corrections and collaboration',
    items: [
      {
        title: 'Correction inquiry',
        description: 'Identify the page, exact claim and supporting source when requesting a correction.',
        availability: 'Contact path',
        ctaLabel: 'Send note',
        href: '/contact?requestType=correction',
      },
      {
        title: 'Research note submission',
        description: 'Suggest sources, corrections, or additions that improve robot skin and tactile AI category coverage.',
        availability: 'Contact path',
        ctaLabel: 'Send note',
        href: '/contact?requestType=research',
      },
    ],
  },
];

export const contactPaths: ContactPath[] = [
  {
    title: 'Research correction',
    summary: 'Use this path to suggest a source, flag an unsupported claim, or improve a robot skin research note.',
    href: '/contact?requestType=research',
    ctaLabel: 'Send a research note',
  },
  {
    title: 'Editorial collaboration',
    summary: 'Use this path for content, research, media, or partnership ideas around robot skin and tactile AI.',
    href: '/contact?requestType=partnership',
    ctaLabel: 'Discuss collaboration',
  },
  {
    title: 'Paid research inquiry',
    summary: 'Request public-source analysis for one decision. Review the Research Sprint scope, fees and evidence boundaries before sending project details.',
    href: '/research-services#inquiry',
    ctaLabel: 'Discuss a Research Sprint',
  },
];

export const comparisonRows: ComparisonRow[] = [
  {
    label: 'Best starting point',
    sensorArray: 'Robot skin fundamentals',
    developerKit: 'Research and lab route',
    customProgram: 'Applications and explainers',
  },
  {
    label: 'What it supports',
    sensorArray: 'Basic category understanding',
    developerKit: 'Research routes and glossary context',
    customProgram: 'Editorial explainers and source suggestions',
  },
  {
    label: 'Primary audience',
    sensorArray: 'General robotics readers',
    developerKit: 'Labs and education teams',
    customProgram: 'Publishers, analysts, and category owners',
  },
  {
    label: 'Recommended if you need',
    sensorArray: 'A plain-language robot skin primer',
    developerKit: 'A clear educational research hub',
    customProgram: 'A focused media or category landing page',
  },
];

export const deploymentStages: ImplementationStage[] = [
  {
    title: 'Orientation',
    summary: 'Clarify the category, audience, and information route before making claims about robot skin or tactile AI.',
    inputs: ['Audience type', 'Topic focus', 'Research goal'],
    outputs: ['Category framing', 'Relevant research routes', 'Glossary starting points'],
  },
  {
    title: 'Research mapping',
    summary: 'Connect robot skin terminology to source-backed notes, application areas, and related glossary entries.',
    inputs: ['Research sources', 'Terminology questions', 'Application context'],
    outputs: ['Source list', 'Definition links', 'Topic gaps to improve'],
  },
  {
    title: 'Category page',
    summary: 'Shape a concise educational page around the topic with visible sources and clear boundaries.',
    inputs: ['Page purpose', 'Audience need', 'Internal links'],
    outputs: ['Page outline', 'Conservative claim checklist', 'Contact route if relevant'],
  },
  {
    title: 'Editorial improvement',
    summary: 'Route source suggestions, corrections, or content collaboration interest through clearly labeled contact context.',
    inputs: ['Inquiry type', 'Organization context', 'Suggested source'],
    outputs: ['Research note suggestions', 'Correction queue', 'Partnership context'],
  },
];

export const aboutSections: AboutSection[] = [
  {
    title: 'What this site publishes',
    summary: 'RoboSkin.ai publishes source-backed robot skin and tactile AI context for readers who need a research map, not vendor copy.',
    bullets: [
      'Robot skin, tactile AI, e-skin, and tactile sensing terminology',
      'Research routes, glossary definitions, and category context',
      'A narrow public story with clearly labeled source and correction context',
    ],
  },
  {
    title: 'How readers should use it',
    summary: 'Use the site for definitions, research discovery, category framing, and source trails.',
    bullets: [
      'Start with applications, research, and glossary routes',
      'Check whether a claim is supported by public source context',
      'Use Contact for corrections and sources, or Research Services for a paid evidence review',
    ],
  },
  {
    title: 'Claims discipline',
    summary: 'The site keeps claims narrow and separates public source evidence from RoboSkin.ai editorial interpretation.',
    bullets: [
      'No invented benchmarks, customer logos, or certifications',
      'No implied product availability, customer support, or procurement route',
      'If a detail is uncertain, it belongs in source-backed context or not on the page',
    ],
  },
  {
    title: 'Independence note',
    summary: 'RoboSkin.ai is an independent information resource. Its name should not be read as an affiliation claim with similarly named products, companies, labs, or research projects.',
    bullets: [
      'External citations are references, not endorsements',
      'Similar project names need source-level attribution',
      'Brand, product, or affiliation claims require explicit public support',
    ],
  },
  {
    title: 'What to send us',
    summary: 'The clearest inquiries explain whether the goal is correction, collaboration, or research-source improvement.',
    bullets: [
      'Correction, source, or partnership context',
      'Research sources, corrections, or useful additions',
      'Content or media context for robot skin and tactile AI',
    ],
  },
];

export const tactileFaqUpdated = '2026-12-14';

export const topicFaqUpdated = '2026-11-28';

export const topicFaqEntries = [
  {
    slug: 'teleoperation-recording',
    title: 'Robot Teleoperation Data Recording FAQ',
    label: 'Record teleoperation data',
    description: 'Plan a collection pilot for robot demonstrations. Decide which commands, timestamps, camera and tactile streams, retries and operator takeovers to record.',
    entryPoint: '/robot-teleoperation',
  },
  {
    slug: 'dataset-acceptance',
    title: "Robot Learning Dataset Acceptance FAQ",
    label: 'Audit a robot learning dataset',
    description: "Check a robot learning dataset before training. Verify file access, reuse rights, observation coverage, action labels, episode splits and conversion.",
    entryPoint: '/robotics-datasets',
  },
  {
    slug: 'tactile-sensor-validation',
    title: 'Tactile Sensor Validation FAQ',
    label: 'Validate a tactile sensor on the bench',
    description: 'Test a mounted tactile sensor for load uncertainty, normal and shear crosstalk, temperature drift, scan timing and lost ROS 2 messages.',
    entryPoint: '/guides/tactile-sensor-calibration',
  },
  {
    slug: 'manipulation-evaluation',
    title: "Robot Manipulation Evaluation FAQ",
    label: 'Design a manipulation benchmark',
    description: "Plan robot manipulation evaluation for grasping, insertion and handoff. Define success, baselines, retries and physical limits before running trials.",
    entryPoint: '/tactile-manipulation',
  },
  {
    slug: 'tactile-model-validation',
    title: 'Tactile World Model Evaluation FAQ',
    label: 'Evaluate a tactile world model',
    description: 'Check whether tactile forecasts improve decisions. Compare prediction and control protocols, real-robot evidence, cross-sensor transfer and timing.',
    entryPoint: '/guides/visuo-tactile-world-models-robot-manipulation',
  },
] as const;

export const topicFaqPath = (slug: string) => `/faq/${slug}`;

export const faqItems = [
  {
    id: 'robot-skin-vs-tactile-sensor',
    question: 'What is the difference between robot skin and a tactile sensor?',
    answer: 'A tactile sensor measures contact at an element or array. Robot skin is the integrated surface: sensors, mounting, electronics, data handling, and the robot response. A single fingertip sensor is not whole-body skin.',
    ctaLabel: 'Compare robot skin and tactile sensors', href: '/guides/robot-skin-vs-tactile-sensor',
  },
  {
    id: 'simple-touch-sensor',
    question: 'When is a simple touch sensor enough?',
    answer: 'A binary contact event can be sufficient for a state transition. Contact location, force distribution, or slip detection may need richer measurements and a separately validated processing pipeline.',
    ctaLabel: 'Compare contact switches and tactile sensing', href: '/guides/robot-touch-sensor',
  },
  {
    id: 'choose-tactile-sensor',
    question: 'How do I choose a tactile sensor for a robot?',
    answer: 'Start with the task and contact geometry. Compare measured outputs, coverage, timing, calibration, replacement, software access, and task-level evidence. No sensing principle is best for every robot.',
    ctaLabel: 'Use the sensor selection guide', href: '/guides/tactile-sensor-for-robots',
  },
  {
    id: 'tactile-image-force',
    question: 'Does a tactile image directly measure force?',
    answer: 'An optical tactile sensor captures the appearance of its deformable surface. Geometry reconstruction or force estimation needs an appropriate model and calibration; image resolution alone is not force accuracy.',
    ctaLabel: 'Review calibration requirements', href: '/guides/tactile-sensor-calibration',
  },
  {
    id: 'test-slip-detection',
    question: 'What should I record when testing slip detection?',
    answer: 'Record the reference slip onset, detector output, false alarms, action timing, and whether the object was retained. Correct detection and successful recovery are different outcomes.',
    ctaLabel: 'Plan a slip-detection evaluation', href: '/guides/slip-detection-robot-hand',
  },
  {
    id: 'download-tactile-datasets',
    question: 'Where can I find tactile datasets with usable downloads?',
    answer: 'The dataset directory distinguishes inspected provider manifests, linked but unverified routes, gated resources and paper-described collections. A public file listing is not a payload validation or permission for every use. Check the record’s access date, data license, modality and split evidence.',
    ctaLabel: 'Check tactile dataset access', href: '/datasets',
  },
  {
    id: 'tactile-data-without-robot',
    question: 'Can I learn tactile data processing without a robot?',
    answer: 'Yes. The Python tutorial uses synthetic CSV samples to practice inspection, plotting, and contact-event analysis. The ROS 2 tutorial adds message and replay exercises. These are learning exercises, not hardware benchmarks.',
    ctaLabel: 'Start the programming tutorials', href: '/robotics-programming',
  },
  {
    id: 'touch-in-physical-ai',
    question: 'How does touch fit into Physical AI?',
    answer: 'Physical AI connects perception, decision-making, and action in a physical machine. Touch supplies contact feedback that a controller or learned policy can combine with vision and robot state.',
    ctaLabel: 'Read the Physical AI explainer', href: '/physical-ai',
  },
  {
    id: 'roboskin-hardware',
    question: 'Does RoboSkin.ai sell robot skin hardware?',
    answer: 'RoboSkin.ai publishes independent research guides and offers scoped research services. Sensor references describe third-party hardware and research; they are not claims of stock, compatibility, or manufacturer support.',
    ctaLabel: 'About RoboSkin.ai', href: '/about',
  },
  {
    id: 'submit-a-source',
    question: 'How can I correct a claim or suggest a source?',
    answer: 'Send the page URL, the statement to review, and a primary paper or official document. The editorial policy explains attribution and the separation between reported results and our interpretation.',
    ctaLabel: 'Send a source or correction', href: '/contact?requestType=research',
  },
  {
    "id": "sensor-update-rate",
    "question": "Does a high sensor update rate mean fast robot feedback?",
    "answer": "No. Distinguish sampling, complete-array delivery, processing, model inference and command application. A fast partial readout does not establish a fresh full-surface observation or a low contact-to-action delay. Record timestamps and the clock relationship for the complete path.",
    "ctaLabel": "Trace sensing and controller timing",
    "href": "/guides/ros2-tactile-sensing"
  },
  {
    "id": "benchmark-transfer",
    "question": "Does a benchmark score establish transfer to my robot?",
    "answer": "Only the reported conditions were evaluated. Check which objects, tasks, sensors and robots were held out, what adaptation data was used and which components were retrained. A frozen-encoder probe, fine-tuned policy and real-robot task result answer different questions.",
    "ctaLabel": "Compare adaptation and transfer evidence",
    "href": "/tactile-foundation-models"
  },
  {
    "id": "taxel-count",
    "question": "Can a larger taxel count settle a sensor comparison?",
    "answer": "No. Count physical sensing positions separately from axes, channels and reconstructed pixels. Then compare contact coverage, blind spots, useful resolution, full-array timing and the outcome of the intended task. Different hand configurations are not a ranking by count.",
    "ctaLabel": "Plan hand coverage and taxel count",
    "href": "/applications/robot-hand-tactile-sensor#taxel-count-and-coverage"
  },

] satisfies (FaqItem & { id: string })[];

export const glossaryTerms: GlossaryTerm[] = [
  {
    term: 'Robot skin',
    definition: 'A tactile sensing surface that helps a robot detect contact, pressure, shear, slip, or interaction events across hands, grippers, arms, or curved body surfaces.',
    related: ['tactile sensing', 'e-skin', 'humanoid robot skin'],
    href: '/robot-skin',
  },
  {
    term: 'Tactile AI',
    definition: 'Software and sensing workflows that turn touch data into useful robot signals for grasping, contact response, manipulation, or evaluation analytics.',
    related: ['sensor fusion', 'robot learning', 'slip detection'],
    href: '/tactile-ai',
  },
  {
    term: 'Physical AI',
    definition: 'A broad term for AI systems that perceive, reason, and act through physical machines using sensors, models, policies, control, actuation, safety, and measured feedback.',
    related: ['AI and robotics', 'embodied AI', 'robot learning', 'tactile AI'],
    href: '/physical-ai',
  },
  {
    term: 'Robot learning',
    definition: 'The use of data or experience to train robot perception, prediction, or action through demonstrations, rewards, self-supervision, simulation, or multimodal feedback.',
    related: ['imitation learning', 'reinforcement learning', 'robot datasets'],
    href: '/robot-learning',
  },
  {
    term: 'Humanoid robot',
    definition: 'A physical robot whose body plan or capabilities are designed around human-scale environments, often combining mobility, arms, hands or grippers, perception, control, and safety systems.',
    related: ['humanoid robotics', 'whole-body control', 'Physical AI'],
    href: '/humanoid-robots',
  },
  {
    term: 'Vision-language-action model',
    definition: 'A robot model that uses visual observations and language instructions to produce or condition physical actions; implementations differ in action representation, embodiment, data, and control interface.',
    related: ['VLA', 'robot foundation model', 'embodied reasoning'],
    href: '/robot-vla-models',
  },
  {
    term: 'Robot foundation model',
    definition: 'A broadly trained model intended for reuse or adaptation across multiple robot tasks, environments, or embodiments, with the claimed breadth requiring direct transfer evidence.',
    related: ['vision-language-action model', 'robot learning', 'multi-embodiment model'],
    href: '/robot-foundation-models',
  },
  {
    term: 'Robot manipulation',
    definition: 'The use of a robot arm, hand, gripper, tool, or whole body to intentionally change an object or environment through physical action.',
    related: ['robot grasping', 'dexterous manipulation', 'contact-rich manipulation'],
    href: '/robot-manipulation',
  },
  {
    term: 'E-skin',
    definition: 'Electronic skin: a flexible or soft sensor layer designed to measure contact-related signals on non-flat surfaces.',
    related: ['flexible tactile sensor', 'soft robotic skin', 'multimodal sensing'],
    href: '/e-skin',
  },
  {
    term: 'Slip detection',
    definition: 'Detection of object movement relative to a robot finger or gripper, often using shear, vibration, texture, or event-based tactile signals.',
    related: ['dexterous manipulation', 'grip control', 'event-based sensing'],
    href: '/guides/slip-detection-robot-hand',
  },
  {
    term: 'Multimodal tactile sensing',
    definition: 'A sensor approach that captures more than one stimulus type, such as pressure and temperature, while managing crosstalk and calibration.',
    related: ['temperature/pressure sensing', 'crosstalk', 'signal decoupling'],
    href: '/research/temperature-pressure-bimodal-2025',
  },
  {
    term: 'ROS 2 tactile pipeline',
    definition: 'A robotics software path for recording, replaying, transforming, and consuming tactile sensor data with consistent timestamps, frames, and middleware settings.',
    related: ['ROS 2 Kilted', 'rosbag2', 'ros2_control'],
    href: '/guides/ros2-tactile-sensing',
  },
  {
    term: 'Category context',
    definition: 'A conservative explanation of how robot skin terminology, applications, and research context relate without implying product availability.',
    related: ['applications', 'research routes', 'source context'],
    href: '/applications',
  },
  {
    term: 'Tactile sensing',
    definition: 'The measurement of physical contact through signals such as pressure, normal and shear force, slip, vibration, temperature, deformation, or tactile images.',
    related: ['tactile sensor', 'robot skin', 'contact sensing'],
    href: '/guides/tactile-sensor-for-robots',
  },
  {
    term: 'Tactile sensor',
    definition: 'A device that converts contact at a robot surface into electrical, optical, magnetic, acoustic, or other measurable observations.',
    related: ['taxel', 'force sensing', 'vision-based tactile sensor'],
    href: '/sensors',
  },
  {
    term: 'Taxel',
    definition: 'A spatially indexed tactile sensing element in an array. Unlike a pixel, its physical quantity, response area, crosstalk, and calibration depend on the sensor design.',
    related: ['tactile array', 'spatial resolution', 'crosstalk'],
    href: '/sensors',
  },
  {
    term: 'Tactile manipulation',
    definition: 'Robot manipulation that uses measured contact to estimate physical state and update grip, pose, trajectory, force, or recovery actions.',
    related: ['contact-rich manipulation', 'slip detection', 'robot control'],
    href: '/tactile-manipulation',
  },
  {
    term: 'Contact-rich manipulation',
    definition: 'A manipulation setting in which sustained or repeated physical contact is central to task success, as in insertion, surface following, folding, or in-hand reorientation.',
    related: ['tactile manipulation', 'force control', 'dexterous manipulation'],
    href: '/tactile-manipulation',
  },
  {
    term: 'Visuo-tactile perception',
    definition: 'Joint processing of visual and tactile observations to estimate material, contact, pose, stability, or other physical state.',
    related: ['sensor fusion', 'multimodal learning', 'touch-vision alignment'],
    href: '/visuo-tactile',
  },
  {
    term: 'Visuo-tactile manipulation',
    definition: 'Robot manipulation in which both visual context and measured touch influence actions such as approach, grasp stabilization, insertion correction, or recovery.',
    related: ['tactile manipulation', 'vision-touch fusion', 'robot policy'],
    href: '/visuo-tactile',
  },
  {
    term: 'Tactile representation learning',
    definition: 'Learning compact features from tactile observations for downstream perception, prediction, retrieval, or robot-control tasks.',
    related: ['tactile encoder', 'self-supervised learning', 'multimodal alignment'],
    href: '/tactile-foundation-models',
  },
  {
    term: 'Tactile foundation model',
    definition: 'A broadly pretrained tactile or multimodal model intended to transfer across multiple downstream tasks, sensors, objects, or embodiments, with the claimed breadth requiring direct evidence.',
    related: ['tactile representation', 'transfer learning', 'multimodal model'],
    href: '/tactile-foundation-models',
  },
  {
    term: 'HFM',
    definition: 'Haptic foundation model: a proposed reusable model for heterogeneous touch and contact signals. The 2026 HFM framework includes action-coupled sensing and prediction as research objectives; its frozen-encoder benchmark does not establish the full proposed framework. The term overlaps with tactile foundation model rather than defining a standardized separate class.',
    related: ['haptic foundation model', 'tactile foundation model', 'active sensing'],
    href: '/tactile-foundation-models#tactile-vs-haptic-foundation-model',
    source: { label: 'Wang et al., The Potential of Haptic Foundation Models (v1)', href: 'https://arxiv.org/html/2608.28664v1' },
  },
  {
    term: 'Tactile world model',
    definition: 'An action-conditioned model that predicts future tactile state, contact, force-related signals, slip, images, or learned touch representations.',
    related: ['world model', 'tactile prediction', 'robot planning'],
    href: '/guides/visuo-tactile-world-models-robot-manipulation',
  },
  {
    term: 'Tactile dataset',
    definition: 'A versioned collection of tactile observations and metadata, potentially aligned with vision, language, force, robot state, actions, objects, or tasks.',
    related: ['contact sequence', 'data split', 'robot learning'],
    href: '/datasets',
  },
  {
    term: 'Tactile benchmark',
    definition: 'A reproducible evaluation contract that defines tactile inputs, tasks, data splits, metrics, baselines, hardware conditions, and version.',
    related: ['evaluation protocol', 'task success', 'generalization'],
    href: '/benchmarks',
  },
  {
    term: 'Whole-body tactile sensing',
    definition: 'Distributed contact sensing across large robot surfaces such as hands, arms, torso, or other body regions rather than a single fingertip or gripper pad.',
    related: ['humanoid robot skin', 'safety skin', 'distributed sensing'],
    href: '/humanoid-robot-skin',
  },
  {
    term: 'Soft tactile sensor',
    definition: 'A tactile sensor with a compliant or flexible interface that can conform to contact geometry while measuring deformation or related physical signals.',
    related: ['e-skin', 'compliant sensing', 'flexible sensor'],
    href: '/applications/soft-robotic-skin',
  },
  {
    term: 'Shear force',
    definition: 'Force acting tangentially along a contact surface; in robotic grasping it can provide evidence about load, sliding, and incipient slip.',
    related: ['normal force', 'slip detection', 'grasp stability'],
    href: '/guides/slip-detection-robot-hand',
  },
  {
    term: 'Contact sequence',
    definition: 'The ordered tactile observations from one physical press, grasp, or continuous contact event. Keeping sequences intact helps prevent near-duplicate train-test leakage.',
    related: ['tactile dataset', 'data leakage', 'held-out evaluation'],
    href: '/datasets',
  },
];

export const caseStudySummaries: CaseStudySummary[] = [
  {
    title: 'Robotic gripper category explainer',
    context: 'A reader needed a concise way to understand how tactile sensing terms appear in robotic gripper and manipulation discussions.',
    approach: 'We connected the topic to robot skin definitions, slip detection, research notes, and relevant application context.',
    outcome: 'A clearer educational route for understanding the category without inferring product availability.',
    note: 'No public performance numbers, customer claims, or availability claims are implied.',
    ctaLabel: 'Explore applications',
    href: '/applications',
  },
  {
    title: 'Humanoid robot skin terminology route',
    context: 'A research audience needed context for contact sensing across hands, arms, and curved humanoid surfaces.',
    approach: 'We framed the topic through applications, tactile AI vocabulary, and source-backed research routes.',
    outcome: 'A category route that supports research discovery and media explanation without operating-company claims.',
    note: 'Application-specific feasibility should be supported by explicit external sources, not inferred from this site.',
    ctaLabel: 'Explore research',
    href: '/research',
  },
  {
    title: 'Source-backed category checklist',
    context: 'A reader needed to separate useful tactile AI terminology from unsupported marketing claims.',
    approach: 'We summarized audience fit, category relevance, source context, and possible content routes.',
    outcome: 'A clearer research path for source-backed category-content planning.',
    note: 'The checklist describes information routes, not a commercial product roadmap.',
    ctaLabel: 'Send a research note',
    href: '/contact?requestType=research',
  },
];

export const newsItems: NewsItem[] = [
  {
    date: '2026-04-10',
    title: 'Research map expansion',
    summary: 'We expanded the public site with guide-route, category-roadmap, and reference-library pages.',
    href: '/guides/tactile-sensor-benchmark-robot-manipulation',
    ctaLabel: 'Compare tactile sensors',
  },
  {
    date: '2026-04-09',
    title: 'Resources updated for category guidance',
    summary: 'Resource listings now emphasize public research routes, glossary definitions, and source context instead of unsupported assets.',
    href: '/resources',
    ctaLabel: 'View resources',
  },
  {
    date: '2026-04-08',
    title: 'Research-first contact guidance',
    summary: 'The Contact page emphasizes source corrections, collaboration, and research-note inquiries.',
    href: '/contact',
    ctaLabel: 'Contact',
  },
];
