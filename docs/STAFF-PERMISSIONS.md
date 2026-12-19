# Staff permissions model (not yet enforced beyond admin allowlist)

Status: proposal. Enforced today, server-side on every admin page/API:
only emails in `ADMIN_EMAILS` (full admin). Everyone else, including any
future staff account, is redirected/refused. No role grants anything today.

Target roles (lib/staff-permissions.ts, shown in Admin → Configuration):
- admin: everything, including staff:manage and config:read.
- support: customers:read, support:read/reply. No KYC/payment decisions.
- compliance: customers:read, kyc:read/decide, audit:read.
- operations: customers:read, payments:read/decide, products:read.
- viewer: read-only, no decisions, no config, no staff management.

Before enabling: owner-approved staff-roles schema (role per auth user id,
not email), server-side permission check per route/action (never client),
audit every decision with actor + role, MFA for admin/compliance,
least-privilege DB roles, and authorization tests per role. Payment/KYC
decisions remain review records only; they do not move money.
