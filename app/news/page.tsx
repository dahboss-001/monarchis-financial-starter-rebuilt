import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "Build updates, not hype. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="NEWS & UPDATES" title="Build updates, not hype."
      lead="Genuine platform updates are logged on the updates page. No partnership, licence, launch or result is announced until verified.">
      <InfoCards items={[
        ["Announcements", "Only verified company news with dates and sources."],
        ["No fake milestones", "Investor counts, funding totals and returns are never invented."],
        ["Subscribe", "No mailing list is configured; nothing is collected here."],
      ]} />
      <p>Related: <Link href="/updates">updates log</Link>.</p>
    </PublicPage>
  );
}
