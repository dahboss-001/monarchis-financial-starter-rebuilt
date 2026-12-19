import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CORPORATE_ACTION_ACKNOWLEDGEMENTS, evaluateCorporateAction } from "../lib/corporate-actions.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

const allAcks = Object.fromEntries(CORPORATE_ACTION_ACKNOWLEDGEMENTS.map(([id]) => [id, true]));
function preview(overrides = {}) {
  return evaluateCorporateAction({
    event: "dividend-election", election: "cash", heldOnRecordDate: "yes",
    deadline: "future", hasFractionalHoldings: "no", incomeCurrency: "same",
    hasTaxWrapper: "no", cashAvailable: "yes",
    acknowledgements: allAcks, ...overrides,
  });
}

test("every corporate action is blocked today, no holding detail asked for", () => {
  const result = preview();
  assert.equal(result.status, "blocked");
  const text = result.blockers.join(" ");
  assert.match(text, /No verified account or holdings record/);
  assert.match(text, /No authorised partner\/custodian corporate-actions feed/);
  assert.match(text, /launch gates are closed/);
  assert.match(result.warnings.join(" "), /Withholding tax may be deducted at source/);
  assert.match(result.summary.join(" "), /No company, ticker, account number or password was asked for/);
  assert.match(result.summary.join(" "), /No election, payment or vote instruction was created/);
  assert.match(result.notice, /never pay a fee to 'claim' a dividend/);
});

test("record date, deadline, election validity and funding guards", () => {
  assert.match(preview({ heldOnRecordDate: "no" }).blockers.join(" "), /Not held on the record date/);
  assert.match(preview({ deadline: "passed" }).blockers.join(" "), /deadline has passed/);
  assert.match(preview({ deadline: "passed", election: "default" }).blockers.join(" "), /^(?!.*deadline has passed)/s);
  assert.match(preview({ event: "split", election: "cash" }).blockers.join(" "), /not offered for this type/);
  assert.match(preview({ event: "shareholder-vote", election: "reinvest" }).blockers.join(" "), /not offered for this type/);
  assert.match(preview({ event: "rights-issue", election: "subscribe", cashAvailable: "no" }).blockers.join(" "), /No cash available to subscribe/);
  assert.match(preview({ event: "rights-issue", election: "default" }).warnings.join(" "), /lapses worthless/);
  assert.match(preview({ election: "default" }).warnings.join(" "), /Default option selected/);
  assert.match(preview({ event: "dividend-election", election: "reinvest" }).warnings.join(" "), /cannot be known in advance/);
  assert.match(preview({ event: "tender-offer", election: "tender" }).warnings.join(" "), /scaled back \(prorated\)/);
  assert.match(preview({ event: "split", election: "default" }).warnings.join(" "), /does not by itself change the value/);
  assert.match(preview({ event: "return-of-capital", election: "cash" }).warnings.join(" "), /not the same as income/);
  assert.match(preview({ hasFractionalHoldings: "yes" }).warnings.join(" "), /cash-in-lieu/);
  assert.match(preview({ incomeCurrency: "different" }).warnings.join(" "), /conversion adds FX cost/);
  assert.match(preview({ hasTaxWrapper: "yes" }).warnings.join(" "), /reclaiming withholding tax may be limited/);
  assert.match(preview({ acknowledgements: {} }).blockers.join(" "), /Acknowledgements incomplete/);
});

test("routes, search, footer, tools and honest page copy", () => {
  assert.ok(PUBLIC_ROUTES.includes("/corporate-actions"));
  assert.ok(SEARCH_INDEX.some((e) => e.href === "/corporate-actions"));
  assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), /\/corporate-actions/);
  assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), /\/corporate-actions/);
  const page = fs.readFileSync("app/corporate-actions/page.tsx", "utf8");
  assert.match(page, /no silent defaults/);
  assert.match(page, /The record date decides/);
  assert.match(page, /Never pay to claim what you own/);
  const component = fs.readFileSync("components/CorporateActionsPreview.tsx", "utf8");
  assert.doesNotMatch(component, /fetch\(|localStorage|sessionStorage/);
  assert.doesNotMatch(component, /type="password"|type="text"/i);
  assert.match(component, /nothing is submitted/);
});
