import DashboardShell from "@/components/DashboardShell";
import { requireAdminPage } from "@/lib/admin-page";
import { ADMIN_REPORTS_NOTICE, summariseAdmin, type StatusCount } from "@/lib/admin-reports";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin reports" };

function BreakdownTable({ title, rows }: { title: string; rows: StatusCount[] }) {
  return (
    <section className="panel" aria-label={`${title} by status`}>
      <h3>{title} by status</h3>
      {rows.length ? (
        <div className="table-wrap"><table>
          <caption className="sr-only">{title} record counts by status</caption>
          <thead><tr><th scope="col">Status</th><th scope="col">Records</th></tr></thead>
          <tbody>{rows.map((r) => (
            <tr key={r.status}><td><span className="status-pill">{r.status.replaceAll("_", " ")}</span></td><td>{r.count}</td></tr>
          ))}</tbody>
        </table></div>
      ) : <p className="empty-state">No records.</p>}
    </section>
  );
}

export default async function Page() {
  const { overview } = await requireAdminPage();
  const s = summariseAdmin(overview);
  const stats: Array<[string, number]> = [
    ["Users", s.counts.users],
    ["KYC cases", s.counts.kyc],
    ["Payment requests", s.counts.payments],
    ["Support tickets", s.counts.support],
    ["Products", s.counts.products],
    ["Audit events", s.counts.auditEvents],
    ["Pending queues (total)", s.pending.total],
  ];
  return (
    <DashboardShell admin>
      <div className="eyebrow">ADMINISTRATION</div>
      <h1>Reports</h1>
      <p className="notice" role="note">{ADMIN_REPORTS_NOTICE}</p>
      <div className="stats" aria-label="Record counts">
        {stats.map(([label, value]) => (
          <div className="stat" key={label}><small>{label}</small><strong>{value}</strong></div>
        ))}
      </div>
      <section className="panel" aria-labelledby="pending-heading">
        <h2 id="pending-heading">Pending queues</h2>
        <div className="table-wrap"><table>
          <caption className="sr-only">Pending record counts by queue</caption>
          <thead><tr><th scope="col">Queue</th><th scope="col">Pending records</th></tr></thead>
          <tbody>
            <tr><td>KYC reviews (submitted or under review)</td><td>{s.pending.kyc}</td></tr>
            <tr><td>Payment requests (pending or processing)</td><td>{s.pending.payments}</td></tr>
            <tr><td>— of which deposit requests pending</td><td>{s.pending.deposits}</td></tr>
            <tr><td>— of which withdrawal requests pending</td><td>{s.pending.withdrawals}</td></tr>
            <tr><td>Support tickets (new or in progress)</td><td>{s.pending.support}</td></tr>
          </tbody>
        </table></div>
        <p className="muted">
          Payment requests by type (counts only): {s.paymentTypes.deposit} deposit,{" "}
          {s.paymentTypes.withdrawal} withdrawal, {s.paymentTypes.other} other. Amounts are
          not summed — no money is held or moved, so there is no money total to report.
        </p>
      </section>
      <BreakdownTable title="Users" rows={s.breakdowns.users} />
      <BreakdownTable title="KYC cases" rows={s.breakdowns.kyc} />
      <BreakdownTable title="Payment requests" rows={s.breakdowns.payments} />
      <BreakdownTable title="Support tickets" rows={s.breakdowns.support} />
      <BreakdownTable title="Products" rows={s.breakdowns.products} />
      <p className="muted">
        To print or save this report, use your browser&apos;s Print command (Ctrl+P or Cmd+P).
        It contains record counts only — no balances, money totals or client financial data.
      </p>
    </DashboardShell>
  );
}
