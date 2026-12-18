import { NextResponse } from "next/server";
import { rateLimitCore, readJsonCore, csrfGuardCore, type GuardResult } from "./http-core";
export { sameOrigin } from "./http-core";
function toResponse(r: GuardResult) {
  if (!r) return null;
  return NextResponse.json({ message: r.message }, { status: r.status, headers: r.retryAfter ? { "Retry-After": String(r.retryAfter) } : undefined });
}
export function rateLimit(request: Request, scope: string, limit = 30, windowMs = 60_000) {
  return toResponse(rateLimitCore(request, scope, limit, windowMs));
}
export async function readJson(request: Request, maxBytes = 16_384) {
  const { body, error } = await readJsonCore(request, maxBytes);
  return error ? { error: toResponse(error)! } : { body: body! };
}
export function csrfGuard(request: Request) { return toResponse(csrfGuardCore(request)); }
