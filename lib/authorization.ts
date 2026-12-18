import { auth } from "@/lib/auth/server";
import { isAdminEmail } from "@/lib/admin-allowlist";
export { isAdminEmail };

export async function getCurrentSessionUser() {
  const { data, error } = await auth.getSession();
  if (error || !data?.user) {
    return { user: null, error: "Unauthorized" as const };
  }

  return { user: data.user, error: null };
}


export async function requireAdminSession() {
  const session = await getCurrentSessionUser();
  if (!session.user) {
    return { ok: false as const, status: 401 as const, message: "Unauthorized" };
  }

  if (!isAdminEmail(session.user.email)) {
    return { ok: false as const, status: 403 as const, message: "Admin access required" };
  }

  return { ok: true as const, status: 200 as const, user: session.user };
}
