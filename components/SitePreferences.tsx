"use client";
import { useEffect, useState } from "react";
import {
  DEFAULT_PREFERENCES,
  PREFERENCES_KEY,
  TEXT_SIZE_LABELS,
  nextTextSize,
  nextTheme,
  parsePreferences,
  type Preferences,
} from "@/lib/preferences";

function apply(prefs: Preferences) {
  document.documentElement.dataset.theme = prefs.theme;
  document.documentElement.dataset.textSize = prefs.textSize;
}

export default function SitePreferences() {
  const [prefs, setPrefs] = useState<Preferences>(DEFAULT_PREFERENCES);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = parsePreferences(window.localStorage.getItem(PREFERENCES_KEY));
    apply(stored);
    const frame = requestAnimationFrame(() => {
      setPrefs(stored);
      setReady(true);
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  function update(next: Preferences) {
    setPrefs(next);
    apply(next);
    try {
      window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(next));
    } catch {
      // Storage may be unavailable; the choice still applies to this visit.
    }
  }

  return (
    <div className="pref-controls" role="group" aria-label="Display preferences (saved on this device only)">
      <button
        type="button"
        className="outline pref-btn"
        disabled={!ready}
        aria-pressed={prefs.theme === "light"}
        onClick={() => update({ ...prefs, theme: nextTheme(prefs.theme) })}
      >
        {prefs.theme === "dark" ? "Light theme" : "Dark theme"}
      </button>
      <button
        type="button"
        className="outline pref-btn"
        disabled={!ready}
        onClick={() => update({ ...prefs, textSize: nextTextSize(prefs.textSize) })}
      >
        {TEXT_SIZE_LABELS[prefs.textSize]}
      </button>
    </div>
  );
}
