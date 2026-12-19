import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "Withdrawals \u2014 draft, disabled. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="WITHDRAWAL POLICY" title="Withdrawals \u2014 draft, disabled."
      lead="No balance exists to withdraw and no withdrawal rail is configured. This draft states intended controls.">
      <InfoCards items={[
        ["Own-name only", "Withdrawals only to verified own-name bank/wallet; third-party payments refused."],
        ["Checks", "KYC, balance verification, 2FA, admin approval and AML review before release."],
        ["Fees & timing", "Documented before any account opens; no fee or arrival time is invented today."],
      ]} />
      <p>Related: <Link href="/closure">closure & transfers</Link>, <Link href="/fees">fees</Link>.</p>
    </PublicPage>
  );
}
