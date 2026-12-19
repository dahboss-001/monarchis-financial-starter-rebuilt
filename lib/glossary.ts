// Plain-English financial glossary. General information only: not financial,
// investment, tax or legal advice, and no product or return is promised.
// Monarchis is a demonstration: no deposits are accepted, no money is held
// or moved, and no live investment is offered.

export type GlossaryCategory =
  | "Banking basics"
  | "Saving and budgeting"
  | "Borrowing"
  | "Investing"
  | "Safety";

export interface GlossaryEntry {
  term: string;
  category: GlossaryCategory;
  definition: string;
  caution?: string;
}

export const GLOSSARY_CATEGORIES: GlossaryCategory[] = [
  "Banking basics",
  "Saving and budgeting",
  "Borrowing",
  "Investing",
  "Safety",
];

export const GLOSSARY_QUERY_MAX_LENGTH = 80;

export const GLOSSARY: GlossaryEntry[] = [
  // Banking basics
  {
    term: "Account balance",
    category: "Banking basics",
    definition:
      "The amount of money recorded in an account at a particular moment, after the transactions processed so far.",
    caution:
      "A balance can change when pending payments, fees or corrections are processed, so it is not always the amount available to spend.",
  },
  {
    term: "Bank statement",
    category: "Banking basics",
    definition:
      "A record from a bank or provider listing the transactions, fees and balance for an account over a set period.",
    caution:
      "Records exported from this Monarchis demonstration are not bank statements, because no money is held or moved here.",
  },
  {
    term: "Current account",
    category: "Banking basics",
    definition:
      "An everyday account used to receive income, pay bills and make payments. It may also be called a checking account.",
    caution:
      "Monarchis does not currently open current accounts or accept deposits; account pages describe what would need to be configured first.",
  },
  {
    term: "Fee",
    category: "Banking basics",
    definition:
      "A charge for a service, such as maintaining an account, making a payment or borrowing money.",
    caution:
      "Always ask for the total cost, including any provider or exchange charges, before agreeing to a service.",
  },
  {
    term: "Payment request",
    category: "Banking basics",
    definition:
      "A recorded request for a payment to be reviewed, showing details such as the amount, currency, recipient description and purpose.",
    caution:
      "In this demonstration a payment request is a record only. It does not move money, charge a bank or wallet, or prove settlement.",
  },
  {
    term: "Transfer",
    category: "Banking basics",
    definition:
      "Moving money from one account or provider to another, usually with details identifying the sender, recipient, amount and currency.",
    caution:
      "Transfers can be hard or impossible to reverse once sent, so check recipient details carefully before confirming with any real provider.",
  },
  // Saving and budgeting
  {
    term: "Budget",
    category: "Saving and budgeting",
    definition:
      "A plan that compares money coming in with money going out over a period, grouped into essentials, commitments and flexible spending.",
  },
  {
    term: "Compound interest",
    category: "Saving and budgeting",
    definition:
      "Interest calculated on both the original amount and interest already added, so the total can grow faster over time. It works against a borrower in the same way on unpaid debt.",
    caution:
      "Any illustration using compound interest depends on an assumed rate that may change; it is not a promised return.",
  },
  {
    term: "Emergency fund",
    category: "Saving and budgeting",
    definition:
      "Money set aside for unexpected essential costs, such as urgent repairs or a gap in income, so those costs are less likely to become debt.",
  },
  {
    term: "Inflation",
    category: "Saving and budgeting",
    definition:
      "A general rise in prices over time, which means the same amount of money buys less than it did before.",
    caution:
      "Money that earns no interest can lose buying power when inflation is high, while investments that may beat inflation also carry risk of loss.",
  },
  {
    term: "Interest",
    category: "Saving and budgeting",
    definition:
      "Money paid for the use of money: a saver may receive it from a provider, and a borrower usually pays it to a lender, often expressed as a percentage over a year.",
    caution:
      "Rates can be fixed or variable and may change. Monarchis promises no interest rate or return in this demonstration.",
  },
  // Borrowing
  {
    term: "Annual percentage rate (APR)",
    category: "Borrowing",
    definition:
      "A yearly figure used to compare borrowing costs, combining the interest rate with certain fees over the term of the credit.",
    caution:
      "APR helps compare offers but does not capture every possible charge, such as late-payment fees, so read the full terms.",
  },
  {
    term: "Collateral",
    category: "Borrowing",
    definition:
      "An asset a borrower pledges to a lender, which the lender may be able to claim or sell if the borrowing is not repaid as agreed.",
    caution:
      "Never pledge an essential asset, such as your home, without independent advice and a clear understanding of what happens if repayments are missed.",
  },
  {
    term: "Credit history",
    category: "Borrowing",
    definition:
      "A record of how a person has borrowed and repaid in the past, which lenders may use when deciding whether to offer credit and on what terms.",
  },
  {
    term: "Loan repayment",
    category: "Borrowing",
    definition:
      "A payment made towards borrowed money, usually covering part of the original amount plus interest and any agreed fees.",
    caution:
      "Missing repayments can add fees, damage credit history and, for secured borrowing, put the pledged asset at risk.",
  },
  // Investing
  {
    term: "Diversification",
    category: "Investing",
    definition:
      "Spreading money across different investments so that poor performance by one holding has less effect on the whole.",
    caution:
      "Diversification can reduce some risks but cannot remove the risk of loss or guarantee a return.",
  },
  {
    term: "Dividend",
    category: "Investing",
    definition:
      "A payment some companies make to their shareholders, usually from profits, when the company decides to distribute money rather than keep it.",
    caution:
      "Dividends are not guaranteed and can be reduced or stopped; a high dividend does not make an investment safe.",
  },
  {
    term: "Guaranteed return",
    category: "Investing",
    definition:
      "A claim that an investment will definitely produce a stated profit. Genuine investments whose value can move cannot honestly promise this.",
    caution:
      "Treat any offer of fixed, risk-free or guaranteed profit — especially under time pressure — as a scam red flag and check it independently.",
  },
  {
    term: "Investment",
    category: "Investing",
    definition:
      "Putting money into an asset, such as shares or a fund, hoping its value or income will grow over time while accepting that it may fall.",
    caution:
      "Capital is at risk. Monarchis offers no live investment in this demonstration and promises no return.",
  },
  {
    term: "Volatility",
    category: "Investing",
    definition:
      "How sharply and frequently the value of an investment moves up and down over a period.",
    caution:
      "High volatility means larger swings, including falls; past movement does not predict future performance.",
  },
  // Safety
  {
    term: "Identity verification (KYC)",
    category: "Safety",
    definition:
      "Checks a financial provider makes to confirm who a customer is, often using legal name, date of birth, address and government-issued identification. KYC stands for 'know your customer'.",
    caution:
      "Only provide identity documents through a provider's official signed-in area. Monarchis document upload is not configured yet, so do not send ID documents by email or chat.",
  },
  {
    term: "One-time code",
    category: "Safety",
    definition:
      "A short code sent to you, usually by text or email, to confirm a sign-in or action. It is meant for you alone and typically expires quickly.",
    caution:
      "Never share a one-time code with anyone, including someone claiming to be support staff. Sharing it can hand over your account.",
  },
  {
    term: "Phishing",
    category: "Safety",
    definition:
      "A fraudulent message, call or website that imitates a trusted organisation to trick you into revealing passwords, codes or payment details, or into sending money.",
    caution:
      "Contact the organisation through a number or address you found yourself, not links or numbers in the suspicious message.",
  },
  {
    term: "Two-factor authentication",
    category: "Safety",
    definition:
      "An extra sign-in step beyond a password, such as approving a prompt or entering a code from an authenticator app, so a stolen password alone is not enough.",
    caution:
      "It reduces risk but does not make an account impossible to compromise; still use a unique password and never share codes.",
  },
];

/**
 * Bounded, named-field search with an allowlisted category filter.
 * An unknown category is ignored (treated as "all categories") rather than
 * erroring, matching the guides filter behaviour.
 */
export function searchGlossary(query: string, category: string): GlossaryEntry[] {
  const q = (typeof query === "string" ? query : "")
    .trim()
    .toLowerCase()
    .slice(0, GLOSSARY_QUERY_MAX_LENGTH);
  const cat = (GLOSSARY_CATEGORIES as string[]).includes(category) ? category : "";
  return GLOSSARY.filter((entry) => {
    if (cat && entry.category !== cat) return false;
    if (!q) return true;
    const haystack = [entry.term, entry.category, entry.definition, entry.caution ?? ""]
      .join(" ")
      .toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}
