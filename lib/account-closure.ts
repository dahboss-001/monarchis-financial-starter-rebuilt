// Account closure & transfer-out centre. No verified account, authorised
// partner/custodian or transfer rail is configured, so no account can be
// closed and no holding or cash can be transferred today. This preview
// rehearses the checks a real exit process would run — open orders,
// recurring plans, pending settlement, cash balance, destination
// ownership, fractional holdings and tax wrappers — because leaving a
// platform safely matters as much as joining one, and exit friction is
// where customers get trapped. It never asks for an account number,
// destination account detail or password. Browser-local: nothing is
// stored or sent, and no closure or transfer instruction is created.
export const CLOSURE_MODES = [
  ["close-withdraw", "Close the account and withdraw everything as cash"],
  ["transfer-in-specie", "Transfer holdings to another provider without selling (in specie)"],
  ["transfer-cash", "Sell everything, then transfer the cash to another provider"],
  ["partial-transfer", "Transfer part of the account and keep the rest open"],
] as const;
export type ClosureMode = (typeof CLOSURE_MODES)[number][0];

export const CLOSURE_ACKNOWLEDGEMENTS = [
  ["irreversible", "I understand closing an account is usually irreversible, and reopening may mean a fresh application and new terms."],
  ["records", "I understand I should download statements and tax records before closing, because access afterwards is often limited or time-bound."],
  ["fees-unknown", "I understand exit, transfer, dealing and FX fees are not cleared or documented, so no fee or total-cost figure can be shown."],
  ["market-tax", "I understand selling to transfer means time out of the market and may trigger tax, and neither outcome can be predicted here."],
  ["no-submission", "I understand nothing is closed or transferred today — no account, partner or transfer rail is configured."],
] as const;
export type ClosureAckId = (typeof CLOSURE_ACKNOWLEDGEMENTS)[number][0];

export type YesNoUnsure = "yes" | "no" | "unsure";
export type ClosureInput = {
  mode: ClosureMode;
  hasOpenOrders: YesNoUnsure;
  hasRecurringPlan: YesNoUnsure;
  hasPendingSettlement: YesNoUnsure;
  cashBalance: "zero" | "positive" | "negative" | "unknown";
  destinationOwnName: YesNoUnsure;
  destinationSameCountry: YesNoUnsure;
  hasFractionalHoldings: YesNoUnsure;
  hasTaxWrapper: YesNoUnsure;
  isJointAccount: YesNoUnsure;
  acknowledgements: Partial<Record<ClosureAckId, boolean>>;
};
export type ClosureResult = {
  status: "blocked";
  blockers: string[]; warnings: string[];
  summary: string[]; notice: string;
};

export const CLOSURE_NOTICE =
  "Preview only — no account is closed, no holding or cash is transferred, and nothing is stored or sent. No verified account, authorised partner or transfer rail is configured. Never type an account number, destination account detail or password into this preview: a real exit process verifies the destination through the receiving provider. Anyone asking you to move money to a personal account to 'close' or 'release' funds is running a scam.";

export function evaluateClosure(input: ClosureInput): ClosureResult {
  const blockers: string[] = []; const warnings: string[] = [];

  blockers.push("No verified account or authorised partner/custodian is configured — there is no account to close and no holdings to transfer.");
  blockers.push("No transfer rail or receiving-provider process is configured — in-specie and cash transfers need both providers to agree and verify the destination.");
  blockers.push("Country and product launch gates are closed (0 gates passed), so no account could have been opened yet.");

  const missing = CLOSURE_ACKNOWLEDGEMENTS.filter(([id]) => !input.acknowledgements[id]);
  if (missing.length)
    blockers.push(`Acknowledgements incomplete (${missing.length} of ${CLOSURE_ACKNOWLEDGEMENTS.length} missing) — every acknowledgement must be confirmed before a real closure could be considered.`);

  if (!CLOSURE_MODES.some(([id]) => id === input.mode))
    blockers.push("Exit mode is not a recognised option.");

  if (input.cashBalance === "negative")
    blockers.push("Cash balance is negative — a debt or overdraft must be settled before an account can close or transfer out.");
  else if (input.cashBalance === "unknown")
    warnings.push("Cash balance unknown — the exact cash position, including pending fees or income, must be confirmed before any exit instruction.");
  else if (input.cashBalance === "positive" && input.mode === "transfer-in-specie")
    warnings.push("Cash is sitting in the account — cash usually cannot move in specie, so it would need a separate withdrawal or cash transfer.");

  if (input.hasOpenOrders === "yes")
    warnings.push("Open orders exist — they must be cancelled or allowed to fill first, or the transfer will be rejected or leave holdings behind.");
  else if (input.hasOpenOrders === "unsure")
    warnings.push("Open-order status unsure — unfilled orders are a common reason transfers fail, so this must be checked.");
  if (input.hasRecurringPlan === "yes")
    warnings.push("A recurring plan is active — its payment mandate must be cancelled, or money may keep arriving into a closing account.");
  else if (input.hasRecurringPlan === "unsure")
    warnings.push("Recurring-plan status unsure — an active mandate can keep collecting payments after you think you have left.");
  if (input.hasPendingSettlement === "yes")
    warnings.push("Settlement is pending — recent trades, dividends or corporate actions must settle before holdings can move.");
  else if (input.hasPendingSettlement === "unsure")
    warnings.push("Settlement status unsure — unsettled trades and pending income commonly delay transfers by days.");

  const isTransfer = input.mode !== "close-withdraw";
  if (isTransfer) {
    if (input.destinationOwnName === "no")
      blockers.push("Destination account is not in your own name — transfers to a third party are refused; the receiving account must be yours.");
    else if (input.destinationOwnName === "unsure")
      warnings.push("Destination ownership unsure — the receiving account name must match exactly, including joint-versus-single ownership.");
    if (input.destinationSameCountry === "no")
      warnings.push("Destination is in a different country — cross-border transfers add FX conversion, tax reporting and possible product restrictions.");
    else if (input.destinationSameCountry === "unsure")
      warnings.push("Destination country unsure — where the receiving account sits changes the transfer route and reporting.");
  }
  if (input.mode === "transfer-in-specie" && input.hasFractionalHoldings === "yes")
    warnings.push("Fractional holdings exist — fractions usually cannot transfer in specie and would be sold or left behind, which may trigger tax.");
  else if (input.mode === "transfer-in-specie" && input.hasFractionalHoldings === "unsure")
    warnings.push("Fractional-holding status unsure — whether any holding is fractional decides what can move without selling.");
  if (input.mode === "transfer-cash")
    warnings.push("Selling to transfer means time out of the market — prices can move against you between selling here and buying again there.");
  if (input.hasTaxWrapper === "yes")
    warnings.push("A tax wrapper is involved — closing or transferring incorrectly can lose the wrapper's tax treatment permanently; the receiving provider must accept it as a wrapper transfer.");
  else if (input.hasTaxWrapper === "unsure")
    warnings.push("Tax-wrapper status unsure — whether holdings sit inside a wrapper changes how they may be moved.");
  if (input.isJointAccount === "yes")
    warnings.push("Joint account — closure or transfer usually needs every holder's consent, and one holder acting alone can be refused or disputed.");
  else if (input.isJointAccount === "unsure")
    warnings.push("Joint-account status unsure — who owns the account decides whose consent an exit needs.");

  const uniqueBlockers = [...new Set(blockers)];
  const modeLabel = CLOSURE_MODES.find(([id]) => id === input.mode)?.[1] ?? input.mode;
  const summary = [
    `Closure preview: ${modeLabel}.`,
    "No account number, destination detail or password was asked for or recorded.",
    `Result: blocked (${uniqueBlockers.length} blockers). No account was closed and no transfer instruction was created.`,
  ];
  return { status: "blocked", blockers: uniqueBlockers, warnings, summary, notice: CLOSURE_NOTICE };
}
