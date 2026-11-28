import { color } from "./colors";
import type { ColorName, ColorToken, Scheme } from "./colors";
import { contrast } from "./contrast";

// The surfaces something can sit on. A well is dark in both themes and
// resolves everything inside it in the dark scheme, so it counts only there.
const SURFACES: Record<Scheme, readonly ColorName[]> = {
  light: ["ground", "plate"],
  dark: ["ground", "plate", "well"],
};

// Text that only ever sits on one fill is measured against that fill.
const FILL_UNDER: Partial<Record<ColorName, ColorName>> = {
  "on-brand": "brand",
  "on-accent": "accent",
};

/**
 * @returns the WCAG 2.2 AA ratio a token has to reach against what is behind
 *   it: 4.5 for text, 3 for a mark that must stand out, and null for surfaces,
 *   rules and fills, which are themselves the background
 */
export function requiredContrast(token: ColorToken): number | null {
  if (token.kind === "text" || token.kind === "holder") return 4.5;
  if (token.kind === "mark") return 3;
  return null;
}

/**
 * @returns the worst contrast the token has in that theme, over everything it
 *   may sit on, or null when the token has no requirement to meet
 */
export function lowestContrast(token: ColorToken, scheme: Scheme): number | null {
  if (requiredContrast(token) === null) return null;

  const fill = FILL_UNDER[token.name];
  const behind = fill ? [fill] : SURFACES[scheme];
  return Math.min(...behind.map((name) => contrast(color(token.name, scheme), color(name, scheme))));
}
