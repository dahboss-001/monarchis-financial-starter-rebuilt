import DashboardShell from "@/components/DashboardShell";
import AdminAction from "@/components/AdminAction";
import { Pagination, SearchToolbar } from "@/components/ListControls";
import { requireAdminPage } from "@/lib/admin-page";
import { normalizeQuery, paginate, searchRows } from "@/lib/list-query";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { overview } = await requireAdminPage(); const sp = await searchParams; const q = normalizeQuery(sp.q);
  const page = paginate(searchRows(overview.supportTickets, q, (r) => [r.email, r.subject, r.status]), sp.page, 10);
  return <DashboardShell admin><div className="eyebrow">ADMINISTRATION</div><h1>Support queue</h1>
    <SearchToolbar q={q} label="Search support queue" />
    {page.rows.length ? page.rows.map(r => <article className="panel" key={r.id}><h3>{r.subject}</h3><p>{r.email} · {r.createdAt}</p><p>{r.message}</p>{r.replies?.map((x,i)=><p key={i}><strong>{x.author}:</strong> {x.message}</p>)}<AdminAction kind="support" id={r.id} current={r.status} statuses={["new","in_progress","resolved"]} /></article>) : <p className="empty-state">No tickets match.</p>}
    <Pagination base="/admin/support" q={q} page={page} /></DashboardShell>;
}
