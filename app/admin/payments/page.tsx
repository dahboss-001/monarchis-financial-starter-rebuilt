import DashboardShell from "@/components/DashboardShell";
import AdminAction from "@/components/AdminAction";
import { Pagination, SearchToolbar } from "@/components/ListControls";
import { requireAdminPage } from "@/lib/admin-page";
import { normalizeQuery, paginate, searchRows } from "@/lib/list-query";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { overview } = await requireAdminPage(); const sp = await searchParams; const q = normalizeQuery(sp.q);
  const page = paginate(searchRows(overview.paymentRequests, q, (r) => [r.email, r.type, r.status, r.paymentMethod, r.currency]), sp.page, 10);
  return <DashboardShell admin><div className="eyebrow">ADMINISTRATION</div><h1>Payment request review</h1>
    <SearchToolbar q={q} label="Search payment request review" /><p className="notice">Approving a request records a review decision only. It does not move money or prove settlement.</p>
    {page.rows.length ? page.rows.map(r => <article className="panel" key={r.id}><h3>{r.type} {r.amount} {r.currency}</h3><p>{r.email} · {r.paymentMethod} · {r.createdAt}</p><p>{r.note}</p><AdminAction kind="payment" id={r.id} current={r.status} statuses={["pending","approved","rejected","processing"]} /></article>) : <p className="empty-state">No payment requests match.</p>}
    <Pagination base="/admin/payments" q={q} page={page} /></DashboardShell>;
}
