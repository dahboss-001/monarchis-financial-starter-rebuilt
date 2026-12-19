"use client";
import { useState } from "react";
import { BUSINESS_ACKS, BUSINESS_ENTITY_TYPES, BUSINESS_NOTICE, evaluateBusinessOnboarding, type BusinessAckId, type BusinessEntityType, type YesNoUnsure } from "@/lib/business-onboarding";
// Browser-local KYB rehearsal. Nothing stored or sent; status only, no names/numbers.
const YNU: [YesNoUnsure, string][] = [["unsure", "Not sure"], ["no", "No"], ["yes", "Yes"]];
type Result = ReturnType<typeof evaluateBusinessOnboarding>;
export default function BusinessOnboardingPreview() {
  const [entityType, setEntityType] = useState<BusinessEntityType>("limited-company");
  const [fields, setFields] = useState({ registered: "unsure" as YesNoUnsure, ubosIdentified: "unsure" as YesNoUnsure, directorsVerified: "unsure" as YesNoUnsure, ownNameBank: "unsure" as YesNoUnsure, taxStatusKnown: "unsure" as YesNoUnsure, highRiskActivity: "unsure" as YesNoUnsure });
  const [acks, setAcks] = useState<Partial<Record<BusinessAckId, boolean>>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const ynu = (label: string, key: keyof typeof fields) => (
    <label>{label}<select value={fields[key]} onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}>
      {YNU.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</select></label>
  );
  async function copy() { if (!result) return; try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); } catch { setCopied(false); } }
  return (
    <section className="panel" aria-labelledby="business-onboarding-heading">
      <h2 id="business-onboarding-heading">Business onboarding preview (blocked today)</h2>
      <p className="notice" role="note">{BUSINESS_NOTICE}</p>
      <div className="field-grid">
        <label>Entity type<select value={entityType} onChange={(e) => setEntityType(e.target.value as BusinessEntityType)}>
          {BUSINESS_ENTITY_TYPES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        {ynu("Is the entity registered?", "registered")}
        {ynu("Are all 25%+ owners/controllers identified?", "ubosIdentified")}
        {ynu("Are directors/authorised people verified?", "directorsVerified")}
        {ynu("Bank account in the business's own name?", "ownNameBank")}
        {ynu("Is entity tax status known?", "taxStatusKnown")}
        {ynu("Higher-risk business activity?", "highRiskActivity")}
      </div>
      <fieldset className="red-flags"><legend>Acknowledgements</legend>
        {BUSINESS_ACKS.map(([id, label]) => (
          <label key={id} className="red-flag"><input type="checkbox" checked={!!acks[id]} onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} /><span>{label}</span></label>
        ))}</fieldset>
      <p><button type="button" onClick={() => { setCopied(false); setResult(evaluateBusinessOnboarding({ entityType, ...fields, acknowledgements: acks })); }}>Preview business onboarding — nothing is submitted</button></p>
      <div aria-live="polite">{result ? (<>
        <h3>Onboarding blocked — rehearsal only, nothing submitted</h3>
        <ul>{result.summary.map((l) => <li key={l}>{l}</li>)}</ul>
        <h4>Why no business account can open</h4><ul>{result.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
        {result.warnings.length > 0 && (<><h4>Warnings</h4><ul>{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul></>)}
        <p><button type="button" onClick={copy}>Copy preview summary</button>{copied ? " Copied summary." : ""}</p>
      </>) : <p>Run a preview to see every blocker. Nothing you select is stored or sent.</p>}</div>
    </section>
  );
}
