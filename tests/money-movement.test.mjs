import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  FUNDING_ACKNOWLEDGEMENTS, evaluateMoneyMovement, methodStatus,
} from "../lib/money-movement.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

const allAcks = Object.fromEntries(FUNDING_ACKNOWLEDGEMENTS.map(([id]) => [id, true]));
function money(overrides = {}) {
  return evaluateMoneyMovement({
    direction: "fund", method: "bank-transfer", amount: "50000",
    currency: "NGN", accountCurrency: "NGN", country: "NG",
    kycStatus: "approved", acknowledgements: allAcks, ...overrides,
  });
}

test("every instruction is blocked today with full honest reasons", () => {
  const result = money();
  assert.equal(result.status, "blocked");
  const text = result.blockers.join(" ");
  assert.match(text, /No verified authorised partner or payment rail/);
  assert.match(text, /No verified client account/);
  assert.match(text, /screening are not configured/);
  assert.match(text, /not cleared/);
  assert.match(result.fees, /Not cleared/);
  assert.match(result.settlement, /no settlement time is promised/);
  assert.match(result.destination, /Never a personal account/);
  assert.match(result.summary.join(" "), /No instruction was sent and no money moved/);
  assert.match(result.notice, /never holds customer funds/);
  assert.match(result.notice, /publishes no account details/);
  assert.equal(money({ direction: "withdraw", verifiedBalance: "100000" }).status, "blocked");
});

test("own-name, cash, card and crypto method rules", () => {
  assert.match(money({ method: "cash" }).blockers.join(" "), /Cash .* never accepted/);
  assert.match(money({ method: "third-party" }).blockers.join(" "), /Third-party payments are refused/);
  assert.match(money({ direction: "withdraw", method: "card", verifiedBalance: "100000" }).blockers.join(" "),
    /Withdrawals do not go to cards/);
  assert.match(methodStatus("card", "fund").warnings.join(" "), /cash advance/);
  assert.match(methodStatus("crypto-transfer", "fund").warnings.join(" "), /irreversible/);
  const missing = money({ acknowledgements: {} });
  assert.equal(missing.blockers.filter((b) => b.startsWith("Acknowledgement missing")).length,
    FUNDING_ACKNOWLEDGEMENTS.length);
});

test("amount, KYC, currency, large-amount and withdrawal guards", () => {
  assert.match(money({ kycStatus: "submitted" }).blockers.join(" "), /not approved/);
  assert.match(money({ amount: "0" }).blockers.join(" "), /valid amount/);
  assert.match(money({ amount: "99999999" }).blockers.join(" "), /preview guardrail/);
  assert.match(money({ amount: "2000000" }).warnings.join(" "), /source-of-funds/);
  assert.match(money({ currency: "NG" }).blockers.join(" "), /3-letter/);
  assert.match(money({ accountCurrency: "USD" }).warnings.join(" "), /Currency mismatch/);
  assert.match(money({ direction: "withdraw" }).blockers.join(" "), /nothing to withdraw/);
  assert.match(money({ direction: "withdraw", verifiedBalance: "10000" }).blockers.join(" "),
    /more than your stated verified balance/);
});

test("routes, search, footer, tools and honest page copy", () => {
  assert.ok(PUBLIC_ROUTES.includes("/funding"));
  assert.ok(SEARCH_INDEX.some((e) => e.href === "/funding"));
  assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), /\/funding/);
  assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), /\/funding/);
  const page = fs.readFileSync("app/funding/page.tsx", "utf8");
  assert.match(page, /blocked honestly today/);
  assert.match(page, /Never through Monarchis/);
  const component = fs.readFileSync("components/MoneyMovementPreview.tsx", "utf8");
  assert.doesNotMatch(component, /fetch\(|localStorage|sessionStorage/);
  assert.doesNotMatch(component, /account number|sort code|IBAN|card number/i);
  assert.match(component, /no money is moved/);
  assert.match(component, /Instruction blocked/);
});
