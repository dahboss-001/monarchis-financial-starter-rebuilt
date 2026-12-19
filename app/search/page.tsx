import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import { searchSite } from "@/lib/search-index";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search public Monarchis pages only. Protected areas, signed-in pages and account records are not searched.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const results = searchSite(query);
  return (
    <PublicPage
      eyebrow="Search"
      title="Find a public page."
      lead="Search covers public pages only — guides, tools, help and legal information. Protected areas such as the dashboard, admin, sign-in and onboarding, and any account records, are not searched and never appear in results."
    >
      <form className="toolbar" method="get" role="search">
        <label>
          Search public pages
          <input type="search" name="q" defaultValue={q} maxLength={80} placeholder="e.g. scam, invoice, privacy" />
        </label>
        <button className="outline" type="submit">Search</button>
        {query && <Link className="outline" href="/search">Clear</Link>}
      </form>
      {!query ? (
        <div className="empty-state">
          Type a word or two above to search, or browse the{" "}
          <Link href="/site-map">site map</Link> to see every public page.
        </div>
      ) : results.length === 0 ? (
        <>
          <p className="muted" role="status">0 pages found.</p>
          <div className="empty-state">
            No public pages match “{query}”. Try a shorter or more general word,
            check the <Link href="/glossary">glossary</Link> for the term, or
            browse the <Link href="/site-map">site map</Link>.
          </div>
        </>
      ) : (
        <>
          <p className="muted" role="status">
            {results.length} {results.length === 1 ? "page" : "pages"} found for “{query}”.
          </p>
          <div className="cards">
            {results.map((result) => (
              <article className="card" key={result.href}>
                <span>{result.group.toUpperCase()}</span>
                <h3><Link href={result.href}>{result.title}</Link></h3>
                <p>{result.summary}</p>
                <p><Link href={result.href}>Open page →</Link></p>
              </article>
            ))}
          </div>
        </>
      )}
      <p className="notice spacer-block">
        Searching never asks for a password, PIN, one-time code or account
        number, and results cannot show balances or account records. Monarchis
        is a demonstration: no deposits are accepted, no money is held or moved
        and no return is promised.
      </p>
    </PublicPage>
  );
}
