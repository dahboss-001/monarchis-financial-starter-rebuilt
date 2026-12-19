"use client";
import { useState } from "react";
import { FEE_CATEGORIES, FEES_NOTICE, evaluateFees, type FeeCategory } from "@/lib/fees";
// Browser-local fees rehearsal. Nothing stored or sent; rates typed here are
// hypothetical visitor inputs, never Monarchis fees.
type Result = ReturnType<typeof evaluateFees>;
export default function FeesPreview() {
  const [category, setCategory] = useState<FeeCategory>("stocks-etfs");
  const [nums, setNums] = useState({ amount: 100000, tradesPerYear: 4, holdingYears: 5, hypotheticalTradePercent: 0.5, hypotheticalAnnualPercent: 0.5 });
  const [fxNeeded, setFxNeeded] = useState<"yes" | "no" | "unsure">("unsure");
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const num = (label: string, key: keyof typeof nums) => (
    <label>{label}<input type="number" min="0" value={nums[key]}
      onChange={(e) => setNums((n) => ({ ...n, [key]: Number(e.target.value) }))} /></label>
  );
  async function copy() { if (!result) return; try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); } catch { setCopied(false); } }
  return (
    <section className="panel" aria-labelledby="fees-heading">
      <h2 id="fees-heading">Fees &amp; total-cost preview (no fee schedule cleared)</h2>
      <p className="notice" role="note">{FEES_NOTICE}</p>
      <div className="field-grid">
        <label>Category<select value={category} onChange={(e) => setCategory(e.target.value as FeeCategory)}>
          {FEE_CATEGORIES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        {num("Amount (your currency units)", "amount")}
        {num("Trades per year", "tradesPerYear")}
        {num("Holding years", "holdingYears")}
        {num("Hypothetical trade cost % (your guess, not a Monarchis fee)", "hypotheticalTradePercent")}
        {num("Hypothetical annual charge % (your guess, not a Monarchis fee)", "hypotheticalAnnualPercent")}
        <label>Currency conversion needed?<select value={fxNeeded} onChange={(e) => setFxNeeded(e.target.value as typeof fxNeeded)}>
          <option value="unsure">Not sure</option><option value="no">No</option><option value="yes">Yes</option></select></label>
      </div>
      <p><button type="button" onClick={() => { setCopied(false); setResult(evaluateFees({ category, ...nums, fxNeeded })); }}>Preview fees — nothing is submitted</button></p>
      <div aria-live="polite">{result ? (<>
        <h3>Real fees not cleared — hypothetical arithmetic only</h3>
        <ul>{result.summary.map((l) => <li key={l}>{l}</li>)}</ul>
        <h4>Fee lines a real disclosure must itemise</h4>
        <ul>{result.feeLines.map((f) => <li key={f.line}>{f.line}: <strong>{f.status}</strong></li>)}</ul>
        <h4>Why no total cost can be quoted</h4><ul>{result.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
        <h4>Warnings</h4><ul>{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        <p><button type="button" onClick={copy}>Copy preview summary</button>{copied ? " Copied summary." : ""}</p>
      </>) : <p>Run a preview to see every fee line and blocker. Nothing you type is stored or sent.</p>}</div>
    </section>
  );
}
