// MVP readiness aggregator. The MVP is the first controlled launch gate:
// one product category, Nigeria first, invited cohort, regulated activity
// through a verified licensed partner. It is NOT the final scope (five
// categories, Nigeria + international) and it is not launch-ready today:
// every launch gate is closed. This module only reports status; it can
// never enable a product, move money or approve a launch.
export type MvpStatus =
  | "built-local"
  | "blocked-owner"
  | "blocked-partner"
  | "blocked-legal"
  | "blocked-db"
  | "blocked-provider";

export interface MvpItem {
  id: string;
  area: string;
  title: string;
  status: MvpStatus;
  evidence: string;
  nextAction: string;
}

export const MVP_DEFINITION =
  "MVP = first controlled launch gate only: one product category in Nigeria for a small invited cohort, with custody, payments, execution and settlement performed by a verified licensed partner. Monarchis never holds customer funds. The five-category Nigeria + international platform remains the full direction; each further category and country is its own later gate.";

export const MVP_ITEMS: MvpItem[] = [
  { id: "public-site", area: "Customer", title: "Public site, disclosures, guides, tools, search", status: "built-local", evidence: "/platform, /disclosures, /guides, /tools", nextAction: "Legal review of copy before any live claim changes." },
  { id: "auth-ui", area: "Customer", title: "Auth UI, dashboard, support, export, activity", status: "built-local", evidence: "/dashboard, /dashboard/export, /dashboard/activity", nextAction: "Real Neon Auth staging smoke test (owner approval)." },
  { id: "eligibility", area: "Platform core", title: "Eligibility engine, fail-closed, empty rules", status: "built-local", evidence: "lib/platform.ts, /platform", nextAction: "Load real rules only from a signed partner agreement." },
  { id: "order-guards", area: "Platform core", title: "Order ticket, funding, recurring, closure guards", status: "built-local", evidence: "/order-ticket, /funding, /recurring, /closure", nextAction: "Connect a partner adapter in sandbox after agreement." },
  { id: "reporting", area: "Platform core", title: "Statements, corporate actions, tax residency, beneficiaries", status: "built-local", evidence: "/statements, /corporate-actions, /tax-residency, /beneficiaries", nextAction: "Partner-fed data only; no invented figures." },
  { id: "suitability", area: "Compliance", title: "Suitability self-check with hard caps", status: "built-local", evidence: "/suitability", nextAction: "Partner/legal-approved assessment for managed products." },
  { id: "partner-workflow", area: "Compliance", title: "Partner verification workflow, four-eyes, owner gate", status: "built-local", evidence: "/admin/partners, lib/partner-onboarding.ts", nextAction: "Verify a real partner's authorisation per jurisdiction." },
  { id: "launch-gates", area: "Compliance", title: "10-gate launch evaluator per product x country", status: "built-local", evidence: "/launch-gates (0 gates passed, 0 products open)", nextAction: "Owner enables a gate only when all 10 pass." },
  { id: "webhook-recon", area: "Platform core", title: "Partner webhook verification + reconciliation core", status: "built-local", evidence: "lib/partner-events.ts", nextAction: "Wire to a real partner sandbox; breaks halt orders." },
  { id: "admin", area: "Operations", title: "Admin queues, reports, staff-permission model", status: "built-local", evidence: "/admin, /admin/reports, /admin/configuration", nextAction: "Enforce staff roles in DB; MFA for admins." },
  { id: "data-rights", area: "Compliance", title: "Data-rights request rehearsal", status: "built-local", evidence: "/data-rights", nextAction: "Verified privacy channel + retention schedule (legal)." },
  { id: "business-kyb", area: "Compliance", title: "Business onboarding (KYB) rehearsal", status: "built-local", evidence: "/business-onboarding", nextAction: "KYB provider + partner acceptance rules." },
  { id: "fees", area: "Transparency", title: "Fees & total-cost disclosure preview", status: "built-local", evidence: "/fees", nextAction: "Publish only documented partner/Monarchis fees." },
  { id: "mvp-centre", area: "Operations", title: "MVP readiness centre + owner decision queue", status: "built-local", evidence: "/mvp, docs/MVP-AUDIT.md", nextAction: "Owner works the decision queue in order." },
  { id: "db-schema", area: "Data", title: "Neon schema verification + additive migration", status: "blocked-db", evidence: "Schema existence/shape unverified; no query run by rule", nextAction: "Owner approves read-only schema check, then reviewed migration." },
  { id: "real-auth", area: "Data", title: "Real Neon Auth + MFA staging smoke test", status: "blocked-db", evidence: "Dummy auth on staging; sign-in non-functional by design", nextAction: "Owner approves staging env + test users; add MFA." },
  { id: "partner-selection", area: "Partner", title: "First partner selection + signed agreement", status: "blocked-partner", evidence: "Shortlist researched; nobody contacted or verified", nextAction: "Owner approves outreach; verify licence with regulator." },
  { id: "custody-payments", area: "Partner", title: "Custody, client-money, payment rail, execution", status: "blocked-partner", evidence: "No partner, no account details published, no money movement", nextAction: "Partner agreement defines custody/payments/settlement." },
  { id: "kyc-aml", area: "Provider", title: "KYC/AML provider, sanctions/PEP screening, monitoring", status: "blocked-provider", evidence: "Checklists only; document upload not configured", nextAction: "Owner chooses provider; costs presented before commitment." },
  { id: "notifications", area: "Provider", title: "Email/push notifications + verified contact channels", status: "blocked-provider", evidence: "Draft builders only; placeholder channels labelled", nextAction: "Owner approves provider + verified complaints/security contacts." },
  { id: "monitoring-backup", area: "Operations", title: "Monitoring/alerting + backup/restore drill", status: "blocked-provider", evidence: "Proposals written; neither enabled or verified", nextAction: "Owner approves vendor/tier and drill window." },
  { id: "legal", area: "Legal", title: "Legal review: terms, privacy, risk, disclosures, marketing", status: "blocked-legal", evidence: "All legal/disclosure copy is draft, not cleared, not an offer", nextAction: "Engage qualified counsel for Nigeria + launch markets." },
  { id: "complaints-sla", area: "Legal", title: "Complaints channel, SLAs, regulator escalation", status: "blocked-legal", evidence: "Draft builder is not a submission", nextAction: "Staffed channel + escalation path agreed with partner/counsel." },
  { id: "launch-choice", area: "Owner", title: "Choose first category + first international markets", status: "blocked-owner", evidence: "Recommendation: stocks/ETFs first, Nigeria first", nextAction: "Owner decision; nothing auto-enables." },
  { id: "push-deploy", area: "Owner", title: "Push, staging deploy, production domain", status: "blocked-owner", evidence: "Local commits only in this pass; staging is demo-labelled", nextAction: "Explicit owner approval per push/deploy." },
  { id: "compliance-owner", area: "Owner", title: "Named owner for complaints, reconciliation breaks, AML", status: "blocked-owner", evidence: "No compliance staffing recorded", nextAction: "Owner names responsible people before launch gate." },
];

export const MVP_OWNER_DECISIONS = [
  "Approve Phase 0: read-only Neon schema verification, then a reviewed additive migration plan (any compute cost stated first).",
  "Choose the first MVP category (recommended: stocks & ETFs) and confirm Nigeria-first, invited cohort.",
  "Approve partner outreach to the shortlist — outreach only, no agreement or spend implied.",
  "Approve legal review engagement for terms/privacy/risk/disclosures and partner agreement.",
  "Choose KYC/AML, payments, notifications and monitoring providers (free/low tiers first, costs before commitment).",
  "Name who owns complaints, reconciliation breaks and AML escalation day to day.",
  "Approve push + staging deploy of the local MVP build, separately from any production deploy.",
] as const;

export function evaluateMvp() {
  const built = MVP_ITEMS.filter((i) => i.status === "built-local");
  const blocked = MVP_ITEMS.filter((i) => i.status !== "built-local");
  const byStatus = (s: MvpStatus) => MVP_ITEMS.filter((i) => i.status === s).length;
  return {
    definition: MVP_DEFINITION,
    total: MVP_ITEMS.length,
    builtLocal: built.length,
    blocked: blocked.length,
    builtPercent: Math.round((built.length / MVP_ITEMS.length) * 100),
    // Hard rule: local completeness can never make this launch-ready.
    launchReady: false as const,
    gatesPassed: 0,
    productsOpen: 0,
    counts: {
      builtLocal: byStatus("built-local"),
      blockedOwner: byStatus("blocked-owner"),
      blockedPartner: byStatus("blocked-partner"),
      blockedLegal: byStatus("blocked-legal"),
      blockedDb: byStatus("blocked-db"),
      blockedProvider: byStatus("blocked-provider"),
    },
    items: MVP_ITEMS,
    ownerDecisions: MVP_OWNER_DECISIONS,
    notice:
      "Not launch-ready. Local build completeness is not authorisation: 0 launch gates have passed and 0 products are open. No deposits, orders or live investments are enabled, and Monarchis holds no customer funds.",
  };
}
