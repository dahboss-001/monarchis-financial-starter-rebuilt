import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import MoneyMovementPreview from "@/components/MoneyMovementPreview";
export const metadata = { title: "Funding & withdrawals | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="MONEY MOVEMENT" title="Funding and withdrawals, blocked honestly today."
      lead="A real instruction preview: own-name accounts only, source-of-funds, partner-direct settlement, fee/FX disclosure and withdrawal-to-source rules — evaluated fail-closed. No partner or payment rail is configured, so every instruction is blocked and no money can move.">
      <InfoCards items={[
        ["Never through Monarchis", "At launch, money would move directly between your own-name account and the authorised partner/processor. Monarchis publishes no account details and holds no customer funds."],
        ["Own name only", "Third-party, cash and agent payments are refused. Withdrawals return only to a verified own-name account, normally the original funding source."],
        ["No invented fees or times", "Fees, FX, limits and settlement times are not cleared, so no total cost or arrival time is shown — and anyone guaranteeing instant credit is a red flag."],
      ]} />
      <MoneyMovementPreview />
      <p>Before any money can move: <Link href="/launch-gates">launch gates</Link>,
        {" "}<Link href="/platform">platform model</Link>,
        {" "}<Link href="/order-ticket">order ticket preview</Link> and
        {" "}<Link href="/safety">safety centre</Link>.</p>
    </PublicPage>
  );
}
