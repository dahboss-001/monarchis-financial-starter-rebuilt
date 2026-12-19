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
