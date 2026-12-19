import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";
import PrivacyChoices from "@/components/PrivacyChoices";

export const metadata: Metadata = {
  title: "Privacy choices",
  description:
    "Essential storage, no configured analytics or marketing trackers, and clearing Monarchis data stored on your device.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Trust centre"
      title="Your privacy choices."
      lead="Essential sign-in storage only. No analytics or marketing tracker is configured, and device-local preferences stay in your browser until you clear them."
    >
      <PrivacyChoices />
      <p className="muted">
        Clearing device data does not delete your account or server-side records. For account data
        requests, see the <Link href="/privacy">privacy notice</Link> (draft, pending legal
        review before any live launch).
      </p>
    </PublicPage>
  );
}
