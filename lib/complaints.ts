// Complaint draft builder. Monarchis is an honest demo: there is no
// verified complaints channel configured yet, so this only structures the
// user's own words into a draft they can copy. A draft is not a submission,
// nothing is sent, and nothing is stored.

export const COMPLAINTS_CHANNEL_NOTICE =
  "No verified complaints channel is configured yet. Monarchis is a demo " +
  "with no live accounts holding money, and there is currently no verified " +
  "complaints email, phone line or postal address to send a complaint to. " +
  "Signed-in demo clients can raise issues through support tickets in the " +
  "dashboard; this page only helps you draft the words.";

export const COMPLAINT_DRAFT_NOTICE =
  "This builds a draft in your browser only. The draft is not a submission: " +
  "nothing is sent to Monarchis or anyone else, and nothing is stored. " +
  "Copy it and keep it until a verified channel exists, or paste it into a " +
  "signed-in support ticket.";

export const COMPLAINT_SECRET_WARNING =
  "Never include a password, PIN, one-time code, full card number or full " +
  "ID number in a complaint or enquiry. Monarchis will never ask for them. " +
  "If anyone asks, treat it as a scam and do not share them.";

export const COMPLAINT_CATEGORIES = [
  { value: "account-access", label: "Account access or sign-in" },
  { value: "onboarding-verification", label: "Onboarding or verification" },
  { value: "support-service", label: "Support service" },
  { value: "product-information", label: "Product or pricing information" },
  { value: "privacy-data", label: "Privacy or my data" },
  { value: "accessibility", label: "Accessibility" },
  {
    value: "suspected-scam-or-impersonation",
    label: "Suspected scam or someone impersonating Monarchis",
  },
  { value: "other", label: "Something else" },
] as const;

export type ComplaintCategory = (typeof COMPLAINT_CATEGORIES)[number]["value"];

export const MAX_WHAT_HAPPENED_LENGTH = 2000;
export const MAX_WHEN_LENGTH = 120;
export const MAX_DESIRED_OUTCOME_LENGTH = 500;
export const MAX_REFERENCE_LENGTH = 80;

export type ComplaintDraftInput = {
  category: string;
  whatHappened: string;
  when?: string;
  desiredOutcome?: string;
  reference?: string;
};

function cappedText(
  name: string,
  value: string | undefined,
  max: number,
  { required = false } = {},
): string {
  const text = (value ?? "").trim();
  if (required && !text) {
    throw new Error(`${name} is required.`);
  }
  if (text.length > max) {
    throw new Error(`${name} must be ${max} characters or fewer.`);
  }
  return text;
}

// 13+ digits in a row (allowing spaces or dashes between groups) looks like
// a full card or ID number. Refuse to put it in a draft.
const LONG_DIGIT_SEQUENCE = /(?:\d[ -]?){12,}\d/;

function rejectSecrets(name: string, text: string): void {
  if (LONG_DIGIT_SEQUENCE.test(text)) {
    throw new Error(
      `${name} looks like it contains a full card or ID number. Remove it — ` +
        "never include a password, PIN, one-time code, full card number or " +
        "full ID number.",
    );
  }
}

/**
 * Structures a complaint into copyable plain text. Validates the category
 * against the allowlist and caps every field. The result is a draft only:
 * it is not sent or stored anywhere.
 */
export function buildComplaintDraft(input: ComplaintDraftInput): string {
  const category = COMPLAINT_CATEGORIES.find((c) => c.value === input.category);
  if (!category) {
    throw new Error("Choose a complaint category from the list.");
  }
  const whatHappened = cappedText("What happened", input.whatHappened, MAX_WHAT_HAPPENED_LENGTH, {
    required: true,
  });
  const when = cappedText("When it happened", input.when, MAX_WHEN_LENGTH);
  const desiredOutcome = cappedText(
    "Desired outcome",
    input.desiredOutcome,
    MAX_DESIRED_OUTCOME_LENGTH,
  );
  const reference = cappedText("Reference", input.reference, MAX_REFERENCE_LENGTH);
  rejectSecrets("What happened", whatHappened);
  rejectSecrets("When it happened", when);
  rejectSecrets("Desired outcome", desiredOutcome);
  rejectSecrets("Reference", reference);

  const out: string[] = [
    "COMPLAINT DRAFT — not submitted",
    "",
    `Category: ${category.label}`,
  ];
  if (reference) out.push(`Reference: ${reference}`);
  if (when) out.push(`When it happened: ${when}`);
  out.push("", "What happened:", whatHappened);
  if (desiredOutcome) {
    out.push("", "What I would like to happen:", desiredOutcome);
  }
  out.push(
    "",
    "Note: this draft was prepared with the Monarchis complaints page. " +
      "No verified complaints channel is configured yet, so preparing this " +
      "draft did not submit a complaint to Monarchis or anyone else.",
  );
  return out.join("\n");
}
