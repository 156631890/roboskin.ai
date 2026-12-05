import { pathToFileURL } from 'node:url';

export function isCalendarDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isText(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isPublicSourceUrl(value) {
  if (!isText(value) || value.trim() !== value || /\s/.test(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

/** Validate loaded records, rather than source spelling or a fixed record count. */
export function checkInstructionContracts(corpus) {
  const diagnostics = [];
  const add = (rule, path, message) => diagnostics.push({ rule, path, message });
  const requireText = (value, path) => {
    if (!isText(value)) add('editorial.required', path, 'Expected non-empty text; unknown facts need an explicit boundary.');
  };
  const requireDate = (value, path) => {
    if (!isCalendarDate(value)) add('editorial.date', path, 'Expected a real Gregorian calendar date in YYYY-MM-DD format.');
  };
  const requireUrl = (value, path) => {
    if (!isPublicSourceUrl(value)) add('editorial.source-url', path, 'Expected an absolute HTTPS source URL without credentials or whitespace.');
  };
  const chronology = (first, last, path) => {
    if (isCalendarDate(first) && isCalendarDate(last) && first > last) {
      add('editorial.chronology', path, 'Review or update date precedes publication/release.');
    }
  };
  const rows = (name, key = 'id') => {
    const value = corpus[name];
    if (!Array.isArray(value)) {
      add('editorial.collection', name, 'Expected an array.');
      return [];
    }
    const ids = new Set();
    return value.flatMap((entry, index) => {
      const path = `${name}[${index}]`;
      if (entry === null || typeof entry !== 'object' || Array.isArray(entry)) {
        add('editorial.record', path, 'Expected a record.');
        return [];
      }
      const id = entry[key];
      if (typeof id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || ids.has(id)) {
        add('editorial.identity', `${path}.${key}`, 'Expected a unique, stable lowercase slug in this collection.');
      }
      ids.add(id);
      return [{ entry, path }];
    });
  };
  const sourceList = (value, path, objectKey) => {
    if (!Array.isArray(value) || value.length === 0) {
      add('editorial.sources', path, 'Expected at least one source.');
      return [];
    }
    const urls = value.map((source, index) => {
      if (objectKey) requireText(source?.[objectKey], `${path}[${index}].${objectKey}`);
      const url = objectKey ? source?.url : source;
      requireUrl(url, `${path}[${index}]${objectKey ? '.url' : ''}`);
      return url;
    });
    if (new Set(urls).size !== urls.length) add('editorial.sources', path, 'Duplicate source URLs.');
    return urls;
  };

  const research = rows('research');
  const news = rows('news');
  const models = rows('models');
  const worldModels = rows('worldModels');
  const tactileVla = rows('tactileVla', 'modelId');
  const articlePaths = new Set([
    ...research.map(({ entry }) => `/research/${entry.id}`),
    ...news.map(({ entry }) => `/news/${entry.id}`),
    ...(corpus.topicPaths ?? []),
  ]);

  for (const { entry, path } of [...research, ...news]) {
    for (const field of ['title', 'excerpt', 'content', 'author', 'category', 'sourceTitle']) requireText(entry[field], `${path}.${field}`);
    requireDate(entry.date, `${path}.date`);
    requireDate(entry.updated, `${path}.updated`);
    chronology(entry.date, entry.updated, path);
    if (Object.hasOwn(entry, 'sourceDate')) {
      requireDate(entry.sourceDate, `${path}.sourceDate`);
      chronology(entry.sourceDate, entry.updated, `${path}.sourceDate`);
    }
    requireUrl(entry.sourceUrl, `${path}.sourceUrl`);
    if (Object.hasOwn(entry, 'citationUrls')) sourceList(entry.citationUrls, `${path}.citationUrls`);
  }
  for (const { entry, path } of news) sourceList(entry.sources, `${path}.sources`, 'title');

  for (const { entry, path } of [...models, ...worldModels]) {
    requireText(entry.name, `${path}.name`);
    requireDate(entry.releaseDate, `${path}.releaseDate`);
    requireDate(entry.sourceReviewed, `${path}.sourceReviewed`);
    chronology(entry.releaseDate, entry.sourceReviewed, path);
    sourceList(entry.primarySources, `${path}.primarySources`, 'label');
  }
  for (const { entry, path } of models) {
    requireText(entry.evidenceLimitations, `${path}.evidenceLimitations`);
    requireUrl(entry.projectUrl, `${path}.projectUrl`);
    if (entry.paperUrl !== null) requireUrl(entry.paperUrl, `${path}.paperUrl`);
    const sources = Array.isArray(entry.primarySources) ? entry.primarySources : [];
    if (!sources.some((source) => source?.url === entry.projectUrl)) {
      add('editorial.source-reference', `${path}.projectUrl`, 'Project URL must be represented in primarySources.');
    }
    if (entry.paperUrl !== null && !sources.some((source) => source?.url === entry.paperUrl && source?.type === 'paper')) {
      add('editorial.source-reference', `${path}.paperUrl`, 'Paper URL must be represented as a paper in primarySources.');
    }
    if (Object.hasOwn(entry, 'researchUrl') && !articlePaths.has(entry.researchUrl)) {
      add('editorial.article-reference', `${path}.researchUrl`, 'Reference does not resolve to a News, Research or topic record.');
    }
  }
  for (const { entry, path } of worldModels) {
    requireText(entry.limitations, `${path}.limitations`);
    if (!articlePaths.has(entry.internalEvidencePath)) {
      add('editorial.article-reference', `${path}.internalEvidencePath`, 'Reference does not resolve to a News, Research or topic record.');
    }
    for (const field of ['paper', 'code', 'weights', 'data', 'license']) {
      requireText(entry.artifacts?.[field], `${path}.artifacts.${field}`);
    }
  }
  const modelById = new Map(models.map(({ entry }) => [entry.id, entry]));
  for (const { entry, path } of tactileVla) {
    requireDate(entry.sourceReviewed, `${path}.sourceReviewed`);
    for (const field of ['touchPath', 'actionPath', 'evaluationBoundary', 'metricDefinition', 'artifactBoundary', 'evidenceBoundary']) {
      requireText(entry[field], `${path}.${field}`);
    }
    const urls = sourceList(entry.sourceUrls, `${path}.sourceUrls`);
    const model = modelById.get(entry.modelId);
    if (!model) {
      add('editorial.model-reference', `${path}.modelId`, 'No model with this stable ID exists.');
      continue;
    }
    chronology(model.releaseDate, entry.sourceReviewed, path);
    const modelSources = new Set((Array.isArray(model.primarySources) ? model.primarySources : []).map((source) => source?.url));
    for (const [index, url] of urls.entries()) {
      if (!modelSources.has(url)) add('editorial.source-reference', `${path}.sourceUrls[${index}]`, 'Integration source is missing from the referenced model primarySources.');
    }
  }
  return diagnostics;
}

export async function loadInstructionCorpus() {
  const { createTypeScriptLoader } = await import('./lib/load-typescript.mjs');
  const { seoTopicPages } = createTypeScriptLoader()('src/content/seo-topic-pages.ts');
  const [research, news, models, worldModels, tactileVla] = await Promise.all([
    import('../src/lib/blog-data.ts'),
    import('../src/lib/news-data.ts'),
    import('../src/lib/robot-ai-models.ts'),
    import('../src/lib/robot-world-models.ts'),
    import('../src/lib/tactile-vla-evidence.ts'),
  ]);
  return {
    research: research.blogPosts,
    news: news.newsPosts,
    models: models.robotAiModelEntries,
    worldModels: worldModels.robotWorldModelEvidenceEntries,
    tactileVla: tactileVla.tactileVlaEvidenceEntries,
    topicPaths: seoTopicPages.map((page) => page.path),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const corpus = await loadInstructionCorpus();
  const diagnostics = checkInstructionContracts(corpus);
  const report = {
    ok: diagnostics.length === 0,
    records: Object.fromEntries(Object.entries(corpus).map(([name, entries]) => [name, entries.length])),
    diagnostics,
  };
  console.log(JSON.stringify(report, null, 2));
  process.exitCode = report.ok ? 0 : 1;
}
