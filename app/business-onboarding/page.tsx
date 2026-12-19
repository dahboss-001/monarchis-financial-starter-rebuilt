import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import BusinessOnboardingPreview from "@/components/BusinessOnboardingPreview";
export const metadata = { title: "Business onboarding | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="BUSINESS ONBOARDING (KYB)" title="Who owns it, who controls it, whose money is it?"
      lead="Business verification rehearsed fail-closed: entity registration, 25%+ beneficial owners, authorised people and own-name banking. No KYB provider or partner acceptance is configured, so no business account can open today.">
      <InfoCards items={[
        ["Beneficial owners first", "Every person owning or controlling 25% or more must be identified and verified. Opaque or nominee ownership is refused, not worked around."],
        ["Authority must be evidenced", "Only authorised people may open or operate a business account, and each operator is individually identity-verified."],
        ["Own-name money only", "Funding and withdrawals use a bank account in the business's own name. Third-party money is refused."],
      ]} />
      <BusinessOnboardingPreview />
      <p>Related: <Link href="/business-banking">business banking</Link>,{" "}
        <Link href="/readiness">onboarding readiness</Link>, <Link href="/tax-residency">tax residency</Link> and{" "}
        <Link href="/mvp">MVP readiness</Link>.</p>
    </PublicPage>
  );
}
