import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { GUIDES, GUIDE_CATEGORIES, getGuide, filterGuides, readingMinutes } from "../lib/guides.ts";
import { PUBLIC_ROUTES, sitemapUrls } from "../lib/site-routes.ts";

test("guides are complete, unique and honestly framed", () => {
  assert.ok(GUIDES.length >= 4);
  assert.equal(new Set(GUIDES.map((g) => g.slug)).size, GUIDES.length);
  for (const g of GUIDES) {
    assert.match(g.slug, /^[a-z0-9-]+$/);
    assert.ok(GUIDE_CATEGORIES.includes(g.category), g.slug);
    assert.ok(g.sections.length >= 3 && g.checklist.length >= 3, g.slug);
    assert.ok(readingMinutes(g) >= 1, g.slug);
    const text = JSON.stringify(g);
    // Warning copy may name scam phrases; Monarchis must never promise them.
    assert.doesNotMatch(text, /we guarantee|guaranteed profit of|earn \d+%|double your money with/i);
  }
  const scam = getGuide("spot-a-financial-scam");
  assert.match(JSON.stringify(scam), /Guaranteed returns do not exist/);
  assert.match(JSON.stringify(scam), /Never share passwords/);
  const requests = getGuide("understand-payment-requests");
  assert.match(JSON.stringify(requests), /No money is held, moved or settled/);
  assert.equal(getGuide("does-not-exist"), null);
  assert.equal(getGuide("../admin"), null);
});

test("guide search is bounded with an allowlisted category filter", () => {
  assert.equal(filterGuides("", "").length, GUIDES.length);
  assert.deepEqual(filterGuides("scam", "").map((g) => g.slug), ["spot-a-financial-scam"]);
  assert.ok(filterGuides("", "Safety").every((g) => g.category === "Safety"));
  // Unknown category is ignored, not trusted.
  assert.equal(filterGuides("", "Admin").length, GUIDES.length);
  assert.equal(filterGuides("zzzz-no-match", "").length, 0);
  assert.ok(filterGuides("x".repeat(500), "").length <= GUIDES.length);
  assert.deepEqual(filterGuides("payment request", "Using Monarchis").map((g) => g.slug),
    ["understand-payment-requests"]);
});

test("guide pages are public, in sitemap/footer, with advice disclaimer", () => {
  for (const route of ["/guides", ...GUIDES.map((g) => `/guides/${g.slug}`)]) {
    assert.ok(PUBLIC_ROUTES.includes(route), route);
    assert.ok(sitemapUrls("https://example.com").includes(`https://example.com${route}`), route);
  }
  assert.ok(!PUBLIC_ROUTES.some((r) => r.startsWith("/dashboard") || r.startsWith("/admin")));
  const footer = fs.readFileSync("components/SiteFooter.tsx", "utf8");
  assert.match(footer, /href="\/guides"/);
  const index = fs.readFileSync("app/guides/page.tsx", "utf8");
  assert.match(index, /not financial, investment, tax or legal advice/);
  assert.match(index, /role="status"/);
  const detail = fs.readFileSync("app/guides/[slug]/page.tsx", "utf8");
  assert.match(detail, /generateStaticParams/);
  assert.match(detail, /notFound\(\)/);
  assert.match(detail, /no returns are promised/);
});
