# RoboSkin operational verification, 2026-12-07

## Findings against revision 94c96e9

| Contract | Reproducible counterexample | Change |
| --- | --- | --- |
| Provider entitlement and SQL access require a known current billing period. | An otherwise qualifying order with a missing start passed the provider check because JavaScript converted null to the Unix epoch. SQL rejected the same period. | Require the provider's two timestamp strings before comparing the half-open interval. |
| An accepted issue can appear in the fresh report query at publication. | An issue with a cutoff exactly seven days before publication passed import. Preview, checkout and delivery all excluded it immediately. | Apply the same strict seven-day upper bound during import. |
| An accepted week is an actual calendar Monday. | JavaScript normalized February 30, 2026 to Monday, March 2, while the database rejects the supplied date. | Require the parsed Monday to round-trip to the supplied date. |
| A dispatch page reserves slots for members whose period and retry lease are eligible. | Twenty pending attempts still in cooldown filled the page. Another ready member received no delivery that run. Missing or future period starts could occupy the same slots. | Filter both the current period and the retry lease in SQL before the limit. Keep per-member access and row-locked retry checks. Record the time the lease was acquired. |

## Checks and their scope

Run from the repository root with the project dependencies installed.

```sh
node --test tests/invariant-membership.test.mjs tests/paid-reports.test.mjs
node --test tests/discovery-output.test.mjs tests/agent-readiness.test.mjs tests/server-markdown-verification.test.mjs tests/url-contract.test.mjs
z3 docs/verification/membership-contracts.smt2
```

- **Billing.** An independent Boolean oracle is compared with the application entitlement function over 1,680 generated provider snapshots. Dimensions include six subscription states, seven period-boundary pairs, current and prior payments, refund accumulation and checkout identity. The existing paid-report suite also exercises checkout, session expiry, provider failure and duplicate events with local fixtures.
- **Publishing.** The importer is called for 42 combinations of publication-week and cutoff-age boundaries. A separate malformed calendar witness covers date normalization. These checks use UTC milliseconds.
- **Dispatch.** The test creates the actual SQL schema in PGlite and runs the dispatcher with 41 members. Ten lack period starts, ten have future starts, twenty have active leases and one is ready. The ready member receives the first email. At the exact 15-minute boundary the other twenty are sent, and a third pass sends zero. Mail and billing refresh use deterministic substitutes.
- **Search and export.** The existing 33 contract tests cover protected paths, sitemap and feed output, domain redirects, editorial metadata, Markdown generation and its artifact verifier. A mixed-date fixture checks the news window at its 48-hour boundary and one millisecond later. The server build verifier also checks that the real news sitemap is rendered on request, contains only current entries, and forbids response caching. A local Next.js 15.5.28 server serving the real route with four fixture articles returned two entries at the 48-hour boundary, one a millisecond later, two when a future article reached its publication date and zero after all entries expired. The offline XML export is a snapshot of the build time. These checks do not measure external search-engine indexing.
- **Arithmetic proofs.** Z3 4.13.3 found a satisfying assignment for the old cutoff inequality. For the five negated corrected properties it returned unsatisfiable: fresh at publication, monotone expiration after publication under an advancing clock, equivalent cooldown tests at a common timestamp, adjacent nonoverlapping half-open billing periods, and monotone full-refund status for one fixed positive charge and nonnegative additional refunds. The solver model uses unbounded integers.

All three new test groups had counterexamples on the base revision. The tests and model cover the contracts and input dimensions above. The arithmetic model does not execute the application. The database test uses a single worker. Claims about live provider delivery, arbitrary SQL interleavings, every historical bug, every application invariant, or actual buyer behavior require separate evidence.
