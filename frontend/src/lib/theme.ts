import { useEffect, useState } from "react";

export type ThemePreference = "system" | "light" | "dark";

const KEY = "noteflow.theme";

function readPreference(): ThemePreference {
  const value = window.localStorage.getItem(KEY);
  return value === "light" || value === "dark" ? value : "system";
}

function resolve(preference: ThemePreference): "light" | "dark" {
  if (preference !== "system") return preference;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// Cycles system → light → dark and keeps the document's data-theme attribute in step.
export function useTheme() {
  const [preference, setPreference] = useState<ThemePreference>(readPreference);

  useEffect(() => {
    const apply = () => {
      document.documentElement.dataset.theme = resolve(preference);
    };
    apply();
    try {
      window.localStorage.setItem(KEY, preference);
    } catch {
      // Ignore storage failures; the choice simply won't persist.
    }
    if (preference !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [preference]);

  const cycle = () =>
    setPreference((current) => (current === "system" ? "light" : current === "light" ? "dark" : "system"));

  return { preference, cycle };
}
