// Browser-local onboarding readiness checklist. This is preparation
// guidance only: it does not decide eligibility, verify identity,
// approve an account or promise that any service will be available.
// Nothing selected here is stored or sent anywhere, and the checklist
// never asks for a document, password, PIN, code or account number.

export const READINESS_DISCLAIMER =
  "This checklist helps you prepare only. It does not decide eligibility, verify your identity, approve an account or promise that any Monarchis service will be available to you. Your selections stay in your browser — they are not stored or sent anywhere. Do not enter or upload identity documents, passwords, PINs, one-time codes or account numbers on this page; it does not ask for them.";

export type ReadinessGroup = "account" | "identity" | "understanding";

export interface ReadinessItem {
  id: string;
  group: ReadinessGroup;
  label: string;
  detail: string;
  essential: boolean;
  nextStep: string;
}

export const READINESS_GROUPS: Array<{ id: ReadinessGroup; label: string }> = [
  { id: "account", label: "Account access" },
  { id: "identity", label: "Identity information" },
  { id: "understanding", label: "Understanding the demo" },
];

export const READINESS_ITEMS: ReadinessItem[] = [
  {
    id: "email-control",
    group: "account",
    label: "I have an email address only I control",
    detail:
      "Registration and account recovery depend on email you can still access. Do not use a shared inbox for a financial account.",
    essential: true,
    nextStep: "Secure an email address only you control before registering.",
  },
  {
    id: "unique-password",
    group: "account",
    label: "I can use a unique password I do not reuse elsewhere",
    detail:
      "A password manager can help. Monarchis will never ask you to share your password with support or anyone else.",
    essential: true,
    nextStep: "Prepare a unique password, ideally stored in a password manager.",
  },
  {
    id: "name-spelling",
    group: "identity",
    label: "I know the exact spelling of my legal name",
    detail:
      "Profile details should match your identity document spelling so review is not delayed by avoidable mismatches.",
    essential: true,
    nextStep: "Check the exact legal-name spelling on your identity document.",
  },
  {
    id: "country-residence",
    group: "identity",
    label: "I know my country and current residence details",
    detail:
      "Availability can depend on eligibility and jurisdiction. Preparing accurate details does not guarantee approval.",
    essential: true,
    nextStep: "Prepare accurate country and residence details.",
  },
  {
    id: "document-available",
    group: "identity",
    label: "I know which identity document I would use if asked",
    detail:
      "Keep it with you for now. Monarchis document upload is not configured yet, so do not send identity documents by email or chat.",
    essential: false,
    nextStep:
      "Identify the document you would use, but do not send it by email or chat.",
  },
  {
    id: "demo-boundary",
    group: "understanding",
    label: "I understand Monarchis is in demo and onboarding mode",
    detail:
      "No deposits are accepted, no money is held or moved, no live investment is offered and no return is promised.",
    essential: true,
    nextStep: "Read the service status page before registering.",
  },
  {
    id: "risk-terms",
    group: "understanding",
    label: "I have read the risk, privacy and terms information",
    detail:
      "Understanding limits before onboarding is part of making an informed decision, including what remains unavailable.",
    essential: false,
    nextStep: "Read the risk disclosures, privacy information and terms.",
  },
  {
    id: "official-channel",
    group: "understanding",
    label: "I know to use only official Monarchis channels",
    detail:
      "Anyone asking for payment to activate or unlock an account, or asking for a password, PIN or one-time code, is a red flag.",
    essential: true,
    nextStep: "Review the safety centre before trusting any message about Monarchis.",
  },
];

export type ReadinessLevel = "not-yet" | "almost" | "ready-to-register";

export interface ReadinessAssessment {
  selectedCount: number;
  totalCount: number;
  essentialSelected: number;
  essentialTotal: number;
  percent: number;
  level: ReadinessLevel;
  heading: string;
  summary: string;
  missingEssential: ReadinessItem[];
  missingHelpful: ReadinessItem[];
  nextSteps: string[];
}

export function assessReadiness(
  selectedIds: Iterable<string>,
): ReadinessAssessment {
  const known = new Map(READINESS_ITEMS.map((item) => [item.id, item]));
  const selected = new Set(
    [...selectedIds].filter((id) => known.has(id)),
  );
  const essential = READINESS_ITEMS.filter((item) => item.essential);
  const missingEssential = essential.filter((item) => !selected.has(item.id));
  const missingHelpful = READINESS_ITEMS.filter(
    (item) => !item.essential && !selected.has(item.id),
  );
  const selectedCount = selected.size;
  const totalCount = READINESS_ITEMS.length;
  const essentialSelected = essential.length - missingEssential.length;
  const percent = Math.round((selectedCount / totalCount) * 100);

  if (missingEssential.length === 0) {
    return {
      selectedCount,
      totalCount,
      essentialSelected,
      essentialTotal: essential.length,
      percent,
      level: "ready-to-register",
      heading: "Ready to register — approval is still not promised",
      summary:
        "You have ticked every essential preparation item. That only means you are prepared to start onboarding; it does not verify your identity, decide eligibility or approve an account or service.",
      missingEssential,
      missingHelpful,
      nextSteps: [
        "Register through the official client portal when you are ready.",
        ...missingHelpful.map((item) => item.nextStep),
        "Remember: document upload is not configured yet, so do not send identity documents by email or chat.",
      ],
    };
  }

  if (missingEssential.length <= 2) {
    return {
      selectedCount,
      totalCount,
      essentialSelected,
      essentialTotal: essential.length,
      percent,
      level: "almost",
      heading: "Almost ready — finish the essentials first",
      summary: `${missingEssential.length} essential item(s) remain. Completing them first reduces avoidable onboarding delays and account-access problems.`,
      missingEssential,
      missingHelpful,
      nextSteps: missingEssential.map((item) => item.nextStep),
    };
  }

  return {
    selectedCount,
    totalCount,
    essentialSelected,
    essentialTotal: essential.length,
    percent,
    level: "not-yet",
    heading: "Not yet — prepare before you register",
    summary: `${missingEssential.length} essential item(s) remain. There is no benefit in rushing registration before your account access, identity details and understanding of the demo are ready.`,
    missingEssential,
    missingHelpful,
    nextSteps: missingEssential.map((item) => item.nextStep),
  };
}
