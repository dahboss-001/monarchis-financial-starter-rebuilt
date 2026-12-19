import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CLOSURE_ACKNOWLEDGEMENTS, evaluateClosure } from "../lib/account-closure.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

const allAcks = Object.fromEntries(CLOSURE_ACKNOWLEDGEMENTS.map(([id]) => [id, true]));
function preview(overrides = {}) {
  return evaluateClosure({
    mode: "transfer-in-specie", hasOpenOrders: "no", hasRecurringPlan: "no",
    hasPendingSettlement: "no", cashBalance: "zero", destinationOwnName: "yes",
    destinationSameCountry: "yes", hasFractionalHoldings: "no",
    hasTaxWrapper: "no", isJointAccount: "no",
    acknowledgements: allAcks, ...overrides,
  });
}

test("every exit is blocked today, no account detail asked for", () => {
  const result = preview();
  assert.equal(result.status, "blocked");
  const text = result.blockers.join(" ");
  assert.match(text, /No verified account or authorised partner/);
  assert.match(text, /No transfer rail/);
  assert.match(text, /launch gates are closed/);
  assert.equal(result.warnings.length, 0);
  assert.match(result.summary.join(" "), /No account number, destination detail or password was asked for/);
  assert.match(result.summary.join(" "), /No account was closed and no transfer instruction was created/);
  assert.match(result.notice, /personal account to 'close' or 'release' funds is running a scam/);
});

test("debt, destination, fractional, wrapper and joint guards", () => {
  assert.match(preview({ cashBalance: "negative" }).blockers.join(" "), /must be settled/);
  assert.match(preview({ cashBalance: "positive" }).warnings.join(" "), /cash usually cannot move in specie/);
  assert.match(preview({ destinationOwnName: "no" }).blockers.join(" "), /not in your own name/);
  assert.match(preview({ mode: "close-withdraw", destinationOwnName: "no" }).blockers.join(" "), /^(?!.*not in your own name)/s);
  assert.match(preview({ hasFractionalHoldings: "yes" }).warnings.join(" "), /cannot transfer in specie/);
  assert.match(preview({ mode: "transfer-cash" }).warnings.join(" "), /time out of the market/);
  assert.match(preview({ hasTaxWrapper: "yes" }).warnings.join(" "), /lose the wrapper's tax treatment/);
  assert.match(preview({ isJointAccount: "yes" }).warnings.join(" "), /every holder's consent/);
  assert.match(preview({ hasOpenOrders: "yes" }).warnings.join(" "), /must be cancelled or allowed to fill/);
  assert.match(preview({ hasRecurringPlan: "yes" }).warnings.join(" "), /payment mandate must be cancelled/);
  assert.match(preview({ hasPendingSettlement: "unsure" }).warnings.join(" "), /Settlement status unsure/);
  assert.match(preview({ destinationSameCountry: "no" }).warnings.join(" "), /cross-border transfers add FX/);
  assert.match(preview({ acknowledgements: {} }).blockers.join(" "), /Acknowledgements incomplete/);
});

test("routes, search, footer, tools and honest page copy", () => {
  assert.ok(PUBLIC_ROUTES.includes("/closure"));
  assert.ok(SEARCH_INDEX.some((e) => e.href === "/closure"));
  assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), /\/closure/);
  assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), /\/closure/);
  const page = fs.readFileSync("app/closure/page.tsx", "utf8");
  assert.match(page, /Leaving should be as easy as joining/);
  assert.match(page, /In specie keeps you invested/);
  assert.match(page, /Never type account details here/);
  const component = fs.readFileSync("components/ClosurePreview.tsx", "utf8");
  assert.doesNotMatch(component, /fetch\(|localStorage|sessionStorage/);
  assert.doesNotMatch(component, /type="password"|card number|account number/i);
  assert.match(component, /nothing is submitted/);
});
