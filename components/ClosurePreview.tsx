"use client";
import { useState } from "react";
import {
  CLOSURE_ACKNOWLEDGEMENTS, CLOSURE_MODES, CLOSURE_NOTICE, evaluateClosure,
  type ClosureAckId, type ClosureInput, type ClosureMode, type ClosureResult,
  type YesNoUnsure,
} from "@/lib/account-closure";

// Browser-local closure/transfer preview. Nothing is stored or sent, no
// account or destination detail is asked for, and no account is closed
// and no transfer instruction is created.
const YNU: [YesNoUnsure, string][] = [["unsure", "Not sure"], ["no", "No"], ["yes", "Yes"]];

export default function ClosurePreview() {
  const [mode, setMode] = useState<ClosureMode>("transfer-in-specie");
  const [fields, setFields] = useState({
    hasOpenOrders: "unsure" as YesNoUnsure,
    hasRecurringPlan: "unsure" as YesNoUnsure,
    hasPendingSettlement: "unsure" as YesNoUnsure,
    cashBalance: "unknown" as ClosureInput["cashBalance"],
    destinationOwnName: "unsure" as YesNoUnsure,
    destinationSameCountry: "unsure" as YesNoUnsure,
    hasFractionalHoldings: "unsure" as YesNoUnsure,
    hasTaxWrapper: "unsure" as YesNoUnsure,
    isJointAccount: "unsure" as YesNoUnsure,
  });
  const [acks, setAcks] = useState<Partial<Record<ClosureAckId, boolean>>>({});
  const [result, setResult] = useState<ClosureResult | null>(null);
  const [copied, setCopied] = useState(false);

  function preview() {
    setCopied(false);
    setResult(evaluateClosure({ mode, ...fields, acknowledgements: acks }));
  }
  async function copy() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); }
    catch { setCopied(false); }
  }
  const ynu = (label: string, key: keyof typeof fields) => (
    <label>{label}
      <select value={fields[key] as string}
        onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}>
        {YNU.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select></label>
  );

  return (
    <section className="panel" aria-labelledby="closure-heading">
      <h2 id="closure-heading">Closure &amp; transfer preview (blocked today)</h2>
      <p className="notice" role="note">{CLOSURE_NOTICE}</p>
      <div className="field-grid">
        <label>How would you leave?
          <select value={mode} onChange={(e) => setMode(e.target.value as ClosureMode)}>
            {CLOSURE_MODES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
        <label>Cash balance in the account
          <select value={fields.cashBalance}
            onChange={(e) => setFields((f) => ({ ...f, cashBalance: e.target.value as ClosureInput["cashBalance"] }))}>
            <option value="unknown">Not sure</option>
            <option value="zero">Zero</option>
            <option value="positive">Positive (cash sitting there)</option>
            <option value="negative">Negative (money owed)</option>
          </select></label>
        {ynu("Any open (unfilled) orders?", "hasOpenOrders")}
        {ynu("Any active recurring plan / payment mandate?", "hasRecurringPlan")}
        {ynu("Any trades or income still settling?", "hasPendingSettlement")}
        {ynu("Is the destination account in your own name?", "destinationOwnName")}
        {ynu("Is the destination in the same country?", "destinationSameCountry")}
        {ynu("Any fractional holdings?", "hasFractionalHoldings")}
        {ynu("Are holdings inside a tax wrapper?", "hasTaxWrapper")}
        {ynu("Is this a joint account?", "isJointAccount")}
      </div>
      <fieldset className="red-flags">
        <legend>Acknowledgements (all required for a real closure)</legend>
        {CLOSURE_ACKNOWLEDGEMENTS.map(([id, label]) => (
          <label key={id} className="red-flag">
            <input type="checkbox" checked={!!acks[id]}
              onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p><button type="button" onClick={preview}>Preview exit — nothing is submitted</button></p>
      <div aria-live="polite">
        {result ? (
          <>
            <h3>Exit blocked — rehearsal only, nothing closed or transferred</h3>
            <ul>{result.summary.map((line) => <li key={line}>{line}</li>)}</ul>
            <h4>Why no closure or transfer can happen</h4>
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
        ) : <p>Run a preview to see every blocker. Nothing you select is stored or sent.</p>}
      </div>
    </section>
  );
}
