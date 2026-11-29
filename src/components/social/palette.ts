import { color } from "@/lib/design";
import type { ColorName } from "@/lib/design";

const dark = (name: ColorName) => color(name, "dark");

/**
 * The dark theme, resolved to values. An image renderer has no stylesheet to
 * read custom properties from, so the cards take the tokens as plain colours.
 */
export const INK = {
  ground: dark("ground"),
  well: dark("well"),
  ink: dark("ink"),
  soft: dark("soft"),
  hairline: dark("hairline"),
  brand: dark("brand"),
  onBrand: dark("on-brand"),
  agent: dark("accent"),
  accent: dark("accent-ink"),
  alarm: dark("alarm"),
  warn: dark("warn"),
  dispatcher: dark("holder-dispatcher"),
  backend: dark("holder-backend"),
  frontend: dark("holder-frontend"),
  you: dark("holder-you"),
} as const;
