import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import FeesPreview from "@/components/FeesPreview";
export const metadata = { title: "Fees & total cost | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="FEES & TOTAL COST" title="No fee figure invented. Ever."
      lead="Every real fee line — commission, spread, FX, custody, management, platform, exit and tax — is shown as not cleared until a partner agreement and legal review document it. Hypothetical arithmetic uses only rates you type.">
      <InfoCards items={[
        ["Zero commission is not zero cost", "Spread and FX margin are real costs even when dealing is marketed as free. A real order ticket must itemise them before you confirm."],
        ["Annual charges compound", "A small percentage taken every year materially reduces long-term outcomes. Ongoing charges must be shown next to one-off charges, not buried."],
        ["Exit costs upfront", "Withdrawal, transfer-out and lock-in terms belong in the disclosure before investing — not discovered when you try to leave."],
      ]} />
      <FeesPreview />
      <p>Related: <Link href="/pricing">pricing</Link>,{" "}
        <Link href="/order-ticket">order ticket preview</Link>, <Link href="/disclosures">disclosures</Link> and{" "}
        <Link href="/mvp">MVP readiness</Link>.</p>
    </PublicPage>
  );
}
