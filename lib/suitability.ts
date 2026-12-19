// Suitability / appropriateness self-check (education only).
// This never gives financial advice, never recommends a product and never
// approves anyone to invest. A real launch requires the authorised
// partner's own suitability assessment where the product demands one.

export const SUITABILITY_QUESTIONS = [
  { id: "loss", text: "If an investment fell 20% in a month, what would you most likely do?",
    options: [["sell-all", "Sell everything immediately", 0], ["sell-some", "Sell some to reduce risk", 1],
      ["hold", "Hold and review against my plan", 2], ["buy-more", "Consider buying more if my plan allows", 3]] },
  { id: "horizon", text: "When might you need this money back?",
    options: [["under-1y", "Within a year", 0], ["1-3y", "In 1–3 years", 1],
      ["3-5y", "In 3–5 years", 2], ["over-5y", "Not for 5+ years", 3]] },
  { id: "emergency", text: "Do you have emergency savings separate from investing?",
    options: [["none", "None yet", 0], ["under-3m", "Under 3 months of essentials", 1],
      ["3-6m", "3–6 months of essentials", 2], ["over-6m", "More than 6 months", 3]] },
  { id: "knowledge", text: "How well do you understand how shares, ETFs and crypto can lose value?",
    options: [["new", "I'm new to this", 0], ["basic", "Basic understanding", 1],
      ["confident", "Confident, including fees and tax basics", 2], ["experienced", "Experienced investor", 3]] },
  { id: "income", text: "If this investment became worthless, how would it affect your life?",
    options: [["severe", "Severely — I need this money", 0], ["painful", "Painfully, but I'd cope", 1],
      ["manageable", "Manageable setback", 2], ["small", "Small part of my overall finances", 3]] },
] as const;
export type SuitabilityQuestionId = (typeof SUITABILITY_QUESTIONS)[number]["id"];

export type SuitabilityResult = {
  complete: boolean; score: number; maxScore: number;
  band: "not-ready" | "cautious" | "balanced" | "growth-tolerant" | "incomplete";
  guidance: string[]; notice: string;
};

export const SUITABILITY_NOTICE =
  "Education only — not financial advice, not a recommendation and not approval to invest. Nothing you answer is stored or sent. When a category opens, the authorised partner must run its own suitability/appropriateness assessment where required, and some products may still be refused for you.";

export function evaluateSuitability(answers: Partial<Record<SuitabilityQuestionId, string>>): SuitabilityResult {
  let score = 0; let answered = 0;
  for (const q of SUITABILITY_QUESTIONS) {
    const chosen = q.options.find(([id]) => id === answers[q.id]);
    if (chosen) { score += chosen[2] as number; answered++; }
  }
  const maxScore = SUITABILITY_QUESTIONS.length * 3;
  if (answered < SUITABILITY_QUESTIONS.length) {
    return { complete: false, score, maxScore, band: "incomplete",
      guidance: ["Answer every question to see your educational result."], notice: SUITABILITY_NOTICE };
  }
  // Hard guard: no emergency savings or needing the money soon caps the band,
  // whatever the total score says.
  const capped = answers.emergency === "none" || answers.horizon === "under-1y" || answers.income === "severe";
  const band = capped || score <= 4 ? "not-ready" : score <= 8 ? "cautious" : score <= 11 ? "balanced" : "growth-tolerant";
  const guidance: Record<string, string[]> = {
    "not-ready": ["Build emergency savings first and clear expensive debt before investing.",
      "Money needed within a year does not belong in volatile investments.",
      "Use the guides and calculators while categories remain closed."],
    cautious: ["Learn how fees, diversification and time horizon affect outcomes.",
      "If a category opens, start only with money you can leave untouched.",
      "Expect falls in value; a plan you cannot stick to is not a plan."],
    balanced: ["You describe a longer horizon and some loss tolerance.",
      "Diversification and low fees matter more than picking winners.",
      "A partner suitability assessment would still be required at launch."],
    "growth-tolerant": ["You describe high loss tolerance — that does not remove risk.",
      "Crypto and concentrated bets can still go to zero.",
      "A partner suitability assessment would still be required at launch."],
  };
  return { complete: true, score, maxScore, band, guidance: guidance[band], notice: SUITABILITY_NOTICE };
}
