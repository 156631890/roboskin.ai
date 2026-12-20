import { hasChatGptSourceTag } from './referral-attribution.mjs';

export const analyticsConsentKey = 'roboskin-google-analytics-consent';

export function canUseGoogleAnalytics(measurementId, hostname) {
  return /^G-[A-Z0-9]+$/.test(measurementId || '') && hostname === 'roboskin.ai';
}

export function analyticsPageUrl(value) {
  try {
    const url = new URL(value);
    if (!['https:', 'http:'].includes(url.protocol)) return '';
    return url.origin + url.pathname;
  } catch {
    return '';
  }
}

export function analyticsReferrer(value) {
  const clean = analyticsPageUrl(value);
  if (!clean) return '';
  const url = new URL(clean);
  return url.hostname === 'roboskin.ai' ? clean : url.origin + '/';
}

// Only these published campaign tokens can enter GA4; arbitrary query values never do.
export const resourceCampaign = 'roboskin-resources-20261007';
const campaignChannels = new Map([
  ['x', 'social'], ['reddit', 'social'], ['github', 'referral'], ['newsletter', 'email'],
]);

export function analyticsCampaign(value, referrer = '') {
  try {
    const url = new URL(value);
    if (url.origin !== 'https://roboskin.ai') return {};
    const params = url.searchParams;
    const source = params.get('utm_source');
    const medium = params.get('utm_medium');
    const campaign = params.get('utm_campaign');
    // ChatGPT links can carry only this source tag. Recover it when the browser
    // supplies no referrer, without exposing other query values or inventing a
    // campaign name. GoogleAnalytics applies these fields only at initialization.
    if (!referrer.trim() && hasChatGptSourceTag(value)) {
      return { campaign_source: 'chatgpt.com', campaign_medium: 'referral' };
    }
    if (['utm_source', 'utm_medium', 'utm_campaign'].some(key => params.getAll(key).length !== 1)) return {};
    if (campaign !== resourceCampaign || !campaignChannels.has(source) || campaignChannels.get(source) !== medium) return {};
    return { campaign_source: source, campaign_medium: medium, campaign_name: campaign };
  } catch {
    return {};
  }
}

const sensorEvaluationResources = new Map([
  ['/resources/tactile-sensor-evaluation-template.csv', ['sensor-evaluation-template', 'resource_download']],
  ['/resources/gelsight-digit-comparison-protocol.csv', ['gelsight-digit-protocol', 'resource_download']],
  ['/resources/gelsight-digit-comparison-trials.csv', ['gelsight-digit-trials', 'resource_download']],
  ['/resources/gelsight-digit-comparison-slip-events.csv', ['gelsight-digit-slip-events', 'resource_download']],
  ['/resources/gelsight-digit-comparison-instructions.txt', ['gelsight-digit-instructions', 'resource_open']],
]);

// Shared fixed IDs keep both analytics providers on the same public resource list.
export function sensorEvaluationResource(pathname) {
  const resource = sensorEvaluationResources.get(pathname);
  return resource ? { id: resource[0], event: resource[1] } : null;
}

const robotDataResources = new Map([
  ['/resources/check-tool-use-files.py', ['tool-use-file-check', 'resource_download']],
  ['/resources/check-clamp-release.py', ['clamp-release-check', 'resource_download']],
  ['/tutorials/openvla/decode_spatial.py', ['openvla-decoder', 'resource_download']],
  ['/tutorials/openvla/trace.json', ['openvla-trace', 'resource_open']],
  ['/resources/robot-data/v2026.10.28/robot-data-decision-kit.zip', ['robot-data-decision-kit', 'resource_download']],
  ['/resources/robot-data/v2026.10.28/selection-matrix.csv', ['robot-data-matrix', 'resource_download']],
  ['/resources/robot-data/v2026.10.28/selection-matrix.json', ['robot-data-matrix', 'resource_open']],
  ['/resources/robot-data/v2026.10.28/action-contract.csv', ['robot-action-contract', 'resource_download']],
  ['/resources/robot-data/v2026.10.28/decision-record.csv', ['robot-data-decision-record', 'resource_download']],
  ['/resources/robot-data/v2026.10.28/README.txt', ['robot-data-instructions', 'resource_open']],
  ['/releases/datasets/v2026.12.12/file-checks.pdf', ['dataset-file-checks', 'resource_open']],
  ['/releases/datasets/v2026.12.12/replication.zip', ['dataset-replication-kit', 'resource_download']],
  ['/releases/datasets/v2026.12.12/splits.csv', ['bench2dex-splits', 'resource_download']],
  ['/releases/datasets/v2026.12.12/trex-episodes.csv', ['trex-episodes', 'resource_download']],
  ['/releases/robot-touch-2026/report.pdf', ['robot-touch-2026-report', 'resource_open']],
  ['/releases/robot-touch-2026/records.csv', ['robot-touch-2026-records', 'resource_download']],
  ['/releases/robot-touch-2026/data.zip', ['robot-touch-2026-kit', 'resource_download']],
]);

export function robotDataResource(pathname) {
  const resource = robotDataResources.get(pathname);
  return resource ? { id: resource[0], event: resource[1] } : null;
}

const resourceLinks = new Map([
  ['/reports/tactile-ai-robot-skin-landscape-2026#weekly-preview', ['weekly-issue-preview', 'resource_open']],
  ['/weekly-reports#membership', ['weekly-membership', 'resource_open']],
  ['/research-services', ['research-services', 'resource_open']],
  ['/reports/tactile-ai-robot-skin-landscape-2026', ['research-sample', 'resource_open']],
  ['/reports/roboskin-tactile-ai-robot-skin-sample-report-2026.pdf', ['research-sample-pdf', 'resource_download']],
  ['/reports/roboskin-tactile-ai-robot-skin-sample-report-2026.pdf#page=7', ['evaluation-checklist-pdf', 'resource_open']],
  ['/robot-vla-models', ['vla-models', 'resource_open']],
  ['/robot-vla-models#first-vla-project', ['first-vla-project', 'resource_open']],
  ['/robot-vla-models#openvla-action-decoder', ['openvla-action-decoder', 'resource_open']],
  ['/datasets#clamp-file-check', ['clamp-file-check', 'resource_open']],
  ['/datasets#dataset-file-checks', ['dataset-license-examples', 'resource_open']],
  ['/sensors/digit#section-choosing-between-digit-gelsight-mini-and-reskin', ['slip-sensor-comparison', 'resource_open']],
  ['/applications/robot-gripper-tactile-sensor#gripper-signal-choice', ['gripper-signal-choice', 'resource_open']],
  ['/vla/models', ['vla-model-comparison', 'resource_open']],
  ['/vla/timeline', ['vla-research-timeline', 'resource_open']],
  ['/robot-foundation-models', ['robot-foundation-models', 'resource_open']],
  ['/robot-world-models', ['robot-world-models', 'resource_open']],
  ['/robot-learning', ['robot-learning-data', 'resource_open']],
  ['/robot-teleoperation', ['robot-teleoperation-data', 'resource_open']],
  ['/robotics-datasets', ['robotics-dataset-directory', 'resource_open']],
  ['/robot-skin', ['robot-skin-guide', 'resource_open']],
  ['/tactile-ai', ['tactile-ai-guide', 'resource_open']],
  ['/benchmarks', ['benchmark-directory', 'resource_open']],
  ['/datasets', ['dataset-directory', 'resource_open']],
  ['/sensors', ['sensor-directory', 'resource_open']],
  ['/tactile-ai#experiment-worksheet', ['experiment-worksheet', 'resource_open']],
  ['/resources/tactile-experiment-worksheet.csv', ['experiment-worksheet', 'resource_download']],
  ['/guides/gelsight-vs-digit', ['gelsight-digit-comparison', 'resource_open']],
  ['/guides/optical-tactile-sensor-maintenance', ['optical-sensor-maintenance', 'resource_open']],
  ['/guides/optical-vs-capacitive-tactile-sensors', ['optical-capacitive-comparison', 'resource_open']],
  ['/sensors/melexis-tactaxis', ['melexis-tactaxis', 'resource_open']],
  ['/sensors/robotiq-tsf-85', ['robotiq-tsf-85', 'resource_open']],
  ['/research/bench2dex-visuo-tactile-bimanual-benchmark-2026', ['bench2dex-review', 'resource_open']],
  ['/research/state-of-robot-touch-2026', ['robot-touch-2026-review', 'resource_open']],
  ['/news/cartesian-hand-all-linear-in-hand-manipulation', ['cartesian-hand-review', 'resource_open']],
  ['/guides/ros2-tactile-sensing', ['ros2-guide', 'resource_open']],
  ['/guides/python-tactile-data-processing', ['python-guide', 'resource_open']],
  ['/guides/lerobot-dataset-format', ['lerobot-guide', 'resource_open']],
  ['/guides/lerobot-dataset-format#public-episode', ['lerobot-public-episode', 'resource_open']],
  ['/guides/lerobot-dataset-format#download', ['lerobot-download-section', 'resource_open']],
  ['/guides/lerobot-dataset-format#run', ['lerobot-run', 'resource_open']],
  ['/guides/lerobot-dataset-format#local-check', ['lerobot-local-check', 'resource_open']],
  ['/guides/tactile-sensor-calibration', ['calibration-guide', 'resource_open']],
  ['/guides/visuo-tactile-world-models-robot-manipulation', ['world-model-comparison', 'resource_open']],
  ['/tactile-foundation-models', ['tactile-models', 'resource_open']],
  ['/guides/slip-detection-robot-hand', ['slip-guide', 'resource_open']],
  ['/applications/robot-hand-tactile-sensor', ['hand-sensing-guide', 'resource_open']],
  ['/research-index.csv', ['research-index', 'resource_download']],
  ['/research-index.json', ['research-index', 'resource_download']],
  ['/experiment-results.csv', ['experiment-evidence', 'resource_download']],
  ['/resources/tactile-dataset-selection-checklist.csv', ['dataset-checklist', 'resource_download']],
  ...robotDataResources,
  ['/resources/tactile-icl/v2026.10.28/tactile-context-reproduction-kit.zip', ['tactile-icl-kit', 'resource_download']],
  ['/resources/tactile-icl/v2026.10.28/input-audit.json', ['tactile-icl-audit', 'resource_open']],
  ['/resources/tactile-icl/v2026.10.28/segment-audit.csv', ['tactile-icl-segments', 'resource_download']],
  ['/resources/tactile-icl/v2026.10.28/README.txt', ['tactile-icl-instructions', 'resource_open']],
  ['/resources/tactile-icl/v2026.10.28/inspect_release.py', ['tactile-icl-code', 'resource_download']],
  ['/resources/tactile-icl/v2026.10.28/experiment-config.json', ['tactile-icl-protocol', 'resource_open']],
  ['/resources/tactile-icl/v2026.10.28/trial-ledger.csv', ['tactile-icl-ledger', 'resource_download']],
  ['/resources/tactile-icl/v2026.10.28/citation.bib', ['tactile-icl-citation', 'resource_download']],
  ['/resources/tactile-icl/v2026.10.28/claim-ledger.csv', ['tactile-icl-claims', 'resource_download']],
  ...sensorEvaluationResources,
  // Match published artifacts, not directory prefixes or a browser's download
  // attribute. Reading a verification report is distinct from getting the kit.
  ['/tutorials/lerobot-validation/lerobot-numeric-validation.zip', ['lerobot-numeric-validation', 'resource_download']],
  ['/tutorials/lerobot-loader/lerobot-official-loader.zip', ['lerobot-official-loader', 'resource_download']],
  ['/tutorials/lerobot-public-sample/lerobot-public-sample.zip', ['lerobot-public-sample', 'resource_download']],
  ['/tutorials/lerobot-public-sample/README.txt', ['lerobot-public-readme', 'resource_open']],
  ['/tutorials/lerobot-public-sample/reference-verification.json', ['lerobot-public-verification', 'resource_open']],
  ['/tutorials/lerobot-validation/check_dataset.py', ['lerobot-validator-code', 'resource_download']],
  ['/tutorials/lerobot-validation/README.md', ['lerobot-validation-readme', 'resource_open']],
  ['/tutorials/lerobot-validation/example-contract.json', ['lerobot-example-contract', 'resource_open']],
  ['/tutorials/lerobot-validation/outputs/valid-report.json', ['lerobot-valid-report', 'resource_open']],
  ['/tutorials/lerobot-validation/outputs/invalid-report.json', ['lerobot-invalid-report', 'resource_open']],
  ['/tutorials/lerobot-validation/verification.json', ['lerobot-validation-verification', 'resource_open']],
  ['/tutorials/lerobot-loader/verify_loader.py', ['lerobot-loader-code', 'resource_download']],
  ['/tutorials/lerobot-loader/outputs/verification.json', ['lerobot-loader-verification', 'resource_open']],
  ['/tutorials/lerobot-loader/README.md', ['lerobot-loader-readme', 'resource_open']],
  ['/tutorials/python-tactile/python-tactile-project.zip', ['python-tactile-project', 'resource_download']],
  ['/tutorials/python-tactile/process_tactile.py', ['python-tactile-process', 'resource_download']],
  ['/tutorials/python-tactile/generate_sample.py', ['python-tactile-generate', 'resource_download']],
  ['/tutorials/python-tactile/test_process_tactile.py', ['python-tactile-tests', 'resource_download']],
  ['/tutorials/python-tactile/synthetic_tactile.csv', ['python-tactile-data', 'resource_download']],
  ['/tutorials/python-tactile/results/processed.csv', ['python-tactile-processed', 'resource_download']],
  ['/tutorials/python-tactile/results/contact_events.csv', ['python-tactile-events', 'resource_download']],
  ['/tutorials/python-tactile/results/frames.csv', ['python-tactile-frames', 'resource_download']],
  ['/tutorials/python-tactile/results/heatmap.png', ['python-tactile-heatmap', 'resource_download']],
  ['/tutorials/python-tactile/results/timeline.png', ['python-tactile-timeline', 'resource_download']],
  ['/tutorials/python-tactile/results/summary.json', ['python-tactile-summary', 'resource_open']],
  ['/tutorials/python-tactile/README.md', ['python-tactile-readme', 'resource_open']],
  ['/tutorials/python-tactile/verification-2026-11-03.json', ['python-tactile-verification', 'resource_open']],
  ['/tutorials/ros2-tactile/verification-2026-11-03.json', ['ros2-tactile-verification', 'resource_open']],
  ['/tutorials/tactile-calibration/calibration-record-template.csv', ['calibration-record-template', 'resource_download']],
  ['/tutorials/tactile-calibration/validation-plan.csv', ['calibration-validation-plan', 'resource_download']],
  ['/tutorials/tactile-calibration/README.md', ['calibration-readme', 'resource_open']],
  ['/tutorials/tactile-selection/selection-worksheet.csv', ['tactile-selection-worksheet', 'resource_download']],
  ['/tutorials/tactile-selection/acceptance-record.csv', ['tactile-acceptance-record', 'resource_download']],
  ['/tutorials/tactile-selection/acceptance-record.md', ['tactile-acceptance-instructions', 'resource_open']],
]);

const resourceEntries = new Set(['sensor-checklist', 'vla-start', 'lerobot-start']);

export function publicResourceIntent(from, to, entry) {
  if (to.origin !== from.origin) return null;
  if (from.pathname === to.pathname && from.hash === to.hash) return null;
  const fragment = to.hash ? resourceLinks.get(to.pathname + to.hash) : undefined;
  // Ordinary table of contents links do not count as another resource open.
  if (from.pathname === to.pathname && !fragment) return null;
  const resource = fragment || resourceLinks.get(to.pathname);
  if (!resource) return null;
  return {
    name: resource[1],
    parameters: {
      resource_id: resource[0], from_path: from.pathname, target_path: to.pathname,
      ...(resourceEntries.has(entry) ? { resource_entry: entry } : {}),
    },
  };
}

// Return only public route IDs and paths; never anchor text, form fields or queries.
export function analyticsResourceEvent(location, href, entry) {
  try {
    const from = new URL(location);
    if (from.origin !== 'https://roboskin.ai') return null;
    return publicResourceIntent(from, new URL(href, from), entry);
  } catch {
    return null;
  }
}

// One owner for page_view: enhanced measurement must remain off in the GA stream.
export function createPageViewTracker(send) {
  let previousPage = '';
  return {
    reset() { previousPage = ''; },
    track({ location, title, referrer }) {
      const page = analyticsPageUrl(location);
      if (!page || page === previousPage) return false;
      const properties = {
        page_location: page,
        page_title: title,
        page_referrer: previousPage || analyticsReferrer(referrer),
      };
      send('set', properties);
      send('event', 'page_view', properties);
      previousPage = page;
      return true;
    },
  };
}
