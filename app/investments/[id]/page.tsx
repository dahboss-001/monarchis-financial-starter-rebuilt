import Link from "next/link";
import { notFound } from "next/navigation";
import PublicPage from "@/components/PublicPage";
import { listProducts } from "@/lib/monarchis-data";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let product;
  try { product = (await listProducts()).find((p) => p.id === id && p.status === "active"); } catch { product = undefined; }
  if (!product) notFound();
  return (
    <PublicPage eyebrow="INVESTMENT PRODUCT" title={product.name}
      lead="Product information only — not an offer, and no return is promised. Investment execution is disabled in demo/onboarding mode.">
      <section className="panel">
        <p>{product.summary}</p>
        <p>Risk band: {product.riskBand}</p>
        <p>Range: {product.minAmount}–{product.maxAmount} {product.currency}</p>
        <p>Fee: {product.feePercent}% · Term: {product.durationMonths} months</p>
        <p>Capital is at risk in any real investment. Past or simulated performance does not guarantee future results. A local-only simulation is available after sign-in; it invests nothing.</p>
        <p><Link href="/investments">Back to catalogue</Link> · <Link href="/risk">Risk disclosures</Link></p>
      </section>
    </PublicPage>
  );
}
