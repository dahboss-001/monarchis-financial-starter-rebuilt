import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { RED_FLAGS, SAFETY_DISCLAIMER, assessScamRisk } from "../lib/safety.ts";
import { PUBLIC_ROUTES, sitemapUrls } from "../lib/site-routes.ts";

test("red flags are unique, explained and include critical secret-code warning", () => {
  assert.equal(new Set(RED_FLAGS.map((flag) => flag.id)).size, RED_FLAGS.length);
  assert.ok(RED_FLAGS.length >= 8);
  for (const flag of RED_FLAGS) {
    assert.ok(flag.label.length > 10, flag.id);
    assert.ok(flag.detail.length > 30, flag.id);
  }
  const secret = RED_FLAGS.find((flag) => flag.id === "asks-secret-code");
  assert.equal(secret.critical, true);
  assert.match(secret.label, /password, PIN or one-time code/);
});

test("no ticks is never presented as proof of safety", () => {
  const result = assessScamRisk([]);
  assert.equal(result.level, "none-ticked");
  assert.match(result.heading, /not a guarantee/);
  assert.match(result.summary, /does not prove/);
  assert.ok(result.actions.some((action) => /official app/.test(action)));
});

test("risk bands escalate with count and critical flags, duplicates/unknowns ignored", () => {
  assert.equal(assessScamRisk(["too-good"]).level, "pause");
  assert.equal(assessScamRisk(["too-good", "urgency-secrecy"]).level, "high");
  assert.equal(assessScamRisk(["asks-secret-code"]).level, "high");
  assert.equal(
    assessScamRisk(["asks-secret-code", "remote-access"]).level,
    "very-high",
  );
  assert.equal(
    assessScamRisk(["too-good", "urgency-secrecy", "unsolicited-contact", "suspicious-link"]).level,
    "very-high",
  );
  const deduped = assessScamRisk(["too-good", "too-good", "not-a-real-flag"]);
  assert.equal(deduped.selectedCount, 1);
  assert.equal(deduped.level, "pause");
});

test("high-risk guidance says stop, verify officially and act fast if already shared", () => {
  const result = assessScamRisk(["pay-to-unlock"]);
  assert.ok(result.actions.some((action) => /Stop the conversation/.test(action)));
  assert.ok(result.actions.some((action) => /number on your card/.test(action)));
  assert.ok(result.actions.some((action) => /already shared a code or password/.test(action)));
  assert.ok(result.actions.some((action) => /never a number or link/.test(action)));
});

test("safety page is public, honest and stores/sends/asks for nothing secret", () => {
  assert.ok(PUBLIC_ROUTES.includes("/safety"));
  assert.ok(sitemapUrls("https://example.com").includes("https://example.com/safety"));
  assert.match(SAFETY_DISCLAIMER, /not a guarantee of safety/);
  assert.match(SAFETY_DISCLAIMER, /not stored or sent anywhere/);
  assert.match(SAFETY_DISCLAIMER, /Never enter a password, PIN, one-time code/);
  const footer = fs.readFileSync("components/SiteFooter.tsx", "utf8");
  assert.match(footer, /href="\/safety"/);
  const page = fs.readFileSync("app/safety/page.tsx", "utf8");
  assert.match(page, /Nothing you tick is stored or sent anywhere/);
  assert.match(page, /recovery is not guaranteed/);
  assert.match(page, /\/guides\/spot-a-financial-scam/);
  const component = fs.readFileSync("components/SafetyChecker.tsx", "utf8");
  assert.doesNotMatch(component, /localStorage|sessionStorage|fetch\(/);
  assert.doesNotMatch(component, /type="password"|type="text"|type="tel"|type="email"/);
  assert.match(component, /type="checkbox"/);
  assert.match(component, /aria-live="polite"/);
  assert.match(component, /no\s+deposits are accepted and no money is held or moved/);
  assert.match(component, /never ask for your password, PIN or one-time code/);
});
