import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import NotificationsPanel from "@/components/NotificationsPanel";
import { Pagination } from "@/components/ListControls";
import { requireDashboard } from "@/lib/dashboard-page";
import { filterNotifications } from "@/lib/notifications";
import { paginate } from "@/lib/list-query";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string; page?: string }> }) {
  const { overview } = await requireDashboard();
  const sp = await searchParams;
  const category = ["payment","verification","support"].includes(sp.category ?? "") ? sp.category! : "";
  const page = paginate(filterNotifications(overview.notifications, category), sp.page, 10);
  const base = category ? `/dashboard/notifications?category=${category}` : "/dashboard/notifications";
  return <DashboardShell><div className="eyebrow">NOTIFICATIONS</div><h1>Notification centre</h1>
    <nav className="toolbar" aria-label="Notification categories">
      {[["","All"],["payment","Payment requests"],["verification","Verification"],["support","Support"]].map(([v,l]) =>
        <Link key={l} className="outline" href={v ? `?category=${v}` : "?"} aria-current={category===v ? "page" : undefined}>{l}</Link>)}
    </nav>
    <NotificationsPanel items={page.rows} />
    <Pagination base={base} q="" page={page} />
  </DashboardShell>;
}
