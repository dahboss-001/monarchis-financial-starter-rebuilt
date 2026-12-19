import PublicPage, { InfoCards } from "@/components/PublicPage";
import EligibilityChecker from "@/components/EligibilityChecker";
import { CATALOGUE, PARTNERS, CATEGORY_LABELS, PLATFORM_NOTICE } from "@/lib/platform";
export const metadata = { title: "Investment platform | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="INVESTMENT PLATFORM" title="One platform. Authorised partners. Country by country."
      lead="Monarchis is being built as a real multi-asset investment platform for Nigeria and international users, with regulated services provided by authorised partners — never by Monarchis holding your money.">
      <p className="notice" role="note">{PLATFORM_NOTICE}</p>
      <InfoCards items={[
        ["Partner custody", "Customer money and assets sit with the authorised partner/custodian for each category. Monarchis routes instructions and reports partner records."],
        ["Country controls", "You only see and can act on products legally available in your verified country of residence, through a partner verified for that country."],
        ["Transparency", "Provider, regulator, fees, risks and documents are shown per product before any order — once a partner is verified. Nothing is claimed before then."],
      ]} />
      <h2>Product catalogue — all categories, none live yet</h2>
      <div className="cards">
        {CATALOGUE.map((p) => {
          const partner = PARTNERS.find((x) => x.id === p.partnerId);
          return (
            <article className="card" key={p.id}>
              <h3>{CATEGORY_LABELS[p.category]}</h3>
              <p>{p.summary}</p>
              <p><strong>Status:</strong> Not available yet</p>
              <p><strong>Partner:</strong> {partner?.legalName ?? "Not configured — no partner is claimed"}</p>
              <p><strong>Custody:</strong> {partner?.custody}</p>
              <p><strong>Risks:</strong> {p.risks}</p>
            </article>
          );
        })}
      </div>
      <h2>Eligibility</h2>
      <p>Availability is decided server-side by verified residence, identity verification, partner authorisation and per-country product clearance. The checker below runs the same fail-closed rules in your browser; nothing is sent or stored.</p>
      <EligibilityChecker />
    </PublicPage>
  );
}
