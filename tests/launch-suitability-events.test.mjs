import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { LAUNCH_GATES, evaluateLaunch, launchSummary, newLaunchGateState } from "../lib/launch-gates.ts";
import { SUITABILITY_QUESTIONS, evaluateSuitability } from "../lib/suitability.ts";
import { signPartnerEvent, verifyPartnerSignature, intakePartnerEvent, reconcilePositions } from "../lib/partner-events.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

test("launch gates ship fully closed and need every gate", () => {
  const summary = launchSummary();
  assert.equal(summary.openCount, 0);
  assert.equal(summary.evaluations.length, 5);
  for (const e of summary.evaluations) {
    assert.equal(e.canLaunch, false);
    assert.equal(e.passed.length, 0);
    assert.equal(e.blockers.length, LAUNCH_GATES.length);
  }
  const all = Object.fromEntries(LAUNCH_GATES.map(([id]) => [id, true]));
  assert.equal(evaluateLaunch({ ...newLaunchGateState("crypto-core"), gates: all }).canLaunch, true);
  const missingOwner = { ...all, "owner-approval": false };
  const blocked = evaluateLaunch({ ...newLaunchGateState("crypto-core"), gates: missingOwner });
  assert.equal(blocked.canLaunch, false);
  assert.match(blocked.blockers.join(" "), /owner approval/i);
  assert.equal(evaluateLaunch({ ...newLaunchGateState("nope"), gates: all }).canLaunch, false);
  assert.equal(evaluateLaunch({ productId: "crypto-core", country: "Nigeria", gates: all }).canLaunch, false);
  assert.match(summary.notice, /never holds customer funds/);
});

test("suitability is educational, capped by hard guards", () => {
  assert.equal(evaluateSuitability({}).band, "incomplete");
  const strong = { loss: "buy-more", horizon: "over-5y", emergency: "over-6m", knowledge: "experienced", income: "small" };
  assert.equal(evaluateSuitability(strong).band, "growth-tolerant");
  // No emergency savings caps the band whatever the score.
  assert.equal(evaluateSuitability({ ...strong, emergency: "none" }).band, "not-ready");
  assert.equal(evaluateSuitability({ ...strong, horizon: "under-1y" }).band, "not-ready");
  assert.equal(evaluateSuitability({ ...strong, income: "severe" }).band, "not-ready");
  const weak = { loss: "sell-all", horizon: "1-3y", emergency: "under-3m", knowledge: "new", income: "painful" };
  assert.equal(evaluateSuitability(weak).band, "not-ready");
  assert.match(evaluateSuitability(strong).notice, /not financial advice/);
  assert.match(evaluateSuitability(strong).notice, /Nothing you answer is stored or sent/);
  assert.equal(SUITABILITY_QUESTIONS.length, 5);
});

const SECRET = "test-secret-that-is-at-least-32-chars-long";
function body(overrides = {}) {
  return JSON.stringify({ id: "evt-1", partnerId: "partner-crypto", type: "order.filled",
    occurredAt: new Date().toISOString(), payload: { reference: "abc" }, ...overrides });
}

test("partner webhook intake verifies signature, replay and duplicates", () => {
  const raw = body();
  const sig = signPartnerEvent(SECRET, raw);
  assert.equal(verifyPartnerSignature(SECRET, raw, sig), true);
  assert.equal(verifyPartnerSignature(SECRET, raw + " ", sig), false);
  assert.equal(verifyPartnerSignature(null, raw, sig), false);
  assert.equal(verifyPartnerSignature("short", raw, sig), false);
  const ok = intakePartnerEvent({ secret: SECRET, rawBody: raw, signature: sig, seenEventIds: new Set() });
  assert.equal(ok.accepted, true);
  const dup = intakePartnerEvent({ secret: SECRET, rawBody: raw, signature: sig, seenEventIds: new Set(["evt-1"]) });
  assert.equal(dup.accepted, false); assert.match(dup.reason, /Duplicate/);
  const staleRaw = body({ occurredAt: new Date(Date.now() - 60 * 60 * 1000).toISOString() });
  const stale = intakePartnerEvent({ secret: SECRET, rawBody: staleRaw,
    signature: signPartnerEvent(SECRET, staleRaw), seenEventIds: new Set() });
  assert.equal(stale.accepted, false); assert.match(stale.reason, /replay/);
  const badTypeRaw = body({ type: "money.print" });
  const badType = intakePartnerEvent({ secret: SECRET, rawBody: badTypeRaw,
    signature: signPartnerEvent(SECRET, badTypeRaw), seenEventIds: new Set() });
  assert.equal(badType.accepted, false);
  const unsigned = intakePartnerEvent({ secret: SECRET, rawBody: raw, signature: null, seenEventIds: new Set() });
  assert.equal(unsigned.accepted, false);
});

test("reconciliation matches exactly and flags every break kind", () => {
  const partner = [{ productId: "a", quantity: "1.50000000", currency: "USD" },
    { productId: "b", quantity: "2", currency: "NGN" }];
  assert.equal(reconcilePositions(partner, partner.map((p) => ({ ...p, quantity: p.quantity.replace(/0+$/, "").replace(/\.$/, "") }))).matched, true);
  const breaks = reconcilePositions(partner, [
    { productId: "a", quantity: "1.4", currency: "USD" },
    { productId: "c", quantity: "9", currency: "USD" },
  ]);
  assert.equal(breaks.matched, false);
  assert.deepEqual(breaks.breaks.map((b) => b.kind).sort(),
    ["missing-at-partner", "missing-in-shadow", "quantity-mismatch"]);
  assert.match(breaks.notice, /halt/);
  const fx = reconcilePositions(partner, [
    { productId: "a", quantity: "1.5", currency: "EUR" },
    { productId: "b", quantity: "2", currency: "NGN" },
  ]);
  assert.equal(fx.breaks[0].kind, "currency-mismatch");
  assert.equal(reconcilePositions([], []).matched, true);
});

test("routes, search, footer and honest page copy", () => {
  for (const r of ["/launch-gates", "/suitability"]) {
    assert.ok(PUBLIC_ROUTES.includes(r), r);
    assert.ok(SEARCH_INDEX.some((e) => e.href === r), r);
  }
  const footer = fs.readFileSync("components/SiteFooter.tsx", "utf8");
  assert.match(footer, /\/launch-gates/); assert.match(footer, /\/suitability/);
  const gates = fs.readFileSync("app/launch-gates/page.tsx", "utf8");
  assert.match(gates, /Nothing opens until every gate passes/);
  const checker = fs.readFileSync("components/SuitabilityChecker.tsx", "utf8");
  assert.doesNotMatch(checker, /fetch\(|localStorage|sessionStorage/);
  assert.match(checker, /does not approve you to invest/);
});
