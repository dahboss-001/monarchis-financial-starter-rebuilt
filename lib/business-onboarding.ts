// Business onboarding (KYB) centre. No KYB provider, partner acceptance
// rules or verified business account is configured, so no business can be
// onboarded today. Rehearses entity/UBO/control checks using status only —
// never a business name, registration number, director name or document.
export const BUSINESS_ENTITY_TYPES = [
  ["sole-trader", "Sole trader / business name"],
  ["limited-company", "Limited company"],
  ["partnership", "Partnership / LLP"],
  ["ngo-charity", "NGO / charity / trust"],
  ["other", "Other / not sure"],
] as const;
export type BusinessEntityType = (typeof BUSINESS_ENTITY_TYPES)[number][0];
export const BUSINESS_ACKS = [
  ["ubo", "I understand every person who owns or controls 25% or more (and anyone with significant control) must be identified and verified."],
  ["authority", "I understand only people authorised for the business may open or operate the account, and authority must be evidenced."],
  ["own-name", "I understand funding and withdrawals must use a bank account in the business's own name — third-party money is refused."],
  ["no-submission", "I understand nothing is submitted or approved today — no KYB provider or partner acceptance is configured."],
] as const;
export type BusinessAckId = (typeof BUSINESS_ACKS)[number][0];
export type YesNoUnsure = "yes" | "no" | "unsure";
export interface BusinessInput {
  entityType: BusinessEntityType;
  registered: YesNoUnsure;
  ubosIdentified: YesNoUnsure;
  directorsVerified: YesNoUnsure;
  ownNameBank: YesNoUnsure;
  taxStatusKnown: YesNoUnsure;
  highRiskActivity: YesNoUnsure;
  acknowledgements: Partial<Record<BusinessAckId, boolean>>;
}
export const BUSINESS_NOTICE =
  "Preview only — no business is onboarded, approved or submitted, and nothing is stored or sent. Never type a business name, registration number, director name, bank detail or document into this preview.";
export function evaluateBusinessOnboarding(input: BusinessInput) {
  const blockers: string[] = [
    "No KYB/identity provider is configured — entity, directors and beneficial owners cannot be verified today.",
    "No authorised partner has agreed business acceptance rules, so no business investment account can open.",
    "Country and product launch gates are closed (0 gates passed).",
  ];
  const warnings: string[] = [];
  const missing = BUSINESS_ACKS.filter(([id]) => !input.acknowledgements[id]);
  if (missing.length) blockers.push(`Acknowledgements incomplete (${missing.length} of ${BUSINESS_ACKS.length} missing).`);
  if (!BUSINESS_ENTITY_TYPES.some(([id]) => id === input.entityType)) blockers.push("Entity type is not a recognised option.");
  if (input.registered === "no" && input.entityType !== "sole-trader") blockers.push("Entity not registered — a company/partnership/NGO account requires a registered entity that can be verified in a registry.");
  else if (input.registered === "unsure") warnings.push("Registration status unsure — registry verification is a hard KYB step, not a formality.");
  if (input.ubosIdentified === "no") blockers.push("Beneficial owners not identified — owners/controllers at 25% or more must be identified; opaque ownership is refused.");
  else if (input.ubosIdentified === "unsure") warnings.push("Beneficial ownership unsure — layered or nominee ownership needs extra evidence and may be declined.");
  if (input.directorsVerified === "no") warnings.push("Directors/authorised people not verified — every operator needs individual identity verification and authority evidence.");
  if (input.ownNameBank === "no") blockers.push("No bank account in the business's own name — third-party funding/withdrawal is refused.");
  else if (input.ownNameBank === "unsure") warnings.push("Own-name bank account unsure — name matching is checked before any money moves.");
  if (input.taxStatusKnown === "no" || input.taxStatusKnown === "unsure") warnings.push("Tax status unknown — entity tax residency/self-certification will be required; this preview is not tax advice.");
  if (input.highRiskActivity === "yes") warnings.push("Higher-risk activity (e.g. money services, crypto, gambling, cash-intensive trade) needs enhanced due diligence and may be outside partner appetite.");
  if (input.entityType === "ngo-charity") warnings.push("NGO/charity/trust: trustees, governing document, purpose and source of donations need extra checks.");
  if (input.entityType === "sole-trader") warnings.push("Sole trader: the account is legally the individual — personal KYC, tax and liability consequences apply.");
  const label = BUSINESS_ENTITY_TYPES.find(([id]) => id === input.entityType)?.[1] ?? input.entityType;
  return {
    status: "blocked" as const, blockers, warnings, notice: BUSINESS_NOTICE,
    summary: [
      `Business onboarding rehearsal: ${label}.`,
      "Status: blocked — no KYB provider, partner acceptance or open launch gate.",
      "No business name, registration number, director name or bank detail was asked for.",
      "No application was submitted and nothing was stored or sent.",
    ],
  };
}
