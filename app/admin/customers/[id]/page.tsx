import Link from "next/link";
import { notFound } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { requireAdminPage } from "@/lib/admin-page";
import { findById, relatedToCustomer } from "@/lib/record-access";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { overview } = await requireAdminPage();
  const { id } = await params;
  const user = findById(overview.users, id);
  if (!user) notFound();
  const kyc = relatedToCustomer(overview.kycCases, user, (r) => r.applicantEmail);
  const payments = relatedToCustomer(overview.paymentRequests, user, (r) => r.email);
  const tickets = relatedToCustomer(overview.supportTickets, user, (r) => r.email);
  return (
    <DashboardShell admin>
      <div className="eyebrow">ADMINISTRATION</div>
      <h1>{user.name || "Customer"}</h1>
      <p>{user.email} · status {user.status} · registered {user.createdAt}</p>
      <p className="notice">Read-only detail. Status changes happen in the KYC, payment and support queues and are audit-logged. No balance is shown: no verified account record exists.</p>
      <section className="panel"><h2>KYC cases ({kyc.length})</h2>
        {kyc.length ? <ul>{kyc.map((r) => <li key={r.id}>{r.firstName} {r.lastName} — {r.country}, {r.documentType}, {r.status.replaceAll("_", " ")}, {r.createdAt}</li>)}</ul> : <p className="empty-state">No KYC case for this customer.</p>}
        <Link href="/admin/kyc">Open KYC queue</Link></section>
      <section className="panel"><h2>Payment requests ({payments.length})</h2>
        {payments.length ? <ul>{payments.map((r) => <li key={r.id}>{r.type} {r.amount} {r.currency} — {r.status}, {r.createdAt}. Review decision only; no funds moved.</li>)}</ul> : <p className="empty-state">No payment requests for this customer.</p>}
        <Link href="/admin/payments">Open payment queue</Link></section>
      <section className="panel"><h2>Support tickets ({tickets.length})</h2>
        {tickets.length ? <ul>{tickets.map((r) => <li key={r.id}>{r.subject} — {r.status.replaceAll("_", " ")}, {r.createdAt}</li>)}</ul> : <p className="empty-state">No support tickets for this customer.</p>}
        <Link href="/admin/support">Open support queue</Link></section>
      <p><Link href="/admin/customers">Back to customers</Link></p>
    </DashboardShell>
  );
}
