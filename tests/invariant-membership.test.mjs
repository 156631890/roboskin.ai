import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { entitlement } from '../src/lib/membership/waffo.mjs';
import { dispatchReports, publishReport, validateReport } from '../src/lib/membership/reports.mjs';

const day = 86400000;
const monday = Date.UTC(2026, 2, 2);
const stamp = ms => new Date(ms).toISOString();
const reference = { id: 'checkout', product_id: 'weekly-research', billing_period: 'monthly' };

test('entitlement agrees with the paid-period model across finite provider snapshots', () => {
  const datePairs = [
    [monday - 1, monday + 1, true], [monday, monday + 1, true],
    [monday - 1, monday, false], [monday + 1, monday + 2, false],
    [monday + 1, monday - 1, false], [null, monday + 1, false], [monday - 1, null, false],
  ];
  const payments = [
    [[], false],
    [[{ id: 'p', periodNumber: 1, status: 'succeeded' }], false],
    [[{ id: 'p', periodNumber: 2, status: 'pending' }], false],
    [[{ id: 'p', periodNumber: 2, status: 'succeeded' }], true],
  ];
  const refunds = [
    [[], true],
    [[{ payment_id: 'p', refunded_cents: 989, charged_cents: 990 }], true],
    [[{ payment_id: 'p', refunded_cents: 300, charged_cents: 990 },
      { payment_id: 'p', refunded_cents: 690, charged_cents: 990 }], false],
    [[{ payment_id: 'earlier', refunded_cents: 990, charged_cents: 990 }], true],
    [[{ payment_id: 'p', refunded_cents: null, charged_cents: 990 }], false],
  ];
  let checked = 0;
  for (const status of ['active', 'canceling', 'canceled', 'pending', 'past_due', 'trialing']) {
    for (const [start, end, inPeriod] of datePairs) {
      for (const [entries, hasPayment] of payments) {
        for (const [returns, retained] of refunds) {
          for (const [scope, matches] of [['checkout', true], ['another-checkout', false]]) {
            const order = { status, currentPeriodNumber: 2, payments: entries,
              orderMerchantExternalId: scope, subscriptionProduct: { id: reference.product_id },
              billingPeriod: 'monthly', priceSnapshot: { currency: 'USD', regularPhase: { subtotal: '9.90' } },
              currentPeriodStart: start === null ? null : stamp(start),
              currentPeriodEnd: end === null ? null : stamp(end) };
            const expected = matches && ['active', 'canceling'].includes(status) && inPeriod && hasPayment && retained;
            assert.equal(entitlement(order, reference, returns, new Date(monday)), expected,
              JSON.stringify({status, start, end, entries, returns, scope}));
            checked++;
          }
        }
      }
    }
  }
  assert.equal(checked, 1680);
});

function issue(publication, age) {
  const cutoff = stamp(publication - age);
  return { weekStart: '2026-03-02', title: 'Fixture issue', summary: 'Fixture summary',
    sourceCutoff: cutoff, reviewedAt: stamp(publication), publishedAt: stamp(publication),
    approved: true, reviewedBy: 'Fixture reviewer',
    content: { introduction: 'Fixture introduction', sources: ['a', 'b'].map(id => ({
      id, title: id, url: 'https://example.org/' + id, checkedAt: cutoff,
    })), sections: [{ heading: 'Fixture', analysis: 'Fixture', implications: 'Fixture',
      limitations: 'Fixture', sourceIds: ['a', 'b'] }] } };
}

test('every accepted issue is fresh at the moment of publication in its actual UTC week', () => {
  for (const offset of [-1, 0, 1, day, 7 * day - 1, 7 * day, 7 * day + 1]) {
    for (const age of [-1, 0, 1, 7 * day - 1, 7 * day, 7 * day + 1]) {
      const publication = monday + offset;
      const report = issue(publication, age);
      const expected = offset >= 0 && offset < 7 * day && age >= 0 && age < 7 * day;
      const validate = () => validateReport(report, new Date(publication));
      if (expected) assert.equal(validate(), report);
      else assert.throws(validate);
    }
  }
  const normalizedMonday = { ...issue(monday, 0), weekStart: '2026-02-30' };
  assert.throws(() => validateReport(normalizedMonday, new Date(monday)));
});

test('inactive periods and leased attempts do not consume eligible recipients’ dispatch slots', async t => {
  const pg = new PGlite();
  t.after(() => pg.close());
  const migration = await readFile(new URL('../db/migrations/001-paid-reports.sql', import.meta.url), 'utf8');
  await pg.exec(migration);
  const db = { query: (...args) => pg.query(...args), connect: async () => ({ query: (...args) => pg.query(...args), release() {} }) };
  let clock = monday;
  const id = await publishReport(db, issue(monday, 0), new Date(clock));
  await pg.query(`INSERT INTO report_members(id,email)
    SELECT lpad(i::text,32,'0')::uuid, i::text || '@example.org' FROM generate_series(1,41) i`);
  await pg.query(`INSERT INTO report_checkouts(id,member_id,mode,store_id,product_id,billing_period,
      consent_version,status,entitled,period_start,period_end)
    SELECT id,id,'test','store','product','monthly','fixture','active',true,
      CASE WHEN split_part(email,'@',1)::int <= 10 THEN NULL
           WHEN split_part(email,'@',1)::int <= 20 THEN $2::timestamptz - INTERVAL '1 hour' ELSE $1::timestamptz END,$2
    FROM report_members`,
    [stamp(clock), stamp(clock + day)]);
  await pg.query(`INSERT INTO report_deliveries(report_id,member_id,attempts,first_attempt_at,last_attempt_at)
    SELECT $1,id,1,$2,$2 FROM report_members ORDER BY id LIMIT 20 OFFSET 20`, [id, stamp(clock)]);
  const sent = new Set();
  const dependencies = { db, config: {mode: 'test', storeId: 'store', origin: 'https://example.org'},
    now: () => new Date(clock), service: { refresh: async () => {}, access: async member => {
      const {rows} = await pg.query('SELECT 1 FROM report_checkouts WHERE member_id=$1 AND period_start<=$2 AND period_end>$2',
        [member, stamp(clock)]);
      return rows.length > 0;
    } },
    mail: async ({to}) => { assert.ok(!sent.has(to)); sent.add(to); return 'fixture-receipt'; } };
  clock += 15 * 60000 - 1;
  assert.equal((await dispatchReports(dependencies)).sent, 1);
  assert.deepEqual([...sent], ['41@example.org']);
  clock++;
  assert.equal((await dispatchReports(dependencies)).sent, 20);
  assert.equal((await dispatchReports(dependencies)).sent, 0);
  assert.equal(sent.size, 21);
});
