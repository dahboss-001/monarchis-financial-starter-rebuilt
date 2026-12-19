import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { ALLOCATION_ACKNOWLEDGEMENTS, evaluateAllocation } from "../lib/agri-allocation.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { SEARCH_INDEX } from "../lib/search-index.ts";
const acks = Object.fromEntries(ALLOCATION_ACKNOWLEDGEMENTS.map(([id]) => [id, true]));
const spread = { "crop-production": 25, "commercial-farming": 15, livestock: 10, poultry: 10, aquaculture: 10, processing: 15, "supply-chain": 5, "storage-distribution": 10 };
test("every allocation blocked, arithmetic only, no return projected", () => {
  const r = evaluateAllocation({ amountUsd: 1000, liquidSavingsUsd: 5000, horizonMonths: 24, percents: spread, acknowledgements: acks });
  assert.equal(r.status, "blocked"); assert.equal(r.totalPercent, 100);
  assert.equal(r.lines.find((l) => l.id === "crop-production").amountUsd, 250);
  assert.ok(r.effectiveCategories > 5 && r.effectiveCategories <= 8);
  assert.match(r.summary.join(" "), /No return.*projected/);
  assert.match(r.blockers.join(" "), /not open/);
});
test("minimum, savings, total, horizon, concentration, correlation, ack guards", () => {
  const r = evaluateAllocation({ amountUsd: 50, liquidSavingsUsd: 40, horizonMonths: 6, percents: { poultry: 60, livestock: 30 }, acknowledgements: {} });
  const b = r.blockers.join(" "), w = r.warnings.join(" ");
  assert.match(b, /proposed \$100 minimum/); assert.match(b, /exceeds your stated liquid savings/);
  assert.match(b, /total 90\.00%, not 100%/); assert.match(b, /Acknowledgements incomplete/);
  assert.match(w, /under 12 months/); assert.match(w, /single-category concentration above 40%/);
  assert.match(w, /feed-cost and disease/); assert.match(w, /Only 2 categories/);
  assert.match(evaluateAllocation({ amountUsd: 1000, liquidSavingsUsd: 0, horizonMonths: 24, percents: { bogus: 100 }, acknowledgements: acks }).blockers.join(" "), /Unknown agricultural category/);
});
test("route/search/footer/tools/no-storage wiring", () => {
  assert.ok(PUBLIC_ROUTES.includes("/agriculture/allocation"));
  assert.ok(SEARCH_INDEX.some((e) => e.href === "/agriculture/allocation"));
  assert.match(fs.readFileSync("components/SiteFooter.tsx", "utf8"), /\/agriculture\/allocation/);
  assert.match(fs.readFileSync("app/tools/page.tsx", "utf8"), /\/agriculture\/allocation/);
  const c = fs.readFileSync("components/AgriAllocationPreview.tsx", "utf8");
  assert.doesNotMatch(c, /localStorage|sessionStorage|fetch\(/);
  assert.match(fs.readFileSync("app/agriculture/allocation/page.tsx", "utf8"), /no return is projected/);
});
