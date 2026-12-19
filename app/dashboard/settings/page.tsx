import DashboardShell from "@/components/DashboardShell";
import ProfileChecklist from "@/components/ProfileChecklist";
import SettingsPanel from "@/components/SettingsPanel";
import { requireDashboard } from "@/lib/dashboard-page";
import { latestKycStatus, profileChecklist } from "@/lib/profile-status";
export const dynamic = "force-dynamic";
export default async function Page() {
  const { user, overview } = await requireDashboard();
  const checklist = profileChecklist({ name: user.name, email: user.email, emailVerified: (user as { emailVerified?: boolean }).emailVerified ?? null, kycStatus: latestKycStatus(overview.kycCases), kycCount: overview.kycCases.length });
  return <DashboardShell><div className="eyebrow">SETTINGS</div><h1>Profile and security</h1>
    <ProfileChecklist {...checklist} />
    <SettingsPanel email={user.email ?? ""} name={user.name ?? ""} /></DashboardShell>;
}
