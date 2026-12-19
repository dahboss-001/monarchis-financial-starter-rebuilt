"use client";
import { useState } from "react";
import {
  TAX_ACKNOWLEDGEMENTS, TAX_MAX_RESIDENCES, TAX_NOTICE, TIN_STATUSES,
  evaluateTaxResidency, type TaxAckId, type TaxResidencyResult, type TinStatus,
} from "@/lib/tax-residency";

// Browser-local tax residency preview. Nothing is stored or sent, no
// tax identification number or document number is asked for, and no
// self-certification is submitted or accepted.
export default function TaxResidencyPreview() {
  const [countries, setCountries] = useState<string[]>(["NG", "", "", ""]);
  const [tinStatuses, setTinStatuses] = useState<TinStatus[]>(["unknown", "unknown", "unknown", "unknown"]);
  const [citizenships, setCitizenships] = useState("NG");
  const [usPerson, setUsPerson] = useState<"yes" | "no" | "unsure">("unsure");
  const [bornInUs, setBornInUs] = useState<"yes" | "no" | "unsure">("unsure");
  const [acks, setAcks] = useState<Partial<Record<TaxAckId, boolean>>>({});
  const [result, setResult] = useState<TaxResidencyResult | null>(null);
  const [copied, setCopied] = useState(false);

  function preview() {
    setCopied(false);
    setResult(evaluateTaxResidency({
      residences: countries.map((country, i) => ({ country, tinStatus: tinStatuses[i] })),
      citizenships: citizenships.split(","),
      usPerson, bornInUs, acknowledgements: acks,
    }));
  }
  async function copy() {
    if (!result) return;
    try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); }
    catch { setCopied(false); }
  }

  return (
    <section className="panel" aria-labelledby="tax-heading">
      <h2 id="tax-heading">Tax residency preview (blocked today)</h2>
      <p className="notice" role="note">{TAX_NOTICE}</p>
      <div className="field-grid">
        {countries.map((country, i) => (
          <label key={i}>Country of tax residence {i + 1} (2-letter code{i > 0 ? ", optional" : ""})
            <input maxLength={2} value={country}
              onChange={(e) => setCountries((c) => c.map((v, j) => (j === i ? e.target.value : v)))} /></label>
        ))}
        {tinStatuses.map((status, i) => (
          <label key={i}>Tax ID status for country {i + 1} (never the number itself)
            <select value={status}
              onChange={(e) => setTinStatuses((s) => s.map((v, j) => (j === i ? (e.target.value as TinStatus) : v)))}>
              {TIN_STATUSES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select></label>
        ))}
        <label>Citizenship country codes (comma separated)
          <input value={citizenships} onChange={(e) => setCitizenships(e.target.value)} /></label>
        <label>Are you a US person for tax purposes?
          <select value={usPerson} onChange={(e) => setUsPerson(e.target.value as typeof usPerson)}>
            <option value="unsure">Not sure</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select></label>
        <label>Were you born in the United States?
          <select value={bornInUs} onChange={(e) => setBornInUs(e.target.value as typeof bornInUs)}>
            <option value="unsure">Not sure</option>
            <option value="no">No</option>
            <option value="yes">Yes</option>
          </select></label>
      </div>
      <p>Up to {TAX_MAX_RESIDENCES} countries of tax residence can be rehearsed here. Leave extra rows blank.</p>
      <fieldset className="red-flags">
        <legend>Acknowledgements (all required for a real certification)</legend>
        {TAX_ACKNOWLEDGEMENTS.map(([id, label]) => (
          <label key={id} className="red-flag">
            <input type="checkbox" checked={!!acks[id]}
              onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p><button type="button" onClick={preview}>Preview certification — nothing is submitted</button></p>
      <div aria-live="polite">
        {result ? (
          <>
            <h3>Certification blocked — rehearsal only, nothing reported</h3>
            <ul>{result.summary.map((line) => <li key={line}>{line}</li>)}</ul>
            <h4>Why no certification can be accepted</h4>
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
