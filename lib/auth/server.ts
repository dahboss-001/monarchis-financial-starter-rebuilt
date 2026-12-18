import { createNeonAuth } from "@neon/auth/next/server";
const isProduction = process.env.NODE_ENV === "production";
const baseUrl = process.env.NEON_AUTH_BASE_URL;
const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;
if (isProduction && (!baseUrl || !cookieSecret || cookieSecret.length < 32)) {
  throw new Error("NEON_AUTH_BASE_URL and a NEON_AUTH_COOKIE_SECRET of at least 32 characters are required in production.");
}
export const auth = createNeonAuth({
  baseUrl: baseUrl || "http://localhost:3000",
  cookies: { secret: cookieSecret || "local-development-only-secret-change-me" },
});
