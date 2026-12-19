// Own-records export. Pure helpers; caller must pass only the signed-in
// client's records (getDashboardOverview already scopes to owner/email).
// Internal identifiers (ownerId, idempotencyKey) are never exported.
export const EXPORT_DATASETS = ["all", "payment-requests", "verification", "support"] as const;
export type ExportDataset = (typeof EXPORT_DATASETS)[number];
export function parseDataset(v: string | null | undefined): ExportDataset | null {
  return (EXPORT_DATASETS as readonly string[]).includes(v ?? "") ? (v as ExportDataset) : null;
}
export function parseFormat(v: string | null | undefined): "json" | "csv" | null {
  return v === "json" || v === "csv" ? v : null;
}
type AnyRec = Record<string, unknown>;
const FIELDS: Record<Exclude<ExportDataset, "all">, string[]> = {
  "payment-requests": ["id", "type", "amount", "currency", "paymentMethod", "status", "note", "createdAt"],
  verification: ["id", "firstName", "lastName", "country", "documentType", "status", "createdAt"],
  support: ["id", "subject", "message", "status", "createdAt"],
};
export function sanitizeRecords(dataset: Exclude<ExportDataset, "all">, rows: AnyRec[]): AnyRec[] {
  return rows.slice(0, 1000).map((r) => Object.fromEntries(FIELDS[dataset].map((f) => [f, r[f] ?? ""])));
}
export function csvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  // Neutralise spreadsheet formula injection.
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s;
}
export function toCsv(dataset: Exclude<ExportDataset, "all">, rows: AnyRec[]): string {
  const clean = sanitizeRecords(dataset, rows);
  const head = FIELDS[dataset].join(",");
  return [head, ...clean.map((r) => FIELDS[dataset].map((f) => csvCell(r[f])).join(","))].join("\r\n") + "\r\n";
}
export const EXPORT_NOTICE =
  "Monarchis demo/onboarding records only. Payment requests are review requests: no money was held, moved or settled, and this export is not a bank statement.";
export function exportBundle(input: { paymentRequests: AnyRec[]; kycCases: AnyRec[]; supportTickets: AnyRec[] }, exportedAt: string) {
  return {
    notice: EXPORT_NOTICE,
    exportedAt,
    paymentRequests: sanitizeRecords("payment-requests", input.paymentRequests),
    verification: sanitizeRecords("verification", input.kycCases),
    support: sanitizeRecords("support", input.supportTickets),
  };
}
