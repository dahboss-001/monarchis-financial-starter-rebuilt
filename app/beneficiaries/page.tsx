import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import BeneficiariesPreview from "@/components/BeneficiariesPreview";
export const metadata = { title: "Beneficiaries & authorised persons | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="BENEFICIARIES" title="Who inherits, who can act? Rehearse it safely."
      lead="A real nomination preview: beneficiaries, joint holders, authorised persons, attorneys and trusted contacts — evaluated fail-closed. No account, partner or KYC provider is configured, so nothing can be recorded or relied on.">
      <InfoCards items={[
        ["Beneficiary is not joint holder", "A beneficiary receives on death and has no access while you live. A joint holder co-owns the account now and may withdraw from it. Confusing the two is a common and costly mistake."],
        ["Never type their details here", "This page asks for roles and relationships only, never a name, date of birth or ID number. A real process verifies each person through a provider — anyone asking for those details by chat is a red flag."],
        ["A will still matters", "Whether a nomination is effective depends on partner terms and local succession law, and it must sit alongside a current will. This preview is general information, not legal or estate advice."],
      ]} />
      <BeneficiariesPreview />
      <p>Related: <Link href="/readiness">onboarding readiness</Link>,
        {" "}<Link href="/tax-residency">tax residency preview</Link>,
        {" "}<Link href="/safety">safety centre</Link> and
        {" "}<Link href="/launch-gates">launch gates</Link>.</p>
    </PublicPage>
  );
}
