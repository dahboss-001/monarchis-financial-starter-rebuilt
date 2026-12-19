import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  CALCULATOR_DISCLAIMER,
  planEmergencyFund,
  planRepayment,
  splitBudget,
} from "../lib/calculators.ts";
import { PUBLIC_ROUTES, sitemapUrls } from "../lib/site-routes.ts";

test("emergency fund arithmetic is contributions-only and validated", () => {
  const plan = planEmergencyFund({
    monthlyEssentials: 150000, monthsCover: 3, alreadySetAside: 150000, saveOverMonths: 10,
  });
  assert.equal(plan.target, 450000);
  assert.equal(plan.remaining, 300000);
  assert.equal(plan.monthlyNeeded, 30000);
  assert.equal(plan.currentCoverMonths, 1);
  assert.equal(plan.alreadyCovered, false);
  const covered = planEmergencyFund({
    monthlyEssentials: 100, monthsCover: 2, alreadySetAside: 500, saveOverMonths: 12,
  });
  assert.equal(covered.remaining, 0);
  assert.equal(covered.monthlyNeeded, 0);
  assert.equal(covered.alreadyCovered, true);
  assert.throws(() => planEmergencyFund({
    monthlyEssentials: 0, monthsCover: 3, alreadySetAside: 0, saveOverMonths: 12,
  }), /above 0/);
  assert.throws(() => planEmergencyFund({
    monthlyEssentials: 100, monthsCover: 25, alreadySetAside: 0, saveOverMonths: 12,
  }), /1 to 24/);
  assert.throws(() => planEmergencyFund({
    monthlyEssentials: Number.NaN, monthsCover: 3, alreadySetAside: 0, saveOverMonths: 12,
  }));
  assert.throws(() => planEmergencyFund({
    monthlyEssentials: 100, monthsCover: 3, alreadySetAside: -1, saveOverMonths: 12,
  }));
});

test("budget split requires user percentages totalling 100", () => {
  const split = splitBudget({
    monthlyIncome: 300000, needsPercent: 50, wantsPercent: 30, savingsPercent: 20,
  });
  assert.deepEqual([split.needs, split.wants, split.savings], [150000, 90000, 60000]);
  assert.equal(split.needs + split.wants + split.savings, 300000);
  assert.throws(() => splitBudget({
    monthlyIncome: 300000, needsPercent: 50, wantsPercent: 30, savingsPercent: 10,
  }), /add up to 100% \(they currently add up to 90%\)/);
  assert.throws(() => splitBudget({
    monthlyIncome: 0, needsPercent: 50, wantsPercent: 30, savingsPercent: 20,
  }), /above 0/);
  assert.throws(() => splitBudget({
    monthlyIncome: 100, needsPercent: 101, wantsPercent: 0, savingsPercent: -1,
  }), /0 to 100/);
});

test("repayment timeline assumes no interest or fees and flags very long terms", () => {
  const plan = planRepayment({ balance: 500000, monthlyPayment: 25000, extraMonthly: 0 });
  assert.equal(plan.months, 20);
  assert.equal(plan.finalPayment, 25000);
  const uneven = planRepayment({ balance: 1000, monthlyPayment: 300, extraMonthly: 100 });
  assert.equal(uneven.totalMonthly, 400);
  assert.equal(uneven.months, 3);
  assert.equal(uneven.finalPayment, 200);
  assert.equal(uneven.veryLongTerm, false);
  const slow = planRepayment({ balance: 1000000, monthlyPayment: 1000, extraMonthly: 0 });
  assert.equal(slow.months, 1000);
  assert.equal(slow.veryLongTerm, true);
  assert.throws(() => planRepayment({ balance: 100, monthlyPayment: 0, extraMonthly: 0 }), /above 0/);
  assert.throws(() => planRepayment({ balance: -5, monthlyPayment: 10, extraMonthly: 0 }));
});

test("calculators page is public, honest and stores/sends nothing", () => {
  assert.ok(PUBLIC_ROUTES.includes("/calculators"));
  assert.ok(sitemapUrls("https://example.com").includes("https://example.com/calculators"));
  assert.match(CALCULATOR_DISCLAIMER, /not financial, investment, tax or legal advice/);
  assert.match(CALCULATOR_DISCLAIMER, /not stored or sent anywhere/);
  assert.match(CALCULATOR_DISCLAIMER, /no interest or investment return/);
  const footer = fs.readFileSync("components/SiteFooter.tsx", "utf8");
  assert.match(footer, /href="\/calculators"/);
  const page = fs.readFileSync("app/calculators/page.tsx", "utf8");
  assert.match(page, /Nothing you type is stored or sent anywhere/);
  const component = fs.readFileSync("components/Calculators.tsx", "utf8");
  assert.doesNotMatch(component, /localStorage|fetch\(|sessionStorage/);
  assert.match(component, /no interest, fees or charges/);
  assert.match(component, /not a recommendation/);
  assert.match(component, /aria-live="polite"/);
  assert.match(component, /role="alert"/);
});
