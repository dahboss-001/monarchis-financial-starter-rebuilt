import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "Operations we will verify, not invent. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="AGRICULTURAL OPERATIONS" title="Operations we will verify, not invent."
      lead="No Monarchis farm, facility or operating result is claimed today. This page defines what must be evidenced before any operation is presented.">
      <InfoCards items={[
        ["Production", "Crops, livestock, poultry and aquaculture with site, operator and season records."],
        ["Processing & storage", "Throughput, warehousing and cold-chain evidence with utilisation records."],
        ["Supply chain", "Aggregation, logistics and offtake contracts verified with counterparties."],
      ]} />
      <p>Related: <Link href="/agriculture">agriculture</Link>, <Link href="/media">media gallery</Link>.</p>
    </PublicPage>
  );
}
