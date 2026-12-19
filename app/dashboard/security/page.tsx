import Link from "next/link";
import DashboardShell from "@/components/DashboardShell";
import { requireDashboard } from "@/lib/dashboard-page";
export const dynamic = "force-dynamic";
export const metadata = { title: "Security centre" };

const CARDS = [
  {
    href: "/dashboard/settings",
    title: "Sessions and password",
    body: "Review your profile, check how many sessions the auth provider reports, revoke other sessions, and start password recovery from Settings.",
  },
  {
    href: "/dashboard/verification",
    title: "Identity verification",
    body: "See your verification checklist and KYC submission status. Document upload is not configured: do not email identity documents.",
  },
  {
    href: "/dashboard/notifications",
    title: "Notifications",
    body: "In-app notification records for payment requests, verification and support. No email, push or SMS notification service is configured.",
  },
  {
    href: "/privacy-choices",
    title: "Privacy choices and device data",
    body: "What is stored on this device (such as budget entries, reminders and goal plans), what is not, and how to clear it.",
  },
  {
    href: "/safety",
    title: "Safety centre",
    body: "How to spot impersonation and scams, and the red flags to check before you act on any message claiming to be Monarchis.",
  },
];

export default async function Page() {
  await requireDashboard();
  return (
    <DashboardShell>
      <div className="eyebrow">CLIENT SPACE</div>
      <h1>Security centre</h1>
      <p className="notice" role="note">
        Monarchis is a demonstration and onboarding platform: no money is held, moved or
        invested here. Monarchis will never ask for your password, PIN or a one-time code —
        anyone who does is not Monarchis. Do not share codes with anyone.
      </p>
      <div className="cards">
        {CARDS.map((c) => (
          <article className="card" key={c.href}>
            <h3><Link href={c.href}>{c.title}</Link></h3>
            <p>{c.body}</p>
            <Link className="outline" href={c.href}>Open</Link>
          </article>
        ))}
      </div>
      <section className="panel" aria-labelledby="security-states-heading">
        <h2 id="security-states-heading">Honest security states</h2>
        <ul className="checklist">
          <li><strong>Multi-factor authentication (MFA):</strong> <span className="status-pill">not configured</span><br />
            MFA is not configured in this build, so there is nothing to enrol in yet. Use a unique password you do not reuse elsewhere.</li>
          <li><strong>Document upload:</strong> <span className="status-pill">not configured</span><br />
            Secure document storage and retention rules are not approved, so uploads are unavailable. Never email identity documents.</li>
          <li><strong>Notifications:</strong> <span className="status-pill">in-app only</span><br />
            No email, push or SMS notification service is configured. Reminders and alerts only appear when you open this site.</li>
          <li><strong>Device-only data:</strong> <span className="status-pill">this browser</span><br />
            Budget entries, reminders and goal plans live only in this browser. They are not bank records and are deleted when you clear site data.</li>
        </ul>
      </section>
      <section className="panel" aria-labelledby="security-checklist-heading">
        <h2 id="security-checklist-heading">Security checklist</h2>
        <ul className="checklist">
          <li>Use a unique password for Monarchis and keep it to yourself — Monarchis never asks for your password, PIN or one-time code.</li>
          <li>Check your sessions in <Link href="/dashboard/settings">Settings</Link> and revoke other sessions if anything looks unfamiliar.</li>
          <li>Confirm your email address so account notices can reach the right inbox when a notification service is configured.</li>
          <li>Review your <Link href="/dashboard/verification">verification status</Link> and never send identity documents by email or chat.</li>
          <li>Read the <Link href="/safety">safety centre</Link> before acting on any message that pressures you to pay, share a code or move money.</li>
          <li>Review <Link href="/privacy-choices">privacy choices</Link> to see and clear data stored on this device.</li>
        </ul>
      </section>
    </DashboardShell>
  );
}
