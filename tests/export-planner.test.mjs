import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { parseDataset, parseFormat, csvCell, toCsv, exportBundle, sanitizeRecords } from "../lib/export-records.ts";
import { planGoal } from "../lib/goal-planner.ts";
test("export allowlists reject unknown dataset/format", () => {
  assert.equal(parseDataset("support"), "support"); assert.equal(parseDataset("../users"), null);
  assert.equal(parseFormat("csv"), "csv"); assert.equal(parseFormat("xml"), null);
});
test("csv escapes quotes/newlines and neutralises formulas", () => {
  assert.equal(csvCell('a,"b"\nc'), '"a,""b""\nc"');
  assert.equal(csvCell("=SUM(A1:A9)"), "'=SUM(A1:A9)");
  assert.equal(csvCell("@cmd"), "'@cmd"); assert.equal(csvCell(42), "42");
});
test("export strips internal ids and caps rows", () => {
  const rows = [{ id: "p1", type: "deposit", amount: 5, currency: "NGN", paymentMethod: "card", status: "pending", note: "x", createdAt: "2026-01-01", ownerId: "SECRET", idempotencyKey: "KEY", email: "a@b.c" }];
  const csv = toCsv("payment-requests", rows);
  assert.doesNotMatch(csv, /SECRET|KEY|a@b\.c/); assert.match(csv, /^id,type,amount/);
  assert.equal(sanitizeRecords("support", Array.from({length: 1500}, (_,i)=>({id:String(i)}))).length, 1000);
});
test("bundle is honest: not a statement, no money moved", () => {
  const b = exportBundle({ paymentRequests: [], kycCases: [], supportTickets: [] }, "2026-12-19T00:00:00Z");
  assert.match(b.notice, /not a bank statement/); assert.match(b.notice, /no money was held/);
});
test("export route requires auth, rate-limits, no-store attachment", () => {
  const s = fs.readFileSync("app/api/dashboard/export/route.ts", "utf8");
  assert.match(s, /getCurrentSessionUser/); assert.match(s, /status: 401/);
  assert.match(s, /rateLimit\(request, "records-export", 20\)/);
  assert.match(s, /no-store/); assert.match(s, /Content-Disposition/);
  assert.doesNotMatch(s, /getAdminOverview|ADMIN_EMAILS/);
});
test("goal planner contributions-only arithmetic", () => {
  const p = planGoal({ target: 120000, alreadySaved: 20000, monthly: 10000, months: 10 });
  assert.equal(p.remaining, 100000); assert.equal(p.requiredMonthly, 10000);
  assert.equal(p.projectedContributions, 120000); assert.equal(p.onTrack, true); assert.equal(p.shortfall, 0);
  const q = planGoal({ target: 100, alreadySaved: 150, monthly: 0, months: 1 });
  assert.equal(q.remaining, 0); assert.equal(q.onTrack, true);
});
test("goal planner rejects invalid input, promises no return", () => {
  assert.throws(() => planGoal({ target: 0, alreadySaved: 0, monthly: 1, months: 1 }));
  assert.throws(() => planGoal({ target: 10, alreadySaved: 0, monthly: -1, months: 1 }));
  assert.throws(() => planGoal({ target: 10, alreadySaved: 0, monthly: 1, months: 0 }));
  assert.throws(() => planGoal({ target: 10, alreadySaved: 0, monthly: 1, months: 2.5 }));
  const s = fs.readFileSync("lib/goal-planner.ts", "utf8");
  assert.match(s, /no interest or investment return/); assert.match(s, /not financial advice/);
});
test("dashboard nav exposes planner and export", () => {
  const s = fs.readFileSync("components/DashboardShell.tsx", "utf8");
  assert.match(s, /\/dashboard\/planner/); assert.match(s, /\/dashboard\/export/);
});
