// Honest demonstration changelog. These entries summarise local demo build
// milestones from December 2026. They are not live-service announcements:
// nothing here means a service has launched, deposits are accepted, money
// is held or moved, a live investment is offered, or any return is promised.

export interface DemoUpdate {
  date: string; // ISO date (YYYY-MM-DD) of the demo build milestone
  title: string;
  detail: string;
}

export const UPDATES_DISCLAIMER =
  "This is a demonstration build log, not a live-service announcement. Monarchis accepts no deposits, holds or moves no money, offers no live investment and promises no return. Check the service status page for what is actually available.";

export const DEMO_UPDATES: DemoUpdate[] = [
  {
    date: "2026-12-19",
    title: "Public discovery pages added to the demo",
    detail:
      "A plain-English glossary, public site search, a tools hub, a human site map, offline guidance and this updates log were added to the demonstration build so visitors can find and understand public pages. Search covers public pages only; protected areas and account records are not searched.",
  },
  {
    date: "2026-12-19",
    title: "Safety, readiness and calculator tools in the demo",
    detail:
      "Browser-local tools were added to the demonstration: a scam red-flag checklist, an onboarding readiness checklist and calculators whose arithmetic assumes no interest or investment return. Nothing typed or ticked in these tools is stored or sent anywhere, and none of them approves an account or recommends a product.",
  },
  {
    date: "2026-12-19",
    title: "Guides and trust pages in the demo",
    detail:
      "Plain-language guides on spotting scams, budgeting basics, payment requests and preparing for verification were added alongside service status, accessibility and privacy-choices pages. Unavailable or unconfigured features are labelled as such rather than simulated.",
  },
  {
    date: "2026-12-18",
    title: "M2–M8 demonstration build assembled locally",
    detail:
      "The core demonstration was assembled and verified locally: public pages, sign-in and dashboard records, payment requests recorded for review, and admin review queues. A payment request is a record only — no money is held, moved or settled, and approval does not prove a transfer happened.",
  },
  {
    date: "2026-12-18",
    title: "Honest demo boundaries set",
    detail:
      "The demonstration's boundaries were fixed before any launch decision: no deposits, no money held or moved, no live investments, no promised returns, and no invented contacts, addresses, ratings, balances or offers. Legal pages remain drafts pending qualified review, and production use still requires owner approval.",
  },
];
