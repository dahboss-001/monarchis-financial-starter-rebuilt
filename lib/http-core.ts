// Pure request guards (no Next dependency) so they are unit-testable.
// lib/http.ts wraps these results in NextResponse for route handlers.
export type GuardResult = { status: number; message: string; retryAfter?: number } | null;
const buckets = new Map<string, { count: number; reset: number }>();
export function rateLimitCore(request: Request, scope: string, limit = 30, windowMs = 60_000): GuardResult {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const key = `${scope}:${ip}`; const now = Date.now();
  if (buckets.size > 5000) { for (const [k, v] of buckets) if (v.reset <= now) buckets.delete(k); }
  const b = buckets.get(key);
  if (!b || b.reset <= now) { buckets.set(key, { count: 1, reset: now + windowMs }); return null; }
  b.count++;
  if (b.count > limit) return { status: 429, message: "Too many requests. Try again later.", retryAfter: Math.ceil((b.reset - now) / 1000) };
  return null;
}
export async function readJsonCore(request: Request, maxBytes = 16_384): Promise<{ body?: Record<string, unknown>; error?: GuardResult }> {
  const len = Number(request.headers.get("content-length") || 0);
  if (len > maxBytes) return { error: { status: 413, message: "Request body too large." } };
  const text = await request.text();
  if (new TextEncoder().encode(text).length > maxBytes) return { error: { status: 413, message: "Request body too large." } };
  try {
    const body: unknown = JSON.parse(text || "{}");
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error("object");
    return { body: body as Record<string, unknown> };
  } catch { return { error: { status: 400, message: "Malformed JSON body." } }; }
}
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === new URL(request.url).host; } catch { return false; }
}
export function csrfGuardCore(request: Request): GuardResult {
  return sameOrigin(request) ? null : { status: 403, message: "Cross-origin request refused." };
}
