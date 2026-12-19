
import DashboardShell from "@/components/DashboardShell";
import { Pagination, SearchToolbar } from "@/components/ListControls";
import { requireAdminPage } from "@/lib/admin-page";
import { normalizeQuery, paginate, searchRows } from "@/lib/list-query";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { overview } = await requireAdminPage(); const sp = await searchParams; const q = normalizeQuery(sp.q);
  const page = paginate(searchRows(overview.auditLogs, q, (r) => [r.actor, r.action, r.detail]), sp.page, 10);
  return <DashboardShell admin><div className="eyebrow">ADMINISTRATION</div><h1>Audit activity</h1>
    <SearchToolbar q={q} label="Search audit activity" />
    {page.rows.length ? <div className="table-wrap"><table><caption className="sr-only">Audit activity</caption><thead><tr><th scope="col">Actor</th><th scope="col">Action</th><th scope="col">Detail</th><th scope="col">Time</th></tr></thead><tbody>{page.rows.map(r=><tr key={r.id}><td>{r.actor}</td><td>{r.action}</td><td>{r.detail}</td><td>{r.createdAt}</td></tr>)}</tbody></table></div> : <p className="empty-state">No audit events match.</p>}
    <Pagination base="/admin/audit" q={q} page={page} /></DashboardShell>;
}
