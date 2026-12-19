import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import SafetyChecker from "@/components/SafetyChecker";

export const metadata: Metadata = {
  title: "Safety centre",
  description:
    "Browser-local scam red-flag checklist with honest risk guidance. Nothing you tick is stored or sent, and no password, PIN or code is ever asked for.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Safety centre"
      title="Stop. Check the red flags first."
      lead="A suspicious call, message or offer? Tick what happened and get plain next steps. Nothing you tick is stored or sent anywhere, and this page never asks for a password, PIN, one-time code or account number."
    >
      <SafetyChecker />

      <div className="cards spacer-block">
        <article className="card">
          <span>01</span>
          <h3>If you already shared a code or password</h3>
          <p>
            Contact your bank or provider immediately using the number on your
            card or its official app. Tell them what you shared and when, ask
            them to secure the account, and change the password from a device
            you trust. Do not wait to see whether anything happens.
          </p>
        </article>
        <article className="card">
          <span>02</span>
          <h3>If you already sent money</h3>
          <p>
            Contact the sending bank or provider immediately through its
            official channel and ask whether the payment can be stopped or
            recalled. Speed matters and recovery is not guaranteed — anyone
            promising to recover it for an upfront fee is another red flag.
          </p>
        </article>
        <article className="card">
          <span>03</span>
          <h3>If you installed an app they suggested</h3>
          <p>
            Stop using banking apps on that device, disconnect it from the
            internet if you can, and get trusted technical help to remove the
            app. Contact your bank from another device or by phone using the
            number on your card.
          </p>
        </article>
        <article className="card">
          <span>04</span>
          <h3>Learn the pattern before it happens</h3>
          <p>
            Read the{" "}
            <Link href="/guides/spot-a-financial-scam">
              spot a financial scam guide
            </Link>{" "}
            or browse <Link href="/guides">all guides</Link>. You can also check{" "}
            <Link href="/status">what Monarchis services are actually available</Link>{" "}
            before believing any claim made in its name.
          </p>
        </article>
      </div>
    </PublicPage>
  );
}
