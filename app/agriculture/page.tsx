import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "Agriculture, with evidence first. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="AGRICULTURAL INVESTMENT" title="Agriculture, with evidence first."
      lead="Monarchis is being built as an agricultural investment platform around verifiable projects. It is not open: no project is published, no plan is on sale, no deposit is accepted and no return is promised.">
      <InfoCards items={[
        ["Eight categories", "Crop production, commercial farming, livestock, poultry, aquaculture, processing, supply chains, and storage & distribution."],
        ["Evidence before offers", "Every project must show location, operating company, authentic photos/videos, objectives, funding target, assumptions, risks, distribution method and documents \u2014 verified before publishing."],
        ["Capital at risk", "Agriculture is seasonal and exposed to weather, disease, input costs and prices. Principal can be lost; distributions can be delayed or zero."],
      ]} />
      <p>Related: <Link href="/agriculture/projects">project portfolio</Link>, <Link href="/agriculture/plans">investment plans</Link>, <Link href="/how-it-works">how it works</Link>, <Link href="/risk">risk disclosure</Link>.</p>
    </PublicPage>
  );
}
