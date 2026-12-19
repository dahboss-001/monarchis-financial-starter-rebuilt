import DashboardShell from "@/components/DashboardShell";
import { requireDashboard } from "@/lib/dashboard-page";
import { EXPORT_NOTICE } from "@/lib/export-records";
export const dynamic = "force-dynamic";
export const metadata = { title: "Export your records" };
export default async function Page() {
  const { overview } = await requireDashboard();
  const sets = [
    ["payment-requests", "Payment requests", overview.paymentRequests.length],
    ["verification", "Verification cases", overview.kycCases.length],
    ["support", "Support tickets", overview.supportTickets.length],
  ] as const;
  return <DashboardShell><div className="eyebrow">CLIENT SPACE</div><h1>Export your records</h1>
    <p className="notice">{EXPORT_NOTICE}</p>
    <p>Downloads contain only your own records. Internal identifiers are excluded. Keep exported files private: they can contain personal details you submitted.</p>
    <div className="cards">{sets.map(([key, label, count]) => <section className="panel" key={key}><h2>{label}</h2><p>{count} record{count === 1 ? "" : "s"}</p><p><a className="outline" href={`/api/dashboard/export?dataset=${key}&format=csv`}>Download CSV</a>{" "}<a className="outline" href={`/api/dashboard/export?dataset=${key}&format=json`}>Download JSON</a></p></section>)}</div>
    <section className="panel"><h2>Everything</h2><p>All three datasets in one JSON file.</p><a className="goldbtn" href="/api/dashboard/export?dataset=all&format=json">Download all (JSON)</a></section>
  </DashboardShell>;
}
