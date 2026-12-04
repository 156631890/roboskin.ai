import { parseArgs } from 'node:util';
import { pathToFileURL } from 'node:url';
import { auditPaidReportOperations } from '../src/lib/membership/operations-audit.mjs';

const origin = 'https://roboskin.ai';
const publicPaths = ['/deployment.json', '/datasets', '/tactile-ai', '/research-services', '/weekly-reports', '/reports/tactile-ai-robot-skin-landscape-2026'];

export async function auditPublicResearchOperations({ fetcher = fetch, now = new Date(), expectedCommit } = {}) {
  if (expectedCommit && !/^[a-f0-9]{40}$/.test(expectedCommit)) throw new Error('Expected commit must be a full SHA.');
  const observations = await Promise.all(publicPaths.map(async path => {
    try {
      // Public GETs only: no JavaScript execution, cookies, sign-in, dispatch or payment calls.
      const response = await fetcher(new URL(path, origin), { method: 'GET', redirect: 'error', cache: 'no-store',
        headers: { accept: path.endsWith('.json') ? 'application/json' : 'text/html', 'user-agent': 'RoboSkinOperationsAudit/1.0' },
        signal: AbortSignal.timeout(15000) });
      const contentType = response.headers.get('content-type') || '';
      if (!response.ok) return { path, status: 'unavailable', httpStatus: response.status };
      if (path === '/deployment.json') {
        const data = contentType.includes('application/json') ? await response.json() : null;
        const commitSha = /^[a-f0-9]{40}$/.test(data?.commitSha || '') ? data.commitSha : null;
        return { path, status: commitSha ? 'observed' : 'incomplete', httpStatus: response.status, commitSha,
          expectedCommitMatches: expectedCommit ? commitSha === expectedCommit : null };
      }
      const html = await response.text();
      const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i)?.[1]
        ?? html.match(/<link[^>]+href=["']([^"']+)["'][^>]+rel=["']canonical["']/i)?.[1];
      const available = contentType.includes('text/html') && canonical === origin + path;
      const observation = { path, status: available ? 'observed' : 'incomplete', httpStatus: response.status,
        canonicalMatches: canonical === origin + path };
      if (path.startsWith('/reports/')) {
        const preview = html.match(/<section[^>]*id=["']weekly-preview["'][^>]*>([\s\S]*?)<\/section>/i)?.[1] || '';
        observation.publicPreviewPresent = Boolean(preview);
        observation.previewPublishedDate = preview.match(/<time[^>]*dateTime=["'](\d{4}-\d{2}-\d{2})["']/i)?.[1] || null;
      }
      return observation;
    } catch { return { path, status: 'unavailable', reason: 'public_request_unavailable' }; }
  }));
  return {
    schemaVersion: 'roboskin-operations-audit-v1', source: 'public_http_only', checkedAt: now.toISOString(),
    status: observations.every(item => item.status === 'observed' && item.expectedCommitMatches !== false) ? 'observed' : 'incomplete',
    observations,
    unknownOutcomes: { realReaders: null, qualifiedResearchInquiries: null, successfulPayments: null, settledCash: null,
      paidReportInboxDelivery: null, renewalRate: null },
    limitations: [
      'Accessible pages and a current issue preview do not establish payment, notification delivery or reader use.',
      'No authenticated member, provider or analytics data was requested. Null means unverified, not zero.',
      'Audit HTTP requests can appear in access logs; identify the audit user-agent instead of counting them as readers.',
    ],
  };
}

export async function main(args = process.argv.slice(2), env = process.env) {
  let db;
  try {
    const { values } = parseArgs({ args, options: {
      public: { type: 'boolean' }, database: { type: 'boolean' }, weeks: { type: 'string', default: '4' },
      'expected-commit': { type: 'string' },
    }, strict: true, allowPositionals: false });
    if (values.public && values.database) throw new Error('Choose one source.');
    if (!values.database) {
      const audit = await auditPublicResearchOperations({ expectedCommit: values['expected-commit'] });
      console.log(JSON.stringify(audit, null, 2));
      return audit.status === 'observed' ? 0 : 2;
    }
    if (values['expected-commit']) throw new Error('Commit matching applies to the public audit.');
    const required = ['REPORTS_DATABASE_URL', 'WAFFO_MODE', 'WAFFO_STORE_ID', 'WAFFO_PRODUCT_ID'];
    const missingSettings = required.filter(key => !env[key]);
    if (missingSettings.length) {
      console.log(JSON.stringify({ schemaVersion: 'roboskin-operations-audit-v1', status: 'unavailable',
        source: 'read_only_database_snapshot', reason: 'database_configuration_unavailable', missingSettings,
        checkoutCache: null, publications: null, notificationRecords: null, successfulPayments: null, settledCash: null }, null, 2));
      return 2;
    }
    const { database } = await import('../src/lib/membership/database.mjs');
    db = database(env.REPORTS_DATABASE_URL);
    const audit = await auditPaidReportOperations({ db, weeks: Number(values.weeks),
      scope: { mode: env.WAFFO_MODE, storeId: env.WAFFO_STORE_ID, productId: env.WAFFO_PRODUCT_ID } });
    console.log(JSON.stringify(audit, null, 2));
    return 0;
  } catch {
    // Never echo query errors, connection strings, provider data or arbitrary CLI values.
    console.error('Research operations audit unavailable. Use --public [--expected-commit SHA] or --database [--weeks 1-13]; see docs/operations/research-operations.md.');
    return 2;
  } finally { if (db) { try { await db.end(); } catch { /* Never expose connection-close details. */ } } }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await main();
