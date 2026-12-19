import { auth } from "@/lib/auth/server";

// Only protected areas go through auth middleware. Public and unknown
// routes must fall through so Next.js can render app/not-found.tsx (404)
// instead of redirecting every unknown path to /auth.
export default auth.middleware({
  loginUrl: "/auth",
  publicRoutes: [],
});

export const config = {
  matcher: ["/dashboard/:path*", "/admin/:path*", "/onboarding"],
};
