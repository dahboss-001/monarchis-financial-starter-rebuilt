"use client";
import { useState } from "react";
import type { KycStatus } from "@/lib/platform";
import {
  FUNDING_ACKNOWLEDGEMENTS, MONEY_NOTICE, evaluateMoneyMovement,
  type FundingAckId, type MoneyDirection, type MoneyMethod, type MoneyResult,
} from "@/lib/money-movement";

// Browser-local funding/withdrawal preview. Nothing is stored or sent, no
// account details are asked for, and every instruction is honestly blocked
// today — this never moves money.
export default function MoneyMovementPreview() {
  const [direction, setDirection] = useState<MoneyDirection>("fund");
  const [method, setMethod] = useState<MoneyMethod>("bank-transfer");
  const [amount, setAmount] = useState("50000");
  const [currency, setCurrency] = useState("NGN");
  const [accountCurrency, setAccountCurrency] = useState("NGN");
  const [country, setCountry] = useState("NG");
  const [kyc, setKyc] = useState<KycStatus>("not-started");
  const [balance, setBalance] = useState("");
  const [acks, setAcks] = useState<Partial<Record<FundingAckId, boolean>>>({});
  const [result, setResult] = useState<MoneyResult | null>(null);
  const [copied, setCopied] = useState(false);

  function preview() {
    setCopied(false);
    setResult(evaluateMoneyMovement({
      direction, method, amount, currency, accountCurrency, country,
      kycStatus: kyc, acknowledgements: acks, verifiedBalance: balance,
    }));
  }
  async function copySummary() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); }
    catch { setCopied(false); }
  }

  return (
    <section className="panel" aria-labelledby="funding-heading">
      <h2 id="funding-heading">Funding / withdrawal preview (blocked today)</h2>
      <p className="notice" role="note">{MONEY_NOTICE}</p>
      <div className="field-grid">
        <label>Direction
          <select value={direction} onChange={(e) => setDirection(e.target.value as MoneyDirection)}>
            <option value="fund">Fund account</option><option value="withdraw">Withdraw</option>
          </select></label>
        <label>Method
          <select value={method} onChange={(e) => setMethod(e.target.value as MoneyMethod)}>
            <option value="bank-transfer">Bank transfer (own name)</option>
            <option value="card">Card</option>
            <option value="crypto-transfer">Crypto transfer</option>
            <option value="cash">Cash / agent</option>
            <option value="third-party">Someone else&apos;s account</option>
          </select></label>
        <label>Amount
          <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <label>Currency (3-letter code)
          <input maxLength={3} value={currency} onChange={(e) => setCurrency(e.target.value)} /></label>
        <label>Your account currency
          <input maxLength={3} value={accountCurrency} onChange={(e) => setAccountCurrency(e.target.value)} /></label>
        <label>Country of residence (2-letter code)
          <input maxLength={2} value={country} onChange={(e) => setCountry(e.target.value)} /></label>
        <label>Identity verification
          <select value={kyc} onChange={(e) => setKyc(e.target.value as KycStatus)}>
            <option value="not-started">Not started</option>
            <option value="submitted">Submitted</option>
            <option value="under-review">Under review</option>
            <option value="approved">Approved</option>
          </select></label>
        <label>Verified partner balance (withdrawals only)
          <input inputMode="decimal" value={balance} onChange={(e) => setBalance(e.target.value)} /></label>
      </div>
      <fieldset className="red-flags">
        <legend>Money-movement acknowledgements</legend>
        {FUNDING_ACKNOWLEDGEMENTS.map(([id, label]) => (
          <label key={id} className="red-flag">
            <input type="checkbox" checked={!!acks[id]}
              onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p><button type="button" onClick={preview}>Preview instruction — no money is moved</button></p>
      <div aria-live="polite">
        {result ? (
          <>
            <h3>Instruction blocked — nothing sent, no money moved</h3>
            <ul>{result.summary.map((line) => <li key={line}>{line}</li>)}</ul>
            <h4>Why it is blocked</h4>
            <ul>{result.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
            {result.warnings.length > 0 && (<>
              <h4>Warnings</h4>
              <ul>{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            </>)}
            <p>{result.fees}</p>
            <p>{result.settlement}</p>
            <p>{result.destination}</p>
            <p><button type="button" onClick={copySummary}>Copy preview summary</button>
              {copied ? " Copied." : ""}</p>
          </>
        ) : <p>Run a preview to see every blocker. No bank details are asked for, and nothing you type is stored or sent.</p>}
      </div>
    </section>
  );
}
