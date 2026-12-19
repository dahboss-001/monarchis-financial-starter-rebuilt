// Agricultural allocation & concentration rehearsal (local, fail-closed).
// Arithmetic only: no project or plan exists to allocate to, no return is
// projected, and every rehearsal is blocked. Percentages typed by the
// visitor are hypothetical and are never a recommendation.
// @ts-expect-error -- .ts extension required for direct node:test imports
import { AGRI_CATEGORIES, PROPOSED_MINIMUM_USD, type AgriCategory } from "./agriculture-platform.ts";

export const ALLOCATION_NOTICE =
  "Allocation rehearsal only — agricultural investment is not open, no project or plan is available to allocate to, and nothing here is a recommendation. No return, yield or distribution is projected; capital would be at risk, including loss of principal and delayed or zero distributions.";

export const ALLOCATION_ACKNOWLEDGEMENTS = [
  ["capitalRisk", "I understand agricultural capital can be lost, including the whole principal."],
  ["illiquidSeasonal", "I understand farm cycles are seasonal and money could be locked in or delayed."],
  ["noGuarantee", "I understand no return or distribution is guaranteed or projected here."],
  ["feesUnknown", "I understand fees, FX and exit costs are not cleared or quoted."],
  ["noSubmission", "I understand this rehearsal submits nothing and reserves no allocation."],
] as const;
export type AllocationAck = (typeof ALLOCATION_ACKNOWLEDGEMENTS)[number][0];

export interface AllocationInput {
  amountUsd: number;
  liquidSavingsUsd: number; // 0 = unstated
  horizonMonths: number;
  percents: Partial<Record<AgriCategory, number>>;
  acknowledgements: Partial<Record<AllocationAck, boolean>>;
}

const CORRELATED: Array<[AgriCategory[], string]> = [
  [["livestock", "poultry", "aquaculture"], "Livestock, poultry and aquaculture share feed-cost and disease exposure — together they diversify less than the labels suggest."],
  [["crop-production", "commercial-farming"], "Crop production and commercial farming share weather, pest and crop-price exposure."],
  [["processing", "storage-distribution", "supply-chain"], "Processing, storage and supply chains share throughput, spoilage and counterparty exposure."],
];

export function evaluateAllocation(input: AllocationInput) {
  const blockers: string[] = [
    "Agricultural investment is not open: no verified project, plan, licensed partner or legal clearance exists, so no allocation can be placed or reserved.",
  ];
  const warnings: string[] = [];
  const amount = Number(input.amountUsd);
  if (!(amount > 0)) blockers.push("Amount must be positive.");
  else if (amount < PROPOSED_MINIMUM_USD)
    blockers.push(`Amount is below the proposed $${PROPOSED_MINIMUM_USD} minimum (proposed only — no plan is on sale).`);
  if (amount > 1000000) warnings.push("Very large rehearsal amount: real limits, source-of-funds checks and suitability review are not configured.");
  const savings = Number(input.liquidSavingsUsd);
  if (savings > 0 && amount > savings)
    blockers.push("Amount exceeds your stated liquid savings — never allocate money you may need.");
  else if (savings > 0 && amount > savings * 0.5)
    warnings.push("Over half of your stated liquid savings in one illiquid, seasonal asset class is a concentration risk.");
  else if (!(savings > 0))
    warnings.push("Liquid savings unstated, so affordability and emergency-fund checks were not performed.");
  const horizon = Number(input.horizonMonths);
  if (!(horizon > 0)) blockers.push("Horizon must be at least one month.");
  else if (horizon < 12)
    warnings.push("Horizon under 12 months: most farm cycles are seasonal, so a short horizon can force an exit before any harvest or distribution.");
  const known = new Set<string>(AGRI_CATEGORIES.map(([id]) => id));
  let total = 0;
  const lines = AGRI_CATEGORIES.map(([id, label]) => {
    const percent = Number(input.percents[id] ?? 0);
    if (!Number.isFinite(percent) || percent < 0 || percent > 100)
      blockers.push(`${label} percentage must be between 0 and 100.`);
    const safe = Number.isFinite(percent) ? Math.min(100, Math.max(0, percent)) : 0;
    total += safe;
    return { id, label, percent: safe, amountUsd: amount > 0 ? Math.round(amount * safe) / 100 : 0 };
  });
  for (const key of Object.keys(input.percents))
    if (!known.has(key)) blockers.push(`Unknown agricultural category: ${key}.`);
  if (Math.abs(total - 100) > 0.01)
    blockers.push(`Allocations total ${total.toFixed(2)}%, not 100% — ${total < 100 ? "the remainder is unallocated cash, not invested" : "you cannot allocate more than the whole amount"}.`);
  const active = lines.filter((l) => l.percent > 0);
  const largest = active.reduce((m, l) => (l.percent > (m?.percent ?? 0) ? l : m), active[0]);
  if (active.length === 0) blockers.push("No category allocated.");
  else if (active.length < 3)
    warnings.push(`Only ${active.length} categor${active.length === 1 ? "y" : "ies"} used: one failed season, disease outbreak or buyer can affect the whole allocation.`);
  if (largest && largest.percent > 40)
    warnings.push(`${largest.label} is ${largest.percent}% of the rehearsal — a single-category concentration above 40%.`);
  for (const [ids, note] of CORRELATED) {
    const share = lines.filter((l) => ids.includes(l.id)).reduce((s, l) => s + l.percent, 0);
    if (share > 50) warnings.push(`${note} Combined share here: ${share}%.`);
  }
  const missing = ALLOCATION_ACKNOWLEDGEMENTS.filter(([id]) => !input.acknowledgements[id]);
  if (missing.length) blockers.push(`Acknowledgements incomplete (${missing.length} of ${ALLOCATION_ACKNOWLEDGEMENTS.length} unticked).`);
  const effective = total > 0
    ? Math.round((1 / lines.reduce((s, l) => s + (l.percent / total) ** 2, 0)) * 10) / 10
    : 0;
  warnings.push("Diversification across categories does not remove agricultural, weather, disease, price, currency or operator risk, and does not guarantee any outcome.");
  const summary = [
    `Rehearsal amount: $${amount > 0 ? amount.toLocaleString("en-US") : "0"} over ${horizon > 0 ? horizon : 0} months (hypothetical, not an offer).`,
    ...active.map((l) => `${l.label}: ${l.percent}% = $${l.amountUsd.toLocaleString("en-US")}`),
    `Effective categories (concentration measure): ${effective} of ${active.length} used.`,
    "No return, yield, distribution or future value is projected.",
    "Status: blocked — nothing submitted, reserved or invested.",
  ];
  return { status: "blocked" as const, blockers, warnings, lines, totalPercent: Math.round(total * 100) / 100, effectiveCategories: effective, summary };
}
