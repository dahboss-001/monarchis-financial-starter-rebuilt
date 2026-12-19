# Monarchis master directive — delivery report (19 Dec 2026, local only)

Branch `feat/m2-m8-local`. Not pushed/deployed in this pass. Database not
queried, woken, migrated or altered; existing records preserved untouched.
No money/crypto accepted, no wallet/provider configured, no spend, no fake
farm/project/plan/return/testimonial/licence/performance claim. Reference
site used for structure inspiration only; no branding/content/assets copied.

## Completed pages (new this pass)
Home repositioned to agricultural investment (not yet open, navy/forest/gold),
/agriculture, /agriculture/projects, /agriculture/plans, /how-it-works,
/operations, /performance, /leadership, /media, /testimonials,
/crypto-payments, /aml-kyc, /crypto-policy, /withdrawal-policy, /news,
admin /admin/agriculture. Plus all prior public/dashboard/admin pages
(about, investments, FAQ, contact, terms, privacy, risk, disclosures,
waitlist, launch gates, suitability, order/funding/statements/recurring/
tax/beneficiaries/closure/corporate-actions, MVP, data rights, KYB, fees).

## Working features (local, tested)
8 agricultural categories; project model + publish guards (evidence, docs,
authentic media, legal, partner); plan model ($100 proposed minimum,
configurable terms, guaranteed returns refused); distribution arithmetic
only from realised distributable funds; crypto architecture for USDT/USDC/
BTC/ETH with explicit networks, confirmation thresholds, tx-hash format
validation, screenshot-credit refusal, duplicate-reference idempotency,
own-wallet/2FA/admin withdrawal guards — all disabled, no address published,
no private keys in code; double-entry ledger balance validation; media/
testimonial authenticity guards; admin modules + classification registry;
prior auth UI, dashboard records/export/activity, admin queues, partner
verification, launch gates, reconciliation/webhook core, suitability.

## Database architecture (proposed, not applied)
Existing Neon records preserved. Additive proposal only (docs/MIGRATION-PROPOSAL.md):
owner/auth ids, idempotency unique keys, support replies, ledger accounts/
journals/entries (immutable, balanced, append-only audit), projects/plans/
allocations/distributions, crypto deposits/withdrawals with unique reference
+ tx hash, KYC cases, staff roles. Requires owner-approved read-only schema
verification, reviewed migration, backup/restore drill. No SQL run.

## Classification
Source of truth: `FEATURE_CLASSIFICATION` in lib/agriculture-platform.ts,
rendered in admin. Summary: public site/agriculture/plans/crypto-guards/
dashboard/admin/ledger-validation/media-testimonial guards =
implemented-tested; auth real-project smoke + notifications =
awaiting-credentials; crypto settlement, KYC/AML, 2FA = awaiting-provider;
legal/regulatory (incl. Nigerian SEC) = awaiting-legal; DB migration and
public launch/accepting funds = blocked.

## Outstanding before any live operation
Owner: approve DB schema check, first project evidence, partner selection,
legal engagement, providers, named compliance owners, push/deploy/launch.
Partner/legal: licensed partner/custodian/VASP verification per jurisdiction,
signed agreements, cleared disclosures/fees, SEC Nigeria + cross-border review.
Providers: KYC/AML/sanctions, crypto custody, email, monitoring, backups, MFA.
Authentic assets: real project photos/videos/documents, leadership bios.

## Verification
Tests, lint, typecheck, production build and runtime route checks recorded
in HANDOVER-M8.md continuation entry. Screenshots in docs/screenshots/.
