import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/authorization";
import { getDashboardOverview } from "@/lib/monarchis-data";
import { logDatabaseFailure } from "@/lib/postgres";
import { rateLimit } from "@/lib/http";
import { parseDataset, parseFormat, toCsv, exportBundle } from "@/lib/export-records";
export const dynamic = "force-dynamic";
export async function GET(request: Request) {
  const limited = rateLimit(request, "records-export", 20); if (limited) return limited;
  const s = await getCurrentSessionUser();
  if (!s.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  const url = new URL(request.url);
  const dataset = parseDataset(url.searchParams.get("dataset") ?? "all");
  const format = parseFormat(url.searchParams.get("format") ?? "json");
  if (!dataset || !format) return NextResponse.json({ message: "Unknown dataset or format." }, { status: 400 });
  if (format === "csv" && dataset === "all") return NextResponse.json({ message: "CSV export needs one dataset: payment-requests, verification or support." }, { status: 400 });
  try {
    const o = await getDashboardOverview(s.user.email, s.user.id, s.user.name);
    const stamp = new Date().toISOString().slice(0, 10);
    const headers = { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" };
    if (format === "csv" && dataset !== "all") {
      const rows = dataset === "payment-requests" ? o.paymentRequests : dataset === "verification" ? o.kycCases : o.supportTickets;
      return new Response(toCsv(dataset, rows as unknown as Record<string, unknown>[]), { headers: { ...headers, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="monarchis-${dataset}-${stamp}.csv"` } });
    }
    const bundle = exportBundle(o as unknown as { paymentRequests: Record<string, unknown>[]; kycCases: Record<string, unknown>[]; supportTickets: Record<string, unknown>[] }, new Date().toISOString());
    const body = dataset === "all" ? bundle : { notice: bundle.notice, exportedAt: bundle.exportedAt, records: dataset === "payment-requests" ? bundle.paymentRequests : dataset === "verification" ? bundle.verification : bundle.support };
    return new Response(JSON.stringify(body, null, 2), { headers: { ...headers, "Content-Type": "application/json; charset=utf-8", "Content-Disposition": `attachment; filename="monarchis-${dataset}-${stamp}.json"` } });
  } catch (e) { logDatabaseFailure("records export", e); return NextResponse.json({ message: "Persistent storage is unavailable." }, { status: 503 }); }
}
