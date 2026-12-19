// Funding & withdrawal instruction centre. A preview can never become a
// money-movement instruction today: no authorised partner, payment rail,
// verified client account or sanctions screening is configured. The checks
// here are the real guards a launch would run — own-name accounts only,
// source-of-funds declaration, partner-direct settlement, fee/FX disclosure
// and withdrawal-to-source rules — evaluated fail-closed, in the browser,
// storing and sending nothing. Monarchis publishes no bank account details
// and never holds customer funds; anyone asking you to send money to a
// personal or Monarchis account is a scam red flag.
import type { KycStatus } from "./platform.ts";

export const FUNDING_ACKNOWLEDGEMENTS = [
  ["own-name", "The bank/payment account is in my own legal name — not a third party, agent or relative."],
  ["source-of-funds", "I can evidence the source of these funds if the partner asks."],
  ["partner-direct", "I understand money would move directly between my account and the authorised partner/processor, never through Monarchis."],
  ["fees-unknown", "I understand fees, FX rates, limits and settlement times are not cleared yet, so no total or arrival time can be shown today."],
  ["no-guarantee", "I understand funding an account does not guarantee any investment return."],
] as const;
export type FundingAckId = (typeof FUNDING_ACKNOWLEDGEMENTS)[number][0];

export type MoneyDirection = "fund" | "withdraw";
export type MoneyMethod = "bank-transfer" | "card" | "crypto-transfer" | "cash" | "third-party";

export type MoneyInput = {
  direction: MoneyDirection; method: MoneyMethod;
  amount: string; currency: string; accountCurrency?: string;
  country: string; kycStatus: KycStatus;
  acknowledgements: Partial<Record<FundingAckId, boolean>>;
  verifiedBalance?: string;
};

export type MoneyResult = {
  status: "blocked";
  direction: MoneyDirection; method: MoneyMethod;
  amount: string; currency: string;
  blockers: string[]; warnings: string[];
  fees: string; settlement: string; destination: string;
  summary: string[]; notice: string;
};

export const MONEY_NOTICE =
  "Preview only — this is not a payment instruction, no money moves and nothing is stored or sent. Every instruction is blocked today because no authorised partner or payment rail is configured. Monarchis publishes no account details and never holds customer funds: never send money to a personal account or to anyone claiming to collect for Monarchis.";

// Preview guardrail only — not a partner limit. Larger amounts would need
// documented partner limits, enhanced due diligence and source-of-funds
// evidence before any instruction could be accepted.
export const MONEY_PREVIEW_CAP = 10_000_000;
export const MONEY_LARGE_AMOUNT = 1_000_000;

function parseAmount(raw: string | undefined): number | null {
  if (!raw || !/^\d+(\.\d{1,2})?$/.test(raw.trim())) return null;
  const value = Number(raw);
  return Number.isFinite(value) ? value : null;
}

/** Method rules that would apply at launch, regardless of partner. */
export function methodStatus(method: MoneyMethod, direction: MoneyDirection) {
  const blockers: string[] = []; const warnings: string[] = [];
  if (method === "cash")
    blockers.push("Cash funding/withdrawal is never accepted — no cash, agents or hand-delivered money.");
  if (method === "third-party")
    blockers.push("Third-party payments are refused: the account must be in your own legal name.");
  if (method === "card" && direction === "withdraw")
    blockers.push("Withdrawals do not go to cards in this model — only to a verified own-name bank account, normally the original funding source.");
  if (method === "card" && direction === "fund")
    warnings.push("Card funding, if a partner ever offers it, can carry higher fees and may be treated as a cash advance by your card issuer — check before use.");
  if (method === "crypto-transfer")
    warnings.push("Crypto transfers are usually irreversible and wallet screening would apply; a wrong network/address can lose funds permanently.");
  return { blockers, warnings };
}

export function evaluateMoneyMovement(input: MoneyInput): MoneyResult {
  const blockers: string[] = []; const warnings: string[] = [];
  const currency = input.currency.trim().toUpperCase();
  const accountCurrency = (input.accountCurrency ?? "").trim().toUpperCase();
  const amount = parseAmount(input.amount);

  // Platform-level blockers: true today for every instruction.
  blockers.push("No verified authorised partner or payment rail is configured — there is nowhere legitimate to send this money.");
  blockers.push("No verified client account exists with a partner, so no funding or withdrawal instruction can be accepted.");
  blockers.push("Sanctions/PEP and transaction screening are not configured.");
  blockers.push("Fees, FX, limits and settlement times are not cleared — no total cost or arrival time can be shown.");

  if (!/^[A-Z]{3}$/.test(currency)) blockers.push("Currency must be a 3-letter code such as NGN, USD or GBP.");
  if (!/^[A-Za-z]{2}$/.test(input.country.trim()))
    blockers.push("Country of residence must be a 2-letter code so eligibility can be checked.");
  if (amount === null || amount <= 0) blockers.push("Enter a valid amount greater than zero.");
  else {
    if (amount > MONEY_PREVIEW_CAP)
      blockers.push("Amount is above the preview guardrail; partner limits and enhanced due diligence are not documented yet.");
    else if (amount >= MONEY_LARGE_AMOUNT)
      warnings.push("Large amount: a partner would normally require source-of-funds/source-of-wealth evidence and may apply enhanced checks.");
  }
  if (input.kycStatus !== "approved")
    blockers.push("Identity verification is not approved — money movement requires completed KYC/AML checks with the partner.");

  const method = methodStatus(input.method, input.direction);
  blockers.push(...method.blockers); warnings.push(...method.warnings);

  for (const [id, label] of FUNDING_ACKNOWLEDGEMENTS)
    if (!input.acknowledgements[id]) blockers.push(`Acknowledgement missing: ${label}`);

  if (accountCurrency && /^[A-Z]{3}$/.test(accountCurrency) && currency !== accountCurrency)
    warnings.push(`Currency mismatch (${currency} vs account ${accountCurrency}): conversion would apply at a partner FX rate that is not cleared or shown today.`);

  if (input.direction === "withdraw") {
    const balance = parseAmount(input.verifiedBalance);
    if (!balance || balance <= 0)
      blockers.push("No verified balance with an authorised partner — there is nothing to withdraw.");
    else if (amount !== null && amount > balance)
      blockers.push("Withdrawal amount is more than your stated verified balance.");
    warnings.push("Withdrawals normally return only to the verified own-name account that funded the account, after partner checks; timing is not guaranteed.");
  }

  const uniqueBlockers = [...new Set(blockers)];
  const summary = [
    `${input.direction === "fund" ? "Funding" : "Withdrawal"} preview: ${input.amount || "—"} ${currency || "—"} by ${input.method.replace(/-/g, " ")}.`,
    "Destination: authorised partner/processor only, direct from/to your own-name account. Monarchis publishes no account details and holds nothing.",
    "Fees/FX/limits/settlement: not cleared — no total cost or arrival time can be shown.",
    `Result: blocked (${uniqueBlockers.length} blockers). No instruction was sent and no money moved.`,
  ];
  return {
    status: "blocked", direction: input.direction, method: input.method,
    amount: input.amount, currency,
    blockers: uniqueBlockers, warnings: [...new Set(warnings)],
    fees: "Not cleared — partner/processor fees and FX are not documented yet, so no fee, rate or total figure is shown.",
    settlement: "Not cleared — no settlement time is promised. Anyone guaranteeing instant credit for a fee is a red flag.",
    destination: "Authorised partner/processor only, own-name account to own-name account. Never a personal account, agent or Monarchis account.",
    summary, notice: MONEY_NOTICE,
  };
}
