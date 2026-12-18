export function parseAdminEmails(raw: string | null | undefined): string[] {
  return (raw || "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean);
}
export function isAdminEmail(email: string | null | undefined, raw = process.env.ADMIN_EMAILS): boolean {
  if (!email) return false;
  return parseAdminEmails(raw).includes(email.trim().toLowerCase());
}
