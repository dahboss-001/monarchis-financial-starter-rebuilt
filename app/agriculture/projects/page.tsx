import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "No projects published yet. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="PROJECT PORTFOLIO" title="No projects published yet."
      lead="The portfolio is honestly empty. Monarchis will not invent farms, assets, photographs or results. Projects appear here only after evidence, partner and legal verification.">
      <InfoCards items={[
        ["What a listing must contain", "Name, description, location, operating company, authentic media, minimum, duration, funding target/progress, assumptions, risks, distribution method and supporting documents."],
        ["Admin lifecycle", "Administrators can draft, publish, suspend and archive projects \u2014 publishing is blocked until every evidence check passes."],
        ["Funding progress", "Progress will come from reconciled partner/ledger records only, never typed-in marketing figures."],
      ]} />
      <p>Related: <Link href="/agriculture">agriculture overview</Link>, <Link href="/disclosures/agriculture-core">agriculture disclosure</Link>.</p>
    </PublicPage>
  );
}
