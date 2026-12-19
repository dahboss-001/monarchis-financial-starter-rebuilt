import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { validateEntry, summariseMonth, entriesToCsv, budgetCsvCell, monthKey, shiftMonth, isMonthKey, parseEntries, MAX_BUDGET_ENTRIES, BUDGET_NOTICE } from "../lib/budget-tracker.ts";
import { validateReminder, nextDue, advanceReminder, reminderStatus, sortReminders, parseReminders, MAX_REMINDERS, REMINDERS_NOTICE } from "../lib/reminders.ts";
import { summariseAdmin, ADMIN_REPORTS_NOTICE } from "../lib/admin-reports.ts";

const entry = (over = {}) => ({ id: "e1", label: "Groceries", kind: "expense", category: "Food", amount: 250.5, date: "2026-12-03", ...over });
const reminder = (over = {}) => ({ id: "r1", label: "Rent", dueDate: "2026-12-20", repeat: "monthly", note: "", ...over });

test("budget validation accepts clean entries and trims text", () => {
  const r = validateEntry(entry({ label: "  Groceries  run ", amount: "250.50" }));
  assert.equal(r.ok, true); assert.equal(r.value.label, "Groceries run"); assert.equal(r.value.amount, 250.5);
  assert.equal(validateEntry(entry({ category: "" })).value.category, "Uncategorised");
});
test("budget validation rejects bad kind, amount and impossible dates", () => {
  for (const bad of [
    entry({ id: "" }), entry({ label: " " }), entry({ kind: "transfer" }),
    entry({ amount: 0 }), entry({ amount: -5 }), entry({ amount: "abc" }),
    entry({ amount: 1.005 }), entry({ amount: 1e13 }),
    entry({ date: "2026-02-30" }), entry({ date: "03/12/2026" }), entry({ date: "2026-13-01" }),
  ]) assert.equal(validateEntry(bad).ok, false, JSON.stringify(bad));
  assert.equal(validateEntry(entry({ date: "2024-02-29" })).ok, true); // leap day is real
});
test("budget month summary totals by kind/category with net, other months excluded", () => {
  const rows = [
    entry({ id: "a", kind: "income", category: "Salary", amount: 1000, date: "2026-12-01" }),
    entry({ id: "b", amount: 250.5 }), entry({ id: "c", amount: 49.5, date: "2026-12-04" }),
    entry({ id: "d", category: "Transport", amount: 100, date: "2026-12-05" }),
    entry({ id: "e", amount: 999, date: "2026-11-30" }),
  ];
  const s = summariseMonth(rows, "2026-12");
  assert.equal(s.income, 1000); assert.equal(s.expense, 400); assert.equal(s.net, 600);
  assert.equal(s.count, 4); assert.equal(s.incomeCount, 1); assert.equal(s.expenseCount, 3);
  assert.deepEqual(s.byCategory[0], { category: "Salary", kind: "income", total: 1000, count: 1 });
  assert.deepEqual(s.byCategory[1], { category: "Food", kind: "expense", total: 300, count: 2 });
  assert.equal(summariseMonth(rows, "not-a-month").count, 0);
});
test("budget month key helpers", () => {
  assert.equal(monthKey("2026-12-19"), "2026-12"); assert.equal(monthKey("2026-02-30"), "");
  assert.equal(isMonthKey("2026-12"), true); assert.equal(isMonthKey("2026-13"), false);
  assert.equal(shiftMonth("2026-12", 1), "2027-01"); assert.equal(shiftMonth("2026-01", -1), "2025-12");
  assert.equal(shiftMonth("junk", 1), "junk");
});
test("budget CSV neutralises formula injection and quotes fields", () => {
  assert.equal(budgetCsvCell("=SUM(A1:A9)"), "'=SUM(A1:A9)");
  assert.equal(budgetCsvCell("+cmd"), "'+cmd"); assert.equal(budgetCsvCell("-cmd"), "'-cmd");
  assert.equal(budgetCsvCell("@cmd"), "'@cmd"); assert.equal(budgetCsvCell("\tcmd"), "'\tcmd");
  const csv = entriesToCsv([entry({ label: '=HYPERLINK("x")', category: "Food, out" })]);
  assert.match(csv, /^date,label,kind,category,amount\r\n/);
  assert.match(csv, /"'=HYPERLINK\(""x""\)"/); assert.match(csv, /"Food, out"/);
  assert.match(csv, /,250\.50\r\n$/);
});
test("budget stored data is sanitised, de-duplicated and capped; notice is device-only", () => {
  const raw = [entry(), entry(), entry({ id: "bad", amount: -1 }), "junk", null];
  assert.equal(parseEntries(raw).length, 1); assert.deepEqual(parseEntries("nope"), []);
  const many = Array.from({ length: MAX_BUDGET_ENTRIES + 50 }, (_, i) => entry({ id: `e${i}` }));
  assert.equal(parseEntries(many).length, MAX_BUDGET_ENTRIES);
  assert.match(BUDGET_NOTICE, /only in this browser/); assert.match(BUDGET_NOTICE, /not a bank record/);
  assert.match(BUDGET_NOTICE, /holds and moves no money/);
});

test("reminder validation: optional amount, repeat allowlist, real dates", () => {
  assert.equal(validateReminder(reminder()).ok, true);
  assert.equal(validateReminder(reminder({ amount: "" })).value.amount, undefined);
  assert.equal(validateReminder(reminder({ amount: "99.99" })).value.amount, 99.99);
  for (const bad of [reminder({ label: "" }), reminder({ amount: 0 }), reminder({ amount: -1 }),
    reminder({ dueDate: "2026-02-30" }), reminder({ repeat: "weekly" })])
    assert.equal(validateReminder(bad).ok, false, JSON.stringify(bad));
  assert.equal(parseReminders(Array.from({ length: MAX_REMINDERS + 5 }, (_, i) => reminder({ id: `r${i}` }))).length, MAX_REMINDERS);
  assert.match(REMINDERS_NOTICE, /No email, push or SMS reminders are sent/);
});
test("reminder nextDue rolls repeating dates forward, clamping month ends", () => {
  assert.equal(nextDue(reminder({ dueDate: "2026-12-20" }), "2026-12-19"), "2026-12-20");
  assert.equal(nextDue(reminder({ dueDate: "2026-01-15" }), "2026-12-19"), "2027-01-15");
  assert.equal(nextDue(reminder({ dueDate: "2026-01-31" }), "2026-02-01"), "2026-02-28");
  assert.equal(nextDue(reminder({ dueDate: "2026-01-31" }), "2026-03-01"), "2026-03-31"); // original day preserved
  assert.equal(nextDue(reminder({ dueDate: "2024-02-29", repeat: "yearly" }), "2025-03-01"), "2026-02-28");
  assert.equal(nextDue(reminder({ dueDate: "2026-01-01", repeat: "none" }), "2026-12-19"), "2026-01-01");
});
test("reminder status boundaries and sort order", () => {
  const today = "2026-12-19";
  assert.equal(reminderStatus(reminder({ dueDate: "2026-12-18" }), today), "overdue");
  assert.equal(reminderStatus(reminder({ dueDate: "2026-12-19" }), today), "due-soon");
  assert.equal(reminderStatus(reminder({ dueDate: "2026-12-26" }), today), "due-soon"); // exactly 7 days
  assert.equal(reminderStatus(reminder({ dueDate: "2026-12-27" }), today), "upcoming");
  const sorted = sortReminders([
    reminder({ id: "up", label: "Later", dueDate: "2027-02-01" }),
    reminder({ id: "soon", label: "Soon", dueDate: "2026-12-21" }),
    reminder({ id: "over2", label: "B overdue", dueDate: "2026-12-10" }),
    reminder({ id: "over1", label: "A overdue", dueDate: "2026-12-01" }),
  ], today);
  assert.deepEqual(sorted.map((r) => r.id), ["over1", "over2", "soon", "up"]);
});
test("marking done advances repeating reminders past today, removes one-offs", () => {
  assert.equal(advanceReminder(reminder({ dueDate: "2026-01-15" }), "2026-12-19").dueDate, "2027-01-15");
  assert.equal(advanceReminder(reminder({ dueDate: "2026-12-20" }), "2026-12-19").dueDate, "2027-01-20");
  assert.equal(advanceReminder(reminder({ dueDate: "2025-06-01", repeat: "yearly" }), "2026-12-19").dueDate, "2027-06-01");
  assert.equal(advanceReminder(reminder({ repeat: "none" }), "2026-12-19"), null);
});

test("admin summary counts records and pending queues, never money", () => {
  const s = summariseAdmin({
    users: [{ status: "registered" }, { status: "verified" }, { status: "verified" }, {}],
    kycCases: [{ status: "submitted" }, { status: "under_review" }, { status: "approved" }],
    paymentRequests: [
      { status: "pending", type: "deposit", amount: 500000 },
      { status: "pending", type: "withdrawal", amount: 250000 },
      { status: "processing", type: "deposit", amount: 999 },
      { status: "approved", type: "deposit", amount: 123 },
    ],
    supportTickets: [{ status: "new" }, { status: "in_progress" }, { status: "resolved" }],
    products: [{ status: "active" }, { status: "draft" }],
    auditLogs: [{}, {}],
  });
  assert.deepEqual(s.counts, { users: 4, kyc: 3, payments: 4, support: 3, products: 2, auditEvents: 2, total: 18 });
  assert.deepEqual(s.pending, { kyc: 2, payments: 3, deposits: 1, withdrawals: 1, support: 2, total: 7 });
  assert.deepEqual(s.paymentTypes, { deposit: 3, withdrawal: 1, other: 0 });
  assert.deepEqual(s.breakdowns.users[0], { status: "verified", count: 2 });
  assert.ok(s.breakdowns.users.some((r) => r.status === "unknown" && r.count === 1));
  const json = JSON.stringify(s);
  assert.doesNotMatch(json, /500000|250000|amount|balance|revenue/i);
  assert.deepEqual(summariseAdmin(null).counts.total, 0);
  assert.match(ADMIN_REPORTS_NOTICE, /amounts are not summed/);
  assert.doesNotMatch(fs.readFileSync("lib/admin-reports.ts", "utf8"), /\.amount|reduce\([^)]*amount/);
});

test("security page is honest and links the right places", () => {
  const s = fs.readFileSync("app/dashboard/security/page.tsx", "utf8");
  assert.match(s, /requireDashboard/); assert.match(s, /DashboardShell/);
  for (const href of ["/dashboard/settings", "/dashboard/verification", "/dashboard/notifications", "/privacy-choices", "/safety"])
    assert.ok(s.includes(`"${href}"`), href);
  assert.match(s, /Multi-factor authentication \(MFA\)/); assert.match(s, /not configured/);
  assert.match(s, /Document upload/); assert.match(s, /never ask for your password, PIN or a one-time code/);
  assert.match(s, /no money is held, moved or/);
});
test("admin reports page uses requireAdminPage only, counts-only copy, print note", () => {
  const s = fs.readFileSync("app/admin/reports/page.tsx", "utf8");
  assert.match(s, /requireAdminPage/); assert.match(s, /DashboardShell admin/);
  assert.match(s, /summariseAdmin\(overview\)/);
  assert.doesNotMatch(s, /getAdminOverview|monarchis-data|postgres|DATABASE_URL/);
  assert.match(s, /record counts only/i); assert.match(s, /Amounts are\s*\n?\s*not summed|not summed/);
  assert.match(s, /Print command/); assert.match(s, /no balances, money totals/);
});
test("budget/reminders pages follow dashboard pattern; components are device-only", () => {
  for (const [page, comp] of [["app/dashboard/budget/page.tsx", "BudgetTracker"], ["app/dashboard/reminders/page.tsx", "Reminders"]]) {
    const s = fs.readFileSync(page, "utf8");
    assert.match(s, /requireDashboard/); assert.match(s, /DashboardShell/);
    assert.match(s, /force-dynamic/); assert.ok(s.includes(comp));
  }
  const b = fs.readFileSync("components/BudgetTracker.tsx", "utf8");
  assert.match(b, /monarchis-budget-entries|BUDGET_STORAGE_KEY/); assert.match(b, /aria-live/);
  assert.match(b, /new Blob/); assert.match(b, /confirm\(/); assert.match(b, /not a bank statement/);
  const r = fs.readFileSync("components/Reminders.tsx", "utf8");
  assert.match(r, /monarchis-reminders|REMINDERS_STORAGE_KEY/); assert.match(r, /aria-live/);
  assert.match(r, /No notification will be sent/); assert.match(r, /advanceReminder/);
  assert.doesNotMatch(b + r, /fetch\(|XMLHttpRequest/); // device-only: nothing leaves the browser
});
test("status API is honest, public, no-store and never touches the database", () => {
  const s = fs.readFileSync("app/api/status/route.ts", "utf8");
  assert.match(s, /mode: "demo"/); assert.match(s, /moneyMovement: "unavailable"/);
  assert.match(s, /investments: "information-only"/); assert.match(s, /providers: "not-configured"/);
  assert.match(s, /database: "not_checked"/); assert.match(s, /no-store/);
  assert.match(s, /package\.json/);
  assert.doesNotMatch(s, /postgres|monarchis-data|DATABASE_URL|getAdminOverview|getDashboardOverview|auth/);
});
