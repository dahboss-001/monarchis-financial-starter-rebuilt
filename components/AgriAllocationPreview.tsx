"use client";
import { useState } from "react";
import { AGRI_CATEGORIES, type AgriCategory } from "@/lib/agriculture-platform";
import { ALLOCATION_ACKNOWLEDGEMENTS, ALLOCATION_NOTICE, evaluateAllocation, type AllocationAck } from "@/lib/agri-allocation";
// Browser-local allocation rehearsal. Nothing stored or sent; percentages
// are hypothetical visitor inputs, never a recommendation or an offer.
type Result = ReturnType<typeof evaluateAllocation>;
const DEFAULTS: Record<AgriCategory, number> = {
  "crop-production": 25, "commercial-farming": 15, livestock: 10, poultry: 10,
  aquaculture: 10, processing: 15, "supply-chain": 5, "storage-distribution": 10,
};
export default function AgriAllocationPreview() {
  const [nums, setNums] = useState({ amountUsd: 1000, liquidSavingsUsd: 0, horizonMonths: 24 });
  const [percents, setPercents] = useState(DEFAULTS);
  const [acks, setAcks] = useState<Partial<Record<AllocationAck, boolean>>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState(false);
  const num = (label: string, key: keyof typeof nums) => (
    <label>{label}<input type="number" min="0" value={nums[key]}
      onChange={(e) => setNums((n) => ({ ...n, [key]: Number(e.target.value) }))} /></label>
  );
  async function copy() { if (!result) return; try { await navigator.clipboard.writeText(result.summary.join("\n")); setCopied(true); } catch { setCopied(false); } }
  return (
    <section className="panel" aria-labelledby="allocation-heading">
      <h2 id="allocation-heading">Allocation &amp; concentration rehearsal (not open)</h2>
      <p className="notice" role="note">{ALLOCATION_NOTICE}</p>
      <div className="field-grid">
        {num("Hypothetical amount (USD)", "amountUsd")}
        {num("Liquid savings (USD, 0 = unstated)", "liquidSavingsUsd")}
        {num("Horizon (months)", "horizonMonths")}
        {AGRI_CATEGORIES.map(([id, label]) => (
          <label key={id}>{label} %<input type="number" min="0" max="100" value={percents[id]}
            onChange={(e) => setPercents((p) => ({ ...p, [id]: Number(e.target.value) }))} /></label>
        ))}
      </div>
      <fieldset>
        <legend>Acknowledgements</legend>
        {ALLOCATION_ACKNOWLEDGEMENTS.map(([id, label]) => (
          <label key={id}><input type="checkbox" checked={!!acks[id]}
            onChange={(e) => setAcks((a) => ({ ...a, [id]: e.target.checked }))} /> {label}</label>
        ))}
      </fieldset>
      <p><button type="button" onClick={() => { setCopied(false); setResult(evaluateAllocation({ ...nums, percents, acknowledgements: acks })); }}>Preview allocation — nothing is submitted</button></p>
      <div aria-live="polite">{result ? (<>
        <h3>Blocked — rehearsal arithmetic only</h3>
        <ul>{result.summary.map((l) => <li key={l}>{l}</li>)}</ul>
        <h4>Why no allocation can be placed</h4><ul>{result.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
        <h4>Concentration &amp; risk warnings</h4><ul>{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        <p><button type="button" onClick={copy}>Copy preview summary</button>{copied ? " Copied summary." : ""}</p>
      </>) : <p>Run a preview to see concentration checks and blockers. Nothing you type is stored or sent, and no bank, wallet or account detail is asked for.</p>}</div>
    </section>
  );
}
