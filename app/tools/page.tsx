import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";

export const metadata: Metadata = {
  title: "Tools",
  description:
    "Free browser-local Monarchis tools: calculators, invoice builder, safety and readiness checklists, guides, glossary and site search. Nothing typed is stored or sent.",
};

const TOOLS: Array<{ href: string; title: string; detail: string }> = [
  {
    href: "/calculators",
    title: "Calculators",
    detail:
      "Emergency fund, budget split and repayment arithmetic. Assumes no interest, fees or investment return, and nothing you type is stored or sent anywhere.",
  },
  {
    href: "/tools/invoice",
    title: "Invoice builder",
    detail:
      "Build a simple invoice in your browser. Monarchis does not send it, collect the payment or hold the money — you stay in control of sending and being paid.",
  },
  {
    href: "/safety",
    title: "Safety centre",
    detail:
      "Tick the red flags in a suspicious call, message or offer and get plain next steps. Nothing you tick is stored or sent, and no code is ever asked for.",
  },
  {
    href: "/readiness",
    title: "Onboarding readiness",
    detail:
      "Check what to prepare before registering. It does not verify identity, decide eligibility or approve an account, and asks for no documents or codes.",
  },
  {
    href: "/guides",
    title: "Guides",
    detail:
      "Plain-language guides on spotting scams, budgeting basics, payment requests and preparing for verification. General information, not financial advice.",
  },
  {
    href: "/glossary",
    title: "Glossary",
    detail:
      "Financial words explained in plain English, with cautions where a term — such as “guaranteed return” — is often used to mislead.",
  },
  {
    href: "/search",
    title: "Site search",
    detail:
      "Search public pages only. Protected areas and account records are not searched and never appear in results.",
  },
];

export default function Page() {
  return (
    <PublicPage
      eyebrow="Tools"
      title="Useful tools. No account, no catch."
      lead="Every tool here runs in your browser or reads public pages. None of them opens an account: no deposits are accepted, no money is held or moved, no live investment is offered and no return is promised — and none asks for a password, PIN or one-time code."
    >
      <div className="cards">
        {TOOLS.map((tool, i) => (
          <article className="card" key={tool.href}>
            <span>0{i + 1}</span>
            <h3><Link href={tool.href}>{tool.title}</Link></h3>
            <p>{tool.detail}</p>
            <p><Link href={tool.href}>Open tool →</Link></p>
          </article>
        ))}
      </div>
      <p className="notice spacer-block">
        Monarchis is a demonstration. Tool results are general information and
        arithmetic, not financial, investment, tax or legal advice or a
        recommendation. Check <Link href="/status">service status</Link> for
        what is actually available, and the <Link href="/site-map">site map</Link>{" "}
        for every public page.
      </p>
    </PublicPage>
  );
}
