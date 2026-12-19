import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import ContactDraft from "@/components/ContactDraft";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Monarchis has no verified public contact email or channel yet; hello@monarchis.example is a placeholder only. Signed-in clients use dashboard support tickets. Draft an enquiry locally — nothing is sent or stored.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Contact"
      title="No verified contact channel — yet."
      lead="Monarchis is a demo with no deposits, no money held or moved, and no live investments. It also has no verified public contact email, phone line or postal address yet, so this page will not pretend otherwise. Here is what is real today, and a builder to draft your enquiry."
    >
      <p className="notice">
        Placeholder warning: hello@monarchis.example is a placeholder address
        left in the demo, not a verified Monarchis mailbox. Do not send
        personal, financial or account information to it, and do not trust
        any reply claiming to come from Monarchis. It must be replaced with
        a verified business email, an approved support channel and a
        compliance contact before any public launch.
      </p>

      <div className="content-grid">
        <div>
          <h2>Signed-in clients: support tickets</h2>
          <p>
            The working support route today is inside the demo: signed-in
            clients can open <Link href="/dashboard/support">support
            tickets in the dashboard</Link> and keep the ticket reference.
            Never put a password, PIN, one-time code, or full card or ID
            number in a ticket — Monarchis will never ask for them.
          </p>
        </div>
        <div>
          <h2>Everyone else: draft it, keep it</h2>
          <p>
            There is no verified channel to send an enquiry to yet, so the
            builder below cannot send anything. It turns your words into a
            structured draft you can copy and keep, or paste into a support
            ticket if you sign in. Nothing you type is sent or stored.
          </p>
        </div>
        <div>
          <h2>Complaints</h2>
          <p>
            Unhappy with something? The{" "}
            <Link href="/complaints">complaints page</Link> sets out the
            honest position — no verified complaints channel is configured
            yet — plus safety warnings and a complaint draft builder.
          </p>
        </div>
        <div>
          <h2>Suspected scam or impersonation</h2>
          <p>
            If someone claiming to be Monarchis asked for money, a password,
            a PIN or a code, treat it as a scam. Work through the{" "}
            <Link href="/safety">safety centre</Link>, and contact your real
            bank or provider through its official channel if you shared
            anything or sent money.
          </p>
        </div>
      </div>

      <div className="spacer-block">
        <ContactDraft />
      </div>
    </PublicPage>
  );
}
