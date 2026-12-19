// Partner event intake + reconciliation core (no live partner yet).
// Webhooks from a future authorised partner must be signature-verified,
// replay-protected and idempotent before they may touch shadow records.
// Reconciliation compares partner positions (source of truth for money)
// against Monarchis shadow records; any break halts the launch gate.
import { createHmac, timingSafeEqual } from "node:crypto";

export type PartnerEvent = {
  id: string; partnerId: string; type: string;
  occurredAt: string; payload: Record<string, unknown>;
};

export function signPartnerEvent(secret: string, rawBody: string): string {
  return createHmac("sha256", secret).update(rawBody).digest("hex");
}

/** Constant-time HMAC-SHA256 verification. No secret configured = reject. */
export function verifyPartnerSignature(secret: string | null | undefined,
  rawBody: string, signature: string | null | undefined): boolean {
  if (!secret || secret.length < 32 || !signature) return false;
  const expected = Buffer.from(signPartnerEvent(secret, rawBody), "hex");
  let given: Buffer;
  try { given = Buffer.from(signature.trim().toLowerCase(), "hex"); } catch { return false; }
  return given.length === expected.length && timingSafeEqual(given, expected);
}

export type IntakeResult =
  | { accepted: true; event: PartnerEvent }
  | { accepted: false; reason: string };

const EVENT_TYPES = new Set(["order.filled", "order.cancelled", "position.updated",
  "cash.moved", "kyc.updated", "statement.ready"]);
export const WEBHOOK_MAX_AGE_MS = 5 * 60 * 1000;

export function intakePartnerEvent(input: {
  secret: string | null | undefined; rawBody: string; signature: string | null | undefined;
  seenEventIds: ReadonlySet<string>; now?: Date;
}): IntakeResult {
  if (!verifyPartnerSignature(input.secret, input.rawBody, input.signature))
    return { accepted: false, reason: "Signature verification failed; event rejected." };
  let parsed: unknown;
  try { parsed = JSON.parse(input.rawBody); } catch { return { accepted: false, reason: "Body is not valid JSON." }; }
  const e = parsed as Partial<PartnerEvent>;
  if (!e.id || typeof e.id !== "string" || e.id.length > 128) return { accepted: false, reason: "Missing or invalid event id." };
  if (!e.partnerId || typeof e.partnerId !== "string") return { accepted: false, reason: "Missing partner id." };
  if (!e.type || !EVENT_TYPES.has(e.type)) return { accepted: false, reason: "Unknown event type." };
  const occurred = e.occurredAt ? Date.parse(e.occurredAt) : NaN;
  const now = (input.now ?? new Date()).getTime();
  if (!Number.isFinite(occurred) || Math.abs(now - occurred) > WEBHOOK_MAX_AGE_MS)
    return { accepted: false, reason: "Event timestamp outside the replay window." };
  if (input.seenEventIds.has(e.id)) return { accepted: false, reason: "Duplicate event id; already processed." };
  if (!e.payload || typeof e.payload !== "object" || Array.isArray(e.payload))
    return { accepted: false, reason: "Payload must be an object." };
  return { accepted: true, event: { id: e.id, partnerId: e.partnerId, type: e.type,
    occurredAt: e.occurredAt as string, payload: e.payload as Record<string, unknown> } };
}

// ---- Reconciliation: partner records are truth, shadow records must match ----
export type PositionLine = { productId: string; quantity: string; currency: string };
export type ReconciliationBreak = {
  productId: string; kind: "missing-in-shadow" | "missing-at-partner" | "quantity-mismatch" | "currency-mismatch";
  partnerQuantity: string | null; shadowQuantity: string | null;
};

function toScaled(q: string): bigint | null {
  if (!/^-?\d+(\.\d{1,8})?$/.test(q)) return null;
  const [whole, frac = ""] = q.split(".");
  const sign = whole.startsWith("-") ? BigInt(-1) : BigInt(1);
  return sign * (BigInt(whole.replace("-", "")) * BigInt(100000000) + BigInt((frac + "00000000").slice(0, 8)));
}

export function reconcilePositions(partner: PositionLine[], shadow: PositionLine[]) {
  const breaks: ReconciliationBreak[] = [];
  const shadowById = new Map(shadow.map((s) => [s.productId, s]));
  const partnerIds = new Set(partner.map((p) => p.productId));
  for (const p of partner) {
    const s = shadowById.get(p.productId);
    if (!s) { breaks.push({ productId: p.productId, kind: "missing-in-shadow",
      partnerQuantity: p.quantity, shadowQuantity: null }); continue; }
    if (s.currency !== p.currency) { breaks.push({ productId: p.productId, kind: "currency-mismatch",
      partnerQuantity: p.quantity, shadowQuantity: s.quantity }); continue; }
    const pq = toScaled(p.quantity); const sq = toScaled(s.quantity);
    if (pq === null || sq === null || pq !== sq) breaks.push({ productId: p.productId,
      kind: "quantity-mismatch", partnerQuantity: p.quantity, shadowQuantity: s.quantity });
  }
  for (const s of shadow) if (!partnerIds.has(s.productId))
    breaks.push({ productId: s.productId, kind: "missing-at-partner",
      partnerQuantity: null, shadowQuantity: s.quantity });
  return {
    matched: breaks.length === 0, breaks,
    notice: breaks.length === 0
      ? "Partner and shadow records match. The partner remains the source of truth for money and assets."
      : "Reconciliation break: new orders for this product must halt until the break is explained and cleared.",
  };
}
