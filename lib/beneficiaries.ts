// Beneficiaries, joint holders & authorised-persons centre. No verified
// account, authorised partner/custodian, KYC provider or legal review is
// configured, so no beneficiary nomination, joint holding, power of
// attorney or authorised-person mandate can be recorded, accepted or
// relied on today. This preview rehearses the checks a real process
// would run — who is named, in what role, with what share, and what
// evidence would be required — using roles and percentages only. It
// never asks for a person's full legal name, date of birth, ID number
// or contact details. It is general information, not legal or estate
// advice: whether a nomination is even effective depends on the
// partner's terms and local succession law, and a will may override or
// be overridden by account terms. Browser-local: nothing stored/sent.
export const PERSON_ROLES = [
  ["beneficiary", "Beneficiary (receives on death, no access while you live)"],
  ["joint-holder", "Joint holder (co-owner, may access the account)"],
  ["authorised-person", "Authorised person (may give instructions for you)"],
  ["attorney", "Attorney under a power of attorney"],
  ["trusted-contact", "Trusted contact (can be contacted, no access)"],
] as const;
export type PersonRole = (typeof PERSON_ROLES)[number][0];

export const BENEFICIARY_ACKNOWLEDGEMENTS = [
  ["no-access", "I understand naming a beneficiary gives them no access while I am alive, and a joint holder or authorised person is a different, riskier arrangement."],
  ["will-interaction", "I understand a nomination may interact with my will and local succession law, and this preview is not legal or estate advice."],
  ["evidence", "I understand a real process would verify each person's identity and, for attorneys, the legal document itself before relying on it."],
  ["revocable", "I understand nominations and mandates must be reviewable and revocable, and stale nominations cause real disputes."],
  ["no-submission", "I understand nothing is recorded or accepted today — no account, partner or KYC provider is configured."],
] as const;
export type BeneficiaryAckId = (typeof BENEFICIARY_ACKNOWLEDGEMENTS)[number][0];

export type PersonEntry = {
  role: PersonRole;
  relationship: string; // e.g. spouse, child, sibling, other — not a name
  sharePercent: number | null; // beneficiaries / joint holders only
  isMinor: "yes" | "no" | "unsure";
  evidenceReady: "yes" | "no" | "unsure";
};
export type BeneficiariesInput = {
  people: PersonEntry[];
  hasWill: "yes" | "no" | "unsure";
  acknowledgements: Partial<Record<BeneficiaryAckId, boolean>>;
};
export type BeneficiariesResult = {
  status: "blocked";
  blockers: string[]; warnings: string[];
  summary: string[]; notice: string;
};

export const BENEFICIARIES_NOTICE =
  "Preview only — no nomination, joint holding or mandate is recorded, accepted or relied on, and nothing is stored or sent. No verified account, authorised partner or KYC provider is configured. Never type another person's full legal name, date of birth, ID number or contact details into this preview: a real process collects those through a verified provider. This is general information, not legal or estate advice.";
export const BENEFICIARIES_MAX_PEOPLE = 6;

export function evaluateBeneficiaries(input: BeneficiariesInput): BeneficiariesResult {
  const blockers: string[] = []; const warnings: string[] = [];

  blockers.push("No verified account or authorised partner/custodian is configured — there is no account for a nomination or mandate to attach to.");
  blockers.push("No KYC provider or legal review is configured — each person's identity, and any power-of-attorney document, must be verified before it could be relied on.");
  blockers.push("Country and product launch gates are closed (0 gates passed), so onboarding cannot begin in any country yet.");

  const missing = BENEFICIARY_ACKNOWLEDGEMENTS.filter(([id]) => !input.acknowledgements[id]);
  if (missing.length)
    blockers.push(`Acknowledgements incomplete (${missing.length} of ${BENEFICIARY_ACKNOWLEDGEMENTS.length} missing) — every acknowledgement must be confirmed before a real nomination could be considered.`);

  const people = input.people.filter((p) => p.relationship.trim() !== "");
  if (people.length === 0)
    warnings.push("No one named — without a nomination or will, local intestacy rules would decide who inherits, which may not match your wishes.");
  if (people.length > BENEFICIARIES_MAX_PEOPLE)
    blockers.push(`More than ${BENEFICIARIES_MAX_PEOPLE} people listed — a real process would need a manual review of each role and share.`);

  let beneficiaryShare = 0; let shareCount = 0;
  for (const person of people) {
    const who = person.relationship.trim();
    if (!PERSON_ROLES.some(([id]) => id === person.role)) {
      blockers.push(`Role for "${who}" is not a recognised option.`);
      continue;
    }
    if (person.sharePercent !== null) {
      if (!Number.isFinite(person.sharePercent) || person.sharePercent < 0 || person.sharePercent > 100)
        blockers.push(`Share for "${who}" must be between 0 and 100 percent.`);
      else if (person.role === "beneficiary") { beneficiaryShare += person.sharePercent; shareCount++; }
      else if (person.role === "trusted-contact" || person.role === "authorised-person" || person.role === "attorney")
        warnings.push(`A share was entered for "${who}" (${person.role}) — that role carries no ownership share; a percentage there usually means the role was chosen by mistake.`);
    } else if (person.role === "beneficiary") {
      warnings.push(`Beneficiary "${who}" has no share percentage — a real nomination must state how the account is divided.`);
    }
    if (person.isMinor === "yes")
      warnings.push(`"${who}" is a minor — a minor usually cannot hold or control investments directly; a guardian, trust or delayed-access arrangement and legal advice would be needed.`);
    else if (person.isMinor === "unsure")
      warnings.push(`Age of "${who}" unsure — whether they are a minor changes what arrangement is lawful, so this must be resolved.`);
    if (person.evidenceReady !== "yes")
      warnings.push(`Evidence for "${who}" is not confirmed ready — identity documents${person.role === "attorney" ? " and the power-of-attorney document itself" : ""} would be required before anything took effect.`);
    if (person.role === "joint-holder")
      warnings.push(`Joint holder "${who}" would co-own the account and may be able to withdraw from it — joint holding is not a safe substitute for a beneficiary nomination.`);
    if (person.role === "authorised-person" || person.role === "attorney")
      warnings.push(`"${who}" (${person.role}) could give instructions on the account — mandates like this are a common fraud and family-dispute route, so limits, expiry and revocation would be essential.`);
  }
  if (shareCount > 0 && beneficiaryShare !== 100)
    blockers.push(`Beneficiary shares total ${beneficiaryShare}%, not 100% — a real nomination must divide the whole account with nothing left ambiguous.`);

  if (input.hasWill === "no")
    warnings.push("No will indicated — a nomination alone may not cover everything you own; a will is the usual foundation, with nominations aligned to it.");
  else if (input.hasWill === "unsure")
    warnings.push("Will status unsure — whether a valid, current will exists changes how any nomination would operate, so this must be resolved.");

  const uniqueBlockers = [...new Set(blockers)];
  const roles = people.map((p) => p.role).join(", ") || "none named";
  const summary = [
    `Beneficiaries preview: ${people.length} person(s) rehearsed (${roles}); beneficiary shares total ${beneficiaryShare}%.`,
    "No name, date of birth, ID number or contact detail was asked for or recorded.",
    `Result: blocked (${uniqueBlockers.length} blockers). No nomination, joint holding or mandate was recorded or accepted.`,
  ];
  return { status: "blocked", blockers: uniqueBlockers, warnings, summary, notice: BENEFICIARIES_NOTICE };
}
