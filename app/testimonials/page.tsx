import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "No testimonials yet. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="TESTIMONIALS" title="No testimonials yet."
      lead="Monarchis has no verified investor testimonials and will not generate fake identities, experiences or payment screenshots.">
      <InfoCards items={[
        ["How feedback will work", "Verified customers only, written consent, moderation before display."],
        ["Return claims", "Testimonials claiming returns are refused unless substantiated and legally cleared."],
        ["Complaints", "Negative feedback routes to the complaints process, not hidden."],
      ]} />
      <p>Related: <Link href="/complaints">complaints</Link>, <Link href="/updates">updates</Link>.</p>
    </PublicPage>
  );
}
