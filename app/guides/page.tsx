import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import { GUIDE_CATEGORIES, filterGuides, readingMinutes } from "@/lib/guides";

export const metadata: Metadata = {
  title: "Guides",
  description:
    "Plain-language guides on spotting scams, budgeting basics and using the Monarchis demonstration. General information only, not financial advice.",
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category = "" } = await searchParams;
  const guides = filterGuides(q, category);
  return (
    <PublicPage
      eyebrow="Education centre"
      title="Understand before you act."
      lead="Plain-language guides on safety, money basics and using Monarchis. General information only — not financial, investment, tax or legal advice, and no product or return is promised."
    >
      <form className="toolbar" method="get" role="search">
        <label>
          Search guides
          <input type="search" name="q" defaultValue={q} maxLength={80} placeholder="e.g. scam, budget, verification" />
        </label>
        <label>
          Category
          <select name="category" defaultValue={category}>
            <option value="">All categories</option>
            {GUIDE_CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <button className="outline" type="submit">Filter</button>
        {(q || category) && <Link className="outline" href="/guides">Clear</Link>}
      </form>
      <p className="muted" role="status">
        {guides.length} {guides.length === 1 ? "guide" : "guides"} found.
      </p>
      {guides.length === 0 ? (
        <div className="empty-state">
          No guides match that search. Try a shorter word, or clear the filter to see all guides.
        </div>
      ) : (
        <div className="cards">
          {guides.map((guide) => (
            <article className="card" key={guide.slug}>
              <span>{guide.category.toUpperCase()} · {readingMinutes(guide)} MIN READ</span>
              <h3><Link href={`/guides/${guide.slug}`}>{guide.title}</Link></h3>
              <p>{guide.summary}</p>
              <p><Link href={`/guides/${guide.slug}`}>Read guide →</Link></p>
            </article>
          ))}
        </div>
      )}
    </PublicPage>
  );
}
