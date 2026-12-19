import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import { GLOSSARY_CATEGORIES, searchGlossary } from "@/lib/glossary";

export const metadata: Metadata = {
  title: "Glossary",
  description:
    "Plain-English explanations of common financial terms, with cautions where a term is often misused. General information only, not financial advice.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "" } = await searchParams;
  const entries = searchGlossary(q, category);
  return (
    <PublicPage
      eyebrow="Glossary"
      title="Financial words, in plain English."
      lead="Short explanations of terms you may meet on this site and elsewhere, with a caution where a word is often used to mislead. General information only — not financial, investment, tax or legal advice, and no product or return is promised."
    >
      <form className="toolbar" method="get" role="search">
        <label>
          Search terms
          <input type="search" name="q" defaultValue={q} maxLength={80} placeholder="e.g. interest, scam, APR" />
        </label>
        <label>
          Category
          <select name="category" defaultValue={category}>
            <option value="">All categories</option>
            {GLOSSARY_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <button className="outline" type="submit">Filter</button>
        {(q || category) && <Link className="outline" href="/glossary">Clear</Link>}
      </form>
      <p className="muted" role="status">
        {entries.length} {entries.length === 1 ? "term" : "terms"} found.
      </p>
      {entries.length === 0 ? (
        <div className="empty-state">
          No terms match that search. Try a shorter word, or clear the filter to see the full glossary.
        </div>
      ) : (
        <div className="cards">
          {entries.map((entry) => (
            <article className="card" key={entry.term}>
              <span>{entry.category.toUpperCase()}</span>
              <h3>{entry.term}</h3>
              <p>{entry.definition}</p>
              {entry.caution && (
                <p>
                  <strong>Caution:</strong> {entry.caution}
                </p>
              )}
            </article>
          ))}
        </div>
      )}
      <p className="notice spacer-block">
        Monarchis is a demonstration: no deposits are accepted, no money is held
        or moved, no live investment is offered and no return is promised. If a
        term here was used to pressure you into paying, check the{" "}
        <Link href="/safety">safety centre</Link> before acting.
      </p>
    </PublicPage>
  );
}
