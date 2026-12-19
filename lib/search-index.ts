// Public site search index. Only public pages are listed: protected areas
// (dashboard, admin, auth, onboarding, api) and account records are never
// indexed or searched. Monarchis is a demonstration: no deposits are
// accepted, no money is held or moved, and no live investment is offered.

// Explicit .ts extension so node:test can import this module directly,
// matching how tests import the other lib modules. The project tsconfig
// does not enable allowImportingTsExtensions, hence the suppression.
// @ts-expect-error -- .ts extension required for direct node:test imports
import { GUIDES } from "./guides.ts";

export interface SearchEntry {
  title: string;
  href: string;
  summary: string;
  keywords: string[];
  group: string;
}

export const SEARCH_QUERY_MAX_LENGTH = 80;
export const SEARCH_RESULT_LIMIT = 20;
const SEARCH_WORD_LIMIT = 8;

const GUIDE_ENTRIES: SearchEntry[] = GUIDES.map((guide) => ({
  title: guide.title,
  href: `/guides/${guide.slug}`,
  summary: guide.summary,
  keywords: ["guide", guide.category.toLowerCase(), ...guide.slug.split("-")],
  group: "Learn and plan",
}));

export const SEARCH_INDEX: SearchEntry[] = [
  // Start here
  {
    title: "Home",
    href: "/",
    summary: "What the Monarchis demonstration is, what it can do today and what is not available yet.",
    keywords: ["monarchis", "demo", "demonstration", "start", "overview"],
    group: "Start here",
  },
  {
    title: "About Monarchis",
    href: "/about",
    summary: "Who Monarchis is intended for and the honest limits of the current demonstration.",
    keywords: ["about", "company", "who", "demo", "demonstration"],
    group: "Start here",
  },
  {
    title: "Search this site",
    href: "/search",
    summary: "Search public Monarchis pages only. Protected areas and account records are not searched.",
    keywords: ["search", "find", "lookup"],
    group: "Start here",
  },
  {
    title: "Site map",
    href: "/site-map",
    summary: "Every public page on this site, grouped by topic.",
    keywords: ["sitemap", "site map", "all pages", "navigation", "index"],
    group: "Start here",
  },
  {
    title: "Demo updates",
    href: "/updates",
    summary: "A plain log of demonstration build milestones. Not live-service announcements.",
    keywords: ["updates", "changelog", "news", "changes", "milestones", "demo"],
    group: "Start here",
  },
  // Banking and services
  {
    title: "Personal banking",
    href: "/personal-banking",
    summary: "Personal account and payment journeys, shown only when a provider and account are configured. No invented balances.",
    keywords: ["personal", "account", "payments", "deposit", "withdrawal", "banking"],
    group: "Banking and services",
  },
  {
    title: "Business banking",
    href: "/business-banking",
    summary: "Business account and payment-request workflows, labelled unavailable until eligibility and providers are configured.",
    keywords: ["business", "company", "operating account", "payments", "controls", "banking"],
    group: "Banking and services",
  },
  {
    title: "Investments",
    href: "/investments",
    summary: "Investment information with execution disabled. No live investment is offered and no return is promised.",
    keywords: ["invest", "investment", "products", "simulation", "returns", "risk"],
    group: "Banking and services",
  },
  {
    title: "Markets",
    href: "/markets",
    summary: "Market information only. No trading facility, investment product or guaranteed return is offered.",
    keywords: ["markets", "prices", "trading", "shares", "crypto", "forex"],
    group: "Banking and services",
  },
  {
    title: "Services",
    href: "/services",
    summary: "The services Monarchis is designed around and which of them are actually available.",
    keywords: ["services", "features", "what we do", "offerings"],
    group: "Banking and services",
  },
  {
    title: "Pricing",
    href: "/pricing",
    summary: "Pricing without invented offers. No paid plan is sold until pricing, eligibility and billing are configured.",
    keywords: ["pricing", "plans", "fees", "cost", "charges", "price"],
    group: "Banking and services",
  },
  // Learn and plan
  {
    title: "Guides",
    href: "/guides",
    summary: "Plain-language guides on spotting scams, budgeting basics and using the Monarchis demonstration.",
    keywords: ["guides", "education", "learn", "articles", "help topics"],
    group: "Learn and plan",
  },
  ...GUIDE_ENTRIES,
  {
    title: "Tools",
    href: "/tools",
    summary: "Free browser-local tools: calculators, invoice builder, safety and readiness checklists, guides, glossary and search.",
    keywords: ["tools", "calculators", "invoice", "checklists", "utilities"],
    group: "Learn and plan",
  },
  {
    title: "Calculators",
    href: "/calculators",
    summary: "Emergency fund, budget split and repayment arithmetic that assumes no interest or return and stores nothing.",
    keywords: ["calculator", "budget", "emergency fund", "repayment", "savings", "plan"],
    group: "Learn and plan",
  },
  {
    title: "Invoice builder",
    href: "/tools/invoice",
    summary: "Build a simple invoice in your browser. Monarchis does not send it, collect payment or hold the money.",
    keywords: ["invoice", "billing", "bill", "receipt", "freelance", "business"],
    group: "Learn and plan",
  },
  {
    title: "Glossary",
    href: "/glossary",
    summary: "Plain-English explanations of common financial terms, with cautions where a term is often misused.",
    keywords: ["glossary", "definitions", "terms", "meaning", "dictionary", "jargon"],
    group: "Learn and plan",
  },
  {
    title: "Safety centre",
    href: "/safety",
    summary: "A browser-local scam red-flag checklist. Nothing you tick is stored or sent, and no code is ever asked for.",
    keywords: ["safety", "scam", "fraud", "phishing", "red flags", "security"],
    group: "Learn and plan",
  },
  {
    title: "Onboarding readiness",
    href: "/readiness",
    summary: "A browser-local checklist to prepare for onboarding. It does not verify identity or approve an account.",
    keywords: ["readiness", "onboarding", "prepare", "verification", "checklist", "register"],
    group: "Learn and plan",
  },
  {
    title: "Launch gates",
    href: "/launch-gates",
    summary: "The gates that must all pass before a category opens in a country. Today none has; no product is open.",
    keywords: ["launch", "gates", "partner", "licence", "approval", "closed"],
    group: "Learn and plan",
  },
  {
    title: "Suitability self-check",
    href: "/suitability",
    summary: "Educational self-check on horizon, emergency savings and loss tolerance. No advice, no approval to invest.",
    keywords: ["suitability", "risk", "tolerance", "horizon", "emergency savings", "ready"],
    group: "Learn and plan",
  },
  {
    title: "Order ticket preview",
    href: "/order-ticket",
    summary: "Pre-trade preview showing every blocker. No order is placed, no money moves and no fee is invented.",
    keywords: ["order", "ticket", "buy", "sell", "pre-trade", "blocked", "acknowledgement"],
    group: "Learn and plan",
  },
  {
    title: "Funding & withdrawal preview",
    href: "/funding",
    summary: "Own-name, partner-direct money-movement checks with every blocker shown. No money moves and no account details are asked for.",
    keywords: ["funding", "deposit", "withdrawal", "withdraw", "bank transfer", "own name", "settlement"],
    group: "Learn and plan",
  },
  {
    title: "Statements & reporting preview",
    href: "/statements",
    summary: "Holdings, transactions, fees and income reporting with every section honestly empty today. No official statement is issued.",
    keywords: ["statement", "reporting", "holdings", "transactions", "fees", "income", "tax", "reconciliation"],
    group: "Learn and plan",
  },
  {
    title: "Recurring investment plan preview",
    href: "/recurring",
    summary: "Regular payment schedule, affordability and acknowledgements with every blocker shown. No plan or mandate is created and no return is projected.",
    keywords: ["recurring", "regular investing", "monthly plan", "direct debit", "standing instruction", "schedule"],
    group: "Learn and plan",
  },
  {
    title: "Tax residency self-certification preview",
    href: "/tax-residency",
    summary: "Rehearse CRS/FATCA-style questions with every blocker shown. No certification is submitted and no tax ID number is asked for.",
    keywords: ["tax", "residency", "self-certification", "crs", "fatca", "tin", "reporting"],
    group: "Learn and plan",
  },
  {
    title: "Beneficiaries & authorised persons preview",
    href: "/beneficiaries",
    summary: "Rehearse beneficiary, joint holder and mandate checks with every blocker shown. Nothing is recorded and no personal details are asked for.",
    keywords: ["beneficiary", "nomination", "joint holder", "power of attorney", "authorised person", "inheritance", "will"],
    group: "Learn and plan",
  },
  {
    title: "Account closure & transfer preview",
    href: "/closure",
    summary: "Rehearse closing an account or transferring holdings out, with every blocker shown. Nothing is closed or moved and no account details are asked for.",
    keywords: ["close account", "closure", "transfer out", "in specie", "switch provider", "exit", "leave"],
    group: "Learn and plan",
  },
  {
    title: "Corporate actions & income preview",
    href: "/corporate-actions",
    summary: "Rehearse dividend, rights issue, tender, merger and shareholder vote elections, with every blocker shown. Nothing is elected or paid and no holding details are asked for.",
    keywords: ["dividend", "corporate action", "rights issue", "tender offer", "merger election", "proxy vote", "share split", "income"],
    group: "Learn and plan",
  },
  {
    title: "MVP readiness",
    href: "/mvp",
    summary: "What is built locally, what is blocked, and the owner decisions in order. Built locally is not launch-ready; no product is open.",
    keywords: ["mvp", "readiness", "launch", "blocked", "owner decisions", "roadmap"],
    group: "Learn and plan",
  },
  {
    title: "Data rights preview",
    href: "/data-rights",
    summary: "Rehearse access, correction, erasure and portability requests with every blocker shown. Nothing is submitted and no personal detail is asked for.",
    keywords: ["data rights", "privacy", "erasure", "delete my data", "access request", "portability", "gdpr", "ndpa"],
    group: "Legal and choices",
  },
  {
    title: "Business onboarding preview",
    href: "/business-onboarding",
    summary: "Rehearse KYB checks: entity, beneficial owners, authorised people and own-name banking. No business account opens and no names or numbers are asked for.",
    keywords: ["business onboarding", "kyb", "beneficial owner", "ubo", "company account", "directors"],
    group: "Banking and services",
  },
  {
    title: "Fees & total cost preview",
    href: "/fees",
    summary: "Every real fee line shown as not cleared, with hypothetical arithmetic using only rates you type. No Monarchis fee figure is invented.",
    keywords: ["fees", "total cost", "commission", "spread", "fx margin", "custody fee", "management fee", "charges"],
    group: "Banking and services",
  },
  {
    title: "Agricultural allocation rehearsal",
    href: "/agriculture/allocation",
    summary: "Spread a hypothetical amount across eight agricultural categories with concentration, correlation and seasonality warnings. Not open, no return projected, nothing submitted.",
    keywords: ["agriculture allocation", "diversification", "concentration", "crop", "poultry", "livestock", "aquaculture", "seasonal"],
    group: "Agriculture",
  },
  // Help and trust
  {
    title: "Help centre",
    href: "/help",
    summary: "How to get help safely, including account access, verification and support tickets.",
    keywords: ["help", "support", "account access", "password recovery", "tickets"],
    group: "Help and trust",
  },
  {
    title: "Frequently asked questions",
    href: "/faq",
    summary: "Short answers about the demonstration, deposits, investments, verification and support.",
    keywords: ["faq", "questions", "answers", "common questions"],
    group: "Help and trust",
  },
  {
    title: "Contact",
    href: "/contact",
    summary: "How to contact Monarchis, with unverified channels clearly labelled as placeholders.",
    keywords: ["contact", "email", "support", "reach us", "message"],
    group: "Help and trust",
  },
  {
    title: "Complaints",
    href: "/complaints",
    summary: "How to raise a concern about the demonstration and what information helps, without sharing codes or documents.",
    keywords: ["complaints", "complaint", "concern", "problem", "feedback", "dispute"],
    group: "Help and trust",
  },
  {
    title: "Service status",
    href: "/status",
    summary: "What Monarchis services are actually available, unavailable or not configured yet.",
    keywords: ["status", "availability", "outage", "available", "down", "services"],
    group: "Help and trust",
  },
  {
    title: "Offline guidance",
    href: "/offline",
    summary: "What works without a connection (nothing is cached by design) and how to retry safely.",
    keywords: ["offline", "connection", "no internet", "retry", "network"],
    group: "Help and trust",
  },
  {
    title: "Accessibility",
    href: "/accessibility",
    summary: "How this site aims to be usable with assistive technology, and its known limitations.",
    keywords: ["accessibility", "screen reader", "keyboard", "contrast", "a11y"],
    group: "Help and trust",
  },
  // Legal and choices
  {
    title: "Privacy choices",
    href: "/privacy-choices",
    summary: "Choices about your information and how preferences are stored in this demonstration.",
    keywords: ["privacy choices", "preferences", "cookies", "data choices", "consent"],
    group: "Legal and choices",
  },
  {
    title: "Privacy",
    href: "/privacy",
    summary: "The draft privacy notice for the demonstration, pending qualified legal review.",
    keywords: ["privacy", "data protection", "personal information", "policy"],
    group: "Legal and choices",
  },
  {
    title: "Terms",
    href: "/terms",
    summary: "The draft terms for using this demonstration, pending qualified legal review.",
    keywords: ["terms", "conditions", "legal", "agreement", "rules"],
    group: "Legal and choices",
  },
  {
    title: "Risk warning",
    href: "/risk",
    summary: "Capital is at risk. This platform does not promise or guarantee returns.",
    keywords: ["risk", "warning", "capital at risk", "guaranteed returns", "loss"],
    group: "Legal and choices",
  },
  { title: "Agriculture", href: "/agriculture", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","agriculture"], group: "Agriculture" },
  { title: "Agriculture/Projects", href: "/agriculture/projects", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","projects"], group: "Agriculture" },
  { title: "Agriculture/Plans", href: "/agriculture/plans", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","plans"], group: "Agriculture" },
  { title: "How It Works", href: "/how-it-works", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","how-it-works"], group: "Agriculture" },
  { title: "Operations", href: "/operations", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","operations"], group: "Agriculture" },
  { title: "Performance", href: "/performance", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","performance"], group: "Agriculture" },
  { title: "Leadership", href: "/leadership", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","leadership"], group: "Agriculture" },
  { title: "Media", href: "/media", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","media"], group: "Agriculture" },
  { title: "Testimonials", href: "/testimonials", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","testimonials"], group: "Agriculture" },
  { title: "Crypto Payments", href: "/crypto-payments", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","crypto-payments"], group: "Agriculture" },
  { title: "Aml Kyc", href: "/aml-kyc", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","aml-kyc"], group: "Agriculture" },
  { title: "Crypto Policy", href: "/crypto-policy", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","crypto-policy"], group: "Agriculture" },
  { title: "Withdrawal Policy", href: "/withdrawal-policy", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","withdrawal-policy"], group: "Agriculture" },
  { title: "News", href: "/news", summary: "Agricultural platform page. Not open: no project, plan, deposit or return is offered.", keywords: ["agriculture","farm","crypto","policy","news"], group: "Agriculture" }
];

function normalise(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

function scoreEntry(entry: SearchEntry, words: string[], phrase: string): number | null {
  const title = normalise(entry.title);
  const summary = normalise(entry.summary);
  const keywords = entry.keywords.map(normalise);
  const href = normalise(entry.href);
  let score = 0;
  if (phrase && title === phrase) score += 100;
  else if (phrase && title.includes(phrase)) score += 40;
  for (const word of words) {
    let wordScore = 0;
    if (title.split(" ").includes(word)) wordScore += 30;
    else if (title.includes(word)) wordScore += 18;
    if (keywords.some((k) => k === word)) wordScore += 25;
    else if (keywords.some((k) => k.includes(word))) wordScore += 12;
    if (href.split(" ").includes(word)) wordScore += 10;
    if (summary.includes(word)) wordScore += 5;
    if (wordScore === 0) return null; // every word must match somewhere
    score += wordScore;
  }
  return score;
}

/**
 * Bounded, ranked search over public pages only.
 * An empty (or punctuation-only) query returns no results rather than the
 * whole index; use the site map page to browse everything.
 */
export function searchSite(query: string): SearchEntry[] {
  const raw = (typeof query === "string" ? query : "")
    .trim()
    .slice(0, SEARCH_QUERY_MAX_LENGTH);
  const phrase = normalise(raw);
  if (!phrase) return [];
  const words = phrase.split(/\s+/).slice(0, SEARCH_WORD_LIMIT);
  return SEARCH_INDEX.map((entry, index) => ({
    entry,
    index,
    score: scoreEntry(entry, words, phrase),
  }))
    .filter((r): r is { entry: SearchEntry; index: number; score: number } => r.score !== null)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, SEARCH_RESULT_LIMIT)
    .map((r) => r.entry);
}
