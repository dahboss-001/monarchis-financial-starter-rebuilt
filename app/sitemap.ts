import type { MetadataRoute } from "next";
import { sitemapUrls } from "@/lib/site-routes";

// Empty until NEXT_PUBLIC_SITE_URL is set to the real production origin.
// Only public routes are listed; dashboard/admin/auth/api never appear.
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapUrls(process.env.NEXT_PUBLIC_SITE_URL).map((url) => ({ url }));
}
