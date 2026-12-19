import type { MetadataRoute } from "next";

// Install metadata only — no service worker, no offline caching of portal
// pages, and no claim that this is a live banking app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Monarchis Financial (demonstration)",
    short_name: "Monarchis",
    description:
      "Demonstration and onboarding platform. No deposits, money movement or live investments are enabled.",
    start_url: "/",
    display: "standalone",
    background_color: "#071626",
    theme_color: "#101b27",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
