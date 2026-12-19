import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  READINESS_DISCLAIMER,
  READINESS_GROUPS,
  READINESS_ITEMS,
  assessReadiness,
} from "../lib/readiness.ts";
import { PUBLIC_ROUTES, sitemapUrls } from "../lib/site-routes.ts";

const essentialIds = READINESS_ITEMS.filter((item) => item.essential).map(
  (item) => item.id,
);

test("readiness items are unique, grouped, explained and actionable", () => {
  assert.equal(new Set(READINESS_ITEMS.map((item) => item.id)).size, READINESS_ITEMS.length);
  assert.ok(READINESS_ITEMS.length >= 8);
  assert.ok(essentialIds.length >= 5);
  const groups = new Set(READINESS_GROUPS.map((group) => group.id));
  for (const item of READINESS_ITEMS) {
    assert.ok(groups.has(item.group), item.id);
    assert.ok(item.label.length > 15, item.id);
    assert.ok(item.detail.length > 40, item.id);
    assert.ok(item.nextStep.length > 20, item.id);
  }
  const documentItem = READINESS_ITEMS.find((item) => item.id === "document-available");
  assert.match(documentItem.detail, /upload is not configured yet/);
  assert.match(documentItem.detail, /do not send identity documents by email or chat/);
});

test("zero ticks is not-yet and lists every essential next step", () => {
  const result = assessReadiness([]);
  assert.equal(result.level, "not-yet");
  assert.equal(result.selectedCount, 0);
  assert.equal(result.percent, 0);
  assert.equal(result.missingEssential.length, essentialIds.length);
  assert.equal(result.nextSteps.length, essentialIds.length);
  assert.match(result.heading, /prepare before you register/);
});

test("readiness bands depend on missing essentials, duplicates/unknowns ignored", () => {
  const almost = assessReadiness(essentialIds.slice(2));
  assert.equal(almost.level, "almost");
  assert.equal(almost.missingEssential.length, 2);

  const deduped = assessReadiness([
    essentialIds[0],
    essentialIds[0],
    "not-a-real-item",
  ]);
  assert.equal(deduped.selectedCount, 1);
  assert.equal(deduped.essentialSelected, 1);
});

test("all essentials means ready to register, never approved or eligible", () => {
  const result = assessReadiness(essentialIds);
  assert.equal(result.level, "ready-to-register");
  assert.equal(result.missingEssential.length, 0);
  assert.match(result.heading, /approval is still not promised/);
  assert.match(result.summary, /does not verify your identity/);
  assert.match(result.summary, /decide eligibility or approve an account/);
  assert.ok(result.nextSteps.some((step) => /official client portal/.test(step)));
  assert.ok(
    result.nextSteps.some((step) =>
      /do not send identity documents by email or chat/.test(step),
    ),
  );

  const complete = assessReadiness(READINESS_ITEMS.map((item) => item.id));
  assert.equal(complete.percent, 100);
  assert.equal(complete.missingHelpful.length, 0);
});

test("readiness page is public, honest and stores/sends/asks for nothing secret", () => {
  assert.ok(PUBLIC_ROUTES.includes("/readiness"));
  assert.ok(sitemapUrls("https://example.com").includes("https://example.com/readiness"));
  assert.match(READINESS_DISCLAIMER, /does not decide eligibility/);
  assert.match(READINESS_DISCLAIMER, /not stored or sent anywhere/);
  assert.match(READINESS_DISCLAIMER, /Do not enter or upload identity documents/);

  const footer = fs.readFileSync("components/SiteFooter.tsx", "utf8");
  assert.match(footer, /href="\/readiness"/);

  const page = fs.readFileSync("app/readiness/page.tsx", "utf8");
  assert.match(page, /Nothing you tick is stored or sent anywhere/);
  assert.match(page, /Prepared is not approved/);
  assert.match(page, /document upload is not configured yet/);
  assert.match(page, /No deposits are accepted, no money is held or moved/);

  const component = fs.readFileSync("components/ReadinessChecker.tsx", "utf8");
  assert.doesNotMatch(component, /localStorage|sessionStorage|fetch\(/);
  assert.doesNotMatch(
    component,
    /type="password"|type="text"|type="tel"|type="email"|type="file"/,
  );
  assert.match(component, /type="checkbox"/);
  assert.match(component, /aria-live="polite"/);
  assert.match(component, /<progress/);
  assert.match(component, /ready-to-register/);
});
