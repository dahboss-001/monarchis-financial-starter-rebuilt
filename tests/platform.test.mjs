import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  ASSET_CATEGORIES, CATALOGUE, PARTNERS, EXECUTION_ENABLED, PLATFORM_NOTICE,
  adapterFor, evaluateEligibility, createOrderIntent, transitionKyc,
  portfolioSummary, appendAuditEvent, verifyAuditChain,
} from "../lib/platform.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";

test("catalogue covers 5 categories, none available, no partner claimed", () => {
  assert.equal(CATALOGUE.length, 5);
  assert.deepEqual(CATALOGUE.map((p) => p.category).sort(), [...ASSET_CATEGORIES].sort());
  for (const p of CATALOGUE) assert.equal(p.status, "unavailable");
  for (const partner of PARTNERS) {
    assert.equal(partner.status, "not-configured");
    assert.equal(partner.legalName, null);
    assert.equal(partner.licenceReference, null);
  }
  assert.match(PLATFORM_NOTICE, /not itself licensed/);
  assert.equal(EXECUTION_ENABLED, false);
});

test("eligibility fails closed without verified partner/rule/KYC", () => {
  const product = CATALOGUE[0];
  const partner = PARTNERS[0];
  const r = evaluateEligibility({ product, partner, country: "NG", kycStatus: "approved" });
  assert.equal(r.outcome, "unavailable");
  assert.ok(r.reasons.length >= 3);
  assert.equal(evaluateEligibility({ product, partner, country: null, kycStatus: "not-started" }).outcome, "unavailable");
});

test("eligibility available only with verified partner + enabled rule + KYC", () => {
  const product = { ...CATALOGUE[0], status: "available" };
  const partner = { ...PARTNERS[0], status: "verified", legalName: "Example Broker Ltd", licenceReference: "EX-1" };
  const rules = [{ productId: product.id, country: "NG", partnerId: product.partnerId, status: "enabled", effectiveFrom: "2026-01-01", effectiveTo: null, disclosureVersion: product.disclosureVersion }];
  const ok = evaluateEligibility({ product, partner, country: "NG", kycStatus: "approved", rules, now: new Date("2026-12-19") });
  assert.equal(ok.outcome, "available");
  // Wrong country, stale disclosure, unapproved KYC all fail closed.
  assert.equal(evaluateEligibility({ product, partner, country: "GH", kycStatus: "approved", rules }).outcome, "unavailable");
  assert.equal(evaluateEligibility({ product, partner, country: "NG", kycStatus: "under-review", rules }).outcome, "unavailable");
  assert.equal(evaluateEligibility({ product, partner, country: "NG", kycStatus: "approved", rules: [{ ...rules[0], disclosureVersion: "old" }] }).outcome, "unavailable");
});

test("order intent is blocked and never executes", () => {
  const intent = createOrderIntent({ product: CATALOGUE[1], partner: PARTNERS[1], country: "NG", kycStatus: "approved", side: "buy", amount: "10000", currency: "NGN", idempotencyKey: "test-key-123" });
  assert.equal(intent.status, "blocked");
  assert.ok(intent.reasons.some((r) => /execution is disabled/.test(r)));
  const bad = createOrderIntent({ product: CATALOGUE[1], partner: PARTNERS[1], country: "NG", kycStatus: "approved", side: "buy", amount: "-5", currency: "ngn", idempotencyKey: "x" });
  assert.ok(bad.reasons.length > intent.reasons.length);
});

test("partner adapter fails closed", async () => {
  const adapter = adapterFor("crypto");
  assert.equal((await adapter.health()).ok, false);
  await assert.rejects(() => adapter.placeOrder({ productId: "x", side: "buy", amount: "1", currency: "NGN", idempotencyKey: "k1234567" }), /unavailable/);
  await assert.rejects(() => adapter.quote("x"), /unavailable/);
  assert.equal((await adapter.handleWebhook({}, null)).accepted, false);
});

test("KYC workflow transitions are guarded", () => {
  assert.equal(transitionKyc("not-started", "submitted"), "submitted");
  assert.equal(transitionKyc("under-review", "approved"), "approved");
  assert.throws(() => transitionKyc("not-started", "approved"), /cannot move/);
  assert.throws(() => transitionKyc("approved", "submitted"), /cannot move/);
});

test("portfolio honest empty + audit chain tamper-evident", () => {
  const summary = portfolioSummary([]);
  assert.equal(summary.count, 0);
  assert.match(summary.notice, /No verified holdings/);
  let log = appendAuditEvent([], { actor: "system", action: "eligibility.checked", detail: "NG stocks-etfs unavailable" });
  log = appendAuditEvent(log, { actor: "admin", action: "gate.reviewed", detail: "kept off" });
  assert.equal(verifyAuditChain(log), true);
  const tampered = [{ ...log[0], detail: "changed" }, log[1]];
  assert.equal(verifyAuditChain(tampered), false);
});

test("platform page wired, honest copy, no live/licensed claim", () => {
  assert.ok(PUBLIC_ROUTES.includes("/platform"));
  const page = fs.readFileSync("app/platform/page.tsx", "utf8");
  assert.match(page, /Not available yet/);
  assert.match(page, /no partner is claimed/);
  assert.doesNotMatch(page, /licensed by|start investing now|guaranteed/i);
  const dash = fs.readFileSync("app/dashboard/investments/page.tsx", "utf8");
  assert.match(dash, /orders blocked/);
});
