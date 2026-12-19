# Performance & accessibility audit (19 Dec 2026, local)

Findings/fixes this pass:
- Lists rendered unbounded records: now search + pagination (10/page,
  bounded query length) on admin customers/KYC/payments/support/
  investments/audit and client transactions/support/notifications/KYC.
  Dashboard/admin overviews slice to 5; accounts page slices to 5.
- Admin search previously matched whole JSON (including notes/PII);
  now matches named fields only.
- Loading states added (app/dashboard/admin) with aria-busy + status.
- Nested routes now set aria-current in dashboard/admin nav.
- Table captions are specific (not generic "Records"); pagination is a
  labelled nav with aria-live counts and rel=prev/next; notification
  unread state is text, not colour alone; checklist uses <progress>.
- Metadata description now states demo/onboarding honestly; themeColor set.
- No <img> assets or webfonts in the app (CSS only), so no image/font
  loading cost found. Public pages are static where possible; protected
  pages remain force-dynamic by necessity (session + own records).

Not verified: real-device screen-reader pass, Lighthouse on staging,
authenticated page timings against Neon. Do not claim WCAG conformance.
