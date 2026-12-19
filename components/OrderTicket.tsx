"use client";
import { useState } from "react";
import { CATALOGUE, CATEGORY_LABELS, type KycStatus } from "@/lib/platform";
import {
  TICKET_ACKNOWLEDGEMENTS, TICKET_NOTICE, evaluateOrderTicket,
  type SuitabilityBand, type TicketAckId, type TicketResult,
} from "@/lib/order-ticket";

// Browser-local pre-trade preview. Nothing is stored or sent, and every
// ticket is honestly blocked today — this never places an order.
export default function OrderTicket() {
  const [productId, setProductId] = useState(CATALOGUE[0].id);
  const [side, setSide] = useState<"buy" | "sell">("buy");
  const [amount, setAmount] = useState("50000");
  const [currency, setCurrency] = useState("NGN");
  const [country, setCountry] = useState("NG");
  const [kyc, setKyc] = useState<KycStatus>("not-started");
  const [band, setBand] = useState<SuitabilityBand>("not-taken");
  const [savings, setSavings] = useState("");
  const [acks, setAcks] = useState<Partial<Record<TicketAckId, boolean>>>({});
  const [result, setResult] = useState<TicketResult | null>(null);
  const [copied, setCopied] = useState(false);

  function preview() {
    setCopied(false);
    setResult(evaluateOrderTicket({
      productId, side, amount, currency, country, kycStatus: kyc,
      acknowledgements: acks, suitabilityBand: band, liquidSavings: savings,
    }));
  }
  async function copySummary() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); }
    catch { setCopied(false); }
  }

  return (
    <section className="panel" aria-labelledby="ticket-heading">
      <h2 id="ticket-heading">Order ticket preview (blocked today)</h2>
      <p className="notice" role="note">{TICKET_NOTICE}</p>
      <div className="field-grid">
        <label>Category
          <select value={productId} onChange={(e) => setProductId(e.target.value)}>
            {CATALOGUE.map((p) => <option key={p.id} value={p.id}>{CATEGORY_LABELS[p.category]}</option>)}
          </select></label>
        <label>Side
          <select value={side} onChange={(e) => setSide(e.target.value as "buy" | "sell")}>
            <option value="buy">Buy</option><option value="sell">Sell</option>
          </select></label>
        <label>Amount
          <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <label>Currency (3-letter code)
          <input maxLength={3} value={currency} onChange={(e) => setCurrency(e.target.value)} /></label>
        <label>Country of residence (2-letter code)
          <input maxLength={2} value={country} onChange={(e) => setCountry(e.target.value)} /></label>
        <label>Identity verification
          <select value={kyc} onChange={(e) => setKyc(e.target.value as KycStatus)}>
            <option value="not-started">Not started</option>
            <option value="submitted">Submitted</option>
            <option value="under-review">Under review</option>
            <option value="approved">Approved</option>
          </select></label>
        <label>Suitability self-check band
          <select value={band} onChange={(e) => setBand(e.target.value as SuitabilityBand)}>
            <option value="not-taken">Not taken</option>
            <option value="not-ready">Not ready</option>
            <option value="cautious">Cautious</option>
            <option value="balanced">Balanced</option>
            <option value="growth-tolerant">Growth tolerant</option>
          </select></label>
        <label>Liquid savings (optional, for concentration check)
          <input inputMode="decimal" value={savings} onChange={(e) => setSavings(e.target.value)} /></label>
      </div>
      <fieldset className="red-flags">
        <legend>Pre-trade acknowledgements</legend>
        {TICKET_ACKNOWLEDGEMENTS.map(([id, label]) => (
          <label key={id} className="red-flag">
            <input type="checkbox" checked={!!acks[id]}
              onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p><button type="button" onClick={preview}>Preview ticket — no order is placed</button></p>
      <div aria-live="polite">
        {result ? (
          <>
            <h3>Ticket blocked — no order placed, no money moved</h3>
            <ul>{result.summary.map((line) => <li key={line}>{line}</li>)}</ul>
            <h4>Why it is blocked</h4>
            <ul>{result.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
            {result.warnings.length > 0 && (<>
              <h4>Warnings</h4>
              <ul>{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            </>)}
            <p>{result.fees}</p>
            <p>Disclosure: {result.disclosure}</p>
            <p>{result.custody}</p>
            <p><button type="button" onClick={copySummary}>Copy preview summary</button>
              {copied ? " Copied." : ""}</p>
          </>
        ) : <p>Run a preview to see every blocker. Nothing you type is stored or sent.</p>}
      </div>
    </section>
  );
}
