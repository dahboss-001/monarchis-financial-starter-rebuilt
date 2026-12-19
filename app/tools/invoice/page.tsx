import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import InvoiceGenerator from "@/components/InvoiceGenerator";

export const metadata: Metadata = {
  title: "Invoice generator",
  description:
    "Browser-local invoice document builder with line items, discount and tax percentages you choose. Monarchis does not process payment for invoices, collect money, or hold or move funds.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Tools"
      title="Make the invoice. Keep control of payment."
      lead="A document builder that runs in your browser: line items, a discount and tax percentage you choose, live totals, copy as text, or print. Monarchis is a demo — it does not process payment for invoices, collect money from your client, or hold or move funds. Being paid happens directly between you and your client."
    >
      <InvoiceGenerator />
      <div className="cards spacer-block">
        <article className="card">
          <span>01</span>
          <h3>Your numbers stay here</h3>
          <p>
            Totals are worked out on this device. Nothing is sent to
            Monarchis. The only storage is a draft you explicitly save in
            this browser, which you can clear at any time — do that on a
            shared device.
          </p>
        </article>
        <article className="card">
          <span>02</span>
          <h3>No payment collection</h3>
          <p>
            There is no pay button, no payment link and no Monarchis account
            behind this invoice. If someone sends you an invoice claiming
            Monarchis will collect or guarantee the payment, treat that as a
            red flag and check the{" "}
            <Link href="/safety">safety centre</Link>.
          </p>
        </article>
        <article className="card">
          <span>03</span>
          <h3>Tax is your call</h3>
          <p>
            The tax and discount percentages are whatever you type. This is
            arithmetic, not tax, accounting or legal advice. Check the rules
            that apply to your business before issuing an invoice, and see
            the <Link href="/calculators">calculators</Link> for other
            planning arithmetic.
          </p>
        </article>
        <article className="card">
          <span>04</span>
          <h3>Questions or problems</h3>
          <p>
            Monarchis has no verified public contact email yet, so read the{" "}
            <Link href="/contact">contact page</Link> before writing to any
            address claiming to be Monarchis. Signed-in demo clients can use
            support tickets in the dashboard, and the{" "}
            <Link href="/complaints">complaints page</Link> explains how to
            draft a complaint honestly.
          </p>
        </article>
      </div>
    </PublicPage>
  );
}
