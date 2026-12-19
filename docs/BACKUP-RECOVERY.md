# Backup & recovery (proposal — no backup taken by Muse)

Status: **unverified**. Existing Neon data must be preserved. Muse has
not woken suspended compute, queried, snapshotted, restored, or migrated
anything. Every step below needs explicit owner approval, and some may
incur Neon cost — confirm pricing before approving.

## What must be established first (Phase 0, read-only)
1. Which Neon project/branch holds the original customer records, and
   which snapshot/branch is the recovery point.
2. Actual schema vs `docs/MIGRATION-PROPOSAL.md` assumptions.
3. Neon plan limits: point-in-time restore window, branch count, cost
   of waking compute for a verification query.

## Backup policy once approved
- Rely on Neon PITR within its window; additionally schedule a logical
  export (`pg_dump`) to owner-controlled storage before any migration.
- Exports are encrypted at rest, access-logged, never committed to git,
  never sent through chat/email.
- Record: date, source branch, schema version, row counts per table
  (counts only in reports, not customer data).

## Recovery drill (staging only, never production first)
1. Restore snapshot/export into a *separate* Neon branch or staging DB.
2. Point a staging deploy at it (separate env vars; see
   `docs/STAGING-PRODUCTION.md`).
3. Verify: login, dashboard overview, admin overview, record counts
   match the backup manifest.
4. Document duration and gaps; only then consider production recovery,
   with a fresh owner approval naming the exact branch/snapshot.

## Rollback rules
- App rollback: redeploy previous known-good commit; no schema change
  is rolled back by code alone.
- Schema rollback: only via the reviewed down-migration in the approved
  migration plan; never DROP/TRUNCATE customer tables.
- If data integrity is in doubt: stop writes (maintenance mode),
  preserve the current state as evidence, then decide.
