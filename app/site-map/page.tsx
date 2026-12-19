import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import { SEARCH_INDEX } from "@/lib/search-index";

export const metadata: Metadata = {
  title: "Site map",
  description:
    "Every public Monarchis page, grouped by topic. Protected areas such as the dashboard, admin and sign-in are not listed.",
};

export default function Page() {
  const groups = [...new Set(SEARCH_INDEX.map((entry) => entry.group))];
  return (
    <PublicPage
      eyebrow="Site map"
      title="Every public page, in one place."
      lead="All public pages on this site, grouped by topic. Protected areas — the dashboard, admin, sign-in and onboarding — are not listed here and require sign-in where available. Prefer searching? Use site search instead."
    >
      <p className="notice">
        Monarchis is a demonstration: no deposits are accepted, no money is held
        or moved, no live investment is offered and no return is promised.
        Pages below describe what exists today and label what is unavailable.
      </p>
      {groups.map((group) => (
        <section className="panel spacer-block" key={group}>
          <h2>{group}</h2>
          <div className="faq-list">
            {SEARCH_INDEX.filter((entry) => entry.group === group).map((entry) => (
              <article className="faq-item" key={entry.href}>
                <h3><Link href={entry.href}>{entry.title}</Link></h3>
                <p>{entry.summary}</p>
              </article>
            ))}
          </div>
        </section>
      ))}
      <p className="spacer-block">
        Cannot find what you need? Try <Link href="/search">site search</Link>,
        the <Link href="/glossary">glossary</Link> or the{" "}
        <Link href="/help">help centre</Link>.
      </p>
    </PublicPage>
  );
}
