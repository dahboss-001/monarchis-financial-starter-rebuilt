// Partner onboarding + admin verification workflow. Fail-closed: a partner
// cannot reach "verified" without complete evidence, a second reviewer
// (four-eyes) and explicit owner gate approval per product x country.
// @ts-expect-error -- .ts extension required for direct node:test imports
import { CATALOGUE, PARTNERS, type AssetCategory, type CatalogueProduct } from "./platform.ts";

export const VERIFICATION_CHECKS = [
  ["legal-entity","Legal entity and registration verified"],
  ["regulator-register","Authorisation checked on the regulator's own register"],
  ["permitted-activities","Permitted activities cover this product and country"],
  ["custody-segregation","Client money/assets segregated with partner/custodian"],
  ["client-contract","Customer contract is directly with the authorised partner"],
  ["fees-disclosure","All fees, FX and charges documented for disclosure"],
  ["kyc-aml","KYC/AML reliance and sanctions screening agreed"],
  ["complaints","Complaints route and SLAs agreed"],
  ["api-security","API, webhook signing and security reviewed"],
  ["exit-plan","Exit/wind-down plan if the partner relationship ends"],
] as const;
export type VerificationCheckId = typeof VERIFICATION_CHECKS[number][0];

export type PartnerCaseStatus = "not-started"|"evidence-pending"|"in-review"|"approved"|"rejected"|"suspended";
export type PartnerCase = {
  partnerId: string; category: AssetCategory; country: string;
  status: PartnerCaseStatus; checks: Partial<Record<VerificationCheckId, boolean>>;
  preparedBy: string | null; reviewedBy: string | null; ownerGateApproved: boolean;
};
export function newPartnerCase(category: AssetCategory, country = "NG"): PartnerCase {
  return { partnerId: `partner-${category}`, category, country, status: "not-started",
    checks: {}, preparedBy: null, reviewedBy: null, ownerGateApproved: false };
}
export function missingChecks(c: PartnerCase): VerificationCheckId[] {
  return VERIFICATION_CHECKS.map(([id]) => id).filter((id) => c.checks[id] !== true);
}
export function partnerCaseBlockers(c: PartnerCase): string[] {
  const b: string[] = [];
  const missing = missingChecks(c);
  if (missing.length) b.push(`${missing.length} verification check(s) incomplete.`);
  if (!c.preparedBy) b.push("No preparer recorded.");
  if (!c.reviewedBy) b.push("No second reviewer recorded (four-eyes required).");
  if (c.preparedBy && c.reviewedBy && c.preparedBy === c.reviewedBy)
    b.push("Reviewer must differ from preparer (four-eyes).");
  if (!c.ownerGateApproved) b.push("Owner gate approval not recorded for this product x country.");
  if (!/^[A-Z]{2}$/.test(c.country)) b.push("Country must be a 2-letter code.");
  return b;
}
/** Only a case with zero blockers may be approved; anything else throws. */
export function approvePartnerCase(c: PartnerCase): PartnerCase {
  const blockers = partnerCaseBlockers(c);
  if (blockers.length) throw new Error(`Partner case cannot be approved: ${blockers.join(" ")}`);
  return { ...c, status: "approved" };
}
export const PARTNER_CASES: PartnerCase[] = PARTNERS.map((p) => newPartnerCase(p.category));
export const PARTNER_ADMIN_NOTICE =
  "No partner is configured or verified. Cases below start empty: approval requires complete evidence, a second reviewer and owner gate approval per product and country. Approving a case here does not enable live investment by itself.";

// ---- Product disclosures (draft until a partner is verified) ----
export type ProductDisclosure = {
  productId: string; version: string; status: "draft-not-cleared";
  provider: string; regulator: string; custody: string; fees: string;
  risks: string; liquidity: string; documents: string; complaints: string;
};
export function disclosureFor(product: CatalogueProduct): ProductDisclosure {
  return {
    productId: product.id, version: product.disclosureVersion, status: "draft-not-cleared",
    provider: "Not configured — no provider is claimed.",
    regulator: "Not applicable until an authorised partner is verified.",
    custody: "Customer money/assets would be held by the authorised partner/custodian, never by Monarchis.",
    fees: "Not set. Full fees, spreads and FX must be shown before any order once a partner is verified.",
    risks: product.risks,
    liquidity: "Exit terms depend on the verified partner/product and will be stated before any order.",
    documents: "No product documents are cleared yet. Draft disclosures must not be relied on to invest.",
    complaints: "Complaints route will name the authorised partner and its regulator/ombudsman once verified.",
  };
}
export const DISCLOSURES: ProductDisclosure[] = CATALOGUE.map(disclosureFor);

// ---- Waitlist / onboarding interest (browser-local, not a submission) ----
export type WaitlistEntry = { name: string; email: string; country: string; categories: AssetCategory[]; consent: boolean };
export function validateWaitlist(e: Partial<WaitlistEntry>): string[] {
  const errors: string[] = [];
  if (!e.name || e.name.trim().length < 2) errors.push("Enter your name.");
  if (!e.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.email.trim())) errors.push("Enter a valid email address.");
  if (!e.country || !/^[A-Za-z]{2}$/.test(e.country.trim())) errors.push("Enter your 2-letter country code (e.g. NG).");
  if (!e.categories?.length) errors.push("Choose at least one category.");
  if (e.consent !== true) errors.push("Consent is required to prepare a waitlist entry.");
  return errors;
}
export const WAITLIST_NOTICE =
  "Joining interest only: this prepares an entry on your device. It is not submitted to Monarchis, creates no account, reserves no product and does not make you eligible to invest. Availability depends on a verified partner and clearance in your country.";
