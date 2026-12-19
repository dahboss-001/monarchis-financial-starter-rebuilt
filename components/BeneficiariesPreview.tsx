"use client";
import { useState } from "react";
import {
  BENEFICIARIES_MAX_PEOPLE, BENEFICIARIES_NOTICE, BENEFICIARY_ACKNOWLEDGEMENTS,
  PERSON_ROLES, evaluateBeneficiaries,
  type BeneficiaryAckId, type BeneficiariesResult, type PersonEntry, type PersonRole,
} from "@/lib/beneficiaries";

// Browser-local beneficiaries preview. Nothing is stored or sent, no
// person's name or ID detail is asked for, and no nomination, joint
// holding or mandate is recorded or accepted.
const blank = (): PersonEntry => ({
  role: "beneficiary", relationship: "", sharePercent: null,
  isMinor: "unsure", evidenceReady: "unsure",
});

export default function BeneficiariesPreview() {
  const [people, setPeople] = useState<PersonEntry[]>([
    { ...blank(), relationship: "spouse", sharePercent: 100 },
    blank(), blank(),
  ]);
  const [hasWill, setHasWill] = useState<"yes" | "no" | "unsure">("unsure");
  const [acks, setAcks] = useState<Partial<Record<BeneficiaryAckId, boolean>>>({});
  const [result, setResult] = useState<BeneficiariesResult | null>(null);
  const [copied, setCopied] = useState(false);

  function update(i: number, patch: Partial<PersonEntry>) {
    setPeople((rows) => rows.map((row, j) => (j === i ? { ...row, ...patch } : row)));
  }
  function preview() {
    setCopied(false);
    setResult(evaluateBeneficiaries({ people, hasWill, acknowledgements: acks }));
  }
  async function copy() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); }
    catch { setCopied(false); }
  }

  return (
    <section className="panel" aria-labelledby="beneficiaries-heading">
      <h2 id="beneficiaries-heading">Beneficiaries preview (blocked today)</h2>
      <p className="notice" role="note">{BENEFICIARIES_NOTICE}</p>
      {people.map((person, i) => (
        <div className="field-grid" key={i}>
          <label>Person {i + 1} role
            <select value={person.role}
              onChange={(e) => update(i, { role: e.target.value as PersonRole })}>
              {PERSON_ROLES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select></label>
          <label>Relationship only (never their name){i > 0 ? ", optional" : ""}
            <input value={person.relationship} placeholder="spouse, child, sibling…"
              onChange={(e) => update(i, { relationship: e.target.value })} /></label>
          <label>Share % (beneficiaries)
            <input type="number" min={0} max={100}
              value={person.sharePercent ?? ""}
              onChange={(e) => update(i, {
                sharePercent: e.target.value === "" ? null : Number(e.target.value),
              })} /></label>
          <label>Is this person a minor?
            <select value={person.isMinor}
              onChange={(e) => update(i, { isMinor: e.target.value as PersonEntry["isMinor"] })}>
              <option value="unsure">Not sure</option>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select></label>
          <label>Identity evidence ready?
            <select value={person.evidenceReady}
              onChange={(e) => update(i, { evidenceReady: e.target.value as PersonEntry["evidenceReady"] })}>
              <option value="unsure">Not sure</option>
              <option value="no">No</option>
              <option value="yes">Yes</option>
            </select></label>
        </div>
      ))}
      <p>Up to {BENEFICIARIES_MAX_PEOPLE} people can be rehearsed in a real process. Leave extra rows blank — nothing is submitted.</p>
      <div className="field-grid">
        <label>Do you have a current, valid will?
          <select value={hasWill} onChange={(e) => setHasWill(e.target.value as typeof hasWill)}>
            <option value="unsure">Not sure</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select></label>
      </div>
      <fieldset className="red-flags">
        <legend>Acknowledgements (all required for a real nomination)</legend>
        {BENEFICIARY_ACKNOWLEDGEMENTS.map(([id, label]) => (
          <label key={id} className="red-flag">
            <input type="checkbox" checked={!!acks[id]}
              onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p><button type="button" onClick={preview}>Preview nomination — nothing is submitted</button></p>
      <div aria-live="polite">
        {result ? (
          <>
            <h3>Nomination blocked — rehearsal only, nothing recorded</h3>
            <ul>{result.summary.map((line) => <li key={line}>{line}</li>)}</ul>
            <h4>Why no nomination can be accepted</h4>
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
        ) : <p>Run a preview to see every blocker. Nothing you type is stored or sent.</p>}
      </div>
    </section>
  );
}
