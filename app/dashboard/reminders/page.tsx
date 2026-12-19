import DashboardShell from "@/components/DashboardShell";
import Reminders from "@/components/Reminders";
import { requireDashboard } from "@/lib/dashboard-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Reminders" };
export default async function Page() { await requireDashboard(); return <DashboardShell><div className="eyebrow">CLIENT SPACE</div><h1>Reminders</h1><Reminders /></DashboardShell>; }
