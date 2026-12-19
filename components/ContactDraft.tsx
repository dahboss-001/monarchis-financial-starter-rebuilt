"use client";
import { useState } from "react";
import { COMPLAINT_SECRET_WARNING } from "@/lib/complaints";

// Enquiry types are an allowlist: the draft can only carry one of these
// labels, never free-text typed into a category field.
export const CONTACT_ENQUIRY_TYPES = [
  { value: "general", label: "General enquiry" },
  { value: "account-access", label: "Account access or sign-in" },
  { value: "onboarding", label: "Onboarding or verification" },
  { value: "support", label: "Support with the demo" },
  { value: "product-information", label: "Product or pricing information" },
  { value: "privacy", label: "Privacy or my data" },
  { value: "accessibility", label: "Accessibility" },
  {
    value: "suspected-scam-or-impersonation",
    label: "Suspected scam or someone impersonating Monarchis",
  },
  { value: "other", label: "Something else" },
] as const;

const MAX_NAME_LENGTH = 120;
const MAX_SUBJECT_LENGTH = 140;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_REFERENCE_LENGTH = 80;

// 13+ digits in a row (allowing spaces or dashes) looks like a full card or
// ID number; refuse to put it in a draft.
const LONG_DIGIT_SEQUENCE = /(?:\d[ -]?){12,}\d/;

function capped(name: string, value: string, max: number, required = false): string {
  const text = value.trim();
  if (required && !text) throw new Error(`${name} is required.`);
  if (text.length > max) throw new Error(`${name} must be ${max} characters or fewer.`);
  if (LONG_DIGIT_SEQUENCE.test(text)) {
    throw new Error(
      `${name} looks like it contains a full card or ID number. Remove it — ` +
        "never include a password, PIN, one-time code, full card number or full ID number.",
    );
  }
  return text;
}

export default function ContactDraft() {
  const [enquiryType, setEnquiryType] = useState<string>(CONTACT_ENQUIRY_TYPES[0].value);
  const [name, setName] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");

  function generate() {
    setError("");
    setStatus("");
    try {
      const type = CONTACT_ENQUIRY_TYPES.find((option) => option.value === enquiryType);
      if (!type) throw new Error("Choose an enquiry type from the list.");
      const cleanName = capped("Your name", name, MAX_NAME_LENGTH);
      const cleanSubject = capped("Subject", subject, MAX_SUBJECT_LENGTH);
      const cleanMessage = capped("Message", message, MAX_MESSAGE_LENGTH, true);
      const cleanReference = capped("Reference", reference, MAX_REFERENCE_LENGTH);
      const out = [
        "CONTACT ENQUIRY DRAFT — not sent",
        "",
        `Enquiry type: ${type.label}`,
      ];
      if (cleanSubject) out.push(`Subject: ${cleanSubject}`);
      if (cleanName) out.push(`From: ${cleanName}`);
      if (cleanReference) out.push(`Reference: ${cleanReference}`);
      out.push("", cleanMessage);
      out.push(
        "",
        "Note: this draft was prepared on the Monarchis contact page. " +
          "Monarchis has no verified public contact email or channel yet, " +
          "so preparing this draft did not send anything to Monarchis.",
      );
      setDraft(out.join("\n"));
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
        "Draft copied. It has not been sent — there is no verified Monarchis " +
          "channel to send it to yet. Signed-in clients can paste it into a " +
          "support ticket instead.",
      );
    } catch {
      setError("Copying failed in this browser. Select the draft text and copy it manually.");
    }
  }

  return (
    <section className="panel" aria-labelledby="contact-draft-heading">
      <h2 id="contact-draft-heading">Draft your enquiry</h2>
      <p className="notice">
        There is no verified Monarchis email address or contact channel yet,
        so a draft made here cannot be sent from this page. Nothing you type
        is sent or stored; the builder only turns your words into text you
        can copy and keep. Signed-in clients should use support tickets in
        the dashboard instead.
      </p>
      <p className="notice">{COMPLAINT_SECRET_WARNING}</p>

      <label className="field">
        Enquiry type
        <select value={enquiryType} onChange={(e) => setEnquiryType(e.target.value)}>
          {CONTACT_ENQUIRY_TYPES.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
      <div className="field-grid">
        <label>
          Your name (optional)
          <input
            value={name}
            maxLength={MAX_NAME_LENGTH}
            onChange={(e) => setName(e.target.value)}
            placeholder="How should we address you?"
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
        Subject (optional)
        <input
          value={subject}
          maxLength={MAX_SUBJECT_LENGTH}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="One line summary"
        />
      </label>
      <label className="field">
        Message (required)
        <textarea
          value={message}
          maxLength={MAX_MESSAGE_LENGTH}
          rows={6}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="What do you need? No passwords, PINs, codes, or full card or ID numbers."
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
          Your draft — not sent, nothing stored
          <textarea value={draft} rows={14} readOnly />
        </label>
      ) : null}
    </section>
  );
}
