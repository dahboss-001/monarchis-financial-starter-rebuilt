import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "How investment would work \u2014 once cleared. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="HOW IT WORKS" title="How investment would work \u2014 once cleared."
      lead="These steps describe the intended, gated process. Today every money step is disabled.">
      <InfoCards items={[
        ["1. Register & verify", "Create an account, verify email, complete KYC/AML and suitability. Country eligibility is checked fail-closed."],
        ["2. Choose a verified project", "Only published, evidence-verified projects with cleared disclosures and documented fees could be offered."],
        ["3. Fund via licensed partner", "Money would go to the authorised partner/custodian, never a personal or Monarchis-held account. Crypto only via a licensed provider with on-chain verification."],
        ["4. Track & distributions", "Holdings, distributions and statements from reconciled records. Distributions depend on real project performance."],
      ]} />
      <p>Related: <Link href="/platform">platform</Link>, <Link href="/launch-gates">launch gates</Link>, <Link href="/funding">funding centre</Link>.</p>
    </PublicPage>
  );
}
