// Monarchis real-platform foundation (Phase 0/2 groundwork).
// Licensed-partner model: Monarchis never holds customer funds or keys.
// Everything here is fail-closed: no partner is configured, no product is
// available, and order execution is disabled until a partner's authorisation
// is verified per jurisdiction and the owner enables that product x country.

export const ASSET_CATEGORIES = [
  "stocks-etfs", "crypto", "real-estate", "agriculture-commodities", "managed-portfolios",
] as const;
export type AssetCategory = (typeof ASSET_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<AssetCategory, string> = {
  "stocks-etfs": "Stocks & ETFs",
  crypto: "Crypto & digital assets",
  "real-estate": "Real estate",
  "agriculture-commodities": "Agriculture & commodities",
  "managed-portfolios": "Managed portfolios",
};

export type PartnerStatus = "not-configured" | "in-review" | "verified" | "suspended";
export type PartnerRecord = {
  id: string; category: AssetCategory; legalName: string | null;
  regulator: string | null; licenceReference: string | null;
  status: PartnerStatus; custody: string;
};

// No partner is configured or claimed. Entries exist so the catalogue and
// eligibility engine have a real shape to evaluate against.
export const PARTNERS: PartnerRecord[] = ASSET_CATEGORIES.map((category) => ({
  id: `partner-${category}`, category, legalName: null, regulator: null,
  licenceReference: null, status: "not-configured",
  custody: "Customer money/assets would be held by the authorised partner/custodian, never by Monarchis.",
}));

export type CatalogueProduct = {
  id: string; category: AssetCategory; name: string; summary: string;
  partnerId: string; disclosureVersion: string; risks: string;
  status: "unavailable" | "information-only" | "available";
};

export const CATALOGUE: CatalogueProduct[] = [
  { id: "stocks-etfs-core", category: "stocks-etfs", name: "Stocks & ETFs (partner broker)", summary: "Listed shares and ETFs executed and custodied by a licensed broker partner.", partnerId: "partner-stocks-etfs", disclosureVersion: "draft-0", risks: "Capital at risk; prices fall as well as rise.", status: "unavailable" },
  { id: "crypto-core", category: "crypto", name: "Crypto & digital assets (partner VASP)", summary: "Permitted digital assets held with a licensed exchange/custodian partner; Monarchis never holds keys.", partnerId: "partner-crypto", disclosureVersion: "draft-0", risks: "Highly volatile; you may lose all capital.", status: "unavailable" },
  { id: "real-estate-core", category: "real-estate", name: "Real estate (partner issuer)", summary: "Property investments through a regulated issuer/SPV partner.", partnerId: "partner-real-estate", disclosureVersion: "draft-0", risks: "Illiquid; valuations are estimates; exit may be restricted.", status: "unavailable" },
  { id: "agriculture-core", category: "agriculture-commodities", name: "Agriculture & commodities (partner provider)", summary: "Agriculture/commodity exposure through a regulated provider partner.", partnerId: "partner-agriculture-commodities", disclosureVersion: "draft-0", risks: "Seasonal and market risk; exit terms may be restricted.", status: "unavailable" },
  { id: "managed-core", category: "managed-portfolios", name: "Managed portfolios (partner manager)", summary: "Discretionary portfolios run by a licensed manager partner after suitability assessment.", partnerId: "partner-managed-portfolios", disclosureVersion: "draft-0", risks: "Capital at risk; suitability assessment required.", status: "unavailable" },
];

// ---- Partner adapter interface (per ARCHITECTURE-PLAN §4) ----
export type Quote = { productId: string; price: string; currency: string; asOf: string; source: string };
export type PartnerOrderResult = { partnerReference: string; status: string };
export type PartnerPosition = { productId: string; quantity: string; currency: string; asOf: string };
export interface PartnerAdapter {
  readonly partnerId: string; readonly category: AssetCategory;
  health(): Promise<{ ok: boolean; detail: string }>;
  quote(productId: string): Promise<Quote>;
  placeOrder(input: { productId: string; side: "buy" | "sell"; amount: string; currency: string; idempotencyKey: string }): Promise<PartnerOrderResult>;
  cancelOrder(partnerReference: string): Promise<PartnerOrderResult>;
  positions(accountRef: string): Promise<PartnerPosition[]>;
  statements(accountRef: string): Promise<Array<{ id: string; period: string; url: string }>>;
  handleWebhook(payload: unknown, signature: string | null): Promise<{ accepted: boolean }>;
}
export class PartnerUnavailableError extends Error {}
/** Default adapter: every operation fails closed until a real partner exists. */
export class UnavailablePartnerAdapter implements PartnerAdapter {
  readonly partnerId: string; readonly category: AssetCategory;
  constructor(partnerId: string, category: AssetCategory) { this.partnerId = partnerId; this.category = category; }
  private fail(): never { throw new PartnerUnavailableError(`No verified partner is configured for ${CATEGORY_LABELS[this.category]}; this operation is unavailable.`); }
  async health() { return { ok: false, detail: "No verified partner configured." }; }
  async quote(): Promise<Quote> { return this.fail(); }
  async placeOrder(): Promise<PartnerOrderResult> { return this.fail(); }
  async cancelOrder(): Promise<PartnerOrderResult> { return this.fail(); }
  async positions(): Promise<PartnerPosition[]> { return this.fail(); }
  async statements(): Promise<Array<{ id: string; period: string; url: string }>> { return this.fail(); }
  async handleWebhook() { return { accepted: false }; }
}
export function adapterFor(category: AssetCategory): PartnerAdapter {
  return new UnavailablePartnerAdapter(`partner-${category}`, category);
}

// ---- Eligibility engine (fail-closed) ----
export type EligibilityRule = {
  productId: string; country: string; partnerId: string;
  status: "enabled" | "information-only" | "disabled";
  effectiveFrom: string; effectiveTo: string | null; disclosureVersion: string;
};
// No rules are enabled: nothing is legally cleared for any country yet.
export const ELIGIBILITY_RULES: EligibilityRule[] = [];

export type KycStatus = "not-started" | "submitted" | "under-review" | "approved" | "rejected" | "expired";
export type EligibilityInput = {
  product: CatalogueProduct; partner: PartnerRecord | undefined;
  country: string | null; kycStatus: KycStatus;
  rules?: EligibilityRule[]; now?: Date;
};
export type EligibilityResult = { outcome: "available" | "information-only" | "unavailable"; reasons: string[] };

export function evaluateEligibility(input: EligibilityInput): EligibilityResult {
  const reasons: string[] = [];
  const now = input.now ?? new Date();
  if (!input.partner || input.partner.status !== "verified" || !input.partner.legalName || !input.partner.licenceReference)
    reasons.push("No verified authorised partner is configured for this category.");
  if (input.product.status !== "available") reasons.push("This product is not enabled.");
  if (!input.country || !/^[A-Z]{2}$/.test(input.country)) reasons.push("Verified country of residence is required.");
  if (input.kycStatus !== "approved") reasons.push("Identity verification (KYC) must be approved first.");
  const rule = (input.rules ?? ELIGIBILITY_RULES).find((r) =>
    r.productId === input.product.id && r.country === input.country && r.partnerId === input.product.partnerId);
  if (!rule || rule.status !== "enabled") reasons.push("This product is not cleared for your country.");
  else {
    if (new Date(rule.effectiveFrom) > now) reasons.push("This product is not yet effective in your country.");
    if (rule.effectiveTo && new Date(rule.effectiveTo) < now) reasons.push("Availability in your country has ended.");
    if (rule.disclosureVersion !== input.product.disclosureVersion) reasons.push("Current disclosures are not cleared for your country.");
  }
  return reasons.length ? { outcome: "unavailable", reasons } : { outcome: "available", reasons: [] };
}

// ---- KYC workflow ----
const KYC_TRANSITIONS: Record<KycStatus, KycStatus[]> = {
  "not-started": ["submitted"], submitted: ["under-review", "rejected"],
  "under-review": ["approved", "rejected"], approved: ["expired"],
  rejected: ["submitted"], expired: ["submitted"],
};
export function canTransitionKyc(from: KycStatus, to: KycStatus): boolean {
  return KYC_TRANSITIONS[from]?.includes(to) ?? false;
}
export function transitionKyc(from: KycStatus, to: KycStatus): KycStatus {
  if (!canTransitionKyc(from, to)) throw new Error(`KYC cannot move from ${from} to ${to}.`);
  return to;
}

// ---- Order intent (gated; never executes) ----
export const EXECUTION_ENABLED = false;
export type OrderIntent = {
  id: string; productId: string; side: "buy" | "sell"; amount: string; currency: string;
  status: "blocked" | "draft"; reasons: string[]; idempotencyKey: string; createdAt: string;
};
export function createOrderIntent(input: {
  product: CatalogueProduct; partner: PartnerRecord | undefined; country: string | null;
  kycStatus: KycStatus; side: "buy" | "sell"; amount: string; currency: string;
  idempotencyKey: string; rules?: EligibilityRule[]; now?: Date;
}): OrderIntent {
  const reasons = [...evaluateEligibility(input).reasons];
  if (!/^\d+(\.\d{1,2})?$/.test(input.amount) || Number(input.amount) <= 0) reasons.push("Enter a valid amount above 0.");
  if (!/^[A-Z]{3}$/.test(input.currency)) reasons.push("Currency must be a 3-letter code.");
  if (!input.idempotencyKey || input.idempotencyKey.length < 8) reasons.push("A valid idempotency key is required.");
  if (!EXECUTION_ENABLED) reasons.push("Order execution is disabled until a verified partner launch is approved.");
  return {
    id: `intent-${input.idempotencyKey}`, productId: input.product.id, side: input.side,
    amount: input.amount, currency: input.currency,
    status: reasons.length ? "blocked" : "draft", reasons,
    idempotencyKey: input.idempotencyKey, createdAt: (input.now ?? new Date()).toISOString(),
  };
}

// ---- Portfolio / transactions (honest empty structures) ----
export type Holding = { productId: string; category: AssetCategory; quantity: string; currency: string; partnerId: string; asOf: string };
export type TransactionRecord = { id: string; productId: string; kind: "buy" | "sell" | "fee" | "income"; amount: string; currency: string; partnerReference: string; createdAt: string };
export function portfolioSummary(holdings: Holding[]) {
  return {
    holdings, count: holdings.length,
    notice: holdings.length === 0
      ? "No verified holdings. Positions appear only from an authorised partner's records; Monarchis holds no customer assets."
      : "Holdings are held by the authorised partner/custodian and shown from partner records.",
  };
}

// ---- Append-only audit log model (hash-chained) ----
export type AuditEvent = { seq: number; actor: string; action: string; detail: string; createdAt: string; prevHash: string; hash: string };
function checksum(text: string): string {
  let h = 5381; for (let i = 0; i < text.length; i++) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0;
  return h.toString(16).padStart(8, "0");
}
export function appendAuditEvent(log: AuditEvent[], input: { actor: string; action: string; detail: string; now?: Date }): AuditEvent[] {
  if (!input.actor.trim() || !input.action.trim()) throw new Error("Audit actor and action are required.");
  const prev = log[log.length - 1];
  const base = { seq: log.length + 1, actor: input.actor, action: input.action, detail: input.detail,
    createdAt: (input.now ?? new Date()).toISOString(), prevHash: prev ? prev.hash : "genesis" };
  return [...log, { ...base, hash: checksum(JSON.stringify(base)) }];
}
export function verifyAuditChain(log: AuditEvent[]): boolean {
  return log.every((e, i) => e.seq === i + 1 && e.prevHash === (i ? log[i - 1].hash : "genesis")
    && e.hash === checksum(JSON.stringify({ seq: e.seq, actor: e.actor, action: e.action, detail: e.detail, createdAt: e.createdAt, prevHash: e.prevHash })));
}

export const PLATFORM_NOTICE =
  "Monarchis is being built as a licensed-partner platform. No partner is verified yet, no product is available, and no money can be deposited or invested here today. Monarchis does not hold customer funds and is not itself licensed to provide investment services.";
