// Corporate actions & income centre. No verified account, holdings record
// or authorised partner/custodian is configured, so no dividend can be
// paid, no election recorded and no vote cast today. This preview
// rehearses the checks a real corporate-actions process would run —
// record-date entitlement, election deadline, default option, fractional
// entitlements, withholding tax, currency and funding for rights issues —
// because missed deadlines and silent defaults are where investors lose
// entitlements without ever being told. It never asks for a company name,
// ticker, account number or password, and invents no dividend amount,
// price, tax rate or payment date. Browser-local: nothing is stored or
// sent, and no election or instruction is created.
export const CORPORATE_ACTION_EVENTS = [
  ["cash-dividend", "Cash dividend or interest payment"],
  ["dividend-election", "Dividend with a choice (cash or reinvest / scrip)"],
  ["rights-issue", "Rights issue (option to buy more shares)"],
  ["tender-offer", "Tender / buyback offer"],
  ["merger-election", "Merger or takeover election (cash, shares or mix)"],
  ["shareholder-vote", "Shareholder vote / proxy instruction"],
  ["split", "Share split or reverse split (consolidation)"],
  ["return-of-capital", "Return of capital"],
] as const;
export type CorporateActionEvent = (typeof CORPORATE_ACTION_EVENTS)[number][0];

export const CORPORATE_ACTION_ELECTIONS = [
  ["default", "Take the default option / no election"],
  ["cash", "Elect cash"],
  ["reinvest", "Elect reinvestment / shares (scrip)"],
  ["subscribe", "Subscribe / take up the offer in full"],
  ["sell-rights", "Sell the rights / entitlement instead"],
  ["tender", "Tender holdings into the offer"],
  ["vote-for", "Vote for"],
  ["vote-against", "Vote against"],
  ["abstain", "Abstain"],
] as const;
export type CorporateActionElection = (typeof CORPORATE_ACTION_ELECTIONS)[number][0];

// Which elections make sense for each event. Anything else is refused in
// the rehearsal rather than silently accepted, mirroring a real election
// form that only offers valid options.
const VALID_ELECTIONS: Record<CorporateActionEvent, CorporateActionElection[]> = {
  "cash-dividend": ["default", "cash"],
  "dividend-election": ["default", "cash", "reinvest"],
  "rights-issue": ["default", "subscribe", "sell-rights"],
  "tender-offer": ["default", "tender"],
  "merger-election": ["default", "cash", "reinvest"],
  "shareholder-vote": ["default", "vote-for", "vote-against", "abstain"],
  split: ["default"],
  "return-of-capital": ["default", "cash"],
};

export const CORPORATE_ACTION_ACKNOWLEDGEMENTS = [
  ["deadline", "I understand elections have a hard deadline set by the issuer/custodian, and a late instruction is normally rejected with the default option applied."],
  ["default", "I understand doing nothing is itself a choice — the issuer's default option applies, and it may not be the one I would have picked."],
  ["tax-unknown", "I understand withholding tax, tax treatment and any fees are not cleared or documented, so no net amount or tax figure can be shown."],
  ["no-advice", "I understand this preview is general information, not investment or tax advice, and it does not recommend any election."],
  ["no-submission", "I understand nothing is elected, paid or voted today — no account, holdings or partner/custodian is configured."],
] as const;
export type CorporateActionAckId = (typeof CORPORATE_ACTION_ACKNOWLEDGEMENTS)[number][0];

export type YesNoUnsure = "yes" | "no" | "unsure";
export type CorporateActionInput = {
  event: CorporateActionEvent;
  election: CorporateActionElection;
  heldOnRecordDate: YesNoUnsure;
  deadline: "future" | "passed" | "unknown";
  hasFractionalHoldings: YesNoUnsure;
  incomeCurrency: "same" | "different" | "unknown";
  hasTaxWrapper: YesNoUnsure;
  cashAvailable: YesNoUnsure;
  acknowledgements: Partial<Record<CorporateActionAckId, boolean>>;
};
export type CorporateActionResult = {
  status: "blocked";
  blockers: string[]; warnings: string[];
  summary: string[]; notice: string;
};

export const CORPORATE_ACTION_NOTICE =
  "Preview only — no dividend is paid, no election is recorded, no vote is cast, and nothing is stored or sent. No verified account, holdings record or authorised partner/custodian is configured. Never type a company name, ticker, account number or password into this preview, and never pay a fee to 'claim' a dividend, rights entitlement or airdrop: genuine corporate actions never ask for an upfront payment to release what you already own.";

export function evaluateCorporateAction(input: CorporateActionInput): CorporateActionResult {
  const blockers: string[] = []; const warnings: string[] = [];

  blockers.push("No verified account or holdings record is configured — there are no holdings to attach a dividend, election or vote to.");
  blockers.push("No authorised partner/custodian corporate-actions feed is configured — entitlement, deadlines and payment all come from the custodian of record, not from Monarchis.");
  blockers.push("Country and product launch gates are closed (0 gates passed), so no holding could have been bought yet.");

  const missing = CORPORATE_ACTION_ACKNOWLEDGEMENTS.filter(([id]) => !input.acknowledgements[id]);
  if (missing.length)
    blockers.push(`Acknowledgements incomplete (${missing.length} of ${CORPORATE_ACTION_ACKNOWLEDGEMENTS.length} missing) — every acknowledgement must be confirmed before a real election could be considered.`);

  const eventKnown = CORPORATE_ACTION_EVENTS.some(([id]) => id === input.event);
  if (!eventKnown)
    blockers.push("Corporate action type is not a recognised option.");
  else if (!VALID_ELECTIONS[input.event].includes(input.election))
    blockers.push("That election is not offered for this type of corporate action — a real election form would refuse it rather than guess.");

  if (input.heldOnRecordDate === "no")
    blockers.push("Not held on the record date — entitlement is fixed by who held the asset on that date, so buying afterwards does not create a dividend, rights or voting entitlement.");
  else if (input.heldOnRecordDate === "unsure")
    warnings.push("Record-date holding unsure — entitlement depends on the holding at the record date (and ex-date), not on what is held today, so this must be confirmed from the custodian record.");

  const needsElection = input.election !== "default";
  if (input.deadline === "passed" && needsElection)
    blockers.push("Election deadline has passed — a late instruction is normally rejected and the issuer's default option applies instead.");
  else if (input.deadline === "passed")
    warnings.push("Deadline has passed — the default option will already have been applied; check the custodian record rather than assuming the outcome.");
  else if (input.deadline === "unknown")
    warnings.push("Deadline unknown — custodian deadlines are earlier than issuer deadlines, so the real cut-off must be confirmed before relying on any election.");
  if (input.election === "default" && input.event !== "split")
    warnings.push("Default option selected — doing nothing applies the issuer's default, which for dividends is often cash and for rights issues can mean the entitlement lapses worthless.");

  if (input.event === "rights-issue" && input.election === "subscribe") {
    if (input.cashAvailable === "no")
      blockers.push("No cash available to subscribe — taking up rights requires payment in full by the deadline; without funding the subscription cannot proceed and the rights may lapse.");
    else if (input.cashAvailable === "unsure")
      warnings.push("Subscription funding unsure — the full subscription amount must be cleared cash before the deadline, not a pending deposit or unsettled sale.");
    warnings.push("Subscribing increases exposure to one issuer — concentration and suitability should be rechecked before committing more money.");
  }
  if (input.event === "rights-issue" && input.election === "default")
    warnings.push("Rights left to lapse can lose their entire value — selling the rights (where tradable) or subscribing are the alternatives a real notice would set out.");
  if (input.event === "dividend-election" && input.election === "reinvest")
    warnings.push("Reinvestment/scrip price is set by the issuer's formula — the number of shares received cannot be known in advance and no price is shown here.");
  if (input.event === "tender-offer" && input.election === "tender")
    warnings.push("Tender offers can be scaled back (prorated) if oversubscribed — tendering does not guarantee every holding is accepted, and tendered holdings may be locked until the offer closes.");
  if (input.event === "merger-election" && needsElection)
    warnings.push("Merger elections can be prorated and the cash/shares mix may differ from the election made; the consideration terms come from the offer document, not this preview.");
  if (input.event === "shareholder-vote" && needsElection)
    warnings.push("Voting rights follow the record date and the custodian's proxy cut-off, which is earlier than the meeting; a vote instruction is not a guarantee it is counted if the chain of custody fails.");
  if (input.event === "split")
    warnings.push("A split or reverse split changes the number of shares and price per share in proportion — it does not by itself change the value of the holding, and reverse splits can cash out small holdings.");
  if (input.event === "return-of-capital")
    warnings.push("A return of capital is not the same as income — it can reduce the cost base of the holding and change later tax, so it must not be recorded as a dividend.");

  if (input.hasFractionalHoldings === "yes")
    warnings.push("Fractional holdings exist — fractions are often paid as cash-in-lieu or rounded down in corporate actions, which can trigger tax and leave a small residual.");
  else if (input.hasFractionalHoldings === "unsure")
    warnings.push("Fractional-holding status unsure — whether any holding is fractional decides how entitlements are rounded or paid in cash.");
  if (input.incomeCurrency === "different")
    warnings.push("Income is paid in a different currency — conversion adds FX cost and the rate/timing are set by the custodian; no rate or converted amount can be shown.");
  else if (input.incomeCurrency === "unknown")
    warnings.push("Income currency unknown — the payment currency decides FX conversion and withholding-tax treatment, so it must be confirmed from the custodian notice.");
  if (input.hasTaxWrapper === "yes")
    warnings.push("A tax wrapper is involved — income and elections inside a wrapper follow the wrapper's rules, and reclaiming withholding tax may be limited or impossible.");
  else if (input.hasTaxWrapper === "unsure")
    warnings.push("Tax-wrapper status unsure — whether holdings sit inside a wrapper changes how income is taxed and reported.");
  warnings.push("Withholding tax may be deducted at source at a rate set by the issuer's country and any treaty — no rate or net amount is documented or shown here.");

  const uniqueBlockers = [...new Set(blockers)];
  const eventLabel = CORPORATE_ACTION_EVENTS.find(([id]) => id === input.event)?.[1] ?? input.event;
  const electionLabel = CORPORATE_ACTION_ELECTIONS.find(([id]) => id === input.election)?.[1] ?? input.election;
  const summary = [
    `Corporate action preview: ${eventLabel} — ${electionLabel}.`,
    "No company, ticker, account number or password was asked for or recorded, and no amount, price or tax figure was invented.",
    `Result: blocked (${uniqueBlockers.length} blockers). No election, payment or vote instruction was created.`,
  ];
  return { status: "blocked", blockers: uniqueBlockers, warnings, summary, notice: CORPORATE_ACTION_NOTICE };
}
