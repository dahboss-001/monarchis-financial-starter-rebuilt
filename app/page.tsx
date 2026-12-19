import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

const highlights = [
  "Register and complete onboarding",
  "Submit KYC information for review",
  "Track payment requests (review only)",
  "Support tickets and account settings",
];

const productCards = [
  { title: "Onboarding and review", copy: "Register, complete your profile and submit KYC information. Statuses are shown from backend records; document upload is not yet available." },
  { title: "Payment requests, not payments", copy: "Deposit and withdrawal requests can be submitted for review. Approval records a decision only — no money is held, moved or invested." },
  { title: "Support and records", copy: "Create support tickets, view your own records and manage profile, verification and session settings." },
];

const steps = [
  "Register and create your secure account.",
  "Complete verification and review requirements.",
  "Access your dashboard and support tools. Balances and statements appear only from verified records.",
];

const faqs = [
  { q: "Is Monarchis accepting live deposits today?", a: "No. The platform is designed to support secure review workflows, but live money movement remains disabled until operational and regulatory approvals are complete." },
  { q: "What is the role of risk disclosure?", a: "Every product and service is accompanied by clear risk information so clients understand the limits, governance and approval status of the platform." },
  { q: "Who can access the dashboard?", a: "Access is controlled through secure authentication and admin allowlisting. Account access remains limited to verified users and approved staff." },
];

export default function Home() {
  return (
    <>
      <SiteNav />
      <main>
        <section className="hero">
          <div className="hero-grid">
            <div>
              <div className="eyebrow">AGRICULTURAL INVESTMENT — NOT YET OPEN</div>
              <h1>Agriculture, <em>with evidence first.</em></h1>
              <p className="lead">
                Monarchis Financial is being built as an agricultural investment platform around verifiable projects — crops, livestock, poultry, aquaculture, processing and supply chains. It is not open: no project is published, no plan is on sale, no deposit (fiat or crypto) is accepted, and no return is promised. Capital would be at risk.
              </p>
              <div className="cta-row">
                <a className="goldbtn" href="/auth">Open client portal</a>
                <a className="outline" href="/agriculture">Agricultural platform</a>
              </div>
            </div>
            <div className="hero-panel">
              <div className="eyebrow">WHAT YOU CAN DO TODAY</div>
              <ul>
                {highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="eyebrow">AGRICULTURAL ECOSYSTEM</div>
          <h2>Eight categories. Zero invented farms.</h2>
          <p>Crop production, commercial farming, livestock, poultry, aquaculture, processing, supply chains, and storage &amp; distribution. Every future project must evidence location, operator, authentic media, funding target, assumptions, risks and documents before it can publish. <a href="/agriculture/projects">Project portfolio</a> · <a href="/agriculture/plans">Investment plans</a> · <a href="/how-it-works">How it works</a></p>
        </section>

        <section className="section">
          <div className="eyebrow">OUR PHILOSOPHY</div>
          <h2>Confidence begins with clarity.</h2>
          <p>
            Monarchis Financial is building a client-first platform that combines secure digital access, accountable processing and transparent financial communication.
          </p>
        </section>

        <section className="section services">
          <div className="eyebrow">OUR SERVICES</div>
          <h2>Designed for stable, secure decision-making.</h2>
          <div className="cards">
            {productCards.map((card) => (
              <article className="card" key={card.title}>
                <span>0{productCards.indexOf(card) + 1}</span>
                <h3>{card.title}</h3>
                <p>{card.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section">
          <div className="eyebrow">HOW IT WORKS</div>
          <h2>A disciplined onboarding process.</h2>
          <div className="steps">
            {steps.map((step, index) => (
              <div className="step" key={step}>
                <strong>{index + 1}</strong>
                <p>{step}</p>
              </div>
            ))}
          </div>
        </section>


        <section className="section">
          <div className="eyebrow">FREE TOOLS &amp; GUIDES</div>
          <h2>Useful today, without an account.</h2>
          <p>Browser-local tools and plain-English guides. Nothing you type into them is sent to Monarchis, and none of them moves money or promises a return.</p>
          <div className="cards">
            {[
              ["Calculators", "Emergency fund, budget split, repayment, fees and more — arithmetic only.", "/calculators"],
              ["Invoice generator", "Create a printable invoice document. Monarchis does not collect payment for it.", "/tools/invoice"],
              ["Safety centre", "Check the red flags of a financial scam before you pay anyone.", "/safety"],
              ["Guides & glossary", "Plain-English explanations, searchable, with checklists.", "/guides"],
            ].map(([title, copy, href], index) => (
              <article className="card" key={href}>
                <span>0{index + 1}</span>
                <h3><a href={href}>{title}</a></h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="section services">
          <div className="eyebrow">RISK DISCLOSURE</div>
          <h2>Responsible financial communication is essential.</h2>
          <p>
            All financial services carry market, liquidity, counterparty and operational risk. The platform does not promise returns or allow live money movement without verified controls and legal approval.
          </p>
        </section>

        <section className="section">
          <div className="eyebrow">FREQUENTLY ASKED QUESTIONS</div>
          <div className="faq-list">
            {faqs.map((item) => (
              <div className="faq-item" key={item.q}>
                <h3>{item.q}</h3>
                <p>{item.a}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="contact">
          <div className="eyebrow">GET IN TOUCH</div>
          <h2>Start a conversation.</h2>
          <p>Reach out to discuss onboarding, support, risk disclosure, or general platform questions.</p>
          <a className="goldbtn" href="/contact">Contact us ↗</a>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}