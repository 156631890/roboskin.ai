# Research operations: reader use, inquiries and report delivery

Recorded 2026-12-04. This runbook turns the existing research-resource and service strategy into auditable operating work. It introduces no package, price, billing, access, consent or outreach-policy change. It does not activate a scheduler or send a message.

The live site already has dataset filters, comparison/export controls, research worksheets, a free newsletter, paid weekly reports and a scoped Research Sprint. Improve the existing reader routes and verify their outcomes before expanding the number of topics or offers. Research/media value and paid-service validation remain separate decisions.

## One read-only entry point

```sh
npm run audit:operations -- --public
npm run audit:operations -- --public --expected-commit FULL_MERGE_SHA
npm run audit:operations -- --database --weeks 4
```

The public mode is the default. It makes six identified, unauthenticated GET requests to RoboSkin production: deployment identity, datasets, tactile AI, research services, weekly reports and the sample/weekly-preview page. It does not execute scripts, use cookies, sign in, create a checkout, submit a form or run the delivery endpoint. Public pages and a dated issue preview establish availability only. Keep these requests separate from reader traffic using `RoboSkinOperationsAudit/1.0` in access logs.

Database mode requires only the existing `REPORTS_DATABASE_URL`, `WAFFO_MODE`, `WAFFO_STORE_ID` and `WAFFO_PRODUCT_ID` supplied through the operator's approved secret mechanism. It does not need the merchant signing key, auth secret, email key or dispatch secret. It opens an enforced `REPEATABLE READ READ ONLY` transaction and always rolls it back. It uses SELECT queries only. It never calls account refresh, provider reconciliation, publication, dispatch, checkout, cancellation or refunds.

Use the intended production database with `WAFFO_MODE=prod`; use test scope only for test evidence. Confirm the database identity in the provider's existing console without copying credentials to a report. The application schema contains no environment field on publication rows. Publication metadata therefore describes the configured database, not a row-level verified production issue. Checkout and webhook aggregates are restricted to the configured mode, store, product and monthly interval. Notification records are linked through matching members. Members also associated with another mode/store/product are reported as `ambiguousScopeRecords`; their receipts cannot be confidently assigned to a single environment by this schema.

`--weeks` accepts 1-13 and includes the selected number of complete Monday-start UTC weeks plus the current partial week. Use 4 for the regular delivery review or 13 for a longer review. Business planning deadlines use Asia/Shanghai; do not silently relabel the database's UTC weeks. The output includes the exact window and audit time.

Output goes to stdout and contains aggregate counts and publication dates, never emails, customer/order/provider identifiers, report bodies, reviewer names or credentials. Retain any database output in the existing private operations evidence store, outside Git and public directories. The CLI does not save or upload it.

- Exit 0 with `status: observed` means the requested observation succeeded. It is not a business-success or complete-delivery verdict.
- Exit 2 means unavailable/incomplete evidence or invalid configuration. Missing data stays `null`, not zero. Raw database/network errors are not printed.
- A zero is returned only for an executed query in its stated scope. Empty notification rows do not prove that no email was sent by another system.
- A `missingCompletedWeeks` entry means no published row for that completed week in the selected database. Before claiming missed service, check actual subscriber eligibility and the promised service period.
- `freshUnderDispatchRule` mirrors the existing seven-day source-cutoff rule. It does not fact-check the issue or establish when a subscriber received it.

The existing `node scripts/reports.mjs delivery-status` remains available as a historical, all-record state summary. Use the new audit for scoped weekly evidence. Neither command reconciles or resends anything.

## Evidence dictionary

| Evidence | What it establishes | What remains separate |
| --- | --- | --- |
| GA4 `resource_open` / `resource_download`; Vercel dataset comparison, CSV request, source and tutorial events | An instrumented browser interaction in the provider's coverage | Completed transfer, successful reproduction, a verified human, a later publication citation |
| `research_inquiry_email_draft_open` | Click to prepare the existing email-app fallback | Whether an app opened, the user sent the email, or the inbox received it |
| `research_inquiry_submit` | Form submission attempt | Delivery acceptance or a qualified opportunity |
| `research_inquiry_accepted`; legacy Vercel `Research Services Form Success` | Existing transport acknowledged the inquiry | Inbox arrival, unique lead, scope fit, order or revenue |
| `begin_checkout` | Production checkout URL was returned and the browser started handoff | Successful payment, renewal or settlement |
| `?checkout=returned` | Browser returned from checkout; application checks account state | It does not grant access and does not emit a purchase event |
| Scoped `report_checkouts` state and sync time | Stored order/access snapshot | Current authoritative provider state, payment-event count, tax/refund totals, MRR or cash settlement |
| `report_webhook_events` | Processed, deduplicated event records linked to the configured checkout scope | Each event is not an additional order, renewal, customer or payment |
| `paid_reports` metadata | A stored publication and its source/review/publication dates | Editorial accuracy, an email sent, inbox arrival or a reader using it |
| Delivery state `sent` plus `provider_id` and `sent_at` | Stored email provider acceptance receipt | Inbox delivery, spam placement, opening, reading or usefulness |
| Delivery state `pending` / `held` | Recorded work or an ambiguity requiring inspection | A failed customer promise without checking eligibility and provider evidence |

The new draft-click event uses the same consent-controlled GA4 collector, production origin and fixed `form_id` / `page_path` fields. It carries no mailto URL, email body or form values. It cannot emit an accepted stage. It is not automatically configured as a key event. Coverage begins at deployment; earlier missing events cannot be reconstructed.

Do not multiply cached members or checkout records by US$9.90 to report revenue. The database does not retain a complete payment/settlement ledger. For financial claims, reconcile the existing Waffo records, refunds, currency and reporting period, then distinguish successful charges from net proceeds and settled cash. This audit deliberately returns those outcomes as unknown. Do not sum GA4 and Vercel audiences or turn aggregate stage totals into an individual funnel.

## Weekly operator review

1. Record the expected production SHA and public-audit result. If main, a deployment status and `/deployment.json` disagree, keep release completion unverified.
2. Read the [priority record](research-priorities-2026-12-04.json). Confirm whether a linked upstream PR or editorial artifact has changed before starting duplicate work.
3. Review current issue metadata, complete publication weeks and stored notification receipts with the database audit. Check `held`, missing receipts, old sync timestamps and ambiguous scopes. A sync older than 24 hours is only a diagnostic marker, not a changed access rule.
4. Inspect the existing provider records for a concrete discrepancy. Do not call `/api/reports/dispatch` as a health check: it can send real email and update state. Reconcile any resend, refund or customer contact through the existing authorization and idempotency procedures.
5. Record reader evidence separately: resource use, voluntary task feedback, external editorial citations and repeat use. Distinguish requests/downloads from demonstrated use. Record missing analytics as unavailable.
6. Record paid validation separately: verified orders, renewal cohorts, cancellation reasons, completed agreed scopes and actual delivery effort. Do not fabricate values or put identifiable prospect data in this public repository.
7. Select one evidence-backed improvement to an existing canonical resource. A new article requires a distinct reader question and primary-source evidence; a daily publication quota is not sufficient justification.

Preserve existing active research, editorial and scheduled obligations. Changes to central automations are handled through their own configuration and are not implied by editing this file.

## Immediate operating work

The machine-readable priority record contains two owner-requested editorial deadlines, the data-reuse and first-experiment resource work, and paid-delivery verification. The private correspondence is not copied into Git. Its current drafts, recipient receipt, acceptance and publication are explicitly unverified until checked in the authorized evidence source. No outgoing communication is authorized by this runbook.

Keep the December 4 experiment work in PR #174 separate (`src/content/seo-topic-pages.ts`). Recheck its current state before implementation or integration. Keep the SEO implementation and factual records already on main. The dataset request should improve the existing directory/guide routes, not create a competing directory or assume all requested functions already work.

### Thirty-day review, 2027-01-03 Asia/Shanghai

- The two editorial obligations have independently recorded artifact, owner-review, send/receipt and publication states. A prepared draft is not a placement.
- Data selection and first-experiment routes have actual acceptance evidence: source access, distinct artifact licensing, observation/action/time fields and software execution only where performed. Record unavailable and untested fields honestly.
- Four complete report weeks and the current issue have a scoped observation, or a documented access limitation. Existing subscribers' obligations take priority over launching another offer.
- Review real task feedback and provider analytics with their coverage. Do not turn five interviews or a sparse visit count into a statistically proven growth result.

### Ninety-day review, 2027-03-04 Asia/Shanghai

Assess recurring resource use and external citations separately from paid uptake and delivery cost. A resource with credible research use may merit continued bounded investment even if paid demand is weak. A paid product should be judged on verified repeat demand and a sustainable delivery process. Missing data cannot settle either decision.

## Verified baseline and limitations

The source audit started at main `85f04f62ec347c47a8ed154daed15d630b33eed5`. Existing code already keeps checkout returns separate from entitlement and inquiry acknowledgement separate from inbox delivery. These behaviors were retained. The observed gap was an unmeasured fallback-email intent and the absence of a scoped, read-only weekly operations audit.

No customer, financial, inbox, private report or payment-provider evidence was available in this checkout. No zero-revenue claim, customer count, paid conversion, renewal rate, delivery completion or editorial acceptance is recorded. The older [paid report verification](../paid-reports-verification.md) remains dated historical evidence, not the current production state.
