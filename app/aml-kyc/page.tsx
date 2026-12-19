import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "Identity checks before any money. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="AML / KYC POLICY" title="Identity checks before any money."
      lead="Draft policy summary, not legal advice. No KYC provider is configured and no identity document should be sent by email.">
      <InfoCards items={[
        ["Verification", "Identity, address, sanctions/PEP screening and source-of-funds checks via a licensed provider, once appointed."],
        ["Ongoing monitoring", "Transaction monitoring, change-of-circumstances updates and account suspension powers."],
        ["Data protection", "Minimum necessary data, retention schedule and data-rights process."],
      ]} />
      <p>Related: <Link href="/data-rights">data rights</Link>, <Link href="/tax-residency">tax residency</Link>.</p>
    </PublicPage>
  );
}
