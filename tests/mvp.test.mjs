import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { evaluateMvp, MVP_ITEMS, MVP_OWNER_DECISIONS } from "../lib/mvp.ts";
import { DATA_RIGHT_ACKS, evaluateDataRight } from "../lib/data-rights.ts";
import { BUSINESS_ACKS, evaluateBusinessOnboarding } from "../lib/business-onboarding.ts";
import { evaluateFees } from "../lib/fees.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";

const acks = (list) => Object.fromEntries(list.map(([id]) => [id, true]));

test("MVP aggregator: built locally is never launch-ready", () => {
  const mvp = evaluateMvp();
  assert.equal(mvp.launchReady, false);
  assert.equal(mvp.gatesPassed, 0);
  assert.equal(mvp.productsOpen, 0);
  assert.equal(mvp.builtLocal + mvp.blocked, mvp.total);
  assert.ok(mvp.builtLocal >= 14);
  assert.ok(mvp.counts.blockedPartner >= 1 && mvp.counts.blockedLegal >= 1);
  assert.ok(mvp.counts.blockedDb >= 1 && mvp.counts.blockedOwner >= 1 && mvp.counts.blockedProvider >= 1);
  assert.match(mvp.definition, /one product category in Nigeria/);
  assert.match(mvp.definition, /never holds customer funds/);
  assert.match(mvp.notice, /Not launch-ready/);
  assert.equal(new Set(MVP_ITEMS.map((i) => i.id)).size, MVP_ITEMS.length);
  assert.ok(MVP_OWNER_DECISIONS.length >= 6);
  assert.match(MVP_OWNER_DECISIONS[0], /schema verification/);
});

test("data rights blocked, identity/retention/partner guards, no detail asked", () => {
  const base = { type: "erasure", identityVerified: "yes", onBehalfOfAnother: "no", accountOpen: "yes", legalHold: "yes", partnerHoldsData: "yes", acknowledgements: acks(DATA_RIGHT_ACKS) };
  const r = evaluateDataRight(base);
  assert.equal(r.status, "blocked");
  assert.match(r.blockers.join(" "), /No verified privacy/);
  assert.match(r.warnings.join(" "), /account usually must close first/);
  assert.match(r.warnings.join(" "), /Legal hold/);
  assert.match(r.summary.join(" "), /No name, email, ID number or document was asked for/);
  assert.match(evaluateDataRight({ ...base, identityVerified: "no" }).blockers.join(" "), /Identity not verified/);
  assert.match(evaluateDataRight({ ...base, type: "marketing-opt-out" }).warnings.join(" "), /not essential service/);
  assert.match(evaluateDataRight({ ...base, acknowledgements: {} }).blockers.join(" "), /Acknowledgements incomplete/);
});

test("business KYB blocked, UBO/registration/own-name guards, no detail asked", () => {
  const base = { entityType: "limited-company", registered: "yes", ubosIdentified: "yes", directorsVerified: "yes", ownNameBank: "yes", taxStatusKnown: "yes", highRiskActivity: "no", acknowledgements: acks(BUSINESS_ACKS) };
  const r = evaluateBusinessOnboarding(base);
  assert.equal(r.status, "blocked");
  assert.match(r.blockers.join(" "), /No KYB\/identity provider/);
  assert.match(r.summary.join(" "), /No business name, registration number, director name or bank detail was asked for/);
  assert.match(evaluateBusinessOnboarding({ ...base, ubosIdentified: "no" }).blockers.join(" "), /Beneficial owners not identified/);
  assert.match(evaluateBusinessOnboarding({ ...base, registered: "no" }).blockers.join(" "), /Entity not registered/);
  assert.match(evaluateBusinessOnboarding({ ...base, ownNameBank: "no" }).blockers.join(" "), /own name/);
  assert.match(evaluateBusinessOnboarding({ ...base, entityType: "ngo-charity" }).warnings.join(" "), /trustees/);
});

test("fees: real lines not cleared, hypothetical arithmetic only", () => {
  const r = evaluateFees({ category: "stocks-etfs", amount: 100000, tradesPerYear: 4, holdingYears: 5, hypotheticalTradePercent: 0.5, hypotheticalAnnualPercent: 0.5, fxNeeded: "yes" });
  assert.equal(r.status, "blocked");
  assert.ok(r.feeLines.every((f) => f.status === "not cleared"));
  assert.equal(r.hypothetical.perTrade, 500);
  assert.equal(r.hypothetical.tradeCosts, 10000);
  assert.equal(r.hypothetical.annualCosts, 2500);
  assert.equal(r.hypothetical.total, 12500);
  assert.match(r.summary.join(" "), /your rates, not Monarchis fees/);
  assert.match(r.warnings.join(" "), /FX margin/);
  const bad = evaluateFees({ category: "managed", amount: 0, tradesPerYear: 4, holdingYears: 5, hypotheticalTradePercent: 0, hypotheticalAnnualPercent: 0, fxNeeded: "unsure" });
  assert.equal(bad.hypothetical, null);
  assert.match(bad.warnings.join(" "), /never cost-free/);
  assert.match(bad.warnings.join(" "), /management fee on top/);
});

test("routes, search, footer, tools, audit doc and honest copy", () => {
  for (const route of ["/mvp", "/data-rights", "/business-onboarding", "/fees"]) {
    assert.ok(PUBLIC_ROUTES.includes(route), route);
    assert.ok(SEARCH_INDEX.some((e) => e.href === route), route);
    assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), new RegExp(route.replace("/", "\\/")));
    assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), new RegExp(route.replace("/", "\\/")));
  }
  assert.match(fs.readFileSync("app/mvp/page.tsx", "utf8"), /Built locally is not launch-ready/);
  assert.match(fs.readFileSync("app/fees/page.tsx", "utf8"), /No fee figure invented/);
  for (const c of ["MvpCentre", "DataRightsPreview", "BusinessOnboardingPreview", "FeesPreview"]) {
    const src = fs.readFileSync(`components/${c}.tsx`, "utf8");
    assert.doesNotMatch(src, /fetch\(|localStorage|sessionStorage/, c);
    assert.doesNotMatch(src, /type="password"|type="text"/i, c);
  }
  const audit = fs.readFileSync("docs/MVP-AUDIT.md", "utf8");
  assert.match(audit, /Not launch-ready/);
  assert.match(audit, /Owner decision queue/);
});
