import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import StatementPreview from "@/components/StatementPreview";
export const metadata = { title: "Statements & reporting | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="STATEMENTS & REPORTING" title="Statements that cannot be faked into existence."
      lead="A real reporting preview: holdings, transactions, fees, income and corporate actions by period — evaluated fail-closed. No partner or verified account is configured, so every section is honestly empty and no official statement can be issued.">
      <InfoCards items={[
        ["Partner is source of truth", "At launch the authorised partner/custodian statement would govern holdings and transactions. Monarchis would reconcile its shadow records against it and disclose breaks — never replace it."],
        ["No invented balances", "No balance, return, fee total or tax figure is estimated or backfilled. Empty means empty, labelled as such in every section."],
        ["Verify authenticity", "A statement file sent by message or email proves nothing. At launch, verify in the partner portal you reached independently, and treat guaranteed-return statements as a scam red flag."],
      ]} />
      <StatementPreview />
      <p>Related: <Link href="/platform">platform model</Link>,
        {" "}<Link href="/launch-gates">launch gates</Link>,
        {" "}<Link href="/disclosures">product disclosures</Link> and
        {" "}<Link href="/safety">safety centre</Link>.</p>
    </PublicPage>
  );
}
