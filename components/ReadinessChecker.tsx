"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  READINESS_DISCLAIMER,
  READINESS_GROUPS,
  READINESS_ITEMS,
  assessReadiness,
} from "@/lib/readiness";

export default function ReadinessChecker() {
  const [selected, setSelected] = useState<string[]>([]);
  const assessment = useMemo(() => assessReadiness(selected), [selected]);

  function toggle(id: string, checked: boolean) {
    setSelected((current) =>
      checked
        ? [...new Set([...current, id])]
        : current.filter((item) => item !== id),
    );
  }

  return (
    <>
      <p className="notice">{READINESS_DISCLAIMER}</p>
      <div className="safety-grid">
        <section className="panel" aria-labelledby="readiness-heading">
          <h2 id="readiness-heading">Tick what is already true</h2>
          <p>
            Be honest rather than optimistic. This checklist is here to stop
            avoidable delays — not to judge you, approve you or collect your
            documents.
          </p>
          {READINESS_GROUPS.map((group) => (
            <fieldset className="red-flags" key={group.id}>
              <legend className="readiness-legend">{group.label}</legend>
              {READINESS_ITEMS.filter((item) => item.group === group.id).map(
                (item) => (
                  <label className="red-flag" key={item.id}>
                    <input
                      type="checkbox"
                      checked={selected.includes(item.id)}
                      onChange={(event) => toggle(item.id, event.target.checked)}
                    />
                    <span>
                      <strong>{item.label}</strong>
                      <span className="status-pill">
                        {item.essential ? " essential" : " helpful"}
                      </span>
                      <small>{item.detail}</small>
                    </span>
                  </label>
                ),
              )}
            </fieldset>
          ))}
          <button type="button" className="outline" onClick={() => setSelected([])}>
            Clear all ticks
          </button>
        </section>

        <section className="panel safety-result" aria-labelledby="readiness-result-heading">
          <div aria-live="polite">
            <p className="muted">
              {assessment.selectedCount} of {assessment.totalCount} items ticked
              ({assessment.percent}%). Essentials: {assessment.essentialSelected}{" "}
              of {assessment.essentialTotal}.
            </p>
            <progress
              value={assessment.selectedCount}
              max={assessment.totalCount}
              aria-label={`${assessment.selectedCount} of ${assessment.totalCount} readiness items ticked`}
            />
            <h2 id="readiness-result-heading">{assessment.heading}</h2>
            <p>{assessment.summary}</p>
            <h3>Your next steps</h3>
            <ul>
              {assessment.nextSteps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ul>
          </div>

          <div className="calc-result">
            <h3>Useful official pages</h3>
            <ul>
              <li>
                <Link href="/status">Check what is actually available</Link>
              </li>
              <li>
                <Link href="/guides/prepare-for-verification">
                  Read the verification preparation guide
                </Link>
              </li>
              <li>
                <Link href="/safety">Review the safety centre</Link>
              </li>
              <li>
                <Link href="/risk">Read the risk disclosures</Link>
              </li>
            </ul>
            {assessment.level === "ready-to-register" ? (
              <p>
                <Link className="outline" href="/auth">
                  Open the official client portal
                </Link>
              </p>
            ) : (
              <p>
                The portal link appears here once every essential item is
                ticked. You can still read the guides and service status first.
              </p>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
