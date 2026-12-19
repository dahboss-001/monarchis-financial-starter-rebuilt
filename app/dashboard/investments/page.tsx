import DashboardShell from "@/components/DashboardShell";
import SimulationPanel from "@/components/SimulationPanel";
import { CATALOGUE, CATEGORY_LABELS, portfolioSummary } from "@/lib/platform";
import { requireDashboard, activeProducts } from "@/lib/dashboard-page";
import { ProductsTable } from "@/components/RecordTables";
export const dynamic = "force-dynamic";
export default async function Page() {
  await requireDashboard();
  const products = await activeProducts();
  return (
    <DashboardShell>
      <div className="eyebrow">INVESTMENTS</div>
      <h1>Investment products and portfolio</h1>
      <p className="empty-state">No verified holdings or returns are recorded. Investment execution is disabled; product information below is not an offer or guarantee.</p>
      <p className="empty-state">{portfolioSummary([]).notice}</p>
      <h2>Categories (partner model)</h2>
      <ul>{CATALOGUE.map((c)=><li key={c.id}><strong>{CATEGORY_LABELS[c.category]}</strong> — not available yet; no verified partner, orders blocked.</li>)}</ul>
      <ProductsTable rows={products} />
      <SimulationPanel products={products} />
    </DashboardShell>
  );
}
