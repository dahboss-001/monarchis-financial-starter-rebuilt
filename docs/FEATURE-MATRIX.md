# Monarchis Financial — feature matrix (19 Dec 2026)

Local demonstration build. Nothing here is deployed, and no database was
queried or woken to produce it. "Live" below means present in this codebase
and verified locally — not available to the public.

## Public website
- Home, About, Personal, Business, Investments catalogue + product detail,
  Markets, Services, Pricing, Help, FAQ, Contact (draft builder; no verified
  public channel yet), Privacy, Terms, Risk disclosures.
- Trust centre: `/status` (configuration, not live monitoring),
  `/accessibility`, `/privacy-choices` (device-data clearing), `/safety`
  scam red-flag checker, `/readiness` onboarding checklist.
- Education: `/guides` + 4 guides, `/glossary`, `/search` (public pages
  only), `/updates` demo changelog, `/site-map`, `/offline` guidance,
  RSS feed of guides at `/feed.xml`.
- Tools hub `/tools`: calculators (emergency fund, budget split, repayment,
  user-rate currency conversion, fee checker, payment-share-of-income,
  weekly savings challenge), invoice generator (document only, no payment
  collection), safety checker, readiness checklist.
- Complaints page with draft builder — a draft is **not** a submission; no
  verified complaints channel is configured yet.
- Display preferences (light/dark theme, text size) stored on-device only,
  print stylesheet, back-to-top, install-shortcut prompt when the browser
  offers one (no offline portal access), branded share image, honest
  structured data (no licence/address/rating claimed), error pages that
  warn against code-sharing scams.
- Discovery safeguards: robots disallows protected areas; sitemap lists
  public routes only and stays empty until a valid site origin is set.

## Client portal (signed-in, records are not a bank statement)
- Overview, onboarding, accounts, payment-request records + detail,
  activity timeline, investments information + browser-local simulation,
  notifications centre (device-local read state), verification checklist,
  support tickets + detail, settings (profile, sessions, device
  notification preference), password recovery/reset.
- Goal planner, budget tracker and bill reminders: browser-local only,
  labelled device-only, no email/push reminders are sent.
- Export centre: own records as CSV/JSON, formula-injection neutralised.
- Security centre: honest states (MFA and document upload not configured),
  links to settings/verification/safety/privacy choices.

## Admin (ADMIN_EMAILS allowlist, server-side)
- Overview, customers + detail, KYC queue, payment requests, support queue,
  investments, audit activity, configuration + staff permission model
  (target roles only), reports (record counts/status breakdowns only —
  never money totals or balances).

## API
- Health (does not query/wake the database), public status JSON, products,
  dashboard summary/export, KYC, support, transactions, admin actions —
  guarded JSON, body limits, validation, rate limits, same-origin checks.

## Deliberately unavailable until owner approval + providers + legal review
- Deposits, withdrawals, transfers, settlement, real balances, ledger.
- Live investment purchase, portfolio holdings, returns.
- Payment gateway, KYC document upload/storage, MFA, email/push
  notifications, live monitoring/uptime claims, branch/ATM locations,
  live exchange/market rates, verified public contact/complaints channels,
  security.txt (no verified security contact), service-worker offline
  portal caching.
- Database schema verification/migration, staging auth smoke test,
  push/merge/deploy.
