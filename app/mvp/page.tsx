import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import MvpCentre from "@/components/MvpCentre";
export const metadata = { title: "MVP readiness | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="MVP READINESS" title="Built locally is not launch-ready."
      lead="The Monarchis MVP is the first controlled launch gate: one category, Nigeria first, invited cohort, regulated activity through a verified licensed partner. This page shows exactly what is built, what is blocked, and the owner decisions in order.">
      <InfoCards items={[
        ["One gate first", "Five categories and Nigeria + international remain the direction, but the MVP opens one product in one country first. Each further category and country is its own gate."],
        ["Partner holds the money", "Custody, payments, execution and settlement sit with a verified licensed partner. Monarchis never holds customer funds and publishes no account details."],
        ["Zero gates passed", "Local completeness is not authorisation. Until partner, legal, KYC, payments, reconciliation and owner approval all pass, no product opens."],
      ]} />
      <MvpCentre />
      <p>Related: <Link href="/launch-gates">launch gates</Link>,{" "}
        <Link href="/platform">platform</Link>, <Link href="/status">service status</Link> and{" "}
        <Link href="/disclosures">disclosures</Link>.</p>
    </PublicPage>
  );
}
