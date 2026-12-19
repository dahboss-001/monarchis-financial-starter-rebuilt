import DashboardShell from "@/components/DashboardShell";
import AdminAction from "@/components/AdminAction";
import { Pagination, SearchToolbar } from "@/components/ListControls";
import { requireAdminPage } from "@/lib/admin-page";
import { normalizeQuery, paginate, searchRows } from "@/lib/list-query";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { overview } = await requireAdminPage(); const sp = await searchParams; const q = normalizeQuery(sp.q);
  const page = paginate(searchRows(overview.kycCases, q, (r) => [r.firstName, r.lastName, r.applicantEmail, r.country, r.status]), sp.page, 10);
  return <DashboardShell admin><div className="eyebrow">ADMINISTRATION</div><h1>KYC reviews</h1>
    <SearchToolbar q={q} label="Search kyc reviews" />
    {page.rows.length ? page.rows.map(r => <article className="panel" key={r.id}><h3>{r.firstName} {r.lastName}</h3><p>{r.applicantEmail} · {r.country} · {r.documentType}</p><p>{r.notes}</p><AdminAction kind="kyc" id={r.id} current={r.status} statuses={["submitted","under_review","approved","rejected"]} /></article>) : <p className="empty-state">No KYC cases match.</p>}
    <Pagination base="/admin/kyc" q={q} page={page} /></DashboardShell>;
}
