import DashboardShell from "@/components/DashboardShell";
import { PaymentsTable } from "@/components/RecordTables";
import { Pagination, SearchToolbar } from "@/components/ListControls";
import { requireDashboard } from "@/lib/dashboard-page";
import { normalizeQuery, paginate, searchRows } from "@/lib/list-query";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { overview } = await requireDashboard(); const sp = await searchParams; const q = normalizeQuery(sp.q);
  const page = paginate(searchRows(overview.paymentRequests, q, (r) => [r.type, r.status, r.paymentMethod, r.currency, r.id]), sp.page, 10);
  return <DashboardShell><div className="eyebrow">TRANSACTIONS</div><h1>Payment requests and transaction history</h1>
    <p className="notice">These are review requests only. A pending or approved request does not prove that money moved. Transfers, deposits and withdrawals through a payment gateway are unavailable until configured.</p>
    <SearchToolbar q={q} label="Search payment requests" /><PaymentsTable rows={page.rows} />
    <Pagination base="/dashboard/transactions" q={q} page={page} /></DashboardShell>;
}
