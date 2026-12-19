import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  TICKET_ACKNOWLEDGEMENTS, acknowledgementStatus, evaluateOrderTicket, evaluateTicketLimits,
} from "../lib/order-ticket.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

const allAcks = Object.fromEntries(TICKET_ACKNOWLEDGEMENTS.map(([id]) => [id, true]));
function ticket(overrides = {}) {
  return evaluateOrderTicket({
    productId: "stocks-etfs-core", side: "buy", amount: "50000", currency: "NGN",
    country: "NG", kycStatus: "approved", acknowledgements: allAcks,
    suitabilityBand: "balanced", liquidSavings: "500000", ...overrides,
  });
}

test("every ticket is blocked today with full honest reasons", () => {
  const result = ticket();
  assert.equal(result.status, "blocked");
  const text = result.blockers.join(" ");
  assert.match(text, /No verified authorised partner/);
  assert.match(text, /not cleared for your country/);
  assert.match(text, /execution is disabled/);
  assert.match(text, /draft, not cleared/);
  assert.match(result.fees, /Not cleared/);
  assert.doesNotMatch(result.summary.join(" "), /order placed(?!.*no)/i);
  assert.match(result.summary.join(" "), /No order was placed and no money moved/);
  assert.match(result.notice, /never holds customer funds/);
  for (const id of ["crypto-core", "real-estate-core", "agriculture-core", "managed-core"])
    assert.equal(ticket({ productId: id }).status, "blocked");
  assert.match(ticket({ productId: "nope" }).blockers.join(" "), /Unknown product/);
});

test("acknowledgements and draft disclosure can never open a product", () => {
  const missing = ticket({ acknowledgements: {} });
  assert.equal(missing.blockers.filter((b) => b.startsWith("Acknowledgement missing")).length,
    TICKET_ACKNOWLEDGEMENTS.length);
  assert.equal(acknowledgementStatus("stocks-etfs-core", "draft-0").valid, false);
  assert.match(acknowledgementStatus("stocks-etfs-core", "draft-0").reason, /cannot open/);
  assert.equal(acknowledgementStatus("nope").valid, false);
});

test("suitability, concentration and sell-holdings guards", () => {
  assert.match(ticket({ suitabilityBand: "not-taken" }).blockers.join(" "), /not completed/);
  assert.match(ticket({ suitabilityBand: "not-ready" }).blockers.join(" "), /not-ready/);
  const cautiousCrypto = ticket({ productId: "crypto-core", suitabilityBand: "cautious" });
  assert.match(cautiousCrypto.warnings.join(" "), /appropriateness/);
  assert.match(ticket({ amount: "600000" }).blockers.join(" "), /more than the liquid savings/);
  assert.match(ticket({ amount: "300000" }).warnings.join(" "), /60% of your stated liquid savings/);
  assert.match(ticket({ side: "sell" }).blockers.join(" "), /nothing to sell/);
  assert.match(ticket({ side: "sell", verifiedHoldingsValue: "10000" }).blockers.join(" "),
    /more than your stated verified holdings/);
  assert.equal(evaluateTicketLimits("100", "1000").sharePercent, 10);
  assert.match(evaluateTicketLimits("99999999").blockers.join(" "), /preview guardrail/);
  assert.match(ticket({ amount: "0" }).blockers.join(" "), /valid amount/);
  assert.match(ticket({ currency: "NG" }).blockers.join(" "), /3-letter/);
});

test("routes, search, footer, tools and honest page copy", () => {
  assert.ok(PUBLIC_ROUTES.includes("/order-ticket"));
  assert.ok(SEARCH_INDEX.some((e) => e.href === "/order-ticket"));
  assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), /\/order-ticket/);
  assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), /\/order-ticket/);
  const page = fs.readFileSync("app/order-ticket/page.tsx", "utf8");
  assert.match(page, /every order is blocked/);
  assert.match(page, /No fake execution/);
  const component = fs.readFileSync("components/OrderTicket.tsx", "utf8");
  assert.doesNotMatch(component, /fetch\(|localStorage|sessionStorage/);
  assert.match(component, /no order is placed/);
  assert.match(component, /Ticket blocked/);
});
