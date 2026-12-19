import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import RecurringPlanPreview from "@/components/RecurringPlanPreview";
export const metadata = { title: "Recurring investment plans | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="RECURRING PLANS" title="Regular investing, without the fairy tale."
      lead="A real recurring-plan preview: frequency, amount, schedule, affordability and acknowledgements — evaluated fail-closed. No partner, open product or payment mandate is configured, so every plan is blocked and nothing will be collected.">
      <InfoCards items={[
        ["Contributions only", "Totals show money you would pay in — never a projected value. Regular investing spreads purchase prices over time; it does not guarantee a profit and does not prevent a loss."],
        ["No mandate exists", "Monarchis cannot collect a direct debit or standing instruction today and publishes no account details. Anyone asking you to send a regular payment to a personal account is a scam red flag."],
        ["Pause terms first", "Before any real plan, pause, skip, missed-payment and cancellation terms must be documented and confirmed — not discovered after the first failed collection."],
      ]} />
      <RecurringPlanPreview />
      <p>Related: <Link href="/suitability">suitability self-check</Link>,
        {" "}<Link href="/order-ticket">order ticket</Link>,
        {" "}<Link href="/funding">funding preview</Link> and
        {" "}<Link href="/launch-gates">launch gates</Link>.</p>
    </PublicPage>
  );
}
