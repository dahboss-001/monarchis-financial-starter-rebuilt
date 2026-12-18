# Monarchis Financial — staging & production workflow

## Environments
| | Staging | Production |
|---|---|---|
| Purpose | Test features, migrations, providers | Real users only |
| Git branch | `develop` (proposed) / feature branches | `main` |
| Database | Separate Neon branch + separate `DATABASE_URL` | Production Neon branch |
| Auth | Separate Neon Auth base URL + cookie secret | Production values |
| Data | Synthetic fixtures only, never copied customer data | Real records |
| Money | Disabled / provider sandbox | Disabled until Phase 2 approval |

Current state (18 Dec 2026): work is on `feat/m2-m8-local`; `main` is
production code. No staging environment has been created or deployed by Muse.

## Rules
1. Never test against production data or wake production compute for tests.
2. Separate env vars per environment; secrets never committed or pasted in chat.
   Production requires `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`
   (≥32 chars, fail-closed), `DATABASE_URL`, `ADMIN_EMAILS`.
3. Feature flow: branch → local tests (`npm test`, lint, typecheck, build) →
   staging deploy (approval) → smoke test → PR → merge to `main` (approval) →
   production deploy (approval) → verify health + key pages.
4. Migrations: proposal doc → staging branch run → backup/restore drill →
   explicit approval → production window. Additive first; destructive changes
   need their own approval. See `docs/MIGRATION-PROPOSAL.md`.
5. Rollback: redeploy previous build; DB rollback only via the reviewed plan
   (additive changes roll back by disuse, not by dropping data).
6. Payment/KYC/notification providers are configured in staging sandbox first;
   approval of a payment *request* never moves money.
7. Backups: Neon branch snapshot before every migration; monthly restore drill
   on a throwaway branch; record date/result in the handover.

## Local QA (no DB)
```sh
npm test && npm run lint && npm run typecheck
NEON_AUTH_BASE_URL=https://example.invalid/auth \
NEON_AUTH_COOKIE_SECRET=local-dummy-secret-at-least-32-chars \
npm run build   # no DATABASE_URL: protected data routes stay unavailable
```
Screenshots: `docs/QA-SCREENSHOTS.md`.
