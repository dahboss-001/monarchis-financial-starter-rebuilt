import Link from "next/link";
import { notFound } from "next/navigation";
import PublicPage from "@/components/PublicPage";
import { CATALOGUE, CATEGORY_LABELS } from "@/lib/platform";
import { disclosureFor } from "@/lib/partner-onboarding";
export function generateStaticParams() { return CATALOGUE.map((p) => ({ id: p.id })); }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = CATALOGUE.find((p) => p.id === id);
  if (!product) notFound();
  const d = disclosureFor(product);
  const rows: Array<[string, string]> = [
    ["Provider", d.provider], ["Regulator", d.regulator], ["Custody", d.custody],
    ["Fees", d.fees], ["Risks", d.risks], ["Liquidity & exit", d.liquidity],
    ["Documents", d.documents], ["Complaints", d.complaints],
  ];
  return (
    <PublicPage eyebrow="DRAFT DISCLOSURE" title={`${CATEGORY_LABELS[product.category]} disclosure`}
      lead={product.summary}>
      <p className="notice" role="note">Version {d.version} — draft, not cleared. No partner is verified, this product is not available, and this page is not an offer to invest.</p>
      <div className="cards">
        {rows.map(([label, value]) => (
          <article className="card" key={label}><h3>{label}</h3><p>{value}</p></article>
        ))}
      </div>
      <p><Link href="/disclosures">All disclosures</Link> · <Link href="/waitlist">Register interest</Link> · <Link href="/risk">Risk disclosures</Link></p>
    </PublicPage>
  );
}
