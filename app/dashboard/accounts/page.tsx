import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { PaymentsTable } from "@/components/RecordTables";
import { requireDashboard } from "@/lib/dashboard-page";
export const dynamic = "force-dynamic";
export default async function Page() {
  const { overview } = await requireDashboard();
  return <DashboardShell><div className="eyebrow">ACCOUNTS</div><h1>Accounts</h1>
    <p className="empty-state">No verified financial account is linked to your profile. Balances are not displayed because no verified account record is available. Account opening and transfers are unavailable pending provider/database approval.</p>
    <h2>Recent payment requests</h2><PaymentsTable rows={overview.paymentRequests.slice(0, 5)} />
    <p><Link href="/dashboard/transactions">View all payment requests</Link></p></DashboardShell>;
}
