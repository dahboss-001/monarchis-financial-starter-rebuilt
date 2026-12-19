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

## Continuation pass (19 Dec 2026, local only)
- Unknown routes now return a real 404 (auth middleware scoped to
  /dashboard, /admin, /onboarding); protected routes still redirect to /auth.
- CI workflow `.github/workflows/ci.yml`: npm ci/test/lint/typecheck/build
  with dummy auth env, no DATABASE_URL, no secrets. Not run on GitHub yet
  (branch not pushed in this pass).
- `docs/ERROR-MONITORING.md` and `docs/BACKUP-RECOVERY.md`: approval-ready
  proposals; neither monitoring nor backup is enabled/verified.
- Detail pages: admin customer, customer transaction request, support
  ticket, public investment product — all 404 on foreign/missing id.
- Investment catalogue lists active products (information only, not an
  offer); dashboard simulation lifecycle is browser-local only, stores
  nothing server-side, shows no performance/return.
- Tests 24/24 (isolated fixtures), lint/typecheck/production build clean,
  runtime route check: / 200, unknown 404, /investments 200,
  /dashboard and /admin/* redirect to /auth unauthenticated.
- Still blocked on owner approval: DB schema verification, staging auth
  smoke test, monitoring vendor, backup drill, any push/merge/deploy.

## Continuation pass 2 (19 Dec 2026, local only)
- Notification centre: derived from own payment/KYC/support records,
  category filter + pagination, device-local read/unread (no email/push
  service configured). Overview no longer truncates own lists to 3.
- Profile/KYC completeness checklist on settings + verification:
  unknown/unavailable states never counted complete; document upload
  and MFA remain unavailable.
- Staff permission model (docs/STAFF-PERMISSIONS.md + Admin →
  Configuration matrix): target roles only; enforced today is solely
  the ADMIN_EMAILS allowlist, server-side. No staff schema yet.
- Search + pagination (bounded) on admin and client record lists;
  admin search matches named fields only, not whole-record JSON.
- Performance/accessibility: docs/PERFORMANCE-ACCESSIBILITY.md;
  loading states, nested aria-current, specific table captions,
  honest metadata. No WCAG/screen-reader claim.
- Tests 30/30, lint/typecheck/production build clean (dummy auth env,
  no DATABASE_URL). Authenticated DB workflows still not live-verified.

## Continuation pass 3 (19 Dec 2026, local only)
- Export centre `/dashboard/export` + `GET /api/dashboard/export`:
  signed-in client's own payment-request/verification/support records
  as CSV (per dataset) or JSON (per dataset or all). Allowlisted
  dataset/format, rate-limited 20/min, no-store attachment, internal
  owner/idempotency identifiers excluded, 1,000-row cap, CSV formula
  injection neutralised. Copy states it is not a bank statement and
  no money was held/moved/settled.
- Goal planner `/dashboard/planner`: browser-local contributions-only
  arithmetic (remaining, required monthly, projected contributions,
  shortfall). No interest/return/advice/account claim; saved plan can
  be deleted; nothing sent to server.
- Tests 38/38, lint/typecheck/production build clean (dummy auth env,
  no DATABASE_URL). Runtime: / and /help 200, unknown 404,
  /dashboard/export and /dashboard/planner redirect to /auth
  unauthenticated, export API 401 unauthenticated, health
  database not_checked/configured false.
- Screenshots: docs/screenshots/home-desktop-2026-12-19.png,
  help-mobile-2026-12-19.png (visually checked; authenticated
  export/planner screens not screenshot-verified, no real auth taken).
- Still blocked on owner approval: DB schema verification, staging
  auth smoke, providers/legal, monitoring/backup, push/merge/deploy.

## Continuation pass 4 (19 Dec 2026, local only)
- Activity timeline `/dashboard/activity`: signed-in client's own
  payment-request/verification/support records newest-first, grouped by
  month, summary counts, allowlisted category filter, bounded named-field
  search, pagination, deep links to record detail. Copy states it is a
  record history, not a bank statement; no money held/moved/settled.
  Invalid dates sort last under "Date not recorded", capped at 300 items.
  Nav now includes Activity; page is noindex.
- Discovery safeguards: `app/robots.ts` disallows /dashboard/, /admin/,
  /api/, /auth, /onboarding. `app/sitemap.ts` lists public routes only and
  stays empty until NEXT_PUBLIC_SITE_URL is a valid https origin (http
  allowed only for localhost; credentials/paths rejected) — no production
  domain invented.
- Tests 44/44 (6 new: ordering/honest copy, filter/search allowlists,
  month grouping, auth-gated noindex page + nav, origin parsing,
  sitemap public-only/empty-without-origin), lint/typecheck/production
  build clean (dummy auth env, no DATABASE_URL, no site URL).
- Runtime: / and /help 200, unknown 404, /dashboard/activity and
  /dashboard/export redirect to /auth unauthenticated, /robots.txt 200
  with protected disallows, /sitemap.xml 200 empty urlset, health
  database not_checked/configured false.
- Screenshots: docs/screenshots/investments-desktop-2026-12-19.png,
  faq-mobile-2026-12-19.png (visually checked, clean, no overflow;
  authenticated activity screen not screenshot-verified, no real auth).
- Still blocked on owner approval: push decision for local commits,
  DB schema verification, staging auth smoke, providers/legal,
  monitoring/backup, merge/deploy.

## Continuation pass 5 (19 Dec 2026, local only)
- Trust centre: `/status` honest service status (demo / information-only /
  unavailable / not-configured; static configuration description, explicitly
  not live monitoring, no uptime claim, no DB/provider check),
  `/accessibility` statement (built-ins + known limitations; no manual
  screen-reader pass yet, no WCAG conformance claim), and
  `/privacy-choices` (essential storage only, no analytics/marketing tracker
  configured, clear Monarchis' own device-local keys only — allowlisted,
  never `localStorage.clear()`; clearing device data does not delete the
  account). Footer + sitemap now include all three public routes.
- App manifest (`app/manifest.ts`) + `app/icon.svg`: install metadata only,
  labelled demonstration, no service worker/offline portal caching.
- Tests 48/48 (4 new: honest status/no-uptime, accessibility limitations,
  privacy clear-allowlist, public routes/footer/manifest), lint/typecheck/
  production build clean (dummy auth env, no DATABASE_URL).
- Runtime: /, /status, /accessibility, /privacy-choices,
  /manifest.webmanifest, /icon.svg, /robots.txt, /sitemap.xml all 200;
  unknown route 404.
- Screenshots: docs/screenshots/status-desktop-2026-12-19.png,
  privacy-choices-mobile-2026-12-19.png (visually checked, clean).
- Still blocked on owner approval: push decision for local commits,
  DB schema verification, staging auth smoke, providers/legal,
  monitoring/backup, merge/deploy. A security.txt was deliberately not
  added: no verified security contact exists yet to publish in it.

## Continuation pass 6 (19 Dec 2026, local only)
- Education centre: `/guides` index with bounded named-field search +
  allowlisted category filter (server-rendered GET form, result count,
  empty state), and `/guides/[slug]` detail pages (SSG via
  generateStaticParams, unknown slug 404s, related guides, checklist).
- Four guides in `lib/guides.ts`: spot a financial scam, budgeting
  basics, understand a Monarchis payment request, prepare for identity
  verification. General information only — explicitly not financial,
  investment, tax or legal advice; no product/return promised; demo
  no-money-movement copy repeated; verification guide states document
  upload is not configured and ID must not be sent by email.
- Footer + sitemap include `/guides` and all guide routes (slugs in
  `lib/site-routes.ts` asserted against `lib/guides.ts` in tests).
- Tests 51/51 (3 new: guide completeness/honest framing, bounded
  search + category allowlist, public routes/sitemap/footer/disclaimer),
  lint/typecheck/production build clean (dummy auth env, no
  DATABASE_URL); build prerenders all four guide pages.
- Runtime: /guides, /guides?q=scam, /guides/spot-a-financial-scam,
  /sitemap.xml, /robots.txt all 200; /guides/nope 404.
- Screenshots: docs/screenshots/guides-desktop-2026-12-19.png,
  guide-scam-mobile-2026-12-19.png (visually checked, clean).
- Still blocked on owner approval: push decision for local commits,
  DB schema verification, staging auth smoke, providers/legal,
  monitoring/backup, merge/deploy.

## Continuation pass 7 (19 Dec 2026, local only)
- Calculators centre `/calculators`: three browser-local tools in
  `lib/calculators.ts` + `components/Calculators.tsx` — emergency fund
  target (essentials × user-chosen months of cover, remaining, monthly
  needed, current cover), budget split (user-chosen percentages must
  total 100%; starting 50/30/20 labelled an editable example, not a
  recommendation), repayment timeline (months/final payment assuming
  no interest, fees or charges; real lender terms warning; >50-year
  pace flagged). Nothing typed is stored or sent (no localStorage or
  fetch in the component, asserted in tests); disclaimer states
  arithmetic only, not financial/investment/tax/legal advice, no
  interest/return assumed, no account/deposit/loan/investment created.
- Footer + sitemap include `/calculators`; page links to budgeting
  guide. Inputs validated (finite, non-negative, capped, whole months).
- Tests 55/55 (4 new), lint/typecheck/production build clean (dummy
  auth env, no DATABASE_URL; `/calculators` prerendered static).
- Runtime: /, /calculators, /guides, /sitemap.xml, /robots.txt 200;
  unknown route 404; health database not_checked/configured false.
- Screenshots: docs/screenshots/calculators-desktop-2026-12-19.png,
  calculators-mobile-2026-12-19.png (visually checked, clean).
- Still blocked on owner approval: push decision for local commits,
  DB schema verification, staging auth smoke, providers/legal,
  monitoring/backup, merge/deploy.

## Continuation pass 8 (19 Dec 2026, local only)
- Safety centre `/safety`: browser-local scam red-flag checklist
  (`lib/safety.ts` + `components/SafetyChecker.tsx`) — 10 explained
  flags (5 critical: secret code, remote access/screen share, pay to
  unlock, guaranteed returns, threats). Risk bands pause / high /
  very-high escalate by count and critical flags; zero ticks is
  explicitly "not a guarantee", never presented as proof of safety.
  Guidance: stop, verify via official channel found independently
  (never caller/message links or numbers), act immediately if a code
  was shared or money sent. Page cards cover already-shared code,
  already-sent money (recovery not guaranteed) and installed-app
  cases. Monarchis demo boundary repeated: no deposits, no money
  held/moved, never asks for password/PIN/one-time code, payment to
  "activate/unlock" is a red flag. Nothing ticked is stored or sent
  (no localStorage/sessionStorage/fetch, asserted in tests); the page
  asks for no password/PIN/code/account number and has no text inputs.
- Footer + sitemap include `/safety`; page links to the scam guide,
  all guides and service status.
- Tests 60/60 (5 new: flag integrity, zero-tick honesty, band
  escalation/dedupe, stop/verify guidance, public route/no-storage/
  no-secret-input), lint/typecheck/production build clean (dummy auth
  env, no DATABASE_URL; `/safety` prerendered static).
- Runtime: /, /safety, /guides/spot-a-financial-scam, /sitemap.xml,
  /robots.txt 200; unknown route 404; health database
  not_checked/configured false. Server stopped after checks.
- Screenshots: docs/screenshots/safety-desktop-2026-12-19.png,
  safety-mobile-2026-12-19.png (visually checked, clean, no overflow).
- Still blocked on owner approval: push decision for local commits,
  DB schema verification, staging auth smoke, providers/legal,
  monitoring/backup, merge/deploy.

## Continuation pass 9 (19 Dec 2026, local only)
- Onboarding readiness `/readiness`: browser-local preparation checklist
  (`lib/readiness.ts` + `components/ReadinessChecker.tsx`) — 8 grouped
  items (account access, identity information, understanding the demo),
  6 essential / 2 helpful, progress bar, and not-yet / almost /
  ready-to-register bands driven by missing essentials. Ready means
  prepared to start onboarding only: copy explicitly states it does not
  decide eligibility, verify identity, approve an account or promise
  service availability. Document item repeats upload is not configured
  and ID must not be sent by email/chat; demo no-deposit/no-money-moved
  boundary repeated. Official portal link is shown only when every
  essential item is ticked. Nothing ticked is stored or sent (no
  localStorage/sessionStorage/fetch, asserted in tests); no text, email,
  password, telephone or file inputs.
- Footer + sitemap include `/readiness`; page links to service status,
  verification guide, safety centre and risk disclosures.
- Tests 65/65 (5 new: item integrity, zero-tick not-yet, band logic +
  dedupe/unknowns, ready-never-approved, public route/no-storage/
  no-secret-input), lint/typecheck/production build clean (dummy auth
  env, no DATABASE_URL; `/readiness` prerendered static).
- Runtime: /, /readiness, /safety, /guides/prepare-for-verification,
  /sitemap.xml, /robots.txt 200; unknown route 404; health database
  not_checked/configured false. Server stopped after checks.
- Screenshots: docs/screenshots/readiness-desktop-2026-12-19.png,
  readiness-mobile-2026-12-19.png (visually checked, clean, no overflow).
- Still blocked on owner approval: push decision for local commits,
  DB schema verification, staging auth smoke, providers/legal,
  monitoring/backup, merge/deploy.

## Continuation pass 10 — all remaining local features (19 Dec 2026, local only)
- Public discovery: `/tools` hub, `/glossary` (searchable plain-English
  terms with cautions), `/search` (public pages only, protected areas never
  indexed), `/updates` honest demo changelog, `/site-map`, `/offline`
  guidance (no service worker by design), RSS guide feed `/feed.xml`
  (relative links until a site origin is configured).
- Tools: invoice generator `/tools/invoice` (browser-local document,
  discount-before-tax, copy/print, optional device draft; Monarchis does
  not process or collect payment), 4 more calculators (user-rate currency
  conversion — no live rate provided, fee checker, payment share of income,
  weekly savings challenge), complaints page + draft builder and contact
  draft builder (drafts are not submissions; no verified public channel
  exists yet, placeholder email stays clearly placeholder, card/ID digit
  sequences refused).
- Portal: budget tracker `/dashboard/budget` and bill reminders
  `/dashboard/reminders` (browser-local, device-only, CSV export for
  budget, no email/push reminders sent), security centre
  `/dashboard/security` (MFA/document upload honestly not configured).
- Admin reports `/admin/reports`: record counts and status breakdowns
  only, never money totals/balances. Public `/api/status` JSON (demo
  state, database not_checked, never queries DB).
- Site-wide: light/dark theme + text-size preferences (device-only,
  applied before paint), print stylesheet, back-to-top, install-shortcut
  prompt when the browser offers one (no offline portal access), branded
  share image stating the demo boundary, honest WebSite structured data
  (no licence/address/rating), error pages warning against code-sharing
  scams, homepage tools section, footer/nav/sitemap wiring for all new
  public routes, device-data clear list extended to the new local keys.
- `docs/FEATURE-MATRIX.md`: full inventory plus everything deliberately
  unavailable until owner approval, providers and legal review.
- Tests 104/104 (new: public-discovery, tools-complaints, dashboard-tools,
  all-features-core; authz test now explicitly allows the public read-only
  status route, accessibility test excludes the print block), lint,
  typecheck and production build clean (dummy auth env, no DATABASE_URL).
- Runtime: all new public routes 200, unknown 404, dashboard/admin new
  pages redirect to /auth unauthenticated, /api/status and /feed.xml
  verified. Server stopped after checks.
- Screenshots: docs/screenshots/tools-desktop-2026-12-19.png,
  invoice-desktop-2026-12-19.png, glossary-mobile-2026-12-19.png,
  home-tools-desktop-2026-12-19.png (visually checked, clean).
- Remaining work is no longer local-feasible: it needs owner approval for
  DB schema verification/migration, staging auth smoke, payment/KYC/
  notification/monitoring providers, verified contact/complaints/security
  channels, legal/licensing review, push/merge/deploy.

## 2026-12-19 platform foundation
- lib/platform.ts: partner adapter interface + fail-closed unavailable adapter, eligibility engine (no rules enabled), 5-category catalogue (all unavailable, no partner claimed), gated order intent (EXECUTION_ENABLED=false), KYC workflow, portfolio/transaction structures honest-empty, hash-chained audit model. /platform page + eligibility checker; dashboard investments categories. Tests 112/112. No DB/deploy/push. Live investment requires verified partner + owner gate approval per ARCHITECTURE-PLAN.md.
