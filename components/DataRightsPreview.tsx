"use client";
import { useState } from "react";
import { DATA_RIGHT_ACKS, DATA_RIGHT_TYPES, DATA_RIGHTS_NOTICE, evaluateDataRight, type DataRightAckId, type DataRightType, type YesNoUnsure } from "@/lib/data-rights";
// Browser-local rehearsal. Nothing stored or sent; no personal detail asked for.
const YNU: [YesNoUnsure, string][] = [["unsure", "Not sure"], ["no", "No"], ["yes", "Yes"]];
type Result = ReturnType<typeof evaluateDataRight>;
export default function DataRightsPreview() {
  const [type, setType] = useState<DataRightType>("access");
  const [fields, setFields] = useState({ identityVerified: "unsure" as YesNoUnsure, onBehalfOfAnother: "unsure" as YesNoUnsure, accountOpen: "unsure" as YesNoUnsure, legalHold: "unsure" as YesNoUnsure, partnerHoldsData: "unsure" as YesNoUnsure });
  const [acks, setAcks] = useState<Partial<Record<DataRightAckId, boolean>>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const ynu = (label: string, key: keyof typeof fields) => (
    <label>{label}<select value={fields[key]} onChange={(e) => setFields((f) => ({ ...f, [key]: e.target.value }))}>
      {YNU.map(([id, text]) => <option key={id} value={id}>{text}</option>)}</select></label>
  );
  async function copy() { if (!result) return; try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); } catch { setCopied(false); } }
  return (
    <section className="panel" aria-labelledby="data-rights-heading">
      <h2 id="data-rights-heading">Data-rights preview (blocked today)</h2>
      <p className="notice" role="note">{DATA_RIGHTS_NOTICE}</p>
      <div className="field-grid">
        <label>Request type<select value={type} onChange={(e) => setType(e.target.value as DataRightType)}>
          {DATA_RIGHT_TYPES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label>
        {ynu("Is your identity verified in a secure account?", "identityVerified")}
        {ynu("Are you requesting for someone else?", "onBehalfOfAnother")}
        {ynu("Is the account still open?", "accountOpen")}
        {ynu("Is there a dispute or legal hold?", "legalHold")}
        {ynu("Does a partner/provider also hold your data?", "partnerHoldsData")}
      </div>
      <fieldset className="red-flags"><legend>Acknowledgements</legend>
        {DATA_RIGHT_ACKS.map(([id, label]) => (
          <label key={id} className="red-flag"><input type="checkbox" checked={!!acks[id]} onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} /><span>{label}</span></label>
        ))}</fieldset>
      <p><button type="button" onClick={() => { setCopied(false); setResult(evaluateDataRight({ type, ...fields, acknowledgements: acks })); }}>Preview data-rights request — nothing is submitted</button></p>
      <div aria-live="polite">{result ? (<>
        <h3>Request blocked — rehearsal only, nothing submitted</h3>
        <ul>{result.summary.map((l) => <li key={l}>{l}</li>)}</ul>
        <h4>Why it cannot be submitted</h4><ul>{result.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
        {result.warnings.length > 0 && (<><h4>Warnings</h4><ul>{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul></>)}
        <p><button type="button" onClick={copy}>Copy preview summary</button>{copied ? " Copied summary." : ""}</p>
      </>) : <p>Run a preview to see every blocker. Nothing you select is stored or sent.</p>}</div>
    </section>
  );
}
