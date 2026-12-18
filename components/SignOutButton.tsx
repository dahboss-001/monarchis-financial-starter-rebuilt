"use client";

import { authClient } from "@/lib/auth/client";

export function SignOutButton() {
  return (
    <button
      type="button"
      className="navbtn outline"
      onClick={async () => {
        await authClient.signOut();
        // Full reload refreshes server-rendered session state.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.assign("/auth");
      }}
    >
      Sign out
    </button>
  );
}
