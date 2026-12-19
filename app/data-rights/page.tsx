import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import DataRightsPreview from "@/components/DataRightsPreview";
export const metadata = { title: "Data rights | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="DATA RIGHTS" title="Your data, with identity checked first."
      lead="Access, correction, erasure, portability, restriction, objection and marketing opt-out — rehearsed fail-closed. No verified privacy channel or retention schedule is configured, so nothing can be submitted today.">
      <InfoCards items={[
        ["Verify before release", "Personal data is never released, corrected or deleted to an unverified requester — and verification never means sharing a password, PIN or one-time code."],
        ["Erasure has limits", "Financial, tax and AML records may have to be retained after account closure, with the reason explained. Deletion is not a rewrite of accurate history."],
        ["Partner-held data", "Custody, payment and KYC partners hold their own records. A real response maps who holds what instead of promising one request deletes everything."],
      ]} />
      <DataRightsPreview />
      <p>Related: <Link href="/privacy">privacy notice (draft)</Link>,{" "}
        <Link href="/privacy-choices">privacy choices</Link>, <Link href="/safety">safety centre</Link> and{" "}
        <Link href="/mvp">MVP readiness</Link>.</p>
    </PublicPage>
  );
}
