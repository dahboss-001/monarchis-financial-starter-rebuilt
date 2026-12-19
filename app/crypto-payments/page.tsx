import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "Crypto architecture ready. Deposits disabled. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="CRYPTO PAYMENTS" title="Crypto architecture ready. Deposits disabled."
      lead="USDT, USDC, BTC and ETH are modelled with explicit networks and confirmation thresholds, but no provider, wallet or custody is configured. Do not send crypto to anyone claiming to be Monarchis.">
      <InfoCards items={[
        ["Never screenshot-credited", "A deposit would require a unique reference, provider-issued address, on-chain hash verification, confirmations and reconciliation."],
        ["Wrong network = loss", "Network must match exactly; transfers are generally irreversible and volatile."],
        ["Withdrawals", "Own verified wallet only, 2FA and recorded admin approval; fees reported separately."],
      ]} />
      <p>Related: <Link href="/crypto-policy">crypto payment policy</Link>, <Link href="/funding">funding centre</Link>.</p>
    </PublicPage>
  );
}
