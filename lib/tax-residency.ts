// Tax residency & reporting self-certification centre. No authorised
// partner, reporting regime registration, verified account or KYC
// provider is configured, so no self-certification can be accepted,
// validated or reported today. This preview rehearses the questions a
// real CRS/FATCA-style self-certification would ask — countries of tax
// residence, whether a tax identification number (TIN) exists for each,
// US-person indicators — without ever asking for the TIN itself, a
// passport number or any document. It is general information only, not
// tax advice: tax residence is a legal determination that depends on
// each country's rules, and Monarchis cannot make it for anyone.
// Browser-local: nothing is stored or sent.
export const TIN_STATUSES = [
  ["have", "I have a TIN for this country"],
  ["applied", "Applied for, not yet issued"],
  ["not-issued", "This country does not issue TINs to people like me"],
  ["not-required", "Not required to provide one"],
  ["unknown", "I don't know"],
] as const;
export type TinStatus = (typeof TIN_STATUSES)[number][0];

export const TAX_ACKNOWLEDGEMENTS = [
  ["truthful", "I understand a real self-certification must be truthful and complete, and false statements can carry penalties."],
  ["change-of-circumstances", "I understand I would have to update the certification promptly if my tax residence or circumstances change."],
  ["reporting", "I understand information may be reported to tax authorities and exchanged between countries under CRS/FATCA-style rules."],
  ["not-advice", "I understand this preview is not tax advice and does not determine where I am tax resident."],
  ["no-submission", "I understand nothing is submitted or accepted today — no partner or reporting registration is configured."],
] as const;
export type TaxAckId = (typeof TAX_ACKNOWLEDGEMENTS)[number][0];

export type TaxResidenceEntry = { country: string; tinStatus: TinStatus };
export type TaxResidencyInput = {
  residences: TaxResidenceEntry[];
  citizenships: string[];
  usPerson: "yes" | "no" | "unsure";
  bornInUs: "yes" | "no" | "unsure";
  acknowledgements: Partial<Record<TaxAckId, boolean>>;
};
export type TaxResidencyResult = {
  status: "blocked";
  blockers: string[]; warnings: string[];
  summary: string[]; notice: string;
};

export const TAX_NOTICE =
  "Preview only — no self-certification is submitted, accepted or reported, and nothing is stored or sent. No authorised partner, reporting registration or verified account is configured. Never type a tax identification number, passport number or document number into this preview: a real process would collect those through a verified provider, not a public page. This is general information, not tax advice.";
export const TAX_MAX_RESIDENCES = 4;

const code = (raw: string) => raw.trim().toUpperCase();
const validCode = (raw: string) => /^[A-Z]{2}$/.test(code(raw));

export function evaluateTaxResidency(input: TaxResidencyInput): TaxResidencyResult {
  const blockers: string[] = []; const warnings: string[] = [];

  blockers.push("No verified authorised partner or reporting registration is configured — there is no institution to accept or report a self-certification.");
  blockers.push("No verified account or KYC provider is configured — identity must be verified before any certification could be relied on.");
  blockers.push("Country and product launch gates are closed (0 gates passed), so onboarding cannot begin in any country yet.");

  const missing = TAX_ACKNOWLEDGEMENTS.filter(([id]) => !input.acknowledgements[id]);
  if (missing.length)
    blockers.push(`Acknowledgements incomplete (${missing.length} of ${TAX_ACKNOWLEDGEMENTS.length} missing) — every acknowledgement must be confirmed before a real certification could be considered.`);

  const residences = input.residences.filter((entry) => entry.country.trim() !== "");
  if (residences.length === 0)
    blockers.push("No country of tax residence listed — a real self-certification must name at least one, or explain why there is none.");
  if (residences.length > TAX_MAX_RESIDENCES)
    blockers.push(`More than ${TAX_MAX_RESIDENCES} countries of tax residence listed — a real process would need a manual review of each claim.`);
  const seen = new Set<string>();
  for (const entry of residences) {
    const country = code(entry.country);
    if (!validCode(entry.country)) {
      blockers.push(`"${entry.country.trim()}" is not a 2-letter country code such as NG, GB or US.`);
      continue;
    }
    if (seen.has(country)) blockers.push(`Country ${country} is listed more than once — each country of tax residence is certified once.`);
    seen.add(country);
    if (!TIN_STATUSES.some(([id]) => id === entry.tinStatus))
      blockers.push(`TIN status for ${country} is not a recognised option.`);
    else if (entry.tinStatus === "unknown")
      warnings.push(`TIN status for ${country} is unknown — a real certification would need the TIN or a documented reason it cannot be provided.`);
    else if (entry.tinStatus === "applied")
      warnings.push(`TIN for ${country} is applied for but not issued — a real account may be restricted until it is provided.`);
    else if (entry.tinStatus === "not-issued" || entry.tinStatus === "not-required")
      warnings.push(`No TIN for ${country} (${entry.tinStatus}) — the reason would be recorded and may be checked against that country's rules.`);
  }
  if (residences.length > 1)
    warnings.push("More than one country of tax residence — dual residence is possible, but each claim would be tested against local rules and any tax treaty; this preview cannot decide it.");

  const citizenships = input.citizenships.map(code).filter(Boolean);
  for (const country of citizenships)
    if (!validCode(country)) blockers.push(`Citizenship "${country}" is not a 2-letter country code such as NG, GB or US.`);
  if (citizenships.length === 0)
    warnings.push("No citizenship listed — citizenship is not the same as tax residence, but a real onboarding would record both.");
  const residenceCodes = new Set(residences.map((entry) => code(entry.country)));
  for (const country of citizenships)
    if (validCode(country) && !residenceCodes.has(country))
      warnings.push(`Citizen of ${country} but not tax resident there — possible, and exactly the kind of mismatch a real review would ask about.`);

  if (input.usPerson === "yes") {
    if (!residenceCodes.has("US"))
      warnings.push("US person indicated but US is not listed as a tax residence — US citizens and residents are generally taxed by the US wherever they live; specialist advice would be needed.");
    const usEntry = residences.find((entry) => code(entry.country) === "US");
    if (usEntry && usEntry.tinStatus !== "have")
      blockers.push("US person without a US TIN on record — FATCA-style reporting would require one (or a documented exception) before an account could proceed.");
  } else if (input.usPerson === "unsure") {
    warnings.push("US-person status unsure — this must be resolved before any real certification; guessing is not an option.");
  }
  if (input.bornInUs === "yes" && input.usPerson !== "yes")
    warnings.push("Born in the US but not indicating US-person status — US birthplace is a reporting indicator that a real review would need explained (for example with evidence of relinquishment).");
  if (input.bornInUs === "unsure")
    warnings.push("US birthplace unsure — a real certification would need this answered definitely.");

  const uniqueBlockers = [...new Set(blockers)];
  const list = [...residenceCodes].filter(validCode).join(", ") || "none listed";
  const summary = [
    `Tax residency preview: residence ${list}; citizenship ${citizenships.filter(validCode).join(", ") || "none listed"}; US person: ${input.usPerson}.`,
    "No TIN, passport or document number was asked for or recorded.",
    `Result: blocked (${uniqueBlockers.length} blockers). No self-certification was submitted, accepted or reported.`,
  ];
  return { status: "blocked", blockers: uniqueBlockers, warnings, summary, notice: TAX_NOTICE };
}
