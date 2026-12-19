import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { BENEFICIARY_ACKNOWLEDGEMENTS, evaluateBeneficiaries } from "../lib/beneficiaries.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

const allAcks = Object.fromEntries(BENEFICIARY_ACKNOWLEDGEMENTS.map(([id]) => [id, true]));
function preview(overrides = {}) {
  return evaluateBeneficiaries({
    people: [{ role: "beneficiary", relationship: "spouse", sharePercent: 100, isMinor: "no", evidenceReady: "yes" }],
    hasWill: "yes", acknowledgements: allAcks, ...overrides,
  });
}
const person = (overrides = {}) => ({
  role: "beneficiary", relationship: "child", sharePercent: 50,
  isMinor: "no", evidenceReady: "yes", ...overrides,
});

test("every nomination is blocked today, no personal detail asked for", () => {
  const result = preview();
  assert.equal(result.status, "blocked");
  const text = result.blockers.join(" ");
  assert.match(text, /No verified account or authorised partner/);
  assert.match(text, /No KYC provider or legal review/);
  assert.match(text, /launch gates are closed/);
  assert.equal(result.warnings.length, 0);
  assert.match(result.summary.join(" "), /No name, date of birth, ID number or contact detail was asked for/);
  assert.match(result.summary.join(" "), /No nomination, joint holding or mandate was recorded/);
  assert.match(result.notice, /not legal or estate advice/);
  assert.match(result.notice, /Never type another person's full legal name/);
});

test("share, role, minor, evidence and will guards", () => {
  assert.match(preview({ people: [person({ sharePercent: 60 })] }).blockers.join(" "), /total 60%, not 100%/);
  assert.match(preview({ people: [person({ sharePercent: 150 })] }).blockers.join(" "), /between 0 and 100/);
  assert.match(preview({ people: [person({ sharePercent: null })] }).warnings.join(" "), /no share percentage/);
  const split = preview({ people: [person(), person({ relationship: "sibling" })] });
  assert.doesNotMatch(split.blockers.join(" "), /not 100%/);
  assert.match(preview({ people: [person({ role: "trusted-contact" })] }).warnings.join(" "), /carries no ownership share/);
  assert.match(preview({ people: [person({ role: "joint-holder", sharePercent: null })] }).warnings.join(" "), /co-own the account/);
  assert.match(preview({ people: [person({ role: "attorney", sharePercent: null, evidenceReady: "no" })] }).warnings.join(" "), /power-of-attorney document itself/);
  assert.match(preview({ people: [person({ isMinor: "yes" })] }).warnings.join(" "), /is a minor/);
  assert.match(preview({ people: [person({ evidenceReady: "unsure" })] }).warnings.join(" "), /not confirmed ready/);
  assert.match(preview({ people: [] }).warnings.join(" "), /intestacy rules/);
  assert.match(preview({ hasWill: "no" }).warnings.join(" "), /No will indicated/);
  assert.match(preview({ acknowledgements: {} }).blockers.join(" "), /Acknowledgements incomplete/);
});

test("routes, search, footer, tools and honest page copy", () => {
  assert.ok(PUBLIC_ROUTES.includes("/beneficiaries"));
  assert.ok(SEARCH_INDEX.some((e) => e.href === "/beneficiaries"));
  assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), /\/beneficiaries/);
  assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), /\/beneficiaries/);
  const page = fs.readFileSync("app/beneficiaries/page.tsx", "utf8");
  assert.match(page, /Rehearse it safely/);
  assert.match(page, /Beneficiary is not joint holder/);
  assert.match(page, /Never type their details here/);
  const component = fs.readFileSync("components/BeneficiariesPreview.tsx", "utf8");
  assert.doesNotMatch(component, /fetch\(|localStorage|sessionStorage/);
  assert.doesNotMatch(component, /type="password"|card number|account number/i);
  assert.match(component, /nothing is submitted/);
});
