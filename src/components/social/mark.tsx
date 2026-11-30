import { LockMark } from "@/components/brand";
import type { MarkColors } from "@/components/brand";
import { color } from "@/lib/design";

// An image renderer has no stylesheet to read custom properties from, so the
// tokens arrive as plain values. The mustard agent matches the favicon.
const ICON_COLORS: MarkColors = {
  plate: color("brand", "dark"),
  body: color("on-brand", "dark"),
  agent: color("accent", "dark"),
};

/** The logo mark filling its square, unrounded, because iOS rounds the corners itself. */
export function IconMark({ size }: { size: number }) {
  return <LockMark size={size} colors={ICON_COLORS} bleed />;
}
