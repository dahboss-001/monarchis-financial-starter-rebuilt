# Owner review audit — feat/m2-m8-local vs main and open PRs (18 Dec 2026)

## Branch vs main
`feat/m2-m8-local` = main `2305f43` + M2–M8 commits + this QA pass.
62 files changed vs main at M8. Main untouched locally; nothing merged,
deployed or pushed in this pass. (Branch was pushed earlier at owner's
request as snapshot `bceb4ff`; this QA commit is local only until owner
approves another push.)

## Open PRs / other branches — disposition
- PR #3 `premium-redesign`: demo-mode guardrails and footer legal line are
  sound and were adopted in spirit (demo hero/footer/dashboard banner).
  Its `/plans` page with 2.0–3.0% "target net return" programs was NOT
  imported: decorative return figures, even labelled target, contradict
  no-returns positioning. Sample markets/performance chart also not imported.
- PR #2 `feat/crypto-sandbox-foundation`: adds a sandbox schema migration.
  NOT imported/applied — schema changes need explicit approval and Phase 0
  verification (`docs/MIGRATION-PROPOSAL.md`).
- `fix/neon-schema-compatibility`: owner-scoping/column-mapping fixes for
  `lib/monarchis-data.ts` plus a migration file. This branch already scopes
  records by session owner id where columns exist; the migration file was
  not imported. Reconcile against the real schema in Phase 0 before merging
  either branch's data layer.

## Decorative/overclaim fixes in this pass
Homepage hero changed from "PRIVATE FINANCIAL SERVICES PLATFORM / WHY
CLIENTS CHOOSE US / portfolio oversight / secure document workflow" to
demo & onboarding positioning with real workflows only; services page no
longer claims document submission/statements; footer and dashboard carry
standing demo notices. Positioning tests guard against regression and
against target/guaranteed-return copy.

## Workflows verified / not verified
Verified locally: public routes, auth redirects, security headers, health
endpoint (no DB), validation/authz/HTTP unit tests, lint/typecheck/build,
desktop+mobile screenshots. Not verified: real Neon Auth signup/signin/
reset, DB-backed KYC/support/payment/admin flows, email delivery — all need
owner-approved staging configuration. No workflow was simulated with fake
balances, holdings, returns or testimonials.

## Database preservation
No database was queried, woken, migrated or written in this pass. App code
contains no DROP/TRUNCATE/DELETE/ALTER/CREATE TABLE (test-enforced).
Migration work remains proposal-only.
