// Display preferences, stored only on the visitor's device.
// No analytics, account setting or server record is involved.
export const PREFERENCES_KEY = "monarchis-preferences";

export type ThemeChoice = "dark" | "light";
export type TextSizeChoice = "normal" | "large" | "extra-large";

export interface Preferences {
  theme: ThemeChoice;
  textSize: TextSizeChoice;
}

export const DEFAULT_PREFERENCES: Preferences = { theme: "dark", textSize: "normal" };

const THEMES: ThemeChoice[] = ["dark", "light"];
const TEXT_SIZES: TextSizeChoice[] = ["normal", "large", "extra-large"];

/** Parse stored preferences defensively; anything unknown falls back. */
export function parsePreferences(raw: string | null | undefined): Preferences {
  if (!raw) return { ...DEFAULT_PREFERENCES };
  try {
    const value = JSON.parse(raw) as Partial<Preferences>;
    return {
      theme: THEMES.includes(value.theme as ThemeChoice) ? (value.theme as ThemeChoice) : "dark",
      textSize: TEXT_SIZES.includes(value.textSize as TextSizeChoice)
        ? (value.textSize as TextSizeChoice)
        : "normal",
    };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function nextTheme(theme: ThemeChoice): ThemeChoice {
  return theme === "dark" ? "light" : "dark";
}

export function nextTextSize(size: TextSizeChoice): TextSizeChoice {
  const index = TEXT_SIZES.indexOf(size);
  return TEXT_SIZES[(index + 1) % TEXT_SIZES.length];
}

export const TEXT_SIZE_LABELS: Record<TextSizeChoice, string> = {
  normal: "Normal text",
  large: "Large text",
  "extra-large": "Extra-large text",
};
