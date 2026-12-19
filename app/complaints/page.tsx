import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import ComplaintDraft from "@/components/ComplaintDraft";
import {
  COMPLAINTS_CHANNEL_NOTICE,
  COMPLAINT_SECRET_WARNING,
} from "@/lib/complaints";

export const metadata: Metadata = {
  title: "Complaints",
  description:
    "How complaints work at Monarchis today: a demo with no verified complaints channel configured yet, signed-in support tickets, safety warnings, and a browser-local draft builder that submits nothing.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Complaints"
      title="Unhappy with something? Start with the honest position."
      lead="Monarchis is a demo. It holds no deposits, moves no money and offers no live investments — and no verified complaints channel is configured yet. This page explains what you can actually do today, and helps you draft a clear complaint without pretending it has been submitted."
    >
      <p className="notice">{COMPLAINTS_CHANNEL_NOTICE}</p>

      <div className="steps">
        <article className="step">
          <h3>1. Check whether it is really Monarchis</h3>
          <p>
            If the problem involves a call, message or website asking for
            money, a password, a PIN or a code, it may be impersonation.
            Monarchis will never ask for those. Work through the{" "}
            <Link href="/safety">safety centre</Link> first, and contact your
            real bank or provider through its official channel if you shared
            anything or sent money.
          </p>
        </article>
        <article className="step">
          <h3>2. Signed in? Use a support ticket</h3>
          <p>
            Signed-in demo clients have support tickets in the dashboard —
            that is the working route today. Open{" "}
            <Link href="/dashboard/support">dashboard support</Link>, describe
            the problem there, and keep the ticket reference. Do not put a
            password, PIN, one-time code, or full card or ID number in a
            ticket.
          </p>
        </article>
        <article className="step">
          <h3>3. Not signed in? Draft it here</h3>
          <p>
            Use the draft builder below to structure what happened, when, and
            what outcome you want. Copy and keep the draft. Be clear-eyed
            about its status: the draft is not a submission, because there is
            no verified complaints email, phone line or postal address to
            submit it to yet. Anyone offering to &quot;escalate&quot; it for
            a fee is not Monarchis.
          </p>
        </article>
      </div>

      <div className="cards spacer-block">
        <article className="card">
          <span>01</span>
          <h3>What we will not claim</h3>
          <p>
            There is no complaints team, case number, response-time promise
            or regulator escalation route to offer you today, because none
            of that is configured. This page will be updated when a verified
            channel exists; until then, treat any address, number or
            &quot;complaints officer&quot; claiming otherwise with
            suspicion, and check the <Link href="/status">status page</Link>{" "}
            for what is actually available.
          </p>
        </article>
        <article className="card">
          <span>02</span>
          <h3>Keep yourself safe</h3>
          <p>{COMPLAINT_SECRET_WARNING}</p>
          <p>
            A genuine complaint never needs those details. If you already
            shared them with someone claiming to be Monarchis, contact your
            bank or provider immediately using the number on your card or its
            official app.
          </p>
        </article>
      </div>

      <div className="spacer-block">
        <ComplaintDraft />
      </div>

      <p className="muted spacer-block">
        General question rather than a complaint? The{" "}
        <Link href="/contact">contact page</Link> explains why there is no
        verified public email yet and offers the same kind of draft builder.
      </p>
    </PublicPage>
  );
}
