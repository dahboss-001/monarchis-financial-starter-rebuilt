# PR draft — feat/m2-m8-local → main (DO NOT MERGE without owner approval)

Title: Monarchis M2–M8: complete website, dashboards, security hardening (money movement disabled)

## Summary
Completes the Monarchis Financial website locally: public pages
(personal/business/investments/pricing/help + existing about/services/markets/
faq/contact/legal), Neon Auth recovery/onboarding, customer dashboard
(accounts/transactions/investments/notifications/support/verification/settings
with honest empty/unavailable states), admin workflows
(customers/KYC/payments/support/investments/audit/configuration), payment-
request review lifecycle with idempotency, and security hardening
(fail-closed production auth secret, CSP/headers, Zod validation, bounded JSON,
rate limits, same-origin guard, health endpoint that does not wake the DB).
QA pass adds accessibility/responsive fixes, authz/API/HTTP tests,
migration proposal + staging/production docs, and screenshot QA.

## Honest limits
- No balances, ledger, transfers, settlement, investment execution or returns
  are implemented or displayed. Payment requests are review-only.
- Real Neon Auth/DB schema not live-verified; no DB was queried or woken.
- Support replies/idempotency/owner-id persistence need the approved additive
  migration in `docs/MIGRATION-PROPOSAL.md`.

## Test plan
- [x] `npm test` (validation, authz/allowlist, HTTP guards, a11y static, security config)
- [x] `npm run lint`, `npm run typecheck`
- [x] Production build with dummy auth env, no `DATABASE_URL`
- [x] Desktop + mobile screenshots of public pages (`docs/screenshots/`)
- [ ] Owner: staging deploy + Neon Auth sign-up/sign-in/reset smoke test
- [ ] Owner: approve Phase 0 schema verification before any migration

## Rollback
Revert this PR / redeploy previous `main` build. No database changes included.
