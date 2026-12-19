import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import AgriAllocationPreview from "@/components/AgriAllocationPreview";
export const metadata = { title: "Agricultural allocation rehearsal | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="AGRICULTURE · ALLOCATION" title="Spread the risk. Never promise the return."
      lead="Rehearse how a hypothetical amount could be spread across the eight agricultural categories and see concentration, correlation and seasonality warnings. Agricultural investment is not open: no project or plan is available, nothing is reserved, and no return is projected.">
      <InfoCards items={[
        ["Labels are not diversification", "Livestock, poultry and aquaculture share feed and disease risk; crops share weather and price risk. Correlated categories protect less than their names suggest."],
        ["Seasonality is illiquidity", "Farm money follows planting, growing and harvest cycles. A short horizon can force an exit before any distribution exists."],
        ["Concentration cuts both ways", "One category above 40% means one failed season, outbreak or buyer can dominate the whole outcome."],
      ]} />
      <AgriAllocationPreview />
      <p>Related: <Link href="/agriculture">agriculture overview</Link>,{" "}
        <Link href="/agriculture/projects">projects (honestly empty)</Link>,{" "}
        <Link href="/agriculture/plans">plans</Link>,{" "}
        <Link href="/suitability">suitability self-check</Link> and{" "}
        <Link href="/fees">fees &amp; total cost</Link>.</p>
    </PublicPage>
  );
}
