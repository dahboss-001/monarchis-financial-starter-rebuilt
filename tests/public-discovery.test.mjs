import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  GLOSSARY,
  GLOSSARY_CATEGORIES,
  searchGlossary,
} from "../lib/glossary.ts";
import {
  SEARCH_INDEX,
  SEARCH_RESULT_LIMIT,
  searchSite,
} from "../lib/search-index.ts";
import { DEMO_UPDATES, UPDATES_DISCLAIMER } from "../lib/updates.ts";
import { GUIDES } from "../lib/guides.ts";

const PROTECTED_PREFIXES = ["/dashboard", "/admin", "/api", "/auth", "/onboarding"];

test("glossary has ~24 unique, categorised, plain-English terms", () => {
  assert.ok(GLOSSARY.length >= 22 && GLOSSARY.length <= 28, `got ${GLOSSARY.length}`);
  const terms = GLOSSARY.map((e) => e.term.toLowerCase());
  assert.equal(new Set(terms).size, terms.length, "terms must be unique");
  for (const entry of GLOSSARY) {
    assert.ok(GLOSSARY_CATEGORIES.includes(entry.category), entry.term);
    assert.ok(entry.definition.length >= 40, `${entry.term} definition too short`);
    if (entry.caution !== undefined) {
      assert.ok(entry.caution.length >= 30, `${entry.term} caution too short`);
    }
  }
  for (const category of GLOSSARY_CATEGORIES) {
    assert.ok(GLOSSARY.some((e) => e.category === category), `empty category ${category}`);
  }
  assert.ok(GLOSSARY.filter((e) => e.caution).length >= 8, "risky terms need cautions");
  const guaranteed = GLOSSARY.find((e) => e.term === "Guaranteed return");
  assert.match(guaranteed.caution, /scam red flag/);
  const code = GLOSSARY.find((e) => e.term === "One-time code");
  assert.match(code.caution, /Never share/);
});

test("glossary search is bounded and category-allowlisted", () => {
  assert.equal(searchGlossary("", "").length, GLOSSARY.length);
  const interest = searchGlossary("interest", "").map((e) => e.term);
  assert.ok(interest.includes("Interest"));
  assert.ok(interest.includes("Compound interest"));
  const safety = searchGlossary("", "Safety");
  assert.ok(safety.length > 0 && safety.every((e) => e.category === "Safety"));
  const codeMatches = searchGlossary("code", "Safety");
  assert.ok(codeMatches.some((e) => e.term === "One-time code"));
  assert.ok(codeMatches.every((e) => e.category === "Safety"));
  // Unknown category is ignored, not honoured or an error.
  assert.equal(searchGlossary("", "Not a category").length, GLOSSARY.length);
  assert.equal(searchGlossary("", "safety; DROP TABLE").length, GLOSSARY.length);
  // Bounded: very long and non-string queries never throw.
  assert.deepEqual(searchGlossary("z".repeat(5000), ""), []);
  assert.equal(searchGlossary(null, null).length, GLOSSARY.length);
  assert.deepEqual(searchGlossary("zzzznotaterm", ""), []);
});

test("search index covers required public pages and no protected areas", () => {
  const hrefs = SEARCH_INDEX.map((e) => e.href);
  assert.equal(new Set(hrefs).size, hrefs.length, "hrefs must be unique");
  const required = [
    "/", "/about", "/personal-banking", "/business-banking", "/investments",
    "/markets", "/services", "/pricing", "/help", "/faq", "/contact",
    "/guides", "/calculators", "/safety", "/readiness", "/status",
    "/accessibility", "/privacy-choices", "/privacy", "/terms", "/risk",
    "/tools", "/tools/invoice", "/glossary", "/complaints", "/updates",
    "/site-map",
    ...GUIDES.map((g) => `/guides/${g.slug}`),
  ];
  for (const href of required) assert.ok(hrefs.includes(href), `missing ${href}`);
  for (const entry of SEARCH_INDEX) {
    assert.ok(entry.title.length > 0 && entry.summary.length >= 30, entry.href);
    assert.ok(Array.isArray(entry.keywords) && entry.keywords.length > 0, entry.href);
    assert.ok(entry.group.length > 0, entry.href);
    for (const prefix of PROTECTED_PREFIXES) {
      assert.ok(
        entry.href !== prefix && !entry.href.startsWith(`${prefix}/`),
        `protected href indexed: ${entry.href}`,
      );
    }
  }
});

test("site search is ranked, bounded and empty for empty queries", () => {
  assert.deepEqual(searchSite(""), []);
  assert.deepEqual(searchSite("   "), []);
  assert.deepEqual(searchSite("?!..."), []);
  assert.deepEqual(searchSite(null), []);
  assert.deepEqual(searchSite("zzzznotapage"), []);
  assert.equal(searchSite("scam")[0].href, "/guides/spot-a-financial-scam");
  assert.equal(searchSite("invoice")[0].href, "/tools/invoice");
  assert.equal(searchSite("privacy")[0].href, "/privacy");
  assert.equal(searchSite("privacy choices")[0].href, "/privacy-choices");
  assert.equal(searchSite("glossary")[0].href, "/glossary");
  // Every word must match somewhere (AND semantics).
  assert.deepEqual(searchSite("privacy zzzznotapage"), []);
  // Bounded output and input.
  assert.ok(searchSite("a").length <= SEARCH_RESULT_LIMIT);
  assert.ok(searchSite("money ".repeat(500)).length <= SEARCH_RESULT_LIMIT);
  for (const result of searchSite("money account payment help")) {
    for (const prefix of PROTECTED_PREFIXES) {
      assert.ok(!result.href.startsWith(prefix), result.href);
    }
  }
});

test("updates are an honest December 2026 demo log, not a launch announcement", () => {
  assert.ok(DEMO_UPDATES.length >= 3);
  const dates = DEMO_UPDATES.map((u) => u.date);
  assert.deepEqual(dates, [...dates].sort().reverse(), "newest first");
  for (const update of DEMO_UPDATES) {
    assert.match(update.date, /^2026-12-\d{2}$/);
    assert.ok(update.title.length > 0 && update.detail.length >= 60);
  }
  assert.match(UPDATES_DISCLAIMER, /demonstration build log/);
  assert.match(UPDATES_DISCLAIMER, /not a live-service announcement/);
  assert.match(UPDATES_DISCLAIMER, /accepts no deposits/);
  assert.match(UPDATES_DISCLAIMER, /promises no return/);
  const all = DEMO_UPDATES.map((u) => `${u.title} ${u.detail}`).join(" ");
  assert.match(all, /demonstration/);
  assert.doesNotMatch(all, /now live|deposits are (now )?open|sign up to invest/i);
});

const PAGES = {
  "app/glossary/page.tsx": [/title: "Glossary"/, /searchGlossary/, /not financial/],
  "app/search/page.tsx": [
    /title: "Search"/,
    /searchSite/,
    /Protected areas/,
    /not searched/,
    /empty-state/,
  ],
  "app/updates/page.tsx": [
    /title: "Demo updates"/,
    /DEMO_UPDATES/,
    /not live-service announcements/,
  ],
  "app/site-map/page.tsx": [/title: "Site map"/, /SEARCH_INDEX/, /Protected areas/],
  "app/offline/page.tsx": [
    /title: "Offline guidance"/,
    /no service worker/,
    /does not cache|Nothing is stored/,
    /Never share codes/,
  ],
  "app/tools/page.tsx": [
    /title: "Tools"/,
    /href: "\/calculators"/,
    /href: "\/tools\/invoice"/,
    /href: "\/safety"/,
    /href: "\/readiness"/,
    /href: "\/guides"/,
    /href: "\/glossary"/,
    /href: "\/search"/,
  ],
};

test("discovery pages exist, use PublicPage and carry honest demo copy", () => {
  for (const [path, patterns] of Object.entries(PAGES)) {
    const page = fs.readFileSync(path, "utf8");
    assert.match(page, /export const metadata/, path);
    assert.match(page, /PublicPage/, path);
    assert.match(page, /demonstration/i, path);
    assert.match(page, /no deposits|no money is held|no live investment/i, path);
    for (const pattern of patterns) assert.match(page, pattern, `${path} ${pattern}`);
    // No protected-area links, fake contacts or return promises.
    assert.doesNotMatch(page, /href="(\/dashboard|\/admin|\/api|\/auth)/, path);
    assert.doesNotMatch(page, /[\w.+-]+@[\w-]+\.[\w.]+/, `${path} invents a contact`);
    assert.doesNotMatch(page, /guaranteed (profit|income)|earn \d+%/i, path);
    assert.doesNotMatch(page, /localStorage|sessionStorage|fetch\(/, path);
  }
});
