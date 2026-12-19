import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import { CATALOGUE, CATEGORY_LABELS } from "@/lib/platform";
export const metadata = { title: "Product disclosures | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="DISCLOSURES" title="Product disclosures — draft, none cleared yet"
      lead="Every category will show its authorised provider, regulator, custody, fees, risks, liquidity, documents and complaints route before any order. Until a partner is verified, these pages state plainly what is not yet set.">
      <p className="notice" role="note">Draft disclosures only. No product is available and nothing here is an offer to invest.</p>
      <div className="cards">
        {CATALOGUE.map((p) => (
          <article className="card" key={p.id}>
            <h3>{CATEGORY_LABELS[p.category]}</h3><p>{p.summary}</p>
            <p><strong>Status:</strong> Draft — not cleared</p>
            <Link href={`/disclosures/${p.id}`}>Read draft disclosure</Link>
          </article>
        ))}
      </div>
    </PublicPage>
  );
}
