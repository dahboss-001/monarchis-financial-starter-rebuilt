import DashboardShell from "@/components/DashboardShell";
import AdminAction from "@/components/AdminAction";
import { Pagination, SearchToolbar } from "@/components/ListControls";
import { requireAdminPage } from "@/lib/admin-page";
import { normalizeQuery, paginate, searchRows } from "@/lib/list-query";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { overview } = await requireAdminPage(); const sp = await searchParams; const q = normalizeQuery(sp.q);
  const page = paginate(searchRows(overview.products, q, (r) => [r.name, r.riskBand, r.status, r.currency]), sp.page, 10);
  return <DashboardShell admin><div className="eyebrow">ADMINISTRATION</div><h1>Investment management</h1>
    <SearchToolbar q={q} label="Search investment management" />
    {page.rows.length ? page.rows.map(r => <article className="panel" key={r.id}><h3>{r.name}</h3><p>{r.summary}</p><p>{r.riskBand} · {r.minAmount}–{r.maxAmount} {r.currency} · fee {r.feePercent}%</p><AdminAction kind="product" id={r.id} current={r.status} statuses={["draft","active","suspended","archived"]} /></article>) : <p className="empty-state">No products match. Create draft products from admin overview.</p>}
    <Pagination base="/admin/investments" q={q} page={page} /></DashboardShell>;
}
