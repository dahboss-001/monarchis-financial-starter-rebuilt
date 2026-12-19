import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  convertCurrency,
  feeCost,
  paymentAffordability,
  savingsChallenge,
} from "../lib/calculators.ts";
import {
  DEFAULT_PREFERENCES,
  nextTextSize,
  nextTheme,
  parsePreferences,
} from "../lib/preferences.ts";

const read = (path) => fs.readFileSync(new URL(`../${path}`, import.meta.url), "utf8");

test("currency conversion uses only the user-entered rate", () => {
  const result = convertCurrency({ amount: 100, rate: 1550 });
  assert.equal(result.converted, 155000);
  assert.ok(Math.abs(result.inverseRate - 1 / 1550) < 1e-12);
  assert.throws(() => convertCurrency({ amount: 100, rate: 0 }), /above 0/);
  assert.throws(() => convertCurrency({ amount: -1, rate: 2 }));
  const component = read("components/Calculators.tsx");
  assert.match(component, /no live exchange rate/i);
});

test("fee checker shows percentage plus fixed fee honestly", () => {
  const result = feeCost({ amount: 50000, percentFee: 1.5, fixedFee: 250 });
  assert.equal(result.percentFee, 750);
  assert.equal(result.totalFee, 1000);
  assert.equal(result.totalCost, 51000);
  assert.equal(result.feeSharePercent, 2);
  assert.throws(() => feeCost({ amount: 100, percentFee: 101, fixedFee: 0 }));
  assert.throws(() => feeCost({ amount: 0, percentFee: 1, fixedFee: 0 }));
});

test("affordability ratio is arithmetic, flags over half of income", () => {
  const ok = paymentAffordability({
    monthlyIncome: 300000, monthlyPayment: 60000, otherMonthlyCommitments: 40000,
  });
  assert.equal(ok.paymentSharePercent, 20);
  assert.equal(ok.remainingIncome, 200000);
  assert.equal(ok.overHalfOfIncome, false);
  const heavy = paymentAffordability({
    monthlyIncome: 100000, monthlyPayment: 60000, otherMonthlyCommitments: 0,
  });
  assert.equal(heavy.overHalfOfIncome, true);
  assert.match(read("components/Calculators.tsx"), /not<\/strong> a lending decision/);
});

test("savings challenge is contributions only", () => {
  const result = savingsChallenge({ startAmount: 1000, weeklyIncrease: 500, weeks: 52 });
  assert.equal(result.totalSaved, 52 * 1000 + (500 * 52 * 51) / 2);
  assert.equal(result.finalWeekAmount, 1000 + 500 * 51);
  assert.throws(() => savingsChallenge({ startAmount: 0, weeklyIncrease: 1, weeks: 4 }));
  assert.throws(() => savingsChallenge({ startAmount: 1, weeklyIncrease: 1, weeks: 261 }));
});

test("preferences parse defensively and cycle", () => {
  assert.deepEqual(parsePreferences(null), DEFAULT_PREFERENCES);
  assert.deepEqual(parsePreferences("not json"), DEFAULT_PREFERENCES);
  assert.deepEqual(parsePreferences('{"theme":"light","textSize":"large"}'), {
    theme: "light", textSize: "large",
  });
  assert.deepEqual(parsePreferences('{"theme":"neon","textSize":"huge"}'), DEFAULT_PREFERENCES);
  assert.equal(nextTheme("dark"), "light");
  assert.equal(nextTextSize("normal"), "large");
  assert.equal(nextTextSize("extra-large"), "normal");
});

test("error pages, feed and share image stay honest", () => {
  for (const path of ["app/error.tsx", "app/global-error.tsx", "app/dashboard/error.tsx", "app/admin/error.tsx"]) {
    const source = read(path);
    assert.match(source, /never asks|never share/i, path);
    assert.doesNotMatch(source, /account (is|was) locked/i, path);
  }
  const feed = read("app/feed.xml/route.ts");
  assert.match(feed, /application\/rss\+xml/);
  assert.match(feed, /not financial advice/);
  assert.doesNotMatch(feed, /monarchis\.(com|ng|io)/);
  const og = read("app/opengraph-image.tsx");
  assert.match(og, /No deposits, money movement or live investments/);
});

test("layout structured data claims no licence, address or rating", () => {
  const layout = read("app/layout.tsx");
  assert.match(layout, /"@type": "WebSite"/);
  assert.doesNotMatch(layout, /aggregateRating|PostalAddress|BankOrCreditUnion/);
  assert.match(layout, /monarchis-preferences/);
});

test("print stylesheet hides chrome and keeps content readable", () => {
  const css = read("app/globals.css");
  assert.match(css, /@media print/);
  assert.match(css, /html\[data-theme="light"\]/);
  assert.match(css, /html\[data-text-size="extra-large"\]/);
});
