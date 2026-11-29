import { LockMark } from "@/components/brand";
import { INK } from "./palette";

const CARD_COLORS = { plate: INK.brand, body: INK.onBrand, agent: INK.agent } as const;

/** The logo mark with its colours written in; `bleed` fills the square, for an app icon. */
export function CardMark({ size, bleed = false }: { size: number; bleed?: boolean }) {
  return <LockMark size={size} colors={CARD_COLORS} bleed={bleed} />;
}
