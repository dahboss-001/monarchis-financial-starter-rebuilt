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

## 2026-12-19 partner onboarding / disclosures / waitlist (local only)
- lib/partner-onboarding.ts: 10-check partner verification workflow
  (legal entity, regulator register, permitted activities, custody
  segregation, client contract, fees, KYC/AML, complaints, API security,
  exit plan), fail-closed approval requiring complete evidence +
  four-eyes (preparer != reviewer) + owner gate per product x country.
  All 5 category cases start not-started, no partner claimed.
- Admin `/admin/partners` (requireAdminPage, nav wired): checklist +
  per-category blockers. Authenticated screen not screenshot-verified.
- Public `/disclosures` + `/disclosures/[id]` SSG for all 5 products:
  provider/regulator/custody/fees/risks/liquidity/documents/complaints,
  all draft-not-cleared, no offer to invest. Footer + sitemap wired.
- Public `/waitlist`: browser-local interest entry (name/email/country/
  categories/consent), validated, saved only on device, explicitly not
  submitted, creates no account/eligibility; key added to device-data
  clear list.
- Tests 117/117 (5 new), lint/typecheck/production build clean (dummy
  auth env, no DATABASE_URL). Runtime: /disclosures, detail, /waitlist
  200; /admin/partners 307 to /auth; unknown disclosure 404.
- Screenshots: disclosures-desktop-2026-12-19.png,
  waitlist-mobile-2026-12-19.png (visually checked, clean).
- No DB/deploy/push/spend. Live investment still requires verified
  partner + legal + owner gate per product x country.

## 2026-12-19 launch gates / suitability / partner events (local only)
- lib/launch-gates.ts: 10-gate evaluator per product x country (partner
  verified, agreement, disclosure cleared, country rule, KYC provider,
  payment rail, complaints channel, reconciliation, legal sign-off,
  owner approval). Shipped state: 0 gates passed, 0 products open.
  Public `/launch-gates` table (Nigeria first), footer/sitemap/search wired.
- lib/suitability.ts + `/suitability`: 5-question educational self-check
  (loss reaction, horizon, emergency savings, knowledge, income impact),
  hard caps (no emergency savings / money needed <1y / severe impact =>
  not-ready regardless of score). Not advice, no recommendation, approves
  nobody; nothing stored or sent (asserted in tests).
- lib/partner-events.ts: webhook intake core — HMAC-SHA256 constant-time
  signature verification (no/short secret rejects), 5-minute replay
  window, event-type allowlist, duplicate-id rejection; reconciliation
  core comparing partner positions (source of truth) vs shadow records
  with exact decimal matching and break kinds (missing-in-shadow,
  missing-at-partner, quantity/currency mismatch); a break halts orders.
  No endpoint exposed and no partner configured yet.
- Tests 122/122 (5 new), lint/typecheck/production build clean (dummy
  auth env, no DATABASE_URL; /launch-gates + /suitability prerendered).
  Runtime: /, /launch-gates, /suitability, /platform 200; unknown 404;
  /api/status still demo/not_checked. Server stopped after checks.
- Screenshots: launch-gates-desktop-2026-12-19.png,
  suitability-mobile-2026-12-19.png (visually checked, clean).
- No DB/deploy/push/spend. Live investment still requires verified
  partner + legal + owner gate per product x country.

## 2026-12-19 pre-trade order ticket centre (local only)
- lib/order-ticket.ts: pre-trade guards evaluated fail-closed — platform
  eligibility/order intent, 6 acknowledgements, disclosure-version check
  (draft-0 can never be acknowledged into an order), suitability band
  (not-taken/not-ready block; cautious + crypto/managed warns),
  concentration limits vs stated liquid savings (>savings blocks,
  >25%/>50% warn, preview cap guardrail), sell-side verified-holdings
  check. Every ticket status is "blocked"; fees/FX stated not cleared,
  no fee/total-cost figure invented, custody partner-only.
- Public `/order-ticket` + OrderTicket component: browser-local preview,
  copyable summary, nothing stored or sent (asserted in tests).
  Footer/sitemap/search/tools wired.
- Tests 126/126 (4 new), lint/typecheck/production build clean (dummy
  auth env, no DATABASE_URL; /order-ticket prerendered static).
- Runtime: /, /order-ticket, /suitability, /launch-gates 200; unknown
  404; /api/status still demo/not_checked. Server stopped after checks.
- Screenshots: order-ticket-desktop-2026-12-19.png,
  order-ticket-mobile-2026-12-19.png (visually checked, clean).
- No DB/deploy/push/spend. Live investment still requires verified
  partner + legal + owner gate per product x country.

## 2026-12-19 funding & withdrawal instruction centre (local only)
- lib/money-movement.ts: money-movement guards evaluated fail-closed —
  no partner/payment rail/verified client account/screening configured,
  own-name only (cash/third-party refused, card withdrawals refused,
  card-funding and crypto irreversibility warnings), 5 acknowledgements
  (own name, source of funds, partner-direct, fees unknown, no guarantee),
  KYC-approved requirement, amount/currency/country validation, preview
  cap + large-amount source-of-funds warning, currency-mismatch FX
  warning, withdrawal verified-balance + return-to-source rules. Every
  instruction status is "blocked"; fees/FX/limits/settlement stated not
  cleared, no figure or arrival time invented; Monarchis publishes no
  account details and holds no customer funds (scam warning included).
- Public `/funding` + MoneyMovementPreview component: browser-local
  preview, copyable summary, asks for no bank/card details, nothing
  stored or sent (asserted in tests). Footer/sitemap/search/tools wired;
  feature matrix updated.
- Tests 130/130 (4 new: all instructions blocked with honest reasons,
  method rules, amount/KYC/currency/withdrawal guards, routes/search/
  footer/tools/no-storage/no-bank-detail-inputs), lint/typecheck/
  production build clean (dummy auth env, no DATABASE_URL; `/funding`
  prerendered static).
- Runtime: /, /funding, /order-ticket, /launch-gates 200; unknown 404;
  /api/status still demo/not_checked, moneyMovement unavailable.
  Server stopped after checks.
- Screenshots: funding-desktop-2026-12-19.png,
  funding-mobile-2026-12-19.png (visually checked, clean, no overflow).
- No DB/deploy/push/spend. Live money movement still requires verified
  partner + payment rail + legal + owner gate per product x country.
  `docs/PARTNER-SHORTLIST.md` remains untracked (pre-existing research doc).

## 2026-12-19 statements & reporting centre (local only)
- lib/statements.ts: reporting guards evaluated fail-closed — no
  partner/custodian, verified account or reconciliation configured, so
  every statement is "unavailable" and all sections (holdings,
  transactions, fees, income, corporate actions) are honestly empty.
  Period/type/currency/category/section validation, future-period and
  monthly/quarterly shape warnings, tax-year blocker (tax reporting not
  configured, no tax advice), partner-as-source-of-truth and statement
  authenticity warnings, formula-neutralised CSV preview. No balance,
  return, fee total or tax figure invented.
- Public `/statements` + StatementPreview component: browser-local
  preview, copyable summary/CSV, nothing stored or sent (asserted in
  tests). Footer/sitemap/search/tools wired; feature matrix updated.
- Tests 133/133 (3 new), lint/typecheck/production build clean (dummy
  auth env, no DATABASE_URL; `/statements` prerendered static).
- Runtime: /, /statements, /funding 200; unknown 404; /api/status still
  demo/not_checked, moneyMovement unavailable. Server stopped.
- Screenshots: statements-desktop-2026-12-19.png,
  statements-mobile-2026-12-19.png (visually checked, clean, no overflow).
- No DB/deploy/push/spend. Official statements still require a verified
  partner/custodian + legal + owner gate per product x country.
  `docs/PARTNER-SHORTLIST.md` remains untracked (research doc).

## 2026-12-19 recurring investment plan centre (local only)
- lib/recurring-plan.ts: recurring-plan guards evaluated fail-closed —
  no authorised partner, open product, payment mandate/collection rail
  or open launch gate, so every plan is "blocked". Schedule arithmetic
  only (weekly/fortnightly/monthly/quarterly, month-end clamping,
  optional annual increase, monthly equivalent, total contributions);
  no growth, return or future value projected, regular investing stated
  not to guarantee a profit. 6 acknowledgements (capital risk, no
  mandate, pause/cancel and missed-payment terms undocumented, fees
  unknown, partner custody), suitability band guards, affordability vs
  stated monthly income (>income blocks, >25%/>50% warn, unstated =
  unchecked warning), amount/payment-count/increase/currency/date
  validation, past-start and after-28th warnings, preview cap.
- Public `/recurring` + RecurringPlanPreview component: browser-local
  preview with first-12 schedule and copyable summary, asks for no
  bank/card details, nothing stored or sent (asserted in tests).
  Footer/sitemap/search/tools wired; feature matrix updated.
- Tests 136/136 (3 new: all plans blocked + contributions-only maths,
  schedule/increase/affordability/acknowledgement guards, routes/
  search/footer/tools/no-storage/no-bank-detail-inputs), lint/
  typecheck/production build clean (dummy auth env, no DATABASE_URL;
  `/recurring` prerendered static).
- Runtime: /, /recurring, /statements 200; unknown 404; /api/status
  still demo/not_checked, moneyMovement unavailable. Server stopped.
- Screenshots: recurring-desktop-2026-12-19.png,
  recurring-mobile-2026-12-19.png (visually checked, clean, no overflow).
- No DB/deploy/push/spend. A real recurring plan still requires a
  verified partner + documented mandate/pause/missed-payment terms +
  legal + owner gate per product x country.
  `docs/PARTNER-SHORTLIST.md` remains untracked (research doc).

## 2026-12-19 tax residency self-certification centre (local only)
- lib/tax-residency.ts: CRS/FATCA-style self-certification guards
  evaluated fail-closed — no authorised partner/reporting registration,
  verified account/KYC or open launch gate, so every certification is
  "blocked". Up to 4 countries of tax residence with TIN status only
  (have/applied/not-issued/not-required/unknown — the TIN itself is
  never asked for), duplicate/invalid country codes blocked, dual
  residence and citizenship/residence mismatch warnings, US-person and
  US-birthplace indicators (US person without a US TIN on record
  blocks), 5 acknowledgements (truthful, change of circumstances,
  reporting/exchange, not tax advice, no submission today).
- Public `/tax-residency` + TaxResidencyPreview component: browser-local
  rehearsal with copyable summary, asks for no TIN/passport/document
  number, nothing stored or sent (asserted in tests). Footer/sitemap/
  search/tools wired; feature matrix updated.
- Tests 139/139 (3 new: all certifications blocked + no number asked
  for, residence/TIN/citizenship/US-indicator guards, routes/search/
  footer/tools/no-storage), lint/typecheck/production build clean
  (dummy auth env, no DATABASE_URL; `/tax-residency` prerendered static).
- Runtime: /, /tax-residency, /recurring 200; unknown 404; /api/status
  still demo/not_checked, moneyMovement unavailable. Server stopped.
- Screenshots: tax-residency-desktop-2026-12-19.png,
  tax-residency-mobile-2026-12-19.png (visually checked, clean).
- No DB/deploy/push/spend. A real self-certification still requires a
  verified partner + reporting registration + legal review + owner gate
  per product x country.
  `docs/PARTNER-SHORTLIST.md` remains untracked (research doc).

## 2026-12-19 beneficiaries & authorised-persons centre (local only)
- lib/beneficiaries.ts: nomination/mandate guards evaluated
  fail-closed — no verified account, authorised partner/custodian, KYC
  provider/legal review or open launch gate, so every nomination is
  "blocked". Roles (beneficiary, joint holder, authorised person,
  attorney under power of attorney, trusted contact) with relationship
  and share percentage only — never a name, date of birth, ID number or
  contact detail. Beneficiary shares must total exactly 100%, shares on
  non-ownership roles warn, minors/evidence/joint-holder/mandate risks
  warn, will status checked, 5 acknowledgements. General information,
  not legal or estate advice.
- Public `/beneficiaries` + BeneficiariesPreview component:
  browser-local rehearsal with copyable summary, nothing stored or sent
  (asserted in tests). Footer/sitemap/search/tools wired; feature
  matrix updated.
- Tests 142/142 (3 new: all nominations blocked + no personal detail
  asked for, share/role/minor/evidence/will guards, routes/search/
  footer/tools/no-storage), lint/typecheck/production build clean
  (dummy auth env, no DATABASE_URL; `/beneficiaries` prerendered
  static).
- Runtime: /, /beneficiaries, /tax-residency 200; unknown 404;
  /api/status still demo/not_checked, moneyMovement unavailable.
  Server stopped.
- Screenshots: beneficiaries-desktop-2026-12-19.png,
  beneficiaries-mobile-2026-12-19.png (visually checked, clean).
- No DB/deploy/push/spend. A real nomination still requires a verified
  partner + KYC/legal review + owner gate per product x country.
  `docs/PARTNER-SHORTLIST.md` remains untracked (research doc).

## 2026-12-19 account closure & transfer-out centre (local only)
- lib/account-closure.ts: exit guards evaluated fail-closed — no
  verified account, authorised partner/custodian or transfer rail, so
  every closure/transfer is "blocked". Four exit modes (close-and-
  withdraw, in-specie transfer, sell-and-transfer-cash, partial
  transfer); negative cash and non-own-name destination block; open
  orders, recurring mandate, pending settlement, fractional holdings,
  tax wrapper, joint account and cross-border destination warn; 5
  acknowledgements (irreversible, records retention, fees unknown,
  out-of-market/tax, no submission). No exit fee figure invented and
  no account/destination detail ever asked for; scam warning against
  moving money to a personal account to "release" funds.
- Public `/closure` + ClosurePreview component: browser-local
  rehearsal, copyable summary, nothing stored or sent (asserted in
  tests). Footer/sitemap/search/tools wired; feature matrix updated.
- Tests 145/145 (3 new: all exits blocked + no account detail asked
  for, debt/destination/fractional/wrapper/joint guards, routes/
  search/footer/tools/no-storage), lint/typecheck/production build
  clean (dummy auth env, no DATABASE_URL; `/closure` prerendered
  static).
- Runtime: /, /closure, /beneficiaries 200; unknown 404; /api/status
  still demo/not_checked, moneyMovement unavailable. Server stopped.
- Screenshots: closure-desktop-2026-12-19.png,
  closure-mobile-2026-12-19.png (visually checked, clean).
- No DB/deploy/push/spend. A real closure/transfer still requires a
  verified partner + transfer rail + documented exit fees + owner gate
  per product x country.
  `docs/PARTNER-SHORTLIST.md` remains untracked (research doc).

## 2026-12-19 corporate actions & income centre (local only)
- lib/corporate-actions.ts: corporate-action guards evaluated
  fail-closed — no verified account, holdings record or authorised
  partner/custodian feed, so every election/payment/vote is "blocked".
  Eight events (cash dividend, dividend election, rights issue, tender
  offer, merger election, shareholder vote, split, return of capital)
  with per-event valid-election refusal, record-date entitlement and
  passed-deadline blockers, rights-subscription funding blocker,
  default-option/lapse, scrip-price, proration, fractional cash-in-lieu,
  withholding-tax, FX and wrapper warnings; 5 acknowledgements. No
  amount, price or tax figure invented and no company/ticker/account
  detail ever asked for; scam warning against paying a fee to "claim"
  a dividend or entitlement.
- Public `/corporate-actions` + CorporateActionsPreview: browser-local
  rehearsal, copyable summary, nothing stored or sent (asserted in
  tests). Footer/sitemap/search/tools wired; feature matrix updated.
- Tests 148/148 (3 new: all elections blocked + no holding detail asked
  for, record-date/deadline/validity/funding guards, routes/search/
  footer/tools/no-storage), lint, typecheck, production build clean
  (dummy auth env, no DATABASE_URL; `/corporate-actions` prerendered
  static).
- Runtime: /, /corporate-actions, /closure 200; unknown 404;
  /api/status still demo/not_checked, moneyMovement unavailable.
  Server stopped after checks.
- Screenshots: corporate-actions-desktop-2026-12-19.png,
  corporate-actions-mobile-2026-12-19.png (visually checked, clean,
  no overflow).
- No DB/deploy/push/spend. A real election/payment/vote still requires
  a verified partner/custodian + documented tax/fees + owner gate per
  product x country.
  `docs/PARTNER-SHORTLIST.md` remains untracked (research doc).

## 2026-12-19 MVP audit + remaining local pieces (local only)
- MVP defined as first controlled launch gate: one category, Nigeria
  first, invited cohort, verified licensed partner holds custody/money.
  Full five-category Nigeria + international direction unchanged.
- `docs/MVP-AUDIT.md` + `lib/mvp.ts` + `/mvp`: 14/26 items built locally,
  12 blocked (owner 3, partner 2, legal 2, DB/auth 2, provider 3),
  launchReady hard-coded false, 0 gates passed, 0 products open, owner
  decision queue in order.
- New centres: `/data-rights`, `/business-onboarding`, `/fees` — all
  fail-closed/blocked, browser-local, nothing stored/sent, no personal/
  business detail asked for, no fee figure invented (hypothetical rates
  only). Footer/sitemap/search/tools wired; feature matrix updated.
- Tests 153/153 (5 new), lint/typecheck/production build clean (dummy
  auth env, no DATABASE_URL; all four routes prerendered static).
- Runtime: /, /mvp, /data-rights, /business-onboarding, /fees,
  /launch-gates 200; unknown 404; /api/status demo/not_checked,
  moneyMovement unavailable. Server stopped after checks.
- Screenshots: mvp-desktop-2026-12-19.png, fees-mobile-2026-12-19.png
  (visually checked, clean, no overflow).
- No DB/deploy/push/spend/live money. Remaining MVP work needs owner
  decisions, partner verification/agreement, legal review, DB/auth
  verification and providers — see docs/MVP-AUDIT.md queue.
  `docs/PARTNER-SHORTLIST.md` remains untracked (research doc).

## Master directive pass — agricultural platform (19 Dec 2026, local only)
- Home repositioned: agricultural investment, not yet open, navy/forest/gold.
- New: lib/agriculture-platform.ts (8 categories, project/plan publish guards,
  $100 proposed minimum, guaranteed returns refused, distribution arithmetic
  from realised funds only, crypto USDT/USDC/BTC/ETH architecture disabled
  fail-closed with hash/confirmation/duplicate/screenshot guards, ledger
  balance validation, media/testimonial authenticity guards, admin modules,
  feature classification registry).
- New pages: /agriculture, /agriculture/projects, /agriculture/plans,
  /how-it-works, /operations, /performance, /leadership, /media,
  /testimonials, /crypto-payments, /aml-kyc, /crypto-policy,
  /withdrawal-policy, /news, /admin/agriculture. Footer/sitemap/search wired.
  Catalogues honestly empty; no farm/return/testimonial/licence invented.
- Delivery/classification report: docs/MASTER-DIRECTIVE-DELIVERY.md.
- DB untouched/not woken; no push/deploy/spend/live money in this pass.

## 2026-12-19 agricultural allocation rehearsal (local only)
- `lib/agri-allocation.ts` + public `/agriculture/allocation` +
  AgriAllocationPreview: spread a hypothetical USD amount across the 8
  agricultural categories; proposed-$100-minimum, liquid-savings,
  100%-total, unknown-category and acknowledgement blockers;
  concentration (>40% single category, <3 categories), correlated-risk
  (feed/disease, weather/price, throughput/spoilage), seasonality
  (<12-month horizon) and affordability warnings; effective-category
  concentration measure. Every allocation is "blocked" — no project,
  plan, partner or legal clearance exists; no return/yield/distribution
  projected, nothing stored or sent, no bank/wallet detail asked for.
  Footer/sitemap/search/tools wired; feature matrix updated.
- Tests 161/161 (3 new), lint/typecheck/production build clean (dummy
  auth env, no DATABASE_URL; route prerendered static).
- Runtime: /, /agriculture/allocation, /agriculture, /tools 200;
  unknown 404; /api/status still demo/not_checked, moneyMovement
  unavailable. Server stopped after checks.
- Screenshots: agri-allocation-desktop-2026-12-19.png,
  agri-allocation-mobile-2026-12-19.png (visually checked, clean).
- No DB/deploy/push/spend/live money. A real allocation still requires
  authentic verified projects, a verified licensed partner, legal
  clearance and the owner gate per product x country.
  `docs/PARTNER-SHORTLIST.md` remains untracked (research doc).
