import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { deriveActivity, filterActivity, activitySummary, groupActivityByMonth, parseActivityKind } from "../lib/activity.ts";
import { parseSiteOrigin, sitemapUrls, PUBLIC_ROUTES, DISALLOWED_ROUTES } from "../lib/site-routes.ts";

const fixture = {
  paymentRequests: [
    { id: "p1", type: "deposit", amount: 50, currency: "NGN", paymentMethod: "Bank transfer", status: "pending", createdAt: "2026-12-19T10:00:00Z" },
    { id: "p2", type: "withdrawal", amount: 20, currency: "NGN", paymentMethod: "Bank transfer", status: "rejected", createdAt: "not-a-date" },
  ],
  kycCases: [{ id: "k1", documentType: "Passport", country: "Nigeria", status: "under_review", createdAt: "2026-11-02T10:00:00Z" }],
  supportTickets: [{ id: "s1", subject: "Login help", status: "in_progress", createdAt: "2026-12-18T10:00:00Z", replies: [{}, {}] }],
};

test("activity derives own records newest-first, invalid dates last, honest copy", () => {
  const items = deriveActivity(fixture);
  assert.deepEqual(items.map((i) => i.id), ["payment:p1", "support:s1", "verification:k1", "payment:p2"]);
  assert.match(items[0].detail, /no funds moved/);
  assert.equal(items[0].href, "/dashboard/transactions/p1");
  assert.equal(items[1].href, "/dashboard/support/s1");
  assert.match(items[1].detail, /2 replies/);
  assert.deepEqual(activitySummary(items), { total: 4, payment: 2, verification: 1, support: 1 });
});

test("activity filter allowlists kind and searches named fields only", () => {
  const items = deriveActivity(fixture);
  assert.equal(parseActivityKind("payment"), "payment");
  assert.equal(parseActivityKind("../admin"), "");
  assert.deepEqual(filterActivity(items, { kind: "support" }).map((i) => i.id), ["support:s1"]);
  assert.deepEqual(filterActivity(items, { q: "passport" }).map((i) => i.id), ["verification:k1"]);
  assert.deepEqual(filterActivity(items, { kind: "bogus", q: "PENDING" }).map((i) => i.id), ["payment:p1"]);
  assert.equal(filterActivity(items, { q: "x".repeat(500) }).length, 0);
});

test("activity groups by month with unknown-date bucket", () => {
  const groups = groupActivityByMonth(deriveActivity(fixture));
  assert.deepEqual(groups.map((g) => g.month), ["December 2026", "November 2026", "Date not recorded"]);
  assert.equal(groups[0].items.length, 2);
});

test("activity page is auth-gated, noindex, linked in nav, honest notice", () => {
  const page = fs.readFileSync("app/dashboard/activity/page.tsx", "utf8");
  assert.match(page, /requireDashboard/);
  assert.match(page, /index: false/);
  assert.match(page, /not a bank statement/);
  assert.doesNotMatch(page, /getAdminOverview|ADMIN_EMAILS/);
  const nav = fs.readFileSync("components/DashboardShell.tsx", "utf8");
  assert.match(nav, /\/dashboard\/activity/);
});

test("site origin parsing rejects credentials, paths and plain-http hosts", () => {
  assert.equal(parseSiteOrigin("https://example.com"), "https://example.com");
  assert.equal(parseSiteOrigin("https://example.com/"), "https://example.com");
  assert.equal(parseSiteOrigin("http://localhost:3000"), "http://localhost:3000");
  assert.equal(parseSiteOrigin("http://example.com"), null);
  assert.equal(parseSiteOrigin("https://user:pass@example.com"), null);
  assert.equal(parseSiteOrigin("https://example.com/dashboard"), null);
  assert.equal(parseSiteOrigin("not a url"), null);
  assert.equal(parseSiteOrigin(undefined), null);
});

test("sitemap lists public routes only and is empty without a real origin", () => {
  assert.deepEqual(sitemapUrls(undefined), []);
  assert.deepEqual(sitemapUrls("http://example.com"), []);
  const urls = sitemapUrls("https://example.com");
  assert.equal(urls.length, PUBLIC_ROUTES.length);
  assert.equal(urls[0], "https://example.com");
  for (const banned of ["/dashboard", "/admin", "/api", "/auth", "/onboarding"]) {
    assert.ok(!urls.some((u) => u.includes(banned)), banned);
    assert.ok(DISALLOWED_ROUTES.some((r) => r.startsWith(banned)), banned);
  }
  const robots = fs.readFileSync("app/robots.ts", "utf8");
  assert.match(robots, /DISALLOWED_ROUTES/);
});
