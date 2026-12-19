# Monarchis Financial — MVP audit (19 Dec 2026, local only)

**Verdict: local MVP shell complete; Not launch-ready.** 0 launch gates
passed, 0 products open, no deposits/orders/live investment, Monarchis
holds no customer funds. Nothing in this audit authorises push, deploy,
spend, database access, partner outreach or live money.

## MVP definition
First controlled launch gate only: **one product category, Nigeria first,
small invited cohort**, custody/payments/execution/settlement by a
verified licensed partner. Full direction remains five categories
(stocks/ETFs, crypto, real estate, agriculture/commodities, managed
portfolios) for Nigeria + international — each later category/country is
its own gate. Recommended first category: stocks & ETFs (simplest
execution-only disclosure burden); owner decides.

## Gap audit
Source of truth in code: `lib/mvp.ts` (`MVP_ITEMS`), rendered at `/mvp`.

### Built locally and tested
Public site/disclosures/guides/tools/search; auth UI + dashboard/support/
export/activity; fail-closed eligibility + order/funding/recurring/closure
guards; statements/corporate-actions/tax-residency/beneficiaries;
suitability with hard caps; partner verification workflow (four-eyes +
owner gate); 10-gate launch evaluator; partner webhook verification +
reconciliation core; admin queues/reports/staff-permission model;
**new in this pass:** MVP readiness centre (`/mvp`), data-rights rehearsal
(`/data-rights`), business KYB rehearsal (`/business-onboarding`),
fees/total-cost disclosure preview (`/fees`, real lines "not cleared",
hypothetical arithmetic only from visitor-typed rates).

### Blocked — owner decision
First category + first international markets; compliance/complaints/
reconciliation/AML named owners; push/staging/production approvals.

### Blocked — partner
Partner selection, licence verification per jurisdiction, signed
agreement, custody/client-money/payment rail/execution/settlement,
partner sandbox integration, documented fees.

### Blocked — legal
Terms/privacy/risk/disclosure/marketing review; complaints channel +
SLAs + regulator escalation; retention schedule + partner data map;
data-protection lead/channel.

### Blocked — database/auth
Read-only Neon schema verification, reviewed additive migration, real
Neon Auth staging smoke test, MFA, enforced staff roles. No query was run
and no compute woken for this audit.

### Blocked — provider
KYC/AML + sanctions/PEP + transaction monitoring; KYB provider;
email/push + verified contact channels; monitoring/alerting;
backup/restore drill.

## Owner decision queue (in order)
1. Approve Phase 0: read-only Neon schema verification, then reviewed
   additive migration plan (compute cost stated first).
2. Choose first MVP category (recommended stocks & ETFs), Nigeria-first
   invited cohort.
3. Approve partner outreach to the shortlist (outreach only).
4. Approve legal review engagement.
5. Choose KYC/AML, payments, notifications, monitoring providers
   (free/low tiers first, costs before commitment).
6. Name complaints / reconciliation-break / AML owners.
7. Approve push + staging deploy separately from production.

## What "MVP done" will mean
One gate green end-to-end in partner sandbox, then invited cohort:
verified partner + signed agreement, cleared disclosures/fees, KYC/AML
live, own-name funding/withdrawal proven, orders reconciled daily,
complaints staffed, demo wording removed only for that live surface.
Until then every surface keeps honest not-available labelling.
