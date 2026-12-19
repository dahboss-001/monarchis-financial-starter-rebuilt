import { NextResponse } from "next/server";
import packageJson from "../../../package.json";

export const dynamic = "force-dynamic";

// Public, honest service status. This route deliberately never queries the
// database or any provider, so database is "not_checked" and nothing here is
// a live health, uptime or monitoring claim.
export async function GET() {
  return NextResponse.json(
    {
      service: "monarchis-financial",
      mode: "demo",
      version: packageJson.version,
      moneyMovement: "unavailable",
      moneyHeld: "none",
      investments: "information-only",
      providers: "not-configured",
      notifications: "not-configured",
      database: "not_checked",
      notice:
        "Demonstration and onboarding only: no money is held, moved or invested, no balances or returns are offered, and no payment, investment or notification provider is configured.",
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
