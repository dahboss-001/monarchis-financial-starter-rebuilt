import Link from "next/link";
import PublicPage, { InfoCards } from "@/components/PublicPage";
import SuitabilityChecker from "@/components/SuitabilityChecker";
export const metadata = { title: "Suitability self-check | Monarchis Financial" };
export default function Page() {
  return (
    <PublicPage eyebrow="SUITABILITY" title="Are you ready to invest at all?"
      lead="A short educational self-check on horizon, emergency savings and loss tolerance. It gives no advice, recommends no product and approves nobody — categories remain closed until launch gates pass.">
      <InfoCards items={[
        ["Emergency savings first", "Investing money you may need soon is how temporary falls become permanent losses."],
        ["Horizon matters", "Volatile investments need years, not months, to have a chance of recovering from falls."],
        ["Partner assessment later", "Managed portfolios and complex products require the authorised partner's own suitability assessment at launch."],
      ]} />
      <SuitabilityChecker />
      <p>Next steps while categories are closed: <Link href="/guides">guides</Link>,
        {" "}<Link href="/calculators">calculators</Link>,
        {" "}<Link href="/launch-gates">launch gates</Link> and
        {" "}<Link href="/readiness">onboarding readiness</Link>.</p>
    </PublicPage>
  );
}
