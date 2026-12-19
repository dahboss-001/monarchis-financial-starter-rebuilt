"use client";
import { useState } from "react";
import {
  CORPORATE_ACTION_ACKNOWLEDGEMENTS, CORPORATE_ACTION_ELECTIONS,
  CORPORATE_ACTION_EVENTS, CORPORATE_ACTION_NOTICE, evaluateCorporateAction,
  type CorporateActionAckId, type CorporateActionElection,
  type CorporateActionEvent, type CorporateActionInput,
  type CorporateActionResult, type YesNoUnsure,
} from "@/lib/corporate-actions";

// Browser-local corporate-actions preview. Nothing is stored or sent, no
// company or holding detail is asked for, and no election, payment or
// vote instruction is created.
const YNU: [YesNoUnsure, string][] = [["unsure", "Not sure"], ["no", "No"], ["yes", "Yes"]];

export default function CorporateActionsPreview() {
  const [event, setEvent] = useState<CorporateActionEvent>("dividend-election");
  const [election, setElection] = useState<CorporateActionElection>("default");
  const [fields, setFields] = useState({
    heldOnRecordDate: "unsure" as YesNoUnsure,
    deadline: "unknown" as CorporateActionInput["deadline"],
    hasFractionalHoldings: "unsure" as YesNoUnsure,
    incomeCurrency: "unknown" as CorporateActionInput["incomeCurrency"],
    hasTaxWrapper: "unsure" as YesNoUnsure,
    cashAvailable: "unsure" as YesNoUnsure,
  });
  const [acks, setAcks] = useState<Partial<Record<CorporateActionAckId, boolean>>>({});
  const [result, setResult] = useState<CorporateActionResult | null>(null);
  const [copied, setCopied] = useState(false);

  function preview() {
    setCopied(false);
    setResult(evaluateCorporateAction({ event, election, ...fields, acknowledgements: acks }));
  }
  async function copy() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); }
    catch { setCopied(false); }
  }
  const ynu = (label: string, key: "heldOnRecordDate" | "hasFractionalHoldings" | "hasTaxWrapper" | "cashAvailable") => (
    <label>{label}
      <select value={fields[key]}
        onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}>
        {YNU.map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select></label>
  );

  return (
    <section className="panel" aria-labelledby="corporate-actions-heading">
      <h2 id="corporate-actions-heading">Corporate action preview (blocked today)</h2>
      <p className="notice" role="note">{CORPORATE_ACTION_NOTICE}</p>
      <div className="field-grid">
        <label>Type of corporate action
          <select value={event} onChange={(e) => setEvent(e.target.value as CorporateActionEvent)}>
            {CORPORATE_ACTION_EVENTS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
        <label>Your election
          <select value={election} onChange={(e) => setElection(e.target.value as CorporateActionElection)}>
            {CORPORATE_ACTION_ELECTIONS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
        {ynu("Did you hold the asset on the record date?", "heldOnRecordDate")}
        <label>Election deadline
          <select value={fields.deadline}
            onChange={(e) => setFields((f) => ({ ...f, deadline: e.target.value as CorporateActionInput["deadline"] }))}>
            <option value="unknown">Not sure</option>
            <option value="future">Still in the future</option>
            <option value="passed">Already passed</option>
          </select></label>
        {ynu("Any fractional holdings?", "hasFractionalHoldings")}
        <label>Income payment currency
          <select value={fields.incomeCurrency}
            onChange={(e) => setFields((f) => ({ ...f, incomeCurrency: e.target.value as CorporateActionInput["incomeCurrency"] }))}>
            <option value="unknown">Not sure</option>
            <option value="same">Same as my account currency</option>
            <option value="different">Different currency</option>
          </select></label>
        {ynu("Are holdings inside a tax wrapper?", "hasTaxWrapper")}
        {ynu("Cash available if you had to pay to subscribe?", "cashAvailable")}
      </div>
      <fieldset className="red-flags">
        <legend>Acknowledgements (all required for a real election)</legend>
        {CORPORATE_ACTION_ACKNOWLEDGEMENTS.map(([id, label]) => (
          <label key={id} className="red-flag">
            <input type="checkbox" checked={!!acks[id]}
              onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p><button type="button" onClick={preview}>Preview corporate action — nothing is submitted</button></p>
      <div aria-live="polite">
        {result ? (
          <>
            <h3>Corporate action blocked — rehearsal only, nothing elected or paid</h3>
            <ul>{result.summary.map((line) => <li key={line}>{line}</li>)}</ul>
            <h4>Why no election, payment or vote can happen</h4>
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
