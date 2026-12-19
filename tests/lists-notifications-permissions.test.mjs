import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs";
import { normalizeQuery, paginate, searchRows, listHref } from "../lib/list-query.ts";
import { deriveNotifications, filterNotifications } from "../lib/notifications.ts";
import { profileChecklist, latestKycStatus } from "../lib/profile-status.ts";
import { hasPermission, currentPermissions, ROLE_PERMISSIONS } from "../lib/staff-permissions.ts";

const rows = Array.from({length: 25}, (_, i) => ({ id: `r${i}`, name: i % 5 ? `Client ${i}` : `Ada ${i}` }));
test("pagination bounds, clamps and metadata", () => {
  const p = paginate(rows, "2", 10); assert.equal(p.rows.length, 10); assert.equal(p.totalPages, 3);
  assert.equal(paginate(rows, "999").page, 3); assert.equal(paginate(rows, "junk").page, 1);
  assert.equal(paginate([], 1).totalPages, 1); assert.equal(paginate(rows, 1, 9999).perPage, 50);
});
test("search is field-scoped, case-insensitive, bounded", () => {
  assert.equal(searchRows(rows, "ADA", r => [r.name]).length, 5);
  assert.equal(searchRows(rows, "secret-note", r => [r.name]).length, 0);
  assert.equal(normalizeQuery("x".repeat(500)).length, 100);
  assert.equal(listHref("/a?category=payment", "", 2), "/a?category=payment&page=2");
});
test("notifications derive from own records, sorted, categorised, honest", () => {
  const n = deriveNotifications({
    paymentRequests: [{ id: "p1", status: "approved", type: "deposit", createdAt: "2026-12-18T00:00:00Z" }],
    kycCases: [{ id: "k1", status: "under_review", documentType: "Passport", country: "Nigeria", createdAt: "2026-12-19T00:00:00Z" }],
    supportTickets: [{ id: "s1", status: "resolved", subject: "Help", replies: [{}], createdAt: "2026-12-17T00:00:00Z" }],
  });
  assert.deepEqual(n.map(x => x.category), ["verification", "payment", "support"]);
  assert.match(n[1].detail, /no funds moved/);
  assert.equal(filterNotifications(n, "support").length, 1);
  assert.equal(filterNotifications(n, "bogus").length, 3);
});
test("profile checklist never assumes unknown/unavailable complete", () => {
  const c = profileChecklist({ name: "Ada", email: "ada@example.test", emailVerified: null, kycStatus: "submitted", kycCount: 1 });
  assert.equal(c.items.find(i => i.key === "email-verified").state, "unknown");
  assert.equal(c.items.find(i => i.key === "documents").state, "unavailable");
  assert.equal(c.complete, 2);
  assert.equal(latestKycStatus([{status:"submitted",createdAt:"2026-01-01"},{status:"approved",createdAt:"2026-02-01"}]), "approved");
  assert.equal(latestKycStatus([]), null);
});
test("staff model: support cannot decide KYC/payments; today only allowlist grants", () => {
  assert.equal(hasPermission("support", "support:reply"), true);
  assert.equal(hasPermission("support", "kyc:decide"), false);
  assert.equal(hasPermission("viewer", "payments:decide"), false);
  assert.equal(hasPermission("bogus", "customers:read"), false);
  assert.deepEqual(currentPermissions(false), []);
  assert.deepEqual(currentPermissions(true), ROLE_PERMISSIONS.admin);
  assert.match(fs.readFileSync("docs/STAFF-PERMISSIONS.md", "utf8"), /grant[s]? nothing today|No role grants/);
});
test("list pages paginate and do not search whole JSON", () => {
  for (const f of ["app/admin/customers/page.tsx","app/admin/kyc/page.tsx","app/admin/payments/page.tsx","app/admin/support/page.tsx","app/admin/investments/page.tsx","app/admin/audit/page.tsx","app/dashboard/transactions/page.tsx","app/dashboard/support/page.tsx","app/dashboard/notifications/page.tsx"]) {
    const s = fs.readFileSync(f, "utf8"); assert.match(s, /paginate\(/, f); assert.doesNotMatch(s, /JSON\.stringify\(r\)|JSON\.stringify\(u\)/, f);
  }
});
