import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { STATEMENT_SECTIONS, evaluateStatement } from "../lib/statements.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

const allSections = Object.fromEntries(STATEMENT_SECTIONS.map(([id]) => [id, true]));
function statement(overrides = {}) {
  return evaluateStatement({
    type: "monthly", start: "2026-01-01", end: "2026-01-31",
    currency: "NGN", category: "all", sections: allSections, ...overrides,
  }, new Date("2026-12-19T00:00:00Z"));
}

test("every statement is unavailable today with honest-empty sections", () => {
  const result = statement();
  assert.equal(result.status, "unavailable");
  const text = result.blockers.join(" ");
  assert.match(text, /No verified authorised partner\/custodian/);
  assert.match(text, /No verified client account/);
  assert.match(text, /Reconciliation has not run/);
  assert.equal(result.sectionRows.length, STATEMENT_SECTIONS.length);
  assert.ok(result.sectionRows.every((r) => /honestly empty/.test(r.state)));
  assert.match(result.summary.join(" "), /no balance or return shown/);
  assert.match(result.summary.join(" "), /No official statement was issued/);
  assert.match(result.notice, /not an official statement, bank statement or tax document/);
  assert.match(result.authenticity, /never trust a statement file/);
  assert.match(result.csv, /statement_type/);
  assert.match(result.csv, /Preview only/);
});

test("tax-year, period, currency and section guards", () => {
  assert.match(statement({ type: "tax-year" }).blockers.join(" "), /Tax reporting is not configured/);
  assert.match(statement({ start: "2026-02-01", end: "2026-01-01" }).blockers.join(" "), /end is before/);
  assert.match(statement({ start: "2026-02-30" }).blockers.join(" "), /valid dates/);
  assert.match(statement({ start: "2020-01-01", end: "2026-01-01" }).blockers.join(" "), /preview limit/);
  assert.match(statement({ currency: "NG" }).blockers.join(" "), /3-letter/);
  assert.match(statement({ sections: {} }).blockers.join(" "), /at least one statement section/);
  assert.match(statement({ end: "2027-01-31" }).warnings.join(" "), /future/);
  assert.match(statement({ type: "quarterly" }).warnings.join(" "), /calendar quarter/);
  const one = statement({ category: "crypto", sections: { holdings: true } });
  assert.equal(one.sectionRows.length, 1);
  assert.match(one.summary.join(" "), /Crypto/);
});

test("routes, search, footer, tools and honest page copy", () => {
  assert.ok(PUBLIC_ROUTES.includes("/statements"));
  assert.ok(SEARCH_INDEX.some((e) => e.href === "/statements"));
  assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), /\/statements/);
  assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), /\/statements/);
  const page = fs.readFileSync("app/statements/page.tsx", "utf8");
  assert.match(page, /cannot be faked/);
  assert.match(page, /Partner is source of truth/);
  assert.match(page, /No invented balances/);
  const component = fs.readFileSync("components/StatementPreview.tsx", "utf8");
  assert.doesNotMatch(component, /fetch\(|localStorage|sessionStorage/);
  assert.match(component, /no official document is issued/);
  assert.match(component, /honestly empty/);
});
