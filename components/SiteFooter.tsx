import Link from "next/link";
import SitePreferences from "./SitePreferences";
import { InstallAppButton, PrintButton } from "./PageUtilities";

export default function SiteFooter() {
  return (
    <footer className="footer">
      <div>
        <strong>MONARCHIS FINANCIAL</strong>
        <p>
          Demonstration and onboarding mode: no deposits are accepted, no money
          is held or moved, no live investment products are offered and no
          returns are promised. Availability depends on eligibility,
          jurisdiction and configured providers.
        </p>
        <SitePreferences />
        <div className="pref-controls" style={{ marginTop: "0.6rem" }}>
          <PrintButton />
        </div>
        <InstallAppButton />
      </div>
      <nav aria-label="Footer">
        <Link href="/personal-banking">Personal</Link>
        <Link href="/business-banking">Business</Link>
        <Link href="/investments">Investments</Link>
        <Link href="/platform">Platform</Link>
        <Link href="/disclosures">Disclosures</Link>
        <Link href="/waitlist">Waitlist</Link>
        <Link href="/launch-gates">Launch gates</Link>
        <Link href="/suitability">Suitability</Link>
        <Link href="/order-ticket">Order ticket</Link>
        <Link href="/funding">Funding</Link>
        <Link href="/statements">Statements</Link>
        <Link href="/recurring">Recurring plans</Link>
        <Link href="/tax-residency">Tax residency</Link>
        <Link href="/beneficiaries">Beneficiaries</Link>
        <Link href="/closure">Closure &amp; transfers</Link>
        <Link href="/corporate-actions">Corporate actions</Link>
        <Link href="/mvp">MVP readiness</Link>
        <Link href="/data-rights">Data rights</Link>
        <Link href="/business-onboarding">Business onboarding</Link>
        <Link href="/fees">Fees &amp; total cost</Link>
                <Link href="/agriculture">Agriculture</Link>
        <Link href="/agriculture/projects">Agriculture Projects</Link>
        <Link href="/agriculture/plans">Agriculture Plans</Link>
        <Link href="/agriculture/allocation">Allocation rehearsal</Link>
        <Link href="/how-it-works">How It Works</Link>
        <Link href="/operations">Operations</Link>
        <Link href="/performance">Performance</Link>
        <Link href="/leadership">Leadership</Link>
        <Link href="/media">Media</Link>
        <Link href="/testimonials">Testimonials</Link>
        <Link href="/crypto-payments">Crypto Payments</Link>
        <Link href="/aml-kyc">Aml Kyc</Link>
        <Link href="/crypto-policy">Crypto Policy</Link>
        <Link href="/withdrawal-policy">Withdrawal Policy</Link>
        <Link href="/news">News</Link>
        <Link href="/pricing">Pricing</Link>
        <Link href="/help">Help centre</Link>
        <Link href="/guides">Guides</Link>
        <Link href="/tools">Tools</Link>
        <Link href="/calculators">Calculators</Link>
        <Link href="/tools/invoice">Invoice generator</Link>
        <Link href="/glossary">Glossary</Link>
        <Link href="/search">Search</Link>
        <Link href="/safety">Safety centre</Link>
        <Link href="/readiness">Readiness</Link>
        <Link href="/complaints">Complaints</Link>
        <Link href="/updates">Updates</Link>
        <Link href="/site-map">Site map</Link>
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/risk">Risk disclosures</Link>
        <Link href="/status">Service status</Link>
        <Link href="/accessibility">Accessibility</Link>
        <Link href="/privacy-choices">Privacy choices</Link>
      </nav>
    </footer>
  );
}
