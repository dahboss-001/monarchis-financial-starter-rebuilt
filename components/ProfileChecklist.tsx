import Link from "next/link";
import type { ChecklistItem } from "@/lib/profile-status";
export default function ProfileChecklist({ items, complete, total }: { items: ChecklistItem[]; complete: number; total: number }) {
  return <section className="panel" aria-labelledby="profile-checklist"><h2 id="profile-checklist">Profile completeness</h2>
    <p>{complete} of {total} verified complete. Unavailable items are not counted as done.</p>
    <progress value={complete} max={total} aria-label={`${complete} of ${total} complete`} />
    <ul className="checklist">{items.map((i) => <li key={i.key}><strong>{i.label}</strong> <span className="status-pill">{i.state}</span><br />{i.detail} <Link href={i.href}>Open</Link></li>)}</ul>
  </section>;
}
