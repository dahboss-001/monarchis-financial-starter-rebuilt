import { ImageResponse } from "next/og";

// Branded share image generated locally at build/request time. Text states
// the demonstration boundary so shared links cannot imply a live bank.
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Monarchis Financial — demonstration and onboarding platform";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          background: "#071626",
          color: "#f3f0e8",
          fontFamily: "Georgia, serif",
        }}
      >
        <div style={{ fontSize: 34, letterSpacing: 6, color: "#c8a45b" }}>MONARCHIS FINANCIAL</div>
        <div style={{ fontSize: 72, marginTop: 32, lineHeight: 1.15 }}>
          Demonstration &amp; onboarding platform
        </div>
        <div style={{ fontSize: 32, marginTop: 32, color: "#c9d3db", fontFamily: "Arial, sans-serif" }}>
          No deposits, money movement or live investments are enabled.
        </div>
      </div>
    ),
    size,
  );
}
