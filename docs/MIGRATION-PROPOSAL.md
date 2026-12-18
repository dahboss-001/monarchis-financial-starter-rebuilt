# Monarchis Financial — database migration PROPOSAL (not applied)

Status: **proposal only. Nothing in this document has been run.** No database
was queried or woken while writing it. Applying any part requires Promise's
explicit approval of the exact reviewed SQL, a verified backup/restore drill,
and a staging run first (see `docs/STAGING-PRODUCTION.md`).

## Why
Documented entities (`app_users`, `user_profiles`, `kyc_cases`,
`financial_accounts`, `ledger_accounts`, `ledger_transactions`,
`ledger_entries`, `payment_requests`, `support_tickets`, `audit_events`) are
provisioning notes, not a verified live schema. The app introspects columns at
runtime and refuses unsupported writes. Ownership today falls back to email;
support replies and payment idempotency need durable columns.

## Phase 0 — read-only verification (approval required; wakes compute)
1. Confirm branch/environment identity and that it is staging, not production.
2. Dump schema only (`pg_dump --schema-only`), table row counts, constraints,
   indexes, RLS status, roles/grants. No customer row contents in reports.
3. Reconcile against the entity list; record which tables/columns truly exist.
4. Take a Neon branch snapshot/backup and prove restore on a throwaway branch.

## Phase 1 — additive, backwards-compatible (approval required)
All nullable/additive; old code keeps working; no drops/renames/truncates.
- `owner_id text` (Neon Auth user id) + index on `kyc_cases`,
  `payment_requests`, `support_tickets`, `user_profiles`; backfill from
  verified email match only after Phase 0, in batches, with counts reported.
- `payment_requests.idempotency_key text` + unique index
  `(owner_id, idempotency_key) WHERE idempotency_key IS NOT NULL`.
- `support_replies(id, ticket_id FK, author_id, author_role, message,
  created_at)` + index on `ticket_id`.
- `investment_products` table if absent (draft status default; no live offer).
- `audit_events` append-only: revoke UPDATE/DELETE from app role; index
  `(actor, created_at)`.
- `created_at/updated_at timestamptz` defaults where missing.

## Phase 2 — financial ledger (separate approval + provider/legal review)
Only with a licensed provider/partner and jurisdiction review:
`financial_accounts`, `ledger_accounts`, `ledger_transactions`
(idempotency key unique), `ledger_entries` (debit=credit constraint per
transaction, amounts in minor units `bigint`, currency check), balance derived
from entries (never a mutable balance column as source of truth), dispute and
reversal records. Money movement stays disabled until this phase is tested on
staging with isolated fixtures.

## Phase 3 — hardening
- Row-Level Security keyed to app user id; least-privilege app role separate
  from migration role; admin actions via server role checks + audit append.
- KYC document storage: private bucket, signed URLs, retention/deletion policy.
- Indexes for admin search/status queues; `pg_stat_statements` review.

## Rollback
Phase 1 is additive: rollback = stop using new columns/tables (code already
tolerates absence); dropping them is a separate approved change. Every phase
runs on a Neon staging branch first, then production in a maintenance window
with a fresh backup and a named rollback decision-maker.

## Explicitly not proposed now
Deleting/truncating data, resetting branches, changing Neon Auth identity
tables, storing card/bank credentials, or enabling deposits/withdrawals/
investment execution.
