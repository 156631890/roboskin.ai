import { parseCsv } from './lib/research-index-csv.mjs';
import { inspectPage } from './audit-on-page-seo.mjs';
import { entityTypes, validateSchema, vocabulary } from './lib/schema-semantics.mjs';
import { validateResearchSchema } from './lib/research-schema-policy.mjs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { inspectWorkingPaper } from './lib/working-paper-contract.mjs';
import { canonicalFor, canonicalFromHtml, canonicalOrigin, verifyWwwRedirect } from './lib/release-urls.mjs';

const base = new URL(process.argv[2] ?? canonicalOrigin);
const reportFile = new URL('../.artifacts/production-verification.json', import.meta.url);
const expectedCommitSha = process.env.EXPECTED_COMMIT_SHA
  ?? execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();

await rm(reportFile, { force: true });

const protectedUrls = JSON.parse(
  await readFile(new URL('../config/protected-urls.json', import.meta.url), 'utf8'),
);
const noindexUrls = JSON.parse(
  await readFile(new URL('../config/noindex-urls.json', import.meta.url), 'utf8'),
);
const protectedRedirects = JSON.parse(
  await readFile(new URL('../config/protected-redirects.json', import.meta.url), 'utf8'),
);
const knowledgeGraphContract = JSON.parse(
  await readFile(new URL('../config/knowledge-graph-contract.json', import.meta.url), 'utf8'),
);
const expectedIndexNowKey = (await readFile(new URL('../public/indexnow-key.txt', import.meta.url), 'utf8')).trim();

function parseJsonLd(html, pathname) {
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (blocks.length === 0) throw new Error(`${pathname} is missing JSON-LD`);
  return blocks.map((match, index) => {
    try {
      return JSON.parse(match[1]);
    } catch (error) {
      throw new Error(`${pathname} JSON-LD block ${index + 1} is invalid: ${error.message}`);
    }
  });
}


function validateHtml(html, pathname, expectedPath = pathname, indexable = true) {
  const canonical = canonicalFromHtml(html);
  if (canonical !== canonicalFor(expectedPath)) throw new Error(`${pathname} canonical is ${canonical ?? 'missing'}`);
  if ((html.match(/<h1\b/gi) ?? []).length !== 1) throw new Error(`${pathname} does not contain exactly one H1`);
  if ((html.match(/<title>/gi) ?? []).length !== 1) throw new Error(`${pathname} does not contain exactly one title`);
  const robotsPattern = indexable
    ? /<meta name="robots" content="index, follow"/i
    : /<meta name="robots" content="noindex, follow"/i;
  if (!robotsPattern.test(html)) throw new Error(`${pathname} has invalid robots metadata`);
  const jsonLd = parseJsonLd(html, pathname);
  if (/www\.roboskin\.ai|https:\/\/[^"'<]*\.vercel\.app/i.test(`${canonical}${JSON.stringify(jsonLd)}`)) {
    throw new Error(`${pathname} leaks a non-apex host in canonical or JSON-LD`);
  }
  if (/^\/(research|news)\//.test(pathname)) {
    if (!html.includes('RoboSkin.ai Editorial Team')) throw new Error(`${pathname} is missing the visible editorial author`);
    if (!html.includes('Published ') && !html.includes('Updated ')) throw new Error(`${pathname} is missing a visible published or updated date`);
  }
  return jsonLd;
}

async function fetchOk(pathname) {
  const url = new URL(pathname, base);
  const response = await fetch(url, {
    headers: { 'user-agent': 'RoboSkin deployment verifier/1.0' },
    signal: AbortSignal.timeout(15_000),
  });

  if (new URL(response.url).origin !== base.origin) {
    throw new Error(`${url.href} redirected outside the verified deployment to ${response.url}`);
  }
  if (!response.ok) throw new Error(`${url.href} returned ${response.status}`);
  return response;
}

const sitemapResponse = await fetchOk('/sitemap.xml');
if (!(sitemapResponse.headers.get('content-type') ?? '').includes('xml')) throw new Error('/sitemap.xml has an invalid content type');
const sitemapXml = await sitemapResponse.text();
const sitemapLocs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
const sitemapUrls = new Set(sitemapLocs);
const expectedSitemapUrls = new Set([
  ...protectedUrls.filter((url) => !protectedRedirects[new URL(url).pathname]),
  canonicalFor('/research-index'),
]);
const unexpectedSitemapUrls = sitemapLocs.filter((url) => !expectedSitemapUrls.has(url));
const missingSitemapUrls = [...expectedSitemapUrls].filter((url) => !sitemapUrls.has(url));
const invalidSitemapUrls = sitemapLocs.filter((url) => new URL(url).origin !== canonicalOrigin);
if (sitemapLocs.length !== sitemapUrls.size) throw new Error('Production sitemap contains duplicate loc entries');
if (unexpectedSitemapUrls.length) throw new Error(`Production sitemap contains unexpected URLs: ${unexpectedSitemapUrls.join(', ')}`);
if (missingSitemapUrls.length) throw new Error(`Production sitemap is missing URLs: ${missingSitemapUrls.join(', ')}`);
if (invalidSitemapUrls.length) throw new Error(`Production sitemap contains non-apex URLs: ${invalidSitemapUrls.join(', ')}`);

const seoDocuments = new Map();
for (const absoluteUrl of protectedUrls) {
  const pathname = new URL(absoluteUrl).pathname;
  const redirectTarget = protectedRedirects[pathname];
  const response = await fetchOk(pathname);
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('text/html')) throw new Error(`${pathname} did not return HTML`);
  const html = await response.text();
  if (!redirectTarget) seoDocuments.set(pathname, inspectPage(html, pathname));
  const jsonLd = validateHtml(html, pathname, redirectTarget ?? pathname);
  const paper = inspectWorkingPaper(html, jsonLd, pathname);
  if (paper.errors.length) throw new Error(`${pathname}: ${paper.errors.join('; ')}`);
  const releaseFiles = new Map();
  for (const download of paper.downloads) {
    const fileResponse = await fetchOk(download);
    const file = Buffer.from(await fileResponse.arrayBuffer());
    if (!file.length || (fileResponse.headers.get('content-type') ?? '').includes('text/html')) {
      throw new Error(`${download} returned an empty file or an HTML fallback`);
    }
    if (download.endsWith('.pdf') && file.subarray(0, 4).toString('ascii') !== '%PDF') throw new Error(`${download} is not a PDF`);
    if (download.endsWith('.zip') && file.readUInt32LE(0) !== 0x04034b50) throw new Error(`${download} is not a ZIP archive`);
    if (download.endsWith('.tex') && !file.toString('utf8').includes('\\documentclass')) throw new Error(`${download} is not a LaTeX source`);
    releaseFiles.set(download, file);
  }
  const manifestPath = paper.downloads.find((download) => download.endsWith('/manifest.json'));
  if (manifestPath) {
    const manifest = JSON.parse(releaseFiles.get(manifestPath).toString('utf8'));
    if (!manifest.release?.endsWith(' v0.2') || !Array.isArray(manifest.files) || manifest.files.length !== releaseFiles.size - 1) {
      throw new Error(`${manifestPath} does not describe the linked working-paper release`);
    }
    for (const entry of manifest.files) {
      const download = new URL(entry.path, new URL(manifestPath, base)).pathname;
      const file = releaseFiles.get(download);
      if (!file || file.length !== entry.bytes || createHash('sha256').update(file).digest('hex') !== entry.sha256) {
        throw new Error(`${download} differs from its release manifest`);
      }
    }
  }
}

const [indexResponse, csvResponse, jsonResponse, graphResponse, llmsResponse, llmsFullResponse, organizationsResponse, robotsResponse, vlaModelsResponse, worldModelsResponse, crawlerRobotsResponse, rssResponse, newsSitemapResponse, deploymentResponse, keyResponse] = await Promise.all([
  fetchOk('/research-index'),
  fetchOk('/research-index.csv'),
  fetchOk('/research-index.json'),
  fetchOk('/knowledge-graph.json'),
  fetchOk('/llms.txt'),
  fetchOk('/llms-full.txt'),
  fetchOk('/organizations'),
  fetchOk('/robots'),
  fetchOk('/robot-vla-models'),
  fetchOk('/robot-world-models'),
  fetchOk('/robots.txt'),
  fetchOk('/feed.xml'),
  fetchOk('/news-sitemap.xml'),
  fetchOk('/deployment.json'),
  fetchOk('/indexnow-key.txt'),
]);
if (!(indexResponse.headers.get('content-type') ?? '').includes('text/html')) throw new Error('/research-index did not return HTML');
if (!(csvResponse.headers.get('content-type') ?? '').includes('text/csv')) throw new Error('/research-index.csv has an invalid content type');
if (!(jsonResponse.headers.get('content-type') ?? '').includes('application/json')) throw new Error('/research-index.json has an invalid content type');
if (!(graphResponse.headers.get('content-type') ?? '').includes('application/json')) throw new Error('/knowledge-graph.json has an invalid content type');
if (!(llmsResponse.headers.get('content-type') ?? '').includes('text/plain')) throw new Error('/llms.txt has an invalid content type');
if (!(llmsFullResponse.headers.get('content-type') ?? '').includes('text/plain')) throw new Error('/llms-full.txt has an invalid content type');
if (!(organizationsResponse.headers.get('content-type') ?? '').includes('text/html')) throw new Error('/organizations did not return HTML');
if (!(robotsResponse.headers.get('content-type') ?? '').includes('text/html')) throw new Error('/robots did not return HTML');
if (!(vlaModelsResponse.headers.get('content-type') ?? '').includes('text/html')) throw new Error('/robot-vla-models did not return HTML');
if (!(worldModelsResponse.headers.get('content-type') ?? '').includes('text/html')) throw new Error('/robot-world-models did not return HTML');
if (!(crawlerRobotsResponse.headers.get('content-type') ?? '').includes('text/plain')) throw new Error('/robots.txt has an invalid content type');
if (!(rssResponse.headers.get('content-type') ?? '').includes('application/rss+xml')) throw new Error('/feed.xml has an invalid content type');
if (!(newsSitemapResponse.headers.get('content-type') ?? '').includes('xml')) throw new Error('/news-sitemap.xml has an invalid content type');
if (!(deploymentResponse.headers.get('content-type') ?? '').includes('application/json')) throw new Error('/deployment.json has an invalid content type');

const [indexHtml, csv, indexData, graph, llms, llmsFull, organizationsHtml, robotsHtml, vlaModelsHtml, worldModelsHtml, crawlerRobots, rss, newsSitemap, deployment, deployedIndexNowKey] = await Promise.all([
  indexResponse.text(),
  csvResponse.text(),
  jsonResponse.json(),
  graphResponse.json(),
  llmsResponse.text(),
  llmsFullResponse.text(),
  organizationsResponse.text(),
  robotsResponse.text(),
  vlaModelsResponse.text(),
  worldModelsResponse.text(),
  crawlerRobotsResponse.text(),
  rssResponse.text(),
  newsSitemapResponse.text(),
  deploymentResponse.json(),
  keyResponse.text(),
]);
if (!/^User-agent:\s*\*/i.test(crawlerRobots)
  || !/^Allow:\s*\/$/im.test(crawlerRobots)
  || !crawlerRobots.includes('Sitemap: https://roboskin.ai/sitemap.xml')
  || !crawlerRobots.includes('Sitemap: https://roboskin.ai/news-sitemap.xml')
  || crawlerRobots.includes('$Sreact.fragment')
  || crawlerRobots.length > 2048) {
  throw new Error('/robots.txt is not a valid crawler policy');
}
if (deployedIndexNowKey.trim() !== expectedIndexNowKey) throw new Error('Deployed IndexNow key does not match the committed key');
const indexJsonLd = validateHtml(indexHtml, '/research-index');
seoDocuments.set('/research-index', inspectPage(indexHtml, '/research-index'));
if (!JSON.stringify(indexJsonLd).includes('"@type":"Dataset"') || !JSON.stringify(indexJsonLd).includes('"@type":"ItemList"')) {
  throw new Error('/research-index is missing Dataset or ItemList JSON-LD');
}
if (indexData.count !== indexData.entries?.length) throw new Error('Research index JSON count differs from its entries');

if (graph.version !== knowledgeGraphContract.version) throw new Error(`Knowledge graph version is ${graph.version ?? 'missing'}`);
for (const [name, expected] of Object.entries(knowledgeGraphContract.counts)) {
  if (graph.counts?.[name] !== expected) throw new Error(`Knowledge graph expected ${name}=${expected}`);
}
if (indexData.count !== graph.counts?.researchIndex || indexData.entries?.length !== graph.counts?.researchIndex) {
  throw new Error('Research index JSON count differs from the knowledge graph');
}
if (!Array.isArray(graph.entities) || !Array.isArray(graph.sources) || !Array.isArray(graph.edges)) {
  throw new Error('Knowledge graph entities, sources, and edges must be arrays');
}
const graphEntities = graph.entities;
const graphSources = graph.sources;
const graphEdges = graph.edges;
const graphEntityById = new Map(graphEntities.map((entry) => [entry.id, entry]));
const graphSourceIds = new Set(graphSources.map((entry) => entry.id));
const graphNodeIds = new Set([...graphEntityById.keys(), ...graphSourceIds]);
const graphEdgeKeys = new Set();
if (graphEntities.length !== graph.counts.knowledgeEntities || graphEntityById.size !== graphEntities.length) {
  throw new Error('Knowledge graph entity array length or ID uniqueness is inconsistent');
}
if (graphSources.length !== graph.counts.sourceDocuments || graphSourceIds.size !== graphSources.length) {
  throw new Error('Knowledge graph source array length or ID uniqueness is inconsistent');
}
if (graphEdges.length !== graph.counts.edges) throw new Error('Knowledge graph edge array length is inconsistent');
if (graphNodeIds.size !== graphEntities.length + graphSources.length) throw new Error('Knowledge graph entity and source IDs collide');

const graphSourceUrls = new Set();
for (const source of graphSources) {
  let sourceUrl;
  try {
    sourceUrl = new URL(source.url);
  } catch {
    throw new Error(`Knowledge graph source ${source.id ?? 'missing ID'} has an invalid URL`);
  }
  if (sourceUrl.protocol !== 'https:') throw new Error(`Knowledge graph source ${source.id} does not use HTTPS`);
  if (graphSourceUrls.has(sourceUrl.href)) throw new Error(`Knowledge graph repeats source URL ${source.url}`);
  graphSourceUrls.add(sourceUrl.href);
}

const organizationRelations = ['developedBy', 'coDevelopedBy', 'contributedBy'];
const robotRelations = ['evaluatedOn', 'trainedAcross', 'demonstratedOn'];
const researchProvenanceRelations = ['sourceAffiliation', 'partOf', 'manufacturedBy', 'usesSensor', 'usesRobot'];
const researchSemanticRelations = ['introduces', 'describesDataset', 'usesDataset', 'trainedOn', 'evaluatedBy'];
const researchRelations = [...researchProvenanceRelations, ...researchSemanticRelations];
const evidenceBackedRelations = new Set([...organizationRelations, ...robotRelations, ...researchRelations]);
const sourceLabelRelations = new Set([...organizationRelations, ...researchRelations]);
const allowedGraphRelations = new Set(['supportedBy', 'benchmarkedBy', ...evidenceBackedRelations]);
const graphRelationCounts = new Map([...allowedGraphRelations].map((relation) => [relation, 0]));
const relationVocabulary = graph.relationVocabulary ?? [];
const relationVocabularyByName = new Map(relationVocabulary.map((entry) => [entry.relation, entry]));
if (relationVocabularyByName.size !== researchRelations.length
  || researchRelations.some((relation) => !relationVocabularyByName.has(relation))) throw new Error('Knowledge graph has an incomplete or duplicate research relation vocabulary');
for (const definition of relationVocabulary) {
  if (!Array.isArray(definition.fromTypes) || definition.fromTypes.length === 0
    || !Array.isArray(definition.toTypes) || definition.toTypes.length === 0
    || typeof definition.definition !== 'string' || definition.definition.trim().length < 40) throw new Error(`Knowledge graph has an invalid relation vocabulary entry ${definition.relation}`);
}
for (const edge of graphEdges) {
  const edgeKey = `${edge.from}|${edge.relation}|${edge.to}`;
  if (graphEdgeKeys.has(edgeKey)) throw new Error(`Knowledge graph repeats edge ${edgeKey}`);
  graphEdgeKeys.add(edgeKey);
  if (!allowedGraphRelations.has(edge.relation)) throw new Error(`Knowledge graph edge has unsupported relation ${edge.relation}`);
  graphRelationCounts.set(edge.relation, graphRelationCounts.get(edge.relation) + 1);
  if (!graphNodeIds.has(edge.from) || !graphNodeIds.has(edge.to)) throw new Error(`Knowledge graph edge has a missing endpoint: ${edgeKey}`);
  const fromEntity = graphEntityById.get(edge.from);
  const toEntity = graphEntityById.get(edge.to);
  if (organizationRelations.includes(edge.relation)) {
    if (fromEntity?.type !== 'model' || toEntity?.type !== 'organization') throw new Error(`Invalid model-organization edge ${edgeKey}`);
  } else if (robotRelations.includes(edge.relation)) {
    if (fromEntity?.type !== 'model' || toEntity?.type !== 'robot') throw new Error(`Invalid model-robot edge ${edgeKey}`);
  } else if (edge.relation === 'sourceAffiliation') {
    if (!['paper', 'dataset', 'benchmark', 'sensor'].includes(fromEntity?.type) || toEntity?.type !== 'organization') throw new Error(`Invalid sourceAffiliation edge ${edgeKey}`);
  } else if (edge.relation === 'partOf') {
    if (fromEntity?.type !== 'organization' || toEntity?.type !== 'organization' || edge.from === edge.to) throw new Error(`Invalid partOf edge ${edgeKey}`);
  } else if (edge.relation === 'manufacturedBy') {
    if (!['sensor', 'robot'].includes(fromEntity?.type) || toEntity?.type !== 'organization') throw new Error(`Invalid manufacturedBy edge ${edgeKey}`);
  } else if (edge.relation === 'usesSensor') {
    if (!['paper', 'dataset'].includes(fromEntity?.type) || toEntity?.type !== 'sensor') throw new Error(`Invalid usesSensor edge ${edgeKey}`);
  } else if (edge.relation === 'usesRobot') {
    if (fromEntity?.type !== 'dataset' || toEntity?.type !== 'robot') throw new Error(`Invalid usesRobot edge ${edgeKey}`);
  } else if (edge.relation === 'introduces') {
    if (fromEntity?.type !== 'paper' || !['model', 'dataset', 'benchmark'].includes(toEntity?.type)) throw new Error(`Invalid introduces edge ${edgeKey}`);
  } else if (edge.relation === 'describesDataset') {
    if (fromEntity?.type !== 'paper' || toEntity?.type !== 'dataset') throw new Error(`Invalid describesDataset edge ${edgeKey}`);
  } else if (edge.relation === 'usesDataset') {
    if (fromEntity?.type !== 'model' || toEntity?.type !== 'dataset') throw new Error(`Invalid usesDataset edge ${edgeKey}`);
  } else if (edge.relation === 'trainedOn') {
    if (fromEntity?.type !== 'model' || toEntity?.type !== 'dataset') throw new Error(`Invalid trainedOn edge ${edgeKey}`);
  } else if (edge.relation === 'evaluatedBy') {
    if (fromEntity?.type !== 'model' || toEntity?.type !== 'benchmark') throw new Error(`Invalid evaluatedBy edge ${edgeKey}`);
  }
  if (researchRelations.includes(edge.relation)) {
    const definition = relationVocabularyByName.get(edge.relation);
    if (!definition || !definition.fromTypes.includes(fromEntity?.type) || !definition.toTypes.includes(toEntity?.type)) throw new Error(`Research relation violates declared endpoints: ${edgeKey}`);
  }

  if (evidenceBackedRelations.has(edge.relation)) {
    if (!Array.isArray(edge.evidenceSourceIds) || edge.evidenceSourceIds.length === 0) throw new Error(`Evidence-backed edge lacks evidence: ${edgeKey}`);
    if (new Set(edge.evidenceSourceIds).size !== edge.evidenceSourceIds.length) throw new Error(`Evidence-backed edge repeats evidence: ${edgeKey}`);
    if (typeof edge.evidenceBoundary !== 'string' || edge.evidenceBoundary.trim().length === 0) throw new Error(`Evidence-backed edge lacks an evidence boundary: ${edgeKey}`);
    for (const sourceId of edge.evidenceSourceIds) {
      if (!graphSourceIds.has(sourceId)) throw new Error(`Knowledge graph edge references missing evidence ${sourceId}: ${edgeKey}`);
      if (!fromEntity?.primarySourceIds?.includes(sourceId)) throw new Error(`Relationship evidence is not attached to its source entity: ${edgeKey}`);
    }
  } else if (edge.evidenceSourceIds !== undefined || edge.evidenceBoundary !== undefined) {
    throw new Error(`Knowledge graph non-evidence-backed edge carries evidence qualifiers: ${edgeKey}`);
  }
  if (sourceLabelRelations.has(edge.relation)) {
    if (!Array.isArray(edge.sourceLabels) || edge.sourceLabels.length === 0
      || edge.sourceLabels.some((label) => typeof label !== 'string' || label.trim().length === 0)) throw new Error(`Evidence-backed edge lacks valid source labels: ${edgeKey}`);
  } else if (edge.sourceLabels !== undefined) {
    throw new Error(`Knowledge graph edge carries unsupported source labels: ${edgeKey}`);
  }
  if (robotRelations.includes(edge.relation)) {
    if (!Array.isArray(edge.sourceEmbodimentLabels) || edge.sourceEmbodimentLabels.length === 0
      || edge.sourceEmbodimentLabels.some((label) => typeof label !== 'string' || label.trim().length === 0)) throw new Error(`Model-robot edge lacks valid source embodiment labels: ${edgeKey}`);
  } else if (edge.sourceEmbodimentLabels !== undefined) {
    throw new Error(`Knowledge graph non-robot edge carries robot embodiment labels: ${edgeKey}`);
  }
}

const expectedRelationCounts = {
  supportedBy: graph.counts.supportedByEdges,
  benchmarkedBy: graph.counts.benchmarkedByEdges,
  developedBy: graph.counts.developedByEdges,
  coDevelopedBy: graph.counts.coDevelopedByEdges,
  contributedBy: graph.counts.contributedByEdges,
  evaluatedOn: graph.counts.evaluatedOnEdges,
  trainedAcross: graph.counts.trainedAcrossEdges,
  demonstratedOn: graph.counts.demonstratedOnEdges,
  sourceAffiliation: graph.counts.sourceAffiliationEdges,
  partOf: graph.counts.organizationHierarchyEdges,
  manufacturedBy: graph.counts.manufacturedByEdges,
  usesSensor: graph.counts.usesSensorEdges,
  usesRobot: graph.counts.usesRobotEdges,
  introduces: graph.counts.introducesEdges,
  describesDataset: graph.counts.describesDatasetEdges,
  usesDataset: graph.counts.usesDatasetEdges,
  trainedOn: graph.counts.trainedOnEdges,
  evaluatedBy: graph.counts.evaluatedByEdges,
};
for (const [relation, expected] of Object.entries(expectedRelationCounts)) {
  if (graphRelationCounts.get(relation) !== expected) throw new Error(`Knowledge graph edge count for ${relation} is inconsistent`);
}
const actualOrganizationRelationEdges = organizationRelations
  .reduce((total, relation) => total + graphRelationCounts.get(relation), 0);
if (actualOrganizationRelationEdges !== graph.counts.organizationRelationEdges) {
  throw new Error('Knowledge graph organization relation edge count is inconsistent');
}
const actualRobotRelationEdges = robotRelations
  .reduce((total, relation) => total + graphRelationCounts.get(relation), 0);
if (actualRobotRelationEdges !== graph.counts.robotRelationEdges) {
  throw new Error('Knowledge graph robot relation edge count is inconsistent');
}
const actualResearchRelationEdges = researchRelations
  .reduce((total, relation) => total + graphRelationCounts.get(relation), 0);
if (actualResearchRelationEdges !== graph.counts.researchRelationEdges) {
  throw new Error('Knowledge graph research relation edge count is inconsistent');
}
const actualResearchProvenanceEdges = researchProvenanceRelations
  .reduce((total, relation) => total + graphRelationCounts.get(relation), 0);
if (actualResearchProvenanceEdges !== graph.counts.researchProvenanceEdges) {
  throw new Error('Knowledge graph research provenance edge count is inconsistent');
}
const actualResearchSemanticEdges = researchSemanticRelations
  .reduce((total, relation) => total + graphRelationCounts.get(relation), 0);
if (actualResearchSemanticEdges !== graph.counts.researchSemanticEdges) {
  throw new Error('Knowledge graph research semantic edge count is inconsistent');
}
const actualDatasetUsageEdges = graphEdges.filter((edge) => edge.from.startsWith('dataset:') && ['usesSensor', 'usesRobot'].includes(edge.relation)).length;
if (actualDatasetUsageEdges !== graph.counts.datasetUsageEdges) {
  throw new Error('Knowledge graph dataset usage edge count is inconsistent');
}
const actualPaperSensorUsageEdges = graphEdges.filter((edge) => edge.from.startsWith('paper:') && edge.relation === 'usesSensor').length;
if (actualPaperSensorUsageEdges !== graph.counts.paperSensorUsageEdges) {
  throw new Error('Knowledge graph paper sensor usage edge count is inconsistent');
}
const classifiedEdgeCount = graph.counts.supportedByEdges
  + graph.counts.benchmarkedByEdges
  + graph.counts.organizationRelationEdges
  + graph.counts.robotRelationEdges
  + graph.counts.researchRelationEdges;
if (classifiedEdgeCount !== graph.counts.edges) throw new Error('Knowledge graph edge class totals are inconsistent');

for (const entity of graphEntities) {
  if (!Array.isArray(entity.primarySourceIds) || entity.primarySourceIds.length === 0) {
    throw new Error(`Knowledge graph entity ${entity.id} has no primary sources`);
  }
  if (new Set(entity.primarySourceIds).size !== entity.primarySourceIds.length) {
    throw new Error(`Knowledge graph entity ${entity.id} repeats a primary source`);
  }
  for (const sourceId of entity.primarySourceIds) {
    if (!graphSourceIds.has(sourceId)) throw new Error(`Knowledge graph entity ${entity.id} references missing primary source ${sourceId}`);
    if (!graphEdgeKeys.has(`${entity.id}|supportedBy|${sourceId}`)) {
      throw new Error(`Knowledge graph entity ${entity.id} lacks a supportedBy edge for ${sourceId}`);
    }
  }
}

const organizationsJsonLd = validateHtml(organizationsHtml, '/organizations');
const organizationSchemaNodes = organizationsJsonLd.flatMap((block) => block['@graph'] ?? [block]);
const organizationDirectoryId = `${canonicalFor('/organizations')}#organization-directory`;
const organizationDirectories = organizationSchemaNodes.filter((node) => node['@id'] === organizationDirectoryId);
if (organizationDirectories.length !== 1) throw new Error('/organizations must contain exactly one organization ItemList JSON-LD node');
const [organizationDirectory] = organizationDirectories;
if (organizationDirectory?.['@type'] !== 'ItemList') throw new Error('/organizations is missing the exact organization ItemList JSON-LD node');
if (!Array.isArray(organizationDirectory.itemListElement) || organizationDirectory.numberOfItems !== graph.counts.organizations || organizationDirectory.itemListElement.length !== graph.counts.organizations) {
  throw new Error('/organizations ItemList count is inconsistent');
}
const graphOrganizations = graphEntities.filter((entry) => entry.type === 'organization');
if (graphOrganizations.length !== graph.counts.organizations) throw new Error('Knowledge graph organization entity count is inconsistent');
const expectedOrganizationSchemaIds = new Set(graphOrganizations.map((organization) => organization.canonicalUrl));
if (expectedOrganizationSchemaIds.size !== graph.counts.organizations) throw new Error('Knowledge graph organization canonical IDs are not unique');
const listedOrganizationSchemaIds = organizationDirectory.itemListElement.map((entry) => entry.item?.['@id']);
if (listedOrganizationSchemaIds.some((id) => !id) || new Set(listedOrganizationSchemaIds).size !== graph.counts.organizations) {
  throw new Error('/organizations ItemList contains missing or duplicate organization IDs');
}
const actualOrganizationSchemaIds = organizationSchemaNodes
  .filter((node) => {
    const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
    return typeof node['@id'] === 'string'
      && node['@id'].startsWith(`${canonicalFor('/organizations')}#organization-`)
      && types.some((type) => ['Organization', 'CollegeOrUniversity'].includes(type));
  })
  .map((node) => node['@id']);
if (actualOrganizationSchemaIds.length !== graph.counts.organizations || new Set(actualOrganizationSchemaIds).size !== graph.counts.organizations) {
  throw new Error('/organizations does not contain exactly one schema node per graph organization');
}
for (const organizationId of expectedOrganizationSchemaIds) {
  if (!listedOrganizationSchemaIds.includes(organizationId) || !actualOrganizationSchemaIds.includes(organizationId)) {
    throw new Error(`/organizations JSON-LD is missing ${organizationId}`);
  }
}
for (const organization of graphOrganizations) {
  const fragment = new URL(organization.canonicalUrl).hash.slice(1);
  if (!fragment || !organizationsHtml.includes(`id="${fragment}"`)) throw new Error(`/organizations is missing ${organization.id}`);
}
const robotsJsonLd = validateHtml(robotsHtml, '/robots');
const robotSchemaNodes = robotsJsonLd.flatMap((block) => block['@graph'] ?? [block]);
const robotDirectoryId = `${canonicalFor('/robots')}#robot-directory`;
const robotDirectories = robotSchemaNodes.filter((node) => node['@id'] === robotDirectoryId);
if (robotDirectories.length !== 1) throw new Error('/robots must contain exactly one robot ItemList JSON-LD node');
const [robotDirectory] = robotDirectories;
if (robotDirectory?.['@type'] !== 'ItemList') throw new Error('/robots is missing the exact robot ItemList JSON-LD node');
if (!Array.isArray(robotDirectory.itemListElement) || robotDirectory.numberOfItems !== graph.counts.robots || robotDirectory.itemListElement.length !== graph.counts.robots) {
  throw new Error('/robots ItemList count is inconsistent');
}
const graphRobots = graphEntities.filter((entry) => entry.type === 'robot');
if (graphRobots.length !== graph.counts.robots) throw new Error('Knowledge graph robot entity count is inconsistent');
const expectedRobotSchemaIds = new Set(graphRobots.map((robot) => robot.canonicalUrl));
const listedRobotSchemaIds = robotDirectory.itemListElement.map((entry) => entry.item?.['@id']);
if (listedRobotSchemaIds.some((id) => !id) || new Set(listedRobotSchemaIds).size !== graph.counts.robots) {
  throw new Error('/robots ItemList contains missing or duplicate robot IDs');
}
const actualRobotSchemaIds = robotSchemaNodes
  .filter((node) => node['@type'] === 'Thing'
    && typeof node['@id'] === 'string'
    && node['@id'].startsWith(`${canonicalFor('/robots')}#robot-`))
  .map((node) => node['@id']);
if (actualRobotSchemaIds.length !== graph.counts.robots || new Set(actualRobotSchemaIds).size !== graph.counts.robots) {
  throw new Error('/robots does not contain exactly one schema node per graph robot');
}
for (const robotId of expectedRobotSchemaIds) {
  if (!listedRobotSchemaIds.includes(robotId) || !actualRobotSchemaIds.includes(robotId)) {
    throw new Error(`/robots JSON-LD is missing ${robotId}`);
  }
}
for (const robot of graphRobots) {
  const fragment = new URL(robot.canonicalUrl).hash.slice(1);
  if (!fragment || !robotsHtml.includes(`id="${fragment}"`)) throw new Error(`/robots is missing ${robot.id}`);
}
const graphVlaModels = graphEntities.filter((entry) => entry.type === 'model' && entry.attributes?.category === 'VLA');
const vlaModelIds = graphVlaModels.map((entry) => entry.id.replace(/^model:/, ''));
const vlaModelsJsonLd = validateHtml(vlaModelsHtml, '/robot-vla-models');
const vlaModelSchemaNodes = vlaModelsJsonLd.flatMap((block) => Array.isArray(block?.['@graph']) ? block['@graph'] : [block]);
const vlaModelDirectories = vlaModelSchemaNodes.filter((node) => node?.['@id'] === canonicalFor('/robot-vla-models#vla-model-index'));
if (vlaModelDirectories.length !== 1) throw new Error('/robot-vla-models must contain exactly one VLA ItemList');
const [vlaModelDirectory] = vlaModelDirectories;
const listedVlaModelIds = Array.isArray(vlaModelDirectory?.itemListElement)
  ? vlaModelDirectory.itemListElement.map((entry) => entry.item?.['@id'])
  : [];
const expectedVlaModelIds = new Set(graphVlaModels.map((entry) => entry.canonicalUrl));
const expectedTactileVlaIds = ['vitar', 'retouch', 'tau-touch-augmented-vla', 'unitacvla', 't-rex', 'vla-touch'];
if (vlaModelIds.length !== 11
  || expectedTactileVlaIds.some((id) => !vlaModelIds.includes(id))
  || vlaModelDirectory?.['@type'] !== 'ItemList'
  || vlaModelDirectory?.numberOfItems !== vlaModelIds.length
  || listedVlaModelIds.length !== vlaModelIds.length
  || new Set(listedVlaModelIds).size !== vlaModelIds.length
  || [...expectedVlaModelIds].some((id) => !listedVlaModelIds.includes(id))) {
  throw new Error('/robot-vla-models ItemList count or canonical entity references are invalid');
}
const tactileVlaDirectories = vlaModelSchemaNodes.filter((node) => node?.['@id'] === canonicalFor('/robot-vla-models#tactile-vla-integration-index'));
if (tactileVlaDirectories.length !== 1) throw new Error('/robot-vla-models must contain exactly one tactile VLA mechanism ItemList');
const [tactileVlaDirectory] = tactileVlaDirectories;
const listedTactileVlaIds = Array.isArray(tactileVlaDirectory?.itemListElement)
  ? tactileVlaDirectory.itemListElement.map((entry) => entry.item?.['@id'])
  : [];
if (tactileVlaDirectory?.['@type'] !== 'ItemList'
  || tactileVlaDirectory?.numberOfItems !== expectedTactileVlaIds.length
  || listedTactileVlaIds.length !== expectedTactileVlaIds.length
  || new Set(listedTactileVlaIds).size !== expectedTactileVlaIds.length
  || expectedTactileVlaIds.some((id) => !listedTactileVlaIds.includes(canonicalFor(`/robot-vla-models#model-${id}`)))) {
  throw new Error('/robot-vla-models tactile VLA mechanism ItemList is invalid');
}
if (vlaModelIds.some((id) => vlaModelSchemaNodes.filter((node) => node?.['@type'] === 'CreativeWork' && node['@id'] === canonicalFor(`/robot-vla-models#model-${id}`)).length !== 1)) {
  throw new Error('/robot-vla-models must own exactly one CreativeWork definition per VLA model');
}
for (const id of vlaModelIds) {
  if (!vlaModelsHtml.includes(`id="vla-model-${id}"`)) throw new Error(`/robot-vla-models is missing ${id}`);
  if (!vlaModelsHtml.includes(canonicalFor(`/robot-vla-models#model-${id}`))) {
    throw new Error(`/robot-vla-models is missing the canonical model entity for ${id}`);
  }
  if (!vlaModelsHtml.includes(`href="/robot-vla-models#model-${id}"`)) {
    throw new Error(`/robot-vla-models is missing the visible canonical-model link for ${id}`);
  }
}
for (const id of expectedTactileVlaIds) {
  if (!vlaModelsHtml.includes(`data-tactile-vla-record="${id}"`)) throw new Error(`/robot-vla-models is missing tactile mechanism row ${id}`);
}
if (!vlaModelsHtml.includes('cross-paper rank scores')
  || !vlaModelsHtml.includes('not a full-completion rate')
  || !vlaModelsHtml.includes('does not print an aggregate mean')) {
  throw new Error('/robot-vla-models is missing tactile metric boundaries');
}
const trexVlaRow = vlaModelsHtml.match(/data-vla-model-record="t-rex"[^>]*>[\s\S]*?<\/tr>/)?.[0] ?? '';
if (!trexVlaRow.includes('5,464 episodes')
  || !trexVlaRow.includes('5,473,459 frames')
  || !trexVlaRow.includes('approximately 50 hours')
  || !trexVlaRow.includes('complete 100-hour')) {
  throw new Error('/robot-vla-models is missing the T-Rex public-subset evidence boundary');
}
  const worldModelIds = ['vtam', 'dream-tac', 'feelworld', 'hitac-wam', 'touchworld', 'vitacworld'];
const worldModelJsonLd = validateHtml(worldModelsHtml, '/robot-world-models');
const worldModelJsonLdNodes = worldModelJsonLd.flatMap((block) => Array.isArray(block?.['@graph']) ? block['@graph'] : [block]);
const worldModelList = worldModelJsonLdNodes.find((node) => node?.['@id'] === canonicalFor('/robot-world-models#world-model-evidence'));
const worldModelSchemaIds = worldModelJsonLdNodes
  .filter((node) => node?.['@type'] === 'CreativeWork' && worldModelIds.some((id) => node?.['@id'] === canonicalFor(`/robot-world-models#world-model-${id}`)))
  .map((node) => node['@id']);
if (worldModelList?.['@type'] !== 'ItemList'
  || worldModelList?.numberOfItems !== worldModelIds.length
  || worldModelSchemaIds.length !== worldModelIds.length
  || new Set(worldModelSchemaIds).size !== worldModelIds.length) {
  throw new Error('/robot-world-models evidence ItemList count or identity is invalid');
}
for (const id of worldModelIds) {
  if (!worldModelsHtml.includes(`id="world-model-${id}"`)) throw new Error(`/robot-world-models is missing ${id}`);
  if (!worldModelSchemaIds.includes(canonicalFor(`/robot-world-models#world-model-${id}`))) throw new Error(`/robot-world-models JSON-LD is missing ${id}`);
}
if (!llms.includes(`${graph.counts.knowledgeEntities} source-reviewed knowledge entities`) || !llms.includes(`${graph.counts.sourceDocuments} deduplicated primary and official source records`) || !llms.includes(canonicalFor('/organizations')) || !llms.includes(canonicalFor('/robots'))) throw new Error('/llms.txt does not match the deployed knowledge graph');
const llmsFullCountChecks = [
  ['Dataset records', graph.counts.datasets],
  ['Benchmark records', graph.counts.benchmarks],
  ['Sensor records', graph.counts.sensors],
  ['Robot AI model records', graph.counts.models],
  ['Robot world-model evidence records', worldModelIds.length],
  ['Verified organization records', graph.counts.organizations],
  ['Verified model-organization relations', graph.counts.organizationRelationEdges],
  ['Source-listed research affiliations', graph.counts.sourceAffiliationEdges],
  ['Verified organization hierarchy relations', graph.counts.organizationHierarchyEdges],
  ['Verified hardware manufacturer or provider relations', graph.counts.manufacturedByEdges],
  ['Verified dataset sensor or robot relations', graph.counts.datasetUsageEdges],
  ['Verified paper-sensor relations', graph.counts.paperSensorUsageEdges],
  ['Evidence-backed research entity relations', graph.counts.researchRelationEdges],
  ['Research semantic relations', graph.counts.researchSemanticEdges],
  ['introduces relations', graph.counts.introducesEdges],
  ['describesDataset relations', graph.counts.describesDatasetEdges],
  ['usesDataset relations', graph.counts.usesDatasetEdges],
  ['trainedOn relations', graph.counts.trainedOnEdges],
  ['evaluatedBy relations', graph.counts.evaluatedByEdges],
  ['Verified robot-platform records', graph.counts.robots],
  ['Verified model-robot relations', graph.counts.robotRelationEdges],
  ['Structured research records', graph.counts.researchIndex],
];
if (llmsFullCountChecks.some(([label, count]) => !llmsFull.includes(`- ${label}: ${count}`))
  || !llmsFull.includes(canonicalFor('/organizations'))
  || !llmsFull.includes(canonicalFor('/robots'))
  || !llmsFull.includes('## Robot VLA Evidence Index')
  || vlaModelIds.some((id) => !llmsFull.includes(canonicalFor(`/robot-vla-models#model-${id}`)))
  || !llmsFull.includes('## Robot World Model Evidence')
  || !llmsFull.includes('GitHub Coming Soon')) throw new Error('/llms-full.txt is missing deployed entity knowledge');

const csvRows = parseCsv(csv);
const csvIds = csvRows.map((row) => row.id);
const jsonIds = indexData.entries.map((entry) => entry.id);
if (JSON.stringify(csvIds) !== JSON.stringify(jsonIds)) throw new Error('Research index CSV and JSON IDs differ');
for (const [index, entry] of indexData.entries.entries()) {
  for (const [column, value] of Object.entries(entry)) {
    const expected = Array.isArray(value) ? value.join('; ') : String(value);
    if (csvRows[index]?.[column] !== expected) throw new Error(`Research index CSV differs at ${entry.id}.${column}`);
  }
  const visibleValues = [entry.url, entry.title, entry.sensorPrinciple, entry.formFactor, entry.dataOutput, entry.evidence, entry.limitations, entry.reviewedAt, ...entry.modalities, ...entry.applications];
  if (visibleValues.some((value) => !indexHtml.includes(String(value)))) throw new Error(`Research index HTML is incomplete for ${entry.id}`);
}

const rssItems = [...rss.matchAll(/<item>/g)];
const rssLinks = [...rss.matchAll(/<link>([^<]+)<\/link>/g)].map((match) => match[1]);
const rssGuids = [...rss.matchAll(/<guid isPermaLink="true">([^<]+)<\/guid>/g)].map((match) => match[1]);
const invalidRssUrls = [...rssLinks, ...rssGuids].filter((url) => new URL(url).origin !== canonicalOrigin);
if (!rss.startsWith('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0">') || !rss.endsWith('</rss>')) throw new Error('RSS has an invalid envelope');
if (rssItems.length !== 50 || rssLinks.length !== 51 || rssGuids.length !== 50) throw new Error('RSS does not contain 50 complete items');
if (invalidRssUrls.length || /www\.roboskin\.ai|\.vercel\.app/.test(rss)) throw new Error('RSS contains a non-apex URL');
if (!newsSitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?><urlset')) throw new Error('News sitemap has an invalid envelope');
if (!newsSitemap.includes('xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"')) throw new Error('News sitemap is missing the Google News namespace');
if (/www\.roboskin\.ai|\.vercel\.app/.test(newsSitemap)) throw new Error('News sitemap contains a non-apex URL');

if (deployment.commitSha !== expectedCommitSha) {
  throw new Error(`Deployment commit ${deployment.commitSha ?? 'missing'} does not match expected ${expectedCommitSha}`);
}

if (base.origin === canonicalOrigin) {
  // Check the first hop, not just the final HTML. These exact routes are
  // deliberately separate from the sitemap and the original alias inventory.
  const { routes } = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
  const recovery = routes.filter((r) => /^\^\/(?:[a-z0-9/_-]|\[\.\])+\$$/.test(r.src) && !r.has &&
    (r.dest?.startsWith('/fonts/legacy/') || r.status === 308));
  const files = new Set();
  for (let i = 0; i < recovery.length; i += 4) {
    await Promise.all(recovery.slice(i, i + 4).map(async (rule) => {
      const path = rule.src.slice(1, -1).replaceAll('[.]', '.');
      const res = await fetch(new URL(path, base), { redirect: 'manual', signal: AbortSignal.timeout(15000) });
      if (rule.dest) {
        const bytes = await readFile(new URL('../public' + rule.dest, import.meta.url));
        if (res.status !== 200 || !res.headers.get('content-type')?.includes('font/woff2') ||
          !bytes.equals(Buffer.from(await res.arrayBuffer()))) throw new Error('Invalid legacy font ' + path);
      } else {
        const location = res.headers.get('location');
        await res.body?.cancel();
        if (res.status !== 308 || location !== rule.headers.Location) throw new Error(path + ' returned ' + res.status + ' to ' + location);
        const target = new URL(location);
        if (!sitemapUrls.has(canonicalFor(target.pathname))) files.add(target.pathname);
      }
    }));
  }
  for (const file of files) {
    const res = await fetchOk(file);
    if (res.redirected || res.headers.get('content-type')?.includes('text/html')) throw new Error('Invalid file target ' + file);
    await res.body?.cancel();
  }
  console.log('Verified ' + recovery.length + ' exact recovery routes and ' + files.size + ' linked downloads.');
  for (const source of ['home', 'research', 'research-index', 'datasets', 'dataset selection and reproduction planning']) {
    const url = new URL('/research-services?source=' + encodeURIComponent(source), base);
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000) });
    const location = res.headers.get('location');
    await res.body?.cancel();
    if (res.status !== 308 || location !== canonicalFor('/research-services#inquiry')) {
      throw new Error('Unexpected inquiry redirect ' + source + ': ' + res.status + ' ' + location);
    }
  }
  for (const pathname of ['/', '/research']) {
    const requestUrl = new URL(pathname, 'https://www.roboskin.ai');
    const response = await fetch(requestUrl, {
      redirect: 'manual',
      headers: { 'user-agent': 'RoboSkin deployment verifier/1.0' },
      signal: AbortSignal.timeout(15_000),
    });
    verifyWwwRedirect(requestUrl, response);
  }
}

for (const absoluteUrl of noindexUrls) {
  const pathname = new URL(absoluteUrl).pathname;
  const response = await fetchOk(pathname);
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('text/html')) throw new Error(`${pathname} did not return HTML`);
  validateHtml(await response.text(), pathname, pathname, false);
}

// Check the fixed Schema.org profile against live HTML after deployment.
const liveTypes = entityTypes([...seoDocuments.values()].flatMap((page) => page.schema));
const seoFailures = [];
const schemaUnverified = [];
for (const [pathname, page] of seoDocuments) {
  seoFailures.push(...page.schemaParseErrors.map((reason) => `${pathname}: invalid JSON-LD: ${reason}`));
  seoFailures.push(...validateResearchSchema(page.schema, pathname));
  const semantics = validateSchema(page.schema, pathname, liveTypes);
  seoFailures.push(...semantics.errors.map((issue) => `${pathname}: ${issue.property}: ${issue.reason}`));
  schemaUnverified.push(...semantics.unverified);
  seoFailures.push(...semantics.unverified.filter((issue) => issue.id.startsWith(canonicalOrigin)).map((issue) => `${pathname}: unresolved local schema entity ${issue.id}`));
}
if (seoFailures.length) throw new Error(`Production SEO verification failed:\n${seoFailures.join('\n')}`);

const verifiedPaths = [
  ...new Set([
    ...protectedUrls.map((url) => new URL(url).pathname),
    ...noindexUrls.map((url) => new URL(url).pathname),
    '/research-index',
    '/research-index.csv',
    '/research-index.json',
    '/knowledge-graph.json',
    '/llms.txt',
    '/llms-full.txt',
    '/feed.xml',
    '/news-sitemap.xml',
  ]),
];
const sitemapSha256 = createHash('sha256').update(sitemapXml).digest('hex');
const report = {
  ok: true,
  seoVerifiedPages: seoDocuments.size,
  schemaVocabularyVersion: vocabulary.version,
  schemaUnverified,
  baseUrl: base.origin,
  verifiedAt: new Date().toISOString(),
  commitSha: deployment.commitSha,
  sitemapSha256,
  verifiedPaths,
  sitemapUrlCount: sitemapUrls.size,
  protectedUrlCount: protectedUrls.length,
  noindexUrlCount: noindexUrls.length,
  researchIndexCount: indexData.entries.length,
  knowledgeEntityCount: graph.counts.knowledgeEntities,
  organizationCount: graph.counts.organizations,
  organizationRelationCount: graph.counts.organizationRelationEdges,
  robotCount: graph.counts.robots,
  robotRelationCount: graph.counts.robotRelationEdges,
};

await mkdir(new URL('../.artifacts/', import.meta.url), { recursive: true });
await writeFile(reportFile, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
console.log(`Verified ${base.origin} at ${deployment.commitSha}: ${sitemapUrls.size} sitemap URLs, ${protectedUrls.length} protected URL contract entries including ${Object.keys(protectedRedirects).length} redirect sources, ${noindexUrls.length} noindex URLs, ${graph.counts.knowledgeEntities} graph entities, ${graph.counts.organizations} organizations, ${graph.counts.robots} robot platforms, ${indexData.entries.length} research records, and ${rssItems.length} RSS items`);
