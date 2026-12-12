import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { PGlite } from '@electric-sql/pglite';
import { auditPaidReportOperations, reportAuditWindow } from '../src/lib/membership/operations-audit.mjs';
import { auditPublicResearchOperations } from '../scripts/audit-research-operations.mjs';

const now = new Date('2026-12-04T12:00:00Z');
const scope = { mode: 'prod', storeId: 'fixture-store', productId: 'fixture-product' };
const migration = await readFile(new URL('../db/migrations/001-paid-reports.sql', import.meta.url), 'utf8');

async function fixture(t) {
  const pg = new PGlite();
  await pg.exec(migration);
  t.after(() => pg.close());
  const observedQueries = [];
  const db = { connect: async () => ({
    async query(sql, params) {
      observedQueries.push(sql);
      const result = await pg.query(sql, params);
      if (sql.startsWith('BEGIN')) {
        assert.equal((await pg.query('SHOW transaction_read_only')).rows[0].transaction_read_only, 'on');
      }
      return result;
    }, release() {},
  }) };
  async function member() {
    const id = randomUUID();
    await pg.query('INSERT INTO report_members(id,email,created_at) VALUES($1,$2,$3)', [id, `PRIVATE-${id}@example.invalid`, '2026-11-01']);
    return id;
  }
  async function checkout(memberId, override = {}) {
    const value = { id: randomUUID(), mode: 'prod', storeId: scope.storeId, productId: scope.productId,
      status: 'active', entitled: true, orderId: `PRIVATE-ORDER-${randomUUID()}`, syncedAt: '2026-12-03T12:00:00Z', ...override };
    await pg.query(`INSERT INTO report_checkouts(id,member_id,mode,store_id,product_id,billing_period,consent_version,
      order_id,status,entitled,synced_at,period_start,period_end,created_at)
      VALUES($1,$2,$3,$4,$5,'monthly','fixture',$6,$7,$8,$9,'2026-11-20','2026-12-20','2026-11-20')`,
    [value.id, memberId, value.mode, value.storeId, value.productId, value.orderId, value.status, value.entitled, value.syncedAt]);
    return value.id;
  }
  async function report(week, published) {
    const id = randomUUID();
    await pg.query(`INSERT INTO paid_reports(id,week_start,title,summary,content,source_cutoff,reviewed_by,reviewed_at,published_at)
      VALUES($1,$2,'PRIVATE-TITLE','PRIVATE-SUMMARY','{"private":"PRIVATE-CONTENT"}',$3,'PRIVATE-REVIEWER',$3,$3)`, [id, week, published]);
    return id;
  }
  async function delivery(reportId, memberId, state = 'sent', receipt = 'PRIVATE-PROVIDER-ID') {
    await pg.query(`INSERT INTO report_deliveries(report_id,member_id,state,provider_id,sent_at)
      VALUES($1,$2,$3,$4,'2026-12-03T12:00:00Z')`, [reportId, memberId, state, receipt]);
  }
  return { pg, db, observedQueries, member, checkout, report, delivery };
}

test('audit uses an enforced read-only snapshot and separates scope, receipts and unknown business outcomes', async t => {
  const f = await fixture(t);
  const a = await f.member(), b = await f.member(), c = await f.member(), d = await f.member();
  const aCheckout = await f.checkout(a);
  await f.checkout(a, { mode: 'test' });
  await f.checkout(b, { mode: 'test' });
  await f.checkout(c, { status: 'pending', entitled: false, orderId: null, syncedAt: null });
  await f.checkout(d, { storeId: 'unrelated-store' });
  const recent = await f.report('2026-11-30', '2026-12-03T00:00:00Z');
  await f.report('2026-11-23', '2026-11-26T00:00:00Z');
  await f.delivery(recent, a);
  await f.delivery(recent, b);
  await f.delivery(recent, c, 'sent', null);
  await f.delivery(recent, d);
  await f.pg.query(`INSERT INTO report_webhook_events(event_key,checkout_id,event_type,received_at)
    VALUES('PRIVATE-EVENT',$1,'subscription.activated','2026-12-03T00:00:00Z')`, [aCheckout]);
  const before = (await f.pg.query('SELECT count(*)::int AS n FROM report_deliveries')).rows[0].n;
  const audit = await auditPaidReportOperations({ db: f.db, scope, now });
  assert.equal(audit.checkoutCache.records, 2);
  assert.equal(audit.checkoutCache.withOrderReference, 1);
  assert.equal(audit.checkoutCache.neverSynced, 1);
  assert.equal(audit.checkoutCache.unexpiredCachedMembers, 1);
  assert.equal(audit.processedWebhookRecords[0].records, 1);
  assert.equal(audit.notificationRecords[0].records, 2);
  assert.equal(audit.notificationRecords[0].storedProviderAcceptances, 1);
  assert.equal(audit.notificationRecords[0].sentWithoutCompleteReceipt, 1);
  assert.equal(audit.notificationRecords[0].ambiguousScopeRecords, 1);
  assert.deepEqual(audit.missingCompletedWeeks, ['2026-11-02', '2026-11-09', '2026-11-16']);
  assert.equal(audit.currentWeekPublished, true);
  assert.equal(audit.latestIssue.freshUnderDispatchRule, true);
  assert.ok(Object.values(audit.unknownOutcomes).every(value => value === null));
  assert.doesNotMatch(JSON.stringify(audit), /PRIVATE-|example.invalid/);
  assert.ok(f.observedQueries.every(sql => /^(BEGIN TRANSACTION .* READ ONLY|SELECT|WITH|ROLLBACK)/.test(sql)));
  assert.equal(f.observedQueries.at(-1), 'ROLLBACK');
  assert.equal((await f.pg.query('SELECT count(*)::int AS n FROM report_deliveries')).rows[0].n, before);
});

test('successful empty reads yield observed zero; absent business evidence remains unknown', async t => {
  const f = await fixture(t);
  const audit = await auditPaidReportOperations({ db: f.db, scope, now });
  assert.equal(audit.status, 'observed');
  assert.equal(audit.checkoutCache.records, 0);
  assert.deepEqual(audit.notificationRecords, []);
  assert.equal(audit.latestIssue, null);
  assert.equal(audit.unknownOutcomes.successfulPayments, null);
  assert.equal(audit.unknownOutcomes.inboxDelivered, null);
  assert.equal(audit.missingCompletedWeeks.length, 4);
});

test('audit does not silently accept incomplete scope and rolls back after query failure', async () => {
  await assert.rejects(auditPaidReportOperations({ db: {}, scope: { mode: 'prod' }, now }));
  const calls = [];
  await assert.rejects(auditPaidReportOperations({ scope, now, db: { connect: async () => ({
    async query(sql) { calls.push(sql); if (sql.startsWith('SELECT')) throw new Error('PRIVATE-DATABASE-ERROR'); },
    release() { calls.push('release'); },
  }) } }));
  assert.deepEqual(calls.slice(-2), ['ROLLBACK', 'release']);
  assert.throws(() => reportAuditWindow(now, 0));
  assert.throws(() => reportAuditWindow(now, 14));
  assert.equal(reportAuditWindow(new Date('2026-12-06T23:59:59Z')).currentWeek, '2026-11-30');
  assert.equal(reportAuditWindow(new Date('2026-12-07T00:00:00Z')).currentWeek, '2026-12-07');
});

test('public-only checks issue GETs without cookies or execution and cannot report payment or delivery success', async () => {
  const requests = [];
  const commit = 'a'.repeat(40);
  const audit = await auditPublicResearchOperations({ now, expectedCommit: commit, fetcher: async (url, options) => {
    requests.push({ url: String(url), options });
    if (url.pathname === '/deployment.json') return Response.json({ commitSha: commit });
    return new Response(`<link rel="canonical" href="https://roboskin.ai${url.pathname}"><section id="weekly-preview"><time dateTime="2026-12-03"></time></section>`,
      { headers: { 'content-type': 'text/html' } });
  } });
  assert.equal(audit.status, 'observed');
  assert.equal(audit.observations.at(-1).previewPublishedDate, '2026-12-03');
  assert.ok(requests.every(item => item.options.method === 'GET' && !item.options.headers.authorization && !item.options.headers.cookie));
  assert.ok(requests.every(item => !item.url.includes('/api/') && !item.url.includes('waffo') && !item.url.includes('resend')));
  assert.ok(Object.values(audit.unknownOutcomes).every(value => value === null));
  const failed = await auditPublicResearchOperations({ now, fetcher: async () => { throw new Error('PRIVATE-NETWORK-ERROR'); } });
  assert.equal(failed.status, 'incomplete');
  assert.ok(failed.observations.every(item => item.status === 'unavailable'));
  assert.doesNotMatch(JSON.stringify(failed), /PRIVATE-/);
});

test('missing database settings are unavailable rather than fabricated zero or a successful audit', () => {
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('REPORTS_') && !key.startsWith('WAFFO_')));
  const result = spawnSync(process.execPath, ['scripts/audit-research-operations.mjs', '--database'], { env, encoding: 'utf8' });
  assert.equal(result.status, 2);
  const audit = JSON.parse(result.stdout);
  assert.equal(audit.status, 'unavailable');
  assert.equal(audit.checkoutCache, null);
  assert.equal(audit.notificationRecords, null);
  assert.equal(audit.successfulPayments, null);
});
