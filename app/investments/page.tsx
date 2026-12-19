import PublicPage, { InfoCards } from "@/components/PublicPage";
import { ProductsTable } from "@/components/RecordTables";
import { listProducts } from "@/lib/monarchis-data";
export const dynamic = "force-dynamic";
export const metadata = { title: "Understand risk before you invest. | Monarchis Financial" };
export default async function Page() {
  let products: Awaited<ReturnType<typeof listProducts>> = [];
  try { products = (await listProducts()).filter((p) => p.status === "active"); } catch { products = []; }
  return (
    <PublicPage eyebrow="INVESTMENT SERVICES" title="Understand risk before you invest."
      lead="Investment products may be unavailable until configured and approved. Simulations, if offered, are clearly separated from real investments and never promise returns.">
      <InfoCards items={[
        ["Product information", "Review objectives, fees, duration and risk band before making any decision."],
        ["Portfolio", "Holdings and performance appear only from verified records; empty means no verified holding is available."],
        ["Risk", "Capital is at risk. Past or simulated performance does not guarantee future results."],
      ]} />
      <h2>Catalogue (information only)</h2>
      <p className="notice">Listing a product here is not an offer to invest. Execution is disabled; a local-only simulation after sign-in invests nothing and promises no return.</p>
      <ProductsTable rows={products} />
    </PublicPage>
  );
}
