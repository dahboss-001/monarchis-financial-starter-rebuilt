"use client";
import Link from "next/link";
import { useState } from "react";
import type { AppNotification } from "@/lib/notifications";
const KEY = "monarchis-read-notifications";
export default function NotificationsPanel({ items }: { items: AppNotification[] }) {
  const [read, setRead] = useState<string[]>(() => { if (typeof window === "undefined") return []; try { const v = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; } });
  const save = (next: string[]) => { setRead(next); localStorage.setItem(KEY, JSON.stringify(next.slice(-200))); };
  const unread = items.filter((n) => !read.includes(n.id)).length;
  if (!items.length) return <p className="empty-state">No notifications. Updates to your payment requests, verification and support tickets will appear here.</p>;
  return <>
    <p aria-live="polite">{unread} unread on this device. Read state is stored only on this device; no email or push service is configured.</p>
    <button className="outline" onClick={() => save([...new Set([...read, ...items.map((n) => n.id)])])} disabled={!unread}>Mark all read</button>
    {items.map((n) => <article className="panel" key={n.id} aria-label={`${n.title}${read.includes(n.id) ? "" : " (unread)"}`}>
      <h3>{read.includes(n.id) ? "" : "● "}{n.title}</h3><p>{n.detail}</p>
      <p><small>{n.category} · <time dateTime={n.time}>{n.time ? new Date(n.time).toLocaleString("en-GB") : "—"}</time></small></p>
      <Link href={n.href}>Open</Link>{" "}
      {!read.includes(n.id) && <button className="outline" onClick={() => save([...read, n.id])}>Mark read</button>}
    </article>)}
  </>;
}
