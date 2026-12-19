import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";

export const metadata: Metadata = {
  title: "Offline guidance",
  description:
    "What works without a connection in the Monarchis demonstration: nothing is cached by design and there is no service worker. How to retry safely and never share codes.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Offline guidance"
      title="No connection? Nothing is hidden or queued."
      lead="This demonstration does not cache pages for offline use and has no service worker, so without a connection pages simply will not load. Nothing is stored on your device to send later, and no request is quietly queued in the background."
    >
      <div className="cards">
        <article className="card">
          <span>01</span>
          <h3>What works offline</h3>
          <p>
            Honestly, nothing on this site is designed to work offline. Pages
            already open in your browser may stay readable until you navigate
            or reload, and browser-local tools such as the{" "}
            <Link href="/calculators">calculators</Link> may keep working while
            their page stays open — but that is your browser, not a Monarchis
            offline mode, and closing the page loses anything typed.
          </p>
        </article>
        <article className="card">
          <span>02</span>
          <h3>What does not happen</h3>
          <p>
            No service worker caches pages, no form submission is stored to
            retry automatically, and no payment request, ticket or sign-in is
            completed while you are offline. If a submission matters, assume
            it did not arrive until you see confirmation after reconnecting.
          </p>
        </article>
        <article className="card">
          <span>03</span>
          <h3>How to retry safely</h3>
          <p>
            Reconnect, then reload the page from the address you typed or
            bookmarked yourself — not from a link in a message claiming the
            site moved. Check <Link href="/status">service status</Link> before
            retrying, and review any record you were creating before submitting
            it again so you do not create a duplicate.
          </p>
        </article>
        <article className="card">
          <span>04</span>
          <h3>Never share codes to “reconnect”</h3>
          <p>
            No one from Monarchis will call or message you for a password, PIN
            or one-time code to restore access. Anyone who does is trying to
            take over your account — see the{" "}
            <Link href="/safety">safety centre</Link> and the{" "}
            <Link href="/guides/spot-a-financial-scam">scam-spotting guide</Link>.
          </p>
        </article>
      </div>
      <p className="notice spacer-block">
        Monarchis is a demonstration: no deposits are accepted, no money is held
        or moved, no live investment is offered and no return is promised, online
        or offline. If money with a real bank or provider is urgent, contact them
        directly using the number on your card or their official app.
      </p>
    </PublicPage>
  );
}
