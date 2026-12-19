// Pre-trade order ticket centre. A ticket preview can never become an
// order today: execution is disabled, no partner is verified, disclosures
// are draft and no product x country gate is open. The checks here are the
// real pre-trade guards a launch would run — eligibility, disclosure
// acknowledgement version, suitability band, concentration limits and
// holdings for sells — evaluated fail-closed, in the browser, storing
// and sending nothing.
// @ts-expect-error -- .ts extension required for direct node:test imports
import { CATALOGUE, PARTNERS, CATEGORY_LABELS, createOrderIntent, type KycStatus } from "./platform.ts";

export const TICKET_ACKNOWLEDGEMENTS = [
  ["capital-risk", "I understand capital is at risk and I could lose some or all of this money."],
  ["no-guarantee", "I understand no return is guaranteed or promised by Monarchis or any partner."],
  ["fees-unknown", "I understand partner fees, spreads and FX are not cleared yet, so no total cost can be shown today."],
  ["exit-limits", "I understand some categories are illiquid and exit may be delayed, restricted or at a loss."],
  ["partner-custody", "I understand money/assets would be held by the authorised partner/custodian, never by Monarchis."],
  ["draft-disclosure", "I understand the current disclosure is a draft and must not be relied on to invest."],
] as const;
export type TicketAckId = (typeof TICKET_ACKNOWLEDGEMENTS)[number][0];

export type SuitabilityBand = "not-ready" | "cautious" | "balanced" | "growth-tolerant" | "incomplete" | "not-taken";

// Preview guardrail only — not a product limit, minimum or maximum set by
// any partner. Amounts above it would need partner limits documented first.
export const TICKET_PREVIEW_CAP = 10_000_000;

export type TicketInput = {
  productId: string; side: "buy" | "sell"; amount: string; currency: string;
  country: string; kycStatus: KycStatus;
  acknowledgements: Partial<Record<TicketAckId, boolean>>;
  acknowledgedDisclosureVersion?: string;
  suitabilityBand?: SuitabilityBand;
  liquidSavings?: string;
  verifiedHoldingsValue?: string;
};

export type TicketResult = {
  status: "blocked";
  productName: string; categoryLabel: string; side: "buy" | "sell";
  amount: string; currency: string;
  blockers: string[]; warnings: string[];
  fees: string; disclosure: string; custody: string;
  summary: string[]; notice: string;
};

export const TICKET_NOTICE =
  "Preview only — this is not an order, no money moves and nothing is stored or sent. Every ticket is blocked today because no authorised partner is verified, disclosures are draft and order execution is disabled. Monarchis never holds customer funds.";

function parseAmount(raw: string | undefined): number | null {
  if (!raw || !/^\d+(\.\d{1,2})?$/.test(raw.trim())) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/** Concentration guardrail: how much of stated liquid savings one ticket
 *  would commit. Educational only; it never approves a ticket. */
export function evaluateTicketLimits(amount: string, liquidSavings?: string) {
  const value = parseAmount(amount);
  const savings = parseAmount(liquidSavings);
  const blockers: string[] = []; const warnings: string[] = [];
  let sharePercent: number | null = null;
  if (value !== null && value > TICKET_PREVIEW_CAP)
    blockers.push("Amount is above the preview guardrail; partner product limits are not documented yet.");
  if (value !== null && savings !== null && savings > 0) {
    sharePercent = Math.round((value / savings) * 1000) / 10;
    if (value > savings)
      blockers.push("Amount is more than the liquid savings you stated — never invest money you do not have or may need.");
    else if (sharePercent > 50)
      warnings.push(`This one ticket would commit ${sharePercent}% of your stated liquid savings — concentration risk is high.`);
    else if (sharePercent > 25)
      warnings.push(`This one ticket would commit ${sharePercent}% of your stated liquid savings — consider diversification.`);
  }
  return { blockers, warnings, sharePercent };
}

/** A disclosure acknowledgement only counts for the exact cleared version.
 *  Draft versions can never be acknowledged into an order. */
export function acknowledgementStatus(productId: string, acknowledgedVersion?: string) {
  const product = CATALOGUE.find((p) => p.id === productId);
  if (!product) return { valid: false, reason: "Unknown product." };
  if (product.disclosureVersion.startsWith("draft"))
    return { valid: false, reason: `Disclosure ${product.disclosureVersion} is a draft, not cleared — acknowledgement cannot open this product.` };
  if (acknowledgedVersion !== product.disclosureVersion)
    return { valid: false, reason: "Current cleared disclosure version has not been acknowledged." };
  return { valid: true, reason: "" };
}

export function evaluateOrderTicket(input: TicketInput): TicketResult {
  const product = CATALOGUE.find((p) => p.id === input.productId);
  const blockers: string[] = []; const warnings: string[] = [];
  if (!product) {
    return { status: "blocked", productName: "Unknown product", categoryLabel: "Unknown",
      side: input.side, amount: input.amount, currency: input.currency,
      blockers: ["Unknown product — no such category exists in the catalogue."],
      warnings, fees: "Not cleared.", disclosure: "Not cleared.",
      custody: "Authorised partner/custodian only; Monarchis holds no customer assets.",
      summary: ["Ticket blocked: unknown product."], notice: TICKET_NOTICE };
  }
  const partner = PARTNERS.find((p) => p.id === product.partnerId);
  const intent = createOrderIntent({
    product, partner, country: input.country.toUpperCase() || null,
    kycStatus: input.kycStatus, side: input.side, amount: input.amount,
    currency: input.currency.toUpperCase(), idempotencyKey: "preview-ticket-local",
  });
  blockers.push(...intent.reasons);

  for (const [id, label] of TICKET_ACKNOWLEDGEMENTS)
    if (!input.acknowledgements[id]) blockers.push(`Acknowledgement missing: ${label}`);
  const ack = acknowledgementStatus(product.id, input.acknowledgedDisclosureVersion);
  if (!ack.valid) blockers.push(ack.reason);

  const band = input.suitabilityBand ?? "not-taken";
  if (band === "not-taken" || band === "incomplete")
    blockers.push("Suitability self-check not completed (education only; a partner assessment would still be required).");
  else if (band === "not-ready")
    blockers.push("Suitability self-check band is not-ready — build emergency savings and clear expensive debt first.");
  else if (band === "cautious" && (product.category === "crypto" || product.category === "managed-portfolios"))
    warnings.push("Cautious band with a volatile/complex category — a partner appropriateness assessment may refuse this.");

  const limits = evaluateTicketLimits(input.amount, input.liquidSavings);
  blockers.push(...limits.blockers); warnings.push(...limits.warnings);

  if (input.side === "sell") {
    const holdings = parseAmount(input.verifiedHoldingsValue);
    if (!holdings || holdings <= 0)
      blockers.push("No verified holdings with an authorised partner — there is nothing to sell.");
    else {
      const value = parseAmount(input.amount);
      if (value !== null && value > holdings)
        blockers.push("Sell amount is more than your stated verified holdings value.");
    }
  }

  const uniqueBlockers = [...new Set(blockers)];
  const summary = [
    `${input.side === "buy" ? "Buy" : "Sell"} preview: ${input.amount || "—"} ${input.currency.toUpperCase() || "—"} of ${product.name}.`,
    `Product status: ${product.status}. Partner: not configured/verified. Disclosure: ${product.disclosureVersion} (draft, not cleared).`,
    "Fees/FX: not cleared — no total cost can be shown. Custody: authorised partner only; Monarchis holds nothing.",
    `Result: blocked (${uniqueBlockers.length} blocker${uniqueBlockers.length === 1 ? "" : "s"}). No order was placed and no money moved.`,
  ];
  return {
    status: "blocked", productName: product.name,
    categoryLabel: CATEGORY_LABELS[product.category], side: input.side,
    amount: input.amount, currency: input.currency.toUpperCase(),
    blockers: uniqueBlockers, warnings: [...new Set(warnings)],
    fees: "Not cleared — partner fees, spreads and FX are not documented yet, so no fee or total-cost figure is shown.",
    disclosure: `${product.disclosureVersion} — draft, not cleared. ${product.risks}`,
    custody: partner?.custody ?? "Authorised partner/custodian only; Monarchis holds no customer assets.",
    summary, notice: TICKET_NOTICE,
  };
}
