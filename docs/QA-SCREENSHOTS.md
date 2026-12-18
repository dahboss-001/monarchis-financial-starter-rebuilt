# Screenshot QA (18 Dec 2026, local production build, dummy auth env, no DATABASE_URL)

| File | Viewport | Route | Result |
|---|---|---|---|
| screenshots/home-desktop.png | 1440×1000 | / | Demo/onboarding hero, nav, honest highlights render; no overflow |
| screenshots/home-mobile.png | 390×844 | / | Nav wraps (links no longer hidden), hero stacks, CTAs full-width readable |
| screenshots/pricing-desktop.png | 1440×1000 | /pricing | "Pricing without invented offers" renders |
| screenshots/help-desktop.png | 1440×1000 | /help | Help cards render |
| screenshots/auth-mobile.png | 390×844 | /auth | Sign-in form, labels, 16px inputs, touch targets OK |
| screenshots/investments-mobile.png | 390×844 | /investments | Risk-first copy renders |

Workflow checks (same local build): 17 public routes returned 200;
`/dashboard`, `/dashboard/accounts`, `/admin`, `/onboarding` and data APIs
redirected unauthenticated requests to `/auth` (307); CSP/X-Frame-Options/
HSTS headers present; `/api/health/database` reported
`{"status":"ok","database":"not_checked","configured":false}` without
querying/waking any database. Unknown paths also redirect to `/auth`
(middleware protects non-public routes) rather than showing a public 404.
Authenticated dashboard/admin workflows were NOT live-verified (no real
Neon Auth/DB access taken).
