import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { Pagination } from "@/components/ListControls";
import { requireDashboard } from "@/lib/dashboard-page";
import {
  activitySummary, deriveActivity, filterActivity,
  groupActivityByMonth, parseActivityKind,
} from "@/lib/activity";
import { normalizeQuery, paginate } from "@/lib/list-query";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your activity", robots: { index: false, follow: false } };

const KINDS = [
  ["", "All activity"],
  ["payment", "Payment requests"],
  ["verification", "Verification"],
  ["support", "Support"],
] as const;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string; q?: string; page?: string }>;
}) {
  const { overview } = await requireDashboard();
  const sp = await searchParams;
  const kind = parseActivityKind(sp.kind);
  const q = normalizeQuery(sp.q);
  const all = deriveActivity(overview);
  const summary = activitySummary(all);
  const page = paginate(filterActivity(all, { kind, q }), sp.page, 10);
  const groups = groupActivityByMonth(page.rows);
  const base = kind ? `/dashboard/activity?kind=${kind}` : "/dashboard/activity";

  return (
    <DashboardShell>
      <div className="eyebrow">CLIENT SPACE</div>
      <h1>Your activity</h1>
      <p className="notice" role="note">
        Your own payment-request, verification and support records, newest
        first. This is a record history, not a bank statement: no money is
        held, moved or settled here.
      </p>

      <div className="stats" aria-label="Activity summary">
        <div className="stat"><small>All records</small><strong>{summary.total}</strong></div>
        <div className="stat"><small>Payment requests</small><strong>{summary.payment}</strong></div>
        <div className="stat"><small>Verification</small><strong>{summary.verification}</strong></div>
        <div className="stat"><small>Support</small><strong>{summary.support}</strong></div>
      </div>

      <nav className="toolbar" aria-label="Activity categories">
        {KINDS.map(([value, label]) => (
          <Link
            key={label}
            className="outline"
            href={value ? `?kind=${value}` : "?"}
            aria-current={kind === value ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>

      <form className="toolbar" role="search">
        {kind ? <input type="hidden" name="kind" value={kind} /> : null}
        <label>
          Search your activity
          <input type="search" name="q" aria-label="Search your activity"
            defaultValue={q} maxLength={100} placeholder="Search records" />
        </label>
        <button className="outline">Search</button>
        {q ? <Link className="outline" href={base}>Clear</Link> : null}
      </form>

      {page.total === 0 ? (
        <p className="empty-state">
          {all.length === 0
            ? "No activity recorded yet. Payment requests, verification cases and support tickets you create will appear here."
            : "No records match this filter. Try a different category or search."}
        </p>
      ) : (
        groups.map((group) => (
          <section key={group.month} aria-label={`Activity in ${group.month}`}>
            <h2>{group.month}</h2>
            <ol className="timeline">
              {group.items.map((item) => (
                <li key={item.id} className="timeline-item">
                  <div>
                    <strong>{item.title}</strong>{" "}
                    <span className="status-pill">{item.status.replaceAll("_", " ")}</span>
                    <p>{item.detail}</p>
                    <time dateTime={item.time}>{item.time}</time>
                  </div>
                  <Link className="outline" href={item.href}>Open</Link>
                </li>
              ))}
            </ol>
          </section>
        ))
      )}

      <Pagination base={base} q={q} page={page} />
      <p><Link className="outline" href="/dashboard/export">Export these records</Link></p>
    </DashboardShell>
  );
}
