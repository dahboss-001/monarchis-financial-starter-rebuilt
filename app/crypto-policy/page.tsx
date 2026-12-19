import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "Crypto policy \u2014 draft, disabled. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="CRYPTO PAYMENT POLICY" title="Crypto policy \u2014 draft, disabled."
      lead="No crypto deposit or withdrawal is accepted today. This draft states the controls that must exist before enablement.">
      <InfoCards items={[
        ["Supported assets", "USDT, USDC, BTC, ETH on explicitly configured networks only, via a licensed VASP/custodian."],
        ["Verification", "Hash format, confirmations, duplicate-reference protection, reconciliation; screenshots never credit."],
        ["Risk", "Volatility, irreversibility, network fees, wrong-network loss and regulatory change."],
      ]} />
      <p>Related: <Link href="/crypto-payments">crypto payments</Link>, <Link href="/risk">risk disclosure</Link>.</p>
    </PublicPage>
  );
}
