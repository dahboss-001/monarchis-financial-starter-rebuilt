"use client";
import { useState } from "react";
import {
  COMPLAINTS_CHANNEL_NOTICE,
  COMPLAINT_CATEGORIES,
  COMPLAINT_DRAFT_NOTICE,
  COMPLAINT_SECRET_WARNING,
  MAX_DESIRED_OUTCOME_LENGTH,
  MAX_REFERENCE_LENGTH,
  MAX_WHAT_HAPPENED_LENGTH,
  MAX_WHEN_LENGTH,
  buildComplaintDraft,
} from "@/lib/complaints";

export default function ComplaintDraft() {
  const [category, setCategory] = useState<string>(COMPLAINT_CATEGORIES[0].value);
  const [whatHappened, setWhatHappened] = useState("");
  const [when, setWhen] = useState("");
  const [desiredOutcome, setDesiredOutcome] = useState("");
  const [reference, setReference] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function generate() {
    setError("");
    setStatus("");
    try {
      setDraft(buildComplaintDraft({ category, whatHappened, when, desiredOutcome, reference }));
    } catch (e) {
      setDraft("");
      setError(e instanceof Error ? e.message : "Check the form and try again.");
    }
  }

  async function copyDraft() {
    setError("");
    setStatus("");
    if (!draft) {
      setError("Build the draft first, then copy it.");
      return;
    }
    try {
      await navigator.clipboard.writeText(draft);
      setStatus(
        "Draft copied. It has not been submitted — keep it safe, or paste it " +
          "into a support ticket if you are signed in.",
      );
    } catch {
      setError("Copying failed in this browser. Select the draft text and copy it manually.");
    }
  }

  return (
    <section className="panel" aria-labelledby="complaint-draft-heading">
      <h2 id="complaint-draft-heading">Draft your complaint</h2>
      <p className="notice">{COMPLAINTS_CHANNEL_NOTICE}</p>
      <p>{COMPLAINT_DRAFT_NOTICE}</p>
      <p className="notice">{COMPLAINT_SECRET_WARNING}</p>

      <label className="field">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {COMPLAINT_CATEGORIES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        What happened? (required)
        <textarea
          value={whatHappened}
          maxLength={MAX_WHAT_HAPPENED_LENGTH}
          rows={6}
          onChange={(e) => setWhatHappened(e.target.value)}
          placeholder="Facts only: what you did, what you saw, and what went wrong. No passwords, PINs, codes, or full card or ID numbers."
        />
      </label>
      <div className="field-grid">
        <label>
          When did it happen? (optional)
          <input
            value={when}
            maxLength={MAX_WHEN_LENGTH}
            onChange={(e) => setWhen(e.target.value)}
            placeholder="e.g. 18 December 2026, about 14:00"
          />
        </label>
        <label>
          Reference, if you have one (optional)
          <input
            value={reference}
            maxLength={MAX_REFERENCE_LENGTH}
            onChange={(e) => setReference(e.target.value)}
            placeholder="e.g. a support ticket number"
          />
        </label>
      </div>
      <label className="field">
        What would you like to happen? (optional)
        <textarea
          value={desiredOutcome}
          maxLength={MAX_DESIRED_OUTCOME_LENGTH}
          rows={3}
          onChange={(e) => setDesiredOutcome(e.target.value)}
          placeholder="e.g. an explanation, a correction, or help signing in"
        />
      </label>

      {error ? <p role="alert">{error}</p> : null}
      {status ? <p aria-live="polite">{status}</p> : null}
      <div className="cta-row">
        <button type="button" className="goldbtn" onClick={generate}>
          Build draft
        </button>
        <button type="button" className="outline" onClick={copyDraft}>
          Copy draft
        </button>
      </div>

      {draft ? (
        <label className="field">
          Your draft — not submitted, nothing sent or stored
          <textarea value={draft} rows={14} readOnly />
        </label>
      ) : null}
    </section>
  );
}
