import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { RECURRING_ACKNOWLEDGEMENTS, evaluateRecurringPlan } from "../lib/recurring-plan.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

const allAcks = Object.fromEntries(RECURRING_ACKNOWLEDGEMENTS.map(([id]) => [id, true]));
function plan(overrides = {}) {
  return evaluateRecurringPlan({
    category: "stocks-etfs", frequency: "monthly", amount: 50000, currency: "NGN",
    start: "2027-01-01", payments: 24, annualIncreasePercent: 0,
    monthlyIncome: 400000, suitability: "ready", acknowledgements: allAcks, ...overrides,
  }, new Date("2026-12-19T00:00:00Z"));
}

test("every recurring plan is blocked today, contributions arithmetic only", () => {
  const result = plan();
  assert.equal(result.status, "blocked");
  const text = result.blockers.join(" ");
  assert.match(text, /No verified authorised partner/);
  assert.match(text, /No payment mandate or collection rail/);
  assert.match(text, /launch gates are closed/);
  assert.equal(result.monthlyEquivalent, 50000);
  assert.equal(result.totalContributions, 1200000);
  assert.equal(result.schedule.length, 12);
  assert.equal(result.schedule[0].date, "2027-01-01");
  assert.equal(result.schedule[11].date, "2027-12-01");
  assert.match(result.summary.join(" "), /no growth or return projected/);
  assert.match(result.summary.join(" "), /nothing will be collected/);
  assert.match(result.notice, /no payment mandate is set up/);
  assert.match(result.notice, /does not guarantee a profit/);
});

test("schedule, increase, affordability and acknowledgement guards", () => {
  const weekly = plan({ frequency: "weekly", amount: 10000, payments: 4 });
  assert.equal(weekly.schedule[1].date, "2027-01-08");
  assert.equal(weekly.monthlyEquivalent, 43333.33);
  const increased = plan({ payments: 24, annualIncreasePercent: 10 });
  assert.ok(increased.totalContributions > 1200000);
  assert.match(plan({ acknowledgements: {} }).blockers.join(" "), /Acknowledgements incomplete/);
  assert.match(plan({ suitability: "not-taken" }).blockers.join(" "), /not taken/);
  assert.match(plan({ suitability: "not-ready" }).blockers.join(" "), /not-ready/);
  assert.match(plan({ monthlyIncome: 40000 }).blockers.join(" "), /more than the stated monthly income/);
  assert.match(plan({ monthlyIncome: 150000 }).warnings.join(" "), /over 25%/);
  assert.match(plan({ monthlyIncome: 0 }).warnings.join(" "), /affordability was not checked/);
  assert.match(plan({ amount: 0 }).blockers.join(" "), /positive number/);
  assert.match(plan({ payments: 0 }).blockers.join(" "), /whole number/);
  assert.match(plan({ start: "2026-01-31" }).warnings.join(" "), /in the past/);
  assert.match(plan({ start: "2027-01-31" }).warnings.join(" "), /after the 28th/);
  const jan31 = plan({ start: "2027-01-31", payments: 3 });
  assert.equal(jan31.schedule[1].date, "2027-02-28");
  assert.equal(jan31.schedule[2].date, "2027-03-31");
});

test("routes, search, footer, tools and honest page copy", () => {
  assert.ok(PUBLIC_ROUTES.includes("/recurring"));
  assert.ok(SEARCH_INDEX.some((e) => e.href === "/recurring"));
  assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), /\/recurring/);
  assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), /\/recurring/);
  const page = fs.readFileSync("app/recurring/page.tsx", "utf8");
  assert.match(page, /without the fairy tale/);
  assert.match(page, /Contributions only/);
  assert.match(page, /No mandate exists/);
  const component = fs.readFileSync("components/RecurringPlanPreview.tsx", "utf8");
  assert.doesNotMatch(component, /fetch\(|localStorage|sessionStorage/);
  assert.doesNotMatch(component, /type="password"|card number|account number/i);
  assert.match(component, /no plan or mandate is created/);
});
