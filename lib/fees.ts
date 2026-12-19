// Fees & total-cost disclosure centre. No partner agreement or Monarchis
// fee schedule is cleared, so no real fee, spread, FX margin or total cost
// can be shown. The only arithmetic allowed uses rates the visitor types
// themselves, labelled hypothetical — never presented as Monarchis fees.
export const FEE_CATEGORIES = [
  ["stocks-etfs", "Stocks & ETFs"], ["crypto", "Crypto & digital assets"],
  ["real-estate", "Real estate"], ["agriculture", "Agriculture & commodities"],
  ["managed", "Managed portfolios"],
] as const;
export type FeeCategory = (typeof FEE_CATEGORIES)[number][0];
export const FEE_LINES = [
  "Partner commission / dealing charge", "Bid–offer spread",
  "FX conversion margin", "Custody / account fee",
  "Management fee (managed portfolios)", "Platform fee (if any)",
  "Deposit / withdrawal charges", "Exit / transfer-out charges",
  "Taxes and withholding (not a fee, still a cost)",
] as const;
export interface FeeInput {
  category: FeeCategory;
  amount: number;
  tradesPerYear: number;
  holdingYears: number;
  // Visitor-entered hypothetical rates, percent. NOT Monarchis fees.
  hypotheticalTradePercent: number;
  hypotheticalAnnualPercent: number;
  fxNeeded: "yes" | "no" | "unsure";
}
export const FEES_NOTICE =
  "No fee schedule is cleared: every real fee line below is 'not cleared', and no Monarchis or partner fee figure is shown or invented. Any arithmetic uses only percentages you type, labelled hypothetical, to show how costs compound — it is not a quote, offer or prediction.";
const MAX_AMOUNT = 1_000_000_000;
function valid(n: number, min: number, max: number) {
  return Number.isFinite(n) && n >= min && n <= max;
}
export function evaluateFees(input: FeeInput) {
  const blockers: string[] = [
    "No authorised partner agreement exists, so commission, spread, custody, FX and exit charges are not cleared.",
    "No Monarchis platform/management fee schedule has been legally cleared or published.",
    "Launch gates are closed (0 passed), so no product can be bought and no total cost can be quoted.",
  ];
  const warnings: string[] = [
    "Spread and FX margin are real costs even when commission is marketed as zero — a real ticket must show them before you confirm.",
    "Ongoing annual charges compound: a small percentage taken every year materially reduces long-term outcomes, with no return guaranteed.",
  ];
  if (!FEE_CATEGORIES.some(([id]) => id === input.category)) blockers.push("Category is not a recognised option.");
  if (!valid(input.amount, 0, MAX_AMOUNT) || input.amount === 0) blockers.push("Enter an amount above zero to run the hypothetical arithmetic.");
  if (!valid(input.tradesPerYear, 0, 1000)) blockers.push("Trades per year must be between 0 and 1,000.");
  if (!valid(input.holdingYears, 0, 50)) blockers.push("Holding years must be between 0 and 50.");
  if (!valid(input.hypotheticalTradePercent, 0, 100)) blockers.push("Hypothetical trade percentage must be between 0 and 100.");
  if (!valid(input.hypotheticalAnnualPercent, 0, 100)) blockers.push("Hypothetical annual percentage must be between 0 and 100.");
  if (input.hypotheticalTradePercent === 0 && input.hypotheticalAnnualPercent === 0)
    warnings.push("Both hypothetical rates are zero — real investing is never cost-free once spread, FX, custody and taxes are counted.");
  if (input.fxNeeded === "yes") warnings.push("Currency conversion needed: FX margin plus rate movement can cost more than commission; the rate and margin must be shown pre-trade.");
  else if (input.fxNeeded === "unsure") warnings.push("FX unsure — if the product currency differs from your funding currency, conversion cost applies on entry and exit.");
  if (input.category === "managed") warnings.push("Managed portfolios add a management fee on top of underlying product charges; both layers must be disclosed together.");
  if (input.category === "real-estate" || input.category === "agriculture") warnings.push("Illiquid categories can carry entry, ongoing and exit charges plus lock-ins; exit cost and timing must be disclosed before investing.");
  if (input.category === "crypto") warnings.push("Crypto costs can include spread, custody and network/withdrawal charges; each must be itemised, never bundled invisibly.");
  const arithmeticOk = blockers.length === 3;
  const perTrade = arithmeticOk ? (input.amount * input.hypotheticalTradePercent) / 100 : 0;
  const tradeCosts = perTrade * input.tradesPerYear * input.holdingYears;
  const annualCosts = arithmeticOk ? (input.amount * input.hypotheticalAnnualPercent * input.holdingYears) / 100 : 0;
  const hypotheticalTotal = tradeCosts + annualCosts;
  const label = FEE_CATEGORIES.find(([id]) => id === input.category)?.[1] ?? input.category;
  const money = (n: number) => n.toLocaleString("en-NG", { maximumFractionDigits: 2 });
  return {
    status: "blocked" as const, blockers, warnings, notice: FEES_NOTICE,
    feeLines: FEE_LINES.map((line) => ({ line, status: "not cleared" as const })),
    hypothetical: arithmeticOk ? { perTrade, tradeCosts, annualCosts, total: hypotheticalTotal } : null,
    summary: [
      `Fees rehearsal: ${label}. Real fees: not cleared — no figure invented.`,
      ...(arithmeticOk ? [
        `Hypothetical only (your rates, not Monarchis fees): trade costs ${money(tradeCosts)}, annual-charge costs ${money(annualCosts)}, combined ${money(hypotheticalTotal)} over ${input.holdingYears} year(s), before spread/FX/tax unless your rates included them.`,
      ] : ["Hypothetical arithmetic not run — fix the blocked inputs above."]),
      "No quote, offer or order was created and nothing was stored or sent.",
    ],
  };
}
