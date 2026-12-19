// Notifications are derived from the signed-in client's own records only.
// No notification service is configured; read state is device-local.
export type NotificationCategory = "payment" | "verification" | "support";
export type AppNotification = { id: string; category: NotificationCategory; title: string; detail: string; time: string; href: string };
type Rec = { id: string; status: string; createdAt: string };
export function deriveNotifications(input: {
  paymentRequests: Array<Rec & { type: string }>;
  kycCases: Array<Rec & { documentType: string; country: string }>;
  supportTickets: Array<Rec & { subject: string; replies?: unknown[] }>;
}): AppNotification[] {
  const label = (s: string) => s.replaceAll("_", " ");
  const items: AppNotification[] = [
    ...input.paymentRequests.map((r) => ({ id: `payment:${r.id}:${r.status}`, category: "payment" as const, title: `Payment request ${label(r.status)}`, detail: `${r.type} request is ${label(r.status)}. Request only; no funds moved.`, time: r.createdAt, href: `/dashboard/transactions/${r.id}` })),
    ...input.kycCases.map((r) => ({ id: `kyc:${r.id}:${r.status}`, category: "verification" as const, title: `Verification ${label(r.status)}`, detail: `${r.documentType} for ${r.country}: ${label(r.status)}.`, time: r.createdAt, href: "/dashboard/verification" })),
    ...input.supportTickets.map((r) => ({ id: `support:${r.id}:${r.status}:${r.replies?.length ?? 0}`, category: "support" as const, title: `Support ${label(r.status)}`, detail: `"${r.subject}" is ${label(r.status)}${r.replies?.length ? ` with ${r.replies.length} repl${r.replies.length === 1 ? "y" : "ies"}` : ""}.`, time: r.createdAt, href: `/dashboard/support/${r.id}` })),
  ];
  return items.sort((a, b) => b.time.localeCompare(a.time) || a.id.localeCompare(b.id)).slice(0, 100);
}
export function filterNotifications(items: AppNotification[], category: string | null | undefined): AppNotification[] {
  return category === "payment" || category === "verification" || category === "support" ? items.filter((n) => n.category === category) : items;
}
