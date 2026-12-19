import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PublicPage from "@/components/PublicPage";
import { GUIDES, getGuide, readingMinutes } from "@/lib/guides";

export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const guide = getGuide((await params).slug);
  if (!guide) return { title: "Guide not found" };
  return { title: guide.title, description: guide.summary };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const guide = getGuide((await params).slug);
  if (!guide) notFound();
  const related = GUIDES.filter((g) => g.slug !== guide.slug && g.category === guide.category);
  return (
    <PublicPage
      eyebrow={`${guide.category} · ${readingMinutes(guide)} min read`}
      title={guide.title}
      lead={guide.summary}
    >
      <div className="notice" role="note">
        General information only — not financial, investment, tax or legal advice.
        Monarchis is a demonstration platform: no deposits are accepted, no money is
        held or moved, and no returns are promised.
      </div>
      {guide.sections.map((section) => (
        <article key={section.heading}>
          <h2>{section.heading}</h2>
          <p>{section.body}</p>
          <ul className="list-points">
            {section.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </article>
      ))}
      <h2>Quick checklist</h2>
      <ul className="checklist">
        {guide.checklist.map((item) => (
          <li key={item}>☐ {item}</li>
        ))}
      </ul>
      <p className="cta-row">
        <Link className="outline" href="/guides">← All guides</Link>
        {related.map((g) => (
          <Link className="outline" key={g.slug} href={`/guides/${g.slug}`}>{g.title}</Link>
        ))}
        <Link className="outline" href="/status">Service status</Link>
      </p>
    </PublicPage>
  );
}
