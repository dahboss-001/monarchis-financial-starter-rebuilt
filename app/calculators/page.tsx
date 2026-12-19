import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import Calculators from "@/components/Calculators";

export const metadata: Metadata = {
  title: "Calculators",
  description:
    "Browser-local planning calculators: emergency fund target, budget split and repayment timeline. Arithmetic only, not financial advice, nothing stored or sent.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Education centre"
      title="Do the arithmetic first."
      lead="Simple planning calculators that run in your browser. Nothing you type is stored or sent anywhere, no interest or return is assumed, and none of this is financial, investment, tax or legal advice."
    >
      <Calculators />
      <p className="muted spacer-block">
        Want the plain-language version first? Read the{" "}
        <Link href="/guides/budgeting-basics">budgeting basics guide</Link> or
        browse <Link href="/guides">all guides</Link>. Signed-in clients also
        have a contributions-only goal planner in the dashboard.
      </p>
    </PublicPage>
  );
}
