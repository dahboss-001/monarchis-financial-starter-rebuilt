# Monarchis Financial — Architecture & Production Transition Plan

**Date:** 19 December 2026
**Status:** Planning document only. This plan authorises no code change,
database change, migration, payment, subscription, deployment, partner
agreement, or live investment activity. Each of those needs its own explicit
owner approval.
**Direction confirmed by owner (19 Dec 2026):** Monarchis is to become a real
multi-asset investment platform — not a permanent demo — operating through
**licensed partners**, launching for **Nigeria and international users**, across
five categories: **stocks & ETFs; crypto & digital assets; real estate;
agriculture & commodities; managed portfolios.**

---

## 1. Operating model in one paragraph

Monarchis is the customer-facing platform: brand, accounts, identity checks,
dashboard, product discovery, order routing, reporting, support, and audit
trail. **Regulated activities are performed by appropriately authorised
partners** — custody of customer money/assets, payment processing, trade
execution, settlement, and (for managed portfolios) discretionary management.
Monarchis does **not** independently hold or manage customer funds, and must
never present itself as doing so. One international platform, with
**country-specific product availability**: a user only ever sees and can act
on products that are legally available to someone in their country, through a
partner verified for that country and that activity.

## 2. Non-negotiable rules

1. **No live money before authorisation.** No deposits, orders, or transfers
   are enabled for any asset class in any country until (a) a partner's
   authorisation and permitted activities are verified for that jurisdiction,
   (b) a signed agreement defines custody/payments/execution/settlement,
   and (c) the owner approves enabling that product/country combination.
2. **Demo positioning is removed only when it stops being true** — per
   surface and per product, not in one global find-and-replace (see §11).
   Until a product is live through a verified partner, its pages keep honest
   "not yet available / information only" labelling.
3. **No fake data, ever.** No invented balances, holdings, returns, prices,
   rates, licences, addresses, partners, or client counts. Empty states stay
   empty until real partner data exists.
4. **Existing Neon data is preserved.** No delete/truncate/reset/replace; no
   schema-changing SQL or migration without an approved, reviewed migration
   plan; no waking suspended compute or charge-incurring queries without
   approval.
5. **No secrets in code, docs, or chat.** Provider keys live in the hosting
   platform's secret store / Secure Vault flow only.
6. **Milestone gates.** Work proceeds phase by phase (§10); the owner approves
   each phase — and separately approves any push, merge, deploy, spend, or
   external-account change — before the next begins.
7. **Execution is feature-gated off by default.** Every order path ships
   disabled and is switched on per product + country + partner only after
   the §2.1 checks pass.

## 3. Where we are today (baseline, verified 18–19 Dec 2026)

- **Stack:** Next.js 16, React 19, TypeScript 5, Neon PostgreSQL, Neon
  Managed Auth (`@neon/auth` pinned 0.8.2), `pg`, Zod. Repo
  `dahboss-001/monarchis-financial-starter-rebuilt`; work on branch
  `feat/m2-m8-local` (pushed as snapshot `b684817`; `main` untouched at
  `2305f43`).
- **Built and locally verified (104/104 tests, lint/typecheck/build clean):**
  public site (home, personal/business/investments catalogue + product
  detail, markets, pricing, help/FAQ, guides, glossary, calculators, tools,
  safety/readiness/trust pages), auth UI (signup/signin/reset via Neon Auth),
  client portal (overview, onboarding, accounts, payment-request records,
  activity timeline, export centre, notifications centre, verification
  checklist, support tickets, settings/sessions, browser-local goal planner /
  budget / reminders), admin (customers, KYC queue, payment requests,
  support, investments, audit, configuration + staff-permission model,
  reports), guarded APIs (validation, body limits, rate limits, same-origin
  checks, security headers/CSP, fail-closed production auth config).
- **Staging:** free Vercel staging
  (`monarchis-staging-dahboss-001s-projects.vercel.app`) serving the honest
  demo with dummy auth env, **no `DATABASE_URL`, no real Neon Auth** —
  sign-in/protected data non-functional by design; `/api/status` reports
  `mode:"demo"`, money movement unavailable, database not checked.
- **Not yet real (deliberately):** database schema existence/shape unverified
  (no query run, by rule); real balances/ledger; deposits/withdrawals/
  transfers/settlement; live investment purchase, holdings, returns; payment
  gateway; KYC document upload/storage; MFA; email/push notifications; live
  monitoring; verified public contact/complaints/security channels; admin
  roles beyond the `ADMIN_EMAILS` allowlist (staff model is target-state
  only); authenticated flows not live-verified against real Neon Auth/DB.
- **Known audit findings already fixed locally:** production cookie-secret
  fallback (now fail-closed), unguarded JSON, missing rate limits/headers,
  unpinned auth package, health endpoint waking the DB (now does not query).

The current build is therefore a **strong shell**: the account, dashboard,
admin, support, and transparency surfaces a real platform needs largely
exist. What remains is the regulated core — partners, custody, execution,
ledger/reconciliation, KYC/AML operations — plus production hardening.

## 4. Target architecture

```mermaid
flowchart TB
  subgraph Client
    WEB[Web app - Next.js<br/>public site + client portal + admin]
  end
  subgraph Monarchis["Monarchis platform (no customer funds held)"]
    AUTH[Identity & access<br/>Neon Auth + MFA + sessions]
    KYC[KYC/AML orchestration<br/>provider checks, case management]
    ELIG[Eligibility engine<br/>country x product x partner rules]
    CAT[Product catalogue<br/>partner-supplied, disclosure-linked]
    ORD[Order routing<br/>gated, idempotent, audited]
    PORT[Portfolio & reporting<br/>partner-fed positions, statements]
    LED[Shadow ledger / records<br/>mirror of partner truth, reconciled]
    SUP[Support, complaints, notifications]
    ADM[Admin & compliance console<br/>roles, approvals, audit]
    AUD[(Append-only audit log)]
  end
  subgraph Partners["Authorised partners (custody, payments, execution, settlement)"]
    P1[Stocks & ETFs broker/custodian]
    P2[Crypto exchange/custodian]
    P3[Real-estate platform/issuer]
    P4[Agriculture & commodities provider]
    P5[Managed-portfolio manager]
    PAY[Payment processor / banking partner]
    IDV[Identity verification provider]
  end
  WEB --> AUTH & KYC & ELIG & CAT & ORD & PORT & SUP
  ORD -->|only if eligibility + gate pass| P1 & P2 & P3 & P4 & P5
  PAY --> P1 & P2 & P3 & P4 & P5
  KYC --> IDV
  P1 & P2 & P3 & P4 & P5 -->|positions, fills, statements, webhooks| PORT & LED
  ADM --> AUD
  ORD & KYC & ELIG --> AUD
```

**Design principles**

- **Partner-adapter pattern.** Each asset class sits behind one internal
  adapter interface (`quote`, `placeOrder`, `cancelOrder`, `positions`,
  `statements`, `webhooks`) with a per-partner implementation. The portal,
  eligibility engine, and reporting never talk to a partner directly. Adding
  or replacing a partner = new adapter + catalogue entries, no UI rewrite.
- **Partner is source of truth for money.** Balances, holdings, fills, and
  cash live with the partner/custodian. Monarchis keeps a **shadow record**
  (orders, instructions, partner references, mirrored positions) for display,
  reporting, and reconciliation — clearly labelled as partner-held.
- **Everything gated, everything audited.** Order placement checks, in order:
  authenticated session → KYC approved → country eligibility → product gate
  on → partner healthy → limits/risk checks → idempotency key → partner call.
  Every step writes an audit event.
- **Fail closed.** Missing config, unverified partner, stale eligibility
  data, or reconciliation break ⇒ product shows unavailable; never a
  best-effort order.
- **Modular monolith first.** Keep the current Next.js + Neon shape; extract
  services only when load/partner count forces it. Background jobs
  (reconciliation, statement sync, notifications) run as scheduled workers
  with the same codebase and least-privilege DB roles.

## 5. The five asset classes

| Category | Partner type needed | Custody | Key regulatory checks before enabling |
|---|---|---|---|
| Stocks & ETFs | Licensed broker / introducing-broker arrangement + custodian | Partner/custodian, segregated client accounts | Broker licence scope (execution vs. advice vs. introduction), market access for Nigerian & each international residency, fractional-share rules, tax reporting |
| Crypto & digital assets | Licensed exchange / VASP + qualified custodian | Partner custodian; Monarchis never holds keys | VASP registration per jurisdiction, permitted assets, travel-rule/AML, custody segregation, stablecoin rules |
| Real estate | Regulated property-investment platform / issuer (e.g. fractional/SPV structures) | Issuer/SPV + trustee where applicable | Securities status of fractional interests, prospectus/offering documents, illiquidity & lock-in disclosure, valuation method |
| Agriculture & commodities | Regulated agri/commodity investment provider | Provider/warehouse or fund structure | Whether units are securities/collective investments, insurance of stored produce, seasonality/force-majeure terms, exit mechanics |
| Managed portfolios | Licensed discretionary manager / robo-adviser partner | Manager's custodian | Discretionary-management licence, suitability/appropriateness assessment, fee disclosure, model-portfolio governance |

Each row is an independent launch: one category going live in one country
implies nothing about the others. Real estate, agriculture, and managed
portfolios carry the heaviest disclosure burden (illiquidity, valuation,
suitability) and should launch after the simpler execution-only categories
unless a strong partner dictates otherwise.

## 6. Country & product controls (eligibility engine)

International architecture ≠ every product everywhere. The eligibility
engine is a rules table, evaluated server-side on every catalogue view,
product page, and order:

- **Inputs:** user's verified country of residence (from KYC, not IP alone),
  citizenship where relevant, account type (individual/business), KYC tier,
  partner coverage, product's permitted jurisdictions, sanctions/PEP status.
- **Outputs per product:** `available`, `information-only` (visible with
  "not available in your country" labelling — only where marketing rules
  allow), or `hidden`. Default is hidden/unavailable.
- **Rules are data, not code:** `product × country × partner → status,
  effective dates, disclosure version, limits`. Changes require compliance
  approval in admin (four-eyes) and are audit-logged with before/after.
- **Marketing controls:** public pages must not solicit residents of
  countries where the product cannot be offered; geo-aware copy and the
  existing honest-labelling system carry this until legal review signs off
  per-country wording.
- **Travel/relocation:** residence change triggers re-verification and
  product re-evaluation; existing holdings follow partner terms (hold,
  transfer, or orderly exit) — defined in partner agreements up front.

## 7. Money flows & custody

- **Funding:** user pays the **partner/payment processor** directly (bank
  transfer to partner client-money account, card via processor, etc.).
  Monarchis never receives, pools, or forwards customer money through its
  own accounts.
- **Orders:** Monarchis transmits the instruction; the partner executes and
  settles; confirmation/fill returns via API/webhook into the shadow record.
- **Withdrawals:** instructed in Monarchis, paid out by the partner to the
  user's verified bank account in their own name (third-party payouts
  blocked).
- **Fees:** every fee (Monarchis platform fee, partner commission, spreads,
  FX, custody, management) disclosed pre-trade in the order ticket and
  post-trade in statements; revenue-share/introducer fees disclosed where
  required.
- **Reconciliation:** daily (then intraday) match of shadow records vs.
  partner statements/positions/cash; breaks halt the affected product gate
  and page operations. No silent adjustments.
- **FX:** conversion by partner/processor at disclosed rates; Monarchis
  shows the rate and margin, never invents one.

## 8. Identity, KYC & AML

- Real accounts on Neon Auth (verified email, strong passwords) + **MFA**
  (TOTP at minimum) before any funding/order capability; session/device
  management already in the portal.
- **KYC via a verification provider** (document + liveness) with tiered
  limits; document storage with the provider or encrypted object storage —
  never email/chat, never the app database as blobs.
- Sanctions/PEP screening at onboarding and periodically; transaction
  monitoring rules (velocity, structuring, third-party funding) with a case
  queue in admin; suspicious-activity escalation path defined with counsel.
- Source-of-funds checks above thresholds; business accounts get KYB
  (registration, directors, beneficial owners).
- Data protection: Nigeria Data Protection Act + GDPR where international
  users require it; retention schedule, subject-access/erasure process,
  processor agreements with every partner/provider.

## 9. Transparency layer (already partly built — keep and extend)

- Per-product page: what it is, **who the authorised provider is** (legal
  name, regulator, licence reference — only once verified), custody
  arrangement, all fees, risks, documents (prospectus/KID/terms), exit terms.
- Order ticket: pre-trade disclosure + explicit risk acknowledgement,
  versioned; acknowledgement stored with the order.
- Portfolio: partner-fed positions/valuations with as-of timestamps and
  source labelling; performance shown only from real partner data, with
  mandated warnings; no projected/guaranteed returns anywhere.
- Statements & export: partner statements plus Monarchis activity export
  (export centre exists); tax documents where partners issue them.
- Complaints: verified channel, acknowledgement/response SLAs, escalation to
  partner and to the relevant regulator/ombudsman — replacing today's draft
  builder once a real channel exists.
- Status page graduates from static configuration to real partner/service
  status only when monitoring actually exists.

## 10. Phased roadmap (each phase = owner approval gate)

**Phase 0 — Foundations & verification (no live money)**
Verify Neon schema read-only under approval; approved additive migration
(owner/auth ids, idempotency, support replies, audit append-only, eligibility
+ partner + shadow-record tables); real Neon Auth staging smoke test; MFA;
admin roles enforced (replace allowlist-only); monitoring/alerting; backup/
restore drill; verified contact/complaints/security channels; legal review
of terms/privacy/risk copy. *Exit:* staging behaves like production with test
users; demo labelling still everywhere.

**Phase 1 — Partner selection & agreements**
Shortlist per category (starting with 1–2 categories, e.g. stocks/ETFs and
one of crypto/managed); verify authorisation + permitted activities per
launch jurisdiction (Nigeria first, then named international markets);
negotiate custody/payments/execution/settlement, fees, SLAs, data access,
exit/portability, complaint handling, marketing approvals. *Exit:* signed
agreement(s) + written compliance sign-off per product × country.

**Phase 2 — Integration in sandbox**
Partner adapter(s), catalogue sync, eligibility rules for launch countries,
order routing with gates **off**, webhook handling, shadow ledger,
reconciliation job, statement sync — all against partner sandbox/test money.
KYC provider integration; funding/withdrawal flows in test mode.
*Exit:* end-to-end test orders reconcile; failure modes (partner down,
webhook replay, partial fill) proven; pen-test/authorization test passed.

**Phase 3 — Controlled launch (first product × first country)**
Enable one gate for a small invited cohort; daily reconciliation and
compliance review; support/complaints live with SLAs; demo wording removed
**only** for the live product surfaces (§11). *Exit:* clean reconciliation
streak, no unresolved breaks, owner approves widening.

**Phase 4 — Expand categories & countries**
Repeat Phases 1–3 per category/country (crypto, real estate, agriculture,
managed portfolios; additional international markets). Each is its own gate;
nothing auto-enables.

**Phase 5 — Scale & maturity**
Intraday reconciliation, richer reporting/tax packs, business accounts,
API/partner diversification (second partner per category), independent
security audit, formal compliance function. Consider own licences only if
partner model limits growth — a separate legal project, not assumed here.

## 11. Production transition: retiring the demo positioning

Demo wording comes off **surface by surface, only when the replacement claim
is verified true**:

1. **Product level:** a category page drops "information only / demo" only
   when that product is live for the viewer's country through a verified
   partner with execution enabled. Other categories keep honest labelling.
2. **Platform level:** global "demonstration" banners, manifest label, share
   image, and `/api/status` `mode:"demo"` change only when at least the
   launch product is genuinely live and support/complaints channels are real.
3. **Claims checklist before any wording change:** partner legal name +
   regulator + licence verified in writing; custody description matches the
   agreement; fees/risks/documents published; KYC + funding + withdrawal
   proven end-to-end; reconciliation running; complaints channel staffed.
4. **Never claimed at any stage:** Monarchis holding client money, guaranteed
   returns, insurance/compensation-scheme cover that doesn't apply, licence
   status Monarchis itself doesn't hold. Partner authorisation is always
   attributed to the partner.
5. Existing staging stays clearly a staging/demo environment; production is
   a separate deployment with its own env, secrets, and approvals.

## 12. Security & operations

- Secrets in host secret store; rotation schedule; least-privilege DB roles;
  RLS/owner-scoping keyed to auth user id (not email strings).
- Rate limiting and abuse controls move from per-instance to shared store;
  WAF/bot controls at the edge; dependency + container scanning in CI
  (workflow exists locally; needs GitHub permission to land).
- Audit log append-only, tamper-evident, covering admin reads of customer
  data as well as writes; four-eyes approval for eligibility/gate/fee
  changes and manual adjustments.
- Incident response + partner-outage playbooks; status communication;
  backups with tested restores; RPO/RTO targets set before launch.
- Accessibility: manual screen-reader pass before public launch (known gap);
  no WCAG claim until verified.

## 13. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Partner not actually authorised for the activity/country | Independent licence verification with the regulator; legal opinion; gate stays off until documented |
| Marketing into restricted jurisdictions | Eligibility engine + geo-aware copy; legal review per country; default hidden |
| Customer money mishandling | Money never touches Monarchis accounts; partner client-money segregation confirmed in agreement |
| Reconciliation breaks / shadow-record drift | Daily reconciliation, gate auto-halt on break, partner as source of truth |
| Crypto volatility/custody failure | Licensed custodian, permitted-asset list, prominent risk disclosure, no leverage at launch |
| Illiquid real-estate/agri products mis-sold | Lock-in/exit disclosure, appropriateness checks, cooling-off where required |
| Managed-portfolio suitability failures | Partner-led suitability assessment; Monarchis collects data, manager decides |
| KYC/AML breach (sanctions, laundering) | Provider screening + monitoring, tiered limits, own-name funding only, escalation path |
| Data breach | MFA, least privilege, encryption, pen-test, incident plan, processor agreements |
| Partner insolvency/exit | Segregated custody, portability/exit clauses, second-partner plan per category |
| Scope creep launching all 5 × all countries at once | Phased gates; one product × one country first (§10) |
| Cost overrun (providers, legal, monitoring) | Free/low tiers first; each spend owner-approved; partner revenue-share before fixed fees where possible |

## 14. Decisions the owner will need to make (in order)

1. Approve Phase 0 scope: schema verification + migration plan + real-auth
   staging smoke test (and any Neon compute cost that implies).
2. Pick launch order of categories and the first international markets
   beyond Nigeria.
3. Approve partner shortlists, then agreements (legal review engaged).
4. Choose KYC, payments, monitoring, and notification providers (costs
   presented before commitment).
5. Approve production deployment, domain, and the §11 wording changes at
   each launch gate.
6. Staffing/compliance responsibility: who owns complaints, reconciliation
   breaks, and AML escalation day to day.

## 15. What this plan does not do

It does not select partners, assert any licence, set fees, or promise launch
dates. It does not authorise code, database, deployment, spending, or live
investment activity. The next step, on owner approval, is Phase 0
verification — or partner research (Phase 1 preparation) if the owner
prefers to see the partner landscape first.
