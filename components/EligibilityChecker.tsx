"use client";
import { useState } from "react";
import { CATALOGUE, PARTNERS, CATEGORY_LABELS, evaluateEligibility, createOrderIntent, type KycStatus } from "@/lib/platform";

// Browser-local eligibility check against the real (fail-closed) engine.
// Nothing is sent or stored; with no verified partner every result is
// honestly "unavailable" with the exact reasons.
export default function EligibilityChecker() {
  const [productId, setProductId] = useState(CATALOGUE[0].id);
  const [country, setCountry] = useState("NG");
  const [kyc, setKyc] = useState<KycStatus>("not-started");
  const [result, setResult] = useState<string[] | null>(null);
  function check() {
    const product = CATALOGUE.find((p) => p.id === productId) ?? CATALOGUE[0];
    const partner = PARTNERS.find((p) => p.id === product.partnerId);
    const eligibility = evaluateEligibility({ product, partner, country: country.toUpperCase(), kycStatus: kyc });
    const intent = createOrderIntent({ product, partner, country: country.toUpperCase(), kycStatus: kyc, side: "buy", amount: "10000", currency: "NGN", idempotencyKey: "local-check-1" });
    setResult([`Eligibility: ${eligibility.outcome}`, ...eligibility.reasons, `Order intent: ${intent.status} — no order was placed and no money moved.`]);
  }
  return (
    <div className="card">
      <h3>Check availability for your country</h3>
      <label>Category <select value={productId} onChange={(e) => setProductId(e.target.value)}>
        {CATALOGUE.map((p) => <option key={p.id} value={p.id}>{CATEGORY_LABELS[p.category]}</option>)}
      </select></label>
      <label>Country of residence (2-letter code) <input value={country} maxLength={2} onChange={(e) => setCountry(e.target.value)} /></label>
      <label>Identity verification <select value={kyc} onChange={(e) => setKyc(e.target.value as KycStatus)}>
        <option value="not-started">Not started</option><option value="submitted">Submitted</option>
        <option value="under-review">Under review</option><option value="approved">Approved</option>
      </select></label>
      <button type="button" onClick={check}>Check eligibility</button>
      {result && <div role="status" aria-live="polite">{result.map((line) => <p key={line}>{line}</p>)}</div>}
    </div>
  );
}
