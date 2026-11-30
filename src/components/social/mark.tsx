import { LockMark } from "@/components/brand";
import type { MarkColors } from "@/components/brand";
import { INK } from "./palette";

// On the cards the agent in the keyhole is black, so a share preview shows
// nothing but red, black and white.
const CARD_COLORS: MarkColors = { plate: INK.red, body: INK.white, agent: INK.black };
// The home-screen icon keeps the mustard agent, to match the favicon beside it.
const ICON_COLORS: MarkColors = { ...CARD_COLORS, agent: INK.mustard };

/** The logo mark as the share cards draw it. */
export function CardMark({ size }: { size: number }) {
  return <LockMark size={size} colors={CARD_COLORS} />;
}

/** The logo mark filling its square, unrounded, because iOS rounds the corners itself. */
export function IconMark({ size }: { size: number }) {
  return <LockMark size={size} colors={ICON_COLORS} bleed />;
}
