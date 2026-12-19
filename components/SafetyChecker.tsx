"use client";
import { useMemo, useState } from "react";
import { RED_FLAGS, SAFETY_DISCLAIMER, assessScamRisk } from "@/lib/safety";

export default function SafetyChecker() {
  const [selected, setSelected] = useState<string[]>([]);
  const assessment = useMemo(() => assessScamRisk(selected), [selected]);

  function toggle(id: string, checked: boolean) {
    setSelected((current) =>
      checked ? [...new Set([...current, id])] : current.filter((item) => item !== id),
    );
  }

  return (
    <>
      <p className="notice">{SAFETY_DISCLAIMER}</p>
      <div className="safety-grid">
        <section className="panel" aria-labelledby="red-flags-heading">
          <h2 id="red-flags-heading">Tick anything that happened</h2>
          <p>
            Think about the call, message or offer. Tick every statement that
            matches — including anything they asked you to keep secret.
          </p>
          <fieldset className="red-flags">
            <legend className="sr-only">Scam red flags</legend>
            {RED_FLAGS.map((flag) => (
              <label className="red-flag" key={flag.id}>
                <input
                  type="checkbox"
                  checked={selected.includes(flag.id)}
                  onChange={(event) => toggle(flag.id, event.target.checked)}
                />
                <span>
                  <strong>{flag.label}</strong>
                  {flag.critical ? <span className="status-pill"> critical</span> : null}
                  <small>{flag.detail}</small>
                </span>
              </label>
            ))}
          </fieldset>
          <button type="button" className="outline" onClick={() => setSelected([])}>
            Clear all ticks
          </button>
        </section>

        <section className="panel safety-result" aria-labelledby="safety-result-heading">
          <div aria-live="polite">
            <p className="muted">
              {assessment.selectedCount} of {RED_FLAGS.length} red flags ticked
              {assessment.criticalCount
                ? `, including ${assessment.criticalCount} critical`
                : ""}
              .
            </p>
            <h2 id="safety-result-heading">{assessment.heading}</h2>
            <p>{assessment.summary}</p>
            <h3>What to do next</h3>
            <ul>
              {assessment.actions.map((action) => (
                <li key={action}>{action}</li>
              ))}
            </ul>
          </div>
          <div className="calc-result">
            <h3>About Monarchis</h3>
            <p>
              Monarchis is currently in demonstration and onboarding mode: no
              deposits are accepted and no money is held or moved. Monarchis
              will never ask for your password, PIN or one-time code, and
              anyone asking for payment to “activate” or “unlock” a Monarchis
              account should be treated as a red flag.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
