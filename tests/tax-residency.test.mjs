import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { TAX_ACKNOWLEDGEMENTS, evaluateTaxResidency } from "../lib/tax-residency.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

const allAcks = Object.fromEntries(TAX_ACKNOWLEDGEMENTS.map(([id]) => [id, true]));
function cert(overrides = {}) {
  return evaluateTaxResidency({
    residences: [{ country: "NG", tinStatus: "have" }],
    citizenships: ["NG"], usPerson: "no", bornInUs: "no",
    acknowledgements: allAcks, ...overrides,
  });
}

test("every self-certification is blocked today, no number asked for", () => {
  const result = cert();
  assert.equal(result.status, "blocked");
  const text = result.blockers.join(" ");
  assert.match(text, /No verified authorised partner or reporting registration/);
  assert.match(text, /No verified account or KYC provider/);
  assert.match(text, /launch gates are closed/);
  assert.equal(result.warnings.length, 0);
  assert.match(result.summary.join(" "), /No TIN, passport or document number was asked for/);
  assert.match(result.summary.join(" "), /nothing.*submitted, accepted or reported|No self-certification was submitted/);
  assert.match(result.notice, /not tax advice/);
  assert.match(result.notice, /Never type a tax identification number/);
});

test("residence, TIN-status, citizenship and US-indicator guards", () => {
  assert.match(cert({ residences: [] }).blockers.join(" "), /No country of tax residence/);
  assert.match(cert({ residences: [{ country: "NGA", tinStatus: "have" }] }).blockers.join(" "), /2-letter country code/);
  assert.match(cert({ residences: [{ country: "NG", tinStatus: "have" }, { country: "ng", tinStatus: "have" }] }).blockers.join(" "), /more than once/);
  assert.match(cert({ residences: [{ country: "NG", tinStatus: "unknown" }] }).warnings.join(" "), /TIN status for NG is unknown/);
  assert.match(cert({ residences: [{ country: "NG", tinStatus: "applied" }] }).warnings.join(" "), /may be restricted/);
  const dual = cert({ residences: [{ country: "NG", tinStatus: "have" }, { country: "GB", tinStatus: "have" }] });
  assert.match(dual.warnings.join(" "), /More than one country of tax residence/);
  assert.match(cert({ citizenships: ["GB"] }).warnings.join(" "), /Citizen of GB but not tax resident/);
  assert.match(cert({ citizenships: [] }).warnings.join(" "), /No citizenship listed/);
  assert.match(cert({ acknowledgements: {} }).blockers.join(" "), /Acknowledgements incomplete/);
  const usNoTin = cert({ residences: [{ country: "US", tinStatus: "applied" }], citizenships: ["US"], usPerson: "yes", bornInUs: "yes" });
  assert.match(usNoTin.blockers.join(" "), /US person without a US TIN/);
  assert.match(cert({ usPerson: "yes" }).warnings.join(" "), /US is not listed as a tax residence/);
  assert.match(cert({ usPerson: "unsure" }).warnings.join(" "), /must be resolved/);
  assert.match(cert({ bornInUs: "yes" }).warnings.join(" "), /Born in the US but not indicating/);
});

test("routes, search, footer, tools and honest page copy", () => {
  assert.ok(PUBLIC_ROUTES.includes("/tax-residency"));
  assert.ok(SEARCH_INDEX.some((e) => e.href === "/tax-residency"));
  assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), /\/tax-residency/);
  assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), /\/tax-residency/);
  const page = fs.readFileSync("app/tax-residency/page.tsx", "utf8");
  assert.match(page, /Rehearse it honestly/);
  assert.match(page, /Residence is not citizenship/);
  assert.match(page, /Never type the number/);
  const component = fs.readFileSync("components/TaxResidencyPreview.tsx", "utf8");
  assert.doesNotMatch(component, /fetch\(|localStorage|sessionStorage/);
  assert.doesNotMatch(component, /type="password"|card number|account number/i);
  assert.match(component, /nothing is submitted/);
});
