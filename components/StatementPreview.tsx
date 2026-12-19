"use client";
import { useState } from "react";
import {
  STATEMENT_CATEGORIES, STATEMENT_NOTICE, STATEMENT_SECTIONS, STATEMENT_TYPES, evaluateStatement,
  type StatementCategory, type StatementResult, type StatementSectionId, type StatementType,
} from "@/lib/statements";

// Browser-local statement preview. Nothing is stored or sent, no account
// details are asked for, and no official statement can be issued today.
export default function StatementPreview() {
  const [type, setType] = useState<StatementType>("monthly");
  const [start, setStart] = useState("2026-01-01");
  const [end, setEnd] = useState("2026-01-31");
  const [currency, setCurrency] = useState("NGN");
  const [category, setCategory] = useState<StatementCategory | "all">("all");
  const [sections, setSections] = useState<Partial<Record<StatementSectionId, boolean>>>(
    Object.fromEntries(STATEMENT_SECTIONS.map(([id]) => [id, true])));
  const [result, setResult] = useState<StatementResult | null>(null);
  const [copied, setCopied] = useState("");

  function preview() {
    setCopied("");
    setResult(evaluateStatement({ type, start, end, currency, category, sections }));
  }
  async function copy(text: string, label: string) {
    try { await navigator.clipboard.writeText(text); setCopied(label); }
    catch { setCopied(""); }
  }

  return (
    <section className="panel" aria-labelledby="statements-heading">
      <h2 id="statements-heading">Statement preview (unavailable today)</h2>
      <p className="notice" role="note">{STATEMENT_NOTICE}</p>
      <div className="field-grid">
        <label>Statement type
          <select value={type} onChange={(e) => setType(e.target.value as StatementType)}>
            {STATEMENT_TYPES.map((t) => <option key={t} value={t}>{t.replace("-", " ")}</option>)}
          </select></label>
        <label>Period start
          <input type="date" value={start} onChange={(e) => setStart(e.target.value)} /></label>
        <label>Period end
          <input type="date" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
        <label>Reporting currency (3-letter code)
          <input maxLength={3} value={currency} onChange={(e) => setCurrency(e.target.value)} /></label>
        <label>Asset category
          <select value={category} onChange={(e) => setCategory(e.target.value as StatementCategory | "all")}>
            <option value="all">All categories</option>
            {STATEMENT_CATEGORIES.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select></label>
      </div>
      <fieldset className="red-flags">
        <legend>Statement sections</legend>
        {STATEMENT_SECTIONS.map(([id, label]) => (
          <label key={id} className="red-flag">
            <input type="checkbox" checked={!!sections[id]}
              onChange={(e) => setSections((s) => ({ ...s, [id]: e.target.checked }))} />
            <span>{label}</span>
          </label>
        ))}
      </fieldset>
      <p><button type="button" onClick={preview}>Preview statement — no official document is issued</button></p>
      <div aria-live="polite">
        {result ? (
          <>
            <h3>Statement unavailable — honestly empty, nothing issued</h3>
            <ul>{result.summary.map((line) => <li key={line}>{line}</li>)}</ul>
            <h4>Sections</h4>
            <ul>{result.sectionRows.map((row) => <li key={row.id}><strong>{row.label}:</strong> {row.state}</li>)}</ul>
            <h4>Why no statement can be issued</h4>
            <ul>{result.blockers.map((b) => <li key={b}>{b}</li>)}</ul>
            {result.warnings.length > 0 && (<>
              <h4>Warnings</h4>
              <ul>{result.warnings.map((w) => <li key={w}>{w}</li>)}</ul>
            </>)}
            <p>{result.reconciliation}</p>
            <p>{result.authenticity}</p>
            <p>
              <button type="button" onClick={() => copy(result.summary.join("\n"), "summary")}>Copy preview summary</button>{" "}
              <button type="button" onClick={() => copy(result.csv, "csv")}>Copy preview CSV</button>
              {copied ? ` Copied ${copied}.` : ""}
            </p>
          </>
        ) : <p>Run a preview to see every section and blocker. Nothing you type is stored or sent.</p>}
      </div>
    </section>
  );
}
