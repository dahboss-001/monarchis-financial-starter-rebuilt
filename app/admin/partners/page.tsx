import DashboardShell from "@/components/DashboardShell";
import { requireAdminPage } from "@/lib/admin-page";
import { CATEGORY_LABELS } from "@/lib/platform";
import { PARTNER_ADMIN_NOTICE, PARTNER_CASES, VERIFICATION_CHECKS, partnerCaseBlockers } from "@/lib/partner-onboarding";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin partner verification" };
export default async function Page() {
  await requireAdminPage();
  return (
    <DashboardShell admin>
      <div className="eyebrow">ADMINISTRATION</div>
      <h1>Partner onboarding &amp; verification</h1>
      <p className="notice" role="note">{PARTNER_ADMIN_NOTICE}</p>
      <section className="panel" aria-labelledby="checks-heading">
        <h2 id="checks-heading">Verification checklist (every case)</h2>
        <ul>{VERIFICATION_CHECKS.map(([id, label]) => <li key={id}>{label}</li>)}</ul>
        <p className="muted">Four-eyes rule: preparer and reviewer must differ. Owner gate approval is recorded per product × country before any launch.</p>
      </section>
      <div className="cards">
        {PARTNER_CASES.map((c) => (
          <article className="card" key={c.partnerId}>
            <h3>{CATEGORY_LABELS[c.category]}</h3>
            <p><strong>Status:</strong> Not started — no partner configured</p>
            <p><strong>Launch country case:</strong> {c.country} (each country needs its own case)</p>
            <p><strong>Blockers:</strong></p>
            <ul>{partnerCaseBlockers(c).map((b) => <li key={b}>{b}</li>)}</ul>
          </article>
        ))}
      </div>
    </DashboardShell>
  );
}
