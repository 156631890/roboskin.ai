// Operator-only aggregate inspection. Never use this module in a public route.
// No service.refresh(), checkout, dispatch or provider send is called here.
const day = 86400000;
const iso = value => value == null ? null : new Date(value).toISOString();

export function reportAuditWindow(now = new Date(), weeks = 4) {
  if (!Number.isFinite(+now) || !Number.isInteger(weeks) || weeks < 1 || weeks > 13) {
    throw new Error('Use a valid audit time and 1-13 complete UTC weeks.');
  }
  const monday = new Date(now);
  monday.setUTCHours(0, 0, 0, 0);
  monday.setUTCDate(monday.getUTCDate() - (monday.getUTCDay() + 6) % 7);
  const start = new Date(+monday - weeks * 7 * day);
  return {
    timezone: 'UTC', completeWeeks: weeks,
    startInclusive: start.toISOString(), asOf: now.toISOString(),
    currentWeek: monday.toISOString().slice(0, 10),
    completedWeeks: Array.from({ length: weeks }, (_, i) => new Date(+start + i * 7 * day).toISOString().slice(0, 10)),
  };
}

export async function auditPaidReportOperations({ db, scope, now = new Date(), weeks = 4 }) {
  if (!scope || !['prod', 'test'].includes(scope.mode)
    || !['storeId', 'productId'].every(key => typeof scope[key] === 'string' && scope[key].trim().length > 0)) {
    throw new Error('Explicit payment environment, store and product scope are required.');
  }
  const window = reportAuditWindow(now, weeks);
  const params = [scope.mode, scope.storeId, scope.productId, window.asOf, window.startInclusive];
  const client = await db.connect();
  try {
    // The database itself enforces a read-only consistent snapshot. Roll back even on success.
    await client.query('BEGIN TRANSACTION ISOLATION LEVEL REPEATABLE READ READ ONLY');
    const { rows: [checkouts] } = await client.query(`SELECT
      count(*)::integer AS records,
      count(*) FILTER (WHERE created_at >= $5)::integer AS created_in_window,
      count(*) FILTER (WHERE order_id IS NOT NULL)::integer AS with_order_reference,
      count(*) FILTER (WHERE synced_at IS NULL)::integer AS never_synced,
      count(*) FILTER (WHERE synced_at < $4::timestamptz - interval '24 hours')::integer AS last_sync_over_24_hours_ago,
      count(DISTINCT member_id) FILTER (WHERE entitled=true AND status IN ('active','canceling')
        AND period_start <= $4 AND period_end > $4)::integer AS unexpired_cached_members,
      max(synced_at) AS latest_stored_sync
      FROM report_checkouts WHERE mode=$1 AND store_id=$2 AND product_id=$3 AND billing_period='monthly'
      AND created_at <= $4`, params);
    const { rows: statuses } = await client.query(`SELECT CASE
      WHEN status IN ('pending','active','canceling','canceled','past_due','trialing','expired','closed') THEN status
      ELSE 'other' END AS status, count(*)::integer AS records
      FROM report_checkouts WHERE mode=$1 AND store_id=$2 AND product_id=$3 AND billing_period='monthly'
      AND created_at <= $4 GROUP BY 1 ORDER BY 1`, params.slice(0, 4));
    const { rows: webhooks } = await client.query(`SELECT CASE
      WHEN e.event_type LIKE 'subscription.%' THEN 'subscription'
      WHEN e.event_type LIKE 'refund.%' THEN 'refund' ELSE 'other' END AS category,
      count(*)::integer AS records, max(e.received_at) AS latest_received_at
      FROM report_webhook_events e JOIN report_checkouts c ON c.id=e.checkout_id
      WHERE c.mode=$1 AND c.store_id=$2 AND c.product_id=$3 AND c.billing_period='monthly'
      AND e.received_at <= $4 AND e.received_at >= $5 GROUP BY 1 ORDER BY 1`, params);
    const { rows: publications } = await client.query(`SELECT week_start::text, source_cutoff, reviewed_at, published_at,
      (length(trim(reviewed_by)) > 0) AS has_review_record
      FROM paid_reports WHERE week_start >= $1::date AND published_at <= $2 ORDER BY week_start DESC`,
    [window.startInclusive.slice(0, 10), window.asOf]);
    const { rows: [latest] } = await client.query(`SELECT week_start::text, source_cutoff, published_at
      FROM paid_reports WHERE published_at <= $1 ORDER BY week_start DESC LIMIT 1`, [window.asOf]);
    const { rows: deliveries } = await client.query(`WITH scoped_members AS (
        SELECT DISTINCT member_id FROM report_checkouts
        WHERE mode=$1 AND store_id=$2 AND product_id=$3 AND billing_period='monthly' AND created_at <= $4
      ) SELECT p.week_start::text,
        count(d.member_id)::integer AS records,
        count(d.member_id) FILTER (WHERE d.state='sent' AND d.provider_id IS NOT NULL AND d.sent_at IS NOT NULL)::integer AS stored_provider_acceptances,
        count(d.member_id) FILTER (WHERE d.state='sent' AND (d.provider_id IS NULL OR d.sent_at IS NULL))::integer AS sent_without_complete_receipt,
        count(d.member_id) FILTER (WHERE d.state='pending')::integer AS pending,
        count(d.member_id) FILTER (WHERE d.state='held')::integer AS held,
        count(d.member_id) FILTER (WHERE d.state NOT IN ('sent','pending','held'))::integer AS other,
        count(d.member_id) FILTER (WHERE EXISTS (
          SELECT 1 FROM report_checkouts x WHERE x.member_id=d.member_id AND x.created_at <= $4
          AND (x.mode<>$1 OR x.store_id<>$2 OR x.product_id<>$3 OR x.billing_period<>'monthly')
        ))::integer AS ambiguous_scope_records
      FROM paid_reports p LEFT JOIN report_deliveries d
        ON d.report_id=p.id AND d.member_id IN (SELECT member_id FROM scoped_members)
      WHERE p.week_start >= $5::timestamptz::date AND p.published_at <= $4
      GROUP BY p.week_start ORDER BY p.week_start DESC`, params);
    const observedWeeks = new Set(publications.map(row => row.week_start));
    return {
      schemaVersion: 'roboskin-operations-audit-v1', status: 'observed',
      source: 'read_only_database_snapshot', window,
      scope: { mode: scope.mode, configuredStoreAndProductOnly: true, billingInterval: 'monthly',
        publications: 'configured_database_all_reports_no_environment_column' },
      checkoutCache: {
        records: checkouts.records, createdInWindow: checkouts.created_in_window,
        withOrderReference: checkouts.with_order_reference, neverSynced: checkouts.never_synced,
        lastSyncOver24HoursAgo: checkouts.last_sync_over_24_hours_ago,
        unexpiredCachedMembers: checkouts.unexpired_cached_members,
        latestStoredSync: iso(checkouts.latest_stored_sync), statuses,
        interpretation: 'Cached order/access state only. No provider reconciliation, successful-payment count, renewal rate or revenue is established by this audit.',
      },
      processedWebhookRecords: webhooks.map(row => ({ category: row.category, records: row.records, latestReceivedAt: iso(row.latest_received_at) })),
      publications: publications.map(row => ({ weekStart: row.week_start, sourceCutoff: iso(row.source_cutoff),
        reviewedAt: iso(row.reviewed_at), publishedAt: iso(row.published_at), hasReviewRecord: row.has_review_record })),
      missingCompletedWeeks: window.completedWeeks.filter(week => !observedWeeks.has(week)),
      currentWeekPublished: observedWeeks.has(window.currentWeek),
      latestIssue: latest ? { weekStart: latest.week_start, publishedAt: iso(latest.published_at), sourceCutoff: iso(latest.source_cutoff),
        freshUnderDispatchRule: +new Date(latest.source_cutoff) > +now - 7 * day } : null,
      notificationRecords: deliveries.map(row => ({ weekStart: row.week_start, records: row.records,
        storedProviderAcceptances: row.stored_provider_acceptances, sentWithoutCompleteReceipt: row.sent_without_complete_receipt,
        pending: row.pending, held: row.held, other: row.other, ambiguousScopeRecords: row.ambiguous_scope_records })),
      unknownOutcomes: {
        successfulPayments: null, grossRevenue: null, netRevenue: null, settledCash: null,
        inboxDelivered: null, readerOpenedReport: null, qualifiedResearchInquiries: null,
      },
      limitations: [
        'Publication rows have no environment column. Confirm the configured database is the intended production or test database before interpreting them.',
        'A processed webhook record is an event receipt, not a payment or bank settlement.',
        'Provider acceptance means a stored send receipt. Inbox delivery and reading need separate evidence.',
        'Delivery rows have no environment/store/product columns. They are associated through members with matching checkouts; ambiguous-scope rows are reported separately.',
        'Zero delivery rows do not prove missed delivery: eligibility, member email preferences and historical access require separate verification.',
        'Missing publication weeks are missing database rows in this window, not proof that a customer was owed or missed a report.',
        'Publication metadata and an approval record do not establish factual quality, on-time email arrival or a verified reader outcome.',
      ],
    };
  } finally {
    try { await client.query('ROLLBACK'); } finally { client.release(); }
  }
}
