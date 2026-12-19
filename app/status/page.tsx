import type { Metadata } from "next";
import PublicPage from "@/components/PublicPage";
import { SERVICE_STATUSES, STATE_LABELS } from "@/lib/trust";

export const metadata: Metadata = {
  title: "Service status",
  description:
    "What Monarchis Financial's demonstration platform does and does not do. No live monitoring or uptime claim.",
};

export default function Page() {
  return (
    <PublicPage
      eyebrow="Trust centre"
      title="Service status, stated plainly."
      lead="This page describes the current demonstration and onboarding configuration. It is not live monitoring, it checks no database or provider, and it makes no uptime claim."
    >
      <div className="notice" role="note">
        No deposits are accepted, no money is held or moved, no live investment products are
        offered and no returns are promised.
      </div>
      <div className="cards">
        {SERVICE_STATUSES.map((service) => (
          <article className="card" key={service.name}>
            <span>{STATE_LABELS[service.state].toUpperCase()}</span>
            <h3>{service.name}</h3>
            <p>{service.detail}</p>
          </article>
        ))}
      </div>
      <p className="muted">
        Activating any unavailable service needs owner approval, configured providers,
        jurisdiction and licensing review, and verified legal copy first.
      </p>
    </PublicPage>
  );
}
