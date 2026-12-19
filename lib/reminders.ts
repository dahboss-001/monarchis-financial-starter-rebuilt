// Browser-local reminders. Pure helpers only. No notification service is
// configured: nothing here sends email, push or SMS. A reminder only shows
// when the user opens the reminders page on this device.
export const REMINDERS_STORAGE_KEY = "monarchis-reminders";
export const MAX_REMINDERS = 200;
export const MAX_REMINDER_LABEL_LENGTH = 80;
export const MAX_REMINDER_NOTE_LENGTH = 280;
export const MAX_REMINDER_AMOUNT = 999_999_999.99;
export const DUE_SOON_DAYS = 7;
export const REMINDERS_NOTICE =
  "Device-only reminders: they are stored only in this browser and are not sent to Monarchis. No email, push or SMS reminders are sent — nothing will notify you, so check this page yourself. Clearing this browser's site data deletes them.";

export type ReminderRepeat = "none" | "monthly" | "yearly";
export type Reminder = {
  id: string;
  label: string;
  /** Optional plain number you enter; Monarchis holds and moves no money. */
  amount?: number;
  /** Current occurrence, YYYY-MM-DD. */
  dueDate: string;
  repeat: ReminderRepeat;
  note: string;
};
export type ReminderInput = {
  id?: unknown;
  label?: unknown;
  amount?: unknown;
  dueDate?: unknown;
  repeat?: unknown;
  note?: unknown;
};
export type ReminderStatus = "overdue" | "due-soon" | "upcoming";
export type ValidationResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
export function isValidDateString(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  if (m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}
const toUtc = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return Date.UTC(y, m - 1, d); };
const fmt = (y: number, m: number, d: number) =>
  `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
/** Whole days from todayISO to iso (negative when iso is in the past). */
export function daysUntil(iso: string, todayISO: string): number {
  if (!isValidDateString(iso) || !isValidDateString(todayISO)) return 0;
  return Math.round((toUtc(iso) - toUtc(todayISO)) / 86_400_000);
}
/** Add whole months keeping the original day-of-month, clamped to month end. */
export function addMonthsClamped(iso: string, months: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const total = y * 12 + (m - 1) + months;
  const ny = Math.floor(total / 12), nm = (total % 12) + 1;
  const lastDay = new Date(Date.UTC(ny, nm, 0)).getUTCDate();
  return fmt(ny, nm, Math.min(d, lastDay));
}
const stepMonths = (r: Reminder) => (r.repeat === "monthly" ? 1 : r.repeat === "yearly" ? 12 : 0);

/**
 * Next occurrence on or after todayISO. One-off reminders return their
 * dueDate even when it is in the past. Repeating reminders roll forward from
 * the stored dueDate, preserving its day-of-month (31 Jan monthly -> 28 Feb,
 * then 31 Mar). Note the stored dueDate is the current occurrence: status is
 * judged on it, so a missed repeating reminder still reads "overdue" until
 * it is marked done.
 */
export function nextDue(reminder: Reminder, todayISO: string): string {
  const step = stepMonths(reminder);
  if (!step || !isValidDateString(reminder.dueDate) || !isValidDateString(todayISO)) return reminder.dueDate;
  if (reminder.dueDate >= todayISO) return reminder.dueDate;
  let k = 1;
  while (addMonthsClamped(reminder.dueDate, step * k) < todayISO && k < 1200) k++;
  return addMonthsClamped(reminder.dueDate, step * k);
}
/**
 * Mark-done advance: the first occurrence strictly after both todayISO and
 * the stored dueDate, so an overdue repeating reminder jumps to its next
 * future occurrence instead of staying overdue. Returns null for one-off
 * reminders (marking done removes them).
 */
export function advanceReminder(reminder: Reminder, todayISO: string): Reminder | null {
  const step = stepMonths(reminder);
  if (!step) return null;
  const floor = isValidDateString(todayISO) && todayISO > reminder.dueDate ? todayISO : reminder.dueDate;
  let k = 1;
  while (addMonthsClamped(reminder.dueDate, step * k) <= floor && k < 1200) k++;
  return { ...reminder, dueDate: addMonthsClamped(reminder.dueDate, step * k) };
}
export function reminderStatus(reminder: Reminder, todayISO: string): ReminderStatus {
  const days = daysUntil(reminder.dueDate, todayISO);
  if (days < 0) return "overdue";
  if (days <= DUE_SOON_DAYS) return "due-soon";
  return "upcoming";
}
const STATUS_RANK: Record<ReminderStatus, number> = { overdue: 0, "due-soon": 1, upcoming: 2 };
export function sortReminders(reminders: Reminder[], todayISO: string): Reminder[] {
  return [...reminders].sort((a, b) =>
    STATUS_RANK[reminderStatus(a, todayISO)] - STATUS_RANK[reminderStatus(b, todayISO)] ||
    a.dueDate.localeCompare(b.dueDate) ||
    a.label.localeCompare(b.label));
}

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}
export function validateReminder(input: ReminderInput): ValidationResult<Reminder> {
  const errors: string[] = [];
  const id = typeof input?.id === "string" ? input.id.trim().slice(0, 100) : "";
  if (!id) errors.push("Reminder id is required.");
  const label = cleanText(input?.label, MAX_REMINDER_LABEL_LENGTH);
  if (!label) errors.push("Label is required.");
  let amount: number | undefined;
  const rawAmount = input?.amount;
  if (rawAmount !== undefined && rawAmount !== null && rawAmount !== "") {
    const n = typeof rawAmount === "string" ? Number(rawAmount) : rawAmount;
    if (typeof n !== "number" || !Number.isFinite(n) || n <= 0) errors.push("Amount, when given, must be a number above 0.");
    else if (n > MAX_REMINDER_AMOUNT) errors.push(`Amount must be at most ${MAX_REMINDER_AMOUNT}.`);
    else if (Math.abs(n * 100 - Math.round(n * 100)) > 1e-6) errors.push("Amount can have at most two decimal places.");
    else amount = Math.round(n * 100) / 100;
  }
  if (!isValidDateString(input?.dueDate)) errors.push("Due date must be a real date in YYYY-MM-DD format.");
  const repeat = input?.repeat ?? "none";
  if (repeat !== "none" && repeat !== "monthly" && repeat !== "yearly") errors.push("Repeat must be none, monthly or yearly.");
  const note = cleanText(input?.note, MAX_REMINDER_NOTE_LENGTH);
  if (errors.length) return { ok: false, errors };
  const value: Reminder = { id, label, dueDate: input.dueDate as string, repeat: repeat as ReminderRepeat, note };
  if (amount !== undefined) value.amount = amount;
  return { ok: true, value };
}
/** Sanitise untrusted stored data: valid reminders only, de-duplicated, capped. */
export function parseReminders(raw: unknown): Reminder[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Reminder[] = [];
  for (const item of raw) {
    if (out.length >= MAX_REMINDERS) break;
    if (!item || typeof item !== "object") continue;
    const r = validateReminder(item as ReminderInput);
    if (!r.ok || seen.has(r.value.id)) continue;
    seen.add(r.value.id);
    out.push(r.value);
  }
  return out;
}
