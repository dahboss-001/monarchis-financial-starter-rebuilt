import DashboardShell from "@/components/DashboardShell";
import GoalPlanner from "@/components/GoalPlanner";
import { requireDashboard } from "@/lib/dashboard-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Goal planner" };
export default async function Page() { await requireDashboard(); return <DashboardShell><div className="eyebrow">CLIENT SPACE</div><h1>Goal planner</h1><GoalPlanner /></DashboardShell>; }
