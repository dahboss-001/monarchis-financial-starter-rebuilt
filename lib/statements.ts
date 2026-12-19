// Statements & reporting centre. No authorised partner, verified client
// account or holdings source is configured, so no official statement can
// be issued today. The partner/custodian would be the source of truth for
// holdings, transactions, fees and income; a Monarchis shadow record can
// never be dressed up as an official statement, bank statement or tax
// document. This preview shows exactly what a statement would contain and
// why every section is honestly empty today. Browser-local: nothing is
// stored or sent, and no balance, return or tax figure is invented.
export const STATEMENT_CATEGORIES = [
  ["stocks-etfs", "Stocks & ETFs"], ["crypto", "Crypto & digital assets"],
  ["real-estate", "Real estate"], ["agriculture-commodities", "Agriculture & commodities"],
  ["managed-portfolios", "Managed portfolios"],
] as const;
export type StatementCategory = (typeof STATEMENT_CATEGORIES)[number][0];

export const STATEMENT_TYPES = ["monthly", "quarterly", "annual", "tax-year", "custom"] as const;
export type StatementType = (typeof STATEMENT_TYPES)[number];
export const STATEMENT_SECTIONS = [
  ["holdings", "Holdings at period end (partner/custodian record)"],
  ["transactions", "Transactions (buys, sells, fees, income)"],
  ["fees", "Fees and charges breakdown"],
  ["income", "Income received (dividends, interest, distributions)"],
  ["corporate-actions", "Corporate actions and product changes"],
] as const;
export type StatementSectionId = (typeof STATEMENT_SECTIONS)[number][0];

export type StatementInput = {
  type: StatementType; start: string; end: string;
  currency: string; category: StatementCategory | "all";
  sections: Partial<Record<StatementSectionId, boolean>>;
};
export type StatementResult = {
  status: "unavailable";
  period: string; currency: string;
  blockers: string[]; warnings: string[];
  sectionRows: { id: StatementSectionId; label: string; state: string }[];
  reconciliation: string; authenticity: string;
  csv: string; summary: string[]; notice: string;
};

export const STATEMENT_NOTICE =
  "Preview only — this is not an official statement, bank statement or tax document, and nothing is stored or sent. No authorised partner or verified account is configured, so there are no holdings, transactions, fees or income to report and no balance or return is shown. At launch the authorised partner/custodian statement would be the source of truth; Monarchis would reconcile against it, never replace it.";

export const STATEMENT_MAX_DAYS = 732;

function parseDate(raw: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw.trim())) return null;
  const date = new Date(`${raw.trim()}T00:00:00Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== raw.trim() ? null : date;
}
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function evaluateStatement(input: StatementInput, now = new Date()): StatementResult {
  const blockers: string[] = []; const warnings: string[] = [];
  const currency = input.currency.trim().toUpperCase();
  const start = parseDate(input.start); const end = parseDate(input.end);

  blockers.push("No verified authorised partner/custodian is configured — there is no official holdings or transaction record to statement from.");
  blockers.push("No verified client account exists with a partner, so no statement can be issued to anyone.");
  blockers.push("Reconciliation has not run: Monarchis shadow records are empty and there is no partner record to reconcile against.");
  if (input.type === "tax-year")
    blockers.push("Tax reporting is not configured and Monarchis gives no tax advice — a tax-year document would come from the partner and your own tax adviser, with jurisdiction rules verified first.");

  if (!/^[A-Z]{3}$/.test(currency)) blockers.push("Reporting currency must be a 3-letter code such as NGN, USD or GBP.");
  if (!start || !end) blockers.push("Period start and end must be valid dates (YYYY-MM-DD).");
  else {
    if (end < start) blockers.push("Period end is before period start.");
    const days = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
    if (days > STATEMENT_MAX_DAYS)
      blockers.push(`Period is longer than the ${STATEMENT_MAX_DAYS}-day preview limit; partner statement periods are not documented yet.`);
    if (end > now) warnings.push("Period ends in the future — a real statement can only cover completed periods up to the partner's valuation point.");
    if (input.type === "monthly" && days > 62) warnings.push("This period is long for a monthly statement; check the dates or choose custom.");
    if (input.type === "quarterly" && (days < 60 || days > 123)) warnings.push("This period does not look like a calendar quarter; check the dates or choose custom.");
  }
  if (input.category !== "all" && !STATEMENT_CATEGORIES.some(([id]) => id === input.category))
    blockers.push("Unknown asset category filter.");
  const selected = STATEMENT_SECTIONS.filter(([id]) => input.sections[id]);
  if (selected.length === 0) blockers.push("Select at least one statement section.");

  const categoryLabel = input.category === "all" ? "All categories" : STATEMENT_CATEGORIES.find(([id]) => id === input.category)?.[1] ?? input.category;
  const sectionRows = selected.map(([id, label]) => ({
    id, label,
    state: "No verified records — section honestly empty. Nothing is estimated, backfilled or invented.",
  }));
  const period = start && end ? `${input.start} to ${input.end}` : "Invalid period";
  const csvLines = [
    ["statement_type", "period_start", "period_end", "currency", "category", "section", "state"].map(csvCell).join(","),
    ...sectionRows.map((row) => [input.type, input.start, input.end, currency, categoryLabel, row.label, row.state].map(csvCell).join(",")),
    ["notice", "", "", "", "", "", STATEMENT_NOTICE].map(csvCell).join(","),
  ];
  const uniqueBlockers = [...new Set(blockers)];
  const summary = [
    `${input.type} statement preview: ${period}, ${currency || "—"}, ${categoryLabel}.`,
    `Sections selected: ${sectionRows.length ? sectionRows.map((r) => r.label).join("; ") : "none"}.`,
    "Holdings, transactions, fees and income: no verified records — honestly empty, no balance or return shown.",
    `Result: unavailable (${uniqueBlockers.length} blockers). No official statement was issued and nothing was sent.`,
  ];
  return {
    status: "unavailable", period, currency,
    blockers: uniqueBlockers, warnings, sectionRows,
    reconciliation: "Not run — no partner record exists to reconcile against. At launch, any reconciliation break would halt orders until resolved and would be disclosed, not hidden.",
    authenticity: "Not an official document. At launch, verify statements in the partner/custodian portal reached independently — never trust a statement file sent by message or email alone.",
    csv: csvLines.join("\n"), summary, notice: STATEMENT_NOTICE,
  };
}
