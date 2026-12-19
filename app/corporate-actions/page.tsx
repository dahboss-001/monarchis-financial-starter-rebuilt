import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import CorporateActionsPreview from "@/components/CorporateActionsPreview";
export const metadata = { title: "Corporate actions & income | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="CORPORATE ACTIONS & INCOME" title="Dividends and elections, with no silent defaults."
      lead="A real corporate-actions preview: cash dividends, reinvestment elections, rights issues, tender offers, merger elections, shareholder votes, splits and returns of capital — evaluated fail-closed. No account, holdings or custodian is configured, so nothing can be paid, elected or voted.">
      <InfoCards items={[
        ["The record date decides", "Entitlement to a dividend, rights issue or vote is fixed by who held the asset on the record date. Buying afterwards does not create an entitlement, and custodian deadlines are earlier than issuer deadlines."],
        ["Doing nothing is a choice", "Miss an election deadline and the issuer's default applies — often cash for dividends, and for rights issues the entitlement can lapse worthless. A real platform must surface the deadline and the default before they bite."],
        ["Never pay to claim what you own", "This page asks about your situation only, never a company, ticker or account detail. Genuine dividends and entitlements never require an upfront fee to 'release' them — anyone asking for one is running a scam."],
      ]} />
      <CorporateActionsPreview />
      <p>Related: <Link href="/statements">statements preview</Link>,
        {" "}<Link href="/order-ticket">order ticket preview</Link>,
        {" "}<Link href="/safety">safety centre</Link> and
        {" "}<Link href="/launch-gates">launch gates</Link>.</p>
    </PublicPage>
  );
}
