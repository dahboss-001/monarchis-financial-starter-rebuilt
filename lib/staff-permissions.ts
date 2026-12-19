// Staff permission model. TODAY only the ADMIN_EMAILS allowlist is enforced
// server-side (full admin). The roles below are the approved target model for
// when a staff-roles schema is approved; they grant nothing by themselves and
// must never be checked client-side as a substitute for server authorization.
export type StaffRole = "admin" | "support" | "compliance" | "operations" | "viewer";
export type StaffPermission =
  | "customers:read" | "kyc:read" | "kyc:decide" | "payments:read" | "payments:decide"
  | "support:read" | "support:reply" | "products:read" | "products:write"
  | "audit:read" | "config:read" | "staff:manage";
export const ROLE_PERMISSIONS: Record<StaffRole, StaffPermission[]> = {
  admin: ["customers:read","kyc:read","kyc:decide","payments:read","payments:decide","support:read","support:reply","products:read","products:write","audit:read","config:read","staff:manage"],
  support: ["customers:read","support:read","support:reply"],
  compliance: ["customers:read","kyc:read","kyc:decide","audit:read"],
  operations: ["customers:read","payments:read","payments:decide","products:read"],
  viewer: ["customers:read","kyc:read","payments:read","support:read","products:read","audit:read"],
};
export function hasPermission(role: string | null | undefined, permission: StaffPermission): boolean {
  if (!role || !(role in ROLE_PERMISSIONS)) return false;
  return ROLE_PERMISSIONS[role as StaffRole].includes(permission);
}
// Current enforcement: allowlisted admins only. Everyone else gets nothing,
// regardless of any claimed role, until roles exist in an approved schema.
export function currentPermissions(isAllowlistedAdmin: boolean): StaffPermission[] {
  return isAllowlistedAdmin ? [...ROLE_PERMISSIONS.admin] : [];
}
