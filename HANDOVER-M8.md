# Monarchis Financial — M2–M8 local handover (18 Dec 2026)

Branch: `feat/m2-m8-local`. Main preserved. No database queried/woken, no migration, deploy, merge, push or spend.

## Completed and verified locally
- M2: shared public shell/footer/nav, metadata, skip link, responsive CSS, 404.
- M3: personal/business/investments/pricing/help pages; Neon Auth password recovery/reset UI; onboarding checklist; stronger signup password length.
- M4: dashboard accounts/transactions/investments/notifications/support/verification/settings; profile update, verification resend, session count/revoke-other-sessions via Neon Auth; device-only notification preference.
- M5: payment-request lifecycle review states, idempotency key (local store dedupe; DB column used only if present), honest no-money-movement copy.
- M6: admin customers/KYC/payments/support/investments/audit/configuration pages; server-authorized status actions with audit append; support replies in local store.
- M7: production auth fail-closed (base URL + ≥32-char secret), security headers/CSP, guarded JSON + 16KB body limit, Zod validation, per-instance rate limits, same-origin guard, health endpoint no longer queries/wakes DB, @neon/auth pinned 0.8.2, ESLint + tests.
- Checks: `npm test` 4/4, `npm run lint` clean, `npm run typecheck` clean, production `npm run build` clean with local dummy auth env and no DATABASE_URL (26 static pages generated; protected routes dynamic).

## Implemented but not live-verified
- Neon Auth signup/signin/reset/session actions against the real Neon Auth project.
- Database-backed reads/writes/admin status updates against the real schema (existence/shape unverified; no query was run).
- Support replies, idempotency and owner-id persistence in production DB (require approved schema columns/tables).

## Blocked / unavailable by design
- Real balances, ledger, transfers, deposits/withdrawals settlement, investment execution/portfolio/returns: unavailable. No fake figures are shown.
- Payment gateway, KYC document upload/storage, MFA, email/notification service, admin roles beyond ADMIN_EMAILS allowlist: not configured.
- DB support replies: API refuses with schema-pending message rather than losing data.

## Requires owner approval before production
1. Wake/query Neon to verify schema, or approve a reviewed migration plan (owner_id/auth_user_id, idempotency_key unique constraint, support_replies, financial_accounts/ledger_*, indexes, RLS/least-privilege roles).
2. Configure production env: DATABASE_URL, NEON_AUTH_BASE_URL, NEON_AUTH_COOKIE_SECRET (≥32 chars), ADMIN_EMAILS. Never commit values.
3. Choose payment/KYC-storage/notification providers, jurisdiction/licensing review, legal copy review.
4. Backup/restore drill on a Neon branch, admin MFA, monitoring/alerting, penetration/authorization testing with isolated fixtures.
5. Push/merge/deploy decisions.

## Migration proposal (not applied)
Additive only: nullable owner/auth ids + indexes; unique `(owner_id, idempotency_key)` on payment_requests; support_replies table FK to tickets; ledger tables with double-entry constraints and idempotent transaction keys; audit append-only permissions; RLS policies keyed to app user id. Backfill only after data inspection approval.

## Rollback
Local branch only; discard branch or revert milestone commits. Production untouched.
