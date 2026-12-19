import DashboardShell from "@/components/DashboardShell";
import ProfileChecklist from "@/components/ProfileChecklist";
import { KycTable } from "@/components/RecordTables";
import { Pagination } from "@/components/ListControls";
import { requireDashboard } from "@/lib/dashboard-page";
import { paginate } from "@/lib/list-query";
import { latestKycStatus, profileChecklist } from "@/lib/profile-status";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const { user, overview } = await requireDashboard(); const sp = await searchParams;
  const page = paginate(overview.kycCases, sp.page, 10);
  const checklist = profileChecklist({ name: user.name, email: user.email, emailVerified: (user as { emailVerified?: boolean }).emailVerified ?? null, kycStatus: latestKycStatus(overview.kycCases), kycCount: overview.kycCases.length });
  return <DashboardShell><div className="eyebrow">VERIFICATION</div><h1>Identity verification</h1>
    <ProfileChecklist {...checklist} />
    <h2>KYC submissions</h2><KycTable rows={page.rows} /><Pagination base="/dashboard/verification" q="" page={page} />
    <p>Document upload is unavailable until secure storage and retention rules are approved. Do not email identity documents.</p>
    <p><a href="/dashboard">Submit KYC information</a></p></DashboardShell>;
}
