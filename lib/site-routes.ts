// Public routes safe to list in a sitemap. Protected areas (dashboard,
// admin, auth, onboarding, api) are never listed and are disallowed in
// robots. No production domain is assumed: the sitemap is empty until
// NEXT_PUBLIC_SITE_URL is configured with a valid site origin.
export const PUBLIC_ROUTES = [
  "/", "/about", "/personal-banking", "/business-banking", "/investments",
  "/markets", "/services", "/pricing", "/help", "/faq", "/contact",
  "/privacy", "/terms", "/risk", "/status", "/accessibility", "/privacy-choices",
  // Guide routes mirror lib/guides.ts slugs (asserted in tests/guides.test.mjs).
  "/guides", "/guides/spot-a-financial-scam", "/guides/budgeting-basics",
  "/guides/understand-payment-requests", "/guides/prepare-for-verification",
  "/calculators", "/safety", "/readiness", "/tools", "/tools/invoice",
  "/glossary", "/search", "/platform", "/disclosures", "/waitlist", "/launch-gates", "/suitability", "/order-ticket", "/funding", "/statements", "/recurring", "/tax-residency", "/beneficiaries", "/closure", "/corporate-actions", "/mvp", "/data-rights", "/business-onboarding", "/fees",
  "/disclosures/stocks-etfs-core", "/disclosures/crypto-core", "/disclosures/real-estate-core",
  "/disclosures/agriculture-core", "/disclosures/managed-core", "/complaints", "/updates", "/agriculture", "/agriculture/projects", "/agriculture/plans", "/agriculture/allocation", "/how-it-works", "/operations", "/performance", "/leadership", "/media", "/testimonials", "/crypto-payments", "/aml-kyc", "/crypto-policy", "/withdrawal-policy", "/news", "/site-map", "/offline",
] as const;

export const DISALLOWED_ROUTES = ["/dashboard/", "/admin/", "/api/", "/auth", "/onboarding"] as const;

/** Returns a clean origin or null. Rejects credentials, paths and non-https
 *  origins (http allowed only for localhost development). */
export function parseSiteOrigin(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let url: URL;
  try { url = new URL(raw.trim()); } catch { return null; }
  if (url.username || url.password) return null;
  if (url.pathname !== "/" && url.pathname !== "") return null;
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (url.protocol !== "https:" && !(local && url.protocol === "http:")) return null;
  return url.origin;
}

export function sitemapUrls(rawOrigin: string | null | undefined): string[] {
  const origin = parseSiteOrigin(rawOrigin);
  if (!origin) return [];
  return PUBLIC_ROUTES.map((route) => `${origin}${route === "/" ? "" : route}`);
}
