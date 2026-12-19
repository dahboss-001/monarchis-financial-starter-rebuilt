import DashboardShell from "@/components/DashboardShell";
import BudgetTracker from "@/components/BudgetTracker";
import { requireDashboard } from "@/lib/dashboard-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Budget tracker" };
export default async function Page() { await requireDashboard(); return <DashboardShell><div className="eyebrow">CLIENT SPACE</div><h1>Budget tracker</h1><BudgetTracker /></DashboardShell>; }
