// Browser-local budget notes. Pure helpers only: entries are the user's own
// records kept on their device. Monarchis holds, moves and settles no money,
// and a budget entry is not a bank record, balance or statement.
export const BUDGET_STORAGE_KEY = "monarchis-budget-entries";
export const MAX_BUDGET_ENTRIES = 500;
export const MAX_BUDGET_LABEL_LENGTH = 80;
export const MAX_BUDGET_CATEGORY_LENGTH = 40;
export const MAX_BUDGET_AMOUNT = 999_999_999.99;
export const BUDGET_NOTICE =
  "Device-only budget notes: entries are stored only in this browser, are not sent to Monarchis, and are not a bank record or statement. Monarchis holds and moves no money; amounts are plain numbers you enter for your own planning. Clearing this browser's site data deletes them.";

export type BudgetKind = "income" | "expense";
export type BudgetEntry = {
  id: string;
  label: string;
  kind: BudgetKind;
  category: string;
  amount: number;
  /** Calendar date, YYYY-MM-DD. */
  date: string;
};
export type BudgetEntryInput = {
  id?: unknown;
  label?: unknown;
  kind?: unknown;
  category?: unknown;
  amount?: unknown;
  date?: unknown;
};
export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isValidDateString(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
export function isMonthKey(value: unknown): value is string {
  return typeof value === "string" && MONTH_RE.test(value);
}
/** "2026-12-19" -> "2026-12". Returns "" for anything that is not a valid date. */
export function monthKey(date: string): string {
  return isValidDateString(date) ? date.slice(0, 7) : "";
}
export function currentMonthKey(today: Date = new Date()): string {
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
}
/** Shift a YYYY-MM key by whole months; invalid keys are returned unchanged. */
export function shiftMonth(key: string, delta: number): string {
  if (!isMonthKey(key) || !Number.isInteger(delta)) return key;
  const [y, m] = key.split("-").map(Number);
  const total = y * 12 + (m - 1) + delta;
  const ny = Math.floor(total / 12);
  return `${String(ny).padStart(4, "0")}-${String((total % 12) + 1).padStart(2, "0")}`;
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}
export function validateEntry(input: BudgetEntryInput): ValidationResult<BudgetEntry> {
  const errors: string[] = [];
  const id = typeof input?.id === "string" ? input.id.trim().slice(0, 100) : "";
  if (!id) errors.push("Entry id is required.");
  const label = cleanText(input?.label, MAX_BUDGET_LABEL_LENGTH);
  if (!label) errors.push("Label is required.");
  const kind = input?.kind;
  if (kind !== "income" && kind !== "expense") errors.push("Kind must be income or expense.");
  const category = cleanText(input?.category, MAX_BUDGET_CATEGORY_LENGTH) || "Uncategorised";
  const amount = typeof input?.amount === "string" ? Number(input.amount) : input?.amount;
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    errors.push("Amount must be a number above 0.");
  } else if (amount > MAX_BUDGET_AMOUNT) {
    errors.push(`Amount must be at most ${MAX_BUDGET_AMOUNT}.`);
  } else if (Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-6) {
    errors.push("Amount can have at most two decimal places.");
  }
  if (!isValidDateString(input?.date)) errors.push("Date must be a real date in YYYY-MM-DD format.");
  if (errors.length) return { ok: false, errors };
  return {
    ok: true,
    value: { id, label, kind: kind as BudgetKind, category, amount: Math.round((amount as number) * 100) / 100, date: input.date as string },
  };
}
/** Sanitise untrusted stored data: valid entries only, de-duplicated, capped. */
export function parseEntries(raw: unknown): BudgetEntry[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: BudgetEntry[] = [];
  for (const item of raw) {
    if (out.length >= MAX_BUDGET_ENTRIES) break;
    if (!item || typeof item !== "object") continue;
    const r = validateEntry(item as BudgetEntryInput);
    if (!r.ok || seen.has(r.value.id)) continue;
    seen.add(r.value.id);
    out.push(r.value);
  }
  return out;
}

const round2 = (n: number) => Math.round(n * 100) / 100;
export type CategoryTotal = { category: string; kind: BudgetKind; total: number; count: number };
export type MonthSummary = {
  month: string;
  income: number;
  expense: number;
  /** income - expense for the entries you recorded; not an account balance. */
  net: number;
  count: number;
  incomeCount: number;
  expenseCount: number;
  byCategory: CategoryTotal[];
};
export function summariseMonth(entries: BudgetEntry[], month: string): MonthSummary {
  const rows = isMonthKey(month) ? entries.filter((e) => monthKey(e.date) === month) : [];
  let income = 0, expense = 0, incomeCount = 0, expenseCount = 0;
  const cats = new Map<string, CategoryTotal>();
  for (const e of rows) {
    if (e.kind === "income") { income += e.amount; incomeCount++; } else { expense += e.amount; expenseCount++; }
    const key = `${e.kind}\u0000${e.category}`;
    const c = cats.get(key) ?? { category: e.category, kind: e.kind, total: 0, count: 0 };
    c.total = round2(c.total + e.amount); c.count++; cats.set(key, c);
  }
  return {
    month, income: round2(income), expense: round2(expense), net: round2(income - expense),
    count: rows.length, incomeCount, expenseCount,
    byCategory: [...cats.values()].sort((a, b) => b.total - a.total || a.category.localeCompare(b.category) || a.kind.localeCompare(b.kind)),
  };
}

// Mirrors csvCell in lib/export-records.ts (kept local so this module stays
// importable on its own): neutralise spreadsheet formula injection, then quote.
export function budgetCsvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}
export function entriesToCsv(entries: BudgetEntry[]): string {
  const rows = [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.label.localeCompare(b.label));
  const lines = ["date,label,kind,category,amount"];
  for (const e of rows) {
    lines.push([e.date, e.label, e.kind, e.category, e.amount.toFixed(2)].map(budgetCsvCell).join(","));
  }
  return lines.join("\r\n") + "\r\n";
}
