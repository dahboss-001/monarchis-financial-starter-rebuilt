import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { Pagination, SearchToolbar } from "@/components/ListControls";
import { requireAdminPage } from "@/lib/admin-page";
import { normalizeQuery, paginate, searchRows } from "@/lib/list-query";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { overview } = await requireAdminPage(); const sp = await searchParams; const q = normalizeQuery(sp.q);
  const page = paginate(searchRows(overview.users, q, (u) => [u.name, u.email, u.status]), sp.page, 10);
  return <DashboardShell admin><div className="eyebrow">ADMINISTRATION</div><h1>Customers</h1>
    <SearchToolbar q={q} label="Search customers" />
    {page.rows.length ? <div className="table-wrap"><table><caption className="sr-only">Customers</caption><thead><tr><th scope="col">Name</th><th scope="col">Email</th><th scope="col">Status</th><th scope="col">Created</th></tr></thead><tbody>{page.rows.map(u=><tr key={u.id}><td><Link href={`/admin/customers/${u.id}`}>{u.name||"View customer"}</Link></td><td>{u.email}</td><td>{u.status}</td><td>{u.createdAt}</td></tr>)}</tbody></table></div> : <p className="empty-state">No customers match.</p>}
    <Pagination base="/admin/customers" q={q} page={page} /></DashboardShell>;
}
