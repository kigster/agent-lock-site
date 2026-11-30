import { color } from "@/lib/design";

/**
 * The cards keep to the brand's three colours: red, black and white. An image
 * renderer has no stylesheet to read custom properties from, so the tokens
 * arrive here as plain values.
 */
export const INK = {
  black: color("ground", "dark"),
  white: color("on-brand", "dark"),
  red: color("brand", "dark"),
  // Only the home-screen icon uses it, so the icon matches the favicon.
  mustard: color("accent", "dark"),
} as const;
