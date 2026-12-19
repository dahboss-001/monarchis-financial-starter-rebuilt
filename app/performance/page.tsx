import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "No performance to report. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="INVESTMENT PERFORMANCE" title="No performance to report."
      lead="No investment has been offered or sold, so there is no performance history. Monarchis will not fabricate returns, charts or investor results.">
      <InfoCards items={[
        ["When reporting starts", "Only audited/reconciled project results, net of documented fees, with periods and methodology stated."],
        ["Past performance", "Even genuine past performance would not guarantee future results."],
        ["Benchmarks", "Any comparison must be like-for-like and legally cleared."],
      ]} />
      <p>Related: <Link href="/statements">statements centre</Link>, <Link href="/risk">risk disclosure</Link>.</p>
    </PublicPage>
  );
}
