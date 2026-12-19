import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
export const metadata = { title: "Leadership not yet published. | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="COMPANY LEADERSHIP" title="Leadership not yet published."
      lead="No leadership biography is published until identities, roles and consent are verified. Monarchis will not invent executives, advisers or credentials.">
      <InfoCards items={[
        ["What will be shown", "Verified name, role, relevant experience and conflicts, with consent."],
        ["Governance", "Named compliance, complaints, reconciliation and AML owners are a launch gate."],
        ["Contact", "Use the contact page; no personal contact details are published without consent."],
      ]} />
      <p>Related: <Link href="/about">about</Link>, <Link href="/contact">contact</Link>, <Link href="/mvp">MVP readiness</Link>.</p>
    </PublicPage>
  );
}
