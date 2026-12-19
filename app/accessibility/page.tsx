import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";

export const metadata: Metadata = {
  title: "Accessibility",
  description:
    "Monarchis Financial accessibility statement: what is built in, known limitations, and how to report a barrier.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Trust centre"
      title="Accessibility statement."
      lead="We aim for a portal everyone can use. This statement says what is built in today and, just as plainly, what has not been verified yet."
    >
      <h2>Built in</h2>
      <ul className="list-points">
        <li>Skip-to-content link and visible keyboard focus on interactive elements.</li>
        <li>Semantic headings, landmarks, labelled forms, table captions and status announcements.</li>
        <li>Responsive layouts that reflow on small screens without horizontal page scrolling.</li>
        <li>Bold, readable type and high-contrast gold-on-navy styling.</li>
      </ul>
      <h2>Known limitations</h2>
      <ul className="list-points">
        <li>
          No manual screen-reader pass (for example NVDA, JAWS or VoiceOver) has been completed
          yet, so we do not claim WCAG conformance.
        </li>
        <li>Some dense admin and record tables may be slow to navigate by keyboard.</li>
        <li>There is no in-app text-size or contrast switcher; browser zoom is supported.</li>
      </ul>
      <h2>Report a barrier</h2>
      <p>
        If any page blocks you, tell us through the <Link href="/contact">contact page</Link> or,
        if you are signed in, a support ticket in the portal. Describe the page and what you were
        trying to do; do not send passwords or identity documents through ordinary email.
      </p>
      <p className="muted">
        This statement covers the demonstration platform and will be reviewed before any live
        launch, alongside the manual screen-reader pass.
      </p>
    </PublicPage>
  );
}
