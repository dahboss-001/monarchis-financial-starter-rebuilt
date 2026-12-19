// Recurring investment plan centre. No authorised partner, payment
// mandate (direct debit / standing instruction) or open product is
// configured, so no recurring plan can be created, no money can be
// collected and nothing can be invested today. This preview builds the
// schedule arithmetic only — contributions in, nothing else. It never
// projects growth, return or a future value: a regular payment does not
// guarantee a profit and does not remove the risk of loss, including
// from investing at high prices before a fall. Browser-local: nothing
// is stored or sent, and no bank or card details are asked for.
export const RECURRING_CATEGORIES = [
  ["stocks-etfs", "Stocks & ETFs"], ["crypto", "Crypto & digital assets"],
  ["real-estate", "Real estate"], ["agriculture-commodities", "Agriculture & commodities"],
  ["managed-portfolios", "Managed portfolios"],
] as const;
export type RecurringCategory = (typeof RECURRING_CATEGORIES)[number][0];

export const RECURRING_FREQUENCIES = [
  ["weekly", "Weekly", 52], ["fortnightly", "Every 2 weeks", 26],
  ["monthly", "Monthly", 12], ["quarterly", "Quarterly", 4],
] as const;
export type RecurringFrequency = (typeof RECURRING_FREQUENCIES)[number][0];

export const RECURRING_ACKNOWLEDGEMENTS = [
  ["capital-risk", "I understand capital is at risk and a regular payment does not guarantee a profit or prevent a loss."],
  ["no-mandate", "I understand no payment mandate exists today, so nothing will be collected from any account."],
  ["pause-cancel", "I understand pause, skip and cancellation terms are not documented yet and must be confirmed before any real plan."],
  ["missed-payment", "I understand what happens after a missed or failed payment (retry, fees, plan closure) is not documented yet."],
  ["fees-unknown", "I understand fees, minimums and dealing cut-offs are not cleared, so no cost figure is shown."],
  ["partner-custody", "I understand any future investment would be held by the authorised partner/custodian, never by Monarchis."],
] as const;
export type RecurringAckId = (typeof RECURRING_ACKNOWLEDGEMENTS)[number][0];

export type RecurringInput = {
  category: RecurringCategory; frequency: RecurringFrequency;
  amount: number; currency: string; start: string;
  payments: number; annualIncreasePercent: number;
  monthlyIncome: number; suitability: "not-taken" | "not-ready" | "cautious" | "ready";
  acknowledgements: Partial<Record<RecurringAckId, boolean>>;
};
export type RecurringResult = {
  status: "blocked";
  blockers: string[]; warnings: string[];
  schedule: { index: number; date: string; amount: number }[];
  monthlyEquivalent: number; totalContributions: number;
  summary: string[]; notice: string;
};

export const RECURRING_NOTICE =
  "Preview only — no recurring plan is created, no payment mandate is set up and nothing is stored or sent. No authorised partner, open product or collection rail is configured, so nothing will be collected or invested. Totals below are contributions arithmetic only: no growth, return or future value is projected or promised, and regular investing does not guarantee a profit.";
export const RECURRING_MAX_PAYMENTS = 600;
export const RECURRING_PREVIEW_CAP = 10_000_000;
export const RECURRING_SCHEDULE_SHOWN = 12;

function parseDate(raw: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) return null;
  const date = new Date(`${raw.trim()}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw.trim() ? null : date;
}
function addPeriod(start: Date, frequency: RecurringFrequency, index: number): Date {
  const date = new Date(start.getTime());
  if (frequency === "weekly") date.setUTCDate(date.getUTCDate() + 7 * index);
  else if (frequency === "fortnightly") date.setUTCDate(date.getUTCDate() + 14 * index);
  else {
    const months = (frequency === "monthly" ? 1 : 3) * index;
    const day = date.getUTCDate();
    date.setUTCDate(1);
    date.setUTCMonth(date.getUTCMonth() + months);
    const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
    date.setUTCDate(Math.min(day, lastDay));
  }
  return date;
}
const money = (value: number) => Math.round(value * 100) / 100;

export function evaluateRecurringPlan(input: RecurringInput, now = new Date()): RecurringResult {
  const blockers: string[] = []; const warnings: string[] = [];
  const currency = input.currency.trim().toUpperCase();
  const start = parseDate(input.start);
  const perYear = RECURRING_FREQUENCIES.find(([id]) => id === input.frequency)?.[2] ?? 12;
  const categoryLabel = RECURRING_CATEGORIES.find(([id]) => id === input.category)?.[1] ?? input.category;

  blockers.push("No verified authorised partner is configured — there is no product open to invest in regularly, in any country.");
  blockers.push("No payment mandate or collection rail is configured — Monarchis cannot collect a regular payment and publishes no account details to send one to.");
  blockers.push("Country and product launch gates are closed (0 gates passed), so this category cannot be offered where you live.");
  if (input.suitability === "not-taken")
    blockers.push("Suitability self-check not taken — complete it before considering any regular investment.");
  if (input.suitability === "not-ready")
    blockers.push("Suitability self-check says not-ready — a regular investment would not be appropriate on those answers.");
  const missing = RECURRING_ACKNOWLEDGEMENTS.filter(([id]) => !input.acknowledgements[id]);
  if (missing.length)
    blockers.push(`Acknowledgements incomplete (${missing.length} of ${RECURRING_ACKNOWLEDGEMENTS.length} missing) — every acknowledgement must be confirmed before a real plan could be considered.`);

  if (!RECURRING_CATEGORIES.some(([id]) => id === input.category)) blockers.push("Unknown asset category.");
  if (!/^[A-Z]{3}$/.test(currency)) blockers.push("Currency must be a 3-letter code such as NGN, USD or GBP.");
  if (!Number.isFinite(input.amount) || input.amount <= 0) blockers.push("Amount per payment must be a positive number.");
  if (input.amount > RECURRING_PREVIEW_CAP)
    blockers.push(`Amount exceeds the ${RECURRING_PREVIEW_CAP.toLocaleString("en-GB")} preview cap; real minimums and maximums are not documented yet.`);
  if (!Number.isInteger(input.payments) || input.payments < 1 || input.payments > RECURRING_MAX_PAYMENTS)
    blockers.push(`Number of payments must be a whole number between 1 and ${RECURRING_MAX_PAYMENTS}.`);
  if (!Number.isFinite(input.annualIncreasePercent) || input.annualIncreasePercent < 0 || input.annualIncreasePercent > 100)
    blockers.push("Annual increase must be between 0% and 100%.");
  if (!start) blockers.push("Start date must be a valid date (YYYY-MM-DD).");
  else {
    if (start < now) warnings.push("Start date is in the past — a real plan could only begin on a future dealing/collection date confirmed by the partner.");
    if ((input.frequency === "monthly" || input.frequency === "quarterly") && start.getUTCDate() > 28)
      warnings.push("Start day is after the 28th — short months would need a documented rule (for example last day of month) before any real plan.");
  }
  if (input.annualIncreasePercent > 25)
    warnings.push("Annual increase above 25% compounds fast — check the later payments stay affordable; affordability must be re-checked, not assumed.");
  if (input.suitability === "cautious" && (input.category === "crypto" || input.category === "managed-portfolios"))
    warnings.push("Cautious suitability band with this category — volatility and exit limits need extra care; this is not a recommendation either way.");

  const validAmount = Number.isFinite(input.amount) && input.amount > 0 ? input.amount : 0;
  const validPayments = Number.isInteger(input.payments) && input.payments >= 1 && input.payments <= RECURRING_MAX_PAYMENTS ? input.payments : 0;
  const monthlyEquivalent = money((validAmount * perYear) / 12);
  if (Number.isFinite(input.monthlyIncome) && input.monthlyIncome > 0 && monthlyEquivalent > 0) {
    const share = monthlyEquivalent / input.monthlyIncome;
    if (share > 1) blockers.push("Monthly equivalent is more than the stated monthly income — this plan is not affordable on those figures.");
    else if (share > 0.5) warnings.push("Monthly equivalent is over 50% of stated monthly income — high concentration; essentials and emergency savings come first.");
    else if (share > 0.25) warnings.push("Monthly equivalent is over 25% of stated monthly income — check essentials and emergency savings still fit.");
  } else if (monthlyEquivalent > 0) {
    warnings.push("No monthly income stated, so affordability was not checked — a real plan would need an affordability assessment.");
  }

  const schedule: RecurringResult["schedule"] = [];
  let totalContributions = 0;
  if (start && validAmount > 0 && validPayments > 0) {
    for (let i = 0; i < validPayments; i++) {
      const date = addPeriod(start, input.frequency, i);
      const yearsElapsed = Math.floor((date.getTime() - start.getTime()) / (365.25 * 86_400_000));
      const amount = money(validAmount * (1 + input.annualIncreasePercent / 100) ** yearsElapsed);
      totalContributions = money(totalContributions + amount);
      if (i < RECURRING_SCHEDULE_SHOWN) schedule.push({ index: i + 1, date: date.toISOString().slice(0, 10), amount });
    }
  }
  const uniqueBlockers = [...new Set(blockers)];
  const summary = [
    `${categoryLabel} recurring preview: ${validAmount.toLocaleString("en-GB")} ${currency || "—"} ${input.frequency}, ${validPayments} payments from ${start ? input.start : "an invalid date"}.`,
    `Monthly equivalent: ${monthlyEquivalent.toLocaleString("en-GB")} ${currency || "—"}. Total contributions over the plan: ${totalContributions.toLocaleString("en-GB")} ${currency || "—"} (contributions only — no growth or return projected).`,
    `Result: blocked (${uniqueBlockers.length} blockers). No plan was created, no mandate was set up and nothing will be collected.`,
  ];
  return { status: "blocked", blockers: uniqueBlockers, warnings, schedule, monthlyEquivalent, totalContributions, summary, notice: RECURRING_NOTICE };
}
