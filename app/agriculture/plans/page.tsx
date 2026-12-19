import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "Plans configurable. None on sale. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="INVESTMENT PLANS" title="Plans configurable. None on sale."
      lead="Proposed minimum is $100 equivalent with USD-denominated reporting, subject to legal review and a verified partner. No plan promises a fixed or guaranteed return.">
      <InfoCards items={[
        ["Return methodology", "Distributions only from actual project performance and approved contractual obligations \u2014 never a promised percentage on a timer."],
        ["Configurable terms", "Minimum/maximum, duration, distribution frequency, fees, project allocation and risk class are admin-configured and disclosed before any sale."],
        ["Loss possible", "You could lose principal. Distributions may be delayed or zero. Read the risk disclosure before considering any future offer."],
      ]} />
      <p>Related: <Link href="/fees">fees</Link>, <Link href="/suitability">suitability check</Link>, <Link href="/risk">risk disclosure</Link>.</p>
    </PublicPage>
  );
}
