// Monarchis agricultural investment platform core (master directive, local).
// Fail-closed by design: no project, plan, wallet, provider or partner is
// configured, so nothing here can publish an offer, accept money, credit a
// deposit, or distribute returns. Guards exist so that when authentic
// projects, licensed partners and legal clearance arrive, the same code
// enforces evidence before any surface opens. No farm, asset, return,
// testimonial, licence or performance figure is invented in this module.

export const AGRI_NOTICE =
  "Agricultural investment is not open. No project is published, no plan is on sale, no deposit (fiat or crypto) is accepted, and no return is promised. Capital would be at risk, including possible loss of principal and delayed or zero distributions.";

export const AGRI_CATEGORIES = [
  ["crop-production", "Crop production", "Seasonal and perennial crops; yield, weather, pest and price risk."],
  ["commercial-farming", "Commercial farming", "Scaled farm operations; input-cost, labour and offtake risk."],
  ["livestock", "Livestock operations", "Animal rearing; disease, feed-cost and mortality risk."],
  ["poultry", "Poultry farming", "Broiler/layer operations; feed, disease and price risk."],
  ["aquaculture", "Aquaculture", "Fish/shrimp production; water quality, disease and feed risk."],
  ["processing", "Agricultural processing", "Milling, drying, packaging; throughput and margin risk."],
  ["supply-chain", "Agricultural supply chains", "Aggregation and logistics; spoilage and counterparty risk."],
  ["storage-distribution", "Storage & distribution", "Warehousing/cold chain; utilisation and spoilage risk."],
] as const;
export type AgriCategory = (typeof AGRI_CATEGORIES)[number][0];

// A project may only publish with every evidence field present and verified.
// The shipped catalogue is empty: no authentic project has been supplied.
export interface AgriProject {
  id: string; name: string; category: AgriCategory; description: string;
  location: string; operatingCompany: string; objectives: string;
  minimumUsd: number; durationMonths: number; fundingTargetUsd: number;
  fundedUsd: number; assumptions: string; risks: string;
  distributionMethod: string; documents: string[]; photos: string[];
  videos: string[]; status: "draft" | "published" | "suspended" | "archived";
  evidenceVerified: boolean; legalCleared: boolean; partnerVerified: boolean;
}
export const AGRI_PROJECTS: AgriProject[] = [];

export function projectPublishBlockers(p: Partial<AgriProject>): string[] {
  const b: string[] = [];
  const req: Array<[keyof AgriProject, string]> = [
    ["name", "project name"], ["description", "description"], ["location", "location"],
    ["operatingCompany", "operating company"], ["objectives", "investment objectives"],
    ["assumptions", "financial assumptions"], ["risks", "risk factors"],
    ["distributionMethod", "distribution methodology"],
  ];
  for (const [k, label] of req) if (!String(p[k] ?? "").trim()) b.push(`Missing ${label}.`);
  if (!AGRI_CATEGORIES.some(([id]) => id === p.category)) b.push("Unknown agricultural category.");
  if (!(Number(p.minimumUsd) > 0)) b.push("Minimum investment not set.");
  if (!(Number(p.durationMonths) > 0)) b.push("Duration not set.");
  if (!(Number(p.fundingTargetUsd) > 0)) b.push("Funding target not set.");
  if (Number(p.fundedUsd) < 0 || Number(p.fundedUsd) > Number(p.fundingTargetUsd))
    b.push("Funding progress is inconsistent with the target.");
  if (!p.documents?.length) b.push("No supporting documentation attached.");
  if (!p.photos?.length) b.push("No authentic project photographs attached.");
  if (!p.evidenceVerified) b.push("Project evidence not independently verified.");
  if (!p.legalCleared) b.push("Legal/regulatory clearance not recorded.");
  if (!p.partnerVerified) b.push("No verified licensed partner/custodian for this project.");
  return b;
}
export function canPublishProject(p: Partial<AgriProject>): boolean {
  return projectPublishBlockers(p).length === 0;
}

// ---- Investment plans: configurable, never guaranteed ----
export const PROPOSED_MINIMUM_USD = 100; // proposed only, not an offer
export interface AgriPlan {
  id: string; name: string; minimumUsd: number; maximumUsd: number | null;
  durationMonths: number; returnMethodology: string;
  distributionFrequency: "monthly" | "quarterly" | "seasonal" | "at-maturity";
  fees: string; projectIds: string[]; riskClass: "lower" | "moderate" | "higher" | "speculative";
  available: boolean; guaranteedReturnPercent: number | null;
}
export const AGRI_PLANS: AgriPlan[] = [];
export function planBlockers(plan: Partial<AgriPlan>): string[] {
  const b: string[] = [];
  if (!String(plan.name ?? "").trim()) b.push("Plan name missing.");
  if (!(Number(plan.minimumUsd) > 0)) b.push("Minimum investment not set.");
  if (plan.maximumUsd != null && Number(plan.maximumUsd) < Number(plan.minimumUsd))
    b.push("Maximum is below the minimum.");
  if (!(Number(plan.durationMonths) > 0)) b.push("Duration not set.");
  if (!String(plan.returnMethodology ?? "").trim())
    b.push("Return methodology missing — distributions may only come from actual project performance and approved contractual obligations.");
  if (plan.guaranteedReturnPercent != null)
    b.push("Guaranteed-return plans are refused without independently substantiated, legally approved grounds.");
  if (!plan.projectIds?.length) b.push("No verified project allocation.");
  if (!String(plan.fees ?? "").trim()) b.push("Fees not documented.");
  if (!plan.available) b.push("Plan is not available (no verified partner/legal clearance).");
  return b;
}
/** Distribution arithmetic: only from a realised, approved distributable
 *  amount. Returns null when there is nothing real to distribute. */
export function distributionShare(investedUsd: number, totalInvestedUsd: number, distributableUsd: number): number | null {
  if (!(investedUsd > 0) || !(totalInvestedUsd >= investedUsd) || !(distributableUsd > 0)) return null;
  return Math.floor((investedUsd / totalInvestedUsd) * distributableUsd * 100) / 100;
}

// ---- Crypto payment architecture: configured off, fail-closed ----
export const CRYPTO_ASSETS = [
  { symbol: "USDT", networks: ["ethereum", "tron", "bsc"], confirmations: 12 },
  { symbol: "USDC", networks: ["ethereum", "base", "solana"], confirmations: 12 },
  { symbol: "BTC", networks: ["bitcoin"], confirmations: 3 },
  { symbol: "ETH", networks: ["ethereum", "base"], confirmations: 12 },
] as const;
export const CRYPTO_ENABLED = false;
export const CRYPTO_PROVIDER: string | null = null; // no provider/wallet configured

export function validTxHash(network: string, hash: string): boolean {
  const h = hash.trim();
  if (network === "bitcoin") return /^[0-9a-fA-F]{64}$/.test(h);
  if (network === "solana") return /^[1-9A-HJ-NP-Za-km-z]{64,88}$/.test(h);
  if (["ethereum", "bsc", "base"].includes(network)) return /^0x[0-9a-fA-F]{64}$/.test(h);
  if (network === "tron") return /^[0-9a-fA-F]{64}$/.test(h);
  return false;
}
export interface DepositIntent {
  symbol: string; network: string; amountUsd: number; txHash?: string;
  confirmations?: number; evidence: "onchain" | "screenshot" | "none";
  reference?: string; seenReferences?: string[]; kycApproved?: boolean;
}
export function evaluateCryptoDeposit(d: DepositIntent) {
  const blockers: string[] = [], warnings: string[] = [];
  const asset = CRYPTO_ASSETS.find((a) => a.symbol === d.symbol);
  if (!CRYPTO_ENABLED || !CRYPTO_PROVIDER)
    blockers.push("Crypto deposits are disabled: no licensed provider, wallet or custody arrangement is configured. Do not send crypto to any address claiming to be Monarchis.");
  if (!asset) blockers.push("Unsupported asset.");
  else if (!(asset.networks as readonly string[]).includes(d.network))
    blockers.push(`Network ${d.network} is not configured for ${d.symbol}; wrong-network transfers can be lost permanently.`);
  if (!(d.amountUsd > 0)) blockers.push("Amount must be positive.");
  if (!d.kycApproved) blockers.push("KYC not approved.");
  if (d.evidence === "screenshot")
    blockers.push("A screenshot never credits an account; on-chain verification is required.");
  if (d.txHash && asset && !validTxHash(d.network, d.txHash))
    blockers.push("Transaction hash format is invalid for this network.");
  if (asset && (d.confirmations ?? 0) < asset.confirmations)
    warnings.push(`Awaiting confirmations: ${d.confirmations ?? 0}/${asset.confirmations} required before any credit.`);
  if (d.reference && d.seenReferences?.includes(d.reference))
    blockers.push("Duplicate payment reference — idempotency protection refuses a second credit.");
  warnings.push("Crypto is volatile and transfers are generally irreversible; network fees apply and are reported separately.");
  return { status: "blocked" as const, creditable: false, blockers, warnings,
    summary: ["No wallet address is published and no private key exists in this codebase.",
      "A real deposit would need a unique reference, provider-issued address, on-chain hash verification, confirmation tracking and reconciliation before any ledger credit."] };
}
export function evaluateCryptoWithdrawal(w: { symbol: string; network: string; amountUsd: number; verifiedBalanceUsd: number; ownWallet: boolean; twoFactor: boolean; adminApproved: boolean }) {
  const blockers: string[] = [];
  if (!CRYPTO_ENABLED || !CRYPTO_PROVIDER) blockers.push("Crypto withdrawals are disabled: no provider/custody configured.");
  if (!(w.amountUsd > 0)) blockers.push("Amount must be positive.");
  if (w.amountUsd > w.verifiedBalanceUsd) blockers.push("Amount exceeds the verified balance.");
  if (!w.ownWallet) blockers.push("Withdrawals only to a wallet verified as your own.");
  if (!w.twoFactor) blockers.push("Two-factor authentication required.");
  if (!w.adminApproved) blockers.push("Withdrawal requires recorded admin approval (four-eyes for large amounts).");
  return { status: "blocked" as const, blockers };
}

// ---- Immutable double-entry ledger validation (no DB touched) ----
export interface LedgerEntry { account: string; debitUsd: number; creditUsd: number }
export function validateLedger(entries: LedgerEntry[]): { ok: boolean; problems: string[] } {
  const problems: string[] = [];
  if (entries.length < 2) problems.push("A journal needs at least two entries.");
  let debit = 0, credit = 0;
  for (const e of entries) {
    if (!e.account.trim()) problems.push("Entry without an account.");
    if (e.debitUsd < 0 || e.creditUsd < 0) problems.push("Negative amounts are refused; use the opposite side.");
    if (e.debitUsd > 0 && e.creditUsd > 0) problems.push("An entry cannot be both debit and credit.");
    debit += e.debitUsd; credit += e.creditUsd;
  }
  if (Math.round((debit - credit) * 100) !== 0) problems.push(`Journal does not balance: debits ${debit} vs credits ${credit}.`);
  return { ok: problems.length === 0, problems };
}

// ---- Media & testimonials: authenticity guards ----
export function mediaBlockers(m: { kind: "photo" | "video"; origin: "authentic" | "licensed-stock" | "unknown"; labelledIllustrative: boolean; consentRecorded: boolean }): string[] {
  const b: string[] = [];
  if (m.origin === "unknown") b.push("Media origin unknown — cannot publish as company media.");
  if (m.origin === "licensed-stock" && !m.labelledIllustrative)
    b.push("Licensed stock must be labelled illustrative, never presented as Monarchis operations.");
  if (m.origin === "authentic" && !m.consentRecorded)
    b.push("Consent/rights for people and locations must be recorded.");
  return b;
}
export function testimonialBlockers(t: { verifiedCustomer: boolean; consent: boolean; moderated: boolean; claimsReturns: boolean }): string[] {
  const b: string[] = [];
  if (!t.verifiedCustomer) b.push("Only verified customers may be published.");
  if (!t.consent) b.push("Written consent required.");
  if (!t.moderated) b.push("Moderation required before display.");
  if (t.claimsReturns) b.push("Return claims in testimonials are refused unless substantiated and legally cleared.");
  return b;
}
export const TESTIMONIALS: never[] = [];
export const MEDIA_GALLERY: never[] = [];

// ---- Admin modules & feature classification (directive §9/§17) ----
export const ADMIN_MODULES = [
  ["Dashboard", "Investor/investment/deposit/withdrawal counts from real records only; reconciliation status."],
  ["Investor management", "Search, KYC review, suspension, support, activity — allowlist-enforced today."],
  ["Investment management", "Plans/projects/allocations/distributions — publish guards fail-closed until verified."],
  ["Financial management", "Deposit reconciliation, withdrawals, ledger, fees, audit trail — money movement disabled."],
  ["Content management", "Pages, galleries, news, FAQ, legal docs — authentic media only."],
  ["Staff management", "Roles/permissions model exists; enforcement beyond admin allowlist awaits DB schema."],
  ["Security management", "Audit log, session revocation, login history — MFA awaits provider."],
] as const;

export type Classification = "implemented-tested" | "awaiting-credentials" | "awaiting-provider" | "awaiting-legal" | "blocked";
export const FEATURE_CLASSIFICATION: Array<[string, Classification, string]> = [
  ["Public website (all directive pages)", "implemented-tested", "Static, honest not-open labelling."],
  ["Agricultural categories/project model + publish guards", "implemented-tested", "Catalogue empty until authentic verified projects supplied."],
  ["Investment plan model + distribution arithmetic", "implemented-tested", "No plan on sale; guaranteed returns refused."],
  ["Crypto deposit/withdrawal guards + hash validation", "implemented-tested", "Architecture only; provider/wallets not configured."],
  ["Crypto live settlement", "awaiting-provider", "Licensed VASP/custodian + legal clearance required."],
  ["Investor dashboard/records/export", "implemented-tested", "Real records only; balances unavailable until ledger/partner."],
  ["Auth (register/login/reset/sessions)", "awaiting-credentials", "Neon Auth UI built; real-project smoke not approved/run."],
  ["Two-factor authentication", "awaiting-provider", "Provider/config decision needed."],
  ["KYC/AML verification", "awaiting-provider", "KYC/AML + sanctions/PEP provider needed."],
  ["Admin panel + RBAC model", "implemented-tested", "Allowlist enforced; staff schema awaits DB approval."],
  ["Double-entry ledger validation", "implemented-tested", "Persistence awaits approved schema migration."],
  ["Database migrations/backups", "blocked", "Owner approval for read-only schema check required; DB untouched."],
  ["Notifications/email", "awaiting-credentials", "Provider + sending authorisation needed."],
  ["Testimonials/media galleries", "implemented-tested", "Empty; authenticity/consent guards enforced."],
  ["Legal/regulatory clearance (SEC Nigeria etc.)", "awaiting-legal", "No authorisation claimed; review required before accepting funds."],
  ["Public launch / accepting investment", "blocked", "Owner + legal + partner gates all closed."],
];
