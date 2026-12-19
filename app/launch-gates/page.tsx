import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import { CATALOGUE } from "@/lib/platform";
import { LAUNCH_GATES, launchSummary, productLabel } from "@/lib/launch-gates";
export const metadata = { title: "Launch gates | Monarchis Financial" };
export default function Page() {
  const summary = launchSummary();
  return (
    <PublicPage eyebrow="LAUNCH GATES" title="Nothing opens until every gate passes"
      lead="Monarchis launches one category in one country at a time, only through an authorised partner. This page shows the gates that must all pass first — today, none has.">
      <p className="notice" role="note">{summary.notice}</p>
      <InfoCards items={[
        ["Partner first", "Authorisation verified on the regulator's own register, with custody and execution at the partner — never Monarchis."],
        ["Money rails tested", "Funding, withdrawal, statements and daily reconciliation proven in sandbox before any customer money moves."],
        ["Owner approval last", "Even with every other gate green, a product x country opens only with explicit owner approval."],
      ]} />
      <section className="panel" aria-labelledby="gates-heading">
        <h2 id="gates-heading">Gate status by category (Nigeria first)</h2>
        <div className="table-wrap"><table>
          <caption>Launch gates per category. All categories are closed.</caption>
          <thead><tr><th scope="col">Category</th><th scope="col">Gates passed</th><th scope="col">Status</th><th scope="col">First blockers</th></tr></thead>
          <tbody>
            {summary.evaluations.map((e) => {
              const product = CATALOGUE.find((p) => p.id === e.productId);
              return (
                <tr key={e.productId}>
                  <td>{product ? productLabel(product) : e.productId}</td>
                  <td>{e.passed.length} of {LAUNCH_GATES.length}</td>
                  <td><span className="status-pill">{e.canLaunch ? "open" : "closed"}</span></td>
                  <td>{e.blockers.slice(0, 3).join("; ")}</td>
                </tr>
              );
            })}
          </tbody>
        </table></div>
        <p>Read the <Link href="/disclosures">draft disclosures</Link>, check the
          {" "}<Link href="/platform">platform page</Link>, or join the
          {" "}<Link href="/waitlist">waitlist</Link> to register interest.</p>
      </section>
    </PublicPage>
  );
}
