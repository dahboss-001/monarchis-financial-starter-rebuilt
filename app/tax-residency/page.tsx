import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import TaxResidencyPreview from "@/components/TaxResidencyPreview";
export const metadata = { title: "Tax residency self-certification | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="TAX RESIDENCY" title="Where are you taxed? Rehearse it honestly."
      lead="A real self-certification preview: countries of tax residence, tax ID status, US-person indicators and acknowledgements — evaluated fail-closed. No partner, reporting registration or verified account is configured, so nothing can be submitted or reported.">
      <InfoCards items={[
        ["Residence is not citizenship", "Tax residence follows each country's rules — days present, home, ties — not your passport alone. Dual residence is possible, and treaties decide conflicts. This preview cannot determine it for you."],
        ["Never type the number", "This page asks whether a tax ID exists, never what it is. A real process collects the number through a verified provider after identity checks — anyone asking for it on a public page or by chat is a red flag."],
        ["Reporting is real", "Under CRS/FATCA-style rules, account information can be reported to tax authorities and exchanged between countries. A real certification must be truthful, and updated when circumstances change."],
      ]} />
      <TaxResidencyPreview />
      <p>Related: <Link href="/readiness">onboarding readiness</Link>,
        {" "}<Link href="/statements">statements preview</Link>,
        {" "}<Link href="/platform">platform</Link> and
        {" "}<Link href="/launch-gates">launch gates</Link>.</p>
    </PublicPage>
  );
}
