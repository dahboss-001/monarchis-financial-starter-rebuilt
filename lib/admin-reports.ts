// Admin reporting over record counts only. Payment-request amounts are
// deliberately never read or summed: requests are review records, no money
// is held or moved, and a summed amount would not be money held, a balance
// or revenue. Pure function; type-only import so no server code is pulled in.
import type { AdminOverview } from "./monarchis-data";

type StatusRecord = { status?: unknown; type?: unknown };
/** Structural, loosely typed so an AdminOverview can be passed as-is. */
export type AdminReportsInput = {
  users?: readonly StatusRecord[] | null;
  kycCases?: readonly StatusRecord[] | null;
  paymentRequests?: readonly StatusRecord[] | null;
  supportTickets?: readonly StatusRecord[] | null;
  products?: readonly StatusRecord[] | null;
  auditLogs?: readonly unknown[] | null;
};
// Compile-time guard: the real overview must stay assignable to the input.
type _OverviewFits = AdminOverview extends AdminReportsInput ? true : never;
const _overviewFits: _OverviewFits = true;
void _overviewFits;

export type StatusCount = { status: string; count: number };
export type AdminSummary = {
  counts: {
    users: number; kyc: number; payments: number; support: number;
    products: number; auditEvents: number; total: number;
  };
  breakdowns: {
    users: StatusCount[]; kyc: StatusCount[]; payments: StatusCount[];
    support: StatusCount[]; products: StatusCount[];
  };
  /** Payment-request counts by requested type. Counts only, never amounts. */
  paymentTypes: { deposit: number; withdrawal: number; other: number };
  pending: {
    kyc: number; payments: number; deposits: number; withdrawals: number;
    support: number; total: number;
  };
};

const rows = (v: readonly StatusRecord[] | null | undefined): StatusRecord[] =>
  Array.isArray(v) ? v : [];
const statusOf = (r: StatusRecord) =>
  typeof r?.status === "string" && r.status.trim() ? r.status.trim() : "unknown";
function breakdown(list: StatusRecord[]): StatusCount[] {
  const map = new Map<string, number>();
  for (const r of list) map.set(statusOf(r), (map.get(statusOf(r)) ?? 0) + 1);
  return [...map.entries()]
    .map(([status, count]) => ({ status, count }))
    .sort((a, b) => b.count - a.count || a.status.localeCompare(b.status));
}
const countWhere = (list: StatusRecord[], pred: (r: StatusRecord) => boolean) =>
  list.reduce((n, r) => n + (pred(r) ? 1 : 0), 0);

export function summariseAdmin(input: AdminReportsInput | null | undefined): AdminSummary {
  const users = rows(input?.users);
  const kyc = rows(input?.kycCases);
  const payments = rows(input?.paymentRequests);
  const support = rows(input?.supportTickets);
  const products = rows(input?.products);
  const auditEvents = Array.isArray(input?.auditLogs) ? input.auditLogs.length : 0;

  const pendingKyc = countWhere(kyc, (r) => statusOf(r) === "submitted" || statusOf(r) === "under_review");
  const pendingPayments = countWhere(payments, (r) => statusOf(r) === "pending" || statusOf(r) === "processing");
  const pendingDeposits = countWhere(payments, (r) => r?.type === "deposit" && statusOf(r) === "pending");
  const pendingWithdrawals = countWhere(payments, (r) => r?.type === "withdrawal" && statusOf(r) === "pending");
  const pendingSupport = countWhere(support, (r) => statusOf(r) === "new" || statusOf(r) === "in_progress");

  return {
    counts: {
      users: users.length, kyc: kyc.length, payments: payments.length,
      support: support.length, products: products.length, auditEvents,
      total: users.length + kyc.length + payments.length + support.length + products.length + auditEvents,
    },
    breakdowns: {
      users: breakdown(users), kyc: breakdown(kyc), payments: breakdown(payments),
      support: breakdown(support), products: breakdown(products),
    },
    paymentTypes: {
      deposit: countWhere(payments, (r) => r?.type === "deposit"),
      withdrawal: countWhere(payments, (r) => r?.type === "withdrawal"),
      other: countWhere(payments, (r) => r?.type !== "deposit" && r?.type !== "withdrawal"),
    },
    pending: {
      kyc: pendingKyc, payments: pendingPayments, deposits: pendingDeposits,
      withdrawals: pendingWithdrawals, support: pendingSupport,
      total: pendingKyc + pendingPayments + pendingSupport,
    },
  };
}
export const ADMIN_REPORTS_NOTICE =
  "Record counts only. Payment-request amounts are not summed: requests are review records, no money is held or moved, and these figures are not balances, holdings or revenue.";
