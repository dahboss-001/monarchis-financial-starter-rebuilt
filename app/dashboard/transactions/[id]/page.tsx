import Link from "next/link";
import { notFound } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { requireDashboard } from "@/lib/dashboard-page";
import { findById } from "@/lib/record-access";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { overview } = await requireDashboard();
  const { id } = await params;
  // Overview is already scoped to the signed-in owner, so another
  // customer's id simply is not present here.
  const r = findById(overview.paymentRequests, id);
  if (!r) notFound();
  return (
    <DashboardShell>
      <div className="eyebrow">TRANSACTION REQUEST</div>
      <h1>{r.type === "deposit" ? "Deposit" : "Withdrawal"} request {r.id.slice(0, 8)}</h1>
      <p className="notice">This is a review request only. Its status does not prove that money moved, and no gateway settlement exists.</p>
      <section className="panel">
        <p>Amount: {r.amount} {r.currency}</p>
        <p>Method: {r.paymentMethod}</p>
        <p>Status: <span className="status-pill">{r.status}</span></p>
        <p>Submitted: {r.createdAt}</p>
        {r.note ? <p>Note: {r.note}</p> : null}
        <p>Receipt reference: request {r.id} — no funds moved.</p>
      </section>
      <p><Link href="/dashboard/transactions">Back to transactions</Link></p>
    </DashboardShell>
  );
}
