import type { MetadataRoute } from "next";
import { DISALLOWED_ROUTES, parseSiteOrigin } from "@/lib/site-routes";

// Protected areas are never crawlable. A sitemap URL is advertised only
// when a real site origin is configured; no domain is invented.
export default function robots(): MetadataRoute.Robots {
  const origin = parseSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL);
  return {
    rules: { userAgent: "*", allow: "/", disallow: [...DISALLOWED_ROUTES] },
    ...(origin ? { sitemap: `${origin}/sitemap.xml` } : {}),
  };
}
