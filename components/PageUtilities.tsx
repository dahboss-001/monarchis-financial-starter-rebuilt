"use client";
import { useEffect, useState } from "react";

export function PrintButton({ label = "Print this page" }: { label?: string }) {
  return (
    <button type="button" className="outline pref-btn" onClick={() => window.print()}>
      {label}
    </button>
  );
}

export function BackToTop() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!visible) return null;
  return (
    <button
      type="button"
      className="back-to-top"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
    >
      Back to top
    </button>
  );
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

/** Offers the browser's own install prompt when it provides one. Installing
 *  adds a shortcut only: no offline portal access or account is created. */
export function InstallAppButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstalled(true);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed) return <p className="muted">Monarchis shortcut installed on this device.</p>;
  if (!deferred) {
    return (
      <p className="muted">
        If your browser offers &ldquo;Install app&rdquo; or &ldquo;Add to Home
        Screen&rdquo;, you can save a shortcut. It does not create an account or
        offline access to the client portal.
      </p>
    );
  }
  return (
    <button
      type="button"
      className="outline pref-btn"
      onClick={async () => {
        await deferred.prompt();
        const choice = await deferred.userChoice;
        if (choice.outcome === "accepted") setInstalled(true);
        setDeferred(null);
      }}
    >
      Install Monarchis shortcut
    </button>
  );
}
