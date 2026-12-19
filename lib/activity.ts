// Client activity timeline derived only from the signed-in client's own
// payment-request, verification and support records. This is a record
// history, not a bank statement: no money is held, moved or settled here.
// Bounded search needle, mirroring MAX_QUERY_LENGTH in lib/list-query.ts
// (kept local so this pure module stays directly importable by node tests).
const normalizeQuery = (q: string | null | undefined) => (q ?? "").trim().toLowerCase().slice(0, 100);

export type ActivityKind = "payment" | "verification" | "support";
export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  title: string;
  detail: string;
  status: string;
  time: string;
  href: string;
};

type Rec = { id: string; status: string; createdAt: string };
export const ACTIVITY_KINDS: ActivityKind[] = ["payment", "verification", "support"];
export const MAX_ACTIVITY_ITEMS = 300;

const label = (s: string) => s.replaceAll("_", " ");
const validTime = (t: string) => Number.isFinite(Date.parse(t));

export function deriveActivity(input: {
  paymentRequests: Array<Rec & { type: string; amount: number; currency: string; paymentMethod: string }>;
  kycCases: Array<Rec & { documentType: string; country: string }>;
  supportTickets: Array<Rec & { subject: string; replies?: unknown[] }>;
}): ActivityItem[] {
  const items: ActivityItem[] = [
    ...input.paymentRequests.map((r) => ({
      id: `payment:${r.id}`, kind: "payment" as const,
      title: `${label(r.type)} request ${label(r.status)}`,
      detail: `${r.amount} ${r.currency} via ${r.paymentMethod}. Request only; no funds moved.`,
      status: r.status, time: r.createdAt, href: `/dashboard/transactions/${r.id}`,
    })),
    ...input.kycCases.map((r) => ({
      id: `verification:${r.id}`, kind: "verification" as const,
      title: `Verification ${label(r.status)}`,
      detail: `${r.documentType} submitted for ${r.country}.`,
      status: r.status, time: r.createdAt, href: "/dashboard/verification",
    })),
    ...input.supportTickets.map((r) => ({
      id: `support:${r.id}`, kind: "support" as const,
      title: `Support ${label(r.status)}`,
      detail: `"${r.subject}"${r.replies?.length ? ` · ${r.replies.length} repl${r.replies.length === 1 ? "y" : "ies"}` : ""}`,
      status: r.status, time: r.createdAt, href: `/dashboard/support/${r.id}`,
    })),
  ];
  // Newest first; records with an unparseable date sort last, never crash.
  return items
    .sort((a, b) => {
      const av = validTime(a.time), bv = validTime(b.time);
      if (av && bv) return b.time.localeCompare(a.time) || a.id.localeCompare(b.id);
      if (av !== bv) return av ? -1 : 1;
      return a.id.localeCompare(b.id);
    })
    .slice(0, MAX_ACTIVITY_ITEMS);
}

export function parseActivityKind(raw: string | null | undefined): ActivityKind | "" {
  return ACTIVITY_KINDS.includes(raw as ActivityKind) ? (raw as ActivityKind) : "";
}

export function filterActivity(
  items: ActivityItem[],
  opts: { kind?: string | null; q?: string | null },
): ActivityItem[] {
  const kind = parseActivityKind(opts.kind);
  const needle = normalizeQuery(opts.q);
  return items.filter((item) => {
    if (kind && item.kind !== kind) return false;
    if (!needle) return true;
    // Named fields only — never search whole-record JSON or other clients.
    return [item.kind, item.title, item.detail, item.status]
      .some((f) => f.toLowerCase().includes(needle));
  });
}

export function activitySummary(items: ActivityItem[]): Record<ActivityKind | "total", number> {
  const summary = { total: items.length, payment: 0, verification: 0, support: 0 };
  for (const item of items) summary[item.kind] += 1;
  return summary;
}

/** "December 2026" for a parseable date, otherwise "Date not recorded". */
export function activityMonth(time: string): string {
  if (!validTime(time)) return "Date not recorded";
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(time));
}

export function groupActivityByMonth(items: ActivityItem[]): Array<{ month: string; items: ActivityItem[] }> {
  const groups: Array<{ month: string; items: ActivityItem[] }> = [];
  for (const item of items) {
    const month = activityMonth(item.time);
    const last = groups[groups.length - 1];
    if (last && last.month === month) last.items.push(item);
    else groups.push({ month, items: [item] });
  }
  return groups;
}
