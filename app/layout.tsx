import type { Metadata, Viewport } from "next";
import { BackToTop } from "@/components/PageUtilities";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#101b27",
};

export const metadata: Metadata = {
  title: { default: "Monarchis Financial", template: "%s | Monarchis Financial" },
  description:
    "Monarchis Financial demonstration and onboarding platform. No deposits, money movement or live investments are enabled.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "Monarchis Financial",
    description:
      "Demonstration and onboarding platform. No deposits, money movement or live investments are enabled.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Monarchis Financial",
    description:
      "Demonstration and onboarding platform. No deposits, money movement or live investments are enabled.",
  },
  alternates: { types: { "application/rss+xml": "/feed.xml" } },
};

// Structured data describes only what exists: a demonstration website.
// No address, rating, licence or financial product is claimed.
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Monarchis Financial",
  description:
    "Demonstration and onboarding platform. No deposits, money movement or live investments are enabled.",
};

// Apply saved display preferences before first paint to avoid a flash.
const PREFERENCE_INIT = `(function(){try{var p=JSON.parse(localStorage.getItem("monarchis-preferences")||"{}");if(p.theme==="light"||p.theme==="dark")document.documentElement.dataset.theme=p.theme;if(["normal","large","extra-large"].indexOf(p.textSize)>=0)document.documentElement.dataset.textSize=p.textSize;}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: PREFERENCE_INIT }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(STRUCTURED_DATA) }}
        />
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <BackToTop />
      </body>
    </html>
  );
}
