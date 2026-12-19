# Error monitoring (proposal — not enabled)

Status: **not configured**. No monitoring vendor is connected, no DSN is
set, and nothing is sent anywhere. This document is the approval-ready plan.

## Principles
- Never log secrets, passwords, KYC document contents, full payment
  details, or session cookies. Redact email addresses in error payloads
  beyond a masked form if an identifier is needed at all.
- Financial records are never test fixtures; monitoring must not copy
  customer rows into a third-party system.
- Client errors and server errors are separate channels; API routes
  already return generic errors to users (no stack traces).

## Options (owner decision + spend approval required)
1. Sentry (free tier first): `@sentry/nextjs`, DSN via environment
   variable only, `sendDefaultPii: false`, sample rate low, release =
   git SHA. Requires account + DSN approval.
2. Platform logs only (Vercel/Cloudflare): zero new vendor, weaker
   alerting. Acceptable for demo/onboarding mode.
3. Self-hosted GlitchTip: more operations burden; not recommended now.

## Alerting minimum before real users
- 5xx rate alert, auth failure spike alert, failed admin action alert.
- Weekly review of top errors; link each fix to a test.
- Uptime check on `/` and `/api/health/database` (health endpoint does
  not query or wake the database).

## Enablement checklist (each step needs owner approval)
- [ ] Choose vendor / accept platform-logs-only
- [ ] Create project, store DSN in host env (never in repo/chat)
- [ ] Add SDK behind `ERROR_MONITORING_DSN` presence check (fail open:
      app runs identically without it)
- [ ] Verify a synthetic test error arrives with no PII
- [ ] Set alert recipients and thresholds
