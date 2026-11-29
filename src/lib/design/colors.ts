import { PALETTE } from "./palette";
import type { Swatch } from "./palette";

export type Scheme = "light" | "dark";

/**
 * What a colour token is for, which decides the contrast it has to reach. An
 * ornament repeats what text beside it already says, so it asks for none.
 */
export type ColorKind = "surface" | "text" | "line" | "mark" | "fill" | "holder" | "ornament";

interface ColorSpec {
  name: string;
  kind: ColorKind;
  light: Swatch;
  dark: Swatch;
  role: string;
}

/**
 * The semantic tier. Red marks the brand and the structure of the page;
 * mustard marks what a visitor can act on, and what is theirs in the demo.
 * `alarm` shares its swatches with `brand-ink` on purpose: a refusal is red.
 */
export const COLORS = [
  { name: "ground", kind: "surface", light: "cream", dark: "night", role: "The page" },
  { name: "plate", kind: "surface", light: "white", dark: "slate", role: "A raised surface on the page" },
  { name: "bar", kind: "surface", light: "ceramic", dark: "slate", role: "The navigation bar and its menus, a shade off the page" },
  { name: "node", kind: "surface", light: "mist", dark: "soot", role: "A machine or Redis box in the machines drawing, a shade off its plate" },
  { name: "well", kind: "surface", light: "pit", dark: "pit", role: "Code and terminals, dark in both themes" },
  { name: "ink", kind: "text", light: "coal", dark: "paper", role: "Body text and headings" },
  { name: "soft", kind: "text", light: "smoke", dark: "fog", role: "Secondary text, captions, table headers" },
  { name: "hairline", kind: "line", light: "rule-light", dark: "rule-dark", role: "Borders and rules" },
  { name: "brand", kind: "mark", light: "red", dark: "red", role: "The mark, structural rules, large numerals" },
  { name: "on-brand", kind: "text", light: "white", dark: "white", role: "Text and glyphs on a brand fill" },
  { name: "wordmark", kind: "text", light: "slate", dark: "white", role: "The \"agent-lock\" letters of the header logo" },
  { name: "brand-ink", kind: "text", light: "red-deep", dark: "red-bright", role: "Brand red at text sizes" },
  { name: "accent", kind: "fill", light: "mustard", dark: "mustard", role: "Highlights: a hovered link, a selection" },
  { name: "on-accent", kind: "text", light: "coal", dark: "coal", role: "Text on an accent fill" },
  { name: "accent-ink", kind: "text", light: "mustard-deep", dark: "mustard", role: "Links, the focus ring, the cursor" },
  { name: "accent-hot", kind: "text", light: "mustard-deep", dark: "mustard-bright", role: "A link under the pointer" },
  { name: "go", kind: "text", light: "green-deep", dark: "green", role: "A claim that was granted" },
  { name: "check", kind: "ornament", light: "green-vivid", dark: "green-vivid", role: "The check mark that ends the hero headline" },
  { name: "warn", kind: "text", light: "orange-deep", dark: "orange", role: "A lock somebody else holds" },
  { name: "alarm", kind: "text", light: "red-deep", dark: "red-bright", role: "A refusal, or exit 1" },
  { name: "holder-dispatcher", kind: "holder", light: "blue-deep", dark: "blue", role: "The dispatcher's claims in the demo" },
  { name: "holder-backend", kind: "holder", light: "orange-deep", dark: "orange", role: "backend's claims" },
  { name: "holder-frontend", kind: "holder", light: "violet-deep", dark: "violet", role: "frontend's claims" },
  { name: "holder-you", kind: "holder", light: "mustard-deep", dark: "mustard", role: "The visitor's own claims" },
] as const satisfies readonly ColorSpec[];

export type ColorToken = (typeof COLORS)[number];
export type ColorName = ColorToken["name"];

const BY_NAME = new Map<string, ColorToken>(COLORS.map((token) => [token.name, token]));

/**
 * @param name a semantic token, such as `ground` or `accent-ink`
 * @param scheme the theme to resolve it in
 * @returns the hex value that token has in that theme
 */
export function color(name: ColorName, scheme: Scheme): string {
  return PALETTE[BY_NAME.get(name)![scheme]];
}
