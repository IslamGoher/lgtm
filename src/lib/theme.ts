// Light / dark mode. Tailwind's `dark:` classes turn on when <html> has the `dark` class.
import type { Theme } from "./deviceSettings";

const systemDark = window.matchMedia("(prefers-color-scheme: dark)");
let currentTheme: Theme = "system";

export function applyTheme(theme: Theme): void {
  currentTheme = theme;
  const dark = theme === "dark" || (theme === "system" && systemDark.matches);
  document.documentElement.classList.toggle("dark", dark);
}

// When the OS switches light/dark, follow it (only matters for the "system" theme).
systemDark.addEventListener("change", () => applyTheme(currentTheme));
