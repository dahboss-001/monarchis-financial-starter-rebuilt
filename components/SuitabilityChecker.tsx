"use client";
import { useState } from "react";
import { SUITABILITY_QUESTIONS, evaluateSuitability, type SuitabilityQuestionId } from "@/lib/suitability";

export default function SuitabilityChecker() {
  const [answers, setAnswers] = useState<Partial<Record<SuitabilityQuestionId, string>>>({});
  const result = evaluateSuitability(answers);
  return (
    <section className="panel" aria-labelledby="suitability-heading">
      <h2 id="suitability-heading">Suitability self-check (education only)</h2>
      <p className="notice" role="note">{result.notice}</p>
      {SUITABILITY_QUESTIONS.map((q) => (
        <fieldset key={q.id} className="red-flags">
          <legend>{q.text}</legend>
          {q.options.map(([id, label]) => (
            <label key={id} className="red-flag">
              <input type="radio" name={q.id} value={id}
                checked={answers[q.id] === id}
                onChange={() => setAnswers((a) => ({ ...a, [q.id]: id }))} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      ))}
      <div aria-live="polite">
        {result.complete ? (
          <>
            <h3>Your educational band: {result.band.replace("-", " ")}</h3>
            <p>Score {result.score} of {result.maxScore}. This does not approve you to invest,
              recommend any product, or replace a partner suitability assessment.</p>
            <ul>{result.guidance.map((g) => <li key={g}>{g}</li>)}</ul>
          </>
        ) : <p>Answer every question to see your educational result. Nothing is stored or sent.</p>}
      </div>
    </section>
  );
}
