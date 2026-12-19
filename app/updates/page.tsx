import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import { DEMO_UPDATES, UPDATES_DISCLAIMER } from "@/lib/updates";

export const metadata: Metadata = {
  title: "Demo updates",
  description:
    "A plain log of Monarchis demonstration build milestones from December 2026. Not live-service announcements: no deposits, no money moved, no live investments, no promised returns.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Demo updates"
      title="What changed in the demonstration."
      lead="A short build log for the Monarchis demonstration, newest first. These are demo milestones, not live-service announcements — nothing here means a service has launched or that money can be deposited, held, moved or invested."
    >
      <p className="notice">{UPDATES_DISCLAIMER}</p>
      <ol className="timeline spacer-block">
        {DEMO_UPDATES.map((update) => (
          <li className="timeline-item" key={`${update.date}-${update.title}`}>
            <div>
              <h3>{update.title}</h3>
              <p>{update.detail}</p>
            </div>
            <time dateTime={update.date}>{update.date}</time>
          </li>
        ))}
      </ol>
      <div className="cards spacer-block">
        <article className="card">
          <span>01</span>
          <h3>What is actually available?</h3>
          <p>
            The <Link href="/status">service status page</Link> is the honest
            answer, not this log. If a page or person claims more than the
            status page shows, treat the claim as unverified.
          </p>
        </article>
        <article className="card">
          <span>02</span>
          <h3>Explore the demo safely</h3>
          <p>
            Browse the <Link href="/tools">tools hub</Link>, read the{" "}
            <Link href="/guides">guides</Link>, or check the{" "}
            <Link href="/safety">safety centre</Link>. Never share a password,
            PIN or one-time code with anyone claiming to represent Monarchis.
          </p>
        </article>
      </div>
    </PublicPage>
  );
}
