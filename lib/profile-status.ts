// Honest profile/KYC completeness from verified session + own records.
// Unknown fields are reported as unknown, never assumed complete.
export type ChecklistItem = { key: string; label: string; state: "complete" | "action" | "unknown" | "unavailable"; detail: string; href: string };
export function profileChecklist(input: {
  name?: string | null; email?: string | null; emailVerified?: boolean | null;
  kycStatus?: string | null; kycCount?: number;
}): { items: ChecklistItem[]; complete: number; total: number } {
  const kyc = input.kycStatus ?? null;
  const items: ChecklistItem[] = [
    { key: "name", label: "Display name", state: input.name?.trim() ? "complete" : "action", detail: input.name?.trim() ? `Name on file: ${input.name.trim()}` : "Add your name in profile settings.", href: "/dashboard/settings" },
    { key: "email", label: "Email address", state: input.email ? "complete" : "unknown", detail: input.email ? `Signed in as ${input.email}` : "No email reported by the auth provider.", href: "/dashboard/settings" },
    { key: "email-verified", label: "Email verification", state: input.emailVerified === true ? "complete" : input.emailVerified === false ? "action" : "unknown", detail: input.emailVerified === true ? "Email verified by the auth provider." : input.emailVerified === false ? "Resend the verification email from settings." : "Verification state not reported by the auth provider.", href: "/dashboard/settings" },
    { key: "kyc", label: "Identity verification (KYC)", state: kyc === "approved" ? "complete" : kyc ? "action" : "action", detail: kyc ? `Latest KYC status: ${kyc.replaceAll("_", " ")}${(input.kycCount ?? 0) > 1 ? ` (${input.kycCount} submissions)` : ""}.` : "No KYC submission found.", href: "/dashboard/verification" },
    { key: "documents", label: "Identity documents", state: "unavailable", detail: "Document upload is unavailable until secure storage and retention rules are approved. Do not email identity documents.", href: "/dashboard/verification" },
    { key: "mfa", label: "Multi-factor authentication", state: "unavailable", detail: "MFA is not configured in this build.", href: "/dashboard/settings" },
  ];
  return { items, complete: items.filter((i) => i.state === "complete").length, total: items.length };
}
export function latestKycStatus(cases: Array<{ status: string; createdAt: string }>): string | null {
  if (!cases.length) return null;
  return [...cases].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0].status;
}
