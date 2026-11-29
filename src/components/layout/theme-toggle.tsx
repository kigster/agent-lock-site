"use client";

import { Button } from "@/components/ui";

type Theme = "light" | "dark";

// The layout's script always sets one; dark is the site's default.
function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

// The theme lives on <html>, set before first paint by the script in the
// layout. This button holds no state of its own, so it cannot disagree with it.
function switchTheme() {
  const next: Theme = currentTheme() === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem("theme", next);
  } catch {
    // Private browsing: the choice lasts for this page view only.
  }
}

export function ThemeToggle() {
  return (
    <Button size="icon" onClick={switchTheme} aria-label="Switch between light and dark theme">
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <circle cx="12" cy="12" r="8.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12 3.75a8.25 8.25 0 0 1 0 16.5z" fill="currentColor" />
      </svg>
    </Button>
  );
}
