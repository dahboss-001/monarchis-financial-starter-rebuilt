import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { createSimulation, validateSimulation, SIMULATION_DISCLAIMER } from "../lib/simulation.ts";
import { findById, relatedToCustomer } from "../lib/record-access.ts";

// Isolated fixtures only — never real customer records.
const mine = [{ id: "req-1", email: "ada@example.test" }, { id: "req-2", email: "ada@example.test" }];
test("detail lookup: own record found, foreign/missing id indistinguishable", () => {
  assert.equal(findById(mine, "req-1").id, "req-1");
  assert.equal(findById(mine, "someone-elses-id"), undefined);
  assert.equal(findById(mine, ""), undefined);
  assert.equal(findById(mine, "x".repeat(201)), undefined);
});
test("admin customer detail relates by owner id or email, excludes others", () => {
  const customer = { id: "u1", email: "Ada@Example.test" };
  const rows = [
    { id: "a", ownerId: "u1", email: "other@example.test" },
    { id: "b", email: "ada@example.test" },
    { id: "c", ownerId: "u2", email: "bola@example.test" },
  ];
  assert.deepEqual(relatedToCustomer(rows, customer, (r) => r.email).map((r) => r.id), ["a", "b"]);
});
const product = { productId: "p1", productName: "Fixture Product", currency: "USD", minAmount: 1000, maxAmount: 25000, feePercent: 0.5, durationMonths: 12 };
test("simulation lifecycle: valid record is simulated-only with fee, no return field", () => {
  const r = createSimulation({ ...product, amount: 10000 }, new Date("2026-12-19T00:00:00Z"));
  assert.equal(r.status, "simulated"); assert.equal(r.feeAmount, 50);
  assert.equal(r.disclaimer, SIMULATION_DISCLAIMER);
  assert.equal("return" in r || "expectedReturn" in r || "profit" in r, false);
});
test("simulation rejects out-of-range and junk amounts", () => {
  assert.match(validateSimulation({ ...product, amount: 999 }), /minimum/);
  assert.match(validateSimulation({ ...product, amount: 25001 }), /maximum/);
  assert.match(validateSimulation({ ...product, amount: Number.NaN }), /above zero/);
  assert.throws(() => createSimulation({ ...product, amount: -5 }), /above zero/);
});
test("unknown routes 404: auth middleware scoped to protected areas only", () => {
  const proxy = fs.readFileSync("proxy.ts", "utf8");
  assert.match(proxy, /matcher: \["\/dashboard\/:path\*", "\/admin\/:path\*", "\/onboarding"\]/);
  assert.doesNotMatch(proxy, /publicRoutes: \["\/"/);
  assert.match(fs.readFileSync("app/not-found.tsx", "utf8"), /404/);
});
test("detail + catalogue routes exist and stay honest", () => {
  for (const f of ["app/admin/customers/[id]/page.tsx", "app/dashboard/transactions/[id]/page.tsx",
    "app/dashboard/support/[id]/page.tsx", "app/investments/[id]/page.tsx"]) {
    const s = fs.readFileSync(f, "utf8"); assert.match(s, /notFound\(\)/, f);
  }
  assert.match(fs.readFileSync("app/investments/page.tsx", "utf8"), /not an offer/);
  assert.match(fs.readFileSync("components/SimulationPanel.tsx", "utf8"), /localStorage/);
  assert.doesNotMatch(fs.readFileSync("components/SimulationPanel.tsx", "utf8"), /fetch\(/);
});
test("CI + ops docs present, no real secrets or DB access in CI", () => {
  const ci = fs.readFileSync(".github/workflows/ci.yml", "utf8");
  for (const step of ["npm ci", "npm test", "npm run lint", "npm run typecheck", "npm run build"]) assert.match(ci, new RegExp(step.replace(" ", "\\s")));
  assert.doesNotMatch(ci, /DATABASE_URL|secrets\./);
  assert.match(fs.readFileSync("docs/ERROR-MONITORING.md", "utf8"), /not configured/);
  assert.match(fs.readFileSync("docs/BACKUP-RECOVERY.md", "utf8"), /unverified/);
});
