// Education centre content. General information only: not financial,
// investment, tax or legal advice, and no product, return or outcome is
// promised. Monarchis remains a demonstration/onboarding platform.

export type GuideCategory = "Safety" | "Money basics" | "Using Monarchis";

export interface GuideSection { heading: string; body: string; points: string[] }
export interface Guide {
  slug: string; title: string; category: GuideCategory; summary: string;
  sections: GuideSection[]; checklist: string[];
}

export const GUIDES: Guide[] = [
  {
    slug: "spot-a-financial-scam",
    title: "Spot a financial scam before you pay",
    category: "Safety",
    summary: "Pressure, secrecy and guaranteed returns are warning signs — whoever is asking.",
    sections: [
      { heading: "Slow down when you feel rushed", body: "Scams often create urgency so you act before checking. A legitimate provider can explain who they are, what you are paying for, and what happens next — in writing.", points: ["Be wary of 'pay now or lose your place' pressure.", "Check the sender's address and domain carefully; look-alike spellings are common.", "Contact the organisation through a number or site you found yourself, not links in the message."] },
      { heading: "Guaranteed returns do not exist", body: "Any offer promising fixed, risk-free profit — especially from crypto, forex or 'secret' trading — should be treated as a red flag. Real investments can fall in value.", points: ["Ask how returns are generated and what the risks are.", "Be suspicious if withdrawals require extra 'fees' or new deposits.", "Never borrow money to invest on someone else's instruction."] },
      { heading: "Protect your codes and passwords", body: "No genuine support team needs your password or one-time code. Sharing a code can hand over your account even if your password stays secret.", points: ["Never share passwords, PINs or one-time codes with anyone.", "Use a unique password and turn on extra sign-in protection where available.", "If you shared a code, change your password and contact the provider immediately."] },
    ],
    checklist: ["I verified who is asking, through a channel I found myself", "I understand what I would pay for and the total cost", "No one is guaranteeing returns or rushing me", "I have not shared any password, PIN or one-time code"],
  },
  {
    slug: "budgeting-basics",
    title: "Budgeting basics: see where money goes",
    category: "Money basics",
    summary: "A simple way to list income and spending before deciding what you can set aside.",
    sections: [
      { heading: "List what comes in", body: "Write down regular income for a typical month. If income varies, use a cautious month rather than your best one, so the plan still works in a slow month.", points: ["Include wages, business income and regular support.", "Leave out one-off windfalls until they actually arrive."] },
      { heading: "Group what goes out", body: "Sort spending into essentials (housing, food, transport, bills), commitments (debts, school fees, subscriptions) and flexible spending. The groups matter more than perfect precision.", points: ["Check bank or mobile-money history instead of guessing.", "Note annual or irregular costs and divide them by 12."] },
      { heading: "Decide a realistic amount to set aside", body: "What remains after essentials and commitments is the most you could set aside — not necessarily what you should. Keep a buffer for surprises, and revisit the plan when income or costs change.", points: ["Start with an amount you can repeat every month.", "The Monarchis goal planner does this arithmetic locally; it assumes no interest or return."] },
    ],
    checklist: ["I listed a cautious month of income", "I grouped essentials, commitments and flexible spending", "I allowed for irregular costs and a buffer", "My monthly amount is repeatable, not best-case"],
  },
  {
    slug: "understand-payment-requests",
    title: "Understand a Monarchis payment request",
    category: "Using Monarchis",
    summary: "What a payment request in this demonstration does — and what it does not do.",
    sections: [
      { heading: "A request is a record, not a transfer", body: "In the current demonstration, a payment request records what you asked for so it can be reviewed. No money is held, moved or settled, and no bank or wallet is charged.", points: ["Statuses describe review of the record, not movement of funds.", "Exported records are not bank statements."] },
      { heading: "Check the details before submitting", body: "Confirm the amount, currency, recipient description and purpose. Clear details make review faster and reduce mistakes if services are activated later.", points: ["Use the activity timeline to find earlier requests.", "Use the export centre to keep your own copy of records."] },
      { heading: "What would change at activation", body: "Real payments would need configured providers, identity checks, jurisdiction and licensing review, and clear fees shown before you confirm. Until then, anything asking you to 'fund' a Monarchis account should be treated as suspicious.", points: ["Monarchis will never ask for your password or one-time code.", "Check the service status page for what is actually available."] },
    ],
    checklist: ["I know this demo moves no money", "My request details are accurate and complete", "I can find the record in Activity and Export", "I will report anyone asking me to fund an account"],
  },
  {
    slug: "prepare-for-verification",
    title: "Prepare for identity verification",
    category: "Using Monarchis",
    summary: "What verification usually asks for, and how to keep your documents safe.",
    sections: [
      { heading: "Why providers verify identity", body: "Financial providers are generally required to know who their customers are. Verification helps prevent fraud and money laundering, and requirements vary by country and product.", points: ["Expect to confirm your legal name, date of birth and address.", "A government-issued ID is commonly requested by regulated providers."] },
      { heading: "Keep documents safe", body: "Only upload identity documents through the provider's official signed-in area — never through chat links or email attachments sent to addresses you have not verified.", points: ["Check the web address before signing in.", "Monarchis document upload is not configured yet; do not send ID documents by email.", "Cover unrelated numbers only if the provider's guidance allows it."] },
      { heading: "Track your status honestly", body: "The dashboard verification checklist shows what is complete, missing or unavailable. 'Unavailable' means the step cannot be finished yet — it is never counted as complete.", points: ["Review your profile details for spelling matches with your ID.", "Use support tickets for questions, without attaching ID documents."] },
    ],
    checklist: ["My profile name matches my ID spelling", "I will only upload documents in an official signed-in area", "I know Monarchis upload is not configured yet", "I checked my verification checklist status"],
  },
];

export const GUIDE_CATEGORIES: GuideCategory[] = ["Safety", "Money basics", "Using Monarchis"];

export function getGuide(slug: string): Guide | null {
  return GUIDES.find((g) => g.slug === slug) ?? null;
}

/** Bounded, named-field search with an allowlisted category filter. */
export function filterGuides(query: string, category: string): Guide[] {
  const q = query.trim().toLowerCase().slice(0, 80);
  const cat = (GUIDE_CATEGORIES as string[]).includes(category) ? category : "";
  return GUIDES.filter((g) => {
    if (cat && g.category !== cat) return false;
    if (!q) return true;
    const haystack = [g.title, g.summary, g.category, ...g.sections.map((s) => s.heading)].join(" ").toLowerCase();
    return q.split(/\s+/).every((word) => haystack.includes(word));
  });
}

/** Whole-minute reading estimate at ~200 words/minute, minimum 1. */
export function readingMinutes(guide: Guide): number {
  const words = [guide.title, guide.summary,
    ...guide.sections.flatMap((s) => [s.heading, s.body, ...s.points]),
    ...guide.checklist].join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
