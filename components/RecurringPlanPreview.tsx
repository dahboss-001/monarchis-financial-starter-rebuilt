"use client";
import { useState } from "react";
import {
  RECURRING_ACKNOWLEDGEMENTS, RECURRING_CATEGORIES, RECURRING_FREQUENCIES, RECURRING_NOTICE,
  evaluateRecurringPlan, type RecurringAckId, type RecurringCategory, type RecurringFrequency, type RecurringResult,
} from "@/lib/recurring-plan";

// Browser-local recurring plan preview. Nothing is stored or sent, no
// bank or card details are asked for, and no plan or mandate is created.
export default function RecurringPlanPreview() {
  const [category, setCategory] = useState<RecurringCategory>("stocks-etfs");
  const [frequency, setFrequency] = useState<RecurringFrequency>("monthly");
  const [amount, setAmount] = useState("50000");
  const [currency, setCurrency] = useState("NGN");
  const [start, setStart] = useState("2027-01-01");
  const [payments, setPayments] = useState("24");
  const [increase, setIncrease] = useState("0");
  const [income, setIncome] = useState("");
  const [suitability, setSuitability] = useState<"not-taken" | "not-ready" | "cautious" | "ready">("not-taken");
  const [acks, setAcks] = useState<Partial<Record<RecurringAckId, boolean>>>({});
  const [result, setResult] = useState<RecurringResult | null>(null);
  const [copied, setCopied] = useState(false);

  function preview() {
    setCopied(false);
    setResult(evaluateRecurringPlan({
      category, frequency, amount: Number(amount), currency, start,
      payments: Number(payments), annualIncreasePercent: Number(increase),
      monthlyIncome: Number(income), suitability, acknowledgements: acks,
    }));
  }
  async function copy() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); }
    catch { setCopied(false); }
  }

  return (
    <section className="panel" aria-labelledby="recurring-heading">
      <h2 id="recurring-heading">Recurring plan preview (blocked today)</h2>
      <p className="notice" role="note">{RECURRING_NOTICE}</p>
      <div className="field-grid">
        <label>Asset category
          <select value={category} onChange={(e) => setCategory(e.target.value as RecurringCategory)}>
            {RECURRING_CATEGORIES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
        <label>Frequency
          <select value={frequency} onChange={(e) => setFrequency(e.target.value as RecurringFrequency)}>
            {RECURRING_FREQUENCIES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
        <label>Amount per payment
          <input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></label>
        <label>Currency (3-letter code)
          <input maxLength={3} value={currency} onChange={(e) => setCurrency(e.target.value)} /></label>
        <label>Start date
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label>Number of payments
          <input inputMode="numeric" value={payments} onChange={(e) => setPayments(e.target.value)} /></label>
        <label>Annual increase %
          <input inputMode="decimal" value={increase} onChange={(e) => setIncrease(e.target.value)} /></label>
        <label>Monthly income (optional, affordability check)
          <input inputMode="decimal" value={income} onChange={(e) => setIncome(e.target.value)} /></label>
        <label>Suitability self-check band
          <select value={suitability} onChange={(e) => setSuitability(e.target.value as typeof suitability)}>
            <option value="not-taken">Not taken</option>
            <option value="not-ready">Not ready</option>
            <option value="cautious">Cautious</option>
            <option value="ready">Ready</option>
          </select></label>
      </div>
      <fieldset className="red-flags">
        <legend>Acknowledgements (all required for a real plan)</legend>
        {RECURRING_ACKNOWLEDGEMENTS.map(([id, label]) => (
          <label key={id} className="red-flag">
            <input type="checkbox" checked={!!acks[id]}
              onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p><button type="button" onClick={preview}>Preview plan — no plan or mandate is created</button></p>
      <div aria-live="polite">
        {result ? (
          <>
            <h3>Plan blocked — schedule arithmetic only, nothing collected</h3>
            <ul>{result.summary.map((line) => <li key={line}>{line}</li>)}</ul>
            {result.schedule.length > 0 && (<>
              <h4>First payments (preview schedule)</h4>
              <ul>{result.schedule.map((row) => (
                <li key={row.index}>Payment {row.index}: {row.date} — {row.amount.toLocaleString("en-GB")}</li>
              ))}</ul>
            </>)}
            <h4>Why no plan can be created</h4>
            <ul>{result.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
            {result.warnings.length > 0 && (<>
              <h4>Warnings</h4>
              <ul>{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            </>)}
            <p>
              <button type="button" onClick={copy}>Copy preview summary</button>
              {copied ? " Copied summary." : ""}
            </p>
          </>
        ) : <p>Run a preview to see the schedule and every blocker. Nothing you type is stored or sent.</p>}
      </div>
    </section>
  );
}
