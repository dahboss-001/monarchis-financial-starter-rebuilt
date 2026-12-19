import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SERVICE_STATUSES, STATE_LABELS, DEVICE_DATA_KEYS, clearableDeviceKeys } from "../lib/trust.ts";
import { PUBLIC_ROUTES, sitemapUrls } from "../lib/site-routes.ts";

test("service status is honest: money movement unavailable, no uptime claim", () => {
  const money = SERVICE_STATUSES.find((s) => s.name.includes("Deposits"));
  assert.equal(money.state, "unavailable");
  assert.match(money.detail, /No money is held, moved or settled/);
  const monitoring = SERVICE_STATUSES.find((s) => s.name.includes("monitoring"));
  assert.equal(monitoring.state, "not-configured");
  assert.match(monitoring.detail, /no uptime or incident claim/);
  for (const s of SERVICE_STATUSES) assert.ok(STATE_LABELS[s.state], s.name);
  const page = fs.readFileSync("app/status/page.tsx", "utf8");
  assert.match(page, /not live monitoring/);
  assert.doesNotMatch(page, /99\.9|operational|all systems/i);
});

test("accessibility statement admits no screen-reader pass, no WCAG claim", () => {
  const page = fs.readFileSync("app/accessibility/page.tsx", "utf8");
  assert.match(page, /No manual screen-reader pass/);
  assert.match(page, /do not claim WCAG conformance/);
  assert.match(page, /Report a barrier/);
});

test("privacy choices: no tracker configured, clear only own device keys", () => {
  assert.deepEqual(clearableDeviceKeys(["monarchis-goal-plan", "other-app", "monarchis-notifications"]), [
    "monarchis-goal-plan",
    "monarchis-notifications",
  ]);
  assert.deepEqual(clearableDeviceKeys([]), []);
  assert.equal(new Set(DEVICE_DATA_KEYS).size, DEVICE_DATA_KEYS.length);
  const component = fs.readFileSync("components/PrivacyChoices.tsx", "utf8");
  assert.match(component, /No analytics, advertising or marketing tracker is configured/);
  assert.doesNotMatch(component, /localStorage\.clear\(\)/);
  const page = fs.readFileSync("app/privacy-choices/page.tsx", "utf8");
  assert.match(page, /does not delete your account/);
});

test("trust pages are public, in sitemap and footer; manifest stays honest", () => {
  for (const route of ["/status", "/accessibility", "/privacy-choices"]) {
    assert.ok(PUBLIC_ROUTES.includes(route), route);
    assert.ok(sitemapUrls("https://example.com").includes(`https://example.com${route}`), route);
  }
  const footer = fs.readFileSync("components/SiteFooter.tsx", "utf8");
  for (const route of ["/status", "/accessibility", "/privacy-choices"]) assert.match(footer, new RegExp(route));
  const manifest = fs.readFileSync("app/manifest.ts", "utf8");
  assert.match(manifest, /demonstration/);
  assert.match(manifest, /No deposits, money movement or live investments/);
  assert.ok(fs.existsSync("app/icon.svg"));
});
