import Link from "next/link";
import { notFound } from "next/navigation";
import DashboardShell from "@/components/DashboardShell";
import { requireDashboard } from "@/lib/dashboard-page";
import { findById } from "@/lib/record-access";
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { overview } = await requireDashboard();
  const { id } = await params;
  const t = findById(overview.supportTickets, id);
  if (!t) notFound();
  return (
    <DashboardShell>
      <div className="eyebrow">SUPPORT TICKET</div>
      <h1>{t.subject}</h1>
      <p>Status: <span className="status-pill">{t.status.replaceAll("_", " ")}</span> · opened {t.createdAt}</p>
      <section className="panel"><h2>Your message</h2><p>{t.message}</p></section>
      <section className="panel"><h2>Replies</h2>
        {t.replies?.length ? t.replies.map((x, i) => <p key={i}><strong>{x.author}</strong> ({x.createdAt}): {x.message}</p>) : <p className="empty-state">No replies yet.</p>}
      </section>
      <p><Link href="/dashboard/support">Back to support</Link></p>
    </DashboardShell>
  );
}
