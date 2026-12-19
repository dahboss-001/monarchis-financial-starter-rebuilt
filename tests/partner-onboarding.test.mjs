import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { VERIFICATION_CHECKS, PARTNER_CASES, partnerCaseBlockers, approvePartnerCase, newPartnerCase, DISCLOSURES, validateWaitlist, WAITLIST_NOTICE } from "../lib/partner-onboarding.ts";
import { CATALOGUE } from "../lib/platform.ts";
import { PUBLIC_ROUTES } from "../lib/site-routes.ts";
import { DEVICE_DATA_KEYS } from "../lib/trust.ts";

test("partner cases start empty and cannot be approved", () => {
  assert.equal(PARTNER_CASES.length, 5);
  for (const c of PARTNER_CASES) {
    assert.equal(c.status, "not-started");
    assert.ok(partnerCaseBlockers(c).length >= 4);
    assert.throws(() => approvePartnerCase(c), /cannot be approved/);
  }
});
test("four-eyes and owner gate are enforced", () => {
  const checks = Object.fromEntries(VERIFICATION_CHECKS.map(([id]) => [id, true]));
  const base = { ...newPartnerCase("crypto"), checks, preparedBy: "a", reviewedBy: "a", ownerGateApproved: true };
  assert.throws(() => approvePartnerCase(base), /four-eyes/);
  assert.throws(() => approvePartnerCase({ ...base, reviewedBy: "b", ownerGateApproved: false }), /Owner gate/);
  assert.equal(approvePartnerCase({ ...base, reviewedBy: "b" }).status, "approved");
});
test("disclosures are draft, complete and claim no provider", () => {
  assert.equal(DISCLOSURES.length, CATALOGUE.length);
  for (const d of DISCLOSURES) {
    assert.equal(d.status, "draft-not-cleared");
    assert.match(d.provider, /Not configured/);
    assert.match(d.custody, /never by Monarchis/);
    for (const k of ["regulator","fees","risks","liquidity","documents","complaints"]) assert.ok(d[k].length > 10, k);
  }
});
test("waitlist validation and honest notice", () => {
  assert.ok(validateWaitlist({}).length >= 5);
  assert.deepEqual(validateWaitlist({ name: "Promise Michael", email: "a@b.co", country: "NG", categories: ["crypto"], consent: true }), []);
  assert.match(WAITLIST_NOTICE, /not submitted/);
  assert.match(WAITLIST_NOTICE, /creates no account/);
});
test("routes, admin gating and device-data clear list", () => {
  for (const r of ["/disclosures", "/waitlist", ...CATALOGUE.map((p) => `/disclosures/${p.id}`)])
    assert.ok(PUBLIC_ROUTES.includes(r), r);
  assert.ok(!PUBLIC_ROUTES.some((r) => r.startsWith("/admin")));
  assert.ok(DEVICE_DATA_KEYS.includes("monarchis-waitlist-entry"));
  const admin = fs.readFileSync("app/admin/partners/page.tsx", "utf8");
  assert.match(admin, /requireAdminPage/);
  assert.match(admin, /no partner configured/i);
  const form = fs.readFileSync("components/WaitlistForm.tsx", "utf8");
  assert.doesNotMatch(form, /fetch\(/);
  assert.match(form, /Nothing was sent/);
  const detail = fs.readFileSync("app/disclosures/[id]/page.tsx", "utf8");
  assert.match(detail, /generateStaticParams/);
  assert.match(detail, /not an offer to invest/);
});
