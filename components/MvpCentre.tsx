"use client";
import { useState } from "react";
import { evaluateMvp } from "@/lib/mvp";

// Read-only MVP readiness view. Nothing is stored or sent; this page can
// never enable a product or approve a launch.
const STATUS_LABEL: Record<string, string> = {
  "built-local": "Built locally",
  "blocked-owner": "Blocked: owner decision",
  "blocked-partner": "Blocked: partner",
  "blocked-legal": "Blocked: legal",
  "blocked-db": "Blocked: database/auth",
  "blocked-provider": "Blocked: provider",
};
export default function MvpCentre() {
  const mvp = evaluateMvp();
  const [copied, setCopied] = useState(false);
  async function copy() {
    const lines = [
      `Monarchis MVP: ${mvp.builtLocal}/${mvp.total} items built locally (${mvp.builtPercent}%). Launch-ready: no. Gates passed: 0. Products open: 0.`,
      ...mvp.ownerDecisions.map((d, i) => `Owner decision ${i + 1}: ${d}`),
    ];
    try { await navigator.clipboard.writeText(lines.join("\n")); setCopied(true); }
    catch { setCopied(false); }
  }
  return (
    <section className="panel" aria-labelledby="mvp-heading">
      <h2 id="mvp-heading">MVP readiness: {mvp.builtLocal}/{mvp.total} built locally — not launch-ready</h2>
      <p className="notice" role="note">{mvp.notice}</p>
      <p>{mvp.definition}</p>
      <div className="cards">
        <article className="card"><span>{mvp.builtPercent}%</span><h3>Built locally</h3><p>{mvp.builtLocal} of {mvp.total} MVP items exist and are tested locally.</p></article>
        <article className="card"><span>0</span><h3>Launch gates passed</h3><p>No product is open in any country. Local completeness is not authorisation.</p></article>
        <article className="card"><span>{mvp.blocked}</span><h3>Blocked items</h3><p>Owner {mvp.counts.blockedOwner} · partner {mvp.counts.blockedPartner} · legal {mvp.counts.blockedLegal} · database/auth {mvp.counts.blockedDb} · provider {mvp.counts.blockedProvider}.</p></article>
      </div>
      <h3>Owner decision queue (in order)</h3>
      <ol>{mvp.ownerDecisions.map((d) => <li key={d}>{d}</li>)}</ol>
      <p><button type="button" onClick={copy}>Copy MVP summary</button>{copied ? " Copied summary." : ""}</p>
      <h3>Every MVP item</h3>
      <div className="field-grid">
        {mvp.items.map((item) => (
          <article className="card" key={item.id}>
            <span>{item.area}</span>
            <h3>{item.title}</h3>
            <p><strong>{STATUS_LABEL[item.status]}</strong></p>
            <p>Evidence: {item.evidence}</p>
            <p>Next: {item.nextAction}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
