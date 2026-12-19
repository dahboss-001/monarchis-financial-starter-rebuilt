import Link from "next/link";
import { listHref, type Page } from "@/lib/list-query";
export function SearchToolbar({ q, label }: { q: string; label: string }) {
  return <form className="toolbar" role="search"><label>{label}<input type="search" name="q" aria-label={label} defaultValue={q} maxLength={100} placeholder="Search records" /></label><button className="outline">Search</button>{q ? <Link className="outline" href="?">Clear</Link> : null}</form>;
}
export function Pagination<T>({ base, q, page }: { base: string; q: string; page: Page<T> }) {
  if (page.total === 0) return null;
  return <nav className="pagination" aria-label="Pagination">
    <span aria-live="polite">Showing {page.rows.length} of {page.total} · Page {page.page} of {page.totalPages}</span>
    {page.hasPrev ? <Link className="outline" href={listHref(base, q, page.page - 1)} rel="prev">Previous</Link> : <span className="outline" aria-disabled="true">Previous</span>}
    {page.hasNext ? <Link className="outline" href={listHref(base, q, page.page + 1)} rel="next">Next</Link> : <span className="outline" aria-disabled="true">Next</span>}
  </nav>;
}
