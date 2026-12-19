import DashboardShell from "@/components/DashboardShell";
import { requireAdminPage } from "@/lib/admin-page";
import { ADMIN_MODULES, AGRI_CATEGORIES, AGRI_NOTICE, AGRI_PLANS, AGRI_PROJECTS, FEATURE_CLASSIFICATION } from "@/lib/agriculture-platform";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin agriculture & classification" };
export default async function Page() {
  await requireAdminPage();
  return (
    <DashboardShell admin>
      <div className="eyebrow">ADMINISTRATION</div>
      <h1>Agriculture, plans &amp; feature classification</h1>
      <p className="notice" role="note">{AGRI_NOTICE}</p>
      <section className="panel"><h2>Catalogue state</h2>
        <p className="muted">Projects published: {AGRI_PROJECTS.length}. Plans on sale: {AGRI_PLANS.length}. Categories modelled: {AGRI_CATEGORIES.map(([,l])=>l).join(", ")}. Publishing/selling is blocked by evidence, partner and legal guards in lib/agriculture-platform.ts. No admin action here can move money or erase audit history.</p>
      </section>
      <div className="cards">{ADMIN_MODULES.map(([t,d])=><article className="card" key={t}><h3>{t}</h3><p>{d}</p></article>)}</div>
      <section className="panel"><h2>Feature classification</h2>
        <ul>{FEATURE_CLASSIFICATION.map(([f,c,n])=><li key={f}><strong>{f}:</strong> {c} — {n}</li>)}</ul>
      </section>
    </DashboardShell>
  );
}
