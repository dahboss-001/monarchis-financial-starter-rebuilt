import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import OrderTicket from "@/components/OrderTicket";
export const metadata = { title: "Order ticket preview | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="PRE-TRADE" title="See exactly why every order is blocked today."
      lead="A real pre-trade ticket preview: eligibility, disclosure acknowledgement, suitability, concentration and holdings checks — evaluated fail-closed. No partner is verified and execution is disabled, so every ticket is blocked and no money can move.">
      <InfoCards items={[
        ["No fake execution", "A preview never becomes an order. Blockers are listed in full instead of a pretend confirmation."],
        ["Fees never invented", "Partner fees, spreads and FX are not cleared, so no fee or total-cost figure is shown."],
        ["Partner custody only", "At launch, money and assets would sit with the authorised partner/custodian — never with Monarchis."],
      ]} />
      <OrderTicket />
      <p>Before any category can open: <Link href="/launch-gates">launch gates</Link>,
        {" "}<Link href="/disclosures">draft disclosures</Link>,
        {" "}<Link href="/suitability">suitability self-check</Link> and
        {" "}<Link href="/platform">platform model</Link>.</p>
    </PublicPage>
  );
}
