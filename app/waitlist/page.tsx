import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import WaitlistForm from "@/components/WaitlistForm";
export const metadata = { title: "Waitlist | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="WAITLIST" title="Be first to know when a category opens in your country"
      lead="Monarchis launches category by category, country by country, only through authorised partners. Register interest below — honestly, on your device only until a real waitlist service exists.">
      <InfoCards items={[
        ["1. Partner verified", "Authorisation checked on the regulator's register for that product and country."],
        ["2. Disclosures cleared", "Provider, fees, risks and documents published before any order."],
        ["3. Onboarding opens", "Identity verification, then a partner account in your own name."],
      ]} />
      <WaitlistForm />
      <p>Before onboarding opens, read the <Link href="/disclosures">draft disclosures</Link>, <Link href="/readiness">readiness checklist</Link> and <Link href="/platform">platform page</Link>.</p>
    </PublicPage>
  );
}
