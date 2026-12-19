import DashboardShell from "@/components/DashboardShell";
import SimulationPanel from "@/components/SimulationPanel";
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
      <ProductsTable rows={products} />
      <SimulationPanel products={products} />
    </DashboardShell>
  );
}
