import { GUIDES } from "@/lib/guides";
import { parseSiteOrigin } from "@/lib/site-routes";

// RSS feed of the public education guides. Without a configured site origin
// the feed still lists guides with relative links rather than inventing a
// production domain.
export const dynamic = "force-dynamic";

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function GET() {
  const origin = parseSiteOrigin(process.env.NEXT_PUBLIC_SITE_URL) ?? "";
  const items = GUIDES.map(
    (guide) => `    <item>
      <title>${escapeXml(guide.title)}</title>
      <link>${escapeXml(`${origin}/guides/${guide.slug}`)}</link>
      <guid isPermaLink="false">monarchis-guide-${escapeXml(guide.slug)}</guid>
      <category>${escapeXml(guide.category)}</category>
      <description>${escapeXml(guide.summary)} General information only, not financial advice.</description>
    </item>`,
  ).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Monarchis Financial guides</title>
    <link>${escapeXml(origin || "/guides")}</link>
    <description>Education guides from the Monarchis demonstration platform. No deposits, money movement or live investments are enabled.</description>
${items}
  </channel>
</rss>`;
  return new Response(xml, {
    headers: { "content-type": "application/rss+xml; charset=utf-8", "cache-control": "no-store" },
  });
}
