import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import ReadinessChecker from "@/components/ReadinessChecker";

export const metadata: Metadata = {
  title: "Onboarding readiness",
  description:
    "Browser-local checklist to prepare for Monarchis onboarding. It does not decide eligibility, verify identity or approve an account, and nothing you tick is stored or sent.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Onboarding readiness"
      title="Prepare first. Register calmly."
      lead="Tick what is already true and see the essential gaps before you start. Nothing you tick is stored or sent anywhere, and this page never asks for identity documents, passwords, PINs, one-time codes or account numbers."
    >
      <ReadinessChecker />

      <div className="cards spacer-block">
        <article className="card">
          <span>01</span>
          <h3>Prepared is not approved</h3>
          <p>
            Completing this checklist does not verify your identity, decide
            eligibility or approve an account. Those decisions can only happen
            through the official onboarding and review process.
          </p>
        </article>
        <article className="card">
          <span>02</span>
          <h3>Keep identity documents with you</h3>
          <p>
            Monarchis document upload is not configured yet. Do not send ID
            documents by email or chat, even if someone claiming to represent
            Monarchis asks you to.
          </p>
        </article>
        <article className="card">
          <span>03</span>
          <h3>Know what the demo cannot do</h3>
          <p>
            No deposits are accepted, no money is held or moved, no live
            investment is offered and no return is promised. Check{" "}
            <Link href="/status">service status</Link> before believing any
            different claim.
          </p>
        </article>
        <article className="card">
          <span>04</span>
          <h3>Protect the account from day one</h3>
          <p>
            Use an email only you control and a unique password. Review the{" "}
            <Link href="/safety">safety centre</Link> and{" "}
            <Link href="/guides/prepare-for-verification">
              verification preparation guide
            </Link>{" "}
            before you register.
          </p>
        </article>
      </div>
    </PublicPage>
  );
}
