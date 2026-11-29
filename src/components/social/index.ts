import { ImageResponse } from "next/og";
import { createElement } from "react";
import { SITE } from "@/lib/site";
import { CARDS, SocialCard } from "./card";
import type { CardKind } from "./card";
import { CARD_FONTS } from "./fonts";
import { CardMark } from "./mark";

export { CARDS };
export type { CardKind };

/** What a screen reader hears in place of the card. */
export const CARD_ALT = `${SITE.name}: ${SITE.headline} An alock refusal naming who holds lib/billing, since when, and why.`;

/** The share card for one destination, as a PNG. */
export function cardImage(kind: CardKind): ImageResponse {
  return new ImageResponse(createElement(SocialCard, { kind }), { ...CARDS[kind], fonts: [...CARD_FONTS] });
}

/** The home-screen icon. iOS rounds the corners itself, so the plate is square. */
export function appIcon(size: number): ImageResponse {
  return new ImageResponse(createElement(CardMark, { size, bleed: true }), { width: size, height: size });
}
