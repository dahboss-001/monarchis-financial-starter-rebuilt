import DashboardShell from "@/components/DashboardShell";
import { TicketsTable } from "@/components/RecordTables";
import { Pagination, SearchToolbar } from "@/components/ListControls";
import { requireDashboard } from "@/lib/dashboard-page";
import { normalizeQuery, paginate, searchRows } from "@/lib/list-query";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  const { overview } = await requireDashboard(); const sp = await searchParams; const q = normalizeQuery(sp.q);
  const page = paginate(searchRows(overview.supportTickets, q, (r) => [r.subject, r.message, r.status]), sp.page, 10);
  return <DashboardShell><div className="eyebrow">SUPPORT</div><h1>Support tickets</h1>
    <SearchToolbar q={q} label="Search support tickets" /><TicketsTable rows={page.rows} />
    <Pagination base="/dashboard/support" q={q} page={page} />
    <p><a href="/dashboard">Create a ticket from the dashboard overview</a></p></DashboardShell>;
}
