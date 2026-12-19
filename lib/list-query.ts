// Pure search + pagination for record lists. Bounded inputs so a hostile
// query string cannot force unbounded work or rendering.
export const MAX_QUERY_LENGTH = 100;
export const MAX_PER_PAGE = 50;
export function normalizeQuery(q: string | null | undefined): string {
  return (q ?? "").trim().toLowerCase().slice(0, MAX_QUERY_LENGTH);
}
export function parsePage(raw: string | null | undefined): number {
  const n = Number.parseInt(raw ?? "", 10);
  return Number.isFinite(n) && n > 0 ? Math.min(n, 10000) : 1;
}
export function searchRows<T>(rows: T[], q: string, fields: (row: T) => string[]): T[] {
  const needle = normalizeQuery(q);
  if (!needle) return rows;
  return rows.filter((r) => fields(r).some((f) => f.toLowerCase().includes(needle)));
}
export type Page<T> = { rows: T[]; page: number; perPage: number; total: number; totalPages: number; hasPrev: boolean; hasNext: boolean };
export function paginate<T>(rows: T[], pageRaw: string | number | null | undefined, perPage = 10): Page<T> {
  const size = Math.max(1, Math.min(MAX_PER_PAGE, Math.floor(perPage) || 10));
  const total = rows.length;
  const totalPages = Math.max(1, Math.ceil(total / size));
  const requested = typeof pageRaw === "number" ? pageRaw : parsePage(pageRaw);
  const page = Math.min(Math.max(1, requested), totalPages);
  return { rows: rows.slice((page - 1) * size, page * size), page, perPage: size, total, totalPages, hasPrev: page > 1, hasNext: page < totalPages };
}
export function listHref(base: string, q: string, page: number): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const s = params.toString();
  return s ? `${base}${base.includes("?") ? "&" : "?"}${s}` : base;
}
