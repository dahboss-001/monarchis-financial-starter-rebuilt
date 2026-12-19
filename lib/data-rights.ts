// Data-rights centre. No verified privacy channel, data-protection lead,
// retention schedule or partner data map is configured, so no request can
// be submitted or fulfilled today. This rehearses the checks a real
// process would run and never asks for a name, email, ID or document.
export const DATA_RIGHT_TYPES = [
  ["access", "Access — a copy of my personal data"],
  ["correction", "Correction — fix inaccurate data"],
  ["erasure", "Erasure — delete my personal data"],
  ["portability", "Portability — export in a machine-readable format"],
  ["restriction", "Restriction — pause processing"],
  ["objection", "Objection — stop a specific use"],
  ["marketing-opt-out", "Marketing opt-out"],
] as const;
export type DataRightType = (typeof DATA_RIGHT_TYPES)[number][0];
export const DATA_RIGHT_ACKS = [
  ["identity", "I understand identity must be verified before data is released, corrected or deleted — and verification never means sending a password, PIN or one-time code."],
  ["retention", "I understand some records may have to be retained for legal, tax, AML or partner reasons even after an erasure request, with the reason explained."],
  ["partner", "I understand partner-held data (custody, payments, KYC provider) may need a separate request to that partner/provider."],
  ["no-submission", "I understand nothing is submitted today — no verified privacy channel is configured."],
] as const;
export type DataRightAckId = (typeof DATA_RIGHT_ACKS)[number][0];
export type YesNoUnsure = "yes" | "no" | "unsure";
export interface DataRightInput {
  type: DataRightType;
  identityVerified: YesNoUnsure;
  onBehalfOfAnother: YesNoUnsure;
  accountOpen: YesNoUnsure;
  legalHold: YesNoUnsure;
  partnerHoldsData: YesNoUnsure;
  acknowledgements: Partial<Record<DataRightAckId, boolean>>;
}
export const DATA_RIGHTS_NOTICE =
  "Preview only — no request is submitted, nothing is stored or sent, and no personal detail is asked for. Never email identity documents, passwords or one-time codes to exercise a data right; a genuine process verifies identity inside a secure account or verified channel.";
export function evaluateDataRight(input: DataRightInput) {
  const blockers: string[] = [
    "No verified privacy/data-rights channel is configured — there is nowhere safe to submit this request today.",
    "No retention schedule or partner data map has been legally cleared, so what can be released, corrected or erased cannot be promised.",
  ];
  const warnings: string[] = [];
  const missing = DATA_RIGHT_ACKS.filter(([id]) => !input.acknowledgements[id]);
  if (missing.length) blockers.push(`Acknowledgements incomplete (${missing.length} of ${DATA_RIGHT_ACKS.length} missing).`);
  if (!DATA_RIGHT_TYPES.some(([id]) => id === input.type)) blockers.push("Request type is not a recognised option.");
  if (input.identityVerified === "no") blockers.push("Identity not verified — personal data must not be released, corrected or deleted to an unverified requester.");
  else if (input.identityVerified === "unsure") warnings.push("Identity verification unsure — expect a secure verification step before any data is disclosed.");
  if (input.onBehalfOfAnother === "yes") warnings.push("Requesting for someone else requires their authority/consent to be evidenced; their data must not be released on your word alone.");
  if (input.type === "erasure" && input.accountOpen === "yes") warnings.push("Erasure with an open account: the account usually must close first, and financial/AML records may still be retained for a legally required period.");
  if (input.type === "erasure" && input.legalHold === "yes") warnings.push("Legal hold / dispute in progress: deletion can be refused or paused for records needed to establish or defend legal claims.");
  if (input.type === "access" || input.type === "portability") warnings.push("Access/portability covers your personal data, not other people's data, partner trade secrets, or security logic — expect redactions to be explained.");
  if (input.type === "correction") warnings.push("Correction changes inaccurate data; it does not rewrite accurate transaction history — a supplementary statement may be added instead.");
  if (input.type === "marketing-opt-out") warnings.push("Marketing opt-out stops marketing, not essential service, security or legally required messages.");
  if (input.partnerHoldsData === "yes") warnings.push("A partner/provider also holds data — Monarchis can only fulfil its own records and must tell you who else to contact.");
  else if (input.partnerHoldsData === "unsure") warnings.push("Unsure who holds the data — a real response must map Monarchis, partner and provider records before promising an outcome.");
  const label = DATA_RIGHT_TYPES.find(([id]) => id === input.type)?.[1] ?? input.type;
  return {
    status: "blocked" as const, blockers, warnings, notice: DATA_RIGHTS_NOTICE,
    summary: [
      `Data-rights rehearsal: ${label}.`,
      "Status: blocked — no verified channel, retention schedule or partner data map is configured.",
      "No name, email, ID number or document was asked for.",
      "No request was submitted and nothing was stored or sent.",
    ],
  };
}
